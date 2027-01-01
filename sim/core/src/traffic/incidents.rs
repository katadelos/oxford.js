//! Read-only traffic observations. Keep only enough of the approach to see
//! who arrived first, when demand fell and which driver started backing.
//! No part of this history enters a save or influences a driving decision.
use super::*;
use crate::{Simulation, population::Body};
use std::collections::{BTreeMap, VecDeque};

const HISTORY: usize = 20;
const KEEP: usize = 64;

fn driver(traffic: &Traffic, id: u32) -> Option<(usize, &Driver)> {
    let i = traffic.queue_index(id)?;
    traffic
        .drivers
        .get(i)
        .filter(|d| d.pose.id == id)
        .map(|d| (i, d))
}

fn obstacle(id: u32) -> &'static str {
    match id {
        0 => "none",
        PLAYER => "pedestrian or player", // Also the sentinel for a reserved stride.
        GATE.. => "gate",
        entity::CYCLE..entity::TOWNSPERSON => "cycle",
        entity::TRAM..entity::CYCLE => "tram",
        entity::AIRCRAFT => "aircraft",
        entity::TRAIN..entity::BOAT => "train",
        _ if kerb_contact(id) => "pedestrian",
        _ => "street obstacle",
    }
}

// Signed separation of the same articulated discs as the committed step.
// Exclude the braking margin: a reservation needn't imply physical contact.
fn gap(city: &City, d: &Driver, q: &Driver, limit: i32) -> Option<i32> {
    let (a, b) = (d.pose, q.pose);
    if a.y.abs_diff(b.y) > 2500 {
        return None;
    }
    let (v, w) = (
        &city.vehicles[d.model as usize],
        &city.vehicles[q.model as usize],
    );
    let mut best = limit;
    // Project the opposing horse and shafts once for the whole rig. Work
    // in small batches on the stack so longer teams need no allocation.
    let mut discs = [(0, 0, 0); 8];
    for group in w.footprint(b).chunks(discs.len()) {
        for (disc, &[t, h]) in discs.iter_mut().zip(group) {
            let (x, z) = w.disc(b, t);
            *disc = (x, z, h);
        }
        for &[s, r] in v.footprint(a) {
            let (x, z) = v.disc(a, s);
            for &(u, v, h) in &discs[..group.len()] {
                // Only a diagnostic inspection needs the actual positive
                // separation. A regular scan only asks about penetration.
                if limit == 0 && (x - u).abs().max((z - v).abs()) >= r + h {
                    continue;
                }
                best = best.min(distance(x - u, z - v) - r - h);
            }
        }
    }
    (best < limit).then_some(best)
}

fn scheduled(d: &Driver) -> bool {
    matches!(d.track, Track::Standing | Track::Wharf { elapsed: 1.., .. })
        || d.boarding_fare()
        || d.pose.kind == kind::DRAY && (bits::parked_dray(d.pose.flags) != 0 || d.pose.action != 0)
}

impl Simulation {
    /// Inspect a queue without sampling population or collecting a city trace.
    /// Dimensions are survey millimetres. A negative gap is penetration.
    pub fn traffic_inspect(&self, id: u32) -> Value {
        let traffic = &self.state.traffic;
        let city = &self.city;
        let tick = self.tick();
        if id == 0 {
            return traffic.stats();
        }
        let Some((_, first)) = driver(traffic, id) else {
            return json!({"tick":tick,"id":id,"root":id,"cause":obstacle(id),"entity":self.inspect(id)});
        };
        let mut seen = Vec::new();
        let mut chain = Vec::new();
        let mut root = id;
        let cause = loop {
            if seen.contains(&root) {
                break "cycle of blockers";
            }
            if seen.len() == 24 {
                break "chain truncated";
            }
            let Some((index, d)) = driver(traffic, root) else {
                break obstacle(root);
            };
            seen.push(root);
            let p = d.pose;
            let model = &city.vehicles[d.model as usize];
            let body = Body::new(model, p, false);
            let span = city.road_span(p.x, p.z, p.dx, p.dz);
            let other = driver(traffic, d.blocking).map(|(_, q)| q);
            let other_width = other.map_or(0, |q| {
                let b = Body::new(&city.vehicles[q.model as usize], q.pose, false);
                b.left + b.right
            });
            let width = span
                .map(|[a, b]| a + b)
                .or_else(|| city.road_width(p.x, p.z));
            // Width to pass abreast including the booking margins. The
            // actual contact gap below also accounts for relative heading.
            let required = body.left
                + body.right
                + 2 * capacity::KERB
                + if other_width > 0 {
                    other_width + capacity::BETWEEN
                } else {
                    0
                };
            let manual = traffic.motor.manual && traffic.motor.index == Some(index);
            let waiting = traffic.journey.boarding(index) || scheduled(d);
            // The street chooses a speed on ticks 1,7,... . An intervening
            // swept contact can override it on any tick before the next one.
            let decision = tick.saturating_sub(1) / PERIOD * PERIOD + 1;
            let decision =
                (decision <= tick && decision > self.config.start && !manual && !waiting)
                    .then_some(decision);
            let tangent = other.and_then(|q| {
                let room = motor::Parked {
                    pose: q.pose,
                    model: &city.vehicles[q.model as usize],
                }
                .room(p, model);
                (room != i32::MAX).then_some(room)
            });
            let route = match &d.track {
                Track::Standing => "standing",
                Track::Trip(_) => "trip",
                Track::Duty(_) => "duty",
                Track::Freight { .. } => "freight",
                Track::Wharf { .. } => "wharf",
            };
            chain.push(json!({
                "id":root,"model":d.model,"vehicle":model.vehicle,"pose":p,"route":route,"station":d.at,
                "speed":p.speed,"desired":d.desired,"held":d.held,"blocking":d.blocking,
                "shift":d.shift,"pull":d.pull,"passingUntil":d.passing_until,"backUntil":d.back_until,
                "backing":p.speed<0 || d.desired<0,"yielding":d.yielding(tick),"canBack":d.can_back(city),
                "decisionTick":decision,"manual":manual,"scheduledStop":waiting,
                "widthMm":width,"sideRoomMm":span,"bodyMm":[body.left,body.right],
                "edgeClearanceMm":span.map(|[a,b]|[a-body.left,b-body.right]),
                "requiredWidthMm":required,"clearanceMm":width.map(|w| w-required),
                "discGapMm":other.and_then(|q|gap(city,d,q,i32::MAX)),"tangentRoomMm":tangent
            }));
            if d.blocking == 0 {
                break if manual {
                    "manual driver"
                } else if waiting {
                    "scheduled stop or parked"
                } else if d.yielding(tick) || d.desired < 0 {
                    "giving way"
                } else if p.speed != 0 {
                    "moving"
                } else if d.desired > 0 {
                    "demand without motion"
                } else {
                    "stopped without recorded blocker"
                };
            }
            root = d.blocking;
        };
        let street = traffic.street_info(city, first.pose.x, first.pose.z);
        let effective = street["effectiveWidthMm"]
            .as_i64()
            .zip(chain[0]["requiredWidthMm"].as_i64())
            .map(|(width, required)| width - required);
        json!({"tick":tick,"id":id,"root":root,"cause":cause,
            "street":street,"effectiveClearanceMm":effective,
            "requiredWidthMm":chain[0]["requiredWidthMm"],"clearanceMm":chain[0]["clearanceMm"],
            "driver":chain[0],"chain":chain})
    }
}

#[derive(Clone, Copy, Serialize)]
struct Reading {
    tick: u64,
    x: i32,
    z: i32,
    speed: i32,
    desired: i32,
    blocking: u32,
    held: u64,
    travel: i32,
    shift: [i32; 2],
    pull: [i32; 2],
}
impl Reading {
    fn new(tick: u64, d: &Driver) -> Self {
        let p = d.pose;
        Self {
            tick,
            x: p.x,
            z: p.z,
            speed: p.speed,
            desired: d.desired,
            blocking: d.blocking,
            held: d.held,
            travel: p.travel,
            shift: d.shift,
            pull: d.pull,
        }
    }
    fn within(self, a: Self, radius: i32) -> bool {
        i64::from(a.x - self.x).pow(2) + i64::from(a.z - self.z).pow(2) < i64::from(radius).pow(2)
    }
}

struct History {
    samples: VecDeque<Reading>,
    // Anchors persist through the ring rolling over on a long obstruction.
    demand: Option<Reading>,
    position: Option<Reading>,
    outside: Option<u64>,
}
impl Default for History {
    fn default() -> Self {
        Self {
            samples: VecDeque::with_capacity(HISTORY),
            demand: None,
            position: None,
            outside: None,
        }
    }
}
impl History {
    fn update(&mut self, now: Reading, active: bool, outside: bool) -> Option<(&'static str, u64)> {
        if self.samples.len() == HISTORY {
            self.samples.pop_front();
        }
        self.samples.push_back(now);
        if !active {
            self.demand = None;
            self.position = None;
            self.outside = None;
            return None;
        }
        let origin = self.position.get_or_insert(now);
        if !now.within(*origin, 1000) {
            *origin = now;
        }
        // Ignore normal acquisition of the clutch or the first stride.
        if now.desired <= 0 {
            self.demand = None;
        } else if self.demand.is_none_or(|r| !now.within(r, 50)) {
            self.demand = Some(now);
        }
        if outside {
            self.outside.get_or_insert(now.tick);
        } else {
            self.outside = None;
        }
        if let Some(t) = self.outside
            && now.tick - t >= 2 * HZ
        {
            return Some(("off_road", t));
        }
        if let Some(r) = self.demand
            && now.tick - r.tick >= 5 * HZ
        {
            return Some(("stalled", r.tick));
        }
        if now.tick - origin.tick >= STOP_AFTER {
            // A steady hold has its own exact event. Tiny releases that
            // reset the held counter must still count as no progress.
            return Some(("no_progress", origin.tick));
        }
        // Repeatedly backing out of the same gap while making no headway.
        // Count direction changes, ignoring rests between manoeuvres.
        let mut direction = 0;
        let mut changes = 0;
        let mut first = now;
        for r in self.samples.iter().rev() {
            if !r.within(now, 3500) {
                break;
            }
            if r.speed.abs() < 60 {
                continue;
            }
            if direction != 0 && direction != r.speed.signum() {
                changes += 1;
            }
            direction = r.speed.signum();
            first = *r;
        }
        (changes >= 3).then_some(("reversal", first.tick))
    }
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct Incident {
    kind: &'static str,
    first_tick: u64,
    tick: u64,
    last_tick: u64,
    id: u32,
    other: u32,
    pose: Option<Pose>,
    history: Vec<Reading>,
    other_history: Vec<Reading>,
    gap_mm: Option<i32>,
}

#[derive(Default)]
pub(crate) struct Monitor {
    history: Vec<History>,
    incidents: VecDeque<Incident>,
    counts: BTreeMap<&'static str, u64>,
}

impl Monitor {
    #[cfg(feature = "workshop")]
    pub(crate) fn find(&self, kind: &str, id: u32, since: u64) -> Option<Event> {
        self.incidents
            .iter()
            .find(|e| {
                e.tick > since && (kind == "incident" || e.kind == kind) && (id == 0 || e.id == id)
            })
            .map(|e| Event::new(e.tick, e.kind, e.id, e.other))
    }

    fn record(&mut self, traffic: &Traffic, mut issue: Incident) {
        if let Some(prev) = self.incidents.iter_mut().rev().find(|item| {
            item.id == issue.id
                && item.kind == issue.kind
                && (item.other == issue.other
                    || item.kind == "no_progress" && item.first_tick == issue.first_tick)
                && issue.tick.saturating_sub(item.last_tick) <= 2 * HZ
        }) {
            prev.last_tick = issue.tick;
            if issue.gap_mm < prev.gap_mm {
                prev.gap_mm = issue.gap_mm;
            }
            return;
        }
        let approach = |id| {
            let Some((i, d)) = driver(traffic, id) else {
                return Vec::new();
            };
            let mut out = Vec::new();
            if let Some(h) = self.history.get(i) {
                for &r in &h.samples {
                    if r.tick < issue.first_tick.saturating_sub(2 * HZ) || r.tick >= issue.tick {
                        continue;
                    }
                    if out.last().is_none_or(|p: &Reading| {
                        p.blocking != r.blocking
                            || p.desired.signum() != r.desired.signum()
                            || p.speed.signum() != r.speed.signum()
                            || p.pull != r.pull
                            || r.tick >= p.tick + 4 * HZ
                    }) {
                        out.push(r);
                    }
                }
            }
            out.push(Reading::new(issue.tick, d));
            out
        };
        issue.history = approach(issue.id);
        issue.other_history = approach(issue.other);
        if issue.pose.is_none() {
            issue.pose = driver(traffic, issue.id).map(|(_, d)| d.pose);
        }
        *self.counts.entry(issue.kind).or_default() += 1;
        if self.incidents.len() == KEEP {
            // Retain the first failure as well as the most recent approaches.
            self.incidents.remove(1);
        }
        self.incidents.push_back(issue);
    }
    pub(crate) fn events(&mut self, events: &[Event], traffic: &Traffic) {
        for e in events {
            let (kind, delay) = match e.kind.as_str() {
                event::HELD => (event::HELD, STOP_AFTER - 1),
                event::DEADLOCK => (event::DEADLOCK, STOP_AFTER),
                event::BLOCKED => (event::BLOCKED, 0),
                _ => continue,
            };
            self.record(
                traffic,
                Incident::new(kind, e.tick, e.tick.saturating_sub(delay), e.id, e.other),
            );
        }
    }
    pub(crate) fn observe(&mut self, sim: &Simulation) {
        let traffic = &sim.state.traffic;
        let city = &sim.city;
        let tick = sim.tick();
        self.history
            .resize_with(traffic.drivers.len(), History::default);
        for (j, d) in traffic.drivers.iter().enumerate() {
            let p = d.pose;
            let active = !scheduled(d)
                && !traffic.journey.boarding(j)
                && !(traffic.motor.manual && traffic.motor.index == Some(j))
                && (d.desired != 0 || d.blocking != 0 || d.yielding(tick) || p.speed != 0);
            // Hired and working trips are routed on the street. Their
            // final call and prepared yard/wharf routes can leave it.
            let through = matches!(&d.track, Track::Trip(path)
                if d.at > 3500 && path.lengths.last().is_some_and(|end| end - d.at > 3500));
            let outside = active && through && city.road_width(p.x, p.z).is_none();
            // A restored queue can already be past the one-shot held
            // event. Its held counter is part of the committed state.
            if d.held >= STOP_AFTER && d.blocking != 0 && self.history[j].samples.is_empty() {
                self.record(
                    traffic,
                    Incident::new(
                        event::HELD,
                        tick,
                        tick.saturating_sub(d.held - 1),
                        p.id,
                        d.blocking,
                    ),
                );
            }
            if let Some((kind, first)) =
                self.history[j].update(Reading::new(tick, d), active, outside)
                && !(kind == "no_progress" && d.held >= STOP_AFTER)
            {
                self.record(traffic, Incident::new(kind, tick, first, p.id, d.blocking));
            }
            if traffic.grid.is_empty() {
                continue;
            }
            let (a, b) = (p.x.div_euclid(CELL), p.z.div_euclid(CELL));
            for col in a - 1..=a + 1 {
                for row in b - 1..=b + 1 {
                    for &i in &traffic.grid[bucket(col, row)] {
                        if i <= j {
                            continue;
                        }
                        let q = &traffic.drivers[i];
                        if p.x.abs_diff(q.pose.x).max(p.z.abs_diff(q.pose.z)) > CELL as u32
                            || p.speed == 0 && q.pose.speed == 0 && scheduled(d) && scheduled(q)
                        {
                            continue;
                        }
                        if let Some(separation) = gap(city, d, q, 0) {
                            let mut incident =
                                Incident::new("overlap", tick, tick, p.id, q.pose.id);
                            incident.gap_mm = Some(separation);
                            self.record(traffic, incident);
                        }
                    }
                }
            }
        }
        let state = &sim.state;
        for (id, kind, other) in state
            .population
            .traffic_alerts(tick)
            .into_iter()
            .chain(state.services.cycles.traffic_alerts(tick))
        {
            // A passenger can quite reasonably wait a minute while the
            // cab crosses town. Require a stopped approach as well.
            if kind == "cab_pickup_stalled"
                && let Some((i, cab)) = driver(traffic, other)
                && cab.held < STOP_AFTER
                && self.history[i]
                    .position
                    .is_none_or(|p| tick - p.tick < STOP_AFTER)
            {
                continue;
            }
            // The walk and cycle observers alert after the following
            // intervals. A reported contact happened in this sample.
            let delay = match kind {
                "pedestrian_trapped" | "pedestrian_oscillation" | "cab_pickup_stalled" => 60 * HZ,
                "cycle_blocked" | "cycle_oscillation" => 30 * HZ,
                _ => 0,
            };
            let first = tick.saturating_sub(delay).max(sim.config.start);
            let mut issue = Incident::new(kind, tick, first, id, other);
            issue.pose = if (entity::CYCLE..entity::TOWNSPERSON).contains(&id) {
                state.services.cycles.rider(id)
            } else {
                sim.resident_pose(id)
            };
            self.record(traffic, issue);
        }
    }
    pub(crate) fn report(&self, id: u32) -> Value {
        let incidents: Vec<_> = self
            .incidents
            .iter()
            .filter(|e| id == 0 || e.id == id || e.other == id)
            .collect();
        // Global totals cover the run. A selected actor only has records
        // still in the window, as retaining a counter per resident is costly.
        let mut filtered = BTreeMap::new();
        if id != 0 {
            for e in &incidents {
                *filtered.entry(e.kind).or_insert(0u64) += 1;
            }
        }
        let counts = if id == 0 { &self.counts } else { &filtered };
        json!({"incidents":incidents,"counts":counts,"retained":incidents.len(),
            "dropped":self.counts.values().sum::<u64>() - self.incidents.len() as u64})
    }
}

impl Incident {
    fn new(kind: &'static str, tick: u64, first_tick: u64, id: u32, other: u32) -> Self {
        Self {
            kind,
            tick,
            first_tick,
            last_tick: tick,
            id,
            other,
            pose: None,
            history: Vec::new(),
            other_history: Vec::new(),
            gap_mm: None,
        }
    }
}
