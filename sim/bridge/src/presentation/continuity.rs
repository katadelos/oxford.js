//! Continuity between published poses, including pivots and wheel travel.
use super::{
    CARRIAGE, DRAY, MOTOR, OxfordMotion, PHOTOGRAPHER, PI, RESIDENT, TOWNSPERSON, TRAIN, UNIT, arc,
    bits, directed, point, smooth,
};

impl OxfordMotion {
    pub(super) fn follows(&self, last: &Self, dt: f32) -> bool {
        let (a, b) = (last.pose, self.pose);
        if a.kind != b.kind
            || b.kind != MOTOR && a.parent != b.parent
            || matches!(b.kind, CARRIAGE | MOTOR) && bits::model(a.flags) != bits::model(b.flags)
            || b.kind == TRAIN
                && (b.travel < a.travel
                    || bits::train_reverse(a.flags) != bits::train_reverse(b.flags))
            || b.kind == PHOTOGRAPHER && a.flags != b.flags
        {
            return false;
        }
        let dx = b.x.abs_diff(a.x) as f32;
        let dz = b.z.abs_diff(a.z) as f32;
        let dy = b.y.abs_diff(a.y) as f32;
        // Exclude relocations even if the host published them in the
        // same generation. Long train and aircraft steps have more room.
        if matches!(b.kind, RESIDENT | TOWNSPERSON) {
            return dy < 500. && dx * dx + dz * dz < (3500. * dt + 35.).powi(2);
        }
        let bound = 1200. + dt * 60_000.;
        dy < bound
            && dx * dx + dz * dz < bound * bound
            && b.travel.wrapping_sub(a.travel).unsigned_abs() as f32 <= bound
    }

    pub(super) fn connect(&mut self, last: Self, dt: f32) {
        self.continuous = 1;
        let p = self.pose;
        let old = last.pose;
        if matches!(p.kind, RESIDENT | TOWNSPERSON) && directed(p) && directed(old) {
            if dt == 0. {
                *self = last;
                return;
            }
            let x = (p.x - old.x) as f32 * 0.001;
            let z = (p.z - old.z) as f32 * 0.001;
            let distance = (x * x + z * z).sqrt();
            let speed = distance / dt;
            if speed > 0.12 {
                let u = p.dx as f32 / UNIT as f32;
                let v = p.dz as f32 / UNIT as f32;
                let steer = (x * v - z * u).atan2((x * u + z * v).max(0.08 * dt));
                self.heading += steer * smooth(0.12, 0.58, speed);
            }
            let yaw = (arc(self.heading - last.heading) * (1. - (-10. * dt).exp()))
                .clamp(-3.5 * dt, 3.5 * dt);
            self.heading = arc(last.heading + yaw);
            point(&mut self.pose, self.heading);
            // Plant both feet before changing between a step and a pivot.
            let turn = yaw.abs();
            let turning = last.stride == 0.;
            let pivot = if turning {
                turn > dt * 0.65 && distance < turn * 0.43
            } else {
                turn > dt * 1.05 && distance < turn * 0.29
            };
            let settle = turning != pivot && last.weight > 0.11;
            let pivot = if settle { turning } else { pivot };
            let step = if pivot {
                self.stride = 0.;
                turn / PI
            } else {
                distance / self.stride
            };
            self.phase = (last.phase + step).fract();
            let target = if settle {
                0.
            } else if pivot {
                1.
            } else {
                smooth(0.035, 0.41, speed)
            };
            self.weight = target + (last.weight - target) * (-16. * dt).exp();
            if (self.weight - target).abs() < 0.01 {
                self.weight = target;
            }
        } else if matches!(p.kind, CARRIAGE | MOTOR | DRAY) {
            // Integrate at published axles, never per display refresh.
            // The outside tyre travels farther and the steered axle
            // traces a longer arc than the rear wheels.
            self.turn = last.turn + arc(last.heading - self.heading);
            let steer = (self.steer + last.steer) * 0.5;
            let metres = p.travel.wrapping_sub(old.travel) as f32 * 0.001;
            self.front = last.front + metres * (1. / steer.cos().max(0.1) - 1.);
        }
    }
}
