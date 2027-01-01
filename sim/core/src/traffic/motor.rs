//! One touring car remains on the street when the player leaves. A chauffeur
//! and a manual driver share the same body, odometer and collision footprint.
use super::*;
use crate::direction;

pub(super) const STEP: u32 = 173;
impl crate::DrivingSpec {
    // Pose is the traffic datum. Wheel and seat offsets are relative to
    // that datum, including the different setbacks on horse-drawn teams.
    pub(super) fn contacts(&self, city: &City, p: Pose) -> Option<[i32; 4]> {
        if self.team {
            return team::contacts(city, p, self);
        }
        let mut levels = [0; 4];
        for (i, level) in levels.iter_mut().enumerate() {
            let axle = if i < 2 {
                self.wheelbase / 2
            } else {
                -self.wheelbase / 2
            };
            let wheel = if i % 2 == 0 {
                -self.track / 2
            } else {
                self.track / 2
            };
            let (x, z) = ahead(p, self.centre + axle);
            let x = x - (p.dz as i64 * wheel as i64 / UNIT as i64) as i32;
            let z = z + (p.dx as i64 * wheel as i64 / UNIT as i64) as i32;
            *level = city.tyre_level(x, z, p.y)?;
        }
        Some(levels)
    }
    pub(super) fn settle(&self, p: &mut Pose, levels: [i32; 4]) {
        p.y = levels.iter().sum::<i32>() / 4;
        let [fl, fr, rl, rr] = levels;
        // Signed milliradians. Positive pitch raises the nose, positive
        // bank raises the right-hand wheels.
        let tilt = |rise: i32, span: i32| {
            let t = (i64::from(rise) * 500 / i64::from(span)).clamp(-1000, 1000);
            (t * 1_000_000 / (1_000_000 + t * t * 3 / 10)) as i32
        };
        p.parent = bits::pack_pitch(tilt(fl + fr - rl - rr, self.wheelbase))
            | bits::pack_bank(tilt(fr + rr - fl - rl, self.track));
    }
    fn roll(&self, mut p: Pose, step: i32, steer: i32) -> Pose {
        // tan(a) = a (15 - a²)/(15 - 6a²) over the steering lock.
        let a = steer as i64;
        let t = a * (15_000_000 - a * a) * 1000 / (15_000_000 - 6 * a * a);
        let yaw = t * step as i64 / self.wheelbase as i64;
        let (dx, dz) = direction(
            p.dx - (yaw * p.dz as i64 / UNIT as i64) as i32,
            p.dz + (yaw * p.dx as i64 / UNIT as i64) as i32,
        );
        let axle = self.wheelbase / 2 - self.centre;
        let advance = |old: i32, new: i32| {
            let delta = i64::from(old + new) * step as i64 / 2 + i64::from(new - old) * axle as i64;
            ((delta + delta.signum() * 500_000) / UNIT as i64) as i32
        };
        p.x += advance(p.dx, dx);
        p.z += advance(p.dz, dz);
        (p.dx, p.dz) = (dx, dz);
        p
    }
}

#[derive(Serialize, Deserialize, Default)]
pub(super) struct Motor {
    pub index: Option<usize>,
    pub throttle: i32,
    wheel: i32,
    brake: bool,
    pub manual: bool,
    blocked_at: Option<i32>,
}
impl Motor {
    pub fn parked(city: &City) -> Option<Driver> {
        let model = city
            .vehicles
            .iter()
            .find(|v| v.driving().is_some() && v.vehicle == "Renault AG1")?;
        // Inferred initial stop on the south side of High Street.
        let (x, z) = (746500, 238000);
        let y = city.road_level(x, z, 0)?;
        if !city.clear(x, z, 1200) {
            return None;
        }
        let mut pose = Pose {
            kind: kind::MOTOR,
            flags: model.id,
            x,
            y,
            z,
            dx: -UNIT,
            ..Pose::default()
        };
        pose.y = model.driving()?.contacts(city, pose)?.iter().sum::<i32>() / 4;
        Some(Driver {
            pose,
            model: model.id,
            work: None,
            track: Track::Standing,
            at: 0,
            pace: 0,
            remainder: 0,
            held: 0,
            blocking: 0,
            shift: [0; 2],
            pull: [0; 2],
            passing_until: 0,
            back_until: 0,
            steering: 0,
            team: Default::default(),
            engine: Default::default(),
            signals: Default::default(),
            desired: 0,
            pedestrians: true,
        })
    }
    pub fn stop(&mut self) {
        *self = Self {
            index: self.index,
            ..Self::default()
        };
    }
    pub fn valid(&self, city: &City, drivers: &[Driver]) -> bool {
        let Some(i) = self.index else { return true };
        drivers
            .get(i)
            .and_then(|d| city.vehicles.get(d.model as usize))
            .and_then(|v| v.driving())
            .is_some_and(|car| {
                self.wheel.unsigned_abs() <= 1000
                    && (-car.reverse..=car.top).contains(&self.throttle)
            })
    }
}
impl Traffic {
    pub(super) fn motor_command(&mut self, city: &City, c: &Command) -> bool {
        let Some(i) = self.motor.index else {
            return false;
        };
        let Some(p) = self.player else { return false };
        let d = &mut self.drivers[i];
        if c.target != 0 && c.target != d.pose.id {
            return false;
        }
        match c.verb.as_str() {
            command::DRIVE if matches!(self.journey, Journey::Free) && p.parent == 0 => {
                if distance(p.x - d.pose.x, p.z - d.pose.z) > 5500 || d.pose.speed != 0 {
                    return false;
                }
                self.journey = Journey::Road {
                    driver: i,
                    phase: Transfer::Boarding(c.tick + 2 * HZ),
                };
                self.movement = [0; 4];
                d.held = 0;
                d.blocking = 0;
                d.pose.action = vehicle_action::BOARDING;
                self.motor.manual = true;
            }
            command::HORN
                if self.journey.riding(i)
                    && city.vehicles[d.model as usize].power.is_some()
                    && c.tick >= d.signals.horn =>
            {
                d.signals.horn = c.tick + 24;
            }
            command::LAMPS if self.journey.riding(i) => {
                d.signals.lamps = Some(bits::lamp(d.pose.controls) == 0);
            }
            command::SIGNAL if self.journey.riding(i) && (-1..=1).contains(&c.value) => {
                d.signals.signal = c.value;
                d.signals.until = c.tick + 4 * HZ;
            }
            command::GEAR | command::CLUTCH | command::CRANK | command::SERVICE
                if self.journey.riding(i) && self.motor.manual =>
            {
                return city.vehicles[d.model as usize]
                    .power
                    .as_ref()
                    .is_some_and(|e| d.engine.control(e, d.pose.speed, c));
            }
            command::STEER if self.journey.driver() == Some(i) && self.motor.manual => {
                self.motor.wheel = c.value.clamp(-1000, 1000);
                if self.motor.throttle.signum() != c.x.signum() {
                    self.motor.blocked_at = None;
                }
                let car = city.vehicles[d.model as usize].driving().unwrap();
                self.motor.throttle = c.x.clamp(-car.reverse, car.top);
                self.motor.brake = false;
            }
            command::BRAKE if self.journey.driver() == Some(i) => {
                self.motor.throttle = 0;
                self.motor.brake = true;
                self.motor.wheel = c.value.clamp(-1000, 1000);
                if !self.motor.manual {
                    self.motor.manual = true;
                    d.pose.action = vehicle_action::RIDING;
                    d.route(Track::Standing)
                }
            }
            command::CHAUFFEUR if self.journey.riding(i) => {
                let Some(path) = self
                    .fleet
                    .as_ref()
                    .and_then(|f| f.network.trip(city, d.pose, c.x, c.z))
                else {
                    return false;
                };
                let Some(end) = path.points.last() else {
                    return false;
                };
                if distance(end[0] - c.x, end[1] - c.z) > 50000 {
                    return false;
                }
                self.motor.stop();
                d.engine.assist();
                d.pose.parent = 0;
                d.pose.action = vehicle_action::CHAUFFEUR;
                d.route(Track::Trip(path));
                d.pace = city.vehicles[d.model as usize].driving().unwrap().top;
            }
            _ => return false,
        }
        true
    }
    // Look along the booked lane to braking distance. The ordinary traffic
    // probe covers only 12 m, too short for an open-road touring car.
    pub(super) fn chauffeur_speed(&self, city: &City, driver: &Driver, mut speed: i32) -> i32 {
        let Track::Trip(path) = &driver.track else {
            return 0;
        };
        let end = *path.lengths.last().unwrap();
        let car = city.vehicles[driver.model as usize].driving().unwrap();
        let town = if car.team {
            car.top
        } else {
            8047.min(car.top * 85 / 100)
        }; // 18 mph
        let point = |s: i32| {
            let mut p = driver.pose;
            place(&mut p, &path.points, &path.lengths, s.clamp(0, end));
            p
        };
        // At 2.5 m/s² every metre adds 5 m²/s² to the approach speed squared.
        let approach =
            |v: i32, gap: i32| (i64::from(v).pow(2) + 5000 * i64::from(gap.max(0))).isqrt() as i32;
        speed = speed.min(approach(0, end - driver.at));
        for s in (driver.at..end).step_by(4000) {
            let gap = (s - driver.at - 4000).max(0);
            if approach(0, gap) >= speed {
                break;
            }
            let p = point(s);
            let mut limit = town;
            if speed > town
                && distance(p.x - 336000, p.z - 326000) >= 2_400_000
                && city.roof(p.x, p.z, 40000).is_none()
                && !city.gates.iter().any(|gate| inside(gate, p.x, p.z, 12000))
            {
                let width = city.road_width(p.x, p.z).unwrap_or(0);
                limit += (driver.pace - town) * (width - 4800).clamp(0, 1200) / 1200;
            }
            // Compare the two 24 m chords, ignoring short survey facets.
            let a = point(s - 24000);
            let b = point(s + 24000);
            if a.x != p.x || a.z != p.z {
                let (x, z) = direction(p.x - a.x, p.z - a.z);
                let (u, v) = direction(b.x - p.x, b.z - p.z);
                let bend = f64::from(distance(x - u, z - v)) / f64::from(UNIT);
                let corner = (4. * 24. / bend).sqrt().min(4.5 / bend);
                limit = limit.min((1000. * corner) as i32);
            }
            if gap > CELL
                && self.drivers.iter().any(|other| {
                    let q = other.pose;
                    q.id != driver.pose.id
                        && (q.y - p.y).abs() < 2500
                        && distance(q.x - p.x, q.z - p.z) < 5500
                })
            {
                speed = speed.min(approach(0, gap - 6000));
                break;
            }
            speed = speed.min(approach(limit, gap));
        }
        speed
    }
    pub(super) fn motor_step(
        &mut self,
        city: &City,
        now: u64,
        people: &Population,
        obstacles: &[Obstacle],
        events: &mut Vec<Event>,
    ) {
        let Some(i) = self.motor.index.filter(|_| self.motor.manual) else {
            return;
        };
        if !self.journey.riding(i) {
            return;
        }
        let d = &mut self.drivers[i];
        let prior = d.pose;
        let mut q = prior;
        let prior_steer = d.steering;
        let model = &city.vehicles[d.model as usize];
        let Some(car) = model.driving() else {
            return;
        };
        let before = car.contacts(city, q);
        let mut road = running::Road::sample(city, q, model, self.weather);
        if let Some(levels) = before {
            car.settle(&mut q, levels);
            road.grade = (bits::pitch(q.parent) as f64 * 0.001).clamp(-0.25, 0.25);
        }
        let turn = if let Some(e) = &model.power {
            let angle = d
                .engine
                .steer(e, &mut d.steering, self.motor.wheel, q.speed, &road);
            q.speed = d.engine.step(
                e,
                q.speed,
                self.motor.throttle,
                self.motor.brake,
                false,
                &road,
            );
            angle
        } else {
            d.steering = d.team.reins(model, q, self.motor.wheel, d.steering);
            q.speed = d.team.speed(
                model,
                q,
                d.steering,
                self.motor.throttle,
                self.motor.brake,
                road.grade,
                road.grip,
                road.drag,
                now,
            );
            d.steering
        };
        q.flags = bits::pack_model(d.model) | bits::pack_steering(d.steering);
        q.action = vehicle_action::RIDING;
        d.pose = q;
        d.publish(model, now, road.word);
        q = d.pose;
        if q.speed == 0 {
            d.pose = q;
            d.held = 0;
            d.blocking = 0;
            d.remainder = 0;
            return;
        }
        d.remainder += q.speed;
        let mut step = d.remainder / HZ as i32;
        d.remainder %= HZ as i32;
        // A held pedal keeps probing ahead without advertising fictitious
        // movement while the first fraction of a millimetre accumulates.
        if step == 0 && d.held > 0 {
            step = q.speed.signum();
            d.remainder = 0;
        }
        if step == 0 {
            d.pose = q;
            return;
        }
        // At full speed a tick can cover more than half a metre. Keep the
        // original 125 mm wheel probes without rounding the axle each time.
        let probes = step.unsigned_abs().div_ceil(125) as i32;
        let start = q;
        let contact = before.and_then(|levels| {
            (1..=probes).try_fold(levels, |a, k| {
                let delta = step * k / probes;
                q = if car.team {
                    team::roll(model, start, delta, turn)
                } else {
                    let mut moved = car.roll(start, delta, turn);
                    d.engine.drift(&mut moved, delta);
                    moved
                };
                if probes > 1 {
                    let sample = running::Road::sample(city, q, model, self.weather);
                    let shock = |word| {
                        bits::front_ride(word)
                            .abs()
                            .max(bits::rear_ride(word).abs())
                    };
                    if shock(sample.word) > shock(road.word) {
                        road.word = sample.word;
                    }
                }
                let b = car.contacts(city, q)?;
                a.iter()
                    .zip(b)
                    .all(|(&old, new)| old.abs_diff(new) <= STEP)
                    .then_some(b)
            })
        });
        let free = model.discs.iter().all(|&[along, r]| {
            let (x, z) = model.disc(q, along);
            city.clear(x, z, r)
                && city.deck(x, z, q.y, false).is_ok()
                && !self
                    .flight_obstacle()
                    .is_some_and(|o| distance(x - o.x, z - o.z) < r + o.radius)
                && !obstacles.iter().any(|o| {
                    if o.id < GATE {
                        return o.at_level(q.y) && distance(x - o.x, z - o.z) < r + o.radius;
                    }
                    let g = &city.gates[(o.id - GATE) as usize];
                    inside(g, x, z, r)
                        && !inside(g, self.drivers[i].pose.x, self.drivers[i].pose.z, 4200)
                })
        });
        let safe = free
            && self.drivers.iter().enumerate().all(|(j, other)| {
                let p = other.pose;
                if i == j
                    || (p.x - q.x).abs().max((p.z - q.z).abs()) > 16_000
                    || (p.y - q.y).abs() > 2500
                {
                    return true;
                }
                let discs = city.vehicles[other.model as usize].footprint(p);
                let overlaps = |pose: Pose| {
                    model.discs.iter().any(|&[along, r]| {
                        let (x, z) = model.disc(pose, along);
                        discs.iter().any(|&[k, w]| {
                            let (a, b) = city.vehicles[other.model as usize].disc(p, k);
                            distance(x - a, z - b) < r + w
                        })
                    })
                };
                if !overlaps(q) {
                    return true;
                }
                // A following team can encroach while the player boards.
                // Only permit travel out of an existing overlap, measured
                // along the line joining the two bodies, never across it.
                let old = prior;
                if !overlaps(old) {
                    return false;
                }
                let (x, z) = ahead(old, car.centre);
                let (u, v) = ahead(q, car.centre);
                let (a, b) = ahead(
                    p,
                    city.vehicles[other.model as usize]
                        .driving()
                        .map_or(1450, |s| s.centre),
                );
                i64::from(u - x) * i64::from(x - a) + i64::from(v - z) * i64::from(z - b) > 0
            });
        let d = &mut self.drivers[i];
        let pedestrian = safe
            && contact.is_some()
            && model.discs.iter().any(|&[along, r]| {
                people.approaching(
                    city,
                    now - 1,
                    model.disc(prior, along),
                    model.disc(q, along),
                    r + 270,
                )
            });
        if safe
            && !pedestrian
            && let Some(levels) = contact
        {
            car.settle(&mut q, levels);
            q.road = road.word;
            q.travel = q.travel.wrapping_add(step);
            d.pose = q;
            d.held = 0;
            d.blocking = 0;
        } else {
            if car.team {
                d.pose.flags = prior.flags;
                d.steering = prior_steer;
            }
            d.pose.speed = 0;
            d.remainder = 0;
            d.blocking = if pedestrian { PLAYER } else { 0 };
            if self
                .motor
                .blocked_at
                .is_none_or(|s| s.abs_diff(q.travel) > 400)
            {
                events.push(Event::new(now, event::BLOCKED, q.id, d.blocking))
            }
            self.motor.blocked_at = Some(q.travel);
            d.held += 1;
        }
    }
}

/// The driver can park across a road. The axle can then be on the
/// pavement while the bonnet or horse still blocks the lane.
#[derive(Clone, Copy)]
pub(super) struct Parked<'a> {
    pub pose: Pose,
    pub model: &'a crate::Vehicle,
}
impl Parked<'_> {
    /// Distance to first contact if the other rig continues on its
    /// tangent. A perpendicular crossing can meet any two body discs.
    pub fn room(self, p: Pose, model: &crate::Vehicle) -> i32 {
        let mut room = i32::MAX;
        for &[along, w] in self.model.footprint(self.pose) {
            let (x, z) = self.model.disc(self.pose, along);
            let (a, b) = ((x - p.x) as i64, (z - p.z) as i64);
            let side = ((a * p.dz as i64 - b * p.dx as i64) / UNIT as i64).abs() as i32;
            let offset = ((a * p.dx as i64 + b * p.dz as i64) / UNIT as i64) as i32;
            if side > 3000 || offset < -2500 {
                continue;
            }
            for &[at, r] in model.footprint(p) {
                let radius = r + w + 140;
                if side < radius && offset > at {
                    let gap = offset - at - (radius * radius - side * side).isqrt();
                    room = room.min(gap);
                }
            }
        }
        room
    }
    /// A turn may sweep through the kerb even if the approach was
    /// clear. Check the final step before committing mileage or a stop.
    pub fn blocks(self, before: Pose, after: Pose, model: &crate::Vehicle) -> bool {
        let p = self.pose;
        if p.id == after.id
            || (after.y - p.y).abs() > 2500
            || (after.x - p.x).abs().max((after.z - p.z).abs()) > 13500
        {
            return false;
        }
        let squared =
            |(x, z): (i32, i32), a: i32, b: i32| i64::from(x - a).pow(2) + i64::from(z - b).pow(2);
        model.footprint(after).iter().any(|&[at, r]| {
            let next = model.disc(after, at);
            self.model.footprint(p).iter().any(|&[along, w]| {
                let (x, z) = self.model.disc(p, along);
                let d = squared(next, x, z);
                // Converging levels can put two wheels on the same road
                // even when their horizontal distance is increasing.
                d < i64::from(w + r + 4).pow(2)
                    && (before.y.abs_diff(p.y) > 2500 || d < squared(model.disc(before, at), x, z))
            })
        })
    }
}
