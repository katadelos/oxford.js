//! A regular can book a return from the pub. Other travellers hail a cab
//! on their walk and finish on foot from the destination pavement.
use super::*;
use crate::{Traffic, UNIT, direction, protocol::entity};

#[derive(Clone, Copy, Serialize, Deserialize)]
enum Phase {
    Booked,
    Waiting(u64),
    Boarding(u64),
    Riding,
    Alighting(u64),
}

#[derive(Serialize, Deserialize)]
pub(super) struct Fare {
    pub id: u32,
    pub pose: Pose,
    driver: usize,
    phase: Phase,
    pickup: Point,
    dropoff: u32,
}

// Keep the transfer on the near side of the shafts and out of gates. The
// footway and the road are separate graphs and need not share a surface.
fn clear_kerb(city: &City, cab: Pose, p: Point) -> bool {
    let (x, z) = (p.x - cab.x, p.z - cab.z);
    let left =
        (i64::from(x) * i64::from(cab.dz) - i64::from(z) * i64::from(cab.dx)) / i64::from(UNIT);
    let gap = crate::distance(x, z);
    if left < 1000 || gap > 11500 || (p.y - cab.y).abs() > 550 {
        return false;
    }
    let n = gap / 220 + 1;
    (1..=n).all(|i| city.clear(cab.x + x * i / n, cab.z + z * i / n, 230))
}

impl State {
    pub(super) fn meet_cab(&mut self, id: u32, now: u64) -> bool {
        let Some(fare) = self.fares.iter_mut().find(|f| f.id == id) else {
            return false;
        };
        self.people[id as usize - 1].slot = CAB;
        fare.phase = Phase::Waiting(now);
        true
    }

    fn book_cab(&mut self, city: &City, now: u64, traffic: &mut Traffic) {
        let call = self
            .regulars
            .iter()
            .filter_map(|&id| {
                let p = &self.people[id as usize - 1];
                let v = p.visit.as_ref()?;
                if p.slot != NONE
                    || p.place != v.node
                    || p.stage != v.stage + 1
                    || p.next().action != plans::HOME
                    || p.wake <= now
                    || p.wake > now + 115 * HZ
                    || self
                        .fares
                        .iter()
                        .any(|f| self.people[f.id as usize - 1].place == v.node)
                {
                    return None;
                }
                // A long walk and a late, unsteady departure favour taking a cab.
                let from = point(city, v.node);
                let walk = from.distance(point(city, p.home));
                let chance = 23 + 12 * v.unsteady + u32::from(walk > 480_000) * 12;
                (walk > 145_000
                    && plans::draw(u64::from(p.pattern) ^ now.div_euclid(DAY), id, 222) % 100
                        < chance)
                    .then_some((p.wake, id))
            })
            .min();
        let Some((_, id)) = call else { return };
        let pickup = self.people[id as usize - 1].place;
        let p = point(city, pickup);
        let Some((driver, _)) = traffic.cab_to(city, now, p.x, p.z, None, |cab| {
            clear_kerb(city, cab, p).then_some(pickup)
        }) else {
            return;
        };
        self.fares.push(Fare {
            id,
            driver,
            phase: Phase::Booked,
            pickup: p,
            dropoff: NONE,
            pose: Pose {
                id,
                kind: kind::RESIDENT,
                action: plans::HOME,
                x: p.x,
                y: p.y,
                z: p.z,
                ..Pose::default()
            },
        });
    }

    // Take over at the end of a committed outdoor step. The pavement
    // node is also where the traveller can resume walking if the cab
    // cannot reach them. Keep both the street grid and calendar in sync.
    fn hail(&mut self, city: &City, index: &mut Index, now: u64, traffic: &mut Traffic) {
        let slot = (now % BUCKETS as u64) as usize;
        let call = index.wheel[slot]
            .iter()
            .filter_map(|&id| {
                let p = &self.people[id as usize - 1];
                let j = &self.journeys[p.slot as usize];
                if j.indoor
                    || j.hold != Hold::Clear
                    || j.motion.step == 0
                    || p.accompanied()
                    || p.patrol.is_some()
                    || p.shift.is_some()
                    || p.order.is_some()
                    || p.role == Role::Pupil
                {
                    return None;
                }
                let leg = p.next();
                let node = *j.path.get(j.cursor.checked_sub(1)? as usize)?;
                let at = j.motion.b;
                if !matches!(leg.action, plans::HOME | plans::WORK | plans::ERRAND)
                    || node & DOOR != 0
                    || city.walk.nodes[node as usize].kind != "street"
                    || at.distance(point(city, node)) > 1500
                {
                    return None;
                }
                let walk = at.distance(point(city, leg.destination));
                // The propensity belongs to the journey. A walker does not
                // change their mind on every successive piece of pavement.
                let choice = plans::draw(u64::from(p.pattern), id, p.trips);
                let chance = 12 + 18 * u32::from(self.wet) + 15 * u32::from(walk > 1_500_000);
                if walk < 550_000
                    || choice % 100 >= chance
                    || city.road_level(at.x, at.z, 400).is_some()
                {
                    return None;
                }
                Some((choice, id, node, leg.action))
            })
            .min();
        let Some((_, id, node, action)) = call else {
            return;
        };
        let j = &self.journeys[self.people[id as usize - 1].slot as usize];
        let pickup = j.motion.b;
        let Some((driver, _)) = traffic.cab_to(city, now, pickup.x, pickup.z, None, |cab| {
            clear_kerb(city, cab, pickup).then_some(node)
        }) else {
            return;
        };
        self.fares.push(Fare {
            id,
            driver,
            phase: Phase::Waiting(now),
            pickup,
            dropoff: NONE,
            pose: Pose {
                id,
                kind: kind::RESIDENT,
                action,
                x: pickup.x,
                y: pickup.y,
                z: pickup.z,
                travel: j.motion.travel(now).min(i32::MAX as u64) as i32,
                ..Pose::default()
            },
        });
        index.wheel[slot].retain(|&other| other != id);
        self.leave_walk(id, index);
        let p = &mut self.people[id as usize - 1];
        p.slot = CAB;
        p.place = node;
    }
}

impl Fare {
    pub fn waiting_since(&self) -> Option<u64> {
        match self.phase {
            Phase::Waiting(since) => Some(since),
            _ => None,
        }
    }

    pub fn activity(&self) -> &'static str {
        match self.phase {
            Phase::Booked => "cab_booked",
            Phase::Waiting(_) => "waiting_for_cab",
            Phase::Boarding(_) => "boarding_cab",
            Phase::Riding => "riding_cab",
            Phase::Alighting(_) => "alighting_cab",
        }
    }

    pub fn cab_id(&self) -> u32 {
        entity::VEHICLE + self.driver as u32
    }

    fn transfer(&mut self, p: Point, seat: Pose, pace: u16, elapsed: u64) -> bool {
        // The passenger first walks to the step, then climbs across the
        // short remaining distance. Reverse that path when setting down.
        let scale = |d: i32| (i64::from(d) * 930 / i64::from(UNIT)) as i32;
        let step = Point {
            x: seat.x + scale(seat.dz),
            z: seat.z - scale(seat.dx),
            y: seat.y - 1940,
        };
        let inside = Point {
            x: seat.x,
            z: seat.z,
            y: seat.y - 1560,
        };
        let walk = u64::from(p.distance(step)) * HZ / u64::from(pace) + 1;
        let climb = HZ;
        let end = walk + climb;
        let leaving = matches!(self.phase, Phase::Alighting(_));
        let t = if leaving {
            end.saturating_sub(elapsed)
        } else {
            elapsed.min(end)
        };
        let (from, to, progress, duration) = if t < walk {
            (p, step, t, walk)
        } else {
            (step, inside, t - walk, climb)
        };
        let at = from.lerp(to, progress as u32, duration as u32);
        let sign = if leaving { -1 } else { 1 };
        (self.pose.dx, self.pose.dz) = direction(sign * (to.x - from.x), sign * (to.z - from.z));
        let travelled = crate::distance(self.pose.x - at.x, self.pose.z - at.z);
        self.pose.parent = 0;
        self.pose.speed = travelled * HZ as i32;
        self.pose.travel = self.pose.travel.saturating_add(travelled);
        (self.pose.x, self.pose.y, self.pose.z) = (at.x, at.y, at.z);
        elapsed >= end
    }

    fn advance(
        &mut self,
        city: &City,
        graph: &Network,
        traffic: &mut Traffic,
        p: &Resident,
        now: u64,
    ) -> bool {
        let (seat, stopped) = traffic.fare_seat(city, self.driver).unwrap();
        if matches!(self.phase, Phase::Booked | Phase::Waiting(_)) {
            (self.pose.dx, self.pose.dz) = direction(seat.x - self.pose.x, seat.z - self.pose.z);
            let Phase::Waiting(since) = self.phase else {
                return true;
            };
            if !stopped {
                return now < since + 90 * HZ;
            }
            let destination = routing::access(city, p.next().destination);
            let to = point(city, destination);
            let Some((_, dropoff)) =
                traffic.cab_to(city, now, to.x, to.z, Some(self.driver), |cab| {
                    // A rear court may share a wall with another street. Only
                    // accept a pavement linked to the actual door by a short walk.
                    graph
                        .catchment(city, destination, 85_000)
                        .into_iter()
                        .enumerate()
                        .filter(|&(_, metres)| metres != u32::MAX)
                        .filter_map(|(i, walk)| {
                            let node = i as u32;
                            let at = point(city, node);
                            clear_kerb(city, cab, at).then(|| {
                                (
                                    walk + 3 * crate::distance(at.x - cab.x, at.z - cab.z) as u32,
                                    node,
                                )
                            })
                        })
                        .min()
                        .map(|(_, node)| node)
                })
            else {
                return false;
            };
            self.dropoff = dropoff;
            self.phase = Phase::Boarding(now);
        }
        if let Phase::Boarding(start) = self.phase {
            if !self.transfer(self.pickup, seat, p.pace, now - start) {
                return true;
            }
            traffic.depart_cab(self.driver);
            self.phase = Phase::Riding;
            // The stop observed above may still be the pickup.
        } else if matches!(self.phase, Phase::Riding) && stopped {
            self.phase = Phase::Alighting(now);
        }
        if let Phase::Alighting(start) = self.phase {
            return !self.transfer(point(city, self.dropoff), seat, p.pace, now - start);
        }
        self.pose = Pose {
            x: seat.x,
            y: seat.y,
            z: seat.z,
            dx: seat.dx,
            dz: seat.dz,
            parent: seat.id,
            speed: seat.speed,
            ..self.pose
        };
        true
    }
}

impl Population {
    // A fare leaves the walking grid at the kerb. Keep the person
    // visible to passing traffic until seated and again on alighting.
    pub(crate) fn cab_obstacles(&self, out: &mut Vec<Obstacle>) {
        for f in &self.state.fares {
            if matches!(
                f.phase,
                Phase::Waiting(_) | Phase::Boarding(_) | Phase::Alighting(_)
            ) {
                out.push(Obstacle {
                    id: f.id,
                    x: f.pose.x,
                    z: f.pose.z,
                    floor: Some(f.pose.y),
                    radius: 285,
                    body: None,
                });
            }
        }
    }

    pub(super) fn visiting_pose(&self, city: &City, tick: u64, id: u32) -> Option<Pose> {
        if self.state.people[id as usize - 1].slot == CAB {
            self.state.fares.iter().find(|f| f.id == id).map(|f| f.pose)
        } else {
            self.pub_pose(city, tick, id)
        }
    }

    pub(crate) fn cab_fares(&mut self, city: &City, now: u64, traffic: &mut Traffic) {
        self.index(city);
        let s = &mut self.state;
        let index = self.index.get_mut().unwrap();
        if now % (15 * HZ) == 0 {
            s.book_cab(city, now, traffic);
        }
        if now % (HZ / 2) == 0 {
            s.hail(city, index, now, traffic);
        }
        if s.fares.is_empty() {
            return;
        }
        let graph = &index.graph;
        s.fares.retain_mut(|fare| {
            let p = &mut s.people[fare.id as usize - 1];
            if fare.advance(city, graph, traffic, p, now) {
                fare.pose.flags =
                    p.profile
                        .flags(p.pace, s.wet && fare.pose.parent == 0, p.pattern)
                        | bits::pack_unsteady(if fare.pose.parent == 0 {
                            p.unsteady(now)
                        } else {
                            0
                        });
                return true;
            }
            traffic.release_cab(fare.driver, now);
            if fare.dropoff != NONE {
                p.place = fare.dropoff;
                s.cab_trips += 1;
            }
            p.slot = ROUTING;
            s.requests.push_back(fare.id);
            false
        });
    }

    pub(crate) fn validate_fares(&self, city: &City, traffic: &Traffic) -> Result<(), String> {
        let s = &self.state;
        for (i, f) in s.fares.iter().enumerate() {
            if f.id == 0
                || f.id as usize > s.people.len()
                || f.pose.id != f.id
                || traffic.fare_seat(city, f.driver).is_none()
                || s.fares[..i]
                    .iter()
                    .any(|other| other.driver == f.driver || other.id == f.id)
            {
                return Err("Invalid cab booking".into());
            }
            let p = &s.people[f.id as usize - 1];
            if (matches!(f.phase, Phase::Booked)
                && p.visit.as_ref().is_none_or(|v| v.node != p.place))
                || p.place as usize >= city.walk.nodes.len()
                || f.pickup.distance(point(city, p.place)) > 1500
                || p.slot
                    != if matches!(f.phase, Phase::Booked) {
                        NONE
                    } else {
                        CAB
                    }
                || match f.phase {
                    Phase::Booked => f.dropoff != NONE,
                    Phase::Waiting(t) => t > s.tick || f.dropoff != NONE,
                    Phase::Boarding(t) | Phase::Alighting(t) if t > s.tick => true,
                    _ => f.dropoff as usize >= city.walk.nodes.len(),
                }
            {
                return Err("Invalid cab passenger".into());
            }
        }
        Ok(())
    }
}
