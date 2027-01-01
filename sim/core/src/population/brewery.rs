//! A gate, time recorder and work stations on the same walking survey as
//! the street. Only the shifts are saved. Rebuild paths and tread heights
//! from the compiled city when loading a session.
use super::cooper::{PRESS, Shift};
use super::*;
use crate::{
    Traffic, UNIT, direction,
    protocol::garb::*,
    services::town::{
        self, BROOM, CHOP, CUP, EXPLAIN, INSPECT, LISTEN, OFFER, READ, SWEEP, TALK, TEA, WRAP,
        cooper as works,
    },
};

mod hanley;
mod lion;

const MIN: u64 = 60 * HZ;
const SEATED_SIP: u32 = 16;
const TEACUP: u32 = 17;
type Plan = (i32, i32);
type Mark = (i32, i32, i32);

pub(super) struct Brewery {
    pub name: &'static str,
    pub first: u32,
    approach: &'static [Plan],
    face: Plan,
    departments: &'static [&'static [Job]],
}
pub(super) struct Job {
    pub name: &'static str,
    pub dress: u32,
    pub female: bool,
    hours: (u64, u64),
    route: &'static [Mark],
    face: Plan,
    action: u32,
    item: u32,
    rounds: &'static [Round],
}
struct Round {
    start: u64,
    minutes: u64,
    route: &'static [Mark],
    face: Plan,
    action: u32,
    item: u32,
}
pub(super) const SITES: [&Brewery; 2] = [&lion::WORKS, &hanley::WORKS];

pub(super) fn post(slot: u32) -> Option<(&'static Brewery, &'static Job)> {
    SITES
        .into_iter()
        .find_map(|s| Some((s, s.jobs().nth(slot.checked_sub(s.first)? as usize)?)))
}

fn leg(a: Mark, b: Mark) -> (u32, u64) {
    let length = crate::distance(b.0 - a.0, b.1 - a.1) as u32;
    let pace = if a.2.abs_diff(b.2) > 100 { 760 } else { 1110 };
    (length, (u64::from(length) * HZ).div_ceil(pace))
}

impl Brewery {
    pub fn jobs(&self) -> impl Iterator<Item = &'static Job> {
        self.departments
            .iter()
            .flat_map(|department| department.iter())
    }

    pub fn entrance(&self, city: &City) -> Option<u32> {
        let (x, z) = self.approach[0];
        city.walk
            .nodes
            .iter()
            .enumerate()
            .filter(|(_, n)| {
                matches!(n.kind.as_str(), "walk" | "street")
                    && n.x.abs_diff(x) < 7000
                    && n.z.abs_diff(z) < 7000
            })
            .min_by_key(|(_, n)| (n.x - x).pow(2) + (n.z - z).pow(2))
            .map(|(i, _)| i as u32)
    }
    fn clock(&self) -> Mark {
        let &(x, z) = self.approach.last().unwrap();
        (x, z, 0)
    }
    // Include the short walk from the public route to the first mark.
    pub fn approach_time(&self) -> u64 {
        2 * HZ
            + self
                .approach
                .windows(2)
                .map(|p| leg((p[0].0, p[0].1, 0), (p[1].0, p[1].1, 0)).1)
                .sum::<u64>()
    }

    fn floor(&self, city: &City, (x, z, y): Mark) -> Point {
        let ground = |a, b| {
            city.ground(a, b, 5000, false)
                .expect("brewery outside terrain")[2]
        };
        let feet = if y == 0 {
            ground(x, z)
        } else if self.first == hanley::WORKS.first {
            let (a, b) = hanley::base(x, z);
            ground(a, b) + y
        } else {
            lion::FLOOR + y
        };
        Point {
            x,
            z,
            y: city.deck(x, z, feet, true).ok().flatten().unwrap_or(feet),
        }
    }
}

impl Job {
    fn seat(&self) -> Option<i32> {
        match self.name {
            "Drayman" => Some(320),
            "Drayman’s mate" => Some(-320),
            _ => None,
        }
    }

    pub fn activity(&self, tick: u64) -> &'static str {
        let now = tick % DAY / MIN;
        match self
            .rounds
            .iter()
            .find(|r| (r.start..r.start + r.minutes).contains(&now))
        {
            Some(r) if matches!(r.action, TEA | SEATED_SIP) => "tea_break",
            Some(_) => "on_round",
            None => "at_work",
        }
    }

    pub fn hours(&self) -> (u64, u64) {
        (self.hours.0 * MIN, self.hours.1 * MIN)
    }
    pub fn duration(&self, site: &Brewery) -> u64 {
        let mut prev = site.clock();
        self.route
            .iter()
            .map(|&p| {
                let dt = leg(prev, p).1;
                prev = p;
                dt
            })
            .sum()
    }
}

struct Stop {
    at: Point,
    time: u64,
    travel: u32,
}
struct Path(Vec<Stop>);

impl Path {
    fn new(city: &City, site: &Brewery, from: Mark, route: impl Iterator<Item = Mark>) -> Self {
        let mut stops = vec![Stop {
            at: site.floor(city, from),
            time: 0,
            travel: 0,
        }];
        let mut a = from;
        for b in route {
            let (d, t) = leg(a, b);
            if d == 0 {
                continue;
            }
            let last = stops.last().unwrap();
            stops.push(Stop {
                at: site.floor(city, b),
                time: last.time + t,
                travel: last.travel + d,
            });
            a = b;
        }
        Self(stops)
    }
    fn end(&self) -> &Stop {
        self.0.last().unwrap()
    }

    // Reverse the same treads on the return. The foot cycle measures
    // horizontal travel, even across the speed change on a landing.
    fn walk(&self, age: u64, reverse: bool) -> Pose {
        let end = self.end();
        let t = if reverse {
            end.time.saturating_sub(age)
        } else {
            age.min(end.time)
        };
        debug_assert!(self.0.len() > 1);
        let i = self.0.partition_point(|m| m.time < t).max(1);
        let (a, b) = (&self.0[i - 1], &self.0[i]);
        let span = b.time - a.time;
        let p = a.at.lerp(b.at, (t - a.time) as u32, span as u32);
        let d = b.travel - a.travel;
        let stride = a.travel + (u64::from(d) * (t - a.time) / span) as u32;
        let sign = if reverse { -1 } else { 1 };
        let (dx, dz) = direction(
            (b.at.x - a.at.x) * 100 * sign,
            (b.at.z - a.at.z) * 100 * sign,
        );
        let pace = (u64::from(d) * HZ / span) as u32;
        Pose {
            kind: kind::TOWNSPERSON,
            x: p.x,
            y: p.y,
            z: p.z,
            dx,
            dz,
            speed: if age >= end.time { 0 } else { pace as i32 },
            travel: if reverse { end.travel - stride } else { stride } as i32,
            flags: bits::pack_pace(pace),
            ..Pose::default()
        }
    }
    fn stand(&self, id: u32, face: Plan, action: u32, item: u32, age: u64) -> Pose {
        let Point { x, y, z } = self.end().at;
        let (dx, dz) = direction((face.0 - x) * 100, (face.1 - z) * 100);
        let task = match action {
            SEATED_SIP if age % (48 * HZ) >= 4 * HZ => {
                if age / (11 * HZ) % 2 == 0 {
                    17
                } else {
                    18
                }
            }
            TEA if age % (42 * HZ) >= 5 * HZ => LISTEN,
            _ => action,
        };
        Pose {
            kind: kind::TOWNSPERSON,
            x,
            y,
            z,
            dx,
            dz,
            action: town::gesture(id, task, item, age),
            flags: bits::pack_pace(1020)
                | bits::pack_prop(u32::from(
                    item != 0 && task < SEATED_SIP && !matches!(task, READ | SWEEP | CHOP | TEA),
                )),
            ..Pose::default()
        }
    }
}

pub(super) struct Staff {
    pub id: u32,
    pub site: &'static Brewery,
    job: &'static Job,
    passage: Path,
    path: Path,
    rounds: Vec<Path>,
}

impl Staff {
    pub fn new(city: &City, id: u32, door: u32, site: &'static Brewery, job: &'static Job) -> Self {
        let p = point(city, door);
        let mut passage = Path::new(
            city,
            site,
            (p.x, p.z, 0),
            site.approach.iter().map(|&(a, b)| (a, b, 0)),
        );
        passage.0[0].at = p;
        let path = Path::new(city, site, site.clock(), job.route.iter().copied());
        let start = *job.route.last().unwrap();
        let rounds = job
            .rounds
            .iter()
            .map(|r| Path::new(city, site, start, r.route.iter().copied()))
            .collect();
        Self {
            id,
            site,
            job,
            passage,
            path,
            rounds,
        }
    }

    fn pose(&self, city: &City, traffic: &Traffic, shift: &Shift, tick: u64) -> Option<Pose> {
        let out = shift.out();
        let time = self.path.end().time;
        if shift.arrived == 0 || tick < shift.arrived || shift.punch + PRESS + 2 * time > out {
            return None;
        }
        if tick < shift.punch || tick >= out + PRESS {
            let outbound = tick >= out + PRESS;
            let approach = self.site.approach_time();
            let age = if outbound {
                tick - out - PRESS
            } else {
                let left = shift.punch - tick;
                let queue = left / (5 * HZ) * HZ + (left % (5 * HZ)).min(HZ);
                (tick - shift.arrived).min(approach.saturating_sub(queue))
            };
            let mut p = self
                .passage
                .walk(age * self.passage.end().time / approach, outbound);
            if !outbound && age < tick - shift.arrived && (shift.punch - tick) % (5 * HZ) >= HZ {
                p.speed = 0;
                p.flags |= bits::pack_held(1);
            }
            return Some(p);
        }
        if tick < shift.punch + PRESS || tick >= out {
            let (item, age) = if tick >= out {
                (works::CARD_OUT, tick - out)
            } else {
                (works::CARD_IN, tick - shift.punch)
            };
            return Some(
                self.passage
                    .stand(shift.slot, self.site.face, works::PUNCH, item, age),
            );
        }
        let age = tick - shift.punch - PRESS;
        if age < time {
            return Some(self.path.walk(age, false));
        }
        if tick + time >= out {
            return Some(self.path.walk(tick + time - out, true));
        }
        if let Some(side) = self.job.seat()
            && let Some(d) = traffic.beer_dray(city, self.site.name)
        {
            if side < 0
                && let Some(p) = traffic.unloading(city, d)
            {
                return Some(p);
            }
            // The dray renderer owns the seated body. Inspection follows
            // the same resident at the driver's bench, including delays.
            return Some(Pose {
                kind: kind::TOWNSPERSON,
                parent: d.id,
                x: d.x + (1685 * d.dx - side * d.dz) / UNIT,
                z: d.z + (1685 * d.dz + side * d.dx) / UNIT,
                y: d.y + 1120,
                dx: d.dx,
                dz: d.dz,
                speed: d.speed,
                ..Pose::default()
            });
        }
        for (r, path) in self.job.rounds.iter().zip(&self.rounds) {
            let start = r.start * MIN;
            let end = start + r.minutes * MIN;
            let t = tick % DAY;
            if !(start..end).contains(&t) || t - start > age - time {
                continue;
            }
            let duration = path.end().time;
            return Some(if t < start + duration {
                path.walk(t - start, false)
            } else if t + duration >= end {
                path.walk(t + duration - end, true)
            } else {
                path.stand(shift.slot, r.face, r.action, r.item, t - start - duration)
            });
        }
        Some(self.path.stand(
            shift.slot,
            self.job.face,
            self.job.action,
            self.job.item,
            age - time,
        ))
    }
}

impl Population {
    pub(crate) fn drayman(&self, city: &City, name: &str) -> Option<(u32, u32)> {
        self.dray_crew(city, name, 320, self.state.tick)
    }
    pub(crate) fn dray_mate(&self, city: &City, name: &str) -> Option<(u32, u32)> {
        self.dray_crew(city, name, -320, self.state.tick)
    }
    pub(crate) fn staffed_round(&self, city: &City, name: &str, departure: u64) -> bool {
        [320, -320]
            .into_iter()
            .all(|seat| self.dray_crew(city, name, seat, departure).is_some())
    }
    fn dray_crew(&self, city: &City, name: &str, seat: i32, t: u64) -> Option<(u32, u32)> {
        let driver = self
            .index(city)
            .works
            .breweries
            .iter()
            .find(|s| s.site.name == name && s.job.seat() == Some(seat))?;
        let p = &self.state.people[driver.id as usize - 1];
        let shift = p.shift.as_ref()?;
        // After a clock jump a worker may already be home. Their card
        // still records whether they were present for the earlier call.
        ((t < self.state.tick || self.on_site(driver.id))
            && shift.can_work()
            && t >= shift.punch + PRESS + driver.path.end().time
            && t + driver.path.end().time < shift.out())
        .then_some((driver.id, p.profile.outfit()))
    }

    pub(super) fn in_breweries(
        &self,
        city: &City,
        traffic: &Traffic,
        tick: u64,
        mut emit: impl FnMut(u32, Pose),
    ) {
        for staff in &self.index(city).works.breweries {
            if !self.on_site(staff.id) {
                continue;
            }
            let p = &self.state.people[staff.id as usize - 1];
            let shift = p.shift.as_ref().unwrap();
            if let Some(mut pose) = staff.pose(city, traffic, shift, tick) {
                pose.id = staff.id;
                pose.flags |= bits::pack_outfit(p.profile.outfit()) | bits::pack_fitted(1);
                emit(shift.slot, pose);
            }
        }
    }
    pub(super) fn brewery_pose(
        &self,
        city: &City,
        traffic: &Traffic,
        tick: u64,
        id: u32,
    ) -> Option<Pose> {
        if !self.on_site(id) {
            return None;
        }
        let p = &self.state.people[id as usize - 1];
        let shift = p.shift.as_ref()?;
        let staff = self
            .index(city)
            .works
            .breweries
            .iter()
            .find(|s| s.id == id)?;
        let mut pose = staff.pose(city, traffic, shift, tick)?;
        pose.id = id;
        pose.flags |= bits::pack_outfit(p.profile.outfit()) | bits::pack_fitted(1);
        Some(pose)
    }
}
