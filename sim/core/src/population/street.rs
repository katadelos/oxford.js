//! A walker and a driver use the same moving footprint. Forecasts select
//! a side or a gap. The committed step still has to clear every wheel,
//! shaft and horse and every other pedestrian's reserved stride.
use super::*;
use crate::{UNIT, Vehicle};

#[derive(Debug, Clone, Copy)]
pub(crate) struct Body {
    pub model: u32,
    pub discs: usize,
    pub dx: i32,
    pub dz: i32,
    pub y: i32,
    pub speed: i32,
    pub centre: i32,
    pub half: i32,
    pub width: i32,
    nose: i32,
    pub asking: bool,
    pub backing: bool,
}

impl Body {
    pub fn new(model: &Vehicle, p: Pose, asking: bool) -> Self {
        let mut lo = i32::MAX;
        let mut hi = i32::MIN;
        let mut width = 0;
        let discs = model.footprint(p);
        for &[at, r] in discs {
            lo = lo.min(at - r);
            hi = hi.max(at + r);
            width = width.max(r);
        }
        Self {
            model: model.id,
            discs: discs.len(),
            dx: p.dx,
            dz: p.dz,
            y: p.y,
            speed: p.speed,
            centre: (hi + lo) / 2,
            half: (hi - lo + 1) / 2,
            width,
            nose: discs.last().unwrap()[1],
            asking,
            backing: false,
        }
    }
    pub fn local(&self, x: i32, z: i32) -> (i32, i32) {
        let (u, v) = (self.dx as i64, self.dz as i64);
        (
            ((x as i64 * u + z as i64 * v) / UNIT as i64) as i32,
            ((z as i64 * u - x as i64 * v) / UNIT as i64) as i32,
        )
    }
    pub fn world(&self, along: i32, side: i32) -> (i32, i32) {
        let (u, v) = (self.dx as i64, self.dz as i64);
        (
            ((along as i64 * u - side as i64 * v) / UNIT as i64) as i32,
            ((along as i64 * v + side as i64 * u) / UNIT as i64) as i32,
        )
    }
    /// A moving vehicle needs time to pass. A stopped team asks for a
    /// short gap only after yielding to the people already in its path.
    pub fn approach(&self) -> i32 {
        if self.asking {
            2400
        } else {
            (self.speed.abs() * 5 / 4).min(9500)
        }
    }
}

impl Population {
    /// Free stopping distance at the next driver decision. Sample both
    /// ends of any step the pedestrian has already committed to.
    pub(crate) fn pedestrian_room(&self, city: &City, tick: u64, p: Pose, b: Body) -> i32 {
        let reach = (p.speed.max(0) * 5 / 4).clamp(1400, 8600);
        let (u, v) = b.world(b.centre + b.half + reach / 2, 0);
        let (x, z) = (p.x + u, p.z + v);
        let mut room = i32::MAX;
        for id in self
            .index(city)
            .walkers
            .nearby(x, z, reach / 2 + REACH + b.width + 850)
        {
            let j = &self.state.journeys[self.state.people[id as usize - 1].slot as usize];
            let a = j.motion.at(tick);
            if (a.y - p.y).abs() > 1650 || !a.within(x, z, reach / 2 + b.width + 850) {
                continue;
            }
            let c = j.motion.at(tick + 6);
            let (front, side) = b.local(a.x - p.x, a.z - p.z);
            let (last, other) = b.local(c.x - p.x, c.z - p.z);
            let gap = front.min(last) - b.centre - b.half;
            if gap < -500 || gap > reach || side.abs().min(other.abs()) >= b.nose + 360 {
                continue;
            }
            room = room.min((gap - 490).max(0));
        }
        room
    }
}

impl Population {
    /// The leading end swings out as the rear axle turns. Check its actual
    /// next pose against committed strides, including a walker beside it.
    pub(crate) fn enters_stride(
        &self,
        city: &City,
        tick: u64,
        model: &Vehicle,
        before: Pose,
        after: Pose,
    ) -> bool {
        let body = Body::new(model, after, false);
        let (u, v) = body.world(body.centre, 0);
        let (x, z) = (after.x + u, after.z + v);
        let reach = body.half + 315;
        for id in self.index(city).walkers.nearby(x, z, reach + REACH) {
            let j = &self.state.journeys[self.state.people[id as usize - 1].slot as usize];
            let a = j.motion.at(tick);
            if (a.y - after.y).abs() > 1650 || !a.within(x, z, reach) {
                continue;
            }
            let b = j.motion.at(tick + 1);
            let (s, t) = body.local(b.x - after.x, b.z - after.z);
            if t.abs() > body.width + 315 {
                continue;
            }
            // Pedestrians keep the wider wheels' path open when choosing a
            // stride. A person already beside the shafts can be hemmed in by
            // a wall. Let the narrower horse pass as far as each disc allows.
            for &[along, r] in model.footprint(after) {
                let ds = s - along;
                if ds.abs() > r + 285 {
                    continue;
                }
                let gap = ds * ds + t * t;
                if gap >= (r + 285) * (r + 285) {
                    continue;
                }
                let (dx, dz) = (
                    a.x - before.x - (before.dx as i64 * along as i64 / UNIT as i64) as i32,
                    a.z - before.z - (before.dz as i64 * along as i64 / UNIT as i64) as i32,
                );
                if (gap as i64) < i64::from(dx).pow(2) + i64::from(dz).pow(2) {
                    return true;
                }
            }
        }
        false
    }
}
