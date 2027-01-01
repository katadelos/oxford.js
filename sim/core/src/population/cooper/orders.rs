//! Prepaid orders at the Park End Street counter. Each booking is an
//! extra journey in a household's day. Only a visit with the counter
//! attendant present transfers a parcel to the carrier.
use super::*;
use crate::population::demography::Area;

pub(super) const SELLER: u32 = 298;
const APPROACH: u64 = 3 * HZ;

#[derive(Clone, Debug, Serialize, Deserialize)]
pub(in crate::population) struct Collection {
    pub node: u32,
    pub stage: u8,
    pub travel: u64,
    pub due: u64,
    pub arrived: u64,
    pub start: u64,
    pub home: u64,
    spot: u32,
}

impl Collection {
    pub fn set_off(&self) -> u64 {
        self.due - self.travel
    }
    pub fn leave(&self) -> u64 {
        self.due + works::VISIT
    }

    // A direct jump reconstructs the booked journey. During play the
    // router supplies both arrivals and congestion can cost a turn.
    pub fn start_day(&mut self, tick: u64) {
        if tick % DAY >= self.due {
            self.arrived = tick / DAY * DAY + self.due;
            self.start = self.arrived;
            let end = self.start + works::VISIT + self.travel;
            if tick >= end {
                self.home = end
            }
        }
    }

    pub fn awaiting_turn(&self, stage: u8, tick: u64) -> bool {
        stage == self.stage + 1 && tick % DAY < works::hours(SELLER).1
    }

    pub fn carrying(&self, tick: u64) -> bool {
        self.start != 0 && tick >= self.start + works::HANDOFF && self.home == 0
    }

    pub fn activity(&self, tick: u64) -> &'static str {
        if self.start == 0 || tick < self.start {
            "waiting_for_collection"
        } else if tick < self.start + works::HANDOFF {
            "collecting_order"
        } else {
            "leaving_with_order"
        }
    }

    pub fn inspect(&self, tick: u64) -> Value {
        let taken = self.start != 0 && tick >= self.start + works::HANDOFF;
        json!({"counter":"Frank Cooper’s Victoria Works", "due":self.due, "setOff":self.set_off(),
            "arrival":(self.arrived!=0).then_some(self.arrived),
            "collected":taken.then_some(self.start+works::HANDOFF),
            "carrying":self.carrying(tick),"home":(self.home!=0).then_some(self.home)})
    }

    pub fn valid(&self, p: &Resident, city: &City, tick: u64) -> bool {
        let (open, close) = works::hours(SELLER);
        eligible(p)
            && self.stage > 0
            && self.stage < p.leg_count() - 1
            && p.home & DOOR != 0
            && works::next_collection(self.due) == self.due
            && self.spot < (DAY / works::VISIT) as u32
            && (self.node as usize) < city.walk.nodes.len()
            && self.due >= open
            && self.due < close - works::VISIT
            && self.travel < self.due
            && self.arrived <= tick
            && self.home <= tick
            && (self.start == 0
                || self.arrived > 0
                    && self.start >= self.arrived
                    && self.start <= tick + APPROACH
                    && works::next_collection(self.start) == self.start)
            && (self.home == 0 || self.start != 0 && self.home >= self.start + works::VISIT)
    }
}

fn eligible(p: &Resident) -> bool {
    p.shift.is_none()
        && p.visit.is_none()
        && !p.accompanied()
        && matches!(p.profile.age, Age::Young | Age::Mature | Age::Older)
        && matches!(
            p.role,
            Role::Resident | Role::HomeWorker | Role::Worker | Role::Student | Role::Don
        )
}

pub(in crate::population) fn assign(
    city: &City,
    network: &Network,
    seed: u64,
    people: &mut [Resident],
) {
    let Some(keeper) = people
        .iter()
        .find(|p| p.shift.as_ref().is_some_and(|s| s.slot == SELLER))
    else {
        return;
    };
    let node = keeper.work;
    // Draw from reachable homes on both sides of the city. Rotate the
    // starting district so long walks get a share even near closing.
    let distances = network.catchment(city, node, 4_500_000);
    let mut districts = BTreeMap::new();
    for (i, p) in people.iter().enumerate() {
        if !eligible(p) || p.home & DOOR == 0 {
            continue;
        }
        let access = access(city, p.home);
        let house = point(city, p.home);
        let length = distances[access as usize].saturating_add(house.distance(point(city, access)));
        if !(95_000..=4_500_000).contains(&length) {
            continue;
        }
        let travel = u64::from(length) * HZ / u64::from(p.pace);
        districts
            .entry(Area::at(house.x, house.z))
            .or_insert_with(Vec::new)
            .push((draw(seed, i as u32 + 1, 819), i, travel));
    }
    let mut groups: Vec<_> = districts.into_values().collect();
    for group in &mut groups {
        group.sort_unstable()
    }
    let (open, close) = works::hours(SELLER);
    // One appointment every other barrow round. Leave the intervening
    // turns available to callers delayed on the way to the works.
    let mut due = works::next_collection(open);
    let mut homes = std::collections::BTreeSet::new();
    while due + works::VISIT < close && !groups.is_empty() {
        'booking: for group in &mut groups {
            for j in (0..group.len()).rev() {
                let (_, i, travel) = group[j];
                let p = &mut people[i];
                if homes.contains(&p.home) {
                    continue;
                }
                if let Some(stage) = p.free_interval(due - travel, due + works::VISIT + travel) {
                    p.order = Some(Box::new(Collection {
                        node,
                        stage,
                        travel,
                        due,
                        arrived: 0,
                        start: 0,
                        home: 0,
                        spot: 0,
                    }));
                    homes.insert(p.home);
                    group.swap_remove(j);
                    break 'booking;
                }
            }
        }
        groups.rotate_left(1);
        due = works::next_collection(works::next_collection(due + 1) + 1);
    }
}

impl State {
    // Called on completion of a routed street leg, before the stage advances.
    pub(in crate::population) fn order_arrival(
        &mut self,
        index: &mut Index,
        id: u32,
        tick: u64,
        events: &mut Vec<Event>,
    ) {
        let p = &self.people[id as usize - 1];
        let Some(v) = &p.order else { return };
        if p.stage == v.stage {
            let queue = &mut index.works.counter;
            let spot = (0..)
                .find(|&spot| {
                    !queue.iter().any(|&other| {
                        self.people[other as usize - 1].order.as_ref().unwrap().spot == spot
                    })
                })
                .unwrap();
            let v = self.people[id as usize - 1].order.as_mut().unwrap();
            v.arrived = tick;
            v.start = 0;
            v.home = 0;
            v.spot = spot;
            queue.push(id);
        } else if p.stage == v.stage + 1 && v.carrying(tick) {
            let home = p.home;
            self.people[id as usize - 1].order.as_mut().unwrap().home = tick;
            events.push(Event::new(tick, event::ORDER_HOME, id, home ^ DOOR));
        }
    }

    // The calendar wakes a customer for the walk home only when their
    // actual turn is known. Until then the queue survives a saved session.
    pub(super) fn serve(&mut self, index: &mut Index, tick: u64) {
        let queue = &index.works.counter;
        if queue.is_empty() {
            return;
        }
        let (open, close) = works::hours(SELLER);
        if tick % DAY == close {
            for &id in queue {
                let p = &mut self.people[id as usize - 1];
                if p.wake == u64::MAX {
                    p.wake = tick;
                    index.awake.push(Reverse((tick, id)));
                }
            }
            return;
        }
        let start = tick + APPROACH;
        if !(open..close - works::VISIT).contains(&(start % DAY))
            || works::next_collection(start) != start
        {
            return;
        }
        let attendant = index.works.ids[(SELLER - FIRST) as usize];
        if attendant == 0 {
            return;
        }
        let seller = &self.people[attendant as usize - 1];
        let shift = seller.shift.as_ref().unwrap();
        if seller.stage != 1
            || !shift.can_work()
            || start < shift.punch + PRESS + works::duration(SELLER, false)
            || start + works::VISIT > shift.out() - works::duration(SELLER, true)
        {
            return;
        }
        let first = queue
            .iter()
            .copied()
            .filter_map(|id| {
                let p = &self.people[id as usize - 1];
                let v = p.order.as_ref().unwrap();
                (p.wake == u64::MAX && start % DAY >= v.due).then_some((v.arrived, id))
            })
            .min();
        if let Some((_, id)) = first {
            let p = &mut self.people[id as usize - 1];
            p.order.as_mut().unwrap().start = start;
            p.wake = start + works::VISIT;
            index.awake.push(Reverse((p.wake, id)));
        }
    }
}

// Step out of the stream at the pavement node while a handcart passes.
// Retrace that short move before starting the crossing. A blocked first
// street edge keeps the parcel at the node until the walker takes over.
pub(super) fn pavement(city: &City, id: u32, v: &Collection, tick: u64) -> Pose {
    let node = point(city, v.node);
    let (x, z) = works::works(1780 + v.spot as i32 * 740, -1040);
    let stand = Point { x, z, y: node.y };
    let length = node.distance(stand).max(1);
    let returning = v.start != 0 && tick >= v.start;
    let left = if v.start != 0 {
        v.start.saturating_sub(tick)
    } else {
        works::hours(SELLER).1.saturating_sub(tick % DAY)
    };
    let age = tick - v.arrived;
    let travel = ((age.min(left) * 1050 / HZ).min(length as u64)) as u32;
    let position = node.lerp(stand, travel, length);
    let target = if returning || left == 0 {
        Point {
            x: node.x + (node.x - stand.x),
            z: node.z + (node.z - stand.z),
            y: node.y,
        }
    } else if left < age && travel < length {
        node
    } else if travel == length {
        let (x, z) = works::works(0, 1000);
        Point { x, z, y: node.y }
    } else {
        stand
    };
    let (dx, dz) = direction((target.x - position.x) * 100, (target.z - position.z) * 100);
    let moving = left > 0 && travel < length;
    Pose {
        id,
        kind: kind::TOWNSPERSON,
        x: position.x,
        y: position.y,
        z: position.z,
        dx,
        dz,
        speed: if moving { 1050 } else { 0 },
        travel: if left < age {
            (2 * length - travel) as i32
        } else {
            travel as i32
        },
        flags: bits::pack_pace(1050) | bits::pack_held(u32::from(!moving)),
        action: if v.carrying(tick) {
            works::CARRY | (works::ORDER << 8)
        } else {
            0
        },
        ..Pose::default()
    }
}
