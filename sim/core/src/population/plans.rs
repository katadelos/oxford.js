use super::demography::{Age, Area, Companion, PLACES, Profile};
use super::patrol::{Patrol, roster};
use super::pubs::Visit;
use super::routing::{Network, access, point};
use super::{DAY, DOOR, NONE};
use crate::protocol::garb;
use crate::{City, HZ};
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

pub(super) const WORK: u32 = 1;
pub(super) const ERRAND: u32 = 2;
pub(super) const HOME: u32 = 3;
pub(super) const PATROL: u32 = 4;
pub(super) const PUBLIC_HOUSE: u32 = 5;
pub(super) const COLLECT: u32 = 6;
const MINUTE: u64 = 60 * HZ;

// Each draw belongs to an individual and a decision, independent of the order
// in which the street solver happens to visit them.
pub(super) fn draw(seed: u64, id: u32, purpose: u32) -> u32 {
    let mut v = seed ^ ((id as u64) << 32 | purpose as u64);
    v = v.wrapping_add(0x9e3779b97f4a7c15);
    v = (v ^ (v >> 30)).wrapping_mul(0xbf58476d1ce4e5b9);
    v = (v ^ (v >> 27)).wrapping_mul(0x94d049bb133111eb);
    (v ^ (v >> 31)) as u32
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub(super) enum Role {
    Dependent,
    Pupil,
    Worker,
    Don,
    Constable,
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
    pub profile: Profile,
    pub patrol: Option<Box<Patrol>>,
    pub shift: Option<Box<super::cooper::Shift>>,
    pub visit: Option<Box<Visit>>,
    pub order: Option<Box<super::cooper::orders::Collection>>,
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
    pub minimum_stay: u64,
}

impl Resident {
    pub fn accompanied(&self) -> bool {
        self.profile.companion != Companion::Alone
    }

    // These times and roles are illustrative. The schedule supplies intentions.
    // Only a completed passage through an entrance changes the current place.
    fn leg(&self, stage: u8) -> Leg {
        if let Some(shift) = &self.shift {
            return if stage == 0 {
                Leg {
                    action: WORK,
                    destination: self.work,
                    departure: shift.set_off,
                    minimum_stay: 60 * HZ,
                }
            } else {
                Leg {
                    action: HOME,
                    destination: self.home,
                    departure: shift.leave,
                    minimum_stay: shift.travel + 10 * MINUTE,
                }
            };
        }
        let r = self.pattern as u64;
        if let Some(beat) = &self.patrol {
            return Leg {
                action: PATROL,
                destination: self.work,
                departure: (beat.start + u64::from(stage) * beat.interval) % DAY,
                minimum_stay: 4 * MINUTE,
            };
        }
        if self.role == Role::Pupil {
            // Some older children make an errand after school. Keep it
            // in their own catchment, never at a university address.
            let (action, destination, minute) = match stage {
                0 => (WORK, self.work, 8 * 60 + 10 + r % 44),
                1 => (HOME, self.home, 15 * 60 + 25 + (r >> 8) % 48),
                2 => (ERRAND, self.shop, 16 * 60 + 40 + (r >> 15) % 70),
                _ => (HOME, self.home, 17 * 60 + (r >> 15) % 70),
            };
            return Leg {
                action,
                destination,
                departure: minute * MINUTE + (r >> 11) % MINUTE,
                minimum_stay: 5 * MINUTE,
            };
        }
        if !self.rush && matches!(self.role, Role::Resident | Role::HomeWorker) {
            // Provisioning, a midday call and afternoon business. Someone
            // working at home makes only the early and late rounds. These
            // are synthetic commitments, independent of observation.
            let first = match self.profile.companion {
                Companion::Pram => 8 * 60 + r % 281,
                Companion::Dog => 6 * 60 + r % 270,
                Companion::Alone => 6 * 60 + 5 + r % 252,
            };
            let midday = first + 214 + (r >> 8) % 64;
            let last = match self.profile.companion {
                Companion::Pram => 13 * 60 + 30 + (r >> 16) % 252,
                Companion::Dog => 16 * 60 + 15 + (r >> 16) % 259,
                Companion::Alone => midday + 213 + (r >> 16) % 75,
            };
            let (place, minute) = match stage / 2 {
                0 => (self.shop, first),
                1 if self.base_count() == 6 => (self.calls[0], midday),
                _ => (self.calls[1], last),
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
        if !self.rush && self.role == Role::Student {
            // A term weekday after Higgins, "A Day in the Life of an
            // Undergraduate" (1914). Vary attendance, college and travel
            // time. A hall resident returns to her society for dinner.
            // The fractions and the particular venues are illustrative.
            let early = r % 5 == 0 && !self.profile.female;
            let lecture = 60 * (10 + (r >> 6) % 3);
            let dinner = 19 * 60 + 30 * ((r >> 10) % 2);
            let (action, destination, minute, stay) = match stage {
                0 if early => (WORK, self.work, 7 * 60 + 40 + (r >> 4) % 15, 20),
                0 => (WORK, self.work, lecture - 19 + (r >> 7) % 16, 25),
                1 if early => (WORK, self.calls[0], lecture - 16 + (r >> 9) % 13, 34),
                1 => (ERRAND, self.shop, 12 * 60 + 53 + (r >> 15) % 28, 8),
                2 => (HOME, self.home, 13 * 60 + 25 + (r >> 12) % 46, 15),
                3 => (ERRAND, self.calls[1], 15 * 60 + 43 + (r >> 15) % 96, 18),
                4 if self.base_count() == 5 => (HOME, self.home, dinner - 23 + (r >> 5) % 20, 35),
                4 => (WORK, self.work, dinner - 23 + (r >> 5) % 20, 35),
                _ => (HOME, self.home, dinner + 44 + (r >> 13) % 139, 30),
            };
            return Leg {
                action,
                destination,
                departure: minute * MINUTE + (r >> 11) % MINUTE,
                minimum_stay: stay * MINUTE,
            };
        }
        let start = match self.role {
            Role::Worker if r % 5 == 0 => 5 * 60 + (r >> 6) % 155,
            Role::Worker if r % 5 == 1 => 8 * 60 + (r >> 6) % 220,
            // Concentrate departures in the explicit stress scenario.
            Role::Worker if self.rush => 7 * 60 + 16 + (r >> 6) % 24,
            Role::Student if self.rush => 7 * 60 + 18 + r % 32,
            Role::Worker => 7 * 60 + 20 + r % 84,
            Role::Don => 8 * 60 + r % 97,
            Role::NightShift => 19 * 60 + r % 75,
            _ => 6 * 60 + (r % 800),
        };
        let finish = start
            + match self.role {
                Role::Student | Role::Don => 360 + (r >> 10) % 120,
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
        self.base_count()
            + if self.visit.is_some() || self.order.is_some() {
                2
            } else {
                0
            }
    }

    fn base_count(&self) -> u8 {
        if self.shift.is_some() {
            return 2;
        }
        if let Some(beat) = &self.patrol {
            return beat.rounds;
        }
        if self.role == Role::Pupil {
            return if self.pattern % 4 == 0 { 4 } else { 2 };
        }
        if !self.rush {
            if self.role == Role::Student {
                return if self.profile.female || self.pattern % 3 == 0 {
                    5
                } else {
                    6
                };
            }
            if self.profile.companion == Companion::Pram {
                return 4;
            }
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

    // Leave time to come home from the previous outing, change and go
    // out again. No one misses a shift for an appointment.
    pub(super) fn free_interval(&self, from: u64, to: u64) -> Option<u8> {
        let n = self.leg_count();
        (0..n).find_map(|i| {
            let prev = self.at(i);
            let next = self.at((i + 1) % n);
            let gap = (DAY + next.departure - prev.departure) % DAY;
            let wait = (DAY + from - prev.departure) % DAY;
            (prev.action == HOME
                && wait >= prev.minimum_stay.max(25 * MINUTE)
                && wait + (to - from) + 12 * MINUTE < gap)
                .then_some(i + 1)
        })
    }

    pub fn at(&self, mut cursor: u8) -> Leg {
        // Both kinds of appointment fit into a free interval at home.
        // The outward and return walks use the ordinary street solver.
        let stop = if let Some(v) = &self.visit {
            Some((PUBLIC_HOUSE, v.stage, v.node, v.set_off, v.leave))
        } else {
            self.order
                .as_ref()
                .map(|v| (COLLECT, v.stage, v.node, v.set_off(), v.leave()))
        };
        if let Some((action, stage, node, set_off, leave)) = stop {
            if cursor == stage {
                return Leg {
                    action,
                    destination: node,
                    departure: set_off,
                    minimum_stay: 1,
                };
            }
            if cursor == stage + 1 {
                return Leg {
                    action: HOME,
                    destination: self.home,
                    departure: leave,
                    minimum_stay: 5 * MINUTE,
                };
            }
            if cursor > stage {
                cursor -= 2;
            }
        }
        if self.patrol.is_none()
            && self.role != Role::Pupil
            && self.base_count() == 2
            && cursor == 1
        {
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
        if done.action == PUBLIC_HOUSE {
            let v = self.visit.as_mut().unwrap();
            v.arrived = tick;
        }
        self.slot = NONE;
        self.place = done.destination;
        self.trips = self.trips.saturating_add(1);
        self.stage = (self.stage + 1) % self.leg_count();
        let earliest = tick.saturating_add(done.minimum_stay);
        let mut next = self.next();
        let following = |leg: Leg| {
            if self.scheduled == 0 && done.departure != 0 {
                // The opening round was already out before midnight on day zero.
                leg.departure
            } else {
                self.scheduled
                    .saturating_add((DAY + leg.departure - done.departure) % DAY)
            }
        };
        let mut scheduled = following(next);
        // A missed appointment frees the seat. Never replay an expired order.
        if matches!(next.action, PUBLIC_HOUSE | COLLECT) && earliest > scheduled + MINUTE {
            self.stage = (self.stage + 2) % self.leg_count();
            next = self.next();
            scheduled = following(next);
        }
        // If the meal window has passed, keep working. A late homecoming
        // cannot make the next shift begin in the past.
        if next.action == ERRAND
            && self.stage == 1
            && earliest > scheduled.saturating_add(20 * MINUTE)
        {
            self.stage = 3;
            next = self.next();
            scheduled = following(next);
        }
        if self.patrol.is_some() {
            // Missed reliefs are skipped, never accumulated into the next shift.
            while scheduled < earliest {
                let previous = next.departure;
                self.stage = (self.stage + 1) % self.leg_count();
                next = self.next();
                scheduled += (DAY + next.departure - previous) % DAY;
            }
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
        // A jump to a point after the works closed must also retain the
        // day's two stamps, including on the resident's walk home.
        if let Some(shift) = &mut self.shift {
            let entry = tick / DAY * DAY + shift.set_off + shift.travel;
            if entry <= tick {
                shift.arrive(entry, 0);
            }
        }
        if let Some(order) = &mut self.order {
            order.start_day(tick);
        }
        let estimate = if next.action == PUBLIC_HOUSE {
            self.visit.as_ref().unwrap().travel
        } else if let Some(order) = &self.order
            && (stage == order.stage || stage == order.stage + 1)
        {
            order.travel
        } else if let Some(shift) = &self.shift
            && stage < 2
        {
            shift.travel
        } else if let Some(beat) = &self.patrol {
            beat.duration
        } else {
            (distance * HZ * 5 / (4 * self.pace as u64)).min(60 * MINUTE)
        };
        if age < estimate {
            self.scheduled = tick.saturating_sub(age);
            self.wake = tick;
        } else {
            if next.action == PUBLIC_HOUSE {
                self.visit.as_mut().unwrap().arrived = tick.saturating_sub(age - estimate);
            }
            self.place = next.destination;
            self.stage = (stage + 1) % self.leg_count();
            self.scheduled = tick.saturating_add((DAY + self.next().departure - tick % DAY) % DAY);
            self.wake = self.scheduled;
        }
    }
}

// A component determines what can be reached. Within it, addresses
// also have a local catchment and a use.
#[derive(Default)]
struct Venues {
    homes: Vec<u32>,
    trades: Vec<u32>,
    shops: Vec<u32>,
    streets: Vec<u32>,
    schools: Vec<u32>,
}

#[derive(Default)]
struct District {
    local: BTreeMap<Area, Venues>,
    market: Vec<u32>,
    colleges: Vec<u32>,
    halls: Vec<u32>,
    station: Vec<u32>,
    businesses: Vec<u32>,
    anchors: Vec<u32>,
}

fn sample(places: &[u32], random: u32) -> u32 {
    places[(u64::from(random) * places.len() as u64 >> 32) as usize]
}

fn nearest(city: &City, from: u32, places: &[u32], seed: u64, id: u32, stream: u32) -> u32 {
    let a = point(city, from);
    (0..places.len().min(16))
        .map(|i| {
            let address = if places.len() <= 16 {
                places[i]
            } else {
                sample(places, draw(seed, id, stream + i as u32))
            };
            let penalty = if from == address {
                u32::MAX
            } else {
                a.distance(point(city, address))
            };
            (penalty, address)
        })
        .min()
        .unwrap()
        .1
}

impl District {
    fn place(&self, city: &City, person: &mut Resident, seed: u64, id: u32) {
        let p = &mut person.profile;
        let area = p.area;
        let local = if area == Area::University {
            self.local
                .get(&Area::Centre)
                .unwrap_or_else(|| self.local.values().next().unwrap())
        } else {
            &self.local[&area]
        };
        let roll = |stream| draw(seed, id, stream);
        if area == Area::University && p.female {
            // Four residential societies plus students living with
            // relatives or in lodgings. Their lectures can be in town.
            let north = self.local.get(&Area::North).unwrap_or(local);
            person.home = if !self.halls.is_empty() && roll(151) % 5 != 0 {
                sample(&self.halls, roll(152))
            } else {
                sample(&north.homes, roll(152))
            };
        }
        let home = person.home;
        let close = |venues: &[u32], stream| nearest(city, home, venues, seed, id, stream);
        if p.dress == garb::DON && self.colleges.is_empty() {
            p.dress = garb::CLERK;
        }
        (person.role, person.pace) = p.schedule(seed, id);
        let connected = |region, use_site: fn(&Venues) -> &Vec<u32>| {
            self.local
                .get(&region)
                .map(use_site)
                .filter(|sites| !sites.is_empty())
        };
        // A railway employee on the far side of the line can only
        // reach the approach in their own part of the walking survey.
        let trades = &local.trades;
        let job = match p.dress {
            garb::RAILWAY if !self.station.is_empty() => &self.station,
            garb::RAILWAY => &local.streets,
            garb::SHOP => &local.shops,
            garb::SERVICE if !area.rural() && !self.colleges.is_empty() && roll(108) % 5 == 0 => {
                &self.colleges
            }
            garb::SERVICE if !area.rural() && roll(108) % 5 <= 2 => {
                connected(Area::North, |v| &v.homes).unwrap_or(trades)
            }
            garb::SERVICE => &local.homes,
            garb::CLERK if !area.rural() => {
                connected(Area::Centre, |v| &v.trades).unwrap_or(trades)
            }
            garb::AFFLUENT => trades,
            _ if area.rural() || roll(109) % 4 != 0 => trades,
            _ => &self.businesses,
        };
        person.work = match person.role {
            Role::Student | Role::Don => {
                let college = sample(&self.colleges, roll(10));
                if college == home {
                    close(&self.colleges, 11)
                } else {
                    college
                }
            }
            Role::Pupil => close(&local.schools, 10),
            Role::Worker | Role::NightShift => close(job, 10),
            _ => home,
        };
        let work = person.work;
        let site = point(city, work);
        let away = Area::at(site.x, site.z);
        let shops = connected(away, |v| &v.shops).unwrap_or(&local.shops);
        person.shop = nearest(city, work, shops, seed, id, 30);
        person.calls = [person.shop; 2];
        if !person.rush && person.role == Role::Student {
            person.calls[0] = nearest(city, work, &self.colleges, seed, id, 50);
            person.calls[1] = close(&local.shops, 70);
        }
        if !person.rush && matches!(person.role, Role::HomeWorker | Role::Resident) {
            person.calls[0] = close(trades, 50);
            person.calls[1] = close(&local.shops, 70);
            // Most provisioning is local. A visit to the central market
            // is an occasional errand, even within walking distance.
            if !self.market.is_empty()
                && !area.rural()
                && p.companion == Companion::Alone
                && roll(93) % 4 == 0
            {
                let market = sample(&self.market, roll(91));
                if point(city, home).distance(point(city, market)) <= 2_500_000 {
                    match roll(92) % 3 {
                        0 => person.shop = market,
                        1 => person.calls[0] = market,
                        _ => person.calls[1] = market,
                    }
                }
            }
            // Take the dog along a local walking route, not into a shop.
            if p.companion != Companion::Alone {
                person.shop = close(&local.streets, 110);
                person.calls = [close(&local.streets, 130), close(&local.streets, 150)];
            }
        }
    }
}

pub(super) fn assign(
    city: &City,
    network: &Network,
    seed: u64,
    count: u32,
    start: u64,
    rush: bool,
) -> Vec<Resident> {
    if count == 0 {
        return Vec::new();
    }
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
        let node = i as u32;
        d.anchors.push(node);
        match n.kind.as_str() {
            "college" => d.colleges.push(node),
            "shopping" => d.market.push(node),
            "station" => d.station.push(node),
            // West end of the railway bridge on Botley Road. This side
            // has its own walk component, separate from the forecourt.
            "street" if (-557000..=-535000).contains(&n.x) && (240000..=248000).contains(&n.z) => {
                d.station.push(node)
            }
            _ => {}
        }
        if n.kind == "street" && n.width > 0 {
            d.local
                .entry(Area::at(n.x, n.z))
                .or_default()
                .streets
                .push(node);
        }
    }
    for (i, door) in city.doors.iter().enumerate() {
        let Some(d) = districts.get_mut(zones[door.node as usize] as usize) else {
            continue;
        };
        let place = DOOR | i as u32;
        let v = d.local.entry(Area::at(door.x, door.z)).or_default();
        match door.kind.as_str() {
            "glazed" => {
                v.shops.push(place);
                v.trades.push(place);
            }
            "boarded" => v.trades.push(place),
            _ => v.homes.push(place),
        }
    }
    let mut homes = BTreeMap::<Area, Vec<u32>>::new();
    for d in &mut districts {
        if d.anchors.len() < 2 {
            continue;
        }
        if d.local.is_empty() {
            let n = &city.walk.nodes[d.anchors[0] as usize];
            d.local.entry(Area::at(n.x, n.z)).or_default();
        }
        for (&area, v) in &mut d.local {
            if v.streets.is_empty() {
                v.streets.clone_from(&d.anchors);
            }
            // A school catchment and unrecorded household or business
            // entrances are inferred along streets, never inside a wall.
            let n = v.streets.len();
            let sites = |step: usize| {
                v.streets
                    .iter()
                    .skip((step / 2).min(n - 1))
                    .step_by(step)
                    .copied()
            };
            v.schools.extend(sites(90));
            if v.trades.len() < n.div_ceil(18) {
                v.trades.extend(sites(18));
            }
            if v.shops.len() < n.div_ceil(36) {
                v.shops.extend(sites(36));
            }
            d.businesses.extend_from_slice(&v.trades);
            if v.homes.len() < n.div_ceil(10) {
                v.homes.extend(sites(10));
            }
            if d.anchors.len() >= 24 || size == 1 {
                homes.entry(area).or_default().extend_from_slice(&v.homes);
            }
        }
        if d.colleges.len() >= 10 {
            // Public approaches to Somerville, St Hugh's Hall, LMH and
            // St Hilda's. For the last, the connected walk ends at the
            // Plain. See somervilleEntrance.js and viewer/registration.js.
            for (x, z) in [(74, -545), (470, -1028), (544, -1093), (1243, 520)] {
                let street = d
                    .anchors
                    .iter()
                    .copied()
                    .filter_map(|i| {
                        let n = &city.walk.nodes[i as usize];
                        let dx = n.x.abs_diff(x * 1000);
                        let dz = n.z.abs_diff(z * 1000);
                        (n.kind == "street" && dx < 10000 && dz < 10000)
                            .then(|| (dx * dx + dz * dz, i))
                    })
                    .min();
                if let Some((_, i)) = street {
                    d.halls.push(i);
                }
            }
            let lodgings = homes.entry(Area::University).or_default();
            lodgings.extend_from_slice(&d.colleges);
            if let Some(town) = d.local.get(&Area::Centre) {
                lodgings.extend(town.homes.iter().step_by(4).copied());
            }
        }
    }
    // Apportion even a scaled population across the places in this
    // survey, then shuffle identities independently of geography.
    let total: u64 = PLACES
        .iter()
        .filter(|(area, _)| homes.contains_key(area))
        .map(|(_, w)| u64::from(*w))
        .sum();
    let mut addresses = Vec::with_capacity(count as usize);
    let mut cumulative = 0;
    for &(area, weight) in PLACES {
        let Some(pool) = homes.get(&area) else {
            continue;
        };
        cumulative += u64::from(weight);
        let end = ((cumulative * u64::from(count) + total / 2) / total) as usize;
        let places = (end - addresses.len()) as u64;
        for i in 0..places {
            // Midpoints preserve the source proportions in scaled runs.
            let slot = ((2 * i + 1) * u64::from(weight) / (2 * places)) as u32;
            let address = sample(pool, draw(seed, addresses.len() as u32, 3));
            addresses.push((area, address, slot));
        }
    }
    for i in (1..addresses.len()).rev() {
        let j = (u64::from(draw(seed, i as u32, 5)) * (i as u64 + 1) >> 32) as usize;
        addresses.swap(i, j);
    }
    // Draw the station complement out of its own settlement's quota.
    let duties = roster(city, network, &zones, addresses.len() as u32);
    for (i, beat) in duties.iter().enumerate() {
        let pos = point(city, beat.path[0]);
        let area = Area::at(pos.x, pos.z);
        if let Some(j) = addresses[i..].iter().position(|&(a, ..)| a == area) {
            addresses.swap(i, i + j);
        }
    }
    let mut residents = Vec::with_capacity(count as usize);
    let mut duties = duties.into_iter();
    for id in 1..=count {
        let (area, home, slot) =
            addresses
                .get(id as usize - 1)
                .copied()
                .unwrap_or((Area::Villages, NONE, 0));
        let mut person = Resident {
            rush,
            home,
            work: NONE,
            shop: NONE,
            calls: [NONE; 2],
            role: Role::Unassigned,
            profile: Profile::new(area, slot, seed, id),
            patrol: None,
            shift: None,
            visit: None,
            order: None,
            place: NONE,
            stage: 0,
            trips: 0,
            slot: NONE,
            scheduled: u64::MAX,
            wake: u64::MAX,
            pattern: draw(seed, id, 1),
            pace: 1200,
        };
        if let Some(beat) = duties.next() {
            let station = beat.path[0];
            let pos = point(city, station);
            person.profile = Profile {
                area: Area::at(pos.x, pos.z),
                female: false,
                age: if id % 3 == 0 { Age::Young } else { Age::Mature },
                dress: garb::CONSTABLE,
                variant: person.pattern % 30,
                student_return: None,
                born_abroad: person.profile.born_abroad,
                companion: Companion::Alone,
            };
            person.home = station;
            person.work = station;
            person.shop = station;
            person.calls = [station; 2];
            person.role = Role::Constable;
            person.pace = beat.pace;
            person.patrol = Some(Box::new(beat));
        } else if home != NONE {
            let d = &districts[zones[access(city, home) as usize] as usize];
            d.place(city, &mut person, seed, id);
        }
        if person.role == Role::Dependent {
            person.place = home;
        }
        residents.push(person);
    }
    super::cooper::assign(city, network, seed, &mut residents);
    if !rush {
        super::pubs::assign(city, network, seed, &mut residents, &zones, false);
    }
    super::cooper::orders::assign(city, network, seed, &mut residents);
    // The central bars draw on the same households as the works.
    // Honour their existing shifts, visits and parcel collections.
    if !rush {
        super::pubs::assign(city, network, seed, &mut residents, &zones, true);
    }
    for person in &mut residents {
        if !matches!(person.role, Role::Dependent | Role::Unassigned) {
            person.start(city, start);
        }
    }
    residents
}
