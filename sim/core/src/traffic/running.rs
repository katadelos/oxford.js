//! Contacts and signals are sampled on the street clock. The same axle
//! strikes reach both the springs and the sound stage, including on replays.
use super::*;
use crate::space::RoadWeather;

pub(super) struct Road {
    pub grade: f64,
    pub grip: f64,
    pub drag: f64,
    pub rut: f64,
    pub word: u32,
}
impl Road {
    pub fn sample(city: &City, p: Pose, model: &crate::Vehicle, weather: RoadWeather) -> Self {
        let (front, rear, half) = if let Some(e) = &model.power {
            let h = (e.wheelbase * 500.).round() as i32;
            let mid = model.driving().map_or(1450, |s| s.centre);
            (mid + h, mid - h, (e.track * 500.).round() as i32)
        } else {
            let d = model.draft.unwrap();
            (d.pivot, d.rear, if d.rear == -1260 { 900 } else { 850 })
        };
        Self::axles(city, p, front, rear, half, weather)
    }
    fn axles(city: &City, p: Pose, front: i32, rear: i32, half: i32, weather: RoadWeather) -> Self {
        let at = |along, side| {
            let (x, z) = ahead(p, along);
            let lateral = |d| (i64::from(d) * i64::from(side) / i64::from(UNIT)) as i32;
            city.road_contact(x - lateral(p.dz), z + lateral(p.dx), p.dx, p.dz, weather)
        };
        let a = at(front, -half);
        let b = if half == 0 { a } else { at(front, half) };
        let c = if rear == front { a } else { at(rear, -half) };
        let d = if rear == front {
            b
        } else if half == 0 {
            c
        } else {
            at(rear, half)
        };
        let mm = |n: f64| n.round().clamp(-127., 127.) as i32;
        let surface = a.surface.max(b.surface).max(c.surface).max(d.surface);
        let word = bits::pack_front_ride(mm((a.texture + b.texture) * 0.5))
            | bits::pack_rear_ride(mm((c.texture + d.texture) * 0.5))
            | bits::pack_side_ride(mm((b.texture + d.texture - a.texture - c.texture) * 0.5))
            | bits::pack_surface(surface as u32)
            | bits::pack_wet((weather.wet() * 31.).round() as u32);
        Self {
            grade: 0.,
            word,
            grip: (a.grip + b.grip + c.grip + d.grip) * 0.25,
            drag: (a.drag + b.drag + c.drag + d.drag) * 0.25,
            rut: (a.rut + b.rut) * 0.5,
        }
    }
}
#[derive(Clone, Default, Serialize, Deserialize)]
pub(super) struct Signals {
    pub lamps: Option<bool>,
    pub horn: u64,
    pub signal: i32,
    pub until: u64,
}
impl Driver {
    pub(super) fn publish(&mut self, model: &crate::Vehicle, tick: u64, word: u32) {
        let hour = tick % (24 * 3600 * HZ) / (3600 * HZ);
        let lamps = self.signals.lamps.unwrap_or(!(6..19).contains(&hour));
        let signal = if tick < self.signals.until {
            self.signals.signal
        } else {
            0
        };
        let p = &mut self.pose;
        p.road = word;
        // A dray has neither a motorist's signals nor clutch. Keep the
        // resident mate's clothes here, below team wear and alert.
        let controls = if p.kind == kind::DRAY && bits::casks(p.flags) != 0 {
            bits::pack_mate_outfit(bits::mate_outfit(p.controls))
        } else {
            bits::pack_signal(signal)
        };
        p.controls = bits::pack_lamp(lamps as u32)
            | bits::pack_horn((self.signals.horn > tick) as u32)
            | controls;
        if let Some(e) = &model.power {
            self.engine.report(e, p);
        } else {
            let pull = self.team.effort();
            let fatigue = self.team.fatigue();
            let outfit = if p.kind == kind::DRAY {
                bits::dray_outfit(p.power)
            } else {
                0
            };
            p.power = bits::pack_dray_outfit(outfit)
                | bits::pack_effort((pull.unsigned_abs() * 127 / 1000).min(127))
                | bits::pack_holding((pull < 0) as u32);
            p.controls |= bits::pack_wear((fatigue / 10) as u32)
                | bits::pack_alert((self.team.alert() * 127 / 1000) as u32)
                | bits::pack_exhausted((fatigue > 800) as u32);
        }
    }
    pub(super) fn anticipate(&mut self, city: &City, tick: u64, room: i32) {
        let (line, lengths) = self.track.line(city);
        let Some(&end) = lengths.last() else { return };
        let mut q = self.pose;
        place(&mut q, line, lengths, (self.at + 8500).min(end));
        let p = self.pose;
        let turn = (i64::from(p.dx) * i64::from(q.dz) - i64::from(p.dz) * i64::from(q.dx))
            / i64::from(UNIT);
        let leaving = self.pull != self.shift && self.pull != [0; 2];
        if tick >= self.signals.until && (turn.abs() > 390000 || leaving) {
            self.signals.signal = if leaving {
                (i64::from(self.pull[1]) * i64::from(p.dx)
                    - i64::from(self.pull[0]) * i64::from(p.dz))
                .signum() as i32
            } else {
                turn.signum() as i32
            };
            self.signals.until = tick + 2 * HZ;
        }
        if city.vehicles[self.model as usize].power.is_some()
            && p.speed > 1900
            && tick > self.signals.horn + 12 * HZ
            && (turn.abs() > 690000 && city.road_width(p.x, p.z).is_some_and(|w| w < 7200)
                || room < 2000 && p.speed > 3600)
        {
            self.signals.horn = tick + 24;
        }
    }
}
impl Traffic {
    pub(crate) fn surface_transport(&self, city: &City, p: &mut Pose) {
        let (saddle, pivot) = match p.kind {
            kind::CYCLE => {
                p.road = Road::axles(city, *p, 520, -520, 0, self.weather).word;
                return;
            }
            kind::TRAM => {
                let road = Road::axles(city, *p, 1220, -1220, 635, self.weather);
                p.road = road.word;
                if p.speed != 0 {
                    let level = |at| {
                        let (x, z) = ahead(*p, at);
                        city.vehicle_level(x, z, p.y)
                    };
                    let grade = f64::from(level(4680) - level(-1220)) / 5900.;
                    let draw =
                        0.12 + f64::from(p.speed.abs()) / 9800. + road.drag * 3. + grade * 9.;
                    p.power = bits::pack_effort((draw.abs().min(1.) * 127.) as u32)
                        | bits::pack_holding((draw < 0.) as u32);
                }
                (4680, 0)
            }
            kind::DRAY => (4170, 1260),
            kind::CARRIAGE | kind::MOTOR => {
                let Some(rig) = city.vehicles[bits::model(p.flags) as usize].draft else {
                    return;
                };
                (if rig.pivot == 1260 { 4170 } else { 2910 }, rig.pivot)
            }
            _ => return,
        };
        if p.speed != 0 {
            // Only visible teams need a sound surface. Reuse the motor-only
            // skid field for two three-bit samples at the landing stations.
            // The animal may be clear of both rails before the first axle.
            let turn = team::Swing::new(pivot, *p);
            let stride = if p.speed < 0 {
                -220
            } else {
                534 - (p.speed - 1840).clamp(0, 790) * 140 / 790
            };
            let shoe = |station| {
                let (fore, side) = turn.local(saddle + station + stride);
                let (x, z) = ahead(*p, fore);
                let offset = |v| (i64::from(v) * i64::from(side) / i64::from(UNIT)) as i32;
                u32::from(
                    city.road_contact(x - offset(p.dz), z + offset(p.dx), p.dx, p.dz, self.weather)
                        .surface,
                )
            };
            p.power |= bits::pack_skid(shoe(-713) | (shoe(555) << 3));
        }
    }
}

impl Traffic {
    // Alert once on a warning or a fast approach, rather than repeatedly
    // startling the same animal while a car waits behind it.
    pub(super) fn warn_teams(&mut self, city: &City, now: u64) {
        for i in 0..self.drivers.len() {
            let car = &self.drivers[i];
            if city.vehicles[car.model as usize].power.is_none() {
                continue;
            }
            let p = car.pose;
            let horn = car.signals.horn.saturating_sub(now) > 24 - PERIOD;
            if !horn && p.speed < 4600 {
                continue;
            }
            let (x, z) = ahead(p, 3500);
            let a = x.div_euclid(CELL);
            let b = z.div_euclid(CELL);
            for col in a - 1..=a + 1 {
                for row in b - 1..=b + 1 {
                    for &j in &self.grid[bucket(col, row)] {
                        let d = &mut self.drivers[j];
                        let q = d.pose;
                        if city.vehicles[d.model as usize].draft.is_none()
                            || (p.y - q.y).abs() > 2400
                        {
                            continue;
                        }
                        let rig = &city.vehicles[d.model as usize];
                        let (u, v) = rig.disc(
                            q,
                            if rig.draft.unwrap().pivot == 1260 {
                                4170
                            } else {
                                2910
                            },
                        );
                        let gap = distance(x - u, z - v);
                        let closing = (i64::from(u - x) * i64::from(p.dx)
                            + i64::from(v - z) * i64::from(p.dz))
                            / i64::from(UNIT);
                        if horn && gap < 9700 {
                            d.team.startle(now - 1, 0.94 - f64::from(gap) * 0.000071);
                        } else if gap < 5900
                            && closing >= 2900
                            && closing < 2900 + i64::from(p.speed) / 10
                        {
                            d.team
                                .startle(now - 1, (f64::from(p.speed) - 3600.) / 13500.);
                        }
                    }
                }
            }
        }
    }
}
