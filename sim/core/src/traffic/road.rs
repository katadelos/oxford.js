use crate::protocol::kind;
use crate::{City, Graph, Pose, Route, UNIT, direction, distance};
use serde::{Deserialize, Serialize};

pub type Point = [i32; 3];

pub fn nearest(g: &Graph, x: i32, z: i32) -> Option<usize> {
    g.nodes
        .iter()
        .enumerate()
        .min_by_key(|(_, p)| ((p.x - x) as i64).pow(2) + ((p.z - z) as i64).pow(2))
        .map(|p| p.0)
}

#[derive(Default, Clone, Serialize, Deserialize)]
pub struct Path {
    pub points: Vec<Point>,
    pub lengths: Vec<i32>,
}
impl Path {
    pub fn add(&mut self, p: Point) {
        let len = if let Some(a) = self.points.last() {
            let d = distance(a[0] - p[0], a[1] - p[1]);
            if d == 0 {
                return;
            }
            self.lengths.last().unwrap() + d
        } else {
            0
        };
        self.points.push(p);
        self.lengths.push(len);
    }
    pub fn valid(&self) -> bool {
        self.points.len() == self.lengths.len()
            && self.lengths.first() == Some(&0)
            && self.lengths.windows(2).all(|p| p[1] > p[0])
            && self
                .points
                .iter()
                .flatten()
                .all(|n| n.unsigned_abs() <= 100_000_000)
    }
}
#[derive(Clone, Serialize, Deserialize)]
pub enum Track {
    Duty(u32),
    Freight {
        route: u32,
        slot: u32,
        clock: u64,
        mate: u32,
    },
    Trip(Path),
    Standing,
    Wharf {
        route: u32,
        stop: usize,
        elapsed: u64,
    },
}
impl Track {
    pub fn line<'a>(&'a self, c: &'a City) -> (&'a [Point], &'a [i32]) {
        match self {
            Self::Duty(i) | Self::Wharf { route: i, .. } => {
                let Route {
                    points, lengths, ..
                } = &c.routes[*i as usize];
                (points, lengths)
            }
            Self::Trip(p) => (&p.points, &p.lengths),
            Self::Standing | Self::Freight { .. } => (&[], &[]),
        }
    }
}
// Average the path over one vehicle length. Its derivative is the chord
// between the two ends of that interval. Sampling the chord for yaw but
// the original polyline for the axle makes the wheels skid on every bend.
pub fn place(p: &mut Pose, points: &[Point], lengths: &[i32], s: i32) {
    if points.len() < 2 {
        return;
    }
    let last = points.len() - 1;
    let end = lengths[last];
    let closed = points[0] == points[last];
    let radius = if closed {
        2700.min(end / 3)
    } else {
        2700.min(s).min(end - s)
    };
    let segment = |at| lengths.partition_point(|&d| d <= at).clamp(1, last);
    let point = |j: usize, at: i32| {
        let [a, b] = [points[j - 1], points[j]];
        let t = (at - lengths[j - 1]) as i64;
        let span = (lengths[j] - lengths[j - 1]) as i64;
        let mix = |k: usize| a[k] + ((b[k] - a[k]) as i64 * t / span) as i32;
        [mix(0), mix(1), mix(2)]
    };
    let i = segment(s);
    let [x, z, y] = point(i, s);
    p.x = x;
    p.z = z;
    p.y = y;
    let tangent = || {
        direction(
            points[i][0] - points[i - 1][0],
            points[i][1] - points[i - 1][1],
        )
    };
    if radius < 100 || lengths[i - 1] <= s - radius && lengths[i] >= s + radius {
        (p.dx, p.dz) = tangent();
        return;
    }
    let mut at = if s < radius {
        end + s - radius
    } else {
        s - radius
    };
    let mut j = segment(at);
    let first = point(j, at);
    let mut from = first;
    let mut left = 2 * radius;
    let (mut east, mut south) = (0i64, 0i64);
    while left > 0 {
        let d = left.min(lengths[j] - at);
        let to = point(j, at + d);
        east += (from[0] + to[0] - 2 * x) as i64 * d as i64;
        south += (from[1] + to[1] - 2 * z) as i64 * d as i64;
        from = to;
        left -= d;
        if j == last {
            j = 1;
            at = 0
        } else {
            at = lengths[j];
            j += 1
        }
    }
    let (u, v) = (from[0] - first[0], from[1] - first[1]);
    if u.abs().max(v.abs()) < 100 {
        (p.dx, p.dz) = tangent();
        return;
    }
    p.x += (east / (4 * radius) as i64) as i32;
    p.z += (south / (4 * radius) as i64) as i32;
    (p.dx, p.dz) = direction(u, v);
}

// Some surveyed turns double back at a single node. Bound angular speed
// there and when a standing driver first takes a new route. Integer cross
// products choose the short arc on both sides of north, including on Wasm.
pub fn steer(p: &mut Pose, dx: i32, dz: i32, step: i32) {
    if dx == 0 && dz == 0 {
        return;
    }
    let cross = dx as i64 * p.dz as i64 - dz as i64 * p.dx as i64;
    let dot = dx as i64 * p.dx as i64 + dz as i64 * p.dz as i64;
    let limit = if p.kind == kind::MOTOR {
        21_000
    } else {
        16_000
    };
    // Bound the curvature as well as the turn rate. A stalled axle
    // cannot pivot the whole carriage when the driver changes course.
    let limit = limit.min(i64::from(step.abs()) * 400);
    if dot > 0 && cross.abs() <= limit * UNIT as i64 {
        return;
    }
    let turn = if cross < 0 { -limit } else { limit };
    (p.dx, p.dz) = direction(
        dx - (turn * dz as i64 / UNIT as i64) as i32,
        dz + (turn * dx as i64 / UNIT as i64) as i32,
    );
}
