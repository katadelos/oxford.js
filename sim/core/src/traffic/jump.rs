//! Carry only the visitor and their conveyances across a change of clock.
//! This small record is also the starting point for a later session fork.
use super::*;

#[derive(Serialize, Deserialize)]
pub(crate) struct Origin {
    player: Option<Pose>,
    motor: Option<Driver>,
    manual: bool,
    cab: Option<Driver>,
    fare: Fare,
    destination: Option<(i32, i32)>,
    exit: Option<[i32; 3]>,
    aircraft: Option<flight::Aircraft>,
    train: Option<(u32, Option<Pose>)>,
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
            if self.fare != Fare::Alighting && d.boarding > from {
                d.boarding += to - from;
            }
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
        Origin {
            player,
            motor: self.motor.index.map(keep),
            manual: self.motor.manual,
            cab: self.cab.filter(|&i| Some(i) != self.motor.index).map(keep),
            fare: self.fare,
            destination: self.destination,
            exit: self.exit,
            aircraft: self.aircraft.clone(),
            train: self.train.map(|(id, _, exit)| (id, exit)),
        }
    }

    pub(crate) fn resume(
        &mut self,
        city: &City,
        services: &crate::Services,
        origin: &Origin,
    ) -> Result<(), String> {
        self.player = origin.player;
        self.aircraft.clone_from(&origin.aircraft);
        self.fare = origin.fare;
        self.destination = origin.destination;
        self.exit = origin.exit;
        self.motor.manual = origin.manual;
        if let Some(car) = &origin.motor {
            let i = self.motor.index.ok_or("Missing visitor vehicle")?;
            let id = self.drivers[i].pose.id;
            self.drivers[i].clone_from(car);
            self.drivers[i].pose.id = id;
        }
        if self.fare != Fare::Free {
            let i = if let Some(cab) = &origin.cab {
                let i = self
                    .drivers
                    .iter()
                    .position(|d| d.model == cab.model && city.vehicles[d.model as usize].parked)
                    .ok_or("Missing hired cab")?;
                let id = self.drivers[i].pose.id;
                self.drivers[i].clone_from(cab);
                self.drivers[i].pose.id = id;
                i
            } else {
                self.motor.index.ok_or("Missing driver")?
            };
            self.cab = Some(i);
            if let Some(p) = &mut self.player
                && p.parent != 0
            {
                p.parent = self.drivers[i].pose.id;
            }
        }
        if let Some((id, exit)) = origin.train {
            let p = self.player.as_mut().ok_or("Missing rail passenger")?;
            let seat = exit
                .or_else(|| services.ride(city, id))
                .ok_or("Missing train")?;
            (p.x, p.y, p.z) = (seat.x, seat.y, seat.z);
            (p.dx, p.dz, p.speed) = (seat.dx, seat.dz, seat.speed);
            if exit.is_some() {
                p.parent = 0;
                p.action = vehicle_action::FREE;
            } else {
                p.parent = id;
                p.action = vehicle_action::RIDING;
                self.train = Some((id, 0, None));
            }
        }
        self.validate(city)
    }
}
