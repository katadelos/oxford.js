//! A departure is scheduled, the rest of the ride takes street time.
//! Wheel travel, braking and a detour off the running line all survive
//! a save. Only the shared survey and the current tram forecast are derived.
use super::{City, DAY, HZ, Pose, UNIT, transport};
use crate::{
    Gate, Obstacle, Population, direction, distance,
    population::{Progress, Search},
    protocol::{entity, kind},
};
use serde::{Deserialize, Serialize};
use std::sync::OnceLock;

type Point = (i32, i32);
const SLOT: u64 = 40 * HZ;
const PHASES: [u64; 4] = [0, 21, 12, 14];
const RADIUS: i32 = 430;
const HUBS: [i32; 2] = [-410, 410];

fn along((x, z): Point, (dx, dz): Point, mm: i32) -> Point {
    let offset = |v: i32| (i64::from(v) * i64::from(mm) / i64::from(UNIT)) as i32;
    (x + offset(dx), z + offset(dz))
}

fn forward(p: Pose, mm: i32) -> Point {
    along((p.x, p.z), (p.dx, p.dz), mm)
}

fn discs(p: Pose) -> [Obstacle; 2] {
    HUBS.map(|d| {
        let (x, z) = forward(p, d);
        Obstacle {
            id: p.id,
            x,
            z,
            floor: Some(p.y),
            radius: RADIUS,
            body: None,
        }
    })
}

fn inside(g: &Gate, (x, z): Point) -> bool {
    let (u, v) = g.local(x, z);
    u.abs() <= g.reach + RADIUS && v.abs() <= g.width / 2 + RADIUS
}

#[derive(Serialize, Deserialize)]
struct Path {
    nodes: Vec<(Point, i32)>,
}

impl Path {
    fn new(points: impl IntoIterator<Item = Point>) -> Self {
        let mut nodes = Vec::new();
        for p in points {
            let station = if let Some(&((x, z), s)) = nodes.last() {
                let d = distance(p.0 - x, p.1 - z);
                if d == 0 {
                    continue;
                }
                s + d
            } else {
                0
            };
            nodes.push((p, station));
        }
        Self { nodes }
    }
    fn end(&self) -> i32 {
        self.nodes.last().map_or(0, |n| n.1)
    }
    fn at(&self, station: i32) -> Point {
        let i = self
            .nodes
            .partition_point(|n| n.1 < station)
            .clamp(1, self.nodes.len() - 1);
        let ((x, z), s) = self.nodes[i - 1];
        let ((u, v), t) = self.nodes[i];
        let lerp = |a, b| a + (i64::from(b - a) * i64::from(station - s) / i64::from(t - s)) as i32;
        (lerp(x, u), lerp(z, v))
    }

    // Rejoin ahead of the last station, without cutting across a
    // return in the path or accumulating wheel distance while waiting.
    fn nearest(&self, p: Pose, mut at: i32) -> i32 {
        let end = (at + 6200).min(self.end());
        let mut best = i64::MAX;
        for s in (at..end).step_by(200).chain(std::iter::once(end)) {
            let (x, z) = self.at(s);
            let d = i64::from(p.x - x).pow(2) + i64::from(p.z - z).pow(2);
            if d < best {
                best = d;
                at = s;
            }
        }
        at
    }
}

fn pavement(city: &City, (x, z): Point) -> Option<u32> {
    city.walk
        .nodes
        .iter()
        .enumerate()
        .filter(|(_, v)| {
            v.width >= 800
                && v.x.abs_diff(x) < 14000
                && v.z.abs_diff(z) < 14000
                && matches!(v.kind.as_str(), "street" | "walk")
        })
        .min_by_key(|(_, v)| (v.x - x).pow(2) + (v.z - z).pow(2))
        .map(|(id, _)| id as u32)
}

struct Routes([Path; 8]);
impl Routes {
    fn survey(city: &City, people: &Population) -> Self {
        let axes = transport::cycle_axes();
        let foot = &city.walk;
        let mut search = Search::new(foot);
        let demand = vec![0; foot.nodes.len()];
        let queues = vec![0; foot.nodes.len()];
        Self(std::array::from_fn(|i| {
            let mut axis = axes[(i % 4) / 2].clone();
            if i % 2 != 0 {
                axis.reverse()
            }
            let margin = |n: usize, walk: bool| {
                let (x, z) = axis[n];
                let (a, b) = axis[n.saturating_sub(1)];
                let (c, d) = axis[(n + 1).min(axis.len() - 1)];
                let (dx, dz) = direction(c - a, d - b);
                let half = city
                    .road_span(x, z, dx, dz)
                    .map(|v| v[0])
                    .or_else(|| city.road_width(x, z).map(|w| w / 2))?;
                let gap = if walk {
                    half + 1150
                } else {
                    (half - 730).clamp(1750, 4090)
                };
                Some(along((x, z), (dz, -dx), gap))
            };
            if i < 4 {
                let lane: Vec<_> = (0..axis.len()).filter_map(|n| margin(n, false)).collect();
                // A compact workshop can have only a fragment of this road.
                if lane.len() * 10 < axis.len() * 9 {
                    return Path::new([]);
                }
                return Path::new(lane);
            }
            // Use the same continuous, wide-route search as a person
            // pushing a pram. Keep both sides of the street distinct.
            let endpoint = |n| pavement(city, margin(n, true)?);
            let (Some(a), Some(b)) = (endpoint(0), endpoint(axis.len() - 1)) else {
                return Path::new([]);
            };
            search.begin(city, a, b, false, true);
            let mut budget = u32::MAX;
            let nodes = search
                .advance(
                    city,
                    people.walking_graph(city),
                    &demand,
                    &queues,
                    &mut budget,
                )
                .unwrap();
            Path::new(nodes.into_iter().map(|id| {
                let n = &foot.nodes[id as usize];
                (n.x, n.z)
            }))
        }))
    }
}

#[derive(Serialize, Deserialize)]
struct Rider {
    pose: Pose,
    route: usize,
    bypass: Option<Path>,
    at: i32,
    credit: i32,
    target: Point,
    wanted: i32,
    held: u32,
    push: Point,
    level: i32,
    local: Progress,
    contact: Option<(u64, u32)>,
}

// Keep a rider's anticipation, balance and willingness to dismount
// consistent across the entire trip, including diversions.
#[derive(Serialize)]
struct Handling {
    reaction: u64,
    patience: u32,
    brake: i32,
    margin: i32,
}

impl Handling {
    fn for_ride(id: u32, wet: bool) -> Self {
        let seed = id.wrapping_mul(0x9e3779b9);
        Self {
            reaction: 8 + u64::from((seed >> 8) % 5),
            patience: 32 + ((seed >> 16) % 29),
            brake: (if wet { 28 } else { 39 }) + ((seed >> 24) % 9) as i32,
            margin: 92 + (seed % 144) as i32,
        }
    }
}

#[derive(Default, Serialize, Deserialize)]
pub(crate) struct Cycles {
    riders: Vec<Rider>,
    #[serde(skip)]
    routes: OnceLock<Routes>,
    #[serde(skip)]
    pub(super) trams: Vec<Pose>,
    #[serde(skip)]
    pub(super) walkers: Vec<Pose>,
    #[serde(skip)]
    moving: Vec<Pose>,
    #[serde(skip)]
    preview: Vec<Pose>,
    #[serde(skip)]
    preview_tick: Option<u64>,
}

// Include the pole and horses on the scheduled line, including the
// turnouts at passing places. Positive lateral distance is to the left.
fn track(t: Pose, (x, z): Point) -> Option<i32> {
    let (u, v) = (x - t.x, z - t.z);
    if u.abs().max(v.abs()) > 7600 {
        return None;
    }
    let dot = |a: i32, b: i32| {
        ((i64::from(u) * i64::from(a) + i64::from(v) * i64::from(b)) / i64::from(UNIT)) as i32
    };
    let side = dot(t.dz, -t.dx);
    ((-3400..6150).contains(&dot(t.dx, t.dz)) && side.abs() < 1580).then_some(side)
}

struct Disc {
    id: u32,
    centre: Point,
    radius: i32,
    velocity: Point,
}

impl Disc {
    fn covers(&self, (x, z): Point, extra: i32) -> bool {
        let r = self.radius + RADIUS + extra;
        i64::from(x - self.centre.0).pow(2) + i64::from(z - self.centre.1).pow(2)
            < i64::from(r).pow(2)
    }

    // Closest point on a single committed sweep. A wheel caught by
    // moving traffic may move out, never deeper into the other body.
    fn enters(&self, from: Point, to: Point) -> bool {
        let (x, z) = (
            i64::from(self.centre.0 - from.0),
            i64::from(self.centre.1 - from.1),
        );
        let (u, v) = (i64::from(to.0 - from.0), i64::from(to.1 - from.1));
        let dot = x * u + z * v;
        if dot <= 0 {
            return false;
        }
        let len = u * u + v * v;
        if dot >= len {
            return self.covers(to, 0);
        }
        (x * x + z * z - i64::from(self.radius + RADIUS).pow(2)) * len < dot * dot
    }
}

struct Street<'a> {
    city: &'a City,
    people: &'a Population,
    tick: u64,
    wet: bool,
    trams: &'a [Pose],
    walkers: &'a [Pose],
    moving: &'a [Pose],
    preview: &'a [Pose],
    rails: Vec<Pose>,
    nearby: Vec<Disc>,
    closed: Vec<&'a Gate>,
}

impl<'a> Street<'a> {
    fn gather(&mut self, p: Pose, obstacles: &[Obstacle], range: i32, arriving: bool) {
        self.rails.clear();
        self.rails.extend(self.preview.iter().copied().filter(|t| {
            p.x.abs_diff(t.x).max(p.z.abs_diff(t.z)) < 14_000 && p.y.abs_diff(t.y) < 1650
        }));
        self.nearby.clear();
        self.closed.clear();
        for o in obstacles {
            if o.id == p.id || !o.at_level(p.y) {
                continue;
            }
            if o.id >= entity::GATE {
                // A bicycle already between the gates must be free to exit.
                if let Some(g) = self.city.gates.get((o.id - entity::GATE) as usize)
                    && (arriving || !HUBS.iter().any(|&d| inside(g, forward(p, d))))
                {
                    self.closed.push(g);
                }
                continue;
            }
            if (p.x - o.x).abs().max((p.z - o.z).abs()) > o.radius + range {
                continue;
            }
            if let Some(body) = o.body {
                let velocity = body.world(body.speed, 0);
                // Undo the centre translation before projecting the shafts.
                // Match Vehicle::disc's two separate integer projections
                // exactly, including when a wheel rests on their boundary.
                let (cx, cz) = body.world(body.centre, 0);
                // A swung pole or pair is well off the cab's centreline.
                for &[along, radius] in &self.city.vehicles[body.model as usize].discs[..body.discs]
                {
                    let (u, v) = body.swing.local(along);
                    let (x, z) = body.world(u, 0);
                    let (sx, sz) = body.world(0, v);
                    self.nearby.push(Disc {
                        id: o.id,
                        centre: (o.x - cx + x + sx, o.z - cz + z + sz),
                        radius,
                        velocity,
                    });
                }
            } else {
                let source = if (entity::TRAM..entity::CYCLE).contains(&o.id) {
                    self.trams
                } else if (entity::ACTIVITY..entity::TRAM).contains(&o.id)
                    || (entity::TOWNSPERSON..entity::BELL).contains(&o.id)
                {
                    self.walkers
                } else if range > 6000 && (entity::CYCLE..entity::TOWNSPERSON).contains(&o.id) {
                    self.moving
                } else {
                    &[]
                };
                let velocity = source
                    .iter()
                    .find(|p| p.id == o.id)
                    .map_or((0, 0), |t| along((0, 0), (t.dx, t.dz), t.speed));
                self.nearby.push(Disc {
                    id: o.id,
                    centre: (o.x, o.z),
                    radius: o.radius,
                    velocity,
                });
            }
        }
    }

    fn open(&self, (x, z): Point) -> bool {
        self.city.clear(x, z, 340) && !self.closed.iter().any(|g| inside(g, (x, z)))
    }

    // Scheduled walkers, like the travelling photographer, cannot see
    // an approaching rider. Leave enough time to walk both wheels out of
    // their next stride, even when a queue prevents riding forward.
    fn passing_line(&self, p: Pose) -> Option<Point> {
        for &t in &self.rails {
            if let Some(side) = HUBS.into_iter().find_map(|d| track(t, forward(p, d))) {
                return Some(if side >= 0 {
                    (t.dz, -t.dx)
                } else {
                    (-t.dz, t.dx)
                });
            }
        }
        for w in self.walkers {
            if p.x.abs_diff(w.x).max(p.z.abs_diff(w.z)) > 3500 || p.y.abs_diff(w.y) > 1650 {
                continue;
            }
            for d in HUBS {
                let (x, z) = forward(p, d);
                let dot = |a: i32, b: i32| {
                    ((i64::from(x - w.x) * i64::from(a) + i64::from(z - w.z) * i64::from(b))
                        / i64::from(UNIT)) as i32
                };
                let along = dot(w.dx, w.dz);
                let side = dot(w.dz, -w.dx);
                if (0..=w.speed + 400).contains(&along) && side.abs() < RADIUS + 425 {
                    return Some(if side >= 0 {
                        (w.dz, -w.dx)
                    } else {
                        (-w.dz, w.dx)
                    });
                }
            }
        }
        None
    }

    fn free(&self, p: Pose) -> bool {
        [-410, 0, 410].iter().all(|&d| {
            let q = forward(p, d);
            self.open(q)
                && !self.rails.iter().any(|&t| track(t, q).is_some())
                && !self.nearby.iter().any(|o| o.covers(q, 130))
                && !self.people.occupied(self.city, self.tick, q.0, q.1, 795)
        })
    }

    // Look ahead along each possible line, including the movement of a
    // tram that cannot turn out of its rails. This forecast influences
    // steering only. Every wheel still has to pass the next step check.
    fn room(&self, p: Pose, axis: Point, pedestrians: bool) -> i32 {
        let mut y = p.y;
        let margin = Handling::for_ride(p.id, self.wet).margin;
        for mm in (900..=6000).step_by(600) {
            let (x, z) = along((p.x, p.z), axis, mm);
            let time = mm * 1000 / p.speed.max(2700);
            if !self.open((x, z))
                || self.rails.iter().any(|&t| track(t, (x, z)).is_some())
                || self.nearby.iter().any(|o| {
                    let (u, v) = o.velocity;
                    o.covers((x - u * time / 1000, z - v * time / 1000), margin)
                        || o.covers((x, z), 90)
                })
                || pedestrians
                    && self
                        .people
                        .crossing_foot(self.city, self.tick, (x, z), y, time, 685 + margin)
                        .is_some()
            {
                return mm - 900;
            }
            let Some(h) = self.city.foot_level(x, z) else {
                return mm - 900;
            };
            if h.abs_diff(y) > 320 {
                return mm - 900;
            }
            y = h;
        }
        5800
    }

    // A rider can plant both feet, pull the bicycle back and walk it
    // sideways into a gap. Search just the nearby few metres for a way
    // round the blockage, keeping the actual wheelbase during the turn.
    // A pedestrian can pass the narrow tyres closer at walking speed.
    fn on_foot(&self, p: Pose, axis: Point, level: i32, waiting: u32) -> Point {
        use std::collections::VecDeque;
        let side = (-axis.1, axis.0);
        let mut queue = VecDeque::from([(0, 0, (0, 0), 0)]);
        let mut seen = [[false; 35]; 29];
        seen[6][17] = true;
        let wide = waiting > 3 * HZ as u32;
        let extent = if wide { 22 } else { 11 };
        let across = if wide { 17 } else { 9 };
        let mut best = (i32::MIN, (0, 0));
        while let Some((a, b, first, cost)) = queue.pop_front() {
            for (u, v) in [
                (1, 0),
                (1, -1),
                (1, 1),
                (0, -1),
                (0, 1),
                (-1, -1),
                (-1, 1),
                (-1, 0),
            ] {
                let (i, j): (i32, i32) = (a + u, b + v);
                if !(-6..=extent).contains(&i) || j.abs() > across {
                    continue;
                }
                let visited = &mut seen[(i + 6) as usize][(j + 17) as usize];
                if *visited {
                    continue;
                }
                *visited = true;
                let (x, z) = along(along((p.x, p.z), axis, i * 320), side, j * 320);
                let q = Pose { x, z, ..p };
                if !self.open((x, z))
                    || cost == 0 && !self.safe(p, q, true)
                    || self
                        .city
                        .foot_level(x, z)
                        .is_none_or(|h| h.abs_diff(level) > 680)
                    || HUBS.into_iter().any(|d| {
                        let at = forward(q, d);
                        !self.open(at)
                            || self.rails.iter().any(|&t| track(t, at).is_some())
                            || self.nearby.iter().any(|o| o.covers(at, 0))
                            || self.people.occupied(self.city, self.tick, at.0, at.1, 540)
                    })
                {
                    continue;
                }
                let step = if cost == 0 {
                    direction((x - p.x) * 100, (z - p.z) * 100)
                } else {
                    first
                };
                // A rider trapped in a pocket keeps trying the same
                // side long enough to clear a parked team's shafts.
                let side = if (waiting / (HZ as u32 * 16) + p.id) % 2 == 0 {
                    1
                } else {
                    -1
                };
                let bias = if wide { side * j * 5 } else { 0 };
                let score = 10 * i - 2 * j.abs() - cost + bias;
                if score > best.0 {
                    best = (score, step)
                }
                if i == extent && j.abs() <= 1 {
                    return best.1;
                }
                queue.push_back((i, j, step, cost + 1));
            }
        }
        best.1
    }

    fn safe(&self, p: Pose, q: Pose, foot: bool) -> bool {
        let clearing_track = foot
            && self
                .rails
                .iter()
                .any(|&t| HUBS.into_iter().any(|d| track(t, forward(p, d)).is_some()));
        self.city.clear(q.x, q.z, 315)
            && HUBS.into_iter().all(|d| {
                let (a, b) = (forward(p, d), forward(q, d));
                self.city.clear(b.0, b.1, 340)
                    && !self.closed.iter().any(|g| inside(g, b) && !inside(g, a))
                    && (clearing_track || !self.rails.iter().any(|&t| track(t, b).is_some()))
                    && !self.nearby.iter().any(|o| o.enters(a, b))
                    && !self.people.approaching(
                        self.city,
                        self.tick,
                        a,
                        b,
                        if foot { 540 } else { RADIUS + 285 },
                    )
            })
    }
}

// Unit-vector chord, in thousandths. Turn the fork a little faster at
// low speed. The heading, like the rest of the ride, stays on the fixed
// survey grid irrespective of the playback host.
fn bend((x, z): Point, (u, v): Point) -> i32 {
    distance(x - u, z - v) / 1000
}

fn steer_toward(p: Pose, target: Point) -> Point {
    let heading = (p.dx, p.dz);
    let rate = 104_000_000 / (2400 + p.speed);
    if distance(p.dx - target.0, p.dz - target.1) <= rate {
        return target;
    }
    let cross = i64::from(p.dx) * i64::from(target.1) - i64::from(p.dz) * i64::from(target.0);
    let (x, z) = along(heading, (-p.dz, p.dx), if cross > 0 { rate } else { -rate });
    direction(x, z)
}

fn pace(route: usize, id: u32, wet: bool) -> i32 {
    let speed = if route >= 4 { 2950 } else { 4170 };
    speed + (id % 9) as i32 * 113 - if wet { 420 } else { 0 }
}

impl Rider {
    // A rider moving a wheel back and forth is still trapped. Measure
    // actual displacement, including walking the machine sideways, and
    // latch brief contacts until the next one-second incident sample.
    fn observe(&mut self, before: Pose, street: &Street, now: u64) {
        let p = self.pose;
        let moved = distance(p.x - before.x, p.z - before.z) as u32;
        let mut blocker = 0;
        let hubs = HUBS.map(|d| forward(p, d));
        for o in &street.nearby {
            if hubs.iter().any(|&q| o.covers(q, 0)) {
                self.contact = Some((now, o.id));
                blocker = o.id;
                break;
            }
        }
        if blocker == 0 && self.held > 0 && now % (HZ / 2) == 0 {
            let q = forward(p, 920);
            blocker = street
                .nearby
                .iter()
                .filter(|o| o.covers(q, 680))
                .map(|o| {
                    (
                        distance(o.centre.0 - q.0, o.centre.1 - q.1) - o.radius,
                        o.id,
                    )
                })
                .min()
                .map(|(_, id)| id)
                .or_else(|| {
                    street
                        .people
                        .crossing_foot(street.city, street.tick, q, p.y, 0, 1350)
                })
                .unwrap_or(0);
        }
        self.local.observe((p.x, p.z), now, moved, blocker);
    }

    // A row of stopped teams with riders already boxed in is a reason
    // to leave the street before reaching the crossing. Follow the
    // surveyed pavement network to the far side of the obstruction.
    fn divert(&mut self, path: &Path, street: &Street, obstacles: &[Obstacle]) {
        let p = self.pose;
        if self.bypass.is_some() || (street.tick + u64::from(p.id)) % (2 * HZ) != 0 {
            return;
        }
        let mut worst = 0;
        let mut centre = (0, 0);
        for ahead in [18000, 30000, 42000, 54000] {
            if self.at + ahead + 10000 >= path.end() {
                break;
            }
            let (x, z) = path.at(self.at + ahead);
            let (mut blocked, mut bikes) = (0, 0);
            for o in obstacles {
                if o.x.abs_diff(x).max(o.z.abs_diff(z)) > 12500 || !o.at_level(p.y) {
                    continue;
                }
                if o.body.is_some_and(|b| b.speed.abs() < 320) {
                    blocked += 1
                }
                if (entity::CYCLE..entity::TOWNSPERSON).contains(&o.id) {
                    bikes += 1
                }
            }
            let load = blocked * 2 + bikes.min(6);
            if blocked >= 2 && load >= 8 && load > worst {
                worst = load;
                centre = (x, z)
            }
        }
        if worst == 0 {
            return;
        }
        let city = street.city;
        let resume = (self.at + 115000).min(path.end());
        let (Some(from), Some(to)) = (pavement(city, (p.x, p.z)), pavement(city, path.at(resume)))
        else {
            return;
        };
        let foot = &city.walk;
        let mut search = Search::new(foot);
        let queues: Vec<u8> = foot
            .nodes
            .iter()
            .map(|n| {
                let d = n.x.abs_diff(centre.0).max(n.z.abs_diff(centre.1));
                if d < 11000 {
                    16
                } else if d < 16000 {
                    1
                } else {
                    0
                }
            })
            .collect();
        search.begin(city, from, to, street.wet, true);
        let mut budget = 12000;
        let Some(nodes) = search.advance(
            city,
            street.people.walking_graph(city),
            &vec![0; queues.len()],
            &queues,
            &mut budget,
        ) else {
            return;
        };
        if nodes.len() < 2 || nodes.iter().any(|&id| queues[id as usize] == 16) {
            return;
        }
        let new = Path::new(
            std::iter::once((p.x, p.z))
                .chain(nodes.into_iter().map(|id| {
                    let n = &foot.nodes[id as usize];
                    (n.x, n.z)
                }))
                .chain(path.nodes.iter().filter(|n| n.1 >= resume).map(|n| n.0)),
        );
        if new.end() > path.end() - self.at + 450000 || new.end() < 1000 {
            return;
        }
        self.at = 0;
        self.bypass = Some(new);
    }

    fn steer(&mut self, path: &Path, street: &Street) {
        let p = self.pose;
        self.at = path.nearest(p, self.at);
        // A detour on a bridge must remain at the bridge's level.
        // The bank below can be perfectly clear in plan.
        let (x, z) = path.at(self.at);
        if let Some(y) = street.city.foot_level(x, z)
            && y.abs_diff(p.y) < 680
        {
            self.level = y
        }
        let look = if self.held > 3 * HZ as u32 {
            8600
        } else {
            (1600 + p.speed / 2).min(3900)
        };
        let (u, v) = path.at((self.at + look).min(path.end()));
        let direct = direction(u - p.x, v - p.z);
        let heading = (p.dx, p.dz);
        let pedestrians = street
            .people
            .occupied(street.city, street.tick, p.x, p.z, 6750);
        // Prefer the nearside when passing. A bicycle can turn through
        // gaps and return to the street beyond a stationary delivery.
        let mut chosen = (i32::MIN, direct, 0);
        let waiting = self.held > HZ as u32;
        for (ahead, side) in [
            (1, 0),
            (3, -1),
            (3, 1),
            (1, -1),
            (1, 1),
            (1, -2),
            (1, 2),
            (0, -1),
            (0, 1),
        ] {
            let (x, z) = direct;
            let axis = direction(x * ahead - z * side, z * ahead + x * side);
            let room = street.room(p, axis, pedestrians);
            let loss =
                bend(direct, axis) * 13 + bend(heading, axis) * 5 + bend(self.target, axis) * 6;
            let score = room - loss / if waiting { 37 } else { 10 };
            if score > chosen.0 {
                chosen = (score, axis, room)
            }
            if side == 0 && room >= 5400 {
                break;
            }
        }
        let (_, target, room) = chosen;
        self.target = target;
        let lean = bend(heading, target);
        let mut desired = pace(self.route, p.id, street.wet);
        if self.route >= 4 || street.city.road_level(p.x, p.z, 250).is_none() {
            desired = desired.min(if pedestrians { 2240 } else { 3320 });
        }
        if lean > 450 {
            desired = desired.min(if lean > 1050 { 720 } else { 1810 })
        }
        let rider = Handling::for_ride(p.id, street.wet);
        let brake = rider.brake * 2 * HZ as i32;
        let reaction = p.speed * rider.reaction as i32 / HZ as i32;
        self.wanted = desired.min((brake * (room - reaction - rider.margin).max(0)).isqrt());
    }

    fn advance(
        &mut self,
        routes: &[Path; 8],
        street: &mut Street,
        obstacles: &[Obstacle],
        bypass: Option<&Path>,
    ) -> bool {
        let p = self.pose;
        // At a sustained obstruction look for the parallel pavement
        // (or the street beside a crowded footway). Move to it under
        // ordinary collision checks before joining the new line.
        if bypass.is_none() && self.held == 5 * HZ as u32 {
            let alt = self.route ^ 4;
            let path = &routes[alt];
            if let Some(&(_, at)) = path
                .nodes
                .iter()
                .filter(|&&((x, z), _)| x.abs_diff(p.x) < 12000 && z.abs_diff(p.z) < 12000)
                .min_by_key(|&&((x, z), _)| distance(x - p.x, z - p.z))
                && at + 900 < path.end()
            {
                self.route = alt;
                self.at = path.nearest(p, (at - 5000).max(0));
            }
        }
        let path = bypass.unwrap_or(&routes[self.route]);
        let rider = Handling::for_ride(p.id, street.wet);
        let decide = (street.tick + u64::from(p.id)) % rider.reaction == 0;
        let push = self.held >= rider.patience && (self.held - rider.patience) % 24 == 0;
        street.gather(
            p,
            obstacles,
            if decide || push { 14000 } else { 3200 },
            false,
        );
        if decide {
            self.steer(path, street);
            if self.at + 650 >= path.end() {
                return false;
            }
        }
        if let Some(axis) = street.passing_line(p) {
            // A wall can cut off the nearer verge. Compare both
            // sides all the way out, not just the next few centimetres.
            // Keep the real tram's collision discs solid throughout.
            let mut best = None;
            for (across, turn) in [(1, 0), (1, 1), (1, -1), (-1, 0), (-1, 1), (-1, -1)] {
                let drift = direction(
                    axis.0 * across - axis.1 * turn,
                    axis.1 * across + axis.0 * turn,
                );
                let (x, z) = along((p.x, p.z), drift, 21);
                let Some(y) = street.city.foot_level(x, z) else {
                    continue;
                };
                let q = Pose {
                    x,
                    z,
                    y,
                    speed: 0,
                    action: 1000,
                    ..p
                };
                if y.abs_diff(p.y) > 300 || y.abs_diff(self.level) > 680 || !street.safe(p, q, true)
                {
                    continue;
                }
                let mut score = 0;
                for d in (200..=3600).step_by(200) {
                    let (x, z) = along((p.x, p.z), drift, d);
                    let test = Pose { x, z, ..q };
                    if !street.open((x, z))
                        || HUBS.into_iter().any(|h| {
                            let point = forward(test, h);
                            !street.open(point)
                                || street.nearby.iter().any(|o| o.covers(point, 0))
                                || street.people.occupied(
                                    street.city,
                                    street.tick,
                                    point.0,
                                    point.1,
                                    540,
                                )
                        })
                    {
                        break;
                    }
                    score = d;
                    if street.passing_line(test).is_none() {
                        score = 9000 - d;
                        break;
                    }
                }
                if best.is_none_or(|(old, _)| score > old) {
                    best = Some((score, q))
                }
            }
            if let Some((_, q)) = best {
                self.pose = q;
                self.push = (0, 0);
                self.held = 0;
                return true;
            }
        }
        if push {
            let look = if self.held > 3 * HZ as u32 {
                12000
            } else {
                4500
            };
            let (x, z) = path.at((self.at + look).min(path.end()));
            let axis = direction(x - p.x, z - p.z);
            if self.wanted > 1800 && street.room(p, axis, true) >= 2400 && self.push != (0, 0) {
                self.push = (0, 0);
                self.held = 0;
            } else {
                self.push = street.on_foot(p, axis, self.level, self.held);
            }
        }
        if self.push != (0, 0) {
            self.held = self.held.saturating_add(1);
            let (x, z) = along((p.x, p.z), self.push, 14);
            let mut q = Pose {
                x,
                z,
                speed: 0,
                action: 1000,
                ..p
            };
            if let Some(y) = street.city.foot_level(x, z)
                && p.y.abs_diff(y) <= 300
                && y.abs_diff(self.level) <= 680
                && street.safe(p, q, true)
            {
                q.y = y;
                // Turn the frame as space opens. Only movement along
                // the wheels turns them, not a sideways lift.
                let mut turn = q;
                (turn.dx, turn.dz) = steer_toward(p, self.target);
                if street.safe(p, turn, true) {
                    q = turn
                }
                let roll = ((x - p.x) * q.dx + (z - p.z) * q.dz) / UNIT;
                q.travel = (q.travel + roll).max(0);
                self.pose = q;
            } else {
                self.push = (0, 0);
            }
            return true;
        }
        let mut q = p;
        q.speed = p.speed + (self.wanted - p.speed).clamp(-rider.brake, 18);
        let step = (q.speed + self.credit) / HZ as i32;
        let facing = steer_toward(p, self.target);
        (q.dx, q.dz) = facing;
        (q.x, q.z) = along((p.x, p.z), facing, step);
        if let Some(h) = street.city.foot_level(q.x, q.z)
            && h.abs_diff(p.y) <= 300
            && h.abs_diff(self.level) <= 680
            && street.safe(p, q, false)
        {
            q.y = h;
            q.travel += step;
            self.credit = (q.speed + self.credit) % HZ as i32;
        } else {
            q = p;
            q.speed = 0;
            self.wanted = 0;
            // With a foot down the rider can swing the back wheel out
            // around a stopped front wheel instead of driving into a gap.
            let pivot = forward(p, 410);
            let mut turn = q;
            (turn.dx, turn.dz) = facing;
            (turn.x, turn.z) = along(pivot, facing, -410);
            if street.safe(p, turn, true) {
                q = turn
            }
        }
        self.held = if q.speed < 350 {
            self.held.saturating_add(1)
        } else {
            0
        };
        q.action = (1000 - q.speed * 2 / 3).max(0) as u32;
        self.pose = q;
        true
    }
}

impl Cycles {
    // Half-second spacing keeps neighbouring swept tram footprints
    // overlapping. Align with the city clock so a restored ride makes
    // the same decisions as one that kept running.
    fn preview(&mut self, city: &City, tick: u64) {
        let at = tick - tick % (HZ / 2);
        if self.preview_tick == Some(at) {
            return;
        }
        self.preview_tick = Some(at);
        self.preview.clear();
        for i in 0..=8 {
            transport::poses(city, at + i * HZ / 2, |p| self.preview.push(p))
        }
    }

    // Higgins, A Day in the Life of an Undergraduate (1914): the rush
    // to roll-call, then changes of lecture. Stagger the four approaches.
    fn depart(
        riders: &mut Vec<Rider>,
        routes: &OnceLock<Routes>,
        street: &mut Street,
        obstacles: &[Obstacle],
        clock: u64,
        initial: bool,
    ) {
        for (stream, phase) in PHASES.into_iter().enumerate() {
            let now = clock + phase * HZ;
            if !initial && now % SLOT != 0 {
                continue;
            }
            let current = now / SLOT;
            let oldest = if initial {
                current.saturating_sub(15)
            } else {
                current
            };
            for trip in oldest..=current {
                let minute = trip * SLOT / HZ / 60;
                let rush = (465..495).contains(&minute)
                    || (535..795).contains(&minute) && minute % 60 >= 48;
                if !(330..1285).contains(&minute)
                    || (!rush || street.wet) && trip % 2 != 0
                    || street.wet && trip % 3 != 0
                {
                    continue;
                }
                let id = entity::CYCLE + (stream as u32) * 10000 + trip as u32;
                let paths = &routes
                    .get_or_init(|| Routes::survey(street.city, street.people))
                    .0;
                let foot = stream + 4;
                let route = if (trip / 2 + stream as u64) % 2 == 1 && paths[foot].end() > 0 {
                    foot
                } else {
                    stream
                };
                let path = &paths[route];
                let speed = pace(route, id, street.wet);
                let at = (u64::from(speed as u32) * (now - trip * SLOT) / HZ) as i32;
                if at + 900 >= path.end() || riders.iter().any(|r| r.pose.id == id) {
                    continue;
                }
                let (x, z) = path.at(at);
                let (u, v) = path.at((at + 1750).min(path.end()));
                let (dx, dz) = direction(u - x, v - z);
                if dx == 0 && dz == 0 {
                    continue;
                }
                let Some(y) = street.city.foot_level(x, z) else {
                    continue;
                };
                let pose = Pose {
                    id,
                    kind: kind::CYCLE,
                    x,
                    z,
                    y,
                    dx,
                    dz,
                    speed,
                    travel: at,
                    flags: ((trip + stream as u64 / 2) % 4) as u32,
                    ..Pose::default()
                };
                street.gather(pose, obstacles, 3600, true);
                if !street.free(pose)
                    || riders
                        .iter()
                        .any(|r| distance(x - r.pose.x, z - r.pose.z) < 2100)
                {
                    continue;
                }
                riders.push(Rider {
                    pose,
                    local: Progress::new((x, z), street.tick + u64::from(!initial)),
                    contact: None,
                    route,
                    bypass: None,
                    at,
                    credit: 0,
                    target: (dx, dz),
                    wanted: speed,
                    held: 0,
                    push: (0, 0),
                    level: y,
                });
            }
        }
    }

    pub(crate) fn step(
        &mut self,
        city: &City,
        tick: u64,
        people: &Population,
        obstacles: &mut Vec<Obstacle>,
        wet: bool,
        initial: bool,
    ) {
        if self.riders.is_empty() && !initial && tick % HZ != 0 {
            return;
        }
        self.preview(city, tick);
        self.moving.clear();
        self.moving.extend(self.riders.iter().map(|r| r.pose));
        let mut street = Street {
            city,
            people,
            tick: if initial { tick } else { tick - 1 },
            wet,
            trams: &self.trams,
            walkers: &self.walkers,
            moving: &self.moving,
            preview: &self.preview,
            rails: Vec::new(),
            nearby: Vec::new(),
            closed: Vec::new(),
        };
        let base = obstacles.len();
        if !self.riders.is_empty() {
            self.obstacles(obstacles);
            let routes = &self.routes.get_or_init(|| Routes::survey(city, people)).0;
            let mut i = base;
            // Reserve each accepted sweep before the next cyclist tests
            // a gap. Stable departure order also resolves crossing ties.
            self.riders.retain_mut(|r| {
                r.divert(&routes[r.route], &street, obstacles);
                let bypass = r.bypass.take();
                let before = r.pose;
                let riding = routes[r.route].end() > 0
                    && r.advance(routes, &mut street, obstacles, bypass.as_ref());
                if riding {
                    r.observe(before, &street, tick);
                }
                r.bypass = bypass;
                obstacles[i..i + 2].copy_from_slice(&discs(r.pose));
                i += 2;
                riding
            });
            obstacles.truncate(base);
        }
        Self::depart(
            &mut self.riders,
            &self.routes,
            &mut street,
            obstacles,
            tick % DAY,
            initial,
        );
        self.obstacles(obstacles);
    }

    pub(crate) fn obstacles(&self, out: &mut Vec<Obstacle>) {
        for r in &self.riders {
            out.extend(discs(r.pose))
        }
    }

    pub(crate) fn gate_occupied(&self, g: &Gate) -> bool {
        self.riders
            .iter()
            .any(|r| HUBS.into_iter().any(|d| inside(g, forward(r.pose, d))))
    }

    pub(crate) fn approaches(&self) -> impl Iterator<Item = Pose> + '_ {
        self.trams
            .iter()
            .copied()
            .chain(self.riders.iter().map(|r| r.pose))
    }

    pub(crate) fn rider(&self, id: u32) -> Option<Pose> {
        self.riders.iter().find(|r| r.pose.id == id).map(|r| r.pose)
    }

    pub(crate) fn traffic_alerts(&self, tick: u64) -> Vec<(u32, &'static str, u32)> {
        let mut alerts = Vec::new();
        for r in &self.riders {
            if let Some((at, id)) = r.contact
                && tick.saturating_sub(at) < HZ
            {
                alerts.push((r.pose.id, "cycle_contact", id));
            }
            if tick >= r.local.since + 30 * HZ {
                let kind = if r.local.travelled >= 5000 {
                    "cycle_oscillation"
                } else {
                    "cycle_blocked"
                };
                alerts.push((r.pose.id, kind, r.local.blocker))
            }
        }
        alerts
    }

    pub(super) fn sample(&self, emit: &mut impl FnMut(Pose)) {
        for r in &self.riders {
            emit(r.pose)
        }
    }

    pub(super) fn inspect(&self, id: u32) -> Option<serde_json::Value> {
        let rider = self.riders.iter().find(|r| r.pose.id == id)?;
        let route = if rider.bypass.is_some() {
            "diversion"
        } else if rider.route >= 4 {
            "footway"
        } else {
            "street"
        };
        Some(serde_json::json!({"id":id,"kind":"cycle","route":route,
            "localProgress":rider.local,"lastContact":rider.contact,
            "station":rider.at,"desired":rider.wanted,"held":rider.held,"pose":rider.pose}))
    }

    pub(super) fn validate(&self) -> Result<(), String> {
        if self.riders.iter().enumerate().any(|(i, r)| {
            let p = r.pose;
            !(entity::CYCLE..entity::CYCLE + 40000).contains(&p.id)
                || r.bypass.as_ref().is_some_and(|path| {
                    path.nodes.len() < 2
                        || path.nodes[0].1 != 0
                        || path.nodes.windows(2).any(|w| w[1].1 <= w[0].1)
                        || r.at > path.end()
                })
                || p.kind != kind::CYCLE
                || !r.local.valid()
                || r.contact
                    .is_some_and(|(tick, id)| tick > crate::MAX_TICK || id == p.id)
                || p.flags >= 4
                || r.route >= 8
                || r.route % 4 != ((p.id - entity::CYCLE) / 10000) as usize
                || !(0..=6000).contains(&p.speed)
                || !(0..=6000).contains(&r.wanted)
                || !(0..HZ as i32).contains(&r.credit)
                || !(0..=10_000_000).contains(&r.at)
                || !(0..=100_000_000).contains(&p.travel)
                || [p.x, p.z, p.y]
                    .iter()
                    .any(|v| v.unsigned_abs() > 100_000_000)
                || [p.dx, p.dz, r.target.0, r.target.1, r.push.0, r.push.1]
                    .iter()
                    .any(|v| v.unsigned_abs() > 1_100_000)
                || p.action > 1000
                || self.riders[..i].iter().any(|other| other.pose.id == p.id)
        }) {
            return Err("Invalid bicycle journey".into());
        }
        Ok(())
    }
}
