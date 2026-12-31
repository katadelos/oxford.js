//! Victoria Works. Jobs belong to residents. Street routing owns the walk
//! to Park End Street, then the works owns the same person up to the return
//! journey. The clock, roster and hours are a reconstruction for 1907.
pub(super) mod orders;
use super::*;
use super::{
    demography::Age,
    plans::draw,
    routing::{access, entrance},
};
use crate::{
    Event, UNIT, direction,
    protocol::{entity, event, garb},
    services::town::cooper as works,
};

const FIRST: u32 = 290;
const BUYER: u32 = 299;
const LAST: u32 = 326;
const N: usize = (LAST - FIRST + 1) as usize;
const APPROACH: u64 = 8 * HZ;
const PRESS: u64 = 3 * HZ;
const INTERVAL: u64 = 5 * HZ;

#[derive(Clone, Debug, Serialize, Deserialize)]
pub(super) struct Shift {
    pub slot: u32,
    pub set_off: u64,
    pub travel: u64,
    pub leave: u64,
    arrived: u64,
    punch: u64,
}

pub(super) struct Roster {
    ids: [u32; N],
    ground: Option<i32>,
    pub counter: Vec<u32>,
    pub has_orders: bool,
}

impl Roster {
    pub fn new(city: &City, state: &State) -> Self {
        let mut counter = vec![];
        let mut has_orders = false;
        let mut ids = [0; N];
        for (i, p) in state.people.iter().enumerate() {
            if let Some(v) = &p.order {
                has_orders = true;
                if p.stage == v.stage + 1
                    && (p.slot == NONE
                        || p.slot == ROUTING
                        || state
                            .journeys
                            .get(p.slot as usize)
                            .is_some_and(|j| j.indoor))
                {
                    counter.push(i as u32 + 1);
                }
            }
            if let Some(job) = &p.shift {
                ids[(job.slot - FIRST) as usize] = i as u32 + 1;
            }
        }
        Self {
            ids,
            ground: works::floor(city),
            counter,
            has_orders,
        }
    }
}

fn female(slot: u32) -> bool {
    matches!(slot, 295 | 298 | 300..=319 | 323)
}

fn eligible(p: &Resident) -> bool {
    matches!(p.role, Role::Worker)
        && matches!(p.profile.age, Age::Young | Age::Mature)
        && !p.accompanied()
}

// Seven seconds between planned cards, with separate calls for the
// office, the second pan man and the sweeping gang. The loader clears
// the arch before the barrow man follows him out.
fn times(slot: u32) -> (u64, u64) {
    let (start, end) = works::hours(slot);
    let rank = match slot {
        291 => 0,
        297 | 298 => slot - 297,
        320 => 2,
        324..=326 => slot - 324,
        _ => slot - FIRST,
    };
    let ahead = if start == 7 * 3600 * HZ { 300 } else { 60 };
    let into = start - (ahead - u64::from(rank) * 7) * HZ;
    let order = match slot {
        292 => 3,
        293 => 2,
        324..=326 => rank + 3,
        _ => rank,
    };
    let out = end
        + if slot == 290 {
            works::duration(slot, true)
        } else {
            (55 + u64::from(order) * 7) * HZ
        };
    (into, out)
}

pub(super) fn assign(city: &City, network: &Network, seed: u64, people: &mut [Resident]) {
    if people.is_empty() || works::floor(city).is_none() {
        return;
    }
    let Some(door) = entrance(city, works::works(0, 0)) else {
        return;
    };
    let distances = network.catchment(city, door, 1_400_000);
    let mut pool = [Vec::new(), Vec::new()];
    for (i, p) in people.iter().enumerate() {
        if !eligible(p) {
            continue;
        }
        let node = access(city, p.home);
        let d = distances[node as usize];
        if d == u32::MAX || node == door {
            continue;
        }
        let length = d + point(city, p.home).distance(point(city, node));
        pool[p.profile.female as usize].push((
            p.home & DOOR != 0,
            draw(seed, i as u32 + 1, 817),
            i,
            length,
        ));
    }
    for group in &mut pool {
        group.sort_unstable()
    }
    for slot in FIRST..=LAST {
        if slot == BUYER {
            continue;
        }
        let Some((_, _, i, length)) = pool[female(slot) as usize].pop() else {
            continue;
        };
        let p = &mut people[i];
        let travel = u64::from(length) * HZ / u64::from(p.pace);
        let (into, out) = times(slot);
        p.work = door;
        p.profile.dress = match slot {
            297 => garb::CLERK,
            292 | 293 | 320 | 321 | 324..=326 => garb::MANUAL,
            _ => garb::SHOP,
        };
        if p.profile.dress == garb::SHOP {
            p.profile.variant |= 1
        }
        p.shift = Some(Box::new(Shift {
            slot,
            set_off: into - APPROACH - travel,
            travel,
            leave: out + PRESS + APPROACH,
            arrived: 0,
            punch: 0,
        }));
    }
}

pub(super) fn validate(people: &[Resident], city: &City, tick: u64) -> Result<(), ()> {
    let mut used = [false; N];
    for p in people {
        if let Some(v) = &p.order
            && !v.valid(p, city, tick)
        {
            return Err(());
        }
        let Some(s) = &p.shift else { continue };
        if !(FIRST..=LAST).contains(&s.slot)
            || s.slot == BUYER
            || !eligible(p)
            || p.profile.female != female(s.slot)
            || std::mem::replace(&mut used[(s.slot - FIRST) as usize], true)
            || s.arrived > tick
            || s.travel >= DAY
            || s.set_off >= DAY
        {
            return Err(());
        }
        let (into, out) = times(s.slot);
        if s.set_off + s.travel + APPROACH != into
            || s.leave != out + PRESS + APPROACH
            || (s.arrived == 0 && s.punch != 0)
            || (s.arrived != 0 && (s.punch < s.arrived + APPROACH || s.punch > s.arrived + DAY))
        {
            return Err(());
        }
    }
    Ok(())
}

impl State {
    pub(super) fn enter_works(&mut self, index: &Index, id: u32, tick: u64) {
        let p = &self.people[id as usize - 1];
        if p.stage != 0 || p.shift.is_none() {
            return;
        }
        // Reserve the next free turn in actual arrival order. A delayed
        // relief may reach the arch during the previous shift's exit.
        let mut free = tick + APPROACH;
        let mut departures = Vec::new();
        for &other in &index.works.ids {
            if other == 0 {
                continue;
            }
            let worker = &self.people[other as usize - 1];
            let job = worker.shift.as_ref().unwrap();
            free = free.max(job.punch + INTERVAL);
            if worker.stage == 1 && job.out() + INTERVAL > free {
                departures.push(job.out());
            }
        }
        departures.sort_unstable();
        for out in departures {
            if free.abs_diff(out) < INTERVAL {
                free = out + INTERVAL;
            }
        }
        self.people[id as usize - 1]
            .shift
            .as_mut()
            .unwrap()
            .arrive(tick, free);
    }
}

impl Shift {
    pub fn arrive(&mut self, tick: u64, free: u64) {
        self.arrived = tick;
        self.punch = (tick + APPROACH).max(free);
    }

    fn out(&self) -> u64 {
        self.arrived / DAY * DAY + self.leave - PRESS - APPROACH
    }

    fn can_work(&self) -> bool {
        self.arrived != 0
            && self.punch
                + PRESS
                + works::duration(self.slot, false)
                + works::duration(self.slot, true)
                <= self.out()
    }

    pub(super) fn inspect(&self, tick: u64) -> Value {
        let (start, end) = works::hours(self.slot);
        let day = self.arrived / DAY * DAY;
        let stamped = |t: u64| (self.can_work() && tick >= t + PRESS / 2).then_some(t + PRESS / 2);
        json!({"workplace":"Frank Cooper’s Victoria Works", "post":self.slot,
            "start":start,"finish":end,"leaveHome":self.set_off,"leaveWorks":self.leave,
            "arrival":(self.arrived!=0).then_some(self.arrived),
            "clockIn":stamped(self.punch), "clockOut":stamped(self.out()),
            "day":day/DAY})
    }

    pub(super) fn activity(&self, tick: u64) -> &'static str {
        if tick < self.punch {
            "entering_works"
        } else if tick < self.punch + PRESS {
            "clocking_in"
        } else if tick >= self.out() + PRESS {
            "leaving_works"
        } else if tick >= self.out() {
            "clocking_out"
        } else if tick + works::duration(self.slot, true) >= self.out() {
            "leaving_post"
        } else if tick < self.punch + PRESS + works::duration(self.slot, false) {
            "going_to_post"
        } else {
            "at_work"
        }
    }

    fn inside(
        &self,
        city: &City,
        ground: i32,
        tick: u64,
        door: Point,
        post: Option<Pose>,
    ) -> Option<Pose> {
        let out = self.out();
        if !self.can_work() {
            return None;
        }
        if tick < self.punch {
            // A late group closes up a place at a time in the foot passage.
            let left = self.punch - tick;
            let queue = left / INTERVAL * HZ + (left % INTERVAL).min(HZ);
            let age = tick - self.arrived;
            let elapsed = age.min(APPROACH.saturating_sub(queue));
            let mut pose = passage(door, ground, elapsed, false);
            if elapsed < age && left % INTERVAL >= HZ {
                pose.speed = 0;
                pose.flags |= bits::pack_held(1);
            }
            return Some(pose);
        }
        if tick < self.punch + PRESS {
            return Some(works::punch(
                city,
                self.slot,
                ground,
                tick - self.punch,
                false,
            ));
        }
        if tick >= out + PRESS {
            return Some(passage(door, ground, tick - out - PRESS, true));
        }
        if tick >= out {
            return Some(works::punch(city, self.slot, ground, tick - out, true));
        }
        let (start, end) = works::hours(self.slot);
        if tick % DAY >= end {
            let duration = works::duration(self.slot, true);
            if tick + duration >= out {
                return works::transfer(city, self.slot, ground, true, tick + duration - out);
            }
        }
        let elapsed = tick - self.punch - PRESS;
        if tick % DAY < start || elapsed < works::duration(self.slot, false) {
            return works::transfer(city, self.slot, ground, false, elapsed);
        }
        post
    }
}

// Bend in front of the east jamb. The cart has the centre of the arch.
fn passage(door: Point, ground: i32, elapsed: u64, outbound: bool) -> Pose {
    let at = |(x, z), y| Point { x, y, z };
    let (x, d) = works::CLOCK;
    let corner = at(works::works(x, -670), door.y);
    let clock = at(works::works(x, d), ground);
    let (start, end) = if outbound {
        (clock, door)
    } else {
        (door, clock)
    };
    let first = start.distance(corner);
    let length = first + corner.distance(end);
    let travel = (elapsed.min(APPROACH) * u64::from(length) / APPROACH) as u32;
    let (a, b, p) = if travel < first {
        (start, corner, start.lerp(corner, travel, first))
    } else {
        (
            corner,
            end,
            corner.lerp(end, travel - first, length - first),
        )
    };
    let (dx, dz) = direction((b.x - a.x) * 100, (b.z - a.z) * 100);
    let pace = length * HZ as u32 / APPROACH as u32;
    Pose {
        kind: kind::TOWNSPERSON,
        x: p.x,
        z: p.z,
        y: p.y,
        dx,
        dz,
        travel: travel as i32,
        speed: if elapsed >= APPROACH { 0 } else { pace as i32 },
        flags: bits::pack_pace(pace),
        ..Pose::default()
    }
}

impl Population {
    pub(crate) fn employed(&self, city: &City, id: u32) -> bool {
        if id == 0 {
            self.index(city).works.ids.iter().any(|&id| id != 0)
        } else {
            self.state
                .people
                .get(id as usize - 1)
                .is_some_and(|p| p.shift.is_some())
        }
    }

    pub(crate) fn collecting(&self, city: &City, id: u32) -> bool {
        if id == 0 {
            self.index(city).works.has_orders
        } else {
            self.state
                .people
                .get(id as usize - 1)
                .is_some_and(|p| p.order.is_some())
        }
    }

    fn on_site(&self, id: u32) -> bool {
        if id == 0 {
            return false;
        }
        let p = &self.state.people[id as usize - 1];
        p.stage == 1
            && p.place == p.work
            && (p.slot == NONE
                || p.slot == ROUTING
                || self
                    .state
                    .journeys
                    .get(p.slot as usize)
                    .is_some_and(|j| j.indoor))
    }

    fn in_works(&self, city: &City, tick: u64, mut emit: impl FnMut(u32, Pose)) {
        let roster = &self.index(city).works;
        let Some(ground) = roster.ground else { return };
        if roster.counter.is_empty() && !roster.ids.iter().any(|&id| self.on_site(id)) {
            return;
        }
        let dressed = |id: u32, mut pose: Pose| {
            let p = &self.state.people[id as usize - 1];
            pose.id = id;
            pose.flags = (pose.flags & !bits::pack_outfit(u32::MAX))
                | bits::pack_outfit(p.profile.outfit())
                | bits::pack_fitted(1);
            pose
        };
        let mut buyer = None;
        for &id in &roster.counter {
            let order = self.state.people[id as usize - 1].order.as_ref().unwrap();
            if order.start != 0 && (order.start..order.start + works::VISIT).contains(&tick) {
                buyer = Some((id, tick - order.start));
            } else {
                emit(BUYER, dressed(id, orders::pavement(city, id, order, tick)));
            }
        }
        let mut tasks = [None; N];
        works::duty(city, tick, ground, buyer, |pose| {
            if buyer.is_some_and(|(id, _)| pose.id == id) {
                emit(BUYER, dressed(pose.id, pose));
            } else {
                tasks[(pose.id - entity::TOWNSPERSON - FIRST) as usize] = Some(pose);
            }
        });
        for (i, &id) in roster.ids.iter().enumerate() {
            if !self.on_site(id) {
                continue;
            }
            let p = &self.state.people[id as usize - 1];
            let job = p.shift.as_ref().unwrap();
            let Some(pose) = job.inside(city, ground, tick, point(city, p.work), tasks[i]) else {
                continue;
            };
            emit(job.slot, dressed(id, pose));
        }
    }

    pub(crate) fn works_step(
        &mut self,
        city: &City,
        tick: u64,
        obstacles: &mut Vec<Obstacle>,
        events: &mut Vec<Event>,
    ) {
        self.index(city);
        let index = self.index.get_mut().unwrap();
        self.state.serve(index, tick);
        let seller = index.works.ids[(orders::SELLER - FIRST) as usize];
        self.in_works(city, tick, |slot, p| {
            if slot == BUYER {
                let order = self.state.people[p.id as usize - 1].order.as_ref().unwrap();
                if order.start != 0 && tick == order.start + works::HANDOFF {
                    events.push(Event::new(tick, event::ORDER_COLLECTED, p.id, seller));
                }
                if order.start != 0 && tick >= order.start + works::VISIT
                    || order.start == 0 && tick >= self.state.people[p.id as usize - 1].wake
                {
                    return;
                }
            }
            if p.action & 255 == works::PUNCH && p.action >> 16 == 32768 {
                let kind = if p.action >> 8 & 255 == works::CARD_IN {
                    event::CLOCK_IN
                } else {
                    event::CLOCK_OUT
                };
                events.push(Event::new(tick, kind, p.id, slot));
            }
            // At the pavement the street solver must be free to release
            // this same resident onto the first edge of the route home.
            if slot != BUYER && tick >= self.state.people[p.id as usize - 1].scheduled {
                return;
            }
            obstacles.push(Obstacle {
                body: None,
                floor: Some(p.y),
                id: p.id,
                x: p.x,
                z: p.z,
                radius: 245,
            });
            if works::barrow(p) {
                for d in [740, 1060, 1380] {
                    obstacles.push(Obstacle {
                        body: None,
                        floor: Some(p.y),
                        id: p.id,
                        x: p.x + d * p.dx / UNIT,
                        z: p.z + d * p.dz / UNIT,
                        radius: 388,
                    });
                }
            }
        });
    }

    pub(super) fn works_pose(&self, city: &City, tick: u64, id: u32) -> Option<Pose> {
        if !self.on_site(id) && !self.index(city).works.counter.contains(&id) {
            return None;
        }
        let mut found = None;
        self.in_works(city, tick, |_, p| {
            if p.id == id {
                found = Some(p)
            }
        });
        found
    }

    pub(super) fn sample_works(
        &self,
        city: &City,
        tick: u64,
        x: i32,
        z: i32,
        radius: i32,
        out: &mut Vec<Pose>,
    ) {
        let (cx, cz) = works::works(0, 13000);
        if !(Point { x: cx, z: cz, y: 0 }).within(x, z, radius.saturating_add(30000)) {
            return;
        }
        self.in_works(city, tick, |_, p| {
            if (Point {
                x: p.x,
                y: p.y,
                z: p.z,
            })
            .within(x, z, radius)
            {
                out.push(p)
            }
        });
    }
}
