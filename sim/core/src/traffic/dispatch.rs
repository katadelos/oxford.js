//! Directed, left-hand lanes on the surveyed carriageway. All drivers share
//! lane clearances. A trip owns its path after it leaves the search queue.
use super::{
    bits,
    capacity::{BETWEEN, Capacity, KERB, Profile, turn_radius},
    road::{Path, Point},
};
use crate::{City, Pose, UNIT, direction, distance};
use std::{
    cmp::Reverse,
    collections::{BinaryHeap, HashMap},
};

const NONE: usize = usize::MAX;
const RADIUS: i32 = 1020;
struct Lane {
    to: usize,
    start: Point,
    finish: Point,
    dx: i32,
    dz: i32,
    cost: i64,
    single: bool,
    width: i32,
    run: i32,
    moves: std::ops::Range<usize>,
}

impl Lane {
    fn inset(&self, entry: Option<Point>) -> Point {
        let (a, b) = (self.start, self.finish);
        let length = distance(b[0] - a[0], b[1] - a[1]);
        let trim = 3000.min(length / 3);
        // A blocked driver may join part way down the first link.
        let along = entry.map_or(0, |p| {
            (i64::from(p[0] - a[0]) * i64::from(self.dx)
                + i64::from(p[1] - a[1]) * i64::from(self.dz))
                / i64::from(UNIT)
        });
        between(
            a,
            b,
            (trim + along.max(0) as i32).min(length - trim),
            length,
        )
    }

    fn trail(&self) -> Point {
        let (a, b) = (self.start, self.finish);
        let length = distance(b[0] - a[0], b[1] - a[1]);
        between(b, a, 3000.min(length / 3), length)
    }

    fn entry(&self, city: &City, pose: Pose, continuing: bool) -> Option<i64> {
        let origin = [pose.x, pose.z, pose.y];
        let first = self.inset(Some(origin));
        if continuing && (pose.dx, pose.dz) != (0, 0) {
            // Even a forward link can start behind a cab already halfway
            // through it. Test the actual pull-out from the kerb.
            let along = i64::from(first[0] - pose.x) * i64::from(pose.dx)
                + i64::from(first[1] - pose.z) * i64::from(pose.dz);
            if along <= 0 {
                return None;
            }
        }
        if (pose.dx, pose.dz) != (0, 0) && origin != self.start && !clear(city, origin, first) {
            return None;
        }
        // A stopped hire may pull out in either direction from the rank.
        // Through traffic and successive errands keep their approach bearing.
        self.turn(if continuing {
            (pose.dx, pose.dz)
        } else {
            (0, 0)
        })
    }

    fn turn(&self, heading: (i32, i32)) -> Option<i64> {
        let dot =
            (heading.0 as i64 * self.dx as i64 + heading.1 as i64 * self.dz as i64) / UNIT as i64;
        (dot >= -650000).then(|| (UNIT as i64 - dot).max(0) / 175)
    }
}

fn between(a: Point, b: Point, i: i32, n: i32) -> Point {
    std::array::from_fn(|j| a[j] + ((b[j] - a[j]) as i64 * i as i64 / n as i64) as i32)
}

// Test the swept width even on long rural links. A clear enclosing disc
// skips the fine probes in fields, which account for most road mileage.
fn clear(c: &City, a: Point, b: Point) -> bool {
    let d = distance(a[0] - b[0], a[1] - b[1]);
    let n = d / 14000 + 1;
    for i in 0..n {
        let [x, z, _] = between(a, b, 2 * i + 1, 2 * n);
        if c.clear(x, z, RADIUS + d / (2 * n) + 3) {
            continue;
        }
        let m = d / n / 850 + 1;
        for j in 0..=m {
            let [x, z, _] = between(a, b, i * m + j, n * m);
            if !c.clear(x, z, RADIUS + 85) {
                return false;
            }
        }
    }
    true
}

// On a short link the two lane offsets can overshoot the inside corner.
// A sharp reversal of just a few feet swings the horse across the junction
// twice. Cut across that fold only if the whole width stays on the road.
fn connect(c: &City, path: &mut Path, end: Point) {
    while let [.., a, b] = path.points.as_slice() {
        let (u, v) = (b[0] - a[0], b[1] - a[1]);
        let (x, z) = (end[0] - b[0], end[1] - b[1]);
        if i64::from(u) * i64::from(x) + i64::from(v) * i64::from(z) >= 0
            || distance(u, v).max(distance(x, z)) > 7500
        {
            break;
        }
        let n = distance(end[0] - a[0], end[1] - a[1]) / 700 + 1;
        if !clear(c, *a, end)
            || !(0..=n).all(|i| {
                let [x, z, _] = between(*a, end, i, n);
                c.road_level(x, z, RADIUS).is_some()
            })
        {
            break;
        }
        path.points.pop();
        path.lengths.pop();
    }
    path.add(end);
}

fn lane(c: &City, i: usize, j: usize, w: i32, h: i32, normal: i32) -> Option<Lane> {
    let (a, b) = (&c.road.nodes[i], &c.road.nodes[j]);
    let d = distance(b.x - a.x, b.z - a.z);
    if d < 100 || w.min(h) < RADIUS * 2 + 200 {
        return None;
    }
    let (dx, dz) = direction(b.x - a.x, b.z - a.z);
    // Centre the normal line in the left half of the available strip.
    // In a narrow street tuck closer to the kerb to clear an opposing
    // team. Broad Street's central cab rank also needs room on each side.
    let offset = |node: &crate::Node, width: i32| {
        let rank = c
            .ranks
            .iter()
            .any(|&[x, z]| distance(x - node.x, z - node.z) < 11_000);
        let line = (width / 4).max(if rank { 4000 } else { 1710 });
        (width / 2 - RADIUS - KERB).clamp(0, line)
    };
    let (left, right) = (offset(a, w), offset(b, h));
    let shift = |r: i32, scale: i32| {
        let r = r * scale / 4;
        [
            (r as i64 * dz as i64 / UNIT as i64) as i32,
            (-r as i64 * dx as i64 / UNIT as i64) as i32,
        ]
    };
    for scale in [4, 3, 2, 1, 0] {
        let [u, v] = shift(left, scale);
        let start = [a.x + u, a.z + v, a.y];
        let [u, v] = shift(right, scale);
        let finish = [b.x + u, b.z + v, b.y];
        if clear(c, start, finish) {
            // Penalise single-file approaches rather than severing the
            // villages reached along them. Prefer the wider through road.
            let narrow = (5100 - w.min(h)).max(0) / 65 + (4 - scale) * 7;
            // Two teams need at least their full width each, plus room by
            // the kerb. A pinched approach is useful for local calls but
            // carries a wait for oncoming traffic on a through journey.
            let single = w.min(h) < 2 * normal + 2 * KERB + BETWEEN
                || left.min(right) * scale / 2 < normal + BETWEEN;
            let cost = d as i64 * (100 + narrow + if single { 150 } else { 0 }) as i64 / 100;
            return Some(Lane {
                to: j,
                start,
                finish,
                dx,
                dz,
                cost,
                single,
                width: if scale == 4 {
                    w.min(h)
                } else {
                    (left.min(right) * scale / 2 + 2 * (RADIUS + KERB)).min(w.min(h))
                },
                run: d.min(6500),
                moves: 0..0,
            });
        }
    }
    None
}

struct Movement {
    exit: usize,
    radius: i32,
    width: i32,
    bend: i64,
}

fn turn(lanes: &[Lane], blocked: &[(usize, usize)], i: usize, j: usize) -> Option<i64> {
    if i ^ 1 == j || blocked.binary_search(&(i, j)).is_ok() {
        return None;
    }
    lanes[j].turn((lanes[i].dx, lanes[i].dz))
}

#[derive(Default)]
struct Search {
    heap: BinaryHeap<Reverse<(i64, i64, usize)>>,
    cost: Vec<i64>,
    parent: Vec<usize>,
    touched: Vec<usize>,
}
pub struct Network {
    lanes: Vec<Lane>,
    demand: Vec<u32>,
    arrivals: Vec<u32>,
    nearby: HashMap<(i32, i32), Vec<usize>>,
    moves: Vec<Movement>,
    exits: Vec<Vec<usize>>,
    root: Vec<usize>,
    through: Vec<bool>,
    work: Search,
    pub(super) capacity: Capacity,
}
const CELL: i32 = 64_000;
impl Network {
    pub fn new(city: &City) -> Self {
        let road = &city.road;
        let capacity = Capacity::profiles(city);
        let mut lanes = Vec::with_capacity(road.edges.len() * 2);
        let mut exits = vec![Vec::new(); road.nodes.len()];
        for (k, &[a, b, _]) in road.edges.iter().enumerate() {
            let (a, b) = (a as usize, b as usize);
            let [w, h] = road
                .widths
                .get(k)
                .copied()
                .unwrap_or([road.nodes[a].width, road.nodes[b].width]);
            let Some(f) = lane(city, a, b, w, h, capacity.normal) else {
                continue;
            };
            let Some(r) = lane(city, b, a, h, w, capacity.normal) else {
                continue;
            };
            exits[a].push(lanes.len());
            exits[b].push(lanes.len() + 1);
            lanes.extend([f, r]);
        }
        let mut root = vec![NONE; exits.len()];
        let mut stack = Vec::new();
        for i in 0..exits.len() {
            if root[i] != NONE || exits[i].is_empty() {
                continue;
            }
            root[i] = i;
            stack.push(i);
            while let Some(k) = stack.pop() {
                for &edge in &exits[k] {
                    let to = lanes[edge].to;
                    if root[to] == NONE {
                        root[to] = i;
                        stack.push(to);
                    }
                }
            }
        }
        // Both straight lanes can fit, yet the join between their offsets
        // can clip a corner. Exclude that movement during the search so an
        // otherwise reachable destination gets its next best approach.
        let mut blocked_turns = Vec::new();
        for (i, lane) in lanes.iter().enumerate() {
            for &j in &exits[lane.to] {
                let next = &lanes[j];
                if j == i ^ 1 || next.turn((lane.dx, lane.dz)).is_none() {
                    continue;
                }
                let joint = between(lane.finish, next.start, 1, 2);
                if !clear(city, lane.trail(), joint)
                    || (joint != next.start && !clear(city, joint, next.inset(None)))
                {
                    blocked_turns.push((i, j));
                }
            }
        }
        blocked_turns.sort_unstable();
        // Peel directed approaches that eventually require a U-turn.
        // Keep the spurs in the network for already committed journeys.
        let follows = |i, j| turn(&lanes, &blocked_turns, i, j).is_some();
        let mut choices: Vec<_> = lanes
            .iter()
            .enumerate()
            .map(|(i, lane)| exits[lane.to].iter().filter(|&&j| follows(i, j)).count())
            .collect();
        stack.extend((0..lanes.len()).filter(|&i| choices[i] == 0));
        while let Some(i) = stack.pop() {
            for &j in &exits[lanes[i ^ 1].to] {
                let incoming = j ^ 1;
                if follows(incoming, i) {
                    choices[incoming] -= 1;
                    if choices[incoming] == 0 {
                        stack.push(incoming);
                    }
                }
            }
        }
        let through = exits
            .iter()
            .map(|links| {
                links
                    .iter()
                    .filter(|&&i| choices[i] != 0 && choices[i ^ 1] != 0)
                    .count()
                    >= 2
            })
            .collect();
        let work = Search {
            cost: vec![i64::MAX; lanes.len()],
            parent: vec![NONE; lanes.len()],
            ..Search::default()
        };
        let mut nearby = HashMap::<_, Vec<_>>::new();
        for (i, p) in road.nodes.iter().enumerate() {
            if root[i] != NONE {
                nearby
                    .entry((p.x.div_euclid(CELL), p.z.div_euclid(CELL)))
                    .or_default()
                    .push(i);
            }
        }
        let mut network = Self {
            capacity: Default::default(),
            demand: vec![0; lanes.len()],
            arrivals: vec![0; exits.len()],
            nearby,
            lanes,
            moves: Vec::new(),
            exits,
            root,
            through,
            work,
        };
        network.capacity = capacity.survey(city, &network);
        // Both searches and the street inspector use these same permitted
        // movements and measured corners. Store each approach contiguously.
        for i in 0..network.lanes.len() {
            let start = network.moves.len();
            let a = &network.lanes[i];
            let site = network.capacity.sites[a.to];
            for &exit in &network.exits[a.to] {
                let Some(bend) = turn(&network.lanes, &blocked_turns, i, exit) else {
                    continue;
                };
                let b = &network.lanes[exit];
                let radius = turn_radius([a.dx, a.dz], [b.dx, b.dz], a.run.min(b.run));
                let width = site.width.min(a.width).min(b.width);
                network.moves.push(Movement {
                    exit,
                    radius,
                    width,
                    bend,
                });
            }
            network.lanes[i].moves = start..network.moves.len();
        }
        network
    }

    pub(super) fn links(&self, node: usize) -> impl Iterator<Item = (usize, [i32; 2], i32)> + '_ {
        self.exits[node].iter().map(|&i| {
            let lane = &self.lanes[i];
            (
                lane.to,
                [lane.dx, lane.dz],
                lane.width.min(self.lanes[i ^ 1].width),
            )
        })
    }

    pub(super) fn turn_info(&self, node: usize) -> Vec<serde_json::Value> {
        let mut moves = Vec::new();
        for &a in &self.exits[node] {
            for &Movement {
                exit: b,
                radius,
                width,
                ..
            } in &self.moves[self.lanes[a ^ 1].moves.clone()]
            {
                let sweep = self
                    .capacity
                    .profiles
                    .iter()
                    .map(|class| class.sweep(radius))
                    .max();
                moves.push(serde_json::json!({"from":self.lanes[a].to,"to":self.lanes[b].to,"radiusMm":(radius!=i32::MAX).then_some(radius),"availableMm":width,"widestSweepMm":sweep}));
            }
        }
        moves
    }

    pub fn component(&self, node: usize) -> usize {
        self.root[node]
    }
    pub fn degree(&self, node: usize) -> usize {
        self.exits[node].len()
    }
    pub fn through(&self, node: usize) -> bool {
        self.through[node]
    }
    // A clear step is of little use if the team must then back out
    // across the junction. Leave a forward path for the next call.
    fn pull_out(&self, city: &City, node: usize, p: Pose) -> bool {
        self.exits[node].iter().any(|&i| {
            let lane = &self.lanes[i];
            let q = &city.road.nodes[lane.to];
            if self.degree(lane.to) > 2 && distance(p.x - q.x, p.z - q.z) < 8_000 {
                return false;
            }
            lane.entry(city, p, true).is_some()
        })
    }
    pub fn origin(&self, city: &City, pose: Pose) -> Option<usize> {
        if let Some(i) = self.nearest(city, pose.x, pose.z, CELL, |_| true) {
            return Some(i);
        }
        city.road
            .nodes
            .iter()
            .enumerate()
            .filter(|(i, _)| self.root[*i] != NONE)
            .min_by_key(|(_, p)| i64::from(p.x - pose.x).pow(2) + i64::from(p.z - pose.z).pow(2))
            .map(|(i, _)| i)
    }

    pub(super) fn nearest(
        &self,
        city: &City,
        x: i32,
        z: i32,
        radius: i32,
        eligible: impl Fn(usize) -> bool,
    ) -> Option<usize> {
        let (u, v) = (x.div_euclid(CELL), z.div_euclid(CELL));
        let mut best = None;
        for a in u - 1..=u + 1 {
            for b in v - 1..=v + 1 {
                let Some(nodes) = self.nearby.get(&(a, b)) else {
                    continue;
                };
                for &i in nodes {
                    let p = &city.road.nodes[i];
                    let d = i64::from(p.x - x).pow(2) + i64::from(p.z - z).pow(2);
                    if d <= i64::from(radius).pow(2)
                        && best.is_none_or(|v| (d, i) < v)
                        && eligible(i)
                    {
                        best = Some((d, i));
                    }
                }
            }
        }
        best.map(|(_, i)| i)
    }

    // A lane and its reverse are consecutive. In single file a meeting
    // may need hundreds of metres of backing to the last passing place.
    // Reserve one direction before departure, including on a cab call.
    fn opposed(lanes: &[Lane], demand: &[u32], i: usize) -> bool {
        (lanes[i].single || lanes[i ^ 1].single) && demand[i ^ 1] != 0
    }

    // Match the rear of the team to the next booked junction. The
    // driving line is offset from the graph, particularly on a turn.
    // Keep enough approach in hand for a short retreat into the link.
    pub(super) fn passed(&mut self, streets: &mut Vec<u32>, x: i32, z: i32) {
        let Some(k) = streets.iter().position(|&i| {
            self.lanes.get(i as usize).is_some_and(|lane| {
                let [u, v, _] = lane.finish;
                (u - x).abs().max((v - z).abs()) < 4500 && distance(u - x, v - z) < 4500
            })
        }) else {
            return;
        };
        self.release(&streets[..=k]);
        streets.drain(..=k);
    }

    // The counts are derived from the remaining bookings, including
    // when a session is reopened.
    pub fn book(&mut self, streets: &[u32]) {
        for &i in streets {
            if let Some(n) = self.demand.get_mut(i as usize) {
                *n += 1;
                self.arrivals[self.lanes[i as usize].to] += 1;
            }
        }
    }
    pub fn release(&mut self, streets: &[u32]) {
        for &i in streets {
            if let Some(n) = self.demand.get_mut(i as usize) {
                *n -= 1;
                self.arrivals[self.lanes[i as usize].to] -= 1;
            }
        }
    }
    pub(super) fn pressure(&self, node: usize) -> u32 {
        self.arrivals[node]
    }
    fn congestion(
        lane: &Lane,
        i: usize,
        demand: &[u32],
        exits: &[Vec<usize>],
        arrivals: &[u32],
    ) -> i64 {
        let following = i64::from(demand[i].min(8));
        let opposing = i64::from(demand[i ^ 1].min(3));
        // Count all approaches to a busy crossing. On a through road the
        // cost follows distance so densely sampled curves cost no extra.
        let crossing = if exits[lane.to].len() > 2 {
            i64::from(arrivals[lane.to].min(12)) * 6500
        } else {
            0
        };
        crossing
            + if lane.single {
                following.min(5) * 12_000
            } else {
                lane.cost * (10 * following + 2 * opposing) / 100
            }
    }
    pub fn route(
        &mut self,
        city: &City,
        from: Pose,
        start: usize,
        end: usize,
        seed: u64,
        avoid: Option<usize>,
    ) -> Option<(Path, Vec<u32>)> {
        if start == end || self.root[start] == NONE || self.root[start] != self.root[end] {
            return None;
        }
        let target = &city.road.nodes[end];
        let profile = self.capacity.vehicle(bits::model(from.flags));
        let Search {
            heap,
            cost,
            parent,
            touched,
        } = &mut self.work;
        heap.clear();
        for i in touched.drain(..) {
            cost[i] = i64::MAX;
        }
        let mut at = start;
        let mut prev = NONE;
        let mut spent = 0;
        loop {
            for &i in &self.exits[at] {
                let lane = &self.lanes[i];
                if Self::opposed(&self.lanes, &self.demand, i) {
                    continue;
                }
                let (turn, sweep) = if prev == NONE {
                    let Some(entry) = lane.entry(city, from, true) else {
                        continue;
                    };
                    (entry, 0)
                } else {
                    let Some(m) = self.moves[self.lanes[prev].moves.clone()]
                        .iter()
                        .find(|m| m.exit == i)
                    else {
                        continue;
                    };
                    (m.bend, profile.delay(m.radius, m.width))
                };
                let mut hash = (seed ^ (i as u64)).wrapping_mul(0x9e3779b97f4a7c15);
                hash = (hash ^ (hash >> 31)).wrapping_mul(0xbf58476d1ce4e5b9);
                // A thirty-second queue is expensive but a sole access
                // road remains open to its own destination.
                let delay = if avoid == Some(lane.to) { 165_000 } else { 0 };
                let queue = if lane.single && (prev == NONE || !self.lanes[prev].single) {
                    115_000
                } else {
                    0
                };
                // A bend through a single-width junction occupies all
                // approaches until the rear wheels clear. Charge the wait
                // at the junction even if already in single file.
                let junction = if lane.single && self.exits[at].len() > 2 {
                    95_000 + turn * 6
                } else {
                    0
                };
                let next = spent
                    + sweep
                    + Self::congestion(
                        &self.lanes[i],
                        i,
                        &self.demand,
                        &self.exits,
                        &self.arrivals,
                    )
                    + junction
                    + lane.cost
                    + turn
                    + queue
                    + delay
                    + lane.cost * ((hash >> 60) as i64) / 100;
                if next >= cost[i] {
                    continue;
                }
                if cost[i] == i64::MAX {
                    touched.push(i)
                }
                parent[i] = prev;
                cost[i] = next;
                let p = &city.road.nodes[lane.to];
                let h = distance(p.x - target.x, p.z - target.z) as i64;
                heap.push(Reverse((next + h, next, i)));
            }
            loop {
                let Reverse((_, g, i)) = heap.pop()?;
                if g != cost[i] {
                    continue;
                }
                prev = i;
                spent = g;
                let lane = &self.lanes[i];
                at = lane.to;
                break;
            }
            if at == end {
                break;
            }
        }
        let mut order = Vec::new();
        while prev != NONE {
            order.push(prev);
            prev = parent[prev];
        }
        order.reverse();
        let mut path = self.path(city, from, &order);
        stop(city, &mut path, target.x, target.z, None, |q| {
            self.pull_out(city, end, q)
        })?;
        let streets = order.into_iter().map(|i| i as u32).collect();
        Some((path, streets))
    }

    fn path(&self, city: &City, from: Pose, order: &[usize]) -> Path {
        let mut path = Path::default();
        let mut entry = if (from.dx, from.dz) == (0, 0) && !order.is_empty() {
            self.lanes[order[0]].start
        } else {
            [from.x, from.z, from.y]
        };
        path.add(entry);
        for (k, &i) in order.iter().enumerate() {
            let lane = &self.lanes[i];
            if entry != lane.start {
                connect(city, &mut path, lane.inset((k == 0).then_some(entry)));
            }
            let Some(&next) = order.get(k + 1) else {
                connect(city, &mut path, lane.finish);
                break;
            };
            connect(city, &mut path, lane.trail());
            entry = between(lane.finish, self.lanes[next].start, 1, 2);
            connect(city, &mut path, entry);
        }
        running_line(city, &mut path, from.id);
        path
    }

    // A booking prices all available teams with one search towards the
    // caller. Follow incoming lanes in reverse, retaining the forward turn
    // at each junction. Finish when no unvisited lane can beat the bid.
    fn booking(
        &self,
        city: &City,
        x: i32,
        z: i32,
        drivers: impl Iterator<Item = (usize, Pose)>,
        kerb: bool,
        working: Option<usize>,
    ) -> Option<(usize, Path, Vec<u32>)> {
        let end = match working {
            Some(i) => i,
            None => self.origin(
                city,
                Pose {
                    x,
                    z,
                    ..Pose::default()
                },
            )?,
        };
        let mut bids = HashMap::new();
        // Keep one frontier per distinct swept envelope, not per driver.
        // A two-wheeler and a team with a forecarriage can then approach
        // the same kerb by different streets.
        let mut classes: Vec<Profile> = Vec::new();
        let mut best = None;
        for (j, pose) in drivers {
            let Some(start) = self.origin(city, pose) else {
                continue;
            };
            if self.root[start] != self.root[end] {
                continue;
            }
            let a = &city.road.nodes[start];
            let gap = i64::from(distance(a.x - pose.x, a.z - pose.z));
            if start == end {
                if working.is_none() && best.is_none_or(|(d, _, _, _)| gap < d) {
                    best = Some((gap, j, NONE, pose));
                }
                continue;
            }
            let profile = self.capacity.vehicle(bits::model(pose.flags));
            let class = classes
                .iter()
                .position(|&p| p == profile)
                .unwrap_or_else(|| {
                    classes.push(profile);
                    classes.len() - 1
                });
            for &i in &self.exits[start] {
                let Some(entry) =
                    self.lanes[i].entry(city, pose, working.is_some() || pose.speed != 0)
                else {
                    continue;
                };
                let price = entry + gap;
                if bids
                    .get(&(class, i))
                    .is_none_or(|&(d, k, _)| (price, j) < (d, k))
                {
                    bids.insert((class, i), (price, j, pose));
                }
            }
        }
        if bids.is_empty() && best.is_none() {
            return None;
        }
        let price = |i: usize| {
            self.lanes[i].cost
                + if working.is_some() {
                    Self::congestion(&self.lanes[i], i, &self.demand, &self.exits, &self.arrivals)
                } else {
                    0
                }
        };
        let count = classes.len();
        let mut cost = vec![i64::MAX; self.lanes.len() * count];
        let mut via = vec![NONE; cost.len()];
        let mut heap = BinaryHeap::new();
        for &out in &self.exits[end] {
            let incoming = out ^ 1;
            if Self::opposed(&self.lanes, &self.demand, incoming) {
                continue;
            }
            let lane = &self.lanes[incoming];
            // A passenger on the far pavement is a poor match, even
            // when that approach saves some of the driver's mileage.
            let [a, b, _] = lane.finish;
            let across = (i64::from(x - a) * i64::from(lane.dz)
                - i64::from(z - b) * i64::from(lane.dx))
                / i64::from(UNIT);
            let walk = if kerb {
                (-across).clamp(0, 24000) * 12
            } else {
                0
            };
            for class in 0..count {
                let key = incoming * count + class;
                cost[key] = price(incoming) + walk;
                heap.push(Reverse((cost[key], key)));
            }
        }
        while let Some(Reverse((spent, key))) = heap.pop() {
            let (i, class) = (key / count, key % count);
            if cost[key] != spent {
                continue;
            }
            if best.is_some_and(|(d, _, _, _)| spent > d) {
                break;
            }
            if let Some(&(extra, j, pose)) = bids.get(&(class, i)) {
                if best.is_none_or(|(d, k, l, _)| (spent + extra, j, key) < (d, k, l)) {
                    best = Some((spent + extra, j, key, pose));
                }
            }
            let at = self.lanes[i ^ 1].to;
            for &out in &self.exits[at] {
                let j = out ^ 1;
                if Self::opposed(&self.lanes, &self.demand, j) {
                    continue;
                }
                let Some(m) = self.moves[self.lanes[j].moves.clone()]
                    .iter()
                    .find(|m| m.exit == i)
                else {
                    continue;
                };
                let next = spent + price(j) + m.bend + classes[class].delay(m.radius, m.width);
                let candidate = j * count + class;
                if next < cost[candidate] {
                    cost[candidate] = next;
                    via[candidate] = key;
                    heap.push(Reverse((next, candidate)));
                }
            }
        }
        let (_, driver, mut first, pose) = best?;
        let mut order = Vec::new();
        while first != NONE {
            order.push(first / count);
            first = via[first];
        }
        Some((
            driver,
            self.path(city, pose, &order),
            order.into_iter().map(|i| i as u32).collect(),
        ))
    }
    pub(super) fn call(
        &self,
        city: &City,
        x: i32,
        z: i32,
        node: usize,
        available: impl Iterator<Item = (usize, Pose)>,
        drivers: &[super::Driver],
    ) -> Option<(usize, Path, Vec<u32>)> {
        let (j, mut path, lanes) = self.booking(city, x, z, available, true, Some(node))?;
        stop(city, &mut path, x, z, Some((j, drivers)), |q| {
            self.pull_out(city, node, q)
        })?;
        Some((j, path, lanes))
    }
    pub(super) fn request(
        &self,
        city: &City,
        x: i32,
        z: i32,
        available: impl Iterator<Item = (usize, Pose)>,
        drivers: &[super::Driver],
    ) -> Option<(usize, Path)> {
        let (j, mut path, _) = self.booking(city, x, z, available, true, None)?;
        let _ = stop(city, &mut path, x, z, Some((j, drivers)), |_| true);
        Some((j, path))
    }
    pub fn trip(&self, city: &City, from: Pose, x: i32, z: i32) -> Option<Path> {
        self.booking(city, x, z, std::iter::once((0, from)), false, None)
            .map(|(_, path, _)| path)
    }
}

// A directed link describes the route, not a groove in the road. A
// driver favours the same part of the usable left half all the way
// down a street. Ease back to the surveyed line for a corner, a
// narrow stretch or the approach to a stop. Passing remains live.
fn running_line(city: &City, path: &mut Path, driver: u32) {
    let n = path.points.len();
    if n < 3 {
        return;
    }
    let preference = (driver.wrapping_mul(2654435761) >> 22) as i32 - 512;
    let mut offsets = vec![[0i32; 2]; n];
    let end = path.lengths[n - 1];
    for i in 1..n - 1 {
        if path.lengths[i] < 3000 || end - path.lengths[i] < 10500 {
            continue;
        }
        let [x, z, _] = path.points[i];
        let [a, b, _] = path.points[i - 1];
        let [u, v, _] = path.points[i + 1];
        let incoming = direction(x - a, z - b);
        let outgoing = direction(u - x, v - z);
        let (dx, dz) = direction(incoming.0 + outgoing.0, incoming.1 + outgoing.1);
        if distance(incoming.0 - outgoing.0, incoming.1 - outgoing.1) > 350000 {
            continue;
        }
        let Some([left, right]) = city.road_span(x, z, dx, dz) else {
            continue;
        };
        let margin = if preference > 0 {
            left - RADIUS - 195
        } else {
            (right - left) / 2 - 1550
        };
        if margin <= 0 {
            continue;
        }
        let r = margin.min(5100) * preference / 560;
        let shift = |u: i32| (i64::from(u) * i64::from(r) / i64::from(UNIT)) as i32;
        let d = [shift(dz), shift(-dx)];
        if city.clear(x + d[0], z + d[1], RADIUS + 85)
            && city.road_level(x + d[0], z + d[1], RADIUS).is_some()
        {
            offsets[i] = d;
        }
    }
    // Limit lateral travel in both directions so that a pinch affects
    // the approach to it as well as the recovery beyond it.
    let limit = |a: usize, b: usize, off: &mut [[i32; 2]]| {
        let step = (path.lengths[a] - path.lengths[b]).abs() / 6;
        let [x, z] = off[a];
        let [u, v] = off[b];
        let gap = distance(u - x, v - z);
        if gap > step && distance(x, z) < distance(u, v) {
            off[b] = [x + (u - x) * step / gap, z + (v - z) * step / gap];
        }
    };
    for i in 1..n {
        limit(i - 1, i, &mut offsets);
    }
    for i in (1..n).rev() {
        limit(i, i - 1, &mut offsets);
    }
    let mut line = Path::default();
    for (i, (&p, &[dx, dz])) in path.points.iter().zip(&offsets).enumerate() {
        let mut q = [p[0] + dx, p[1] + dz, p[2]];
        if let Some(&last) = line.points.last()
            && ([dx, dz] != [0, 0] || offsets[i - 1] != [0, 0])
        {
            let Some(y) = city.road_level(q[0], q[1], RADIUS) else {
                return;
            };
            if !clear(city, last, q) {
                return;
            }
            q[2] = y;
        }
        line.add(q);
    }
    *path = line;
}

// The terminal curve belongs to this job only. Keep the through lane
// available for the next team, including on the same directed link.
fn stop(
    city: &City,
    path: &mut Path,
    x: i32,
    z: i32,
    hire: Option<(usize, &[super::Driver])>,
    depart: impl Fn(Pose) -> bool,
) -> Option<()> {
    let Some(&end) = path.lengths.last() else {
        return None;
    };
    if end < 5600 {
        return None;
    }
    let at = |s: i32| {
        let k = path
            .lengths
            .partition_point(|&a| a < s)
            .clamp(1, path.points.len() - 1);
        between(
            path.points[k - 1],
            path.points[k],
            s - path.lengths[k - 1],
            path.lengths[k] - path.lengths[k - 1],
        )
    };
    let [a, b, _] = at(end);
    let [u, v, _] = at((end - 5800).max(0));
    if distance(a - u, b - v) < 3700 {
        return None;
    }
    let (dx, dz) = direction(a - u, b - v);
    let scaled = |n: i32, r: i32| (i64::from(n) * i64::from(r) / i64::from(UNIT)) as i32;
    let along = scaled(dx, x - a) + scaled(dz, z - b);
    let shift = |[u, v, y]: Point, r: i32| [u + scaled(dz, r), v - scaled(dx, r), y];
    // A stopped axle must leave space for both the shafts and horse,
    // with a walkable approach to the step. Check adjacent parked rigs
    // as well as permanent obstructions at a rank or station.
    let open = |[u, v, y]: Point| {
        let gate = city.gates.iter().any(|g| super::inside(g, u, v, 5300));
        if gate {
            return false;
        }
        let q = Pose {
            x: u,
            z: v,
            y,
            dx,
            dz,
            ..Pose::default()
        };
        if !depart(q) {
            return false;
        }
        let Some((j, drivers)) = hire else {
            return true;
        };
        let model = &city.vehicles[drivers[j].model as usize];
        let gap = distance(x - u, z - v);
        if gap <= 14500 {
            let steps = gap / 220 + 1;
            if (1..steps)
                .any(|k| !city.clear(u + (x - u) * k / steps, v + (z - v) * k / steps, 235))
            {
                return false;
            }
        }
        drivers.iter().enumerate().all(|(i, d)| {
            let other = d.pose;
            if i == j
                || !matches!(d.track, super::Track::Standing)
                || (other.y - y).abs() > 2500
                || (u - other.x).abs().max((v - other.z).abs()) > 12_000
            {
                return true;
            }
            let obstacle = &city.vehicles[d.model as usize];
            obstacle.footprint(other).iter().all(|&[along, r]| {
                let (a, b) = obstacle.disc(other, along);
                model.footprint(q).iter().all(|&[s, w]| {
                    let (c, d) = model.disc(q, s);
                    distance(a - c, b - d) > r + w + 250
                })
            })
        })
    };
    // Do not drag a rigid offset through a bend. Ease into the outer
    // strip, then hold it for a team length so the horse is parallel.
    let mut best = None;
    let stations: &[i32] = if hire.is_some() {
        &[0, -3600, 3600, -7200, 7200]
    } else {
        &[0, -3600, -7200]
    };
    for &delta in stations {
        let finish = end + along.clamp(-5500, 5500) + delta;
        if finish < 5500 {
            continue;
        }
        let [u, v, _] = at(finish);
        let Some([left, _]) = city.road_span(u, v, dx, dz) else {
            continue;
        };
        let max_pull = (left - RADIUS - 155).max(0).min((finish - 3000) / 3);
        for pull in [max_pull, (max_pull - 420).max(0), max_pull * 2 / 3, 0] {
            if hire.is_none() && pull < 230 && max_pull > 230 {
                continue;
            }
            let target = shift(at(finish), pull);
            let gap = distance(x - target[0], z - target[1]);
            if hire.is_some() && gap > 14000 {
                continue;
            }
            let score = gap + 3 * (left - RADIUS - 155 - pull).max(0);
            if best.as_ref().is_some_and(|(value, _, _)| score >= *value) || !open(target) {
                continue;
            }
            let join = (finish - 3400 - 4 * pull.max(1250)).min(end - 500).max(0);
            let start = at(join);
            let delta = finish - join;
            let mut curve = Vec::new();
            let n = delta / 800 + 1;
            let mut previous = start;
            let mut clear = true;
            for k in 1..=n {
                let s = join + delta * k / n;
                let t = (((s - join) as i64 * 1000) / (delta - 3000).max(1) as i64).min(1000);
                let r = (i64::from(pull) * t * t * (3000 - 2 * t) / 1_000_000_000) as i32;
                let mut p = shift(at(s), r);
                let Some(y) = city.road_level(p[0], p[1], RADIUS) else {
                    clear = false;
                    break;
                };
                if !city.clear(p[0], p[1], RADIUS + 80)
                    || distance(p[0] - previous[0], p[1] - previous[1]) > 1150
                {
                    clear = false;
                    break;
                }
                p[2] = y;
                curve.push(p);
                previous = p;
            }
            if clear
                && [850, 1700, 2550, 3400, 4250].iter().all(|&s| {
                    let (x, z) = (target[0] + scaled(dx, s), target[1] + scaled(dz, s));
                    city.road_level(x, z, 850).is_some() && city.clear(x, z, 910)
                })
            {
                best = Some((score, join, curve));
                if hire.is_none() {
                    break;
                }
            }
        }
    }
    let (_, join, curve) = best?;
    let point = at(join);
    let keep = path.lengths.partition_point(|&s| s < join);
    path.lengths.truncate(keep);
    path.points.truncate(keep);
    path.add(point);
    for p in curve {
        path.add(p);
    }
    Some(())
}
