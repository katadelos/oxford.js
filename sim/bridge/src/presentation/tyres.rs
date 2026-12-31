//! Rear brake rods and narrow pneumatic tyres (bullnoseWheels.js).
//! Grip and the lifetime of rubber on the road are artistic estimates.
use super::*;
use std::collections::VecDeque;

pub(crate) const HARD: f32 = 3.6;

pub(super) fn braking(row: &mut OxfordMotion, last: OxfordMotion, dt: f32) {
    row.slip = last.slip;
    row.acceleration = last.acceleration;
    if dt <= 0. {
        return;
    }
    // Routed traffic chooses a speed every six ticks. Integrate its steps
    // over a little more than that interval, also covering manual pedals.
    let speed = row.pose.speed.abs() as f32 * 0.001;
    let dv = speed - last.pose.speed.abs() as f32 * 0.001;
    let change = (dv / dt).clamp(-1.2 / dt, 0.5 / dt);
    row.acceleration += (change - last.acceleration) * (1. - (-dt / 0.135).exp());
    let lock = smooth(HARD, 5.5, -row.acceleration) * smooth(1.8, 3.5, speed);
    let travel = row.pose.travel.wrapping_sub(last.pose.travel) as f32 * 0.001;
    row.slip += lock * travel;
}

#[derive(Clone, Copy)]
struct Axle {
    rear: f32,
    half_track: f32,
}

impl Axle {
    fn at(self, p: Pose) -> [f32; 3] {
        [
            p.x as f32 * 0.001 + self.rear * (p.dx as f32 * 1e-6),
            p.z as f32 * 0.001 + self.rear * (p.dz as f32 * 1e-6),
            p.y as f32 * 0.001,
        ]
    }
}

struct Strip {
    id: u32,
    a: [f32; 3],
    b: [f32; 3],
    half_track: f32,
    tick: f64,
    pressure: f32,
}

// Shared receiver field in world metres. The road shaders darken the
// surface under each tyre, so no floating polygons or depth bias.
#[repr(C)]
#[derive(Default)]
pub struct Field {
    bounds: [f32; 4],
    strips: [[f32; 8]; 24],
}

#[derive(Default)]
pub(crate) struct Tyres {
    axles: HashMap<u32, Axle>,
    strips: VecDeque<Strip>,
    field: Field,
}

impl Tyres {
    pub(super) fn clear(&mut self) {
        self.strips.clear();
    }
    pub(super) fn axle(&mut self, model: u32, rear: f32, track: f32) {
        self.axles.insert(
            model,
            Axle {
                rear,
                half_track: track * 0.5,
            },
        );
    }
    pub(crate) fn motor(&self, p: Pose) -> bool {
        // A garage model can also be a horse-drawn cab or dray.
        self.axles.contains_key(&bits::model(p.flags))
    }
    pub(super) fn mark(&mut self, last: OxfordMotion, row: OxfordMotion, tick: f64) {
        let p = row.pose;
        let axle = self.axles[&bits::model(p.flags)];
        let a = axle.at(last.pose);
        let b = axle.at(p);
        let travel = p.travel.wrapping_sub(last.pose.travel).abs() as f32 * 0.001;
        let slip = (row.slip - last.slip).abs();
        if travel < 0.001 || slip < 0.025 * travel || travel > 2.5 {
            return;
        }
        let pressure = (slip / travel).min(1.);
        // Coalesce adjacent samples on a straight, breaking the strip
        // when the old and new chords miss one another by over 8 mm.
        if let Some(old) = self.strips.iter_mut().rev().find(|s| s.id == p.id)
            && old.b == a
            && tick - old.tick < 0.25 * HZ as f64
        {
            let dx = b[0] - old.a[0];
            let dz = b[1] - old.a[1];
            let len = dx.hypot(dz);
            let cross = dx * (a[1] - old.a[1]) - dz * (a[0] - old.a[0]);
            if len < 1.65 && cross.abs() < len * 0.008 {
                old.b = b;
                old.tick = tick;
                old.pressure = old.pressure.max(pressure);
                return;
            }
        }
        if self.strips.len() == 192 {
            self.strips.pop_front();
        }
        self.strips.push_back(Strip {
            id: p.id,
            a,
            b,
            tick,
            half_track: axle.half_track,
            pressure,
        });
    }

    pub(super) fn field(
        &mut self,
        now: f64,
        eye: [f32; 2],
        origin: [f32; 2],
        c: f32,
        s: f32,
    ) -> &Field {
        let field = &mut self.field;
        let mut n = 0;
        let mut bounds = [f32::MAX, f32::MAX, f32::MIN, f32::MIN];
        self.strips.retain(|r| now - r.tick < 45. * HZ as f64);
        for strip in self.strips.iter().rev() {
            let [e, south, y] = strip.a;
            let de = strip.b[0] - e;
            let ds = strip.b[1] - south;
            let len = de.hypot(ds);
            if len < 0.015 {
                continue;
            }
            let dx = c * de - s * ds;
            let dz = s * de + c * ds;
            let x = origin[0] + c * e - s * south + 0.5 * dx;
            let z = origin[1] + s * e + c * south + 0.5 * dz;
            let d = (eye[0] - x).hypot(eye[1] - z);
            if d > 42. {
                continue;
            }
            let age = ((now - strip.tick) / HZ as f64) as f32;
            let ink = 0.54
                * strip.pressure.sqrt()
                * (1. - smooth(9., 45., age))
                * (1. - smooth(22., 42., d));
            if ink < 0.01 {
                continue;
            }
            field.strips[n] = [
                x,
                0.5 * (y + strip.b[2]),
                z,
                ink,
                dx / len,
                dz / len,
                len * 0.5,
                strip.half_track,
            ];
            let reach = len * 0.5 + strip.half_track + 0.1;
            bounds[0] = bounds[0].min(x - reach);
            bounds[1] = bounds[1].min(z - reach);
            bounds[2] = bounds[2].max(x + reach);
            bounds[3] = bounds[3].max(z + reach);
            n += 1;
            if n == field.strips.len() {
                break;
            }
        }
        field.bounds = bounds;
        if n < field.strips.len() {
            field.strips[n][3] = 0.;
        }
        field
    }
}
