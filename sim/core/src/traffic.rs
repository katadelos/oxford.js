mod dispatch;
mod duties;
mod flight;
mod garage;
pub(crate) mod jump;
mod motor;
mod player;
mod queues;
mod road;
mod work;
mod yard;
use crate::{
    City, Command, Config, Event, Gate, HZ, Obstacle, PLAYER, Pose, Stop, UNIT, crossing::GATE,
    distance, population::Population,
};
use road::{Search, Track, nearest, place};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};

use crate::protocol::{
    bits, command, entity, entity::VEHICLE as BASE, event, kind, vehicle_action,
};
const CELL: i32 = 12_000;
const BINS: usize = 8192;
const PERIOD: u64 = 6;
const STOP_AFTER: u64 = 15 * HZ;
#[derive(Clone, Serialize, Deserialize)]
struct Driver {
    pose: Pose,
    track: Track,
    work: Option<work::Work>,
    model: u32,
    at: i32,
    pace: i32,
    remainder: i32,
    held: u64,
    blocking: u32,
    boarding: u64,
    shift: [i32; 2],
    pull: [i32; 2],
    passing_until: u64,
    back_until: u64,
    steering: i32,
    /// The steering decision lasts until the next fixed street update.
    desired: i32,
    /// The next six ticks need detailed wheel-to-stride clearance.
    pedestrians: bool,
}
impl Driver {
    fn route(&mut self, track: Track) {
        self.track = track;
        self.at = 0;
        self.desired = 0;
        self.shift = [0; 2];
        self.pull = [0; 2];
        self.passing_until = 0;
        self.back_until = 0;
        self.remainder = 0;
        self.held = 0;
        self.blocking = 0;
    }
    fn advance(
        &mut self,
        city: &City,
        blocked: impl Fn(Pose, Pose, &crate::Vehicle) -> Option<u32>,
        people: &Population,
        tick: u64,
    ) -> bool {
        let model = &city.vehicles[self.model as usize];
        let before = self.pose;
        let conflict = |next| {
            if let Some(id) = blocked(before, next, model) {
                Some(id)
            } else if self.pedestrians && people.enters_stride(city, tick, model, before, next) {
                Some(PLAYER)
            } else {
                None
            }
        };
        if let Track::Freight { route, slot, clock } = &mut self.track {
            if self.blocking == 0 || self.pose.action != 0 {
                let next = crate::services::routines::dray(city, *route, *slot, *clock + 1);
                if let Some(id) = conflict(next) {
                    self.pose.speed = 0;
                    self.desired = 0;
                    self.blocking = id;
                    return false;
                }
                *clock += 1;
                self.pose = next
            } else {
                self.pose.speed = 0
            }
            return false;
        }
        let (p, len) = self.track.line(city);
        let Some(&end) = len.last() else { return false };
        let v = self.desired;
        self.pose.speed = v;
        self.remainder += v;
        let dist = (self.remainder / HZ as i32).clamp(-self.at, end - self.at);
        self.remainder %= HZ as i32;
        self.at += dist;
        if dist == 0 && self.at < end && (self.shift == self.pull || self.pose.kind == kind::MOTOR)
        {
            return false;
        }
        let previous = self.pose;
        let shift = self.shift;
        place(&mut self.pose, p, len, self.at);
        // The route datum is the carriage axle. On a bend the horse has
        // already turned by the time the axle reaches the corner.
        if self.pose.kind == kind::CARRIAGE {
            let mut horse = self.pose;
            let mut along = self.at + 2910;
            if along > end && p.first() == p.last() {
                along -= end;
            }
            place(&mut horse, p, len, along.min(end));
            let (x, z) = (horse.x - self.pose.x, horse.z - self.pose.z);
            if x.abs().max(z.abs()) > 180 {
                (self.pose.dx, self.pose.dz) = crate::direction(x, z);
            }
        }
        if self.shift != [0; 2] || self.pull != [0; 2] {
            // Aim the horse or front wheels into the passing strip. Let the
            // rear axle follow in proportion to forward travel, never slide
            // the entire team sideways while it is stopped.
            let mut offset = self.shift;
            let mut aim = [0; 2];
            for k in 0..2 {
                let d = (self.pull[k] - self.shift[k]).clamp(-1450, 1450);
                aim[k] = d;
                let delta = (d * dist.abs() + d.signum() * 1550) / 3100;
                offset[k] += if d.abs() < 40 {
                    d.clamp(-dist.abs() / 12, dist.abs() / 12)
                } else {
                    delta
                };
            }
            if self.shift == offset
                || city.clear(self.pose.x + offset[0], self.pose.z + offset[1], 1060)
            {
                self.shift = offset;
                let turn = if dist < 0 { -1 } else { 1 };
                (self.pose.dx, self.pose.dz) = crate::direction(
                    self.pose.dx * 31 / 10 + turn * aim[0] * 1000,
                    self.pose.dz * 31 / 10 + turn * aim[1] * 1000,
                );
            }
            self.pose.x += self.shift[0];
            self.pose.z += self.shift[1];
        }
        // A sampled motor itinerary can follow the ground beneath a raised
        // road. Use the same carriageway as the teams sharing that lane.
        if self.pose.kind == kind::MOTOR
            && matches!(self.track, Track::Duty(_))
            && let Some(y) = city.road_level(self.pose.x, self.pose.z, 0)
        {
            self.pose.y = y;
        }
        road::steer(&mut self.pose, previous.dx, previous.dz);
        let mut obstruction = conflict(self.pose);
        // A team tight against a neighbour cannot swing straight back onto
        // the lane's tangent. Roll on the existing bearing first, turning
        // only as far as the actual wheels and horse have room to move.
        if obstruction.is_some() && dist != 0 && v.abs() <= 1400 {
            let base = (self.pose.x - self.shift[0], self.pose.z - self.shift[1]);
            for (angle, side) in [
                (0, 0),
                (-7000, 0),
                (7000, 0),
                (-12000, -1),
                (12000, 1),
                (0, -1),
                (0, 1),
            ] {
                let mut next = previous;
                (next.x, next.z) = ahead(previous, dist);
                if side != 0 {
                    let k = side * (dist.abs() + 1) / 2;
                    let shift = |v: i32| {
                        let n = i64::from(v) * i64::from(k);
                        ((n + n.signum() * 500_000) / i64::from(UNIT)) as i32
                    };
                    next.x -= shift(next.dz);
                    next.z += shift(next.dx);
                }
                if angle != 0 {
                    (next.dx, next.dz) = crate::direction(
                        previous.dx
                            - (i64::from(angle) * i64::from(previous.dz) / i64::from(UNIT)) as i32,
                        previous.dz
                            + (i64::from(angle) * i64::from(previous.dx) / i64::from(UNIT)) as i32,
                    );
                }
                let offset = [next.x - base.0, next.z - base.1];
                if distance(offset[0], offset[1]) > 2650.max(distance(shift[0], shift[1])) {
                    continue;
                }
                let Some(y) = city.road_level(next.x, next.z, 780) else {
                    continue;
                };
                next.y = y;
                if conflict(next).is_some()
                    || !model.footprint(next).iter().all(|&[at, r]| {
                        let (x, z) = ahead(next, at);
                        city.clear(x, z, r)
                    })
                {
                    continue;
                }
                self.pose = next;
                self.shift = offset;
                obstruction = None;
                break;
            }
        }
        if let Some(id) = obstruction {
            self.pose = previous;
            self.pose.speed = 0;
            self.shift = shift;
            self.at -= dist;
            self.remainder = 0;
            self.desired = 0;
            self.blocking = id;
            return false;
        }
        // Wheel rotation and gait follow the ground actually covered through
        // the bend. The nominal route station may travel farther than the axle.
        let (a, b) = (
            (self.pose.x - previous.x) as i64,
            (self.pose.z - previous.z) as i64,
        );
        let ds = (((a * a + b * b) * 4).isqrt() + 1) / 2 * dist.signum() as i64;
        self.pose.travel = self.pose.travel.wrapping_add(ds as i32);
        if ds != 0 {
            let cross =
                previous.dx as i64 * self.pose.dz as i64 - previous.dz as i64 * self.pose.dx as i64;
            let base = if self.pose.kind == kind::MOTOR {
                2600
            } else {
                2100
            };
            let slope = (cross * base / (ds * 1_000_000_000)).clamp(-720, 720);
            // atan(slope) in milliradians, positive to the driver's right.
            let wheel = (slope * 1_000_000 / (1_000_000 + slope * slope * 3 / 10)) as i32;
            self.steering += (wheel - self.steering).clamp(-84, 84)
        }
        if self.at < end {
            return false;
        }
        if matches!(self.track, Track::Duty(_)) && p[0] == p[p.len() - 1] {
            self.at = 0;
            return false;
        }
        self.pose.speed = 0;
        self.desired = 0;
        self.route(Track::Standing);
        true
    }
}
#[derive(Default, Serialize, Deserialize, PartialEq, Eq, Clone, Copy)]
enum Fare {
    #[default]
    Free,
    Approach,
    Pickup,
    Boarding,
    Riding,
    Arrived,
    Alighting,
}
#[derive(Serialize, Deserialize)]
pub struct Traffic {
    drivers: Vec<Driver>,
    yard: Option<yard::Yard>,
    seed: u64,
    #[serde(skip)]
    fleet: Option<work::Fleet>,
    player: Option<Pose>,
    exit: Option<[i32; 3]>,
    movement: [i32; 4],
    motor: motor::Motor,
    aircraft: Option<flight::Aircraft>,
    train: Option<(u32, u64, Option<Pose>)>,
    cab: Option<usize>,
    destination: Option<(i32, i32)>,
    fare: Fare,
    #[serde(skip)]
    grid: Vec<Vec<usize>>,
    #[serde(skip)]
    cells: Vec<usize>,
    #[serde(skip)]
    marks: Vec<usize>,
    #[serde(skip)]
    chain: Vec<usize>,
}
fn bucket(i: i32, j: i32) -> usize {
    (((i as u32).wrapping_mul(73856093) ^ (j as u32).wrapping_mul(19349663)) as usize) & (BINS - 1)
}
fn ahead(p: Pose, d: i32) -> (i32, i32) {
    (
        p.x + (p.dx as i64 * d as i64 / UNIT as i64) as i32,
        p.z + (p.dz as i64 * d as i64 / UNIT as i64) as i32,
    )
}
fn inside(g: &Gate, x: i32, z: i32, margin: i32) -> bool {
    let (u, v) = g.local(x, z);
    u.abs() < g.reach + margin && v.abs() < g.width / 2 + margin
}
impl Traffic {
    pub fn new(city: &City, config: &Config, visitor: Option<&jump::Origin>) -> Self {
        let mut drivers = Vec::new();
        let mut motor = motor::Motor::default();
        let parked = (config.scenario != "crossing")
            .then(|| motor::Motor::parked(city))
            .flatten();
        let mut freight = Vec::new();
        if let Some(carrier) = city
            .vehicles
            .iter()
            .find(|v| v.vehicle == "carrier" && !v.parked)
        {
            for (i, r) in city
                .routes
                .iter()
                .enumerate()
                .filter(|(_, r)| r.kind == "dray")
            {
                for slot in 0..r.count {
                    let clock = config.start;
                    let route = i as u32;
                    let pose = crate::services::routines::dray(city, route, slot, clock);
                    freight.push(Driver {
                        pose,
                        model: carrier.id,
                        work: None,
                        track: Track::Freight { route, slot, clock },
                        at: 0,
                        pace: r.speed,
                        remainder: 0,
                        held: 0,
                        blocking: 0,
                        boarding: 0,
                        shift: [0; 2],
                        pull: [0; 2],
                        passing_until: 0,
                        back_until: 0,
                        steering: 0,
                        desired: 0,
                        pedestrians: true,
                    })
                }
            }
        }
        let ambient = city.vehicles.iter().filter(|v| v.driving.is_none());
        let count = ambient.clone().count();
        let size = if config.scenario == "crossing" {
            0
        } else if config.scenario == "morning-rush" {
            (2000 - usize::from(parked.is_some())).saturating_sub(freight.len())
        } else {
            count
        };
        let mut fleet = (size > 0).then(|| work::Fleet::new(city));
        let mut used = std::collections::HashSet::new();
        if let Some(visitor) = visitor {
            for p in visitor.occupied() {
                used.insert((p.x.div_euclid(6400), p.z.div_euclid(6400)));
            }
        }
        for v in ambient.clone().filter(|v| v.route.is_none()) {
            used.insert((v.point[0].div_euclid(6400), v.point[1].div_euclid(6400)));
        }
        for d in freight.iter().chain(parked.iter()) {
            used.insert((d.pose.x.div_euclid(6400), d.pose.z.div_euclid(6400)));
        }
        for (j, v) in ambient.cycle().enumerate() {
            if drivers.len() == size || j > size * 3 {
                break;
            }
            // The stress population can repeat through routes, never
            // reserved berths or their single-track approaches.
            if j >= count && v.parked {
                continue;
            }
            let mut pose = Pose {
                id: BASE + drivers.len() as u32,
                flags: v.id,
                kind: kind::CARRIAGE,
                x: v.point[0],
                z: v.point[1],
                dx: v.axis[0],
                dz: v.axis[1],
                ..Pose::default()
            };
            let mut work = None;
            let (track, at, pace) = if !v.parked
                && v.route
                    .is_some_and(|i| city.routes[i as usize].kind == "cart")
            {
                let Some((track, at, assignment)) =
                    fleet
                        .as_mut()
                        .unwrap()
                        .start(city, config.seed, &mut pose, v.id, &used)
                else {
                    continue;
                };
                let pace = assignment.job.pace;
                work = Some(assignment);
                used.insert((pose.x.div_euclid(6400), pose.z.div_euclid(6400)));
                (track, at, pace)
            } else if let Some(r) = v.route {
                let path = &city.routes[r as usize];
                if path.kind == "motor" {
                    pose.kind = kind::MOTOR
                }
                let length = *path.lengths.last().unwrap();
                let start = path.start as i64 + (j / count) as i64 * 187_723;
                // Exhausted routes cannot accept a second team in the
                // last attempted slot. Continue to the next route instead.
                let Some(at) = (0..64).find_map(|trial| {
                    let at = ((start + trial * 73_599) % length as i64) as i32;
                    place(&mut pose, &path.points, &path.lengths, at);
                    let a = pose.x.div_euclid(6400);
                    let b = pose.z.div_euclid(6400);
                    if (a - 1..=a + 1).all(|u| (b - 1..=b + 1).all(|v| !used.contains(&(u, v)))) {
                        return Some(at);
                    }
                    None
                }) else {
                    continue;
                };
                used.insert((pose.x.div_euclid(6400), pose.z.div_euclid(6400)));
                place(&mut pose, &path.points, &path.lengths, at);
                (Track::Duty(r), at, path.speed)
            } else {
                if j >= count {
                    continue;
                }
                if let Some(i) = nearest(&city.road, pose.x, pose.z) {
                    pose.y = city.road.nodes[i].y
                }
                (Track::Standing, 0, 0)
            };
            drivers.push(Driver {
                pose,
                model: v.id,
                track,
                work,
                at,
                pace,
                remainder: 0,
                held: 0,
                blocking: 0,
                boarding: 0,
                shift: [0; 2],
                pull: [0; 2],
                passing_until: 0,
                back_until: 0,
                steering: 0,
                desired: 0,
                pedestrians: true,
            });
        }
        if let Some(mut d) = parked {
            motor.index = Some(drivers.len());
            d.pose.id = BASE + drivers.len() as u32;
            drivers.push(d)
        }
        drivers.append(&mut freight);
        let yard = yard::Yard::new(city, config.start, &mut drivers);
        Self {
            yard,
            drivers,
            fleet,
            seed: config.seed,
            motor,
            aircraft: flight::Aircraft::new(city),
            train: None,
            movement: [0; 4],
            player: None,
            exit: None,
            cab: None,
            destination: None,
            fare: Fare::Free,
            grid: Vec::new(),
            cells: Vec::new(),
            marks: Vec::new(),
            chain: Vec::new(),
        }
    }
    pub fn validate(&self, c: &City) -> Result<(), String> {
        self.flight_valid(c)?;
        if let Some(yard) = &self.yard {
            yard.validate(c, &self.drivers)?;
        }
        if self.cab.is_some() != (self.fare != Fare::Free)
            || self.exit.is_some() != (self.fare == Fare::Alighting)
            || self.train.is_some() && self.cab.is_some()
            || self.player.is_none() && (self.train.is_some() || self.cab.is_some())
            || self.movement.iter().any(|v| v.unsigned_abs() > 5000)
        {
            return Err("Invalid attachment or player motion".into());
        }
        if !self.motor.valid(self.drivers.len())
            || self.motor.index.is_some_and(|i| {
                c.vehicles
                    .get(self.drivers[i].model as usize)
                    .is_none_or(|v| v.driving.is_none())
            })
            || self.cab.is_some_and(|i| i >= self.drivers.len())
            || self.exit.is_some()
                && self
                    .cab
                    .is_some_and(|i| !(1..=2 * HZ).contains(&self.drivers[i].boarding))
            || self.drivers.iter().any(|d| {
                d.model as usize >= c.vehicles.len()
                    || d.work.as_ref().is_some_and(|w| {
                        w.job.node >= c.road.nodes.len()
                            || w.job.pace <= 0
                            || w.job.pace > 10000
                            || w.job.dwell > 3600 * HZ
                            || w.completed > crate::MAX_TICK
                            || !matches!(d.track, Track::Standing | Track::Trip(_))
                    })
                    || d.at < 0
                    || d.pace.unsigned_abs() > 100000
                    || d.desired.unsigned_abs() > 100000
                    || d.remainder.unsigned_abs() >= HZ as u32
                    || match &d.track {
                        Track::Duty(r) => {
                            *r as usize >= c.routes.len()
                                || c.routes[*r as usize]
                                    .lengths
                                    .last()
                                    .is_none_or(|&l| d.at > l)
                        }
                        Track::Freight { route, slot, clock } => {
                            *clock > crate::MAX_TICK
                                || c.routes
                                    .get(*route as usize)
                                    .is_none_or(|r| r.kind != "dray" || *slot >= r.count)
                        }
                        Track::Trip(p) => !p.valid() || d.at > *p.lengths.last().unwrap(),
                        Track::Standing => d.at != 0,
                    }
            })
        {
            return Err("Invalid driver route".into());
        }
        Ok(())
    }
    pub fn gate_occupied(&self, g: &Gate) -> bool {
        self.player
            .is_some_and(|p| p.parent == 0 && inside(g, p.x, p.z, 560))
            || self.drivers.iter().any(|d| {
                let p = d.pose;
                if (p.x - g.x).abs().max((p.z - g.z).abs()) > g.reach + g.width + 7000 {
                    return false;
                }
                (0..=4).any(|i| {
                    let (x, z) = ahead(p, i * 1000);
                    inside(g, x, z, 1000)
                })
            })
    }
    fn detach(&mut self, city: &City) {
        self.flight_detach();
        self.exit = None;
        self.train = None;
        self.movement = [0; 4];
        if let Some(p) = self.player.as_mut() {
            p.parent = 0;
            p.action = vehicle_action::FREE;
            p.speed = 0;
        }
        if let Some(j) = self.cab.take() {
            let d = &mut self.drivers[j];
            let home = city.vehicles[d.model as usize].point;
            d.boarding = 0;
            d.pose.action = vehicle_action::FREE;
            if self.motor.index == Some(j) {
                if self.motor.manual {
                    d.pose.speed = 0
                }
                d.held = 0;
                d.blocking = 0;
                d.pose.parent = 0;
                self.motor.stop()
            } else if let Some(search) = Search::to(&city.road, home[0], home[1])
                && let Some((_, start)) = search.origin(&city.road, d.pose)
            {
                let mut path = search.path(&city.road, d.pose, start);
                path.add([home[0], home[1], city.road.nodes[start].y]);
                d.route(Track::Trip(path));
            }
        }
        self.fare = Fare::Free;
        self.destination = None;
    }
    fn hail(&mut self, c: &City, cmd: &Command) -> bool {
        let Some(p) = self.player else { return false };
        if self.cab.is_some() || cmd.value < 0 || cmd.value as usize > c.seats.len() {
            return false;
        }
        let Some(search) = Search::to(&c.road, p.x, p.z) else {
            return false;
        };
        let spec = cmd
            .value
            .checked_sub(1)
            .and_then(|k| c.seats.get(k as usize));
        let Some((_, j, start)) = self
            .drivers
            .iter()
            .enumerate()
            .filter_map(|(j, d)| {
                let v = &c.vehicles[d.model as usize];
                if !v.parked
                    || self.yard.as_ref().is_some_and(|y| y.owns(j))
                    || spec.is_some_and(|s| s.kind != v.vehicle)
                    || cmd.target != 0 && cmd.target != d.pose.id
                {
                    return None;
                }
                let (cost, i) = search.origin(&c.road, d.pose)?;
                Some((cost, j, i))
            })
            .min()
        else {
            return false;
        };
        let driver = &mut self.drivers[j];
        let trip = search.cab_path(c, driver.pose, start);
        if let Some(pt) = trip.points.last()
            && distance(pt[0] - p.x, pt[1] - p.z) > 14_000
        {
            return false;
        }
        self.cab = Some(j);
        self.fare = Fare::Approach;
        driver.pace = 3100;
        driver.route(Track::Trip(trip));
        driver.pose.action = vehicle_action::APPROACH;
        true
    }
    pub fn command(
        &mut self,
        city: &City,
        services: &crate::Services,
        people: &Population,
        c: &Command,
        events: &mut Vec<Event>,
    ) -> bool {
        match c.verb.as_str() {
            command::DRIVE if c.value != 0 => {
                c.value > 0 && self.select_vehicle(city, people, c) && self.motor_command(city, c)
            }
            command::RELOCATE => self.relocate(city, c, events),
            command::LAND | command::FLY | command::PILOT
                if self.cab.is_none() && self.train.is_none() =>
            {
                self.flight_command(city, c, events)
            }
            _ if self.flying() => false,
            command::DRIVE | command::CHAUFFEUR | command::BRAKE | command::STEER
                if self.train.is_none() =>
            {
                self.motor_command(city, c)
            }
            command::WALK if self.fare != Fare::Boarding => self.walk(c),
            command::BOARD
                if c.target >= entity::TRAIN && self.cab.is_none() && self.train.is_none() =>
            {
                let Some(p) = self.player.as_mut() else {
                    return false;
                };
                if services.board(city, c.target, p).is_none() {
                    return false;
                }
                self.movement = [0; 4];
                self.train = Some((c.target, c.tick + 2 * HZ, None));
                p.parent = c.target;
                true
            }
            command::ALIGHT if self.train.is_some() => {
                let Some((train, until, None)) = self.train else {
                    return false;
                };
                if c.tick <= until {
                    return false;
                }
                let Some(platform) = services.alight(city, train) else {
                    return false;
                };
                self.train = Some((train, c.tick + 2 * HZ, Some(platform)));
                true
            }
            command::HAIL if self.train.is_none() => self.hail(city, c),
            command::BOOK | command::BOARD
                if matches!(self.fare, Fare::Pickup | Fare::Approach) =>
            {
                let Some(i) = nearest(&city.road, c.x, c.z) else {
                    return false;
                };
                let n = &city.road.nodes[i];
                if distance(n.x - c.x, n.z - c.z) > 100_000 {
                    return false;
                }
                self.destination = Some((c.x, c.z));
                true
            }
            command::ALIGHT
                if self.fare == Fare::Arrived || self.motor.manual && self.fare == Fare::Riding =>
            {
                self.leave_vehicle(city)
            }
            command::CANCEL if matches!(self.fare, Fare::Pickup | Fare::Approach) => {
                self.detach(city);
                true
            }
            _ => false,
        }
    }
    pub fn ride(
        &mut self,
        city: &City,
        services: &crate::Services,
        now: u64,
        events: &mut Vec<Event>,
    ) {
        let Some((train, until, exit)) = self.train else {
            return;
        };
        let Some(p) = self.player.as_mut() else {
            return;
        };
        let Some(to) = exit.or_else(|| services.ride(city, train)) else {
            return;
        };
        let left = until.saturating_sub(now).max(1) as i32;
        p.x += (to.x - p.x) / left;
        p.y += (to.y - p.y) / left;
        p.z += (to.z - p.z) / left;
        p.dx = to.dx;
        p.dz = to.dz;
        p.speed = to.speed;
        p.action = if exit.is_some() {
            vehicle_action::ARRIVED
        } else if now < until {
            vehicle_action::BOARDING
        } else {
            vehicle_action::RIDING
        };
        if now == until {
            events.push(Event::new(
                now,
                if exit.is_some() {
                    event::ALIGHTED
                } else {
                    event::BOARDED
                },
                train,
                PLAYER,
            ));
            if exit.is_some() {
                self.train = None;
                p.parent = 0;
                p.action = vehicle_action::FREE
            }
        }
    }
    pub fn flight_available(&self, id: u32, pending: &[Command]) -> bool {
        self.flight_pose().is_some_and(|p| {
            (id == 0 || p.id == id)
                && (p.action != 0 || pending.iter().any(|c| c.verb == command::FLY))
        })
    }
    pub fn cab_wait(&self, stop: &Stop, pending: &[Command]) -> Option<&'static str> {
        let motor = stop.kind == event::MOTOR_ARRIVED;
        let Some(i) = self.cab else {
            let verb = if motor { command::DRIVE } else { command::HAIL };
            return (!pending.iter().any(|c| c.verb == verb)).then_some("lost");
        };
        let d = &self.drivers[i];
        if motor != (self.motor.index == Some(i)) || stop.id != 0 && stop.id != d.pose.id {
            return Some("lost");
        }
        match (stop.kind.as_str(), self.fare) {
            (event::CAB_READY, Fare::Pickup)
            | (event::CAB_ARRIVED | event::MOTOR_ARRIVED, Fare::Arrived) => Some("matched"),
            (event::CAB_READY, Fare::Approach) => None,
            (event::CAB_READY, _) | (_, Fare::Alighting) => Some("lost"),
            _ if d.held >= 60 * HZ => Some(event::BLOCKED),
            _ if self.fare == Fare::Pickup
                && self.destination.is_none()
                && !pending
                    .iter()
                    .any(|c| matches!(c.verb.as_str(), command::BOARD | command::BOOK)) =>
            {
                Some("input")
            }
            _ if motor
                && self.motor.manual
                && !pending.iter().any(|c| c.verb == command::CHAUFFEUR) =>
            {
                Some("input")
            }
            _ => None,
        }
    }
    // Look for a free lane beside a persistent obstruction. Traffic can
    // queue behind a pedestrian outside the swept area of the new lane.
    fn passing_space(
        &self,
        city: &City,
        tick: u64,
        people: &Population,
        j: usize,
    ) -> Option<[i32; 2]> {
        let d = &self.drivers[j];
        let p = d.pose;
        for offset in [-2300, 2300, -3350, 3350] {
            let shift = |n: i32| (n as i64 * offset / UNIT as i64) as i32;
            let side = [shift(p.dz), shift(-p.dx)];
            let free = [-300, 1500, 3300, 5000, 6700, 8400, 10100]
                .iter()
                .all(|&along| {
                    let (x, z) = ahead(p, along);
                    let (x, z) = (x + side[0] - d.shift[0], z + side[1] - d.shift[1]);
                    if city.road_level(x, z, 950).is_none()
                        || !city.clear(x, z, 950)
                        || people.occupied(city, tick - 1, x, z, 1250)
                        || self
                            .player
                            .is_some_and(|q| q.parent == 0 && distance(x - q.x, z - q.z) < 1300)
                        || self
                            .flight_obstacle()
                            .is_some_and(|o| distance(x - o.x, z - o.z) < o.radius + 1050)
                    {
                        return false;
                    }
                    let (a, b) = (x.div_euclid(CELL), z.div_euclid(CELL));
                    for i in a - 1..=a + 1 {
                        for k in b - 1..=b + 1 {
                            for &other in &self.grid[bucket(i, k)] {
                                let q = self.drivers[other].pose;
                                if other == j || (q.x - x).abs().max((q.z - z).abs()) > 9500 {
                                    continue;
                                }
                                if [0, 1800, 3600, 3600 + q.speed.max(0)].iter().any(|&t| {
                                    let (u, v) = ahead(q, t);
                                    distance(x - u, z - v) < 2200
                                }) {
                                    return false;
                                }
                            }
                        }
                    }
                    true
                });
            if free {
                return Some(side);
            }
        }
        None
    }
    fn index_traffic(&mut self) {
        if self.grid.is_empty() {
            self.grid.resize_with(BINS, Vec::new)
        }
        for k in self.cells.drain(..) {
            self.grid[k].clear()
        }
        for (j, d) in self.drivers.iter().enumerate() {
            let k = bucket(d.pose.x.div_euclid(CELL), d.pose.z.div_euclid(CELL));
            if self.grid[k].is_empty() {
                self.cells.push(k)
            }
            self.grid[k].push(j);
        }
    }

    fn decisions(&mut self, city: &City, tick: u64, people: &Population, gates: &[Obstacle]) {
        self.index_traffic();
        for j in 0..self.drivers.len() {
            let d = &self.drivers[j];
            if self.cab == Some(j) && self.fare == Fare::Boarding {
                continue;
            }
            if matches!(d.track, Track::Standing) {
                continue;
            }
            let p = d.pose;
            let (cx, cz) = ahead(p, 1450);
            self.drivers[j].pedestrians = people.occupied(city, tick - 1, cx, cz, 6200);
            let d = &self.drivers[j];
            if self.retreat(city, tick, people, j) {
                let driver = &mut self.drivers[j];
                driver.desired = -750;
                driver.blocking = 0;
                continue;
            }
            let (x, z) = ahead(p, queues::nose(p));
            let mut hold = 0;
            let mut room = 12_000;
            let mut pull = None;
            let mut closest = i32::MAX;
            for i in x.div_euclid(CELL) - 1..=x.div_euclid(CELL) + 1 {
                for k in z.div_euclid(CELL) - 1..=z.div_euclid(CELL) + 1 {
                    for &other in &self.grid[bucket(i, k)] {
                        if other == j {
                            continue;
                        }
                        let q = self.drivers[other].pose;
                        let a = (q.x - x) as i64;
                        let b = (q.z - z) as i64;
                        if a.abs().max(b.abs()) > CELL as i64 {
                            continue;
                        }
                        if (p.y - q.y).abs() > 2500 {
                            continue;
                        }
                        let side = ((a * p.dz as i64 - b * p.dx as i64) / UNIT as i64) as i32;
                        let gap = ((a * p.dx as i64 + b * p.dz as i64) / UNIT as i64) as i32;
                        let align =
                            (p.dx as i64 * q.dx as i64 + p.dz as i64 * q.dz as i64) / UNIT as i64;
                        let parked = matches!(self.drivers[other].track, Track::Standing);
                        if self.motor.index == Some(other) && parked {
                            let body = motor::Parked {
                                pose: q,
                                model: &city.vehicles[self.drivers[other].model as usize],
                            };
                            let clearance = body.room(p, &city.vehicles[d.model as usize]);
                            if clearance < room {
                                room = clearance;
                                hold = q.id;
                            }
                        }
                        // On a narrow street two approaching teams both draw to their
                        // near side. Pass parked teams on the unobstructed side.
                        if (align < -740000 || parked)
                            && side.abs() < 2780
                            && gap > -4400
                            && gap < 11400
                            && gap.abs() < closest
                            && tick >= d.back_until
                            && d.passing_until <= tick + 2 * HZ
                        {
                            // Measure separation on a common axis. On a curve,
                            // two different tangents can otherwise make both teams
                            // choose the same strip of roadway.
                            let (u, v) = if parked {
                                (p.dx, p.dz)
                            } else {
                                crate::direction(p.dx - q.dx, p.dz - q.dz)
                            };
                            let [sx, sz] = self.drivers[other].shift;
                            let cross = (q.x - sx - p.x + d.shift[0]) as i64 * v as i64
                                - (q.z - sz - p.z + d.shift[1]) as i64 * u as i64;
                            let sign = if cross > 0 { -1 } else { 1 };
                            // Use the existing lane separation. A team already
                            // near the kerb may need only a few more inches.
                            let separation = (cross.unsigned_abs() / UNIT as u64) as i32;
                            let offset = (if parked { 2440 } else { 2870 } - separation).max(0)
                                / if parked { 1 } else { 2 };
                            let shift =
                                |n: i32| (n as i64 * sign * offset as i64 / UNIT as i64) as i32;
                            let vector = [shift(v), shift(-u)];
                            let (u, v) = (x + vector[0] - d.shift[0], z + vector[1] - d.shift[1]);
                            if city.clear(u, v, 1040)
                                && !people.occupied(city, tick - 1, u, v, 1200)
                            {
                                pull = Some(vector);
                                closest = gap.abs();
                            }
                        }
                        // Two teams merging around a bend can each see the other
                        // as being ahead on its own tangent. Compare both rear
                        // axles on their common bisector, so exactly one yields.
                        if !parked && align > 740000 {
                            let lead = (q.x - p.x) as i64 * (p.dx + q.dx) as i64
                                + (q.z - p.z) as i64 * (p.dz + q.dz) as i64;
                            if lead < 0 || lead == 0 && p.id < q.id {
                                continue;
                            }
                        }
                        if gap
                            < (if align > 740000 {
                                -queues::nose(p)
                            } else {
                                -1000
                            })
                            || side.abs()
                                >= if !parked && align > 740_000 {
                                    2640
                                } else {
                                    1910
                                }
                        {
                            continue;
                        }
                        if align < -740000 {
                            let (u, v) = crate::direction(p.dx - q.dx, p.dz - q.dz);
                            let parallel =
                                (q.x - p.x) as i64 * v as i64 - (q.z - p.z) as i64 * u as i64;
                            if parallel.abs() > 2_260_000_000 {
                                continue;
                            }
                        }
                        let clearance = if align < -740000 {
                            queues::nose(q) + 780
                        } else if !parked && align > 740000 {
                            // Leave the leading team room to back out of
                            // a blocked turn, even in a stationary queue.
                            3500
                        } else {
                            1850
                        };
                        if gap - clearance < room {
                            room = gap - clearance;
                            hold = q.id;
                        }
                    }
                }
            }
            for o in gates {
                let gate = &city.gates[(o.id - GATE) as usize];
                let (u, v) = ahead(p, if p.kind == kind::MOTOR { 3500 } else { 5600 });
                if !inside(gate, x, z, 560) && inside(gate, u, v, 560) {
                    room = 0;
                    hold = o.id
                }
            }
            let body = crate::population::Body::new(&city.vehicles[d.model as usize], p, false);
            let (u, v) = ahead(p, body.centre + body.half + 500);
            if room > 0 {
                let gap = people.pedestrian_room(city, tick - 1, p, body);
                if gap < room {
                    room = gap;
                    // A broad stopping margin may remain occupied after
                    // walkers have cleared the wheels. Edge ahead only
                    // under the per-tick swept stride check.
                    if room == 0
                        && d.pedestrians
                        && (d.held >= 3 * HZ || (1..=240).contains(&p.speed))
                    {
                        room = 24;
                    }
                    hold = PLAYER
                }
                if self.player.is_some_and(|a| {
                    a.parent == 0
                        && distance(a.x - u, a.z - v) < body.width + 290
                        && self.cab != Some(j)
                }) {
                    room = 0;
                    hold = PLAYER;
                }
            }
            if let Some(o) = self.flight_obstacle()
                && distance(o.x - u, o.z - v) < o.radius + 1100
            {
                room = 0;
                hold = o.id;
            }
            let request_pass = room <= 0
                && d.held >= 6 * HZ
                && (hold == PLAYER
                    || hold
                        .checked_sub(BASE)
                        .and_then(|v| self.drivers.get(v as usize))
                        .is_some_and(|v| matches!(v.track, Track::Standing)))
                && tick >= d.passing_until
                && (tick / PERIOD) % 20 == (j % 20) as u64
                && hold < GATE
                && !matches!(d.track, Track::Freight { .. });
            if request_pass && let Some(offset) = self.passing_space(city, tick, people, j) {
                pull = Some(offset)
            }
            let driver = &mut self.drivers[j];
            if let Some(offset) =
                pull.filter(|offset| tick >= driver.back_until && *offset != driver.pull)
            {
                driver.pull = offset;
                driver.passing_until = tick + (if request_pass { 10 } else { 4 }) * HZ;
            } else if tick >= driver.passing_until {
                driver.pull = [0; 2]
            }
            let speed = driver
                .pace
                .min(p.speed.max(0) + 145)
                .min((room.max(0) as i64 * 2800).isqrt() as i32)
                .min(room.max(0) * 10);
            driver.desired = speed;
            driver.blocking = if speed == 0 { hold } else { 0 };
        }
        self.reserve_junctions(city, tick);
    }
    pub fn tick(
        &mut self,
        city: &City,
        now: u64,
        people: &Population,
        gates: &[Obstacle],
        events: &mut Vec<Event>,
    ) {
        self.walk_step(city, now, people, gates);
        self.flight_step(city, now, people, events);
        self.motor_step(city, now, people, gates, events);
        if now % PERIOD == 1 {
            if !self.drivers.is_empty() {
                self.work(city, now)
            }
            self.decisions(city, now, people, gates)
        }
        // Review the settled blockers, including contacts detected between
        // decisions. A fresh speed choice can mask the previous refusal.
        if now % HZ == 0 {
            self.index_traffic();
            self.resolve_queues(city, now, people, events)
        }
        if let Some(yard) = &mut self.yard {
            yard.tick(
                city,
                now,
                &mut self.drivers,
                self.player.filter(|p| p.parent == 0),
                events,
            );
        }
        let parked = self.motor.index.and_then(|i| {
            let d = &self.drivers[i];
            matches!(d.track, Track::Standing).then(|| motor::Parked {
                pose: d.pose,
                model: &city.vehicles[d.model as usize],
            })
        });
        if self.grid.is_empty() {
            self.index_traffic();
        }
        for j in 0..self.drivers.len() {
            let (earlier, rest) = self.drivers.split_at_mut(j);
            let (d, later) = rest.split_first_mut().unwrap();
            if matches!(d.track, Track::Standing) {
                continue;
            }
            // The horse can swing into a neighbouring rig even after a
            // clear decision. Test the committed bodies in stable order,
            // including the neighbours which have already advanced.
            let blocked = |before, after, model: &crate::Vehicle| {
                if let Some(car) = parked
                    && car.blocks(before, after, model)
                {
                    return Some(car.pose.id);
                }
                let (x, z) = ahead(after, 1500);
                let (a, b) = (x.div_euclid(CELL), z.div_euclid(CELL));
                let mut hit = u32::MAX;
                for col in a - 1..=a + 1 {
                    for row in b - 1..=b + 1 {
                        for &i in &self.grid[bucket(col, row)] {
                            if i == j {
                                continue;
                            }
                            let other = if i < j {
                                &earlier[i]
                            } else {
                                &later[i - j - 1]
                            };
                            let q = other.pose;
                            if q.id >= hit || (q.x - x).abs().max((q.z - z).abs()) > 10500 {
                                continue;
                            }
                            let (u, v) = ahead(q, 1500);
                            let reach = if q.kind == kind::DRAY || after.kind == kind::DRAY {
                                9100
                            } else {
                                6900
                            };
                            if (x - u).abs().max((z - v).abs()) > reach {
                                continue;
                            }
                            let rig = motor::Parked {
                                pose: q,
                                model: &city.vehicles[other.model as usize],
                            };
                            if rig.blocks(before, after, model) {
                                hit = q.id;
                            }
                        }
                    }
                }
                (hit != u32::MAX).then_some(hit)
            };
            let arrived = d.advance(city, blocked, people, now - 1);
            if d.desired == 0 && d.blocking != 0 {
                d.held += 1;
                if d.held == STOP_AFTER {
                    events.push(Event::new(now, event::HELD, d.pose.id, d.blocking))
                }
                if d.held == 60 * HZ && self.cab == Some(j) {
                    events.push(Event::new(now, event::BLOCKED, d.pose.id, d.blocking))
                }
            } else {
                d.held = 0
            }
            if !arrived {
                continue;
            }
            if let Some(w) = &mut d.work {
                w.completed += 1;
                w.departure = now + w.job.dwell;
                continue;
            }
            if self.cab != Some(j) {
                continue;
            }
            match self.fare {
                Fare::Approach => {
                    self.fare = Fare::Pickup;
                    d.pose.action = vehicle_action::PICKUP;
                    events.push(Event::new(now, event::CAB_READY, d.pose.id, PLAYER));
                }
                Fare::Riding => {
                    self.fare = Fare::Arrived;
                    d.pose.action = vehicle_action::ARRIVED;
                    events.push(Event::new(
                        now,
                        if self.motor.index == Some(j) {
                            event::MOTOR_ARRIVED
                        } else {
                            event::CAB_ARRIVED
                        },
                        d.pose.id,
                        PLAYER,
                    ));
                }
                _ => {}
            }
        }
        let (Some(j), Some(player)) = (self.cab, &mut self.player) else {
            return;
        };
        let d = &mut self.drivers[j];
        if let Some([x, z, y]) = self.exit {
            let left = d.boarding.max(1) as i32;
            player.x += (x - player.x) / left;
            player.z += (z - player.z) / left;
            player.y += (y - player.y) / left;
            d.boarding -= 1;
            if d.boarding == 0 {
                events.push(Event::new(now, event::ALIGHTED, d.pose.id, PLAYER));
                self.detach(city)
            }
            return;
        }
        if self.fare == Fare::Pickup
            && let Some((x, z)) = self.destination
        {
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
                self.destination = None;
                events.push(Event::new(now, event::BLOCKED, d.pose.id, PLAYER));
                return;
            }
            self.movement = [0; 4];
            let Some(search) = Search::to(&city.road, x, z) else {
                return;
            };
            let Some((_, i)) = search.origin(&city.road, d.pose) else {
                self.destination = None;
                events.push(Event::new(now, event::BLOCKED, d.pose.id, 0));
                return;
            };
            let trip = search.cab_path(city, d.pose, i);
            self.destination = None;
            d.boarding = now + (2 * HZ).max(gap as u64 * HZ / 1400);
            self.fare = Fare::Boarding;
            d.pose.action = vehicle_action::BOARDING;
            d.route(Track::Trip(trip));
        }
        if self.fare == Fare::Boarding && now >= d.boarding {
            self.fare = Fare::Riding;
            d.pose.action = vehicle_action::RIDING;
            events.push(Event::new(now, event::BOARDED, d.pose.id, PLAYER));
        }
        if matches!(self.fare, Fare::Riding | Fare::Arrived | Fare::Boarding) {
            let cab = d.pose;
            let seat = if self.motor.index == Some(j) {
                city.vehicles[d.model as usize]
                    .driving
                    .as_ref()
                    .unwrap()
                    .eye
            } else {
                city.seats
                    .iter()
                    .find(|s| s.kind == city.vehicles[d.model as usize].vehicle)
                    .map_or([0, 0, 0], |s| s.seat)
            };
            let (x, z) = ahead(cab, seat[0]);
            let x = x - (cab.dz as i64 * seat[2] as i64 / UNIT as i64) as i32;
            let z = z + (cab.dx as i64 * seat[2] as i64 / UNIT as i64) as i32;
            let left = d.boarding.saturating_sub(now) as i32 + 1;
            player.x += (x - player.x) / left;
            player.z += (z - player.z) / left;
            player.y += (cab.y + seat[1] - player.y) / left;
            player.dx = cab.dx;
            player.dz = cab.dz;
            player.action = cab.action;
            player.speed = cab.speed;
            player.parent = cab.id;
        }
    }
    pub fn obstacles(&self, city: &City, out: &mut Vec<Obstacle>) {
        if let Some(yard) = &self.yard {
            yard.obstacles(out);
        }
        if let Some(o) = self.flight_obstacle() {
            out.push(o)
        }
        for d in &self.drivers {
            let p = d.pose;
            let asking = d.blocking == PLAYER && d.held % (7 * HZ) < 5 * HZ;
            // Let people beside the shafts step clear before a driver
            // trapped nose-to-nose tests the room behind the wheels.
            let backing = d.held >= 2 * HZ
                && d.at >= 1000
                && !matches!(d.track, Track::Standing | Track::Freight { .. })
                && d.blocking
                    .checked_sub(BASE)
                    .and_then(|i| self.drivers.get(i as usize))
                    .is_some_and(|other| other.blocking == p.id);
            let mut body = crate::population::Body::new(
                &city.vehicles[d.model as usize],
                p,
                asking || backing,
            );
            body.backing = backing;
            let (x, z) = ahead(p, body.centre);
            out.push(Obstacle {
                id: p.id,
                x,
                z,
                radius: body.half,
                body: Some(body),
            });
        }
        if let Some(p) = self.player
            && p.parent == 0
        {
            out.push(Obstacle {
                id: PLAYER,
                body: None,
                x: p.x,
                z: p.z,
                radius: 285,
            })
        }
    }
    pub fn inspect(&self, id: u32) -> Option<Value> {
        if let Some(data) = self.flight_inspect(id) {
            return Some(data);
        }
        let d = self.drivers.iter().find(|d| d.pose.id == id)?;
        Some(
            json!({"id":id,"pose":d.pose,"held":d.held,"blocking":d.blocking,"model":d.model,"position":d.at,"appointment":d.work.as_ref().map(|w|json!({"purpose":w.job.purpose,"roadNode":w.job.node,"completed":w.completed,"departure":w.departure,"destination":if let Track::Trip(path)=&d.track {path.points.last().copied()} else {Some([d.pose.x,d.pose.z,d.pose.y])}})),"desired":d.desired,"shift":d.shift,"pull":d.pull}),
        )
    }
    pub fn stats(&self) -> Value {
        json!({"drivers":self.drivers.len(),
           "yard":self.yard.as_ref().map(|y| y.summary(&self.drivers)),
           "working":self.drivers.iter().filter(|d|d.work.is_some()).count(),
           "atStop":self.drivers.iter().filter(|d|d.work.as_ref().is_some_and(|w| w.departure!=0)).count(),
           "completedCalls":self.drivers.iter().filter_map(|d|d.work.as_ref().map(|w|w.completed)).sum::<u64>(),"moving":self.drivers.iter().filter(|d|d.pose.speed>0).count(),
            "blockedByWalker":self.drivers.iter().filter(|d|d.held>=STOP_AFTER&&d.blocking==PLAYER).count(),
            "blockedByRank":self.drivers.iter().filter(|d|d.held>=STOP_AFTER&&d.blocking>=BASE&&self.drivers.get((d.blocking-BASE)as usize).is_some_and(|q|matches!(q.track,Track::Standing))).count(),
            "held":self.drivers.iter().filter(|d|d.held>=STOP_AFTER).count(),
            "motor":self.motor.index.map(|i|self.drivers[i].pose.id),"cab":self.cab.map(|j|self.drivers[j].pose.id),"player":self.player})
    }
    pub fn attachment(&self) -> u32 {
        self.player.map_or(0, |p| p.parent)
    }
    pub fn sample(&self, mut push: impl FnMut(Pose)) {
        if let Some(yard) = &self.yard {
            yard.sample(&self.drivers, &mut push);
        }
        if let Some(p) = self.flight_pose() {
            push(p)
        }
        if let Some(p) = self.player {
            push(p)
        }
        for d in &self.drivers {
            let mut pose = d.pose;
            if matches!(pose.kind, kind::CARRIAGE | kind::MOTOR) {
                // Low half identifies the rig, high half is right steer in mrad.
                pose.flags = bits::pack_model(pose.flags) | bits::pack_steering(d.steering);
            }
            push(pose)
        }
    }
}
