use super::routing::{Network, access, point};
use super::{DAY, DOOR, NONE};
use crate::{City, HZ};
use serde::{Deserialize, Serialize};

pub(super) const WORK: u32 = 1;
pub(super) const ERRAND: u32 = 2;
pub(super) const HOME: u32 = 3;
const MINUTE: u64 = 60 * HZ;

// Each draw belongs to an individual and a decision, independent of the order
// in which the street solver happens to visit them.
fn draw(seed: u64, id: u32, purpose: u32) -> u32 {
    let mut v = seed ^ ((id as u64) << 32 | purpose as u64);
    v = v.wrapping_add(0x9e3779b97f4a7c15);
    v = (v ^ (v >> 30)).wrapping_mul(0xbf58476d1ce4e5b9);
    v = (v ^ (v >> 27)).wrapping_mul(0x94d049bb133111eb);
    (v ^ (v >> 31)) as u32
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub(super) enum Role {
    Worker,
    Student,
    NightShift,
    HomeWorker,
    Resident,
    Unassigned,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub(super) struct Resident {
    pub home: u32,
    pub work: u32,
    pub shop: u32,
    pub calls: [u32; 2],
    pub role: Role,
    pub pace: u16,
    pub pattern: u32,
    pub place: u32,
    pub stage: u8,
    pub trips: u32,
    rush: bool,
    pub slot: u32,
    /// The commitment may precede the actual departure when delayed.
    pub scheduled: u64,
    pub wake: u64,
}

#[derive(Clone, Copy, Debug)]
pub(super) struct Leg {
    pub action: u32,
    pub destination: u32,
    pub departure: u64,
    minimum_stay: u64,
}

impl Resident {
    // These times and roles are illustrative. The schedule supplies intentions.
    // Only a completed passage through an entrance changes the current place.
    fn leg(&self, stage: u8) -> Leg {
        let r = self.pattern as u64;
        if !self.rush && matches!(self.role, Role::Resident | Role::HomeWorker) {
            // Provisioning, a midday call and afternoon business. Someone
            // working at home makes only the early and late rounds. These
            // are synthetic commitments, independent of observation.
            let morning = 6 * 60 + 5 + r % 252;
            let midday = morning + 214 + (r >> 8) % 64;
            let (place, minute) = match stage / 2 {
                0 => (self.shop, morning),
                1 if self.role == Role::Resident => (self.calls[0], midday),
                _ => (self.calls[1], midday + 213 + (r >> 16) % 75),
            };
            let stay = 6 + (r >> 18) % 16;
            let outward = stage % 2 == 0;
            return Leg {
                action: if outward { ERRAND } else { HOME },
                destination: if outward { place } else { self.home },
                departure: (minute + if outward { 0 } else { stay + 14 }) * MINUTE
                    + (r >> 11) % MINUTE,
                minimum_stay: if outward { stay * MINUTE } else { 10 * MINUTE },
            };
        }
        let start = match self.role {
            Role::Worker if r % 5 == 0 => 5 * 60 + (r >> 6) % 155,
            Role::Worker if r % 5 == 1 => 8 * 60 + (r >> 6) % 220,
            // Concentrate departures in the explicit stress scenario.
            Role::Worker if self.rush => 7 * 60 + 16 + (r >> 6) % 24,
            Role::Student if self.rush => 7 * 60 + 18 + r % 32,
            Role::Worker => 7 * 60 + 20 + r % 84,
            Role::Student => 8 * 60 + r % 65,
            Role::NightShift => 19 * 60 + r % 75,
            _ => 6 * 60 + (r % 800),
        };
        let finish = start
            + match self.role {
                Role::Student => 360 + (r >> 10) % 120,
                _ => 480 + (r >> 10) % 105,
            };
        let lunch = start + 220 + (r >> 17) % 70;
        let shopping = 8 + (r >> 20) % 26;
        let (action, destination, minute, stay) = match (self.role, stage) {
            (Role::HomeWorker | Role::Resident, 0) => (ERRAND, self.shop, start, shopping),
            (Role::HomeWorker | Role::Resident, _) => (HOME, self.home, start + shopping + 9, 30),
            (_, 0) => (WORK, self.work, start, 30),
            (_, 1) => (ERRAND, self.shop, lunch, 4),
            (_, 2) => (WORK, self.work, lunch + shopping, 10),
            _ => (HOME, self.home, finish, 30),
        };
        Leg {
            action,
            destination,
            departure: (minute * MINUTE + (r >> 11) % MINUTE) % DAY,
            minimum_stay: stay * MINUTE,
        }
    }

    pub fn leg_count(&self) -> u8 {
        if !self.rush {
            match self.role {
                Role::HomeWorker => return 4,
                Role::Resident => return 6,
                _ => {}
            }
        }
        if self.role == Role::NightShift
            || self.pattern & 4 == 0
            || self.shop == self.work
            || matches!(self.role, Role::Resident | Role::HomeWorker)
        {
            2
        } else {
            4
        }
    }

    fn at(&self, cursor: u8) -> Leg {
        if self.leg_count() == 2 && cursor == 1 {
            self.leg(3)
        } else {
            self.leg(cursor)
        }
    }

    pub fn next(&self) -> Leg {
        self.at(self.stage)
    }

    pub fn arrive(&mut self, tick: u64) {
        let done = self.next();
        self.slot = NONE;
        self.place = done.destination;
        self.trips = self.trips.saturating_add(1);
        self.stage = (self.stage + 1) % self.leg_count();
        let earliest = tick.saturating_add(done.minimum_stay);
        let mut next = self.next();
        let mut scheduled = self
            .scheduled
            .saturating_add((DAY + next.departure - done.departure) % DAY);
        // If the meal window has passed, keep working. A late homecoming
        // cannot make the next shift begin in the past.
        if next.action == ERRAND
            && self.stage == 1
            && earliest > scheduled.saturating_add(20 * MINUTE)
        {
            self.stage = 3;
            next = self.next();
            scheduled = self
                .scheduled
                .saturating_add((DAY + next.departure - done.departure) % DAY);
        }
        if self.stage == 0 && scheduled < earliest {
            scheduled = scheduled.saturating_add((earliest - scheduled).div_ceil(DAY) * DAY);
        }
        self.scheduled = scheduled;
        self.wake = scheduled.max(earliest);
    }

    /// Initialise a new world at the requested civil time. A leg that would
    /// already be under way is handed to the router with its elapsed time.
    fn start(&mut self, city: &City, tick: u64) {
        let (age, stage) = (0..self.leg_count())
            .map(|i| ((tick % DAY + DAY - self.at(i).departure) % DAY, i))
            .min()
            .unwrap();
        self.stage = stage;
        self.place = self
            .at((stage + self.leg_count() - 1) % self.leg_count())
            .destination;
        let next = self.next();
        let distance = point(city, self.place).distance(point(city, next.destination)) as u64;
        let estimate = (distance * HZ * 5 / (4 * self.pace as u64)).min(60 * MINUTE);
        if age < estimate && tick >= age {
            self.scheduled = tick - age;
            self.wake = tick;
        } else {
            self.place = next.destination;
            self.stage = (stage + 1) % self.leg_count();
            self.scheduled = tick.saturating_add((DAY + self.next().departure - tick % DAY) % DAY);
            self.wake = self.scheduled;
        }
    }
}

#[derive(Default)]
struct District {
    homes: Vec<u32>,
    businesses: Vec<u32>,
    shops: Vec<u32>,
    market: Vec<u32>,
    colleges: Vec<u32>,
    anchors: Vec<u32>,
    jobs: Vec<u32>,
    population: usize,
}

fn nearest(city: &City, from: u32, places: &[u32], seed: u64, id: u32, stream: u32) -> usize {
    let a = point(city, from);
    let mut best = (u32::MAX, 0usize);
    for i in 0..16 {
        let index = (u64::from(draw(seed, id, stream + i)) * places.len() as u64 >> 32) as usize;
        let range = a.distance(point(city, places[index]));
        let penalty = if from == places[index] {
            u32::MAX - 1
        } else {
            range
        };
        best = best.min((penalty, index));
    }
    best.1
}

pub(super) fn assign(
    city: &City,
    network: &Network,
    seed: u64,
    count: u32,
    start: u64,
    rush: bool,
) -> Vec<Resident> {
    let zones = network.districts();
    let size = zones
        .iter()
        .copied()
        .filter(|i| *i != NONE)
        .max()
        .map_or(0, |i| i + 1);
    let mut districts = Vec::with_capacity(size as usize);
    districts.resize_with(size as usize, District::default);
    for (i, n) in city.walk.nodes.iter().enumerate() {
        let Some(d) = districts.get_mut(zones[i] as usize) else {
            continue;
        };
        match n.kind.as_str() {
            "college" => d.colleges.push(i as u32),
            "shopping" => {
                d.shops.push(i as u32);
                d.market.push(i as u32);
            }
            "station" => d.businesses.push(i as u32),
            _ => {}
        }
        if n.demand != 0 || n.width > 0 || d.anchors.len() < 2 {
            d.anchors.push(i as u32);
        }
    }
    for (i, door) in city.doors.iter().enumerate() {
        let Some(d) = districts.get_mut(zones[door.node as usize] as usize) else {
            continue;
        };
        let place = DOOR | i as u32;
        match door.kind.as_str() {
            "glazed" => {
                d.shops.push(place);
                d.businesses.push(place);
            }
            "boarded" => d.businesses.push(place),
            _ => d.homes.push(place),
        }
    }
    // A panelled door suggests residential access, not a household count.
    // Node-only places represent unresolved addresses in the same connected
    // district. They never create an invented straight-line shortcut.
    let mut homes = Vec::new();
    for d in &mut districts {
        homes.extend_from_slice(&d.homes);
        if d.homes.is_empty() && d.anchors.len() >= 2 {
            homes.extend(d.anchors.iter().step_by(12).copied());
        }
    }
    if homes.is_empty() {
        homes.extend(
            zones
                .iter()
                .enumerate()
                .filter(|(_, zone)| **zone != NONE)
                .map(|(i, _)| i as u32),
        );
    }
    let mut residents = Vec::with_capacity(count as usize);
    for id in 1..=count {
        let mut person = Resident {
            rush,
            home: NONE,
            work: NONE,
            shop: NONE,
            calls: [NONE; 2],
            role: Role::Unassigned,
            place: NONE,
            stage: 0,
            trips: 0,
            slot: NONE,
            scheduled: u64::MAX,
            wake: u64::MAX,
            pattern: draw(seed, id, 1),
            pace: (1000 + draw(seed, id, 2) % 571) as u16,
        };
        if !homes.is_empty() {
            let h = (u64::from(draw(seed, id, 3)) * homes.len() as u64 >> 32) as usize;
            person.home = homes[h];
            districts[zones[access(city, person.home) as usize] as usize].population += 1;
        }
        residents.push(person);
    }
    // Seat capacities are estimates in the absence of establishment data.
    // Draw without replacement and keep home workers in their own premises.
    for d in &mut districts {
        if d.population == 0 {
            continue;
        }
        // An outlying district can have hundreds of recorded residential
        // doors but only three trade entrances. Cap the synthetic demand
        // per frontage before allocating seats. Missing premises are
        // explicitly inspectable as a walk node without a door.
        for (places, capacity) in [(&mut d.businesses, 128), (&mut d.shops, 160)] {
            let need = d.population.div_ceil(capacity).max(2);
            if places.len() < need {
                let n = (need - places.len()).min(d.anchors.len());
                for i in 0..n {
                    let anchor = d.anchors[(2 * i + 1) * d.anchors.len() / (2 * n)];
                    if !places.contains(&anchor) {
                        places.push(anchor);
                    }
                }
            }
        }
        for i in 0..d.population {
            d.jobs.push(d.businesses[i % d.businesses.len()]);
        }
    }
    for (index, p) in residents.iter_mut().enumerate() {
        if p.home == NONE {
            continue;
        }
        let id = index as u32 + 1;
        let d = &mut districts[zones[access(city, p.home) as usize] as usize];
        p.role = match draw(seed, id, 4) % 100 {
            0..=49 => Role::Worker,
            50..=61 if !d.colleges.is_empty() => Role::Student,
            62..=67 => Role::NightShift,
            68..=79 => Role::HomeWorker,
            _ => Role::Resident,
        };
        p.work = match p.role {
            Role::Student => d.colleges[nearest(city, p.home, &d.colleges, seed, id, 10)],
            Role::Worker | Role::NightShift => {
                let j = nearest(city, p.home, &d.jobs, seed, id, 10);
                d.jobs.swap_remove(j)
            }
            _ => p.home,
        };
        p.shop = d.shops[nearest(city, p.work, &d.shops, seed, id, 30)];
        p.calls = [p.shop; 2];
        if !rush && matches!(p.role, Role::HomeWorker | Role::Resident) {
            // Reserve one trip in three for the district's surveyed market
            // streets. Select the rest from nearby shops and workplaces.
            p.calls[0] = d.businesses[nearest(city, p.home, &d.businesses, seed, id, 50)];
            p.calls[1] = d.shops[nearest(city, p.home, &d.shops, seed, id, 70)];
            if !d.market.is_empty() {
                let market =
                    d.market[(draw(seed, id, 91) as u64 * d.market.len() as u64 >> 32) as usize];
                if point(city, p.home).distance(point(city, market)) <= 2_500_000 {
                    match draw(seed, id, 92) % 3 {
                        0 => p.shop = market,
                        1 => p.calls[0] = market,
                        _ => p.calls[1] = market,
                    }
                }
            }
        }
        p.start(city, start);
    }
    residents
}
