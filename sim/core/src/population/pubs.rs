//! Give each place at the bar or a table to one local adult with a free
//! interval at home. Their own street journey joins the fitted room path.
use super::demography::Age;
use super::plans::draw;
use super::routing::access;
use super::*;
use crate::protocol::garb;
use crate::services::town::{Handles, bookings};

const MIN: u64 = HZ * 60;

#[derive(Clone, Debug, Serialize, Deserialize)]
pub(super) struct Visit {
    pub node: u32,
    pub unsteady: u32,
    pub stage: u8,
    pub set_off: u64,
    pub travel: u64,
    pub leave: u64,
    pub arrived: u64,
    pub booking: usize,
}

impl Resident {
    pub fn unsteady(&self, tick: u64) -> u32 {
        let Some(v) = &self.visit else { return 0 };
        if self.stage != v.stage + 1 || self.scheduled < v.arrived + 2 * MIN {
            return 0;
        }
        let elapsed = tick.saturating_sub(self.scheduled);
        v.unsteady.saturating_sub((elapsed / (8 * MIN)) as u32)
    }
}

// A resident behind a bar pours only for a counter customer. Index
// both bookings by the same round, so inspection and rendering make
// the same decision independently of order, visibility and camera.
#[derive(Clone, Copy)]
struct Arrival {
    id: u32,
    inside: u64,
}
#[derive(Clone, Copy)]
struct Round {
    start: u64,
    end: u64,
    pair: [Arrival; 2],
}
pub(super) struct Rounds(Vec<Vec<Round>>);

impl Rounds {
    pub(super) fn new(city: &City, state: &State) -> Self {
        let rooms = bookings();
        let mut rounds = vec![Vec::new(); rooms.len()];
        let mut shifts = Vec::new();
        let mut customers = Vec::new();
        for &id in &state.regulars {
            let p = &state.people[id as usize - 1];
            let v = p.visit.as_ref().unwrap();
            let b = &rooms[v.booking];
            if !b.resident_bar() {
                continue;
            }
            let street = point(city, v.node);
            let arrival = Arrival {
                id,
                inside: b.duration((street.x, street.z), p.pace),
            };
            if b.keeper {
                shifts.push((v.booking, arrival));
            } else {
                customers.push((v.booking, arrival));
            }
        }
        for (index, customer) in customers {
            let order = &rooms[index];
            let (take, _) = order.order.unwrap();
            let Some(&(keeper, server)) = shifts.iter().find(|(i, _)| {
                let shift = &rooms[*i];
                shift.name == order.name && shift.start <= order.start && shift.end > take
            }) else {
                continue;
            };
            let round = Round {
                start: order.start,
                end: order.end,
                pair: [customer, server],
            };
            rounds[index].push(round);
            rounds[keeper].push(Round {
                end: round.end + order.clearance(),
                ..round
            });
        }
        Self(rounds)
    }

    fn served(&self, state: &State, index: usize, tick: u64) -> bool {
        let time = tick % DAY;
        let day = tick - time;
        self.0[index].iter().any(|round| {
            if !(round.start..round.end).contains(&time) {
                return false;
            }
            // Allow the couple of seconds between asking and the turn
            // towards the engine. No replay for a missed appointment.
            round.pair.iter().all(|a| {
                let visit = state.people[a.id as usize - 1].visit.as_ref().unwrap();
                visit.arrived > 0
                    && visit.arrived >= day
                    && visit.arrived + a.inside <= day + round.start + 2 * HZ
            })
        })
    }
}

pub(super) fn assign(
    city: &City,
    network: &Network,
    seed: u64,
    people: &mut [Resident],
    zones: &[u32],
    central: bool,
) {
    let appointments = bookings();
    let mut houses = BTreeMap::new();
    for (i, b) in appointments.iter().enumerate() {
        let group = b.allocation_group();
        if central != (group > 0) {
            continue;
        }
        houses
            .entry((group, b.in_yard(), b.route[0]))
            .or_insert_with(Vec::new)
            .push((i, b));
    }
    for ((_, yard, door), mut slots) in houses {
        // The passages to the Turf and Wheatsheaf and the short
        // approach in Alfred Street belong to the footpath graph.
        let node = if yard || central {
            let (x, z) = door;
            city.walk
                .nodes
                .iter()
                .enumerate()
                .filter(|(i, n)| {
                    (n.kind == "walk" || (central && n.kind == "street"))
                        && zones[*i] != NONE
                        && n.x.abs_diff(x) < 7000
                        && n.z.abs_diff(z) < 7000
                })
                .min_by_key(|(_, n)| (n.x - x).pow(2) + (n.z - z).pow(2))
                .map(|(i, _)| i as u32)
        } else {
            routing::entrance(city, door)
        };
        let Some(node) = node else {
            continue;
        };
        // One walk-distance survey per house. A neighbour across an
        // inaccessible college wall can be a very long way off on foot.
        let distances = network.catchment(city, node, 900_000);
        let mut neighbours = Vec::new();
        for (i, p) in people.iter().enumerate() {
            if p.visit.is_some()
                || p.accompanied()
                || p.order.is_some()
                || ((yard || central)
                    && (p.shift.is_some() || !matches!(p.profile.age, Age::Mature | Age::Older)))
                || !matches!(
                    p.role,
                    Role::HomeWorker | Role::Resident | Role::Worker | Role::Student | Role::Don
                )
            {
                continue;
            }
            let home = access(city, p.home);
            let distance = distances[home as usize]
                .saturating_add(point(city, p.home).distance(point(city, home)));
            if (45_000..=900_000).contains(&distance) {
                neighbours.push((i, distance));
            }
        }
        if neighbours.is_empty() {
            continue;
        }
        // Fill shifts first, then the counter and tables in that order.
        slots.sort_by_key(|(_, b)| (!b.staff(), b.order.is_none(), b.start));
        let pavement = point(city, node);
        for (i, b) in slots {
            let first = draw(seed, i as u32, 220) as usize % neighbours.len();
            for offset in 0..neighbours.len() {
                let (j, distance) = neighbours[(first + offset) % neighbours.len()];
                let p = &mut people[j];
                if p.visit.is_some() || p.shift.is_some() || (b.lodge() && p.profile.female) {
                    continue;
                }
                // Fit the shift between the resident's household calls.
                // No second job, missed lecture or doubled-up workday.
                if b.staff() && !matches!(p.role, Role::Resident | Role::HomeWorker) {
                    continue;
                }
                let inside = b.duration((pavement.x, pavement.z), p.pace);
                let travel = u64::from(distance) * HZ / u64::from(p.pace);
                // Allow a little time for turns, crossings and queues.
                let set_off = b.start - travel - inside - (20 * HZ + travel / 14);
                let leave = b.end + inside;
                let Some(stage) = p.free_interval(set_off, leave + travel) else {
                    continue;
                };
                let roll = draw(seed, j as u32 + 1, 221) % 100;
                // Staged variation, not a physiological model. Most walk
                // steadily. Save the pronounced stumble for long sessions.
                let unsteady = match ((b.end - b.start) / MIN, roll) {
                    (70.., 0..=8) => 3,
                    (40.., 0..=22) => 2,
                    (16.., 0..=45) | (_, 0..=11) => 1,
                    _ => 0,
                };
                if b.staff() {
                    p.work = node;
                    p.profile.dress = garb::SHOP;
                    p.profile.variant |= 1;
                }
                p.visit = Some(Box::new(Visit {
                    node,
                    booking: i,
                    unsteady: if b.drinking() { unsteady } else { 0 },
                    stage,
                    set_off,
                    travel,
                    leave,
                    arrived: 0,
                }));
                break;
            }
        }
    }
}

impl Population {
    pub(super) fn sample_pubs(
        &self,
        city: &City,
        tick: u64,
        x: i32,
        z: i32,
        radius: i32,
        out: &mut Vec<Pose>,
    ) {
        let mut handles = Handles::default();
        let near = |p: Pose| {
            Point {
                x: p.x,
                z: p.z,
                y: p.y,
            }
            .within(x, z, radius)
        };
        for &id in &self.state.regulars {
            let Some(p) = self.visiting_pose(city, tick, id) else {
                continue;
            };
            let v = self.state.people[id as usize - 1].visit.as_ref().unwrap();
            let b = &self.index(city).bookings[v.booking];
            if b.keeper {
                handles.observe(b, p);
            }
            if near(p) {
                out.push(p)
            }
        }
        for p in handles.poses(city) {
            if near(p) {
                out.push(p);
            }
        }
    }

    pub(super) fn pub_pose(&self, city: &City, tick: u64, id: u32) -> Option<Pose> {
        let p = self.state.people.get(id.checked_sub(1)? as usize)?;
        let v = p.visit.as_ref()?;
        if p.stage != v.stage + 1 || p.place != v.node {
            return None;
        }
        // A queued route or a blocked first street step leaves the
        // patron visible at the pavement until the walker takes over.
        if p.slot != NONE
            && p.slot != ROUTING
            && !self
                .state
                .journeys
                .get(p.slot as usize)
                .is_some_and(|j| j.indoor)
        {
            return None;
        }
        let b = &self.index(city).bookings[v.booking];
        let pavement = point(city, v.node);
        let left = p.scheduled.saturating_sub(tick);
        let mut pose = b.pose(
            city,
            id,
            (pavement.x, pavement.z),
            p.pace,
            tick,
            tick.saturating_sub(v.arrived),
            left,
            !b.resident_bar() || self.index(city).rounds.served(&self.state, v.booking, tick),
        )?;
        pose.flags |=
            bits::pack_outfit(p.profile.outfit()) | bits::pack_fitted(u32::from(b.at_counter()));
        if left == 0 {
            pose.speed = 0;
            pose.flags |= bits::pack_held(1);
        }
        if left < b.duration((pavement.x, pavement.z), p.pace) {
            pose.flags |= bits::pack_unsteady(p.unsteady(tick));
        }
        Some(pose)
    }
}
