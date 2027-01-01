//! Carry only the visitor and their conveyances across a change of clock.
//! This small record is also the starting point for a later session fork.
use super::*;

#[derive(Serialize, Deserialize)]
pub(crate) struct Origin {
    player: Option<Pose>,
    motor: Option<Driver>,
    garage: Vec<garage::Condition>,
    manual: bool,
    cab: Option<Driver>,
    journey: Journey,
    aircraft: Option<flight::Aircraft>,
}

impl Origin {
    pub(super) fn occupied(&self) -> impl Iterator<Item = Pose> + '_ {
        self.player
            .into_iter()
            .chain(self.motor.iter().chain(&self.cab).map(|d| d.pose))
    }
}

impl Traffic {
    pub(crate) fn origin(&self, from: u64, to: u64) -> Origin {
        let keep = |i: usize| {
            let mut d = self.drivers[i].clone();
            // The rider's journey resumes at the same point, but a queue
            // or a passing decision belonged to the previous street scene.
            d.blocking = 0;
            d.held = 0;
            d.back_until = 0;
            d.passing_until = 0;
            d.desired = 0;
            d.pose.speed = 0;
            d
        };
        let mut player = self.player;
        if let Some(p) = &mut player {
            p.speed = 0;
        }
        let mut journey = self.journey;
        if let Journey::Road {
            phase: Transfer::Boarding(end) | Transfer::Alighting(end, _),
            ..
        } = &mut journey
        {
            *end += to - from;
        }
        Origin {
            player,
            motor: self.motor.index.map(keep),
            garage: self.garage.clone(),
            manual: self.motor.manual,
            cab: self
                .journey
                .driver()
                .filter(|&i| Some(i) != self.motor.index)
                .map(keep),
            journey,
            aircraft: self.aircraft.clone(),
        }
    }

    pub(crate) fn resume(
        &mut self,
        city: &City,
        services: &crate::Services,
        origin: &Origin,
        tick: u64,
    ) -> Result<(), String> {
        self.player = origin.player;
        self.aircraft.clone_from(&origin.aircraft);
        self.journey = origin.journey;
        self.motor.manual = origin.manual;
        self.garage.clone_from(&origin.garage);
        if let Some(car) = &origin.motor {
            let i = self.motor.index.ok_or("Missing visitor vehicle")?;
            let id = self.drivers[i].pose.id;
            self.drivers[i].clone_from(car);
            self.drivers[i].pose.id = id;
        }
        if let Journey::Road { driver, .. } | Journey::Waiting { driver, .. } = &mut self.journey {
            let i = if let Some(cab) = &origin.cab {
                let i = self
                    .drivers
                    .iter()
                    .position(|d| {
                        d.model == cab.model && city.vehicles[d.model as usize].stand().is_some()
                    })
                    .ok_or("Missing hired cab")?;
                let id = self.drivers[i].pose.id;
                self.drivers[i].clone_from(cab);
                self.drivers[i].pose.id = id;
                i
            } else {
                self.motor.index.ok_or("Missing driver")?
            };
            *driver = i;
            if let Some(p) = &mut self.player
                && p.parent != 0
            {
                p.parent = self.drivers[i].pose.id;
            }
        }
        // A jump starts a new service day at the requested minute. A
        // timed tram cannot carry its old rider into another trip.
        if let Journey::Tram(trip) = origin.journey {
            self.leave_tram(city, trip);
        }
        if let Journey::Train { train: id, phase } = origin.journey {
            let exit = match phase {
                Transfer::Alighting(_, p) => Some(p),
                _ => None,
            };
            let p = self.player.as_mut().ok_or("Missing rail passenger")?;
            let seat = exit
                .or_else(|| services.ride(city, id))
                .ok_or("Missing train")?;
            (p.x, p.y, p.z) = (seat.x, seat.y, seat.z);
            (p.dx, p.dz, p.speed) = (seat.dx, seat.dz, seat.speed);
            if exit.is_some() {
                p.parent = 0;
                p.action = vehicle_action::FREE;
                self.journey = Journey::Free;
            } else {
                p.parent = id;
                p.action = vehicle_action::RIDING;
                self.journey = Journey::Train {
                    train: id,
                    phase: Transfer::Riding,
                };
            }
        }
        self.validate(city, tick)
    }
}
