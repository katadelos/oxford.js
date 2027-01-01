//! A walker and a driver use the same moving footprint. Forecasts select
//! a side or a gap. The committed step still has to clear every wheel,
//! shaft and horse and every other pedestrian's reserved stride.
use super::*;
use crate::{UNIT, Vehicle, protocol::entity};

fn rotate((dx, dz): (i32, i32), x: i32, z: i32) -> (i32, i32) {
    let (u, v) = (dx as i64, dz as i64);
    (
        ((x as i64 * u - z as i64 * v) / UNIT as i64) as i32,
        ((x as i64 * v + z as i64 * u) / UNIT as i64) as i32,
    )
}

/// One corridor per moving party, even for the six separate obstacles
/// of a tram. Keep the precise discs for actual clearance tests.
#[derive(Clone, Copy)]
pub(super) struct Approach {
    pub x: i32,
    pub z: i32,
    pub axis: (i32, i32),
    pub speed: i32,
    pub half: i32,
    pub width: i32,
    pub left: i32,
    pub right: i32,
    pub asking: bool,
    pub backing: bool,
}

impl Approach {
    pub fn of(o: &Obstacle, passing: &[Pose]) -> Option<Self> {
        if let Some(b) = o.body {
            return Some(Self {
                x: o.x,
                z: o.z,
                axis: (b.dx, b.dz),
                speed: b.speed,
                half: b.half,
                width: b.width,
                left: b.left,
                right: b.right,
                asking: b.asking,
                backing: b.backing,
            });
        }
        if !(entity::TRAM..entity::TOWNSPERSON).contains(&o.id) {
            return None;
        }
        let p = passing[passing.binary_search_by_key(&o.id, |p| p.id).ok()?];
        let (centre, half, width) = if p.kind == kind::TRAM {
            // The car extends to -3.13 m, the pair to +5.83 m.
            (1350, 4480, 1030)
        } else {
            (0, 840, 430)
        };
        let axis = (p.dx, p.dz);
        let (x, z) = rotate(axis, centre, 0);
        Some(Self {
            x: p.x + x,
            z: p.z + z,
            axis,
            speed: p.speed,
            half,
            width,
            left: width,
            right: width,
            asking: false,
            backing: false,
        })
    }

    pub fn local(self, p: Point) -> (i32, i32) {
        rotate((self.axis.0, -self.axis.1), p.x - self.x, p.z - self.z)
    }
    pub fn world(self, along: i32, side: i32) -> (i32, i32) {
        rotate(self.axis, along, side)
    }

    // A diagonal crossing spends longer between the wheels. Do not
    // assume the full walking pace is available across the street.
    pub fn priority(self, pace: u32, delay: u32, across: u32, length: u32) -> i32 {
        let fraction = (u64::from(across) * 1000 / u64::from(length)).clamp(620, 1000);
        let crossing = (self.left + self.right + 900) as u64;
        let speed = u64::from(self.speed.unsigned_abs());
        let travel = crossing * 1000 / fraction * speed / u64::from(pace);
        let reaction = speed * u64::from(delay) / HZ;
        (travel + reaction).clamp(if self.asking { 2400 } else { 0 }, 9500) as i32
    }
}

#[derive(Debug, Clone, Copy)]
pub(crate) struct Body {
    pub model: u32,
    pub discs: usize,
    pub dx: i32,
    pub dz: i32,
    pub speed: i32,
    pub centre: i32,
    pub half: i32,
    pub width: i32,
    // Lateral extent of the wheels and the horse on the turned shafts.
    pub left: i32,
    pub right: i32,
    nose: i32,
    pub swing: crate::traffic::team::Swing,
    leading: (i32, i32),
    pub asking: bool,
    pub backing: bool,
}

impl Body {
    pub fn new(model: &Vehicle, p: Pose, asking: bool) -> Self {
        let mut lo = i32::MAX;
        let mut hi = i32::MIN;
        let mut width = 0;
        let (mut left, mut right) = (0, 0);
        let swing = model.swing(p);
        let discs = model.footprint(p);
        for &[at, r] in discs {
            lo = lo.min(at - r);
            hi = hi.max(at + r);
            width = width.max(r);
            let (_, side) = swing.local(at);
            left = left.max(r - side);
            right = right.max(r + side);
        }
        let leading = swing.local(discs.last().unwrap()[0]);
        Self {
            model: model.id,
            discs: discs.len(),
            dx: p.dx,
            dz: p.dz,
            speed: p.speed,
            centre: (hi + lo) / 2,
            half: (hi - lo + 1) / 2,
            width,
            left,
            right,
            nose: discs.last().unwrap()[1],
            swing,
            leading,
            asking,
            backing: false,
        }
    }
    pub fn local(&self, x: i32, z: i32) -> (i32, i32) {
        rotate((self.dx, -self.dz), x, z)
    }
    pub fn world(&self, along: i32, side: i32) -> (i32, i32) {
        rotate((self.dx, self.dz), along, side)
    }
}

impl Population {
    /// Free stopping distance at the next driver decision. Sample both
    /// ends of any step the pedestrian has already committed to.
    pub(crate) fn pedestrian_room(&self, city: &City, tick: u64, p: Pose, b: Body) -> i32 {
        let reach = (p.speed.max(0) * 5 / 4).clamp(1400, 8600);
        let front = b.leading.0 + b.nose;
        let (u, v) = b.world(front + reach / 2, b.leading.1);
        let (x, z) = (p.x + u, p.z + v);
        let mut room = i32::MAX;
        for part in self.footprints(city, tick, x, z, reach / 2 + b.width + 850) {
            let a = part.at(tick);
            if (a.y - p.y).abs() > 1650 || !a.within(x, z, reach / 2 + b.width + 850) {
                continue;
            }
            let c = part.at(tick + HORIZON);
            let (first, side) = b.local(a.x - p.x, a.z - p.z);
            let (last, other) = b.local(c.x - p.x, c.z - p.z);
            let gap = first.min(last) - front;
            // The turned pair and the trailing wheels can have different
            // clearances. Include a pedestrian just stepping into either.
            if gap < -500
                || gap > reach
                || side.min(other) >= b.right + 360
                || side.max(other) <= -b.left - 360
            {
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
        for part in self.footprints(city, tick, x, z, reach) {
            let a = part.at(tick);
            if (a.y - after.y).abs() > 1650 || !a.within(x, z, reach) {
                continue;
            }
            let b = part.at(tick + 1);
            let (s, t) = body.local(b.x - after.x, b.z - after.z);
            if t.abs() > body.width + body.leading.1.abs() + 315 {
                continue;
            }
            // Pedestrians keep the wider wheels' path open when choosing a
            // stride. A person already beside the shafts can be hemmed in by
            // a wall. Let the narrower horse pass as far as each disc allows.
            for &[along, r] in model.footprint(after) {
                let (station, side) = body.swing.local(along);
                let ds = s - station;
                if ds.abs() > r + 285 {
                    continue;
                }
                let gap = ds * ds + (t - side) * (t - side);
                if gap >= (r + 285) * (r + 285) {
                    continue;
                }
                let (x, z) = model.disc(before, along);
                let (dx, dz) = (a.x - x, a.z - z);
                if (gap as i64) < i64::from(dx).pow(2) + i64::from(dz).pow(2) {
                    return true;
                }
            }
        }
        false
    }
}
