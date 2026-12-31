//! Give each place at the bar or a table to one local adult with a free
//! interval at home. Their own street journey joins the fitted room path.
use super::plans::draw;
use super::routing::access;
use super::*;
use crate::services::town::bookings;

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

pub(super) fn assign(city: &City, network: &Network, seed: u64, people: &mut [Resident]) {
    let appointments = bookings();
    let mut houses = BTreeMap::new();
    for (i, b) in appointments.iter().enumerate() {
        houses
            .entry(b.route[0])
            .or_insert_with(Vec::new)
            .push((i, b));
    }
    for (door, mut slots) in houses {
        let Some(node) = routing::entrance(city, door) else {
            continue;
        };
        // One walk-distance survey per house. A neighbour across an
        // inaccessible college wall can be a very long way off on foot.
        let distances = network.catchment(city, node, 900_000);
        let mut neighbours = Vec::new();
        for (i, p) in people.iter().enumerate() {
            if p.visit.is_some()
                || p.accompanied()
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
        // Fill counter appointments first in small population scenarios.
        slots.sort_by_key(|(_, b)| (b.order.is_none(), b.start));
        let pavement = point(city, node);
        for (i, b) in slots {
            let first = draw(seed, i as u32, 220) as usize % neighbours.len();
            for offset in 0..neighbours.len() {
                let (j, distance) = neighbours[(first + offset) % neighbours.len()];
                let p = &mut people[j];
                if p.visit.is_some() {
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
                p.visit = Some(Box::new(Visit {
                    node,
                    booking: i,
                    unsteady,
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
        )?;
        pose.flags |= bits::pack_outfit(p.profile.outfit());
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
