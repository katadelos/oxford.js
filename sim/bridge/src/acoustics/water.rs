//! Draw the listener's nearest stretch of each sound from the surveyed
//! ribbons. A finely sampled bend has the same level as a straight reach.
use super::{Point, Street, position, smooth};
use oxford_sim::{
    Pose, UNIT,
    protocol::{bits, lock_action},
};
use std::{collections::HashMap, ffi::CStr};

const RUSH: &CStr = c"lockRush";

#[derive(Clone, Copy)]
struct Reach {
    start: Point,
    delta: Point,
    width: f32,
    change: f32,
    kind: u8,
}

#[derive(Default)]
pub struct Waterways {
    cells: HashMap<(i32, i32), Vec<Reach>>,
}

fn cell(x: f32) -> i32 {
    (x / 64.).floor() as i32
}

impl Waterways {
    pub fn add(&mut self, [kind, a, b, y, r, u, v, h, end]: [f32; 9]) -> bool {
        if !matches!(kind, 0. | 1. | 2. | 3.)
            || ![a, b, y, u, v, h].iter().all(|n| n.abs() < 100_000.)
            || ![r, end].iter().all(|w| (0. ..=100.).contains(w))
            || (u - a).abs().max((v - b).abs()) > 1024.
        {
            return false;
        }
        let segment = Reach {
            start: [a, b, y],
            delta: [u - a, v - b, h - y],
            width: r,
            change: end - r,
            kind: kind as u8,
        };
        let pad = r.max(end)
            + match segment.kind {
                3 => 72.,
                2 => 33.,
                _ => 18.,
            };
        for x in cell(a.min(u) - pad)..=cell(a.max(u) + pad) {
            for z in cell(b.min(v) - pad)..=cell(b.max(v) + pad) {
                self.cells.entry((x, z)).or_default().push(segment);
            }
        }
        true
    }
}

#[derive(Default, Copy, Clone)]
struct Source {
    point: Point,
    level: f32,
    radius: f32,
    pitch: f32,
    strength: f32,
}

impl Street {
    pub(super) fn water(&mut self) {
        let [a, b, y] = self.eye;
        let Some(lines) = self.waterways.cells.get(&(cell(a), cell(b))) else {
            return;
        };
        let mut sources = [Source::default(); 3];
        for line in lines {
            let [x, z, base] = line.start;
            let [u, v, rise] = line.delta;
            let t = (((a - x) * u + (b - z) * v) / (u * u + v * v).max(0.0001)).clamp(0., 1.);
            let w = line.width + t * line.change;
            let dx = x + u * t - a;
            let dz = z + v * t - b;
            let h = base + t * rise;
            // Locate the sound a little off the bank. Across a wide
            // channel the far bank mustn't draw the sound inland.
            let distance = dx.hypot(dz);
            let scale = 1. - (w - 1.2).max(0.) / distance.max(w).max(0.01);
            let point = [a + scale * dx, b + scale * dz, h];
            let d = (scale * distance).hypot(h - y);
            // Narrow brooks have a lighter, quicker ripple. At an arch
            // the slap off hard masonry takes over from the quiet current.
            let (layer, level, radius, limit, pitch) = match line.kind {
                0 => (0, 0.096, 5.7, 18., 1.09 - 0.22 * smooth(1., 14., w)),
                1 => (1, 0.046, 4.8, 18., 0.79),
                2 => (1, 0.155, 9.8, 33., 0.98),
                _ => (2, 0.175, 16., 72., 1.01 - 0.12 * smooth(1., 12., w)),
            };
            let level = level * (1. - smooth(0.62 * limit, limit, d));
            let strength = level / (1. + (d / radius).powi(2));
            if strength > sources[layer].strength {
                sources[layer] = Source {
                    point,
                    level,
                    radius,
                    pitch,
                    strength,
                };
            }
        }
        let mask = (sources[1].strength * 4. + sources[2].strength * 4.).min(0.84);
        sources[0].level *= 1. - mask;
        for (name, s) in [c"streamFlow", c"bridgeLap", RUSH].into_iter().zip(sources) {
            if s.strength >= 0.003 {
                self.rolling(name, s.point, s.level, s.radius, s.pitch);
            }
        }
    }

    pub(super) fn lock(&mut self, p: Pose) {
        // Oxford Canal Conservation Area Appraisal §6.21 and
        // canalLocks.js. Ground paddles at the head, gate paddles at
        // the tail. Chamber::water leaves 8% at either end for the racks.
        let [a, b, y] = position(p);
        let phase = p.travel as f32 / UNIT as f32;
        let moving = matches!(p.action, lock_action::FILL | lock_action::EMPTY);
        let flow = if moving {
            smooth(0.08, 0.16, phase) * ((0.92 - phase) / 0.84).clamp(0., 1.)
        } else {
            0.
        };
        // At rest just the leakage through the closed gate. The
        // pressure is on the lower leaf in a full chamber and vice versa.
        let head = if moving {
            p.action == lock_action::FILL
        } else {
            bits::full(p.flags) == 0
        };
        let run = (if head { -11.62 } else { 12.9 }) / UNIT as f32;
        let spout = [a + run * p.dx as f32, b + run * p.dz as f32, y];
        self.rolling(
            RUSH,
            spout,
            0.056 + 0.235 * flow,
            12. + 7. * flow,
            0.87 + 0.18 * flow,
        );
    }
}
