//! Aerial visibility for boxes in a single street packet. A blocker must
//! be present whenever its target is selected, and strictly above it.
use crate::node::Column;
const INSET: f64 = 0.015;

type Vector = [f64; 3];
fn dot(a: Vector, b: Vector) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}
fn cross(a: Vector, b: Vector) -> Vector {
    [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    ]
}

struct Solid {
    centre: Vector,
    axes: [Vector; 3],
    normal: [Vector; 3],
    half: Vector,
    x: f64,
    z: f64,
    top: f64,
}

impl Solid {
    fn new(frame: &[f64], m: &[u32]) -> Self {
        let col = |i| {
            let at = i * (m.len() / 4);
            let [x, y, z] = crate::xyz([m[at], m[at + 1], m[at + 2]]);
            std::array::from_fn(|k| {
                frame[k] * x
                    + frame[4 + k] * y
                    + frame[8 + k] * z
                    + if i == 3 { frame[12 + k] } else { 0. }
            })
        };
        let axes = [col(0), col(1), col(2)];
        let centre = col(3);
        let [a, b, c] = axes;
        let radius = |i: usize| 0.5 * (a[i].abs() + b[i].abs() + c[i].abs());
        // Rows of the inverse affine basis are the three face normals.
        let mut normal = [cross(b, c), cross(c, a), cross(a, b)];
        let det = dot(a, normal[0]);
        let mut half = [0.; 3];
        if det > 0. {
            for (i, n) in normal.iter_mut().enumerate() {
                let len = dot(*n, *n).sqrt();
                half[i] = 0.5 * det / len - INSET;
                *n = n.map(|v| v / len);
            }
        }
        Self {
            centre,
            axes,
            normal,
            half,
            x: radius(0),
            z: radius(2),
            top: centre[1] + radius(1),
        }
    }

    // Dilate the target horizontally by k*d as it moves up by d. For
    // each direction the covered region is convex, so it suffices for
    // every corner to reach the blocker, each at its own height.
    fn cone(&self, target: &Self) -> f64 {
        let delta = std::array::from_fn(|j| target.centre[j] - self.centre[j]);
        let mut basis = [[0.; 4]; 3];
        let mut axes = [(0., 0.); 6];
        for (i, &n) in self.normal.iter().enumerate() {
            let [x, y, z] = target.axes.map(|v| 0.5 * dot(n, v));
            basis[i] = [dot(n, delta), x, y, z];
            let radius = (n[0] * n[0] + n[2] * n[2]).sqrt();
            axes[2 * i] = (n[1], radius);
            axes[2 * i + 1] = (-n[1], radius);
        }
        let mut width = f64::INFINITY;
        for j in 0..8 {
            let sign = |bit| if j & bit != 0 { 1. } else { -1. };
            let mut limits = [0.; 6];
            for (i, &[centre, x, y, z]) in basis.iter().enumerate() {
                let p = centre + sign(1) * x + sign(2) * y + sign(4) * z;
                let h = self.half[i];
                if p.abs() >= h && p * self.normal[i][1] >= 0. {
                    return 0.;
                }
                limits[2 * i] = h - p;
                limits[2 * i + 1] = h + p;
            }
            // Each face supplies one linear constraint on 1/d. Intersect
            // lower and upper bounds to get the broadest safe cone.
            for (i, &hi) in limits.iter().enumerate() {
                if hi > 0. {
                    continue;
                }
                let (b, c) = axes[i];
                if c > 0. {
                    width = width.min(-b / c)
                }
                for (k, &lo) in limits.iter().enumerate() {
                    if lo <= 0. {
                        continue;
                    }
                    let (d, e) = axes[k];
                    let num = hi * d - lo * b;
                    if num <= 0. {
                        return 0.;
                    }
                    let den = lo * c - hi * e;
                    if den > 0. {
                        width = width.min(num / den)
                    }
                }
            }
            if width <= 0.125 {
                return 0.;
            }
        }
        width
    }
}

pub fn aerial(args: &[Column; 3]) -> Result<Option<Vec<u32>>, &'static str> {
    let frame = args[0].doubles()?;
    let poses = args[1].floats()?;
    let (clusters, tail) = args[2].doubles()?.as_chunks::<7>();
    if frame.len() != 17 || !matches!(frame[16] as usize, 12 | 16) || !tail.is_empty() {
        return Err("Invalid aerial layout");
    }
    let step = frame[16] as usize;
    let mut out = Vec::new();
    let mut boxes = Vec::new();
    let mut blockers = Vec::new();
    let mut first = 0;
    for (i, cluster) in clusters.iter().enumerate() {
        let range = cluster[6];
        if range <= 380. {
            break;
        }
        if cluster[4] != first as f64 {
            return Err("Non-contiguous aerial cluster");
        }
        // Include the complete equal-range prefix. Sort the candidates by
        // height to skip whole floors rather than scanning every pair.
        if first == boxes.len() {
            for group in clusters[i..].iter().take_while(|row| row[6] == range) {
                let start = boxes.len();
                let count = group[5] as usize;
                if count > poses.len() / step - start {
                    return Err("Invalid aerial count");
                }
                for m in poses[start * step..(start + count) * step].chunks_exact(step) {
                    let b = Solid::new(frame, m);
                    if b.half.iter().all(|&v| v > 0.) {
                        blockers.push(boxes.len())
                    }
                    boxes.push(b);
                }
            }
            blockers.sort_unstable_by(|&a, &b| boxes[a].top.total_cmp(&boxes[b].top));
        }
        let end = first + cluster[5] as usize;
        let members = &boxes[first..end];
        first = end;
        let mut mask = [0u32; 3];
        if members.len() > mask.len() * 32 {
            continue;
        }
        let ceiling = cluster[1] + cluster[3];
        let eligible = &blockers[..blockers.partition_point(|&k| boxes[k].top <= ceiling)];
        let mut threshold = 65535;
        for (j, target) in members.iter().enumerate() {
            let start = eligible.partition_point(|&k| boxes[k].top < target.top + INSET);
            let mut width = 0f64;
            for &k in &eligible[start..] {
                let b = &boxes[k];
                if b.x < target.x + (b.centre[0] - target.centre[0]).abs()
                    || b.z < target.z + (b.centre[2] - target.centre[2]).abs()
                {
                    continue;
                }
                width = width.max(b.cone(target));
            }
            if width <= 0.125 {
                continue;
            }
            // Round the fixed-point cut towards steeper eyes.
            let slope = (256. / width).ceil() as u32;
            if slope < threshold {
                threshold = slope;
                mask.fill(0)
            }
            if slope == threshold {
                mask[j / 32] |= 1 << (j % 32)
            }
        }
        if threshold != 65535 {
            out.extend([i as u32, threshold]);
            out.extend(mask)
        }
    }
    Ok((!out.is_empty()).then_some(out))
}
