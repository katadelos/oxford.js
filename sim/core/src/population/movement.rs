use super::{
    DOOR, NONE, Point, Progress, Resident, demography::Companion, routing::point, street::Approach,
};
use crate::{City, Gate, HZ, Obstacle, Pose, direction, protocol::entity};
use serde::{Deserialize, Serialize};

pub(super) use crate::protocol::entity::GATE;
pub(super) const HORIZON: u64 = 24;
// Covers the longest committed sweep with room for integer rounding.
pub(super) const REACH: i32 = 660;
// Centre separations, including a margin for rounding each sweep.
pub(super) const EXTENSION: i32 = 1320;
const GAP: i32 = 710;
const HEADWAY: i32 = 1120;
const SIDE_ON: i32 = 630;
// A stalled pedestrian can turn sideways through a narrow passage. Keep
// extra room above 530 mm for rounding in both committed linear sweeps.
const SQUEEZE: i32 = 550;

/// Spatial lookup is derived from committed segment origins. Hash collisions
/// only add candidates. Exact geometry and stable IDs resolve all decisions.
#[derive(Debug, Clone)]
pub(super) struct Grid {
    cell: i32,
    buckets: Vec<Vec<u32>>,
    used: Vec<usize>,
}

impl Grid {
    pub fn new(size: usize, cell: i32) -> Self {
        Self {
            cell,
            buckets: vec![Vec::new(); size],
            used: Vec::new(),
        }
    }
    fn bucket(&self, i: i32, j: i32) -> usize {
        ((i as u32).wrapping_mul(73856093) ^ (j as u32).wrapping_mul(19349663)) as usize
            & (self.buckets.len() - 1)
    }
    fn key(&self, p: Point) -> usize {
        self.bucket(p.x.div_euclid(self.cell), p.z.div_euclid(self.cell))
    }
    pub fn insert(&mut self, id: u32, p: Point) {
        let k = self.key(p);
        self.buckets[k].push(id);
    }
    pub fn remove(&mut self, id: u32, p: Point) {
        let k = self.key(p);
        let slot = &mut self.buckets[k];
        let index = slot
            .iter()
            .position(|v| *v == id)
            .expect("missing walking reservation");
        slot.swap_remove(index);
    }
    pub fn relocate(&mut self, id: u32, from: Point, to: Point) {
        if self.key(from) != self.key(to) {
            self.remove(id, from);
            self.insert(id, to);
        }
    }
    pub fn nearby(&self, x: i32, z: i32, r: i32) -> impl Iterator<Item = u32> + '_ {
        let cols =
            x.saturating_sub(r).div_euclid(self.cell)..=x.saturating_add(r).div_euclid(self.cell);
        let rows =
            z.saturating_sub(r).div_euclid(self.cell)..=z.saturating_add(r).div_euclid(self.cell);
        rows.flat_map(move |j| {
            cols.clone()
                .flat_map(move |i| self.buckets[self.bucket(i, j)].iter().copied())
        })
    }
    pub fn obstacles(&mut self, items: &[Obstacle]) -> i32 {
        for k in self.used.drain(..) {
            self.buckets[k].clear();
        }
        let mut radius = 0;
        for (i, item) in items.iter().enumerate() {
            if item.id >= GATE {
                continue;
            }
            let k = self.bucket(item.x.div_euclid(self.cell), item.z.div_euclid(self.cell));
            let bucket = &mut self.buckets[k];
            if bucket.is_empty() {
                self.used.push(k);
            }
            bucket.push(i as u32);
            radius = radius.max(item.radius);
        }
        radius
    }
}

pub(super) fn in_gate(g: &Gate, p: Point, margin: i32) -> bool {
    let (u, v) = g.local(p.x, p.z);
    u.abs() <= g.reach + margin && v.abs() <= g.width / 2 + margin
}

/// The survey width is the interval of clear centres plus 240 mm.
/// Walk on the left where the measured span can pass two shoulders. A
/// detour vertex with no measured width stays on the surveyed line.
fn waypoint(city: &City, path: &[u32], i: usize, id: u32) -> Point {
    let p = point(city, path[i]);
    if i == 0 || i + 1 == path.len() || path[i] & DOOR != 0 {
        return p;
    }
    let width = city.walk.nodes[path[i] as usize].width;
    // A wide path can carry two files in each direction. Keep the same
    // preference for the entire journey and merge at narrower stations.
    let room = (width / 2 - 120).max(0);
    if room == 0 {
        return p;
    }
    let a = point(city, path[i - 1]);
    let b = point(city, path[i + 1]);
    let len = i64::from(a.distance(b).max(1));
    let lane = |offset: i64| Point {
        x: p.x + (i64::from(b.z - a.z) * offset / len) as i32,
        z: p.z - (i64::from(b.x - a.x) * offset / len) as i32,
        y: p.y,
    };
    // A partial second file leaves two walkers trying to share a lane.
    // Merge into one file before the available footway narrows.
    if id & 1 != 0 && room >= 380 + GAP + 20 {
        let q = lane(i64::from(room.min(1140)));
        if city.clear(q.x, q.z, 230) {
            return q;
        }
    }
    lane(i64::from(room.min(380)))
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub(super) struct Journey {
    pub id: u32,
    pub path: Vec<u32>,
    pub cursor: u32,
    pub motion: Motion,
    /// Body bearing at the start of the sweep. A short sidestep need
    /// not point the whole body in the direction of travel.
    pub facing: (i32, i32),
    pub hold: Hold,
    pub since: u64,
    // Count actual progress. Turning a shoulder or shuffling back and
    // forth in a queue does not mean that the queue has cleared.
    pub anchor: Point,
    pub progress: u64,
    pub local: Progress,
    pub refuge: Option<Refuge>,
    pub reconsider: u64,
    pub indoor: bool,
    /// Only the fraction of a millimetre is carried through a bend.
    pub credit: u32,
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize)]
pub(super) struct Refuge {
    pub goal: Point,
    pub vehicle: u32,
    pub until: u64,
}

// The same resident makes the same trade-offs throughout the trip.
// Encumbrance and footing change how quickly they can actually act.
#[derive(Serialize)]
pub(super) struct Judgement {
    reaction: u32,
    patience: u64,
    caution: u32,
    hurry: u32,
}

impl Judgement {
    fn patience(p: &Resident) -> u64 {
        82 + u64::from((p.pattern >> 8) % 79) + 24 * u64::from(p.accompanied())
    }

    pub fn of(p: &Resident, tick: u64, wet: bool) -> Self {
        let load = match p.profile.companion {
            Companion::Alone => 0,
            Companion::Dog => 1,
            Companion::Pram => 2,
        };
        let slow = load + p.unsteady(tick) + u32::from(wet);
        Self {
            reaction: 5 + (p.pattern & 7) + slow * 2,
            patience: Self::patience(p),
            caution: ((p.pattern >> 16) % 13) + load * 4,
            hurry: (119 + (p.pattern >> 24) % 14 - slow * 6).max(100),
        }
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub(super) enum Hold {
    Clear,
    Person(u32),
    Vehicle(u32),
    Crossing(u32),
    Admission(u32),
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize)]
pub(super) struct Motion {
    pub a: Point,
    pub b: Point,
    pub start: u64,
    pub end: u64,
    pub mileage: u64,
    pub step: u32,
}

impl Motion {
    // Use the same reservation for the person and the load. Two discs
    // follow the pram's wheelbase, one covers the dog beside its handler.
    // The walker remains the sole owner of the spatial index entry.
    pub fn parts(self, companion: Companion, facing: (i32, i32)) -> impl Iterator<Item = Motion> {
        let offsets: &[(i32, i32)] = match companion {
            Companion::Alone => &[],
            Companion::Pram => &[(0, 705), (0, 1320)],
            Companion::Dog => &[(440, 440)],
        };
        std::iter::once(self).chain(offsets.iter().map(move |&(side, along)| {
            let (u, v) = facing;
            let x = (u * along + v * side) / crate::UNIT;
            let z = (v * along - u * side) / crate::UNIT;
            let offset = |p: Point| Point {
                x: p.x + x,
                z: p.z + z,
                ..p
            };
            Motion {
                a: offset(self.a),
                b: offset(self.b),
                ..self
            }
        }))
    }

    // Shorten a sideways or backward step *before* reserving it. Keep a
    // little room to retreat while the body pivots, then open the stride.
    fn turning(mut self, facing: (i32, i32)) -> Self {
        if facing != (0, 0) && self.step >= 8 {
            let along = i64::from(facing.0) * i64::from(self.b.x - self.a.x)
                + i64::from(facing.1) * i64::from(self.b.z - self.a.z);
            let full = i64::from(self.step);
            if along < full * 500_000 {
                let step = ((3 * full + along / 250_000) / 5).max(full / 4) as u32;
                self.b = self.a.lerp(self.b, step, self.step);
                self.step = step;
            }
        }
        self
    }

    pub fn at(self, tick: u64) -> Point {
        if tick >= self.end || self.step == 0 {
            return self.b;
        }
        if tick <= self.start {
            return self.a;
        }
        self.a.lerp(
            self.b,
            (tick - self.start) as u32,
            (self.end - self.start) as u32,
        )
    }
    pub fn travel(self, tick: u64) -> u64 {
        if tick >= self.end {
            return self.mileage + u64::from(self.step);
        }
        self.mileage
            + u64::from(self.step) * tick.saturating_sub(self.start) / (self.end - self.start)
    }
    fn conflicts(self, other: Self, a: Point, separation: i32) -> bool {
        let b = other.at(self.end);
        if other.end > self.start && other.end < self.end {
            let turn = self.at(other.end);
            closes(self.a, turn, a, b, separation) || closes(turn, self.b, b, b, separation)
        } else {
            // If our shorter sweep ends first, we may have to wait
            // there. Keep that endpoint clear for the rest of the
            // neighbour's already committed movement.
            closes(self.a, self.b, a, b, separation)
                || other.end > self.end && closes(self.b, self.b, b, other.b, SIDE_ON)
        }
    }
}

// Minimum simultaneous separation on two linear sweeps. When space is
// already tight, permit a movement that only increases the separation.
fn closes(a: Point, b: Point, c: Point, d: Point, r: i32) -> bool {
    let x = i64::from(a.x) - i64::from(c.x);
    let z = i64::from(a.z) - i64::from(c.z);
    if x.abs() > i64::from(r + 2 * REACH) || z.abs() > i64::from(r + 2 * REACH) {
        return false;
    }
    let dx = i64::from((b.x - a.x) - (d.x - c.x));
    let dz = i64::from((b.z - a.z) - (d.z - c.z));
    let approach = -(x * dx + z * dz);
    if approach <= 0 {
        return false;
    }
    let len = (dx * dx + dz * dz).max(1);
    let (u, v) = if approach >= len {
        (x + dx, z + dz)
    } else {
        (x + dx * approach / len, z + dz * approach / len)
    };
    u * u + v * v < i64::from(r) * i64::from(r)
}

pub(super) struct Neighbours<'a> {
    pub city: &'a City,
    pub walkers: &'a Grid,
    pub vehicles: &'a Grid,
    pub obstacles: &'a [Obstacle],
    pub passing: &'a [Pose],
    pub wet: bool,
    pub radius: i32,
    pub approach: i32,
    pub closed: &'a [bool],
    pub people: &'a [super::Resident],
    pub journeys: &'a [Journey],
}

impl Neighbours<'_> {
    // Look a second ahead in the walker's frame. Match a slower leader
    // and spend free space gradually. For opposing traffic, predict the
    // lateral gap at the encounter before committing to the next stride.
    // Forecasts guide the choice only. Every actual sweep still has to fit.
    fn anticipate(
        &self,
        id: u32,
        tick: u64,
        a: Point,
        end: Point,
        length: u32,
        pace: u32,
    ) -> (u32, Option<Hold>) {
        const LOOK: i32 = 2900;
        let (u, v) = (i64::from(end.x - a.x), i64::from(end.z - a.z));
        let len = i64::from(length);
        let mut speed = pace as i32;
        let mut meeting = (LOOK + 1, NONE);
        for other in self.walkers.nearby(a.x, a.z, LOOK + REACH) {
            if other == id {
                continue;
            }
            let j = &self.journeys[self.people[other as usize - 1].slot as usize];
            let m = j.motion;
            if !a.within(m.a.x, m.a.z, LOOK + REACH) || a.y.abs_diff(m.a.y) > 1350 {
                continue;
            }
            let p = m.at(tick);
            let (x, z) = (i64::from(p.x - a.x), i64::from(p.z - a.z));
            let ahead = ((x * u + z * v) / len) as i32;
            if !(1..=LOOK).contains(&ahead) || ahead > length as i32 + GAP {
                continue;
            }
            let across = ((z * u - x * v) / len) as i32;
            if across.abs() > 1850 {
                continue;
            }
            let (dx, dz) = (i64::from(m.b.x - m.a.x), i64::from(m.b.z - m.a.z));
            let divisor = len * (m.end - m.start).max(1) as i64;
            let forward = ((dx * u + dz * v) * HZ as i64 / divisor) as i32;
            let side = ((dz * u - dx * v) * HZ as i64 / divisor) as i32;
            let closing = pace as i32 - forward;
            if closing <= 0 {
                continue;
            }
            let predicted = across + side * ahead.min(closing) / closing;
            if predicted.abs() > GAP + 20 && predicted * across > 0 {
                continue;
            }
            let opposed = forward < -150
                || m.step == 0 && u * i64::from(j.facing.0) + v * i64::from(j.facing.1) < 0;
            if opposed && ahead < closing + GAP {
                meeting = meeting.min((ahead, other));
            }
            // Three quarters of a second to consume free space behind
            // the leader. A stopped queue leaves room for one full step.
            if across.abs() < GAP || predicted.abs() < GAP {
                let limit = forward.max(0) + (ahead - HEADWAY) * 4 / 3;
                speed = speed.min(limit.max(230));
            }
        }
        (
            speed as u32,
            (meeting.1 != NONE).then_some(Hold::Person(meeting.1)),
        )
    }

    // Only a final refusal needs the stable lowest blocker ID. Intermediate
    // swept probes need a yes/no answer and can stop at the first conflict.
    pub fn conflict(
        &self,
        id: u32,
        m: Motion,
        entering: bool,
        clearance: i32,
        explain: bool,
    ) -> Hold {
        let resident = &self.people[id as usize - 1];
        let companion = resident.profile.companion;
        if companion == Companion::Alone {
            return self.clearance(id, m, entering, clearance, explain);
        }
        let mut facing = self.journeys[resident.slot as usize].bearing(m.start);
        if facing == (0, 0) {
            facing = direction((m.b.x - m.a.x) * 4096, (m.b.z - m.a.z) * 4096);
        }
        for part in m.parts(companion, facing) {
            let blocked = self.clearance(id, part, entering, clearance.max(GAP), explain);
            if blocked != Hold::Clear {
                return blocked;
            }
        }
        Hold::Clear
    }

    fn clearance(&self, id: u32, m: Motion, entering: bool, clearance: i32, explain: bool) -> Hold {
        for (i, g) in self.city.gates.iter().enumerate() {
            if self.closed[i] && (entering || !in_gate(g, m.a, 560)) && in_gate(g, m.b, 560) {
                return Hold::Crossing(i as u32);
            }
        }
        let mut blocker = NONE;
        for i in self
            .vehicles
            .nearby(m.a.x, m.a.z, self.radius + REACH + 450)
        {
            let obj = &self.obstacles[i as usize];
            if obj.id >= blocker || !m.a.within(obj.x, obj.z, obj.radius + REACH + 450) {
                continue;
            }
            if !obj.at_level(m.a.y) {
                continue;
            }
            let hit = if let Some(body) = obj.body {
                let (a, b) = body.local(m.a.x - obj.x, m.a.z - obj.z);
                let (c, d) = body.local(m.b.x - obj.x, m.b.z - obj.z);
                let start = Point { x: a, z: b, y: 0 };
                let finish = Point { x: c, z: d, y: 0 };
                // Leave the driver a steering margin. Otherwise each
                // step can fill the few centimetres just cleared by the
                // previous wheel, pinning both parties against the next.
                // A walker already pinned against masonry must still be
                // able to edge forwards along the shafts. Keep the full
                // contact discs, but allow the extra margin to be used.
                let trapped = !entering
                    && clearance <= SIDE_ON
                    && a.abs() < body.half
                    && b.abs() < body.width + 435;
                let shoulder = if trapped {
                    285
                } else if body.speed != 0 || body.asking {
                    435
                } else {
                    320
                };
                // The space behind the horse belongs to the following
                // wheels. A walker may leave it or walk parallel, but
                // cannot step in between the shafts and the front axle.
                let cuts_in = !trapped
                    && (body.speed != 0 || body.asking)
                    && c.abs() < body.half
                    && d.abs() < body.width + shoulder
                    && (entering || d.abs() < b.abs() || a.abs() >= body.half);
                cuts_in
                    || self.city.vehicles[body.model as usize].discs[..body.discs]
                        .iter()
                        .any(|&[along, r]| {
                            let (station, side) = body.swing.local(along);
                            let centre = Point {
                                x: station - body.centre,
                                z: side,
                                y: 0,
                            };
                            entering && start.within(centre.x, centre.z, r + shoulder)
                                || closes(start, finish, centre, centre, r + shoulder)
                        })
            } else {
                let p = Point {
                    x: obj.x,
                    z: obj.z,
                    y: m.a.y,
                };
                entering && m.a.within(p.x, p.z, obj.radius + 285)
                    || closes(m.a, m.b, p, p, obj.radius + 285)
            };
            if hit {
                if !explain {
                    return Hold::Vehicle(obj.id);
                }
                blocker = obj.id;
            }
        }
        if blocker != NONE {
            return Hold::Vehicle(blocker);
        }
        let mut person = NONE;
        for other in self
            .walkers
            .nearby(m.a.x, m.a.z, HEADWAY + m.step as i32 + REACH + EXTENSION)
        {
            if other == id || other >= person {
                continue;
            }
            let resident = &self.people[other as usize - 1];
            let j = &self.journeys[resident.slot as usize];
            let extra = if resident.profile.companion == Companion::Alone {
                0
            } else {
                EXTENSION
            };
            if (j.motion.a.y - m.a.y).abs() > 1350
                || !m.a.within(
                    j.motion.a.x,
                    j.motion.a.z,
                    HEADWAY + m.step as i32 + j.motion.step as i32 + 2 + extra,
                )
            {
                continue;
            }
            // A following queue leaves room for the front person to turn.
            // The next lane and passing arcs need only shoulder clearance.
            let (dx, dz) = (i64::from(m.b.x - m.a.x), i64::from(m.b.z - m.a.z));
            let facing = if extra == 0 {
                (0, 0)
            } else {
                j.bearing(m.start)
            };
            for part in j.motion.parts(resident.profile.companion, facing) {
                let p = part.at(m.start);
                let across = dx * i64::from(p.z - m.a.z) - dz * i64::from(p.x - m.a.x);
                let gap = if clearance == HEADWAY && across.abs() < i64::from(m.step) * 510 {
                    HEADWAY
                } else {
                    clearance.min(GAP)
                };
                // A doorway may only admit one person. Leave space for
                // an arrival to finish before stepping out into their path.
                if entering && m.a.within(p.x, p.z, HEADWAY) || m.conflicts(part, p, gap) {
                    if !explain {
                        return Hold::Person(other);
                    }
                    person = person.min(other);
                    break;
                }
            }
        }
        if person != NONE {
            Hold::Person(person)
        } else {
            Hold::Clear
        }
    }
}

impl Journey {
    // Check the whole walk to a standing place in strides so the same
    // neighbour and gate tests apply all the way to the kerb.
    fn refuge(
        &self,
        near: &Neighbours<'_>,
        tick: u64,
        body: Approach,
        vehicle: u32,
        along: i32,
        preferred: i32,
        opposite: i32,
        pace: u32,
    ) -> Refuge {
        let a = self.motion.b;
        if let Some(r) = self.refuge
            && r.vehicle == vehicle
            && tick < r.until
            && self.hold == Hold::Clear
            && !a.within(r.goal.x, r.goal.z, 90)
        {
            return r;
        }
        let aim = |forward, across| {
            let (dx, dz) = body.world(forward, across);
            Point {
                x: a.x + dx,
                z: a.z + dz,
                ..a
            }
        };
        let sign = if along < 0 { -1 } else { 1 };
        let mut best = i32::MAX;
        let mut goal = aim(0, preferred);
        let companion = near.people[self.id as usize - 1].profile.companion;
        for across in [preferred, opposite] {
            for forward in [0, 800 * sign, -800 * sign, 1500 * sign, -1500 * sign] {
                let mut b = aim(forward, across);
                let distance = a.distance(b);
                let mut score = distance as i32
                    + 1350 * i32::from(across == opposite)
                    + 200 * i32::from(forward * sign < 0);
                if score >= best || distance > 7000 || distance == 0 {
                    continue;
                }
                let mut level = a.y;
                let n = distance.div_ceil(210);
                if (1..=n).any(|i| {
                    let q = a.lerp(b, i, n);
                    let Ok(y) = q.stride(near.city, level) else {
                        return true;
                    };
                    level = y;
                    false
                }) {
                    continue;
                }
                b.y = level;
                let n = distance.div_ceil(540);
                let ticks = (u64::from(distance) * HZ).div_ceil(u64::from(pace));
                let mut origin = a;
                if (1..=n).any(|i| {
                    let next = a.lerp(b, i, n);
                    let probe = Motion {
                        a: origin,
                        b: next,
                        step: origin.distance(next),
                        start: tick + ticks * u64::from(i - 1) / u64::from(n),
                        end: tick + ticks * u64::from(i) / u64::from(n),
                        mileage: 0,
                    };
                    origin = next;
                    near.conflict(self.id, probe, false, SIDE_ON, false) != Hold::Clear
                }) {
                    continue;
                }
                if companion != Companion::Alone {
                    let bearing = direction(b.x - a.x, b.z - a.z);
                    let stop = Motion {
                        a: b,
                        b,
                        step: 0,
                        start: tick + ticks,
                        end: tick + ticks + 1,
                        mileage: 0,
                    };
                    if stop.parts(companion, bearing).any(|part| {
                        !near.city.clear(part.a.x, part.a.z, 230)
                            || near.clearance(self.id, part, true, GAP, false) != Hold::Clear
                    }) {
                        continue;
                    }
                }
                // Avoid a second team reaching the gap as we arrive, or
                // shortly afterwards. Prefer room to stand off the road.
                if near.vehicles.nearby(b.x, b.z, near.radius + 9500).any(|i| {
                    let o = &near.obstacles[i as usize];
                    if o.id == vehicle || !o.at_level(b.y) {
                        return false;
                    }
                    let Some(other) = Approach::of(o, near.passing) else {
                        return false;
                    };
                    let (s, t) = other.local(b);
                    if t < -other.left - 430 || t > other.right + 430 {
                        return false;
                    }
                    let travel = |dt: u64| {
                        (i64::from(other.speed) * dt.min(3 * HZ) as i64 / HZ as i64) as i32
                    };
                    let first = s - travel(ticks.saturating_sub(HZ / 2));
                    let last = s - travel(ticks + HZ);
                    first.min(last) < other.half + 450 && first.max(last) > -other.half - 450
                }) {
                    score += 5500;
                }
                if near.city.road_level(b.x, b.z, 0).is_some() {
                    score += 950
                }
                if score < best {
                    best = score;
                    goal = b;
                }
            }
        }
        // If every full route is occupied we can still edge sideways.
        // The actual next stride is checked even with a remembered goal.
        Refuge {
            goal,
            vehicle,
            until: tick + if best == i32::MAX { 6 } else { HZ / 2 },
        }
    }

    pub fn bearing(&self, tick: u64) -> (i32, i32) {
        let m = self.motion;
        let (x, z) = (m.b.x - m.a.x, m.b.z - m.a.z);
        if x == 0 && z == 0 {
            return self.facing;
        }
        // Scale before normalising even the shortest one-tick stride.
        let target = || direction(x * 4096, z * 4096);
        if self.facing == (0, 0) {
            return target();
        }
        let (u, v) = (i64::from(self.facing.0), i64::from(self.facing.1));
        let dot = u * i64::from(x) + v * i64::from(z);
        let cross = u * i64::from(z) - v * i64::from(x);
        // Ignore quantisation of short strides within two degrees.
        if cross.abs() * 30 <= dot {
            return self.facing;
        }
        // Rotate by at most 2 atan(t/30), about 230 degrees/s at 60Hz.
        // The half-angle identity keeps the whole turn in integer space.
        let t = (tick.min(m.end) - m.start) as i64;
        let (c, s, d) = (900 - t * t, 60 * t, 900 + t * t);
        if dot >= 0 && cross.abs() * c <= dot * s {
            return target();
        }
        let s = if cross < 0 { -s } else { s };
        (((u * c - v * s) / d) as i32, ((v * c + u * s) / d) as i32)
    }

    /// Prefer forward motion through the available space. A tangent to
    /// one neighbour can lead straight into another, so check each swept
    /// alternative against the complete local set before committing one.
    fn pass(
        &self,
        near: &Neighbours<'_>,
        cursor: u32,
        end: Point,
        motion: Motion,
        blocker: Hold,
        escape: Option<Point>,
        early: bool,
    ) -> Option<Motion> {
        let a = motion.a;
        let aim = escape.unwrap_or(end);
        let (u, v) = (i64::from(aim.x - a.x), i64::from(aim.z - a.z));
        let patience = Judgement::patience(&near.people[self.id as usize - 1]);
        let delayed =
            motion.start - self.progress >= patience || motion.start - self.local.since >= 12 * HZ;
        let mut side = 1;
        let facing = self.bearing(motion.start);
        if let Hold::Person(id) = blocker {
            let other = &near.journeys[near.people[id as usize - 1].slot as usize];
            let c = other.motion.at(motion.start);
            if !early && !delayed && escape.is_none() && other.hold != Hold::Person(self.id) {
                let target = other.target(near.city);
                if u * i64::from(target.x - c.x) + v * i64::from(target.z - c.z) > 0 {
                    return None;
                }
            }
            // Stay on the same side once a pass has begun.
            if i64::from(c.z - a.z) * u + 60 * i64::from(a.distance(aim)) < i64::from(c.x - a.x) * v
            {
                side = -1
            }
        }
        let i = cursor as usize;
        let from = point(near.city, self.path[i - 1]);
        let to = point(near.city, self.path[i]);
        let width = |p: u32| {
            if p & DOOR != 0 {
                near.city.doors[(p ^ DOOR) as usize].width
            } else {
                near.city.walk.nodes[p as usize].width
            }
        };
        let urgent = escape.is_some() || matches!(blocker, Hold::Vehicle(_));
        let room = if escape.is_some() && delayed {
            // A turning horse can already have pushed us farther from
            // the walking line than an ordinary pass. Allow the same
            // checked arcs out to the far end of the team.
            4700
        } else if urgent {
            2600
        } else {
            ((width(self.path[i - 1]) + width(self.path[i])) / 4 - 120)
                .clamp(if delayed { 1300 } else { 650 }, 2000)
        };
        let (dx, dz) = (i64::from(to.x - from.x), i64::from(to.z - from.z));
        let len = (dx * dx + dz * dz).max(1);
        let clearance = if motion.start - self.progress >= patience + 3 * HZ && !early {
            SQUEEZE
        } else if delayed || escape.is_some() {
            SIDE_ON
        } else {
            GAP
        };
        // Keep both feet in the passage. A blocked walker can back away to
        // yield to oncoming traffic only after attempting the forward arcs.
        let arcs: &[(i64, i64)] = if early {
            &[(5, 2), (3, 2)]
        } else if !urgent {
            &[(1, 0), (5, 1), (3, 2), (1, 2), (0, 1), (-1, 3), (-1, 1)]
        } else {
            &[(3, 2), (1, 2), (0, 1), (-1, 3), (-1, 1)]
        };
        for &(along, lateral) in arcs {
            if along < 0 && !urgent && !delayed {
                break;
            }
            for sign in [side, -side] {
                // Follow the pavement on a steady offset before merging
                // back to the waypoint. Aiming every step at a shared
                // station makes the two files turn repeatedly into each other.
                let (vx, vz) = if lateral == 0 {
                    if sign != side || dx * u + dz * v <= 0 {
                        continue;
                    }
                    (dx, dz)
                } else {
                    (
                        along * u + lateral * v * sign,
                        along * v - lateral * u * sign,
                    )
                };
                let norm = ((vx * vx + vz * vz) as u64).saturating_sub(1).isqrt() as i64 + 1;
                let mut b = a;
                b.x += (vx * i64::from(motion.step) / norm) as i32;
                b.z += (vz * i64::from(motion.step) / norm) as i32;
                if b == a {
                    continue;
                }
                let t = (dx * i64::from(b.x - from.x) + dz * i64::from(b.z - from.z)).clamp(0, len);
                let centre = |lo: i32, delta: i64| {
                    lo + if let Some(n) = delta.checked_mul(t) {
                        (n / len) as i32
                    } else {
                        (i128::from(delta) * i128::from(t) / i128::from(len)) as i32
                    }
                };
                if !b.within(centre(from.x, dx), centre(from.z, dz), room) {
                    continue;
                }
                b.y = centre(from.y, i64::from(to.y - from.y));
                let attempt = Motion { b, ..motion }.turning(facing);
                if near.conflict(self.id, attempt, false, clearance, false) == Hold::Clear
                    && near.city.clear(attempt.b.x, attempt.b.z, 230)
                {
                    return Some(attempt);
                }
            }
        }
        None
    }

    pub fn new(
        city: &City,
        id: u32,
        mut path: Vec<u32>,
        origin: u32,
        goal: u32,
        tick: u64,
        mut initial: u64,
    ) -> Self {
        if origin & DOOR != 0 {
            path.insert(0, origin);
        }
        if goal & DOOR != 0 {
            path.push(goal);
        }
        let mut a = point(city, path[0]);
        let mut i = 1;
        let mut mileage = 0;
        // A start checkpoint can fall part way through an existing trip.
        while i < path.len() && initial > 0 {
            let b = waypoint(city, &path, i, id);
            let length = a.distance(b) as u64;
            if initial < length {
                a = a.lerp(b, initial as u32, length as u32);
                mileage += initial;
                break;
            }
            mileage += length;
            initial -= length;
            a = b;
            i += 1;
        }
        Self {
            id,
            path,
            cursor: i as u32,
            hold: Hold::Clear,
            since: tick,
            anchor: a,
            progress: tick,
            local: Progress::new((a.x, a.z), tick),
            refuge: None,
            reconsider: tick + u64::from(id) % (15 * HZ),
            credit: 0,
            facing: (0, 0),
            indoor: true,
            motion: Motion {
                a,
                b: a,
                start: tick,
                end: tick,
                mileage,
                step: 0,
            },
        }
    }

    pub fn target(&self, city: &City) -> Point {
        if (self.cursor as usize) < self.path.len() {
            waypoint(city, &self.path, self.cursor as usize, self.id)
        } else {
            self.motion.b
        }
    }

    /// Resolve conflicts only when seeding a new world at a civil time.
    /// Forward execution can wait or pass but cannot reset an active trip.
    pub fn back_up(&mut self, city: &City) -> bool {
        if self.motion.mileage == 0 {
            return false;
        }
        let mut remaining = 1300;
        while remaining > 0 {
            let goal = waypoint(city, &self.path, self.cursor as usize - 1, self.id);
            let gap = self.motion.a.distance(goal);
            let step = gap.min(remaining);
            self.motion.mileage = self.motion.mileage.saturating_sub(u64::from(step));
            if gap > step {
                self.motion.a = self.motion.a.lerp(goal, step, gap);
                break;
            }
            self.motion.a = goal;
            if self.cursor == 1 {
                self.motion.mileage = 0;
                break;
            }
            self.cursor -= 1;
            remaining -= step;
        }
        self.motion.b = self.motion.a;
        true
    }

    /// Reserve up to a short straight span. The two parties test against
    /// the very same committed sweep observed by traffic and the viewers.
    pub fn propose(
        &self,
        near: &Neighbours<'_>,
        tick: u64,
        pace: u32,
        refuge_choice: &mut Option<Refuge>,
    ) -> Option<(Motion, u32, u32, Hold)> {
        *refuge_choice = None;
        let a = self.motion.b;
        let facing = self.bearing(tick);
        let mileage = self.motion.travel(tick);
        let mut cursor = self.cursor;
        let judgement = Judgement::of(&near.people[self.id as usize - 1], tick, near.wet);
        let delayed = !self.indoor
            && (tick - self.progress >= judgement.patience || tick - self.local.since >= 12 * HZ);
        let (end, length) = loop {
            if cursor as usize >= self.path.len() {
                return None;
            }
            let b = waypoint(near.city, &self.path, cursor as usize, self.id);
            let len = a.distance(b);
            // A passing arc can cross the next station off-centre. Measure
            // progress along the path so nobody walks back into the queue.
            // Keep both thresholds and the exact final destination.
            let passed = len <= 1900
                && cursor as usize + 1 < self.path.len()
                && self.path[cursor as usize] & DOOR == 0
                && !self.indoor
                && {
                    let prev = point(near.city, self.path[cursor as usize - 1]);
                    let dx = i64::from(b.x - prev.x);
                    let dz = i64::from(b.z - prev.z);
                    let left = dx * i64::from(b.x - a.x) + dz * i64::from(b.z - a.z);
                    let tolerance = if delayed { 850 } else { 110 };
                    left <= i64::from(prev.distance(b)) * tolerance
                };
            if len != 0 && !passed {
                break (b, len);
            }
            cursor += 1;
        };
        // Commit only to the next potential interaction. Crossings admit a
        // walker on an exact tick and vehicles shorten the free-motion span.
        let mut escape = None;
        let mut refuge = None;
        let mut nearest = (i32::MAX, NONE);
        let mut hurry = false;
        let mut wait = (i32::MAX, NONE);
        let mut window = HORIZON;
        let gate = near.city.gates.iter().any(|g| in_gate(g, a, 560 + REACH));
        if gate {
            window = 1;
        }
        for i in near.vehicles.nearby(a.x, a.z, near.radius + 10000) {
            let v = &near.obstacles[i as usize];
            let range = (v.x - a.x).abs().max((v.z - a.z).abs()) - v.radius;
            if range > 10000 || !v.at_level(a.y) {
                continue;
            }
            let Some(body) = Approach::of(v, near.passing) else {
                window = window.min(((range - 285) / near.approach).max(1) as u64);
                continue;
            };
            let (s, t) = body.local(a);
            let (u, w) = body.local(end);
            let free = (s.abs() - body.half).max(t.abs() - body.width) - 285;
            let rate = if body.speed.abs() > 6500 {
                near.approach
            } else {
                180
            };
            window = window.min((free / rate).max(1) as u64);
            if gate {
                continue;
            }
            let sign = if body.speed < 0 || body.backing {
                -1
            } else {
                1
            };
            let ahead = sign * s - body.half;
            // Leave room to pass the first walker on a crowded kerb.
            let tram = (entity::TRAM..entity::CYCLE).contains(&v.id);
            let margin = if tram {
                620
            } else if ahead < -750 {
                440
            } else {
                540
            };
            let (left, right) = if sign < 0 || s < 0 {
                (body.width, body.width)
            } else {
                (body.left, body.right)
            };
            let edge = if t < 0 { left } else { right } + margin;
            let crossing = if t < 0 {
                w > t && w > -edge
            } else {
                w < t && w < edge
            };
            let delay = judgement.reaction
                + if delayed && !tram {
                    judgement.caution / 2
                } else {
                    judgement.caution
                };
            let priority = if sign * s >= -body.half && t.abs() < edge + REACH {
                body.priority(pace, delay, w.abs_diff(t), length)
            } else {
                0
            };
            if priority > 0 && ahead < priority + 500 {
                // Yield at the edge. Never send a committed pedestrian
                // backwards across the lane to wait for an approaching team.
                if t.abs() >= edge && ahead < -750 && !self.indoor && crossing {
                    // Follow the flank past the wheels instead of holding
                    // up a whole file at a waypoint under the carriage.
                    let along = if u >= s { 1 } else { -1 };
                    let (dx, dz) = body.world(along * 1600, 0);
                    // Following a flank is optional. Clearing the path
                    // of a second team coming round the corner is urgent.
                    let rank = (20_000 + ahead, v.id);
                    if rank < nearest {
                        nearest = rank;
                        escape = Some(Point {
                            x: a.x + dx,
                            z: a.z + dz,
                            y: a.y,
                        });
                    }
                } else if (t.abs() >= edge || self.indoor) && crossing {
                    let step = (t.abs() - edge).max(0) * HZ as i32 / pace as i32;
                    if step == 0 || self.indoor {
                        wait = wait.min((ahead, v.id))
                    } else {
                        window = window.min(step as u64)
                    }
                } else if !self.indoor && t.abs() < edge && (ahead, v.id) < nearest {
                    let l = -left - margin - 100 - t;
                    let r = right + margin + 100 - t;
                    // Finish a crossing if the far side is within reach.
                    // Otherwise step clear on the nearer side, including
                    // when the horse is turned across the walking line.
                    let moving_right = w > t;
                    let far = if moving_right { r } else { -l };
                    let reaction = i64::from(body.speed.abs()) * i64::from(delay) / HZ as i64;
                    let time = (i64::from(ahead - 350) - reaction) * i64::from(pace);
                    let finish = (w - t).abs() >= far
                        && time > i64::from(far) * i64::from(body.speed.abs().max(1000));
                    let go_right = if finish || (l + r).abs() < 300 {
                        moving_right
                    } else {
                        r < -l
                    };
                    let (first, other) = if go_right { (r, l) } else { (l, r) };
                    nearest = (ahead, v.id);
                    refuge = Some((body, u - s, first, other));
                    hurry = true;
                }
            } else if !self.indoor
                && body.speed == 0
                && !body.asking
                && free < 450
                && (15_000 + free, v.id) < nearest
            {
                // Pass a stopped body along its near side, or cross around
                // one end. Never aim at the inner edge of a wheel.
                let side = if t.abs() > 200 {
                    t.signum()
                } else if w < 0 {
                    -1
                } else {
                    1
                };
                let tip = body.half + 440;
                let corner = body.width + 440;
                let target = if t.abs() > body.width && s.abs() < body.half && w.abs() < body.width
                {
                    let exit = if u.abs() > body.half {
                        u.signum()
                    } else if s < 0 {
                        -1
                    } else {
                        1
                    };
                    Some((exit * tip, side * corner))
                } else if s.abs() > body.half && t.abs() < body.width && u.abs() < body.half {
                    Some((s.signum() * tip, side * corner))
                } else {
                    None
                };
                if let Some((along, across)) = target {
                    let (dx, dz) = body.world(along, across);
                    nearest = (15_000 + free, v.id);
                    escape = Some(Point {
                        x: body.x + dx,
                        z: body.z + dz,
                        y: a.y,
                    });
                }
            }
        }
        if let Some((body, along, preferred, other)) = refuge {
            let chosen = self.refuge(near, tick, body, nearest.1, along, preferred, other, pace);
            *refuge_choice = Some(chosen);
            escape = Some(chosen.goal);
        } else if wait.1 != NONE {
            return Some((
                Motion {
                    a,
                    b: a,
                    start: tick,
                    end: tick + u64::from(judgement.reaction.min(HORIZON as u32)),
                    mileage,
                    step: 0,
                },
                cursor,
                self.credit,
                Hold::Admission(wait.1),
            ));
        }
        // Keep enough clearance for the turn past the end of the body.
        if let Some(away) = escape {
            // Quicken only the already committed crossing. Recheck the
            // longer step against every reservation just as at a walk.
            let pace = if hurry {
                (pace * judgement.hurry / 100).min(1900)
            } else {
                pace
            };
            let dt = window.min(10);
            let earned = dt * u64::from(pace) + u64::from(self.credit);
            let step = (earned / HZ) as u32;
            let step = step.min(a.distance(away));
            let b = a.lerp(away, step, a.distance(away).max(1));
            let motion = Motion {
                a,
                b,
                start: tick,
                end: tick + dt,
                mileage,
                step,
            };
            let motion = motion.turning(facing);
            if step > 0
                && near.city.clear(motion.b.x, motion.b.z, 230)
                && near.conflict(self.id, motion, false, SIDE_ON, false) == Hold::Clear
            {
                return Some((motion, cursor, (earned % HZ) as u32, Hold::Clear));
            }
            if let Some(pass) = self.pass(
                near,
                cursor,
                end,
                motion,
                Hold::Vehicle(nearest.1),
                Some(away),
                false,
            ) {
                return Some((pass, cursor, (earned % HZ) as u32, Hold::Clear));
            }
        }
        let moving_pace = pace;
        let mut pace = pace;
        if !self.indoor && !delayed && escape.is_none() && self.hold == Hold::Clear {
            let (limit, opposed) = near.anticipate(self.id, tick, a, end, length, pace);
            if let Some(other) = opposed
                && length > 500
            {
                let dt = window.min(16);
                let earned = dt * u64::from(pace) + u64::from(self.credit);
                let motion = Motion {
                    a,
                    b: end,
                    start: tick,
                    end: tick + dt,
                    mileage,
                    step: (earned / HZ) as u32,
                };
                if let Some(pass) = self.pass(near, cursor, end, motion, other, None, true) {
                    return Some((pass, cursor, (earned % HZ) as u32, Hold::Clear));
                }
            }
            pace = limit;
        }
        let needed = (u64::from(length) * HZ).saturating_sub(self.credit as u64);
        let mut dt = needed.div_ceil(pace as u64).clamp(1, window);
        loop {
            let earned = dt * pace as u64 + u64::from(self.credit);
            let step = (earned / HZ).min(length as u64) as u32;
            let b = a.lerp(end, step, length);
            let motion = Motion {
                a,
                b,
                start: tick,
                end: tick + dt,
                mileage,
                step,
            };
            let motion = motion.turning(facing);
            // A walker already passing shoulder to shoulder needs the
            // same clearance on the final straight step as on the arc.
            // Requiring a full queue gap here can trap an opposing pair
            // at the join between an offset footway and a narrow link.
            let clearance = if delayed && tick - self.progress >= judgement.patience + 3 * HZ {
                SQUEEZE
            } else if delayed {
                SIDE_ON
            } else {
                HEADWAY
            };
            let reason = near.conflict(self.id, motion, self.indoor, clearance, dt == 1);
            if reason == Hold::Clear {
                // A short final stride ends at the waypoint. Banking a
                // partial tick here makes the next stride up to twice as long.
                let credit = (earned % HZ) as u32;
                return Some((
                    motion,
                    cursor + u32::from(motion.step == length),
                    credit,
                    reason,
                ));
            }
            // Shortening the first stride to a few millimetres can
            // strand a departure in the opening, blocking both flows.
            if dt > 1 && !self.indoor {
                dt = if self.hold == Hold::Clear { dt / 2 } else { 1 };
                continue;
            }
            if !self.indoor && !matches!(reason, Hold::Crossing(_) | Hold::Admission(_)) {
                let dt = window.min(10);
                let earned = dt * u64::from(moving_pace) + u64::from(self.credit);
                let step = (earned / HZ) as u32;
                if let Some(pass) = self.pass(
                    near,
                    cursor,
                    end,
                    Motion {
                        end: tick + dt,
                        step,
                        ..motion
                    },
                    reason,
                    escape,
                    false,
                ) {
                    return Some((pass, cursor, (earned % HZ) as u32, Hold::Clear));
                }
            }
            // A stationary body keeps its exact occupied space until it
            // reacts. Nearby traffic constrains moving sweeps only.
            let retry = if matches!(reason, Hold::Crossing(_)) {
                1
            } else if tick - self.since > HZ {
                u64::from(judgement.reaction + 7).min(HORIZON)
            } else {
                u64::from(judgement.reaction).min(HORIZON)
            };
            return Some((
                Motion {
                    a,
                    b: a,
                    start: tick,
                    end: tick + retry,
                    mileage,
                    step: 0,
                },
                cursor,
                self.credit,
                reason,
            ));
        }
    }
}
