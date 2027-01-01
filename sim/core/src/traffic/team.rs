//! A horse supplies the draught at the collar and restrains the vehicle
//! through the breeching. Forces and rates are estimates for these rigs.
//! All working state belongs to the animal, including during a change of cab.
use super::*;
use crate::city::roads::Draft;
use crate::{DrivingSpec, Vehicle, direction, protocol::yard_stage};

impl Draft {
    fn load(self, model: &Vehicle, p: Pose) -> f64 {
        if p.kind == kind::DRAY && bits::casks(p.flags) != 0 {
            // Full kilderkin, beer and cooperage together (kg, estimated).
            return f64::from(self.mass) + 103. * f64::from(bits::dray_load(p.flags));
        }
        let fraction = if p.kind == kind::DRAY {
            f64::from(bits::dray_load(p.flags)) / 6.
        } else {
            match model.service {
                RoadService::Wharf(_) => f64::from(p.action.min(1000)) / 1000.,
                RoadService::Yard(_) => f64::from(bits::stage(p.action) == yard_stage::FARE),
                RoadService::Work(_) if model.vehicle == "carrier" => 1.,
                RoadService::Hire(_) | RoadService::Work(_) => {
                    f64::from(p.action == vehicle_action::RIDING)
                }
                RoadService::Drive(_) => f64::from(matches!(
                    model.vehicle.as_str(),
                    "Trade cart" | "Witney blanket dray"
                )),
                RoadService::Motor(_) => unreachable!(),
            }
        };
        f64::from(self.mass) + fraction * f64::from(self.cargo)
    }
}

#[derive(Default, Clone, Serialize, Deserialize)]
pub(super) struct Team {
    last: u64,
    tension: f64, // signed fraction of maximum effort
    exertion: f64,
    alarm: f64,
    familiar: f64,
    trot: bool,
}

impl Team {
    pub(super) fn valid(&self) -> bool {
        self.last <= crate::MAX_TICK
            && (-1.0..=1.).contains(&self.tension)
            && [self.exertion, self.alarm, self.familiar]
                .into_iter()
                .all(|x| (0.0..=1.).contains(&x))
    }
    pub(super) fn effort(&self) -> i32 {
        (self.tension * 1000.).round() as i32
    }
    pub(super) fn fatigue(&self) -> i32 {
        (self.exertion * 1000.).round() as i32
    }
    pub(super) fn alert(&self) -> i32 {
        (self.alarm * 1000.).round() as i32
    }

    // Recover elapsed standing time in one operation for parked teams,
    // loading pauses and the horse that has spent a turn in the stable.
    pub(super) fn rest(&mut self, now: u64) {
        let seconds = now.saturating_sub(self.last) as f64 / HZ as f64;
        self.last = now;
        self.tension -= self.tension.clamp(-seconds * 2.2, seconds * 2.2);
        self.alarm = (self.alarm - seconds * 0.42).max(0.);
        self.exertion = (self.exertion - seconds / 420.).max(0.);
        self.trot = false;
    }

    pub(super) fn startle(&mut self, now: u64, strength: f64) {
        if now > self.last + 1 {
            self.rest(now);
        }
        self.alarm = self
            .alarm
            .max(strength.clamp(0., 1.) * (1. - self.familiar * 0.74));
        self.familiar += 0.08 * (1. - self.familiar);
    }

    // Reins ask the horse to step across. Never spin a stationary forecarriage
    // in place. The outside animal of a pair must cover a longer arc.
    pub(super) fn reins(&self, model: &Vehicle, p: Pose, hand: i32, angle: i32) -> i32 {
        if p.speed == 0 {
            return angle;
        }
        let rig = model.draft.unwrap();
        let lock = match (rig.pivot, rig.count) {
            (0, _) => 760,
            (_, 2) => 524,
            (1260, _) => 495,
            _ => 608,
        };
        let speed = p.speed.abs();
        let desired = hand * lock / (1000 + speed * speed / 18500);
        let rate = (3 + speed / 190).min(if rig.count == 2 { 10 } else { 14 });
        angle + (desired - angle).clamp(-rate, rate)
    }

    // On a booked lane the traffic decision is also the last safe speed
    // at a gate, kerb or passenger stop. Keep that bound for every step.
    pub(super) fn routed(
        &mut self,
        model: &Vehicle,
        p: Pose,
        steer: i32,
        target: i32,
        tick: u64,
        grade: f64,
        grip: f64,
        drag: f64,
    ) -> i32 {
        self.speed(model, p, steer, target, false, grade, grip, drag, tick)
            .clamp(target.min(0), target.max(0))
    }

    // The dray's schedule fixes the two loading operations and the maximum
    // road pace. Advance its own clock in sixtieths of a tick while drawing
    // the load, so a slow start or a hill delays the next delivery too.
    pub(super) fn freight(
        &mut self,
        city: &City,
        model: &Vehicle,
        p: Pose,
        request: i32,
        route: u32,
        slot: u32,
        clock: u64,
        phase: i32,
        tick: u64,
        road: &running::Road,
    ) -> (Pose, i32, i32) {
        let sample = |dt| crate::services::routines::dray(city, route, slot, clock + dt);
        let mut next = sample(1);
        // Make the final transfer before starting the team. A wait for
        // a gap in the street must leave the full load on the bed.
        if p.action != 0 && next.action == 0 && bits::casks(p.flags) != 0 {
            next.speed = 0;
        }
        if next.speed == 0 || next.action != 0 {
            self.rest(tick);
            return (next, 0, 1);
        }
        let height = |s| {
            let (x, z) = ahead(p, s);
            city.vehicle_level(x, z, p.y)
        };
        let grade = f64::from(height(1260) - height(-1260)) / 2520.;
        let steer = -bits::dray_steering(p.flags) / 1000;
        let speed = self.routed(
            model,
            p,
            steer,
            request.clamp(-750, next.speed),
            tick,
            grade,
            road.grip,
            road.drag,
        );
        // A team backing clear of a blocked crossing retraces its
        // approach. Keep the signed fraction on the same timed route.
        let advance = (speed * HZ as i32 + speed.signum() * next.speed / 2) / next.speed;
        let phase = phase + advance;
        let elapsed = phase.div_euclid(HZ as i32);
        let phase = phase.rem_euclid(HZ as i32);
        if phase != 0 || elapsed <= 0 {
            let (a, b) = match elapsed {
                -1 => (
                    crate::services::routines::dray(city, route, slot, clock - 1),
                    sample(0),
                ),
                0 => (sample(0), next),
                _ => (next, sample(2)),
            };
            if b.action != 0 {
                return (next, 0, elapsed);
            }
            let mix =
                |u: i32, v: i32| u + ((i64::from(v - u) * i64::from(phase)) / HZ as i64) as i32;
            next = Pose {
                x: mix(a.x, b.x),
                y: mix(a.y, b.y),
                z: mix(a.z, b.z),
                dx: mix(a.dx, b.dx),
                dz: mix(a.dz, b.dz),
                travel: mix(a.travel, b.travel),
                flags: (a.flags & !bits::pack_dray_steering(-1))
                    | bits::pack_dray_steering(mix(
                        bits::dray_steering(a.flags),
                        bits::dray_steering(b.flags),
                    )),
                action: 0,
                ..a
            };
        }
        next.speed = speed;
        (next, phase, elapsed)
    }

    pub(super) fn speed(
        &mut self,
        model: &Vehicle,
        p: Pose,
        steer: i32,
        requested: i32,
        brake: bool,
        grade: f64,
        grip: f64,
        drag: f64,
        now: u64,
    ) -> i32 {
        if now > self.last + 1 {
            self.rest(now - 1);
        }
        if p.speed == 0 && (requested == 0 || brake) {
            self.rest(now);
            return 0;
        }
        let dt = 1. / HZ as f64;
        self.last = now;
        let rig = model.draft.unwrap();
        let team = f64::from(rig.horse * rig.count);
        let load = rig.load(model, p);
        let mass = team + load;
        // Station duties use the individual horse rather than the cab.
        let id = if matches!(model.service, RoadService::Yard(_)) {
            p.parent
        } else {
            p.id ^ model.id.rotate_left(13)
        };
        let spirit = f64::from(id.wrapping_mul(2654435761) >> 24) / 255.;
        let speed = f64::from(p.speed.abs()) * 0.001;
        let sign = if p.speed == 0 {
            requested.signum()
        } else {
            p.speed.signum()
        };
        let stop = brake || requested.signum() != sign;
        let direction = f64::from(sign);
        let backing = sign < 0;
        let alarm = self.alarm * (0.62 + 0.38 * spirit);
        self.alarm = (self.alarm - dt * (0.36 + 0.22 * spirit)).max(0.);
        // The pace selected by the driver is measured along the rear axle.
        // The horse must travel faster on a bend, and shortens its stride.
        let bend = f64::from(steer.abs()) * 0.001;
        let requested = f64::from(requested.abs()) * 0.001;
        let cap = model
            .driving()
            .map_or(5.35, |car| f64::from(car.top) * 0.001);
        let walk = 1.58 + 0.36 * spirit;
        let limit =
            cap * (1. - self.exertion * 0.42) * (1. - alarm * 0.72) / (1. + 2.2 * bend * bend);
        let target = if stop { 0. } else { requested.min(limit) };
        if speed < 1.65 || backing {
            self.trot = false;
        } else if speed >= walk && target >= 2.1 {
            self.trot = true;
        }
        // Short, alternating steps in rein-back. During a start the horse
        // takes up slack before enough force reaches the wheels to roll.
        let half_stride = crate::protocol::HORSE_STEP_MM[1] as i32 / 2;
        let step = f64::from((p.travel.rem_euclid(half_stride) - half_stride / 2).abs())
            / f64::from(half_stride / 2);
        let gait = if backing {
            0.47 + 0.35 * step
        } else if self.trot {
            0.94
        } else {
            1. - 0.18 * (speed / walk).min(1.)
        };
        let weight = 9.81 * team;
        let footing = (grip / 0.64).clamp(0.24, 1.);
        // A loaded team can lean harder into the collar for a hill start
        // than it can pull continuously. The reserve costs exertion and
        // falls away at a walk. Keep the same limit on slippery setts.
        let reserve = if backing || stop {
            0.
        } else {
            ((grade - 0.04) * 2.)
                .clamp(0., 0.14)
                .min((grip - 0.34).max(0.))
                * (1. - speed / walk).max(0.)
        };
        let force = weight
            * (0.288 + 0.048 * spirit + reserve)
            * gait
            * (1. - self.exertion * 0.32)
            * footing.sqrt()
            / (1. + 0.042 * speed * speed);
        let restraint = weight * (if brake { 0.43 } else { 0.29 }) * footing.sqrt();
        let road = 9.81 * (load * drag + mass * direction * grade.clamp(-0.2, 0.2));
        let stopping = brake || target < speed;
        let assistance = if stopping {
            f64::from(rig.brake) * footing * if brake { 1. } else { 0.52 }
        } else {
            0.
        };
        let change = (target - speed) / (if brake { 0.11 } else { 0.24 });
        let need = change * mass + road + assistance;
        let command = (need / if need >= 0. { force } else { restraint }).clamp(-1., 1.);
        let response = if stopping {
            5.5
        } else {
            2.25 + spirit - 0.85 * alarm
        };
        let mut pull = self.tension * direction;
        pull += (command - pull).clamp(-dt * response, dt * response);
        self.tension = direction * pull;
        // A fresh animal can hold a working trot for much longer than a
        // hard pull on a grade. Walk and standing allow a gradual recovery.
        let work = pull.abs() * (0.34 + reserve + 0.16 * speed) + speed * speed * 0.021;
        self.exertion = (self.exertion + dt * (work - 0.2) / 265.).clamp(0., 1.);
        let traction = pull * if pull >= 0. { force } else { restraint };
        let acceleration = (traction - road - assistance) / mass;
        let next = (speed + dt * acceleration).max(0.);
        let next = if stop && next < 0.03 {
            0.
        } else if target >= speed {
            next.min(target)
        } else {
            next
        };
        sign * (next * 1000.).round() as i32
    }
}

// Transform the stations forward of the kingbolt into the carriage frame.
// The route dray encodes sine with the opposite sign to manual reins.
#[derive(Clone, Copy, Debug, Default)]
pub(crate) struct Swing {
    pivot: i32,
    sin: i32,
    cos: i32,
}

fn angle(steer: i32) -> (i32, i32) {
    let a = i64::from(steer.clamp(-900, 900));
    let a2 = a * a;
    let sine = a * (1_000_000 - a2 / 6 + a2 * a2 / 120_000_000) / 1000;
    let cosine = 1_000_000 - a2 / 2 + a2 * a2 / 24_000_000;
    (sine as i32, cosine as i32)
}

impl Swing {
    pub(super) fn new(pivot: i32, p: Pose) -> Self {
        if pivot == 0 {
            return Self::default();
        }
        let (sin, cos) = if p.kind == kind::DRAY {
            let s = -bits::dray_steering(p.flags).clamp(-UNIT, UNIT);
            let c = (i64::from(UNIT).pow(2) - i64::from(s).pow(2)).isqrt() as i32;
            (s, c)
        } else {
            angle(bits::steering(p.flags))
        };
        Self { pivot, sin, cos }
    }
    pub(crate) fn local(self, along: i32) -> (i32, i32) {
        if self.sin == 0 || along <= self.pivot {
            return (along, 0);
        }
        let d = i64::from(along - self.pivot);
        (
            self.pivot + (d * i64::from(self.cos) / i64::from(UNIT)) as i32,
            (d * i64::from(self.sin) / i64::from(UNIT)) as i32,
        )
    }
}

impl Vehicle {
    pub(crate) fn swing(&self, p: Pose) -> Swing {
        self.draft
            .map_or_else(Swing::default, |rig| Swing::new(rig.pivot, p))
    }
    pub(crate) fn disc(&self, p: Pose, along: i32) -> (i32, i32) {
        let (station, offset) = self.swing(p).local(along);
        let (x, z) = ahead(p, station);
        let shift = |v: i32| (i64::from(v) * i64::from(offset) / i64::from(UNIT)) as i32;
        (x - shift(p.dz), z + shift(p.dx))
    }
}

pub(super) fn contacts(city: &City, p: Pose, car: &DrivingSpec) -> Option<[i32; 4]> {
    let rig = city.vehicles.get(bits::model(p.flags) as usize)?.draft?;
    let mut levels = [0; 4];
    let (sin, cos) = angle(bits::steering(p.flags));
    for (i, height) in levels.iter_mut().enumerate() {
        let (at, track, s, c) = match i {
            0 | 1 if rig.pivot == 0 => (car.wheelbase, 380, 0, UNIT),
            0 | 1 => (rig.pivot, car.track, sin, cos),
            _ => (rig.rear, car.track, 0, UNIT),
        };
        let side = if i % 2 == 0 { -track / 2 } else { track / 2 };
        let along = at - side * s / UNIT;
        let right = side * c / UNIT;
        let (x, z) = ahead(p, along);
        let shift = |v: i32| (i64::from(v) * i64::from(right) / i64::from(UNIT)) as i32;
        *height = city.tyre_level(x - shift(p.dz), z + shift(p.dx), p.y)?;
    }
    Some(levels)
}

pub(super) fn roll(model: &Vehicle, mut p: Pose, step: i32, steer: i32) -> Pose {
    let rig = model.draft.unwrap();
    let span = model.driving().unwrap().wheelbase;
    // Rear wheels roll along the body while the animal steps on a tangent
    // at the front axle (or at the saddle for a rigid two-wheeler).
    let (sin, cos) = angle(steer);
    let yaw =
        i64::from(step) * i64::from(sin) * i64::from(UNIT) / (i64::from(span) * i64::from(cos));
    let (dx, dz) = direction(
        p.dx - (yaw * i64::from(p.dz) / i64::from(UNIT)) as i32,
        p.dz + (yaw * i64::from(p.dx) / i64::from(UNIT)) as i32,
    );
    let advance = |old: i32, new: i32| {
        let delta =
            i64::from(old + new) * i64::from(step) / 2 - i64::from(new - old) * i64::from(rig.rear);
        ((delta + delta.signum() * 500_000) / i64::from(UNIT)) as i32
    };
    p.x += advance(p.dx, dx);
    p.z += advance(p.dz, dz);
    (p.dx, p.dz) = (dx, dz);
    p
}
