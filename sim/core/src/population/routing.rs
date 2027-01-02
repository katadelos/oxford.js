use super::{DOOR, NONE, Point};
use crate::{City, Graph};
use std::cmp::Reverse;
use std::collections::BinaryHeap;

impl Point {
    // Test the ground between two pedestrian decisions. A refuge and a
    // surveyed street link need the same shoulder clearance and step limit.
    pub(super) fn stride(self, city: &City, level: i32) -> Result<i32, &'static str> {
        let y = city.foot_level(self.x, self.z).ok_or("no-ground")?;
        if y.abs_diff(level) > 310 {
            return Err("level");
        }
        if !city.clear(self.x, self.z, City::PLAYER_RADIUS) {
            return Err("obstacle");
        }
        Ok(y)
    }
}

#[cfg(feature = "workshop")]
impl City {
    pub fn pedestrian_links(&self, [w, n, e, s]: [i32; 4]) -> impl Iterator<Item = [u32; 2]> + '_ {
        self.walk.edges.iter().filter_map(move |&[i, j, _]| {
            let a = &self.walk.nodes[i as usize];
            let b = &self.walk.nodes[j as usize];
            (a.x.min(b.x) <= e && a.x.max(b.x) >= w && a.z.min(b.z) <= s && a.z.max(b.z) >= n)
                .then_some([i, j])
        })
    }

    /// Probe the actual local links of the resident network, including bends
    /// and crossings. Only inspect the part within the edited window.
    pub fn pedestrian_clearance(&self, bounds: [i32; 4], limit: usize) -> serde_json::Value {
        use serde_json::json;
        let [w, n, e, s] = bounds;
        let mut issues = Vec::new();
        let (mut links, mut samples, mut blocked, mut max_step) = (0, 0, 0, 0);
        for [i, j] in self.pedestrian_links(bounds) {
            let a = point(self, i);
            let b = point(self, j);
            let steps = a.distance(b).div_ceil(210).max(1);
            let mut last = None;
            for k in 0..=steps {
                let q = a.lerp(b, k, steps);
                if q.x < w || q.x > e || q.z < n || q.z > s {
                    continue;
                }
                samples += 1;
                if last.is_none() {
                    links += 1;
                }
                let level = last.unwrap_or(q.y);
                match q.stride(self, level) {
                    Ok(y) => {
                        if last.is_some() {
                            max_step = max_step.max(y.abs_diff(level));
                        }
                        last = Some(y);
                    }
                    Err(reason) => {
                        blocked += 1;
                        if issues.len() < limit {
                            issues.push(json!({
                                "link": [i,j],
                                "at": [q.x as f64/1000.,q.z as f64/1000.],
                                "reason": reason, "feetMm": level,
                                "groundMm": self.foot_level(q.x,q.z)
                            }));
                        }
                        break;
                    }
                }
            }
        }
        json!({"links":links,"blocked":blocked,"samples":samples,"maxStepMm":max_step,"issues":issues})
    }
}

pub(super) fn entrance(city: &City, (x, z): (i32, i32)) -> Option<u32> {
    city.walk
        .nodes
        .iter()
        .enumerate()
        .filter(|(_, n)| n.kind == "street" && n.x.abs_diff(x) < 7000 && n.z.abs_diff(z) < 7000)
        .min_by_key(|(_, n)| (n.x - x).pow(2) + (n.z - z).pow(2))
        .map(|(i, _)| i as u32)
}

pub(super) fn access(city: &City, place: u32) -> u32 {
    if place & DOOR == 0 {
        place
    } else {
        city.doors[(place ^ DOOR) as usize].node
    }
}

pub(super) fn point(city: &City, place: u32) -> Point {
    if place & DOOR == 0 {
        let n = &city.walk.nodes[place as usize];
        Point {
            x: n.x,
            z: n.z,
            y: n.y,
        }
    } else {
        let d = &city.doors[(place ^ DOOR) as usize];
        Point {
            x: d.x,
            z: d.z,
            y: d.y,
        }
    }
}

#[derive(Clone, Copy, Debug, Default)]
struct Arc {
    to: u32,
    cost: u32,
    queue_cost: u32,
    exposure: u32,
}

/// The walking survey supplies bidirectional edges, including the intermediate
/// stations needed to turn around fittings. Do not simplify across a turn.
#[derive(Clone, Debug)]
pub(crate) struct Network {
    start: Vec<u32>,
    arcs: Vec<Arc>,
}

impl Network {
    pub fn new(graph: &Graph) -> Self {
        let mut start = vec![0u32; graph.nodes.len() + 1];
        for &[a, b, _] in &graph.edges {
            start[a as usize] += 1;
            start[b as usize] += 1;
        }
        let mut total = 0;
        for x in &mut start {
            total += *x;
            *x = total;
        }
        let mut arcs = vec![Arc::default(); total as usize];
        for &[a, b, exposure] in graph.edges.iter().rev() {
            let u = &graph.nodes[a as usize];
            let v = &graph.nodes[b as usize];
            let dx = u.x as i64 - v.x as i64;
            let dz = u.z as i64 - v.z as i64;
            let square = dx * dx + dz * dz;
            // Round up per edge. Floor straight-line distance then remains
            // an admissible lower bound even on chains of short mesh links.
            let length = (square.saturating_sub(1).max(0) as u64).isqrt() + 1;
            let width = (u.width as i64 + v.width as i64).max(300) as u64;
            // The tightest surveyed bends have no space to pass. Keep
            // them accessible to their own doors but discourage through
            // traffic from meeting head-on in a single-file passage.
            let passage = match u.width.min(v.width) {
                ..=260 => 10,
                261..900 => 3,
                _ => 1,
            };
            let cost = (length * passage + length * 90 / width + exposure as u64 * 64 / 100)
                .min(u32::MAX as u64) as u32;
            for (from, to) in [(a, b), (b, a)] {
                let i = &mut start[from as usize];
                *i -= 1;
                let queue_cost = (length * 8 / width.max(1200)) as u32;
                arcs[*i as usize] = Arc {
                    to,
                    cost,
                    queue_cost,
                    exposure,
                };
            }
        }
        Self { start, arcs }
    }

    fn outgoing(&self, node: u32) -> &[Arc] {
        let i = node as usize;
        &self.arcs[self.start[i] as usize..self.start[i + 1] as usize]
    }

    pub fn linked(&self, from: u32, to: u32) -> bool {
        self.outgoing(from).iter().any(|edge| edge.to == to)
    }

    pub fn catchment(&self, city: &City, origin: u32, limit: u32) -> Vec<u32> {
        let mut lengths = vec![u32::MAX; city.walk.nodes.len()];
        let mut frontier = BinaryHeap::from([Reverse((0, origin))]);
        lengths[origin as usize] = 0;
        while let Some(Reverse((distance, node))) = frontier.pop() {
            if distance != lengths[node as usize] {
                continue;
            }
            let from = point(city, node);
            for edge in self.outgoing(node) {
                let d = distance + from.distance(point(city, edge.to));
                if d <= limit && d < lengths[edge.to as usize] {
                    lengths[edge.to as usize] = d;
                    frontier.push(Reverse((d, edge.to)));
                }
            }
        }
        lengths
    }

    /// Components with no path out cannot support a home-to-work assignment.
    pub fn districts(&self) -> Vec<u32> {
        let mut component = vec![NONE; self.start.len() - 1];
        let mut stack = Vec::new();
        let mut id = 0;
        for i in 0..component.len() {
            if component[i] != NONE || self.outgoing(i as u32).is_empty() {
                continue;
            }
            component[i] = id;
            stack.push(i as u32);
            while let Some(node) = stack.pop() {
                for edge in self.outgoing(node) {
                    let mark = &mut component[edge.to as usize];
                    if *mark == NONE {
                        *mark = id;
                        stack.push(edge.to);
                    }
                }
            }
            id += 1;
        }
        component
    }
}

/// Scratch for one bounded search per world. Reset only visited vertices.
/// The caller checkpoints the origin, goal and number of pops. Replaying
/// those pops rebuilds the frontier without consuming simulated time.
#[derive(Clone, Debug)]
pub(crate) struct Search {
    distance: Vec<u64>,
    previous: Vec<u32>,
    touched: Vec<u32>,
    // The remaining distance is fixed for a given node and goal. Packing
    // it beside the node keeps heap entries at 16 bytes on all hosts.
    open: BinaryHeap<Reverse<(u64, u32, u32)>>,
    start: u32,
    goal: u32,
    wet: bool,
    wide: bool,
}

impl Search {
    pub fn new(graph: &Graph) -> Self {
        let n = graph.nodes.len();
        Self {
            distance: vec![u64::MAX; n],
            previous: vec![NONE; n],
            touched: Vec::new(),
            open: BinaryHeap::new(),
            start: NONE,
            goal: NONE,
            wet: false,
            wide: false,
        }
    }

    pub fn begin(&mut self, city: &City, origin: u32, destination: u32, wet: bool, wide: bool) {
        for i in self.touched.drain(..) {
            self.distance[i as usize] = u64::MAX;
        }
        self.open.clear();
        self.start = access(city, origin);
        self.goal = access(city, destination);
        self.wet = wet;
        self.wide = wide;
        self.touched.push(self.start);
        self.distance[self.start as usize] = 0;
        self.open.push(Reverse((0, self.start, 0)));
    }

    /// None means more work is needed. An empty route is unreachable.
    pub fn advance(
        &mut self,
        city: &City,
        network: &Network,
        demand: &[u16],
        queues: &[u8],
        budget: &mut u32,
    ) -> Option<Vec<u32>> {
        let target = point(city, self.goal);
        while *budget != 0 {
            *budget -= 1;
            let Some(Reverse((score, node, estimate))) = self.open.pop() else {
                return Some(Vec::new());
            };
            let cost = score - u64::from(estimate);
            if self.distance[node as usize] != cost {
                continue;
            }
            if node == self.goal {
                let mut path = vec![node];
                let mut via = node;
                while via != self.start {
                    via = self.previous[via as usize];
                    path.push(via);
                }
                path.reverse();
                return Some(path);
            }
            for edge in network.outgoing(node) {
                // Favour the open walk with a pram or lead. A narrow
                // doorstep can still be the only way out of a house.
                let narrow = self.wide && city.walk.nodes[edge.to as usize].width < 1050;
                let next = cost
                    + edge.cost as u64 * if narrow { 3 } else { 1 }
                    + u64::from(edge.queue_cost) * u64::from(demand[edge.to as usize].min(300))
                    + u64::from(queues[edge.to as usize].min(16)) * 8000
                    + if self.wet {
                        edge.exposure as u64 * 48 / 100
                    } else {
                        0
                    };
                let i = edge.to as usize;
                if next >= self.distance[i] {
                    continue;
                }
                if self.distance[i] == u64::MAX {
                    self.touched.push(edge.to);
                }
                self.previous[i] = node;
                self.distance[i] = next;
                let estimate = point(city, edge.to).distance(target);
                self.open
                    .push(Reverse((next + u64::from(estimate), edge.to, estimate)));
            }
        }
        None
    }
}
