mod capacity;
mod dispatch;
mod duties;
pub(crate) mod engine;
mod flight;
mod freight;
mod garage;
pub(crate) mod incidents;
pub(crate) mod jump;
mod motor;
mod passenger;
mod player;
mod queues;
mod road;
pub mod rules;
mod running;
pub(crate) mod team;
mod tram;
mod wharf;
mod work;
#[cfg(feature = "workshop")]
#[path = "workshop.rs"]
pub mod workshop;
mod yard;
use crate::{
    City, Command, Config, Event, Gate, HZ, Obstacle, PLAYER, Pose, RoadService, Stop, UNIT,
    crossing::GATE, distance, population::Population,
};
use passenger::{Journey, Transfer};
use road::{Track, nearest, place};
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
    shift: [i32; 2],
    pull: [i32; 2],
    passing_until: u64,
    back_until: u64,
    steering: i32,
    team: team::Team,
    engine: engine::Engine,
    signals: running::Signals,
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
        weather: crate::space::RoadWeather,
    ) -> bool {
        let model = &city.vehicles[self.model as usize];
        let before = self.pose;
        let limit = self.wharf_limit(city);
        if limit == 0 {
            self.team.rest(tick);
            return false;
        }
        let conflict = |next| {
            if let Some(id) = blocked(before, next, model) {
                Some(id)
            } else if self.pedestrians && people.enters_stride(city, tick, model, before, next) {
                Some(PLAYER)
            } else {
                None
            }
        };
        if let Track::Freight {
            route,
            slot,
            clock,
            mate,
        } = &mut self.track
        {
            if bits::parked_dray(before.flags) != 0 {
                self.dispatch_dray(city, people, tick + 1);
                return false;
            }
            let road = running::Road::sample(city, before, model, weather);
            if self.blocking == 0 || self.pose.action != 0 {
                let (next, phase, elapsed) = self.team.freight(
                    city,
                    model,
                    before,
                    self.desired,
                    *route,
                    *slot,
                    *clock,
                    self.remainder,
                    tick,
                    &road,
                );
                if let Some(id) = conflict(next) {
                    self.pose.speed = 0;
                    self.desired = 0;
                    self.blocking = id;
                } else {
                    *clock = clock.saturating_add_signed(i64::from(elapsed));
                    self.remainder = phase;
                    self.pose = next;
                    if bits::casks(next.flags) != 0 {
                        self.at = next.travel;
                        if bits::parked_dray(next.flags) == 0 {
                            self.pose.parent = before.parent;
                            self.pose.power = before.power;
                            self.pose.controls = before.controls;
                        } else {
                            *mate = 0;
                        }
                    }
                }
            } else {
                self.pose.speed = 0;
                self.team.rest(tick);
            }
            self.pose.road = road.word;
            return false;
        }
        let mut road = running::Road::sample(city, before, model, weather);
        let (p, len) = self.track.line(city);
        let Some(&end) = len.last() else { return false };
        let v = if limit == i32::MAX {
            self.desired
        } else {
            self.desired.min((limit as i64 * 1820).isqrt() as i32)
        };
        // The path stations include height. Average the grade across
        // the rig so a short survey facet cannot arrest the whole train.
        let lo = len
            .partition_point(|&s| s < self.at - 1300)
            .saturating_sub(1);
        let hi = len
            .partition_point(|&s| s < self.at + 1300)
            .min(len.len() - 1);
        road.grade = (f64::from(p[hi][2] - p[lo][2]) / f64::from((len[hi] - len[lo]).max(1)))
            .clamp(-0.22, 0.22);
        let v = if let Some(e) = &model.power {
            self.engine.step(e, before.speed, v, false, true, &road)
        } else {
            self.team.routed(
                model,
                before,
                self.steering,
                v,
                tick,
                road.grade,
                road.grip,
                road.drag,
            )
        };
        self.pose.road = road.word;
        self.pose.speed = v;
        self.remainder += v;
        let dist = (self.remainder / HZ as i32).clamp(-self.at, (end - self.at).min(limit));
        self.remainder %= HZ as i32;
        self.at += dist;
        if dist == 0 && self.at < end {
            return false;
        }
        let previous = self.pose;
        let shift = self.shift;
        place(&mut self.pose, p, len, self.at);
        // The route datum is the carriage axle. On a bend the horse has
        // already turned by the time the axle reaches the corner.
        if self.pose.kind == kind::CARRIAGE {
            let mut horse = self.pose;
            // Rigid shafts follow the saddle. A four-wheeler follows the
            // kingbolt and lets the forecarriage turn under the box.
            let pivot = model.draft.unwrap().pivot;
            let mut along = self.at + if pivot == 0 { 2910 } else { pivot };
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
        // The straight chord between route nodes can pass well below
        // the crown. Sample again after steering into the passing strip.
        self.pose.y = if self.pose.kind == kind::MOTOR && matches!(self.track, Track::Duty(_)) {
            city.road_level(self.pose.x, self.pose.z, 0)
                .unwrap_or(self.pose.y)
        } else {
            city.vehicle_level(self.pose.x, self.pose.z, self.pose.y)
        };
        road::steer(&mut self.pose, previous.dx, previous.dz, dist);
        // Work out the turn and the actual wheel travel before testing the
        // swing of the shafts. Only the accepted pose commits either.
        let steer = |next: &mut Pose| {
            let a = i64::from(next.x - previous.x);
            let b = i64::from(next.z - previous.z);
            let ds = (((a * a + b * b) * 4).isqrt() + 1) / 2 * i64::from(dist.signum());
            if ds == 0 {
                return;
            }
            next.travel = previous.travel.wrapping_add(ds as i32);
            let cross = i64::from(previous.dx) * i64::from(next.dz)
                - i64::from(previous.dz) * i64::from(next.dx);
            let base = if let Some(rig) = model.draft {
                if rig.pivot == 0 {
                    2910
                } else {
                    rig.pivot - rig.rear
                }
            } else {
                (model.power.as_ref().unwrap().wheelbase * 1000.).round() as i32
            };
            let slope = (cross * i64::from(base) / (ds * 1_000_000_000)).clamp(-720, 720);
            // atan(slope) in milliradians, positive to the driver's right.
            let wheel = (slope * 1_000_000 / (1_000_000 + slope * slope * 3 / 10)) as i32;
            let limit = if model.draft.is_some() {
                ds.abs().min(16) as i32
            } else {
                84
            };
            let angle = self.steering + (wheel - self.steering).clamp(-limit, limit);
            next.flags = bits::pack_model(self.model) | bits::pack_steering(angle);
        };
        steer(&mut self.pose);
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
                let roll = |v: i32| {
                    let n = i64::from(v) * i64::from(dist);
                    ((n + n.signum() * 500_000) / i64::from(UNIT)) as i32
                };
                next.x += roll(next.dx);
                next.z += roll(next.dz);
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
                    let angle = angle.clamp(-400 * dist.abs(), 400 * dist.abs());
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
                // A driver already close to the kerb can still roll
                // back along that edge. Never spend any more shoulder.
                let margin = if dist < 0 && city.road_level(previous.x, previous.z, 780).is_none() {
                    city.road_span(previous.x, previous.z, previous.dx, previous.dz)
                        .map_or(0, |[l, r]| l.min(r).clamp(0, 780))
                } else {
                    780
                };
                let Some(y) = city.road_level(next.x, next.z, margin) else {
                    continue;
                };
                next.y = y;
                steer(&mut next);
                // The escape check measured a straight retreat with the
                // shafts held steady. Unwinding even one steering step at
                // walking start can swing the horse further into contact
                // than the millimetre the wheels have rolled back.
                if angle == 0 && side == 0 {
                    next.flags = previous.flags;
                }
                if conflict(next).is_some()
                    || !model.footprint(next).iter().all(|&[at, r]| {
                        let (x, z) = model.disc(next, at);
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
        self.steering = bits::steering(self.pose.flags);
        if self.at < end {
            return false;
        }
        if matches!(self.track, Track::Duty(_)) && p[0] == p[p.len() - 1] {
            self.at = 0;
            return false;
        }
        if let Track::Wharf { stop, elapsed, .. } = &mut self.track {
            *stop = 0;
            *elapsed = 0;
            self.at = 0;
            return false;
        }
        self.pose.speed = 0;
        self.desired = 0;
        self.route(Track::Standing);
        true
    }
}
#[derive(Serialize, Deserialize)]
pub struct Traffic {
    #[serde(skip)]
    pub(crate) rules: rules::Rules,
    #[cfg(feature = "workshop")]
    #[serde(skip)]
    playback: Option<workshop::Playback>,
    drivers: Vec<Driver>,
    deliveries: Vec<freight::Receipt>,
    yard: Option<yard::Yard>,
    seed: u64,
    #[serde(skip)]
    fleet: Option<work::Fleet>,
    player: Option<Pose>,
    journey: Journey,
    movement: [i32; 4],
    motor: motor::Motor,
    garage: Vec<garage::Condition>,
    weather: crate::space::RoadWeather,
    aircraft: Option<flight::Aircraft>,
    #[serde(skip)]
    grid: Vec<Vec<usize>>,
    #[serde(skip)]
    cells: Vec<usize>,
    #[serde(skip)]
    marks: Vec<usize>,
    #[serde(skip)]
    chain: Vec<usize>,
    #[serde(skip)]
    kerb_contacts: Vec<Vec<usize>>,
}
// Residents in the walking grid reserve whole strides. People on a
// service schedule, passengers at the kerb and riders have explicit discs.
fn kerb_contact(id: u32) -> bool {
    (entity::RESIDENT..BASE).contains(&id)
        || (entity::ACTIVITY..entity::TRAM).contains(&id)
        || (entity::CYCLE..entity::BELL).contains(&id)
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
            .find(|v| v.vehicle == "Witney blanket dray")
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
                        track: Track::Freight {
                            route,
                            slot,
                            clock,
                            mate: 0,
                        },
                        at: 0,
                        pace: r.speed,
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
            }
        }
        let ambient = city.vehicles.iter().filter(|v| v.driving().is_none());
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
        for v in ambient.clone().filter_map(|v| v.stand()) {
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
            if j >= count
                && matches!(
                    v.service,
                    RoadService::Yard(_) | RoadService::Hire(_) | RoadService::Wharf(_)
                )
            {
                continue;
            }
            let mut pose = Pose {
                id: BASE + drivers.len() as u32,
                flags: v.id,
                kind: kind::CARRIAGE,
                ..Pose::default()
            };
            let mut work = None;
            let (track, at, pace) = match v.service {
                RoadService::Drive(_) => unreachable!(),
                RoadService::Hire(stand) => {
                    [pose.x, pose.z] = stand.point;
                    [pose.dx, pose.dz] = stand.axis;
                    if let Some(i) = nearest(&city.road, pose.x, pose.z) {
                        pose.y = city.road.nodes[i].y
                    }
                    (Track::Standing, 0, 0)
                }
                RoadService::Work(_) => {
                    let Some((track, at, assignment)) = fleet.as_mut().unwrap().start(
                        city,
                        config.seed,
                        config.start,
                        &mut pose,
                        v.id,
                        &used,
                    ) else {
                        continue;
                    };
                    let pace = assignment.job.pace;
                    work = Some(assignment);
                    used.insert((pose.x.div_euclid(6400), pose.z.div_euclid(6400)));
                    (track, at, pace)
                }
                RoadService::Yard(duty) => {
                    let path = &city.routes[duty.route as usize];
                    place(&mut pose, &path.points, &path.lengths, path.start);
                    used.insert((pose.x.div_euclid(6400), pose.z.div_euclid(6400)));
                    (Track::Duty(duty.route), path.start, 0)
                }
                RoadService::Wharf(route) => {
                    let line = &city.routes[route as usize];
                    place(&mut pose, &line.points, &line.lengths, 0);
                    used.insert((pose.x.div_euclid(6400), pose.z.div_euclid(6400)));
                    (
                        Track::Wharf {
                            route,
                            stop: 0,
                            elapsed: 0,
                        },
                        0,
                        line.speed,
                    )
                }
                RoadService::Motor(r) => {
                    let path = &city.routes[r as usize];
                    pose.kind = kind::MOTOR;
                    let length = *path.lengths.last().unwrap();
                    let start = path.start as i64 + (j / count) as i64 * 187_723;
                    // Exhausted routes cannot accept a second team in the
                    // last attempted slot. Continue to the next route instead.
                    let Some(at) = (0..64).find_map(|trial| {
                        let at = ((start + trial * 73_599) % length as i64) as i32;
                        place(&mut pose, &path.points, &path.lengths, at);
                        let a = pose.x.div_euclid(6400);
                        let b = pose.z.div_euclid(6400);
                        if (a - 1..=a + 1).all(|u| (b - 1..=b + 1).all(|v| !used.contains(&(u, v))))
                        {
                            return Some(at);
                        }
                        None
                    }) else {
                        continue;
                    };
                    used.insert((pose.x.div_euclid(6400), pose.z.div_euclid(6400)));
                    place(&mut pose, &path.points, &path.lengths, at);
                    (Track::Duty(r), at, path.speed)
                }
            };
            pose.y = city.vehicle_level(pose.x, pose.z, pose.y);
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
            rules: rules::Rules::default(),
            #[cfg(feature = "workshop")]
            playback: None,
            yard,
            drivers,
            deliveries: Vec::new(),
            fleet,
            seed: config.seed,
            weather: crate::space::RoadWeather::new(&config.weather),
            motor,
            garage: Vec::new(),
            aircraft: flight::Aircraft::new(city),
            movement: [0; 4],
            player: None,
            journey: Journey::Free,
            grid: Vec::new(),
            cells: Vec::new(),
            marks: Vec::new(),
            chain: Vec::new(),
            kerb_contacts: Vec::new(),
        }
    }
    pub fn validate(&self, c: &City, tick: u64) -> Result<(), String> {
        self.flight_valid(c)?;
        if !self.deliveries.iter().all(|receipt| receipt.valid(c, tick)) {
            return Err("Invalid brewery receipt".into());
        }
        if let Some(yard) = &self.yard {
            yard.validate(c, &self.drivers)?;
        }
        if !self.valid_passenger(c, tick)
            || self
                .movement
                .iter()
                .any(|v| v.unsigned_abs() > crate::protocol::walk_speed::FAST)
        {
            return Err("Invalid attachment or player motion".into());
        }
        if !self.motor.valid(c, &self.drivers)
            || self.garage.iter().any(|g| !g.valid(c, tick))
            || self.drivers.iter().any(|d| {
                d.model as usize >= c.vehicles.len()
                    || !d.team.valid() || !d.engine.valid(&c.vehicles[d.model as usize])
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
                        Track::Wharf { route, stop, elapsed } => {
                            c.routes.get(*route as usize).is_none_or(|r| {
                                !matches!(c.vehicles[d.model as usize].service, RoadService::Wharf(i) if i == *route)
                                    || *stop > r.stops.len()
                                    || *elapsed > r.stops.get(*stop).map_or(0, |s| s.wait)
                                    || d.at > *r.lengths.last().unwrap()
                            })
                        }
                        Track::Freight { route, slot, clock, mate } => {
                            *clock > crate::MAX_TICK
                                || (*mate == 0) != (d.pose.parent == 0)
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

        self.movement = [0; 4];
        if let Some(p) = self.player.as_mut() {
            p.parent = 0;
            p.action = vehicle_action::FREE;
            p.speed = 0;
        }
        if let Some(j) = std::mem::take(&mut self.journey).driver() {
            let d = &mut self.drivers[j];
            let vehicle = &city.vehicles[d.model as usize];
            d.pose.action = vehicle_action::FREE;
            if self.motor.index == Some(j) {
                if self.motor.manual {
                    d.pose.speed = 0
                }
                d.held = 0;
                d.blocking = 0;
                d.pose.parent = 0;
                d.engine.park();
                self.motor.stop()
            } else if let Some(home) = vehicle.stand().map(|s| s.point)
                && let Some(mut path) = self
                    .fleet
                    .as_ref()
                    .and_then(|f| f.network.trip(city, d.pose, home[0], home[1]))
            {
                let y = path.points.last().unwrap()[2];
                path.add([home[0], home[1], y]);
                d.route(Track::Trip(path));
            }
        }
    }
    fn hail(&mut self, c: &City, cmd: &Command) -> bool {
        let Some(p) = self.player else { return false };
        if cmd.value < 0 || cmd.value as usize > c.seats.len() {
            return false;
        }
        let Some(fleet) = &self.fleet else {
            return false;
        };
        let spec = cmd
            .value
            .checked_sub(1)
            .and_then(|k| c.seats.get(k as usize));
        let available = self.drivers.iter().enumerate().filter_map(|(j, d)| {
            let v = &c.vehicles[d.model as usize];
            if v.stand().is_none()
                || spec.is_some_and(|s| s.kind != v.vehicle)
                || cmd.target != 0 && cmd.target != d.pose.id
            {
                return None;
            }
            Some((j, d.pose))
        });
        let Some((j, trip)) = fleet.network.request(c, p.x, p.z, available, &self.drivers) else {
            return false;
        };
        let driver = &mut self.drivers[j];
        if let Some(pt) = trip.points.last()
            && distance(pt[0] - p.x, pt[1] - p.z) > 14_000
        {
            return false;
        }
        self.journey = Journey::Waiting {
            driver: j,
            destination: None,
        };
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
                if matches!(self.journey, Journey::Free) =>
            {
                self.flight_command(city, c, events)
            }
            _ if self.flying() => false,
            command::DRIVE
            | command::CHAUFFEUR
            | command::BRAKE
            | command::STEER
            | command::HORN
            | command::LAMPS
            | command::SIGNAL
            | command::GEAR
            | command::CLUTCH
            | command::CRANK
            | command::SERVICE
                if !matches!(self.journey, Journey::Train { .. } | Journey::Tram(_)) =>
            {
                self.motor_command(city, c)
            }
            command::WALK if !matches!(self.journey, Journey::Road { .. }) => self.walk(c),
            command::BOARD if c.target >= entity::TRAM && matches!(self.journey, Journey::Free) => {
                self.board_tram(city, c)
            }
            command::BOARD
                if c.target >= entity::TRAIN && matches!(self.journey, Journey::Free) =>
            {
                let Some(p) = self.player.as_mut() else {
                    return false;
                };
                if services.board(city, c.target, p).is_none() {
                    return false;
                }
                self.movement = [0; 4];
                self.journey = Journey::Train {
                    train: c.target,
                    phase: Transfer::Boarding(c.tick + 2 * HZ),
                };
                p.parent = c.target;
                true
            }
            command::ALIGHT => match self.journey {
                Journey::Tram(ref mut trip) => trip.request_stop(),
                Journey::Train {
                    train,
                    phase: Transfer::Riding,
                } => {
                    let Some(mut platform) = services.alight(city, train) else {
                        return false;
                    };
                    platform.action = vehicle_action::ARRIVED;
                    self.journey = Journey::Train {
                        train,
                        phase: Transfer::Alighting(c.tick + 2 * HZ, platform),
                    };
                    true
                }
                Journey::Road {
                    driver,
                    phase: Transfer::Riding,
                } if self.motor.manual
                    || self.drivers[driver].pose.action == vehicle_action::ARRIVED =>
                {
                    self.leave_vehicle(city, driver, c.tick)
                }
                _ => false,
            },
            command::HAIL if matches!(self.journey, Journey::Free) => self.hail(city, c),
            command::BOOK | command::BOARD => {
                let Journey::Waiting {
                    ref mut destination,
                    ..
                } = self.journey
                else {
                    return false;
                };
                let Some(i) = nearest(&city.road, c.x, c.z) else {
                    return false;
                };
                let n = &city.road.nodes[i];
                if distance(n.x - c.x, n.z - c.z) > 100_000 {
                    return false;
                }
                *destination = Some((c.x, c.z));
                true
            }
            command::CANCEL if matches!(self.journey, Journey::Waiting { .. }) => {
                self.detach(city);
                true
            }
            _ => false,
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
        let Some(i) = self.journey.driver() else {
            let verb = if motor { command::DRIVE } else { command::HAIL };
            return (!pending.iter().any(|c| c.verb == verb)).then_some("lost");
        };
        let d = &self.drivers[i];
        if motor != (self.motor.index == Some(i)) || stop.id != 0 && stop.id != d.pose.id {
            return Some("lost");
        }
        match (stop.kind.as_str(), d.pose.action) {
            (_, _)
                if matches!(
                    self.journey,
                    Journey::Road {
                        phase: Transfer::Alighting(..),
                        ..
                    }
                ) =>
            {
                Some("lost")
            }
            (event::CAB_READY, vehicle_action::PICKUP)
            | (event::CAB_ARRIVED | event::MOTOR_ARRIVED, vehicle_action::ARRIVED) => {
                Some("matched")
            }
            (event::CAB_READY, vehicle_action::APPROACH) => None,
            (event::CAB_READY, _) => Some("lost"),
            _ if d.held >= 60 * HZ => Some(event::BLOCKED),
            _ if d.pose.action == vehicle_action::PICKUP
                && matches!(
                    self.journey,
                    Journey::Waiting {
                        destination: None,
                        ..
                    }
                )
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

    fn decisions(&mut self, city: &City, tick: u64, people: &Population, obstacles: &[Obstacle]) {
        self.index_traffic();
        for j in 0..self.drivers.len() {
            #[cfg(feature = "workshop")]
            if self.drivers[j].pose.action == vehicle_action::FREE
                && self.playback.as_ref().is_some_and(|r| r.has(j))
            {
                continue;
            }
            let d = &self.drivers[j];
            if matches!(d.track, Track::Standing) || self.journey.boarding(j) || d.boarding_fare() {
                continue;
            }
            let p = d.pose;
            if p.kind == kind::DRAY && bits::parked_dray(p.flags) != 0 {
                continue;
            }
            let (cx, cz) = ahead(p, 1450);
            self.drivers[j].pedestrians = people.occupied(city, tick - 1, cx, cz, 6200);
            let d = &self.drivers[j];
            if self.retreat(city, tick, people, j) {
                let driver = &mut self.drivers[j];
                driver.desired = -750;
                driver.blocking = 0;
                continue;
            }
            if d.yielding(tick) {
                self.drivers[j].desired = 0;
                self.drivers[j].blocking = 0;
                continue;
            }
            let (x, z) = ahead(p, queues::nose(p));
            let mut hold = 0;
            let mut room = CELL;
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
                        let parked = matches!(self.drivers[other].track, Track::Standing)
                            || q.kind == kind::DRAY
                                && bits::casks(q.flags) != 0
                                && (q.action != 0 || bits::parked_dray(q.flags) != 0)
                            || self.journey.boarding(other);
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
                        } else if !parked && align < 740000 && gap >= -3000 {
                            // A horse can reach a crossing well before the
                            // axle. Leave room to turn even if the two lane
                            // centrelines just miss one another at a merge.
                            let rig = motor::Parked {
                                pose: q,
                                model: &city.vehicles[self.drivers[other].model as usize],
                            };
                            let clearance = rig.room(p, &city.vehicles[d.model as usize]);
                            if clearance < room && clearance < 5500 {
                                room = clearance;
                                hold = q.id;
                            }
                        }
                        // On a narrow street two approaching teams both draw to their
                        // near side. Pass parked teams on the unobstructed side.
                        if parked
                            && side.abs() < 3200
                            && gap > -11500
                            && gap < 11900
                            && gap.abs() < closest
                            && tick >= d.back_until
                            && d.passing_until <= tick + 2 * HZ
                            && let Some(goal) = self.pass_parked(city, tick, people, j, other)
                        {
                            pull = Some(goal);
                            closest = gap.abs();
                        } else if !parked
                            && align < -740000
                            && gap > -queues::nose(p) - 2400
                            && gap < 11400
                            && gap.abs() < closest
                            && tick >= d.back_until
                            && d.passing_until <= tick
                        {
                            // Measure separation on a common axis. On a curve,
                            // two different tangents can otherwise make both teams
                            // choose the same strip of roadway.
                            let (u, v) = crate::direction(p.dx - q.dx, p.dz - q.dz);
                            let [sx, sz] = self.drivers[other].shift;
                            let cross = (q.x - sx - p.x + d.shift[0]) as i64 * v as i64
                                - (q.z - sz - p.z + d.shift[1]) as i64 * u as i64;
                            let actual = i64::from(q.x - p.x) * i64::from(v)
                                - i64::from(q.z - p.z) * i64::from(u);
                            // Once abreast, hold the side already taken until
                            // the rear wheels clear. The route lines themselves
                            // can cross underneath the two passing vehicles.
                            let abreast = gap < 3500
                                && actual.abs() > 1_300_000_000
                                && (d.shift != [0; 2] || [sx, sz] != [0; 2]);
                            let cross = if abreast { actual } else { cross };
                            let sign = if cross > 0 { -1 } else { 1 };
                            // Use the existing lane separation. A team already
                            // near the kerb may need only a few more inches.
                            let separation = (cross.unsigned_abs() / UNIT as u64) as i32;
                            // A routined dray cannot leave the delivery
                            // line. Its neighbour takes the whole offset.
                            let offset = (self.rules.passing_separation - separation).max(0)
                                / if q.kind == kind::DRAY { 1 } else { 2 };
                            let shift =
                                |n: i32| (n as i64 * sign * offset as i64 / UNIT as i64) as i32;
                            let base = if abreast { d.shift } else { [0; 2] };
                            let vector = [base[0] + shift(v), base[1] + shift(-u)];
                            let (u, v) = (x + vector[0] - d.shift[0], z + vector[1] - d.shift[1]);
                            if offset > 0
                                && distance(vector[0], vector[1]) <= 2650
                                && city.road_level(u, v, 990).is_some()
                                && city.clear(u, v, 1040)
                                && !people.occupied(city, tick - 1, u, v, 1200)
                            {
                                pull = Some(vector);
                                closest = gap.abs();
                            } else if abreast {
                                pull = Some(base);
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
                            self.rules.following_gap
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
            let body = crate::population::Body::new(&city.vehicles[d.model as usize], p, false);
            // The horse is already round the bend before the bed turns
            // into a loading bay. Measure clearance to the yard hands
            // from its actual head and in the direction of the shafts.
            let mut lead = body;
            let (head_x, head_z) = if p.kind == kind::DRAY && bits::casks(p.flags) != 0 {
                let rig = &city.vehicles[d.model as usize];
                let (u, v) = rig.disc(p, queues::nose(p));
                let (a, b) = ahead(p, rig.draft.unwrap().pivot);
                (lead.dx, lead.dz) = crate::direction(u - a, v - b);
                (u, v)
            } else {
                (x, z)
            };
            for o in obstacles {
                if o.id < GATE {
                    // Give the scheduled car and its horses priority. The
                    // distances below are measured from this team's nose.
                    let (a, b) = (o.x - head_x, o.z - head_z);
                    if a.abs().max(b.abs()) <= CELL && o.at_level(p.y) {
                        let (along, across) = lead.local(a, b);
                        let gap = along - o.radius - 450;
                        if along > 0 && across.abs() < body.width + o.radius && gap < room {
                            room = gap;
                            hold = o.id;
                        }
                    }
                    continue;
                }
                let gate = &city.gates[(o.id - GATE) as usize];
                let (u, v) = ahead(p, if p.kind == kind::MOTOR { 3500 } else { 5600 });
                if !inside(gate, x, z, 560) && inside(gate, u, v, 560) {
                    room = 0;
                    hold = o.id
                }
            }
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
                        && self.journey.driver() != Some(j)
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
                    || hold == entity::AIRCRAFT
                    || kerb_contact(hold)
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
            // A driver's temperament is consistent from one meeting to
            // the next. Cautious drivers leave more time to gather pace.
            let spirit = ((p.id.wrapping_mul(2654435761) >> 24) as i32 - 128) / 8;
            let mut pace = d.pace.min(p.speed.max(0) + self.rules.pull_away + spirit);
            if let Track::Trip(path) = &d.track {
                // Leave enough road to come to rest at the step. Do not
                // brake for intermediate waypoints or through services.
                let left = path.lengths.last().copied().unwrap_or(0) - d.at;
                pace = pace.min((i64::from(left.max(0)) * 2000).isqrt() as i32 + 80);
            }
            // A parked body or the edge of a turning team can sit in
            // the braking margin even though the wheels have a clear
            // line past it. Edge out under the per-tick swept checks.
            if room <= 0
                && (pull.is_some() || d.passing_until > tick)
                && (d.held >= HZ || (1..=450).contains(&p.speed))
                && (kerb_contact(hold)
                    || self
                        .queue_index(hold)
                        .is_some_and(|i| i < self.drivers.len()))
                && !matches!(d.track, Track::Freight { .. })
            {
                room = 45;
            }
            let speed = if self.motor.index == Some(j)
                && room == CELL
                && d.pose.action == vehicle_action::CHAUFFEUR
            {
                self.chauffeur_speed(city, d, pace)
            } else {
                pace.min(queues::safe_speed(p, room, self.rules))
            };
            let driver = &mut self.drivers[j];
            if let Some(offset) = pull.filter(|offset| {
                tick >= driver.back_until
                    && (*offset != driver.pull || tick + HZ >= driver.passing_until)
            }) {
                driver.pull = offset;
                driver.passing_until = tick + (if request_pass { 10 } else { 4 }) * HZ;
            } else if tick >= driver.passing_until {
                driver.pull = [0; 2]
            }
            driver.anticipate(city, tick, room);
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
        obstacles: &[Obstacle],
        weather: &str,
        events: &mut Vec<Event>,
    ) {
        self.stow(now);
        self.weather.step(weather);
        self.walk_step(city, now, people, obstacles);
        self.flight_step(city, now, people, events);
        self.motor_step(city, now, people, obstacles, events);
        if now % PERIOD == 1 {
            if !self.drivers.is_empty() {
                self.work(city, now)
            }
            self.decisions(city, now, people, obstacles);
            self.warn_teams(city, now);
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
        // A bicycle or a passenger can move between driving decisions.
        // Test their current discs every tick, including when backing.
        self.kerb_contacts.resize_with(self.drivers.len(), Vec::new);
        for nearby in &mut self.kerb_contacts {
            nearby.clear();
        }
        for (k, o) in obstacles.iter().enumerate() {
            if !kerb_contact(o.id) {
                continue;
            }
            let (x, z) = (o.x.div_euclid(CELL), o.z.div_euclid(CELL));
            for col in x - 1..=x + 1 {
                for row in z - 1..=z + 1 {
                    for &i in &self.grid[bucket(col, row)] {
                        let p = self.drivers[i].pose;
                        if p.x.abs_diff(o.x).max(p.z.abs_diff(o.z)) <= 7500 && o.at_level(p.y) {
                            self.kerb_contacts[i].push(k);
                        }
                    }
                }
            }
        }
        for j in 0..self.drivers.len() {
            let (earlier, rest) = self.drivers.split_at_mut(j);
            let (d, later) = rest.split_first_mut().unwrap();
            #[cfg(feature = "workshop")]
            if self.playback.as_ref().is_some_and(|r| r.apply(j, d)) {
                continue;
            }
            let model = &city.vehicles[d.model as usize];
            if matches!(d.track, Track::Standing) || self.journey.boarding(j) || d.boarding_fare() {
                if self.motor.index != Some(j) || !self.motor.manual || !self.journey.riding(j) {
                    if model.draft.is_some() {
                        d.team.rest(now);
                    } else if model.power.is_some() && now % HZ == 0 {
                        d.engine.cool(HZ);
                    }
                    d.publish(model, now, d.pose.road);
                }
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
                for &k in &self.kerb_contacts[j] {
                    let o = obstacles[k];
                    for &[at, r] in model.footprint(after) {
                        let (x, z) = model.disc(after, at);
                        let gap = distance(x - o.x, z - o.z);
                        if gap < r + o.radius {
                            let (u, v) = model.disc(before, at);
                            if gap < distance(u - o.x, v - o.z) {
                                return Some(o.id);
                            }
                        }
                    }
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
            let before = d.pose;
            let arrived = d.advance(city, blocked, people, now - 1, self.weather);
            if before.kind == kind::DRAY
                && bits::unloading(before.action) != 0
                && bits::handling_item(before.action) != bits::handling_item(d.pose.action)
            {
                freight::receive(city, before, now, &mut self.deliveries);
            }
            d.publish(model, now, d.pose.road);
            if d.desired == 0 && d.blocking != 0 {
                d.held += 1;
                if d.held == STOP_AFTER {
                    events.push(Event::new(now, event::HELD, d.pose.id, d.blocking))
                }
                if d.held == 60 * HZ && self.journey.driver() == Some(j) {
                    events.push(Event::new(now, event::BLOCKED, d.pose.id, d.blocking))
                }
            } else if d.desired <= 0 || d.pose.speed >= 100 && d.pose.travel != before.travel {
                // On a contested turn two blocked drivers can creep a
                // millimetre each time one offers priority. Keep the wait
                // through that first fraction of a stride. A real start
                // or a deliberate retreat releases it.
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
            if self.journey.driver() != Some(j) {
                continue;
            }
            match self.journey {
                Journey::Waiting { .. } => {
                    d.pose.action = vehicle_action::PICKUP;
                    events.push(Event::new(now, event::CAB_READY, d.pose.id, PLAYER));
                }
                Journey::Road {
                    phase: Transfer::Riding,
                    ..
                } => {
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
        #[cfg(feature = "workshop")]
        if let Some(r) = &mut self.playback {
            r.index += 1
        }
        self.road_passenger(city, now, events);
    }
    pub fn obstacles(&self, city: &City, out: &mut Vec<Obstacle>) {
        for cask in self.pavement_casks() {
            out.push(Obstacle {
                id: cask.id,
                x: cask.x,
                z: cask.z,
                floor: Some(cask.y),
                radius: 256,
                body: None,
            });
        }
        if let Some(yard) = &self.yard {
            yard.obstacles(out);
        }
        if let Some(o) = self.flight_obstacle() {
            out.push(o)
        }
        for (j, d) in self.drivers.iter().enumerate() {
            let p = d.pose;
            // Keep the gap open while the horse takes up the traces.
            // A stop-start signal sends the next walker under its nose.
            let asking = bits::horn(p.controls) != 0
                || d.blocking == PLAYER
                || d.desired > 0
                    && p.speed < 1100
                    && !matches!(d.track, Track::Standing)
                    && !d.boarding_fare()
                    && !self.journey.boarding(j);
            // Let people beside the shafts step clear before a driver
            // trapped nose-to-nose tests the room behind the wheels.
            let backing = d.held >= 2 * HZ
                && d.at >= 1000
                && d.can_back(city)
                && self
                    .queue_index(d.blocking)
                    .and_then(|i| self.drivers.get(i))
                    .is_some_and(|other| other.blocking == p.id);
            let mut body = crate::population::Body::new(
                &city.vehicles[d.model as usize],
                p,
                asking || backing,
            );
            body.backing = backing;
            if p.kind == kind::DRAY
                && bits::casks(p.flags) != 0
                && bits::handling_item(p.action) != 0
            {
                d.skids(body, out);
            }
            let (x, z) = ahead(p, body.centre);
            out.push(Obstacle {
                id: p.id,
                floor: Some(p.y),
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
                floor: Some(p.y),
                body: None,
                x: p.x,
                z: p.z,
                radius: 285,
            })
        }
    }
    pub fn inspect(&self, city: &City, id: u32) -> Option<Value> {
        if let Some(data) = self.flight_inspect(id) {
            return Some(data);
        }
        let d = self.drivers.iter().find(|d| d.pose.id == id)?;
        if let Some(delivery) = d.delivery(city, &self.deliveries) {
            return Some(delivery);
        }
        Some(
            json!({"id":id,"pose":d.pose,"rpm":bits::rpm(d.pose.power),"gear":bits::gear(d.pose.power),"effort":bits::effort(d.pose.power),"heat":bits::heat(d.pose.controls),"wear":bits::wear(d.pose.controls),"surface":bits::surface(d.pose.road),"wet":bits::wet(d.pose.road),"held":d.held,"blocking":d.blocking,"model":d.model,"position":d.at,"appointment":d.work.as_ref().map(|w|json!({"purpose":w.job.purpose,"roadNode":w.job.node,"completed":w.completed,"departure":w.departure,"destination":if let Track::Trip(path)=&d.track {path.points.last().copied()} else {Some([d.pose.x,d.pose.z,d.pose.y])}})),"desired":d.desired,"shift":d.shift,"pull":d.pull}),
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
            "motor":self.motor.index.map(|i|self.drivers[i].pose.id),"cab":self.journey.driver().map(|j|self.drivers[j].pose.id),"player":self.player})
    }
    pub fn attachment(&self) -> u32 {
        self.player.map_or(0, |p| p.parent)
    }
    pub fn sample(&self, mut push: impl FnMut(Pose)) {
        for p in self.pavement_casks() {
            push(p)
        }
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
