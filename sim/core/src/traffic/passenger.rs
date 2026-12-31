//! The passenger owns the transfer clock. A train advances after road
//! traffic, so each supplies its seat at the end of its own tick.
use super::*;

impl Driver {
    pub(super) fn passenger_eye(&self, city: &City) -> Option<Pose> {
        let vehicle = &city.vehicles[self.model as usize];
        let seat = if let Some(spec) = vehicle.driving() {
            spec.eye
        } else {
            city.seats.iter().find(|s| s.kind == vehicle.vehicle)?.seat
        };
        let mut to = self.pose;
        (to.x, to.z) = ahead(self.pose, seat[0]);
        to.x -= (self.pose.dz as i64 * seat[2] as i64 / UNIT as i64) as i32;
        to.z += (self.pose.dx as i64 * seat[2] as i64 / UNIT as i64) as i32;
        to.y += seat[1];
        Some(to)
    }
}

#[derive(Default, Clone, Copy, Serialize, Deserialize)]
pub(super) enum Journey {
    #[default]
    Free,
    Tram(tram::Trip),
    Waiting {
        driver: usize,
        destination: Option<(i32, i32)>,
    },
    Road {
        driver: usize,
        phase: Transfer,
    },
    Train {
        train: u32,
        phase: Transfer,
    },
}

#[derive(Clone, Copy, Serialize, Deserialize)]
pub(super) enum Transfer {
    Boarding(u64),
    Riding,
    Alighting(u64, Pose),
}

impl Journey {
    pub fn driver(&self) -> Option<usize> {
        match self {
            Self::Waiting { driver, .. } | Self::Road { driver, .. } => Some(*driver),
            _ => None,
        }
    }
    pub fn riding(&self, i: usize) -> bool {
        matches!(self, Self::Road { driver, phase: Transfer::Riding } if *driver == i)
    }
    // A booking on the same road node can finish with zero travel.
    // Hold even that arrival until the passenger reaches the seat.
    pub fn boarding(&self, i: usize) -> bool {
        matches!(self, Self::Road { driver, phase: Transfer::Boarding(_) } if *driver == i)
    }
}

impl Transfer {
    // Both deadlines are inclusive. Taking the last step on the event
    // tick keeps the player on a moving seat without a second snap.
    fn follow(
        &mut self,
        player: &mut Pose,
        seat: Pose,
        id: u32,
        now: u64,
        events: &mut Vec<Event>,
    ) -> bool {
        let (target, until) = match *self {
            Self::Alighting(end, exit) => (exit, end),
            Self::Boarding(end) => (seat, end),
            Self::Riding => (seat, now),
        };
        let left = until.saturating_sub(now) as i32 + 1;
        player.x += (target.x - player.x) / left;
        player.y += (target.y - player.y) / left;
        player.z += (target.z - player.z) / left;
        player.dx = target.dx;
        player.dz = target.dz;
        player.speed = target.speed;
        player.parent = id;
        if now >= until {
            match self {
                Self::Boarding(_) => {
                    *self = Self::Riding;
                    events.push(Event::new(now, event::BOARDED, id, PLAYER));
                }
                Self::Alighting(..) => {
                    events.push(Event::new(now, event::ALIGHTED, id, PLAYER));
                    return true;
                }
                Self::Riding => {}
            }
        }
        player.action = match self {
            Self::Boarding(_) => vehicle_action::BOARDING,
            Self::Riding => seat.action,
            Self::Alighting(..) => target.action,
        };
        false
    }
}

impl Traffic {
    pub(super) fn valid_passenger(&self, city: &City, tick: u64) -> bool {
        let player = self.player;
        let (id, phase) = match self.journey {
            Journey::Free => return true,
            Journey::Tram(trip) => return trip.valid(city, tick, player),
            Journey::Waiting { driver, .. } => {
                return player.is_some_and(|p| p.parent == 0)
                    && self
                        .drivers
                        .get(driver)
                        .and_then(|d| city.vehicles.get(d.model as usize))
                        .is_some_and(|v| v.stand().is_some());
            }
            Journey::Road { driver, phase } => {
                let Some(d) = self.drivers.get(driver) else {
                    return false;
                };
                if Some(driver) != self.motor.index
                    && !city
                        .vehicles
                        .get(d.model as usize)
                        .is_some_and(|v| v.stand().is_some())
                {
                    return false;
                }
                (d.pose.id, phase)
            }
            Journey::Train { train, phase } => {
                if !train
                    .checked_sub(entity::TRAIN)
                    .and_then(|i| city.routes.get(i as usize))
                    .is_some_and(|r| r.kind == "train")
                {
                    return false;
                }
                (train, phase)
            }
        };
        player.is_some_and(|p| p.parent == id)
            && match phase {
                Transfer::Boarding(end) => end > tick && end <= tick + 11 * HZ,
                Transfer::Alighting(end, _) => end > tick && end <= tick + 2 * HZ,
                Transfer::Riding => true,
            }
    }

    pub fn ride(
        &mut self,
        city: &City,
        services: &crate::Services,
        now: u64,
        events: &mut Vec<Event>,
    ) {
        if let Journey::Tram(trip) = self.journey {
            self.ride_tram(city, trip, now, events);
            return;
        }
        let Journey::Train {
            train,
            ref mut phase,
        } = self.journey
        else {
            return;
        };
        let Some(mut seat) = services.ride(city, train) else {
            return;
        };
        seat.action = vehicle_action::RIDING;
        if phase.follow(self.player.as_mut().unwrap(), seat, train, now, events) {
            self.detach(city)
        }
    }
    pub(super) fn road_passenger(&mut self, city: &City, now: u64, events: &mut Vec<Event>) {
        if let Journey::Waiting {
            driver,
            destination: Some((x, z)),
        } = self.journey
            && self.drivers[driver].pose.action == vehicle_action::PICKUP
        {
            self.journey = Journey::Waiting {
                driver,
                destination: None,
            };
            let d = &self.drivers[driver];
            let player = self.player.unwrap();
            let gap = distance(player.x - d.pose.x, player.z - d.pose.z);
            let steps = (gap / 200).max(1);
            if gap > 14500
                || (1..steps).any(|k| {
                    !city.clear(
                        player.x + (d.pose.x - player.x) * k / steps,
                        player.z + (d.pose.z - player.z) * k / steps,
                        220,
                    )
                })
            {
                events.push(Event::new(now, event::BLOCKED, d.pose.id, PLAYER));
                return;
            }
            let Some((_, trip)) = self.fleet.as_ref().and_then(|f| {
                f.network
                    .request(city, x, z, std::iter::once((driver, d.pose)), &self.drivers)
            }) else {
                events.push(Event::new(now, event::BLOCKED, d.pose.id, 0));
                return;
            };
            self.movement = [0; 4];
            let until = now + (2 * HZ).max(gap as u64 * HZ / 1400);
            self.journey = Journey::Road {
                driver,
                phase: Transfer::Boarding(until),
            };
            let d = &mut self.drivers[driver];
            d.pose.action = vehicle_action::BOARDING;
            d.route(Track::Trip(trip));
        }
        let Journey::Road {
            driver,
            ref mut phase,
        } = self.journey
        else {
            return;
        };
        let d = &mut self.drivers[driver];
        let mut to = d.passenger_eye(city).unwrap();
        if to.action == vehicle_action::BOARDING {
            to.action = vehicle_action::RIDING
        }
        let player = self.player.as_mut().unwrap();
        if phase.follow(player, to, d.pose.id, now, events) {
            self.detach(city);
        } else if matches!(phase, Transfer::Riding) {
            d.pose.action = player.action
        }
    }
}
