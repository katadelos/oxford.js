//! A request stop belongs to the scheduled car. Waiting for the bell
//! never changes its timetable or blocks a second car at a passing loop.
use super::*;
use crate::{direction, services::tram_at};

#[derive(Clone, Copy, Serialize, Deserialize)]
pub(super) struct Trip {
    car: Pose,
    phase: Phase,
}

#[derive(Clone, Copy, Serialize, Deserialize)]
enum Phase {
    Climbing(u64, Pose),
    Seated,
    Requested,
    Descending(u64, Pose),
}

const CROSSING: u64 = 5 * HZ;

impl Trip {
    pub(super) fn valid(self, city: &City, tick: u64, player: Option<Pose>) -> bool {
        player.is_some_and(|p| p.parent == self.car.id)
            && tram_at(city, self.car.id, tick) == Some(self.car)
            && match self.phase {
                Phase::Climbing(start, _) | Phase::Descending(start, _) => {
                    start <= tick && tick - start < CROSSING
                }
                _ => true,
            }
    }
    pub(super) fn request_stop(&mut self) -> bool {
        self.phase = match self.phase {
            Phase::Seated => Phase::Requested,
            Phase::Requested => Phase::Seated,
            _ => return false,
        };
        true
    }
}

// Local X runs towards the team, positive Z to the off side. During
// transfer the visitor point is the eye, as it is in a hired cab.
fn aboard(car: Pose, x: i32, z: i32, y: i32) -> Pose {
    let (a, b) = ahead(car, x);
    let side = |v: i32| (i64::from(v) * i64::from(z) / i64::from(UNIT)) as i32;
    Pose {
        id: PLAYER,
        kind: kind::PLAYER,
        x: a - side(car.dz),
        z: b + side(car.dx),
        y: car.y + y,
        dx: -car.dz,
        dz: car.dx,
        speed: car.speed,
        parent: car.id,
        action: vehicle_action::RIDING,
        ..Pose::default()
    }
}

fn seat(car: Pose) -> Pose {
    // Forward end of the right knifeboard. passengers() leaves this place empty.
    aboard(car, 1945, 262, 4103)
}

fn crossing(car: Pose, street: Pose, t: u64, descending: bool) -> Pose {
    // Rear footboard and the walking line of the eleven winding treads
    // in tramTruck.stair. Cross the top landing before turning forward.
    let points = [
        (
            0,
            Pose {
                y: street.y + 1650,
                ..street
            },
        ),
        (64, aboard(car, -2310, -1440, 1650)),
        (87, aboard(car, -2310, -1020, 2088)),
        (105, aboard(car, -2390, -425, 2394)),
        (127, aboard(car, -2877, -40, 2792)),
        (149, aboard(car, -3151, 92, 3090)),
        (165, aboard(car, -3227, 310, 3489)),
        (184, aboard(car, -3151, 528, 3887)),
        (201, aboard(car, -2877, 660, 4185)),
        (219, aboard(car, -2527, 660, 4583)),
        (278, aboard(car, 1945, 670, 4583)),
        (CROSSING, seat(car)),
    ];
    let t = if descending { CROSSING - t } else { t };
    let i = points.partition_point(|(at, _)| *at < t).max(1);
    let (a, p) = points[i - 1];
    let (b, q) = points[i];
    let blend = |start: i32, end: i32| {
        start + ((end - start) as i64 * (t - a) as i64 / (b - a) as i64) as i32
    };
    let sign = if descending { -1 } else { 1 };
    let (dx, dz) = direction(sign * (q.x - p.x), sign * (q.z - p.z));
    Pose {
        x: blend(p.x, q.x),
        z: blend(p.z, q.z),
        y: blend(p.y, q.y),
        dx,
        dz,
        action: if descending {
            vehicle_action::ALIGHTING
        } else {
            vehicle_action::BOARDING
        },
        ..seat(car)
    }
}

impl Traffic {
    pub(super) fn board_tram(&mut self, city: &City, c: &Command) -> bool {
        let Some(car) = tram_at(city, c.target, c.tick) else {
            return false;
        };
        let Some(p) = self.player else { return false };
        if car.speed != 0
            || p.parent != 0
            || p.y.abs_diff(car.y) > 950
            || distance(car.x - p.x, car.z - p.z) > 9800
        {
            return false;
        }
        let step = aboard(car, -2310, -1440, 0);
        let n = (distance(step.x - p.x, step.z - p.z) / 220).max(1);
        if (1..=n).any(|i| {
            !city.clear(
                p.x + (step.x - p.x) * i / n,
                p.z + (step.z - p.z) * i / n,
                210,
            )
        }) {
            return false;
        }
        self.movement = [0; 4];
        self.journey = Journey::Tram(Trip {
            car,
            phase: Phase::Climbing(c.tick, p),
        });
        true
    }

    // Prefer the nearside flags beside the rear step. At an island or
    // narrow junction search along that kerb before trying the other side.
    fn tram_exit(&self, city: &City, car: Pose) -> Option<Pose> {
        let (x, z) = ahead(car, -2310);
        let widths = city.road_span(x, z, car.dx, car.dz).unwrap_or([3200; 2]);
        for (sign, width) in [(-1, widths[0]), (1, widths[1])] {
            for side in [
                (width + 750).clamp(2250, 10000),
                (width + 350).clamp(2100, 9700),
                2550,
            ] {
                for along in [-2310, -3000, -1650, -3800, -750] {
                    let p = aboard(car, along, sign * side, 0);
                    if !city.clear(p.x, p.z, 300)
                        || self.drivers.iter().any(|d| {
                            let q = d.pose;
                            if (p.x - q.x).abs().max((p.z - q.z).abs()) > 7800 {
                                return false;
                            }
                            city.vehicles[d.model as usize]
                                .footprint(q)
                                .iter()
                                .any(|&[u, r]| {
                                    let (a, b) = ahead(q, u);
                                    distance(p.x - a, p.z - b) < r + 340
                                })
                        })
                    {
                        continue;
                    }
                    let Some([_, _, y]) = city.ground(p.x, p.z, 7500, false) else {
                        continue;
                    };
                    if y.abs_diff(car.y) > 780 {
                        continue;
                    }
                    return Some(Pose {
                        x: p.x,
                        z: p.z,
                        y,
                        dx: car.dx,
                        dz: car.dz,
                        id: PLAYER,
                        kind: kind::PLAYER,
                        ..Pose::default()
                    });
                }
            }
        }
        None
    }

    pub(super) fn leave_tram(&mut self, city: &City, trip: Trip) {
        let car = trip.car;
        // When the service vanishes at its terminus the rails under
        // its last axle are clear even if both pavements are occupied.
        self.player = Some(self.tram_exit(city, car).unwrap_or(Pose {
            id: PLAYER,
            kind: kind::PLAYER,
            x: car.x,
            z: car.z,
            y: car.y,
            dx: car.dx,
            dz: car.dz,
            ..Pose::default()
        }));
        self.detach(city);
    }

    pub(super) fn ride_tram(
        &mut self,
        city: &City,
        mut trip: Trip,
        now: u64,
        events: &mut Vec<Event>,
    ) {
        let id = trip.car.id;
        let Some(car) = tram_at(city, id, now) else {
            self.leave_tram(city, trip);
            events.push(Event::new(now, event::ALIGHTED, id, PLAYER));
            return;
        };
        trip.car = car;
        if matches!(trip.phase, Phase::Requested)
            && car.speed == 0
            && tram_at(city, id, now + CROSSING).is_some_and(|q| q.speed == 0)
            && let Some(exit) = self.tram_exit(city, car)
        {
            trip.phase = Phase::Descending(now, exit);
        }
        let mut rider = seat(car);
        match trip.phase {
            Phase::Climbing(start, from) if now - start < CROSSING => {
                rider = crossing(car, from, now - start, false)
            }
            Phase::Climbing(..) => {
                trip.phase = Phase::Seated;
                events.push(Event::new(now, event::BOARDED, id, PLAYER));
            }
            Phase::Descending(start, exit) => {
                if now - start >= CROSSING {
                    self.player = Some(exit);
                    self.detach(city);
                    events.push(Event::new(now, event::ALIGHTED, id, PLAYER));
                    return;
                }
                rider = crossing(car, exit, now - start, true)
            }
            Phase::Requested => rider.action = vehicle_action::STOP_REQUESTED,
            Phase::Seated => {}
        }
        self.journey = Journey::Tram(trip);
        self.player = Some(rider);
    }
}
