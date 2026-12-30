//! Directed, left-hand lanes on the surveyed carriageway. All drivers share
//! lane clearances. A trip owns its path after it leaves the search queue.
use super::road::{Path, Point};
use crate::{City, Pose, UNIT, direction, distance};
use std::{cmp::Reverse, collections::BinaryHeap};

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
        if (pose.dx, pose.dz) != (0, 0)
            && origin != self.start
            && !clear(city, origin, self.inset(Some(origin)))
        {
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

fn lane(c: &City, i: usize, j: usize, w: i32, h: i32) -> Option<Lane> {
    let (a, b) = (&c.road.nodes[i], &c.road.nodes[j]);
    let d = distance(b.x - a.x, b.z - a.z);
    if d < 100 || w.min(h) < RADIUS * 2 + 200 {
        return None;
    }
    let (dx, dz) = direction(b.x - a.x, b.z - a.z);
    // Broad Street's rank stands on the centre line. Leave a lane on
    // each side wherever the surveyed width allows a team to pass.
    let offset = |node: &crate::Node, width: i32| {
        let rank = c
            .ranks
            .iter()
            .any(|&[x, z]| distance(x - node.x, z - node.z) < 11_000);
        (width / 2 - RADIUS - 145).clamp(0, if rank { 4000 } else { 1710 })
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
            let single = w.min(h) < 4 * RADIUS + 2 * 210 || scale < 3;
            let cost = d as i64 * (100 + narrow + if single { 150 } else { 0 }) as i64 / 100;
            return Some(Lane {
                to: j,
                start,
                finish,
                dx,
                dz,
                cost,
                single,
            });
        }
    }
    None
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
    blocked_turns: Vec<(usize, usize)>,
    exits: Vec<Vec<usize>>,
    root: Vec<usize>,
    through: Vec<bool>,
    work: Search,
}
impl Network {
    pub fn new(city: &City) -> Self {
        let road = &city.road;
        let mut lanes = Vec::with_capacity(road.edges.len() * 2);
        let mut exits = vec![Vec::new(); road.nodes.len()];
        for (k, &[a, b, _]) in road.edges.iter().enumerate() {
            let (a, b) = (a as usize, b as usize);
            let [w, h] = road
                .widths
                .get(k)
                .copied()
                .unwrap_or([road.nodes[a].width, road.nodes[b].width]);
            let Some(f) = lane(city, a, b, w, h) else {
                continue;
            };
            let Some(r) = lane(city, b, a, h, w) else {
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
        Self {
            demand: vec![0; lanes.len()],
            lanes,
            blocked_turns,
            exits,
            root,
            through,
            work,
        }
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
    pub fn origin(&self, city: &City, pose: Pose) -> Option<usize> {
        city.road
            .nodes
            .iter()
            .enumerate()
            .filter(|(i, _)| self.root[*i] != NONE)
            .min_by_key(|(_, p)| i64::from(p.x - pose.x).pow(2) + i64::from(p.z - pose.z).pow(2))
            .map(|(i, _)| i)
    }

    // Price competing calls on single-file streets. The counts are
    // derived from booked legs, including when a session is reopened.
    pub fn book(&mut self, streets: &[u32]) {
        for &i in streets {
            if let Some(n) = self.demand.get_mut(i as usize) {
                *n += 1;
            }
        }
    }
    pub fn release(&mut self, streets: &[u32]) {
        for &i in streets {
            if let Some(n) = self.demand.get_mut(i as usize) {
                *n -= 1;
            }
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
                let movement = if prev == NONE {
                    lane.entry(city, from, true)
                } else {
                    turn(&self.lanes, &self.blocked_turns, prev, i)
                };
                let Some(turn) = movement else {
                    continue;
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
                let opposing = if lane.single {
                    i64::from(self.demand[i ^ 1].min(3)) * 95_000
                        + i64::from(self.demand[i].min(5)) * 12_000
                } else {
                    0
                };
                let next = spent
                    + opposing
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
        let path = self.path(city, from, &order);
        let streets = order
            .into_iter()
            .filter(|&i| self.lanes[i].single)
            .map(|i| i as u32)
            .collect();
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
        path
    }

    // A booking prices all available teams with one search towards the
    // caller. Follow incoming lanes in reverse, retaining the forward turn
    // at each junction. Only dispatched errands price demand and diversions.
    pub fn request(
        &self,
        city: &City,
        x: i32,
        z: i32,
        drivers: impl Iterator<Item = (usize, Pose)>,
    ) -> Option<(usize, Path)> {
        let end = self.origin(
            city,
            Pose {
                x,
                z,
                ..Pose::default()
            },
        )?;
        let mut cost = vec![i64::MAX; self.lanes.len()];
        let mut via = vec![NONE; self.lanes.len()];
        let mut heap = BinaryHeap::new();
        for &out in &self.exits[end] {
            let incoming = out ^ 1;
            cost[incoming] = self.lanes[incoming].cost;
            heap.push(Reverse((cost[incoming], incoming)));
        }
        while let Some(Reverse((spent, i))) = heap.pop() {
            if cost[i] != spent {
                continue;
            }
            let at = self.lanes[i ^ 1].to;
            for &out in &self.exits[at] {
                let j = out ^ 1;
                let Some(bend) = turn(&self.lanes, &self.blocked_turns, j, i) else {
                    continue;
                };
                let next = spent + self.lanes[j].cost + bend;
                if next < cost[j] {
                    cost[j] = next;
                    via[j] = i;
                    heap.push(Reverse((next, j)));
                }
            }
        }
        let (_, driver, mut first, pose) = drivers
            .filter_map(|(driver, pose)| {
                let start = self.origin(city, pose)?;
                let a = &city.road.nodes[start];
                let gap = i64::from(distance(a.x - pose.x, a.z - pose.z));
                if start == end {
                    return Some((gap, driver, NONE, pose));
                }
                let (price, i) = self.exits[start]
                    .iter()
                    .filter_map(|&i| {
                        let entry = self.lanes[i].entry(city, pose, pose.speed != 0)?;
                        Some((cost[i].checked_add(entry).filter(|&d| d < i64::MAX)?, i))
                    })
                    .min()?;
                Some((price + gap, driver, i, pose))
            })
            .min_by_key(|&(d, j, ..)| (d, j))?;
        let mut order = Vec::new();
        while first != NONE {
            order.push(first);
            first = via[first];
        }
        Some((driver, self.path(city, pose, &order)))
    }
    pub fn trip(&self, city: &City, from: Pose, x: i32, z: i32) -> Option<Path> {
        self.request(city, x, z, std::iter::once((0, from)))
            .map(|(_, path)| path)
    }
}
