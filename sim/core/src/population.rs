//! A resident occupies a place, waits at its threshold, or owns one live
//! journey. The calendar wakes indoor residents. Only due path segments and
//! contacts do work on street ticks, independent of the camera.
mod brewery;
mod cabs;
mod cooper;
mod demography;
mod movement;
mod patrol;
mod plans;
mod pubs;
mod routing;
mod street;

use crate::protocol::{bits, kind};
use crate::{City, Config, DAY, Event, HZ, Obstacle, Pose};
use movement::{EXTENSION, GATE, Grid, HORIZON, Hold, Journey, Neighbours, REACH, in_gate};
use plans::{Resident, Role};
use routing::point;
pub(crate) use routing::{Network, Search};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use std::cmp::Reverse;
use std::collections::{BTreeMap, BinaryHeap, VecDeque};
use std::sync::OnceLock;
pub(crate) use street::Body;

pub(crate) const DEFAULT_COUNT: u32 = demography::population();
const DOOR: u32 = 1 << 31;
const NONE: u32 = u32::MAX;
const ROUTING: u32 = NONE - 1;
const CAB: u32 = NONE - 2;
const BUCKETS: usize = HORIZON as usize + 1;
const SEARCH_BUDGET: u32 = 4096;

// A queue can be in constant motion without going anywhere. Measure the
// path travelled inside a small area, independently of the planning clock
// and the current blocker. Keep this history across saves and reroutes.
#[derive(Clone, Copy, Debug, Serialize, Deserialize)]
pub(crate) struct Progress {
    pub anchor: (i32, i32),
    pub since: u64,
    pub travelled: u32,
    pub blocker: u32,
}

impl Progress {
    pub fn new(anchor: (i32, i32), since: u64) -> Self {
        Self {
            anchor,
            since,
            travelled: 0,
            blocker: 0,
        }
    }

    pub fn observe(&mut self, at: (i32, i32), tick: u64, step: u32, blocker: u32) {
        let dx = i64::from(self.anchor.0 - at.0);
        let dz = i64::from(self.anchor.1 - at.1);
        if dx * dx + dz * dz >= 2400 * 2400 {
            *self = Self::new(at, tick);
        } else {
            self.travelled = self.travelled.saturating_add(step);
        }
        if blocker != 0 {
            self.blocker = blocker;
        }
    }

    pub fn valid(&self) -> bool {
        self.anchor
            .0
            .unsigned_abs()
            .max(self.anchor.1.unsigned_abs())
            <= 101_000_000
            && self.since <= crate::MAX_TICK
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, Eq, PartialEq)]
struct Point {
    x: i32,
    z: i32,
    y: i32,
}

impl Point {
    fn distance(self, other: Self) -> u32 {
        crate::distance(self.x - other.x, self.z - other.z) as u32
    }
    fn within(self, x: i32, z: i32, r: i32) -> bool {
        let dx = i64::from(self.x) - i64::from(x);
        let dz = i64::from(self.z) - i64::from(z);
        let r = i64::from(r);
        dx.abs() <= r && dz.abs() <= r && dx * dx + dz * dz <= r * r
    }
    fn lerp(self, other: Self, t: u32, d: u32) -> Self {
        let coord = |a: i32, b: i32| a + ((b - a) as i64 * t as i64 / d as i64) as i32;
        Self {
            x: coord(self.x, other.x),
            y: coord(self.y, other.y),
            z: coord(self.z, other.z),
        }
    }
}

#[derive(Serialize, Deserialize)]
pub struct Population {
    state: State,
    #[serde(skip)]
    index: OnceLock<Index>,
}

#[derive(Serialize, Deserialize)]
struct State {
    people: Vec<Resident>,
    regulars: Vec<u32>,
    fares: Vec<cabs::Fare>,
    cab_trips: u64,
    journeys: Vec<Journey>,
    requests: VecDeque<u32>,
    pops: u32,
    search_wet: bool,
    demand: Vec<u16>,
    refresh: u64,
    queues: Vec<u8>,
    observe: u64,
    diversions: u64,
    wet: bool,
    completed: u64,
    failed: u64,
    unassigned: u32,
    inferred_homes: u32,
    inferred_jobs: u32,
    expanded: u64,
    tick: u64,
}

/// All of this is reconstructible. The wheel is rebuilt from each booked
/// segment's end tick. Neither bucket order nor query order breaks ties.
struct Index {
    graph: Network,
    bookings: &'static [crate::services::town::Booking],
    rounds: pubs::Rounds,
    works: cooper::Roster,
    router: Search,
    bypass: Search,
    awake: BinaryHeap<Reverse<(u64, u32)>>,
    wheel: [Vec<u32>; BUCKETS],
    walkers: Grid,
    vehicles: Grid,
    passing: Vec<Pose>,
    approach: i32,
    closed: Vec<bool>,
}

impl Index {
    fn new(city: &City, graph: Network, state: &State) -> Self {
        let mut router = Search::new(&city.walk);
        let mut awake = Vec::with_capacity(state.people.len());
        let mut wheel: [Vec<u32>; BUCKETS] = std::array::from_fn(|_| Vec::new());
        let mut walkers = Grid::new(32768, 2600);
        for (index, p) in state.people.iter().enumerate() {
            if p.slot == NONE && p.wake != u64::MAX {
                awake.push(Reverse((p.wake, index as u32 + 1)));
            }
        }
        for j in &state.journeys {
            wheel[(j.motion.end % BUCKETS as u64) as usize].push(j.id);
            if !j.indoor {
                walkers.insert(j.id, j.motion.a);
            }
        }
        if state.pops != 0 {
            let p = &state.people[state.requests[0] as usize - 1];
            router.begin(
                city,
                p.place,
                p.next().destination,
                state.search_wet,
                p.accompanied(),
            );
            let mut replay = state.pops;
            router.advance(city, &graph, &state.demand, &state.queues, &mut replay);
        }
        Self {
            graph,
            bookings: crate::services::town::bookings(),
            rounds: pubs::Rounds::new(city, state),
            works: cooper::Roster::new(city, state),
            router,
            bypass: Search::new(&city.walk),
            awake: awake.into(),
            wheel,
            walkers,
            vehicles: Grid::new(8192, 6000),
            passing: Vec::new(),
            // Include 4.5 m/s for the opposed walker, lateral clearance
            // manoeuvres and rounding on top of the fastest motor route.
            approach: (city
                .routes
                .iter()
                .filter(|r| matches!(r.kind.as_str(), "motor" | "yard"))
                .map(|r| r.speed)
                .max()
                .unwrap_or(0)
                .max(12000)
                + 4500
                + HZ as i32
                - 1)
                / HZ as i32,
            closed: vec![false; city.gates.len()],
        }
    }
}

impl State {
    fn leave_walk(&mut self, id: u32, index: &mut Index) {
        let resident = &mut self.people[id as usize - 1];
        let slot = resident.slot as usize;
        if slot < self.journeys.len() {
            let trip = self.journeys.swap_remove(slot);
            if !trip.indoor {
                index.walkers.remove(id, trip.motion.a);
            }
            if let Some(other) = self.journeys.get(slot) {
                self.people[other.id as usize - 1].slot = slot as u32;
            }
        }
    }

    fn finish(&mut self, id: u32, tick: u64, index: &mut Index, events: &mut Vec<Event>) {
        self.leave_walk(id, index);
        self.enter_works(index, id, tick);
        self.order_arrival(index, id, tick, events);
        let p = &mut self.people[id as usize - 1];
        p.arrive(tick);
        self.completed += 1;
        if p.order
            .as_ref()
            .is_some_and(|v| v.awaiting_turn(p.stage, tick))
        {
            p.wake = u64::MAX;
        } else {
            index.awake.push(Reverse((p.wake, id)));
        }
    }

    fn route(&mut self, city: &City, index: &mut Index, tick: u64, warming: bool) {
        // One shared picture of actual queues. Keep it stable throughout
        // a bounded route search, including when resuming from a checkpoint.
        if tick >= self.observe && self.pops == 0 {
            self.queues.fill(0);
            for j in &self.journeys {
                // One impassable link matters as much as a line of people.
                // Include repeated passing attempts that return to the
                // same spot but keep resetting the short stride timer.
                let confined = tick - j.local.since >= 18 * HZ;
                if !j.indoor
                    && (confined || tick - j.progress >= 4 * HZ)
                    && let Some(&at) = j.path.get(j.cursor as usize)
                    && let Some(load) = self.queues.get_mut(at as usize)
                {
                    *load = load.saturating_add(if confined { 5 } else { 1 });
                }
            }
            self.observe = tick + 10 * HZ;
        }
        while let Some(&Reverse((due, id))) = index.awake.peek() {
            if due > tick {
                break;
            }
            index.awake.pop();
            if self.meet_cab(id, tick) {
                continue;
            }
            self.people[id as usize - 1].slot = ROUTING;
            self.requests.push_back(id);
        }
        let mut budget = if warming { u32::MAX } else { SEARCH_BUDGET };
        while budget > 0 {
            let Some(&id) = self.requests.front() else {
                break;
            };
            let p = &self.people[id as usize - 1];
            let leg = p.next();
            let path = if let Some(beat) = &p.patrol {
                // A complete circuit is one continuous journey. A street
                // corner cannot swallow the officer between two sections.
                let mut path = beat.path.clone();
                if p.stage % 2 != 0 {
                    path.reverse();
                }
                path
            } else {
                if self.pops == 0 {
                    // Recent bookings make busy narrow links less attractive.
                    // Decay only between searches so a checkpoint can recreate
                    // the exact frontier even if it straddles a demand refresh.
                    if tick >= self.refresh {
                        for v in &mut self.demand {
                            *v /= 2
                        }
                        self.refresh = tick + 5 * 60 * HZ;
                    }
                    self.search_wet = self.wet;
                    index.router.begin(
                        city,
                        p.place,
                        leg.destination,
                        self.search_wet,
                        p.accompanied(),
                    );
                }
                let before = budget;
                let result = index.router.advance(
                    city,
                    &index.graph,
                    &self.demand,
                    &self.queues,
                    &mut budget,
                );
                self.expanded += u64::from(before - budget);
                self.pops += before - budget;
                let Some(path) = result else {
                    break;
                };
                path
            };
            self.requests.pop_front();
            self.pops = 0;
            if path.is_empty() {
                self.failed += 1;
                let person = &mut self.people[id as usize - 1];
                person.slot = NONE;
                person.wake = tick + 60 * HZ;
                index.awake.push(Reverse((person.wake, id)));
                continue;
            }
            for &node in &path {
                let load = &mut self.demand[node as usize];
                *load = load.saturating_add(1);
            }
            let initial = if warming {
                ((tick % DAY + DAY - leg.departure) % DAY) * u64::from(p.pace) / HZ
            } else {
                0
            };
            let trip = Journey::new(city, id, path, p.place, leg.destination, tick, initial);
            self.people[id as usize - 1].slot = self.journeys.len() as u32;
            self.journeys.push(trip);
            index.wheel[(tick % BUCKETS as u64) as usize].push(id);
        }
    }

    fn step(
        &mut self,
        city: &City,
        tick: u64,
        index: &mut Index,
        obstacles: &[Obstacle],
        warming: bool,
        events: &mut Vec<Event>,
    ) {
        self.tick = tick;
        self.route(city, index, tick, warming);
        let slot = (tick % BUCKETS as u64) as usize;
        if index.wheel[slot].is_empty() {
            return;
        }
        let radius = index.vehicles.obstacles(obstacles);
        index.closed.fill(false);
        for o in obstacles {
            if let Some(i) = o.id.checked_sub(GATE) {
                if let Some(closed) = index.closed.get_mut(i as usize) {
                    *closed = true;
                }
            }
        }
        let mut due = std::mem::take(&mut index.wheel[slot]);
        // First blocked, first served. IDs order simultaneous arrivals.
        due.sort_unstable_by_key(|&id| {
            let j = &self.journeys[self.people[id as usize - 1].slot as usize];
            (if j.hold == Hold::Clear { tick } else { j.since }, id)
        });
        let mut budget = 384;
        for id in due.drain(..) {
            let p = &self.people[id as usize - 1];
            let k = p.slot as usize;
            let trip = &mut self.journeys[k];
            if !trip.indoor && tick >= trip.reconsider && budget > 0 {
                trip.reconsider = tick + 15 * HZ;
                // Rejoin the existing itinerary beyond the queue. If the
                // blocked point itself is unreachable, turn back along the
                // current link to the last junction before taking a detour.
                let i = trip.cursor as usize;
                let last = trip.path.len() - 1;
                let end =
                    (i + 24).min(last.saturating_sub(usize::from(trip.path[last] & DOOR != 0)));
                let load = |path: &[u32]| {
                    path.iter()
                        .map(|n| u32::from(self.queues[*n as usize]))
                        .sum::<u32>()
                };
                if end > i + 2 && trip.path[i] & DOOR == 0 {
                    let reverse = (tick - trip.progress >= 8 * HZ
                        || tick - trip.local.since >= 18 * HZ)
                        && self.queues[trip.path[i] as usize] >= 4
                        && trip.path[i - 1] & DOOR == 0;
                    let from = i - usize::from(reverse);
                    let crowded = load(&trip.path[from + 1..end]);
                    if crowded >= 5 {
                        index.bypass.begin(
                            city,
                            trip.path[from],
                            trip.path[end],
                            self.wet,
                            p.accompanied(),
                        );
                        let before = budget;
                        let route = index.bypass.advance(
                            city,
                            &index.graph,
                            &self.demand,
                            &self.queues,
                            &mut budget,
                        );
                        self.expanded += u64::from(before - budget);
                        if let Some(path) = route
                            && path.len() >= 2
                            && path[1] != trip.path[if reverse { i } else { i - 1 }]
                            && load(&path[1..path.len() - 1]) + 3 < crowded
                        {
                            // Keeping the old target as the incoming end
                            // gives the walker a real reverse traversal.
                            trip.cursor += u32::from(reverse);
                            trip.path.splice(trip.cursor as usize..=end, path);
                            trip.reconsider = tick + 45 * HZ;
                            self.diversions += 1;
                        }
                    }
                }
            }
            let near = Neighbours {
                city,
                walkers: &index.walkers,
                vehicles: &index.vehicles,
                obstacles,
                passing: &index.passing,
                wet: self.wet,
                radius,
                approach: index.approach,
                closed: &index.closed,
                people: &self.people,
                journeys: &self.journeys,
            };
            let trip = &self.journeys[k];
            let pace = u32::from(p.pace);
            let mut refuge = None;
            let mut proposed = trip.propose(&near, tick, pace, &mut refuge);
            if warming
                && trip.motion.mileage > 0
                && proposed.is_some_and(|(_, _, _, hold)| hold != Hold::Clear)
            {
                // An elapsed-time estimate can put two new residents in the same
                // spot. Queue along the actual path before committing tick zero.
                let mut candidate = trip.clone();
                while candidate.back_up(city) {
                    proposed = candidate.propose(&near, tick, pace, &mut refuge);
                    if proposed.is_none_or(|(_, _, _, hold)| hold == Hold::Clear) {
                        break;
                    }
                }
            }
            let Some((mut motion, cursor, credit, reason)) = proposed else {
                self.finish(id, tick, index, events);
                continue;
            };
            let j = &mut self.journeys[k];
            j.refuge = refuge;
            if warming || j.indoor && reason == Hold::Clear {
                j.local = Progress::new((motion.a.x, motion.a.z), tick);
            } else {
                let blocker = match reason {
                    Hold::Clear => refuge.map_or(0, |r| r.vehicle),
                    Hold::Crossing(i) => GATE + i,
                    Hold::Vehicle(id) | Hold::Person(id) | Hold::Admission(id) => id,
                };
                j.local
                    .observe((motion.a.x, motion.a.z), tick, j.motion.step, blocker);
            }
            j.facing = j.bearing(tick);
            if motion.step != 0 {
                // Measure the accepted displacement, including truncation
                // when steering around a neighbour, for the stride phase.
                let x = motion.b.x - motion.a.x;
                let z = motion.b.z - motion.a.z;
                motion.step = (4 * (x * x + z * z) as u32).isqrt().div_ceil(2);
            }
            if warming
                || j.indoor && reason == Hold::Clear
                || !motion.a.within(j.anchor.x, j.anchor.z, 999)
            {
                j.anchor = motion.a;
                j.progress = tick;
            }
            if !j.indoor {
                index.walkers.relocate(id, j.motion.a, motion.a);
            } else if reason == Hold::Clear {
                if p.order.as_ref().is_some_and(|v| p.stage == v.stage + 1) {
                    index.works.counter.retain(|&other| other != id);
                }
                j.indoor = false;
                index.walkers.insert(id, motion.a);
            }
            if j.hold == Hold::Clear || reason == Hold::Clear {
                j.since = tick;
            }
            j.hold = reason;
            j.cursor = cursor;
            j.credit = credit;
            j.motion = motion;
            index.wheel[(motion.end % BUCKETS as u64) as usize].push(id);
        }
        index.wheel[slot] = due;
    }
}

impl Population {
    pub fn new(city: &City, config: &Config, obstacles: &[Obstacle]) -> Self {
        let start = config.start;
        let graph = Network::new(&city.walk);
        let people = plans::assign(
            city,
            &graph,
            config.seed,
            config.count,
            start,
            config.scenario == "morning-rush",
        );
        let unassigned = people.iter().filter(|p| p.role == Role::Unassigned).count() as u32;
        let inferred_homes = people.iter().filter(|p| p.home & DOOR == 0).count() as u32;
        let inferred_jobs = people
            .iter()
            .filter(|p| p.work != p.home && p.work & DOOR == 0)
            .count() as u32;
        let regulars = people
            .iter()
            .enumerate()
            .filter_map(|(i, p)| p.visit.is_some().then_some(i as u32 + 1))
            .collect();
        let mut state = State {
            people,
            regulars,
            fares: Vec::new(),
            cab_trips: 0,
            journeys: Vec::new(),
            requests: VecDeque::new(),
            pops: 0,
            search_wet: false,
            demand: vec![0; city.walk.nodes.len()],
            refresh: start + 5 * 60 * HZ,
            queues: vec![0; city.walk.nodes.len()],
            observe: start + 10 * HZ,
            diversions: 0,
            wet: config.weather != "Clear",
            completed: 0,
            failed: 0,
            unassigned,
            inferred_homes,
            inferred_jobs,
            expanded: 0,
            tick: start,
        };
        let mut index = Index::new(city, graph, &state);
        state.step(city, start, &mut index, obstacles, true, &mut vec![]);
        Self {
            state,
            index: OnceLock::from(index),
        }
    }

    pub fn set_weather(&mut self, wet: bool) {
        self.state.wet = wet;
    }

    fn index(&self, city: &City) -> &Index {
        self.index
            .get_or_init(|| Index::new(city, Network::new(&city.walk), &self.state))
    }

    pub(crate) fn walking_graph(&self, city: &City) -> &Network {
        &self.index(city).graph
    }

    pub fn tick(
        &mut self,
        city: &City,
        tick: u64,
        obstacles: &[Obstacle],
        passing: impl Iterator<Item = Pose>,
        events: &mut Vec<Event>,
    ) {
        self.index(city);
        let index = self.index.get_mut().unwrap();
        index.passing.clear();
        index.passing.extend(passing);
        index.passing.sort_unstable_by_key(|p| p.id);
        for t in self.state.tick + 1..=tick {
            self.state.step(city, t, index, obstacles, false, events);
        }
    }

    pub(crate) fn traffic_alerts(&self, tick: u64) -> Vec<(u32, &'static str, u32)> {
        let mut alerts = Vec::new();
        for j in &self.state.journeys {
            if j.indoor || matches!(j.hold, Hold::Crossing(_)) || tick < j.local.since + 60 * HZ {
                continue;
            }
            let kind = if j.local.travelled >= 5000 {
                "pedestrian_oscillation"
            } else {
                "pedestrian_trapped"
            };
            alerts.push((j.id, kind, j.local.blocker));
        }
        for f in &self.state.fares {
            if f.waiting_since()
                .is_some_and(|since| tick >= since + 60 * HZ)
            {
                alerts.push((f.id, "cab_pickup_stalled", f.cab_id()));
            }
        }
        alerts
    }

    fn footprints(
        &self,
        city: &City,
        tick: u64,
        x: i32,
        z: i32,
        radius: i32,
    ) -> impl Iterator<Item = movement::Motion> + '_ {
        self.parties(city, tick, x, z, radius).map(|(_, m)| m)
    }

    fn parties(
        &self,
        city: &City,
        tick: u64,
        x: i32,
        z: i32,
        radius: i32,
    ) -> impl Iterator<Item = (u32, movement::Motion)> + '_ {
        self.index(city)
            .walkers
            .nearby(x, z, radius + REACH + EXTENSION)
            .flat_map(move |id| {
                let resident = &self.state.people[id as usize - 1];
                let j = &self.state.journeys[resident.slot as usize];
                let facing = if resident.profile.companion == demography::Companion::Alone {
                    (0, 0)
                } else {
                    j.bearing(tick)
                };
                j.motion
                    .parts(resident.profile.companion, facing)
                    .map(move |m| (id, m))
            })
    }

    /// Expect the current stride to continue for at most three quarters
    /// of a second. A rider also allows for the person stopping suddenly.
    pub(crate) fn crossing_foot(
        &self,
        city: &City,
        tick: u64,
        point: (i32, i32),
        height: i32,
        after_ms: i32,
        radius: i32,
    ) -> Option<u32> {
        let (x, z) = point;
        let time = after_ms.min(750);
        let reach = radius + 2 * time;
        self.parties(city, tick, x, z, reach)
            .filter_map(|(id, m)| {
                let p = m.at(tick);
                if p.y.abs_diff(height) > 1350 || !p.within(x, z, reach) {
                    return None;
                }
                if p.within(x, z, radius) {
                    return Some(id);
                }
                if m.step == 0 {
                    return None;
                }
                let dt = (m.end - m.start).max(1) as i32;
                let lead = |v: i32| v * time * HZ as i32 / (1000 * dt);
                p.within(x - lead(m.b.x - m.a.x), z - lead(m.b.z - m.a.z), radius)
                    .then_some(id)
            })
            .min()
    }

    pub fn occupied(&self, city: &City, tick: u64, x: i32, z: i32, radius: i32) -> bool {
        let contains = |m: movement::Motion| m.at(tick).within(x, z, radius);
        if radius > 50000 {
            return self.state.journeys.iter().filter(|j| !j.indoor).any(|j| {
                j.motion
                    .parts(
                        self.state.people[j.id as usize - 1].profile.companion,
                        j.bearing(tick),
                    )
                    .any(contains)
            });
        }
        self.footprints(city, tick, x, z, radius).any(contains)
    }

    /// Test the closest point on the relative sweep of a moving vehicle
    /// disc and a walker's reserved step. A pedestrian can approach a
    /// parked car, so let the driver move away from existing overlap.
    pub(crate) fn approaching(
        &self,
        city: &City,
        tick: u64,
        from: (i32, i32),
        to: (i32, i32),
        radius: i32,
    ) -> bool {
        let (x, z) = from;
        let (u, v) = to;
        self.footprints(city, tick, u, v, radius + 500).any(|part| {
            let a = part.at(tick);
            if !a.within(x, z, radius + 1000) {
                return false;
            }
            let b = part.at(tick + 1);
            let (ax, az) = (i64::from(x - a.x), i64::from(z - a.z));
            let (bx, bz) = (i64::from(u - b.x), i64::from(v - b.z));
            let r = i64::from(radius).pow(2);
            let d = ax * ax + az * az;
            if d < r {
                return i64::from(u - x) * ax + i64::from(v - z) * az < 0;
            }
            let (dx, dz) = (bx - ax, bz - az);
            let dot = -(ax * dx + az * dz);
            if dot <= 0 {
                return false;
            }
            let span = dx * dx + dz * dz;
            if dot >= span {
                return bx * bx + bz * bz < r;
            }
            (d - r) * span < dot * dot
        })
    }

    pub fn gate_occupied(&self, city: &City, tick: u64, gate: u32) -> bool {
        let Some(g) = city.gates.get(gate as usize) else {
            return false;
        };
        let radius = g.reach + g.width / 2 + 1120;
        let inside = |m: movement::Motion| in_gate(g, m.at(tick), 560);
        if radius > 50000 {
            return self.state.journeys.iter().filter(|j| !j.indoor).any(|j| {
                j.motion
                    .parts(
                        self.state.people[j.id as usize - 1].profile.companion,
                        j.bearing(tick),
                    )
                    .any(inside)
            });
        }
        self.footprints(city, tick, g.x, g.z, radius).any(inside)
    }

    fn pose(&self, city: &City, tick: u64, trip: &Journey) -> Pose {
        let m = trip.motion;
        let mut at = m.at(tick);
        // Lanes can run over a different crossfall from the waypoint
        // centre. Keep a distinct path below an overpass on its own floor.
        if !trip.indoor
            && let Some(h) = city.bridge_level(at.x, at.z)
            && h.abs_diff(at.y) <= 780
        {
            at.y = h;
        }
        let p = &self.state.people[trip.id as usize - 1];
        let (dx, dz) = trip.bearing(tick);
        // Only the final approach to a recorded entrance can sound a door.
        // The low bits of action retain the resident's purpose.
        let mut action = p.next().action;
        if let Some(&place) = trip.path.last()
            && place & DOOR != 0
        {
            let door = &city.doors[(place ^ DOOR) as usize];
            if !door.through && at.within(door.x, door.z, 620) {
                action |= if door.kind == "glazed" {
                    2 << 24
                } else {
                    1 << 24
                };
            }
        }
        let mut flags = p.profile.flags(p.pace, self.state.wet, p.pattern);
        // Keep the indoor reach and stride on the walk to and from work.
        let fitted = p.shift.is_some()
            || p.visit
                .as_ref()
                .is_some_and(|v| self.index(city).bookings[v.booking].at_counter());
        if let Some(v) = &p.order
            && (p.stage == v.stage || p.stage == v.stage + 1)
        {
            flags |= bits::pack_fitted(1);
            if v.carrying(tick) {
                flags = (flags & !bits::pack_prop(u32::MAX)) | bits::pack_prop(3);
            }
        }
        Pose {
            id: trip.id,
            kind: kind::RESIDENT,
            // Look towards the driver who has the crossing, even when
            // the body remains aligned with the pedestrian's own route.
            controls: match trip.hold {
                Hold::Admission(id) | Hold::Vehicle(id) => id,
                _ => 0,
            },
            x: at.x,
            y: at.y,
            z: at.z,
            dx,
            dz,
            speed: (u64::from(m.step) * HZ / (m.end - m.start)) as i32,
            travel: m.travel(tick).min(i32::MAX as u64) as i32,
            flags: bits::pack_held(u32::from(trip.hold != Hold::Clear))
                | bits::pack_fitted(u32::from(fitted))
                | bits::pack_unsteady(p.unsteady(tick))
                | flags,
            action,
            ..Pose::default()
        }
    }

    pub(crate) fn resident_pose(
        &self,
        city: &City,
        traffic: &crate::Traffic,
        tick: u64,
        id: u32,
    ) -> Option<Pose> {
        let resident = self.state.people.get(id.checked_sub(1)? as usize)?;
        if resident.shift.is_some()
            && let Some(pose) = self.brewery_pose(city, traffic, tick, id)
        {
            return Some(pose);
        }
        if (resident.shift.is_some() || resident.order.is_some())
            && let Some(pose) = self.works_pose(city, tick, id)
        {
            return Some(pose);
        }
        if (resident.slot == CAB || resident.visit.is_some())
            && let Some(pose) = self.visiting_pose(city, tick, id)
        {
            return Some(pose);
        }
        let trip = self.state.journeys.get(resident.slot as usize)?;
        (!trip.indoor).then(|| self.pose(city, tick, trip))
    }

    pub(crate) fn sample(
        &self,
        city: &City,
        traffic: &crate::Traffic,
        tick: u64,
        x: i32,
        z: i32,
        radius: i32,
        out: &mut Vec<Pose>,
    ) {
        self.sample_works(city, tick, x, z, radius, out);
        self.in_breweries(city, traffic, tick, |_, p| {
            if p.parent == 0
                && (Point {
                    x: p.x,
                    y: p.y,
                    z: p.z,
                })
                .within(x, z, radius)
            {
                out.push(p)
            }
        });
        self.sample_pubs(city, tick, x, z, radius, out);
        // Regulars, including their journeys by cab, were sampled above.
        for fare in &self.state.fares {
            let p = &self.state.people[fare.id as usize - 1];
            if p.visit.is_none()
                && p.slot == CAB
                && (Point {
                    x: fare.pose.x,
                    z: fare.pose.z,
                    y: fare.pose.y,
                })
                .within(x, z, radius)
            {
                out.push(fare.pose);
            }
        }
        for j in &self.state.journeys {
            if !j.indoor && j.motion.at(tick).within(x, z, radius) {
                out.push(self.pose(city, tick, j));
            }
        }
    }

    pub(crate) fn inspect(
        &self,
        city: &City,
        traffic: &crate::Traffic,
        tick: u64,
        id: u32,
    ) -> Value {
        let Some(p) = id
            .checked_sub(1)
            .and_then(|i| self.state.people.get(i as usize))
        else {
            return Value::Null;
        };
        if p.role == Role::Unassigned {
            return json!({"id":id,"state":"unassigned"});
        }
        let location = |place: u32| {
            let pos = point(city, place);
            json!({"access":routing::access(city,place),"door":(place&DOOR!=0).then_some(place^DOOR),
                "x":pos.x,"z":pos.z,"y":pos.y})
        };
        let next = p.next();
        let mut result = json!({"id":id,"role":p.role,"profile":p.profile,"wardrobe":p.profile.wardrobe(),
            "outfit":p.profile.outfit(),"home":location(p.home),
            "work":location(p.work),"trips":p.trips,"state":"indoors","place":location(p.place),
            "scheduled":p.scheduled,"wake":p.wake,"destination":location(next.destination),"action":next.action});
        if let Some(beat) = &p.patrol {
            result["patrol"] = json!({"station":beat.station,"beat":beat.beat,"shiftStart":beat.start,
                "round":p.stage+1,"rounds":beat.rounds,"interval":beat.interval,"duration":beat.duration});
        }
        if p.role == Role::Dependent {
            result["destination"] = Value::Null;
            result["wake"] = Value::Null;
            result["scheduled"] = Value::Null;
            result["action"] = json!(0);
        }
        if let Some(fare) = self.state.fares.iter().find(|f| f.id == id) {
            result["cab"] = json!(fare.cab_id());
            result["waitingSince"] = json!(fare.waiting_since());
            if p.slot == CAB {
                result["state"] = json!(fare.activity());
                result["place"] = Value::Null;
                result["pose"] = json!(fare.pose);
            }
        }
        if let Some(order) = &p.order {
            result["order"] = order.inspect(tick);
            if let Some(pose) = self.works_pose(city, tick, id) {
                result["state"] = json!(order.activity(tick));
                result["pose"] = json!(pose);
                return result;
            }
        }
        if let Some(shift) = &p.shift {
            result["employment"] = shift.inspect(tick);
            if let Some(pose) = self
                .brewery_pose(city, traffic, tick, id)
                .or_else(|| self.works_pose(city, tick, id))
            {
                result["state"] = json!(if pose.parent != 0 {
                    "delivering_beer"
                } else {
                    shift.activity(tick)
                });
                result["pose"] = json!(pose);
                return result;
            }
        }
        if let Some(pose) = self.pub_pose(city, tick, id) {
            let booking = &self.index(city).bookings[p.visit.as_ref().unwrap().booking];
            result["state"] = json!(if booking.keeper {
                "pub_shift"
            } else {
                "at_pub"
            });
            result["pub"] = json!(booking.name);
            result["pose"] = json!(pose);
        } else if p.slot == ROUTING {
            result["state"] = json!("routing");
        } else if p.slot != NONE && p.slot != CAB {
            let j = &self.state.journeys[p.slot as usize];
            result["state"] = json!(if j.indoor {
                "awaiting_exit"
            } else if j.hold == Hold::Clear {
                "walking"
            } else {
                "waiting"
            });
            if !j.indoor {
                result["place"] = Value::Null;
                result["pose"] = json!(self.pose(city, tick, j));
            }
            result["hold"] = json!(j.hold);
            result["judgement"] = json!(movement::Judgement::of(p, tick, self.state.wet));
            result["since"] = json!(j.since);
            result["lastProgress"] = json!(j.progress);
            result["localProgress"] = json!(j.local);
            result["refuge"] = json!(j.refuge);
            result["wake"] = json!(j.motion.end);
            result["waypoint"] = json!(j.cursor);
            result["waypoints"] = json!(j.path.len());
        }
        result
    }

    pub fn stats(&self) -> Value {
        let s = &self.state;
        let mut districts = BTreeMap::<_, demography::Counts>::new();
        let mut student_returns = BTreeMap::new();
        let mut staff = vec![];
        let mut breweries = brewery::SITES.map(|site| json!({"name":site.name, "roster":[]}));
        let mut clocked = [0; brewery::SITES.len()];
        let mut orders = BTreeMap::new();
        let mut origins = BTreeMap::new();
        let mut carrying = 0;
        let mut delivered = 0;
        for (i, resident) in s.people.iter().enumerate() {
            if let Some(v) = &resident.order {
                orders.insert(v.due, i + 1);
                *origins.entry(resident.profile.area).or_insert(0u32) += 1;
                carrying += usize::from(v.carrying(s.tick));
                delivered += usize::from(v.home != 0 && v.home / DAY == s.tick / DAY);
            }
            if let Some(shift) = &resident.shift {
                if let Some((site, job)) = brewery::post(shift.slot) {
                    let k = brewery::SITES
                        .iter()
                        .position(|s| s.first == site.first)
                        .unwrap();
                    if self.on_site(i as u32 + 1)
                        && s.tick >= shift.punch + cooper::PRESS / 2
                        && s.tick < shift.out() + cooper::PRESS / 2
                    {
                        clocked[k] += 1;
                    }
                    breweries[k]["roster"]
                        .as_array_mut()
                        .unwrap()
                        .push(json!({"id":i+1,"post":shift.slot,"job":job.name}));
                } else {
                    staff.push(json!({"id":i+1,"post":shift.slot}));
                }
            }
            if resident.role != Role::Unassigned {
                districts
                    .entry(resident.profile.area)
                    .or_default()
                    .add(resident.profile);
                if let Some(record) = resident.profile.student_return {
                    *student_returns.entry(record).or_insert(0u32) += 1;
                }
            }
        }
        for (site, count) in breweries.iter_mut().zip(clocked) {
            site["clockedIn"] = json!(count);
        }
        let mut waiting = 0;
        let mut held = 0;
        let mut stalled = 0;
        let mut blocked_exit = 0;
        let mut vehicle = 0;
        let mut gates = 0;
        let (mut patrolling, mut prams, mut dogs) = (0, 0, 0);
        for j in &s.journeys {
            if s.tick - j.progress >= 15 * HZ
                && j.motion.at(s.tick).within(j.anchor.x, j.anchor.z, 999)
            {
                stalled += 1;
            }
            if j.indoor {
                blocked_exit += 1;
            } else {
                let p = &s.people[j.id as usize - 1];
                patrolling += usize::from(p.patrol.is_some());
                prams += usize::from(p.profile.companion == demography::Companion::Pram);
                dogs += usize::from(p.profile.companion == demography::Companion::Dog);
            }
            if j.hold != Hold::Clear {
                waiting += 1;
                if s.tick - j.since >= 15 * HZ {
                    held += 1;
                }
                if matches!(j.hold, Hold::Vehicle(_) | Hold::Admission(_)) {
                    vehicle += 1;
                }
                if matches!(j.hold, Hold::Crossing(_)) {
                    gates += 1;
                }
            }
        }
        let cab_riders = s
            .fares
            .iter()
            .filter(|f| s.people[f.id as usize - 1].slot == CAB)
            .count();
        json!({"people":s.people.len(),"active":s.journeys.len()-blocked_exit+cab_riders,
            "breweries":breweries,
            "cooper":{"employees":staff.len(),"roster":staff,"customers":orders.len(),"origins":origins,
                "nextOrder":orders.range(s.tick%DAY..).next().map(|(due,id)|json!({"due":due,"id":id})),
                "carrying":carrying,"delivered":delivered},
            "districts":districts,"studentReturns":student_returns,
            "indoors":s.people.len()-s.unassigned as usize-s.journeys.len()+blocked_exit-cab_riders,
            "completedCabTrips":s.cab_trips,
            "cabFares":s.fares.iter().map(|f| json!({"resident":f.id,"cab":f.cab_id(),"state":f.activity()})).collect::<Vec<_>>(),
            "unassigned":s.unassigned,"inferredHomes":s.inferred_homes,"inferredWorkplaces":s.inferred_jobs,
            "patrolling":patrolling,"prams":prams,"dogs":dogs,
            "journeys":s.journeys.len(),"completed":s.completed,"routing":s.requests.len(),
            "routeFailures":s.failed,"expanded":s.expanded,"waiting":waiting,"held":held,
            "stalled":stalled,"diversions":s.diversions,"atDoor":blocked_exit,"yielding":vehicle,"atGate":gates})
    }

    pub fn validate(&self, city: &City, count: u32, tick: u64) -> Result<(), String> {
        let s = &self.state;
        let invalid = || "Invalid population checkpoint".to_owned();
        let valid = |id: u32| {
            if id & DOOR == 0 {
                (id as usize) < city.walk.nodes.len()
            } else {
                ((id ^ DOOR) as usize) < city.doors.len()
            }
        };
        if s.tick != tick
            || s.demand.len() != city.walk.nodes.len()
            || s.queues.len() != city.walk.nodes.len()
            || s.people.len() != count as usize
            || s.journeys.len() + s.requests.len() > s.people.len()
            || s.pops as usize > city.walk.edges.len() * 2 + 1
            || s.pops > 0 && s.requests.is_empty()
        {
            return Err(invalid());
        }
        let graph = Network::new(&city.walk);
        let mut regulars = s.regulars.iter();
        let mut reserved = vec![false; crate::services::town::bookings().len()];
        let mut selected = vec![false; s.people.len()];
        cooper::validate(&s.people, city, tick).map_err(|_| invalid())?;
        for &id in &s.requests {
            if id == 0
                || id as usize > s.people.len()
                || selected[id as usize - 1]
                || s.people[id as usize - 1].slot != ROUTING
            {
                return Err(invalid());
            }
            selected[id as usize - 1] = true;
        }
        let mut missing = 0;
        for (i, p) in s.people.iter().enumerate() {
            if let Some(v) = &p.visit {
                if regulars.next() != Some(&(i as u32 + 1))
                    || p.role == Role::Unassigned
                    || p.patrol.is_some()
                    || v.booking >= reserved.len()
                    || reserved[v.booking]
                    || v.node as usize >= city.walk.nodes.len()
                    || v.unsteady > 3
                    || v.stage == 0
                    || v.stage >= p.leg_count() - 1
                    || v.arrived > tick
                    || v.leave >= DAY
                    || v.set_off >= v.leave
                    || v.travel >= v.leave - v.set_off
                {
                    return Err(invalid());
                }
                reserved[v.booking] = true;
            }
            if p.role == Role::Unassigned {
                if p.slot != NONE || p.wake != u64::MAX {
                    return Err(invalid());
                }
                missing += 1;
                continue;
            }
            if !(790..=1570).contains(&p.pace)
                || p.profile.dress > crate::protocol::garb::CONSTABLE
                || p.profile.variant >= crate::protocol::garb::VARIANTS
                || p.patrol.is_some() != (p.role == Role::Constable)
                || p.patrol.as_ref().is_some_and(|b| {
                    b.rounds < 2
                        || b.interval == 0
                        || b.interval > DAY / u64::from(b.rounds)
                        || b.start >= DAY
                        || b.path.len() < 4
                        || b.path.first() != Some(&p.work)
                        || b.path.last() != Some(&p.work)
                        || b.path.iter().any(|&n| n & DOOR != 0 || !valid(n))
                        || b.path
                            .windows(2)
                            .any(|edge| !graph.linked(edge[0], edge[1]))
                })
                || (p.role == Role::Dependent && (p.slot != NONE || p.wake != u64::MAX))
                || p.stage >= p.leg_count()
                || p.scheduled > p.wake
                || ![p.home, p.work, p.shop, p.calls[0], p.calls[1], p.place]
                    .iter()
                    .all(|&place| valid(place))
                || match p.slot {
                    CAB => !s.fares.iter().any(|f| f.id == i as u32 + 1),
                    ROUTING => !selected[i],
                    NONE => p.wake <= s.tick,
                    slot => s
                        .journeys
                        .get(slot as usize)
                        .is_none_or(|j| j.id != i as u32 + 1),
                }
            {
                return Err(invalid());
            }
        }
        if missing != s.unassigned || regulars.next().is_some() {
            return Err(invalid());
        }
        for (slot, j) in s.journeys.iter().enumerate() {
            let m = j.motion;
            if j.id == 0
                || j.id as usize > s.people.len()
                || j.cursor == 0
                || j.cursor as usize > j.path.len()
                || m.start > s.tick
                || m.end <= s.tick
                || m.end - m.start > HORIZON
                || j.since > s.tick
                || j.progress > s.tick
                || !j.local.valid()
                || j.local.since > s.tick
                || j.refuge.is_some_and(|r| {
                    r.until > s.tick + HZ
                        || r.goal.y.unsigned_abs() > 101_000_000
                        || !m.a.within(r.goal.x, r.goal.z, 12_000)
                })
                || m.step > REACH as u32
                || m.mileage > u32::MAX as u64
                || j.credit >= HZ as u32
                || j.facing.0.unsigned_abs() > 1_000_100
                || j.facing.1.unsigned_abs() > 1_000_100
                || [m.a, m.b, j.anchor].iter().any(|p| {
                    p.x.unsigned_abs() > 101_000_000
                        || p.z.unsigned_abs() > 101_000_000
                        || p.y.unsigned_abs() > 101_000_000
                })
                || m.a.distance(m.b) > m.step + 2
                || (m.step == 0 && m.a != m.b)
                || matches!(j.hold,Hold::Person(id) if id==0 || id > count || id == j.id)
                || matches!(j.hold,Hold::Crossing(k) if k as usize >= city.gates.len())
                || !j.path.iter().all(|&place| valid(place))
                || j.path.windows(3).any(|p| p[1] & DOOR != 0)
            {
                return Err(invalid());
            }
            let p = &s.people[j.id as usize - 1];
            if p.slot as usize != slot
                || j.path[0] != p.place
                || j.path.last() != Some(&p.next().destination)
                || j.path.windows(2).any(|pair| {
                    if (pair[0] | pair[1]) & DOOR != 0 {
                        routing::access(city, pair[0]) != routing::access(city, pair[1])
                    } else {
                        !graph.linked(pair[0], pair[1])
                    }
                })
            {
                return Err(invalid());
            }
        }
        Ok(())
    }
}
