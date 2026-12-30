//! Chamber ownership extends from the approach signal to stern clearance.
//! Actions, equalisation and blocked gates all use the same committed clock.
use super::{BOAT, LOCK, lerp, on_line, point, segment};
use crate::city::direction;
use crate::protocol::{bits, command, entity, event, kind, lock_action};
use crate::{City, Command, Event, HZ, Lock, MAX_TICK, Pose, Route, UNIT};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};

const BERTH: i32 = 1180;
const CONTROL: u64 = HZ / 4;
const WHARF: i32 = 12_000;
const OPEN_TICKS: u64 = 132;

#[derive(Serialize, Deserialize)]
pub(super) struct Canal {
    boats: Vec<Boat>,
    chambers: Vec<Chamber>,
    control: u64,
}
#[derive(Serialize, Deserialize)]
struct Boat {
    route: u32,
    at: i32,
    sign: i32,
    pace: i32,
    speed: i32,
    carry: i32,
    side: i32,
    room: i32,
    until: u64,
}
#[derive(Serialize, Deserialize)]
struct Motion {
    action: u32,
    start: u64,
    end: u64,
}
#[derive(Serialize, Deserialize)]
struct Chamber {
    owner: Option<usize>,
    inside: bool,
    leaving: bool,
    manual: bool,
    prompted: bool,
    full: bool,
    gates: [bool; 2],
    ready: u64,
    motion: Option<Motion>,
}
fn entry(b: &Boat) -> usize {
    (b.sign < 0) as usize
}
fn clearance(site: &Lock) -> i32 {
    site.length / 2 + 13_700
}
fn width(route: &Route, at: i32) -> i32 {
    let (i, t, n) = segment(route, at);
    lerp(route.widths[i], route.widths[i + 1], t, n)
}

impl Chamber {
    fn passage(&self, boats: &[Boat]) -> bool {
        self.owner
            .is_some_and(|i| self.leaving || (!self.inside && self.gates[entry(&boats[i])]))
    }
    fn allowed(&self, boats: &[Boat], action: u32) -> bool {
        if self.motion.is_some() || self.passage(boats) {
            return false;
        }
        match action {
            0 => self.full,
            1 => !self.full,
            2 => self.gates == [false, false] && !self.full,
            3 => self.gates == [false, false] && self.full,
            _ => false,
        }
    }
    fn next(&self, boats: &[Boat]) -> Option<u32> {
        if self.motion.is_some() || self.passage(boats) {
            return None;
        }
        if let Some(i) = self.owner {
            let gate = entry(&boats[i]) ^ self.inside as usize;
            if self.gates[1 - gate] {
                return Some((1 - gate) as u32);
            }
            if self.full != (gate == 0) {
                return Some(2 + gate as u32);
            }
            if !self.gates[gate] {
                return Some(gate as u32);
            }
            None
        } else {
            self.gates.iter().position(|open| *open).map(|v| v as u32)
        }
    }
    fn start(&mut self, site: &Lock, id: u32, tick: u64, action: u32, events: &mut Vec<Event>) {
        self.prompted = false;
        let duration = if action < 2 {
            OPEN_TICKS
        } else {
            5 * HZ + 3 * HZ * (site.high - site.low) as u64 / 1000
        };
        self.motion = Some(Motion {
            action,
            start: tick,
            end: tick + duration,
        });
        events.push(Event::new(tick, event::LOCK_STARTED, id, action));
    }
    fn tick(&mut self, site: &Lock, id: u32, boats: &[Boat], tick: u64, events: &mut Vec<Event>) {
        if let Some(m) = &self.motion {
            if tick < m.end {
                return;
            }
            let action = m.action;
            if action < 2 {
                let gate = &mut self.gates[action as usize];
                *gate = !*gate;
            } else {
                self.full = action == 2;
            }
            self.motion = None;
            self.ready = tick + HZ;
            events.push(Event::new(tick, event::LOCK_FINISHED, id, action));
        }
        if let Some(i) = self.owner {
            let b = &boats[i];
            if self.inside && self.gates[1 - entry(b)] {
                self.leaving = true
            }
        }
        if let Some(action) = self.next(boats) {
            if self.manual {
                if !self.prompted {
                    self.prompted = true;
                    events.push(Event::new(tick, event::INPUT_REQUIRED, id, action));
                }
            } else if tick >= self.ready {
                self.start(site, id, tick, action, events);
            }
        }
    }
    fn progress(&self, tick: u64) -> i32 {
        self.motion.as_ref().map_or(0, |m| {
            let t = tick.saturating_sub(m.start).min(m.end - m.start);
            (t * UNIT as u64 / (m.end - m.start)) as i32
        })
    }
    fn water(&self, site: &Lock, tick: u64) -> i32 {
        let (start, end) = if self.full {
            (site.high, site.low)
        } else {
            (site.low, site.high)
        };
        if !self.motion.as_ref().is_some_and(|m| m.action >= 2) {
            return start;
        }
        // Paddles consume the first and last 8% of the action. Flow is
        // fastest while the head difference between the pounds is large.
        let left = (920_000 - self.progress(tick)).clamp(0, 840_000) as i64;
        end + ((start - end) as i64 * left * left / (840_000_i64.pow(2))) as i32
    }
    fn pose(&self, site: &Lock, id: u32, tick: u64) -> Pose {
        let flags = bits::pack_manual(self.manual as u32)
            | bits::pack_full(self.full as u32)
            | bits::pack_gate_upper(self.gates[0] as u32)
            | bits::pack_gate_lower(self.gates[1] as u32)
            | bits::pack_inside(self.inside as u32)
            | bits::pack_leaving(self.leaving as u32);
        Pose {
            id,
            kind: kind::LOCK,
            x: site.x,
            z: site.z,
            dx: site.dx,
            dz: site.dz,
            y: self.water(site, tick),
            travel: self.progress(tick),
            flags,
            action: self
                .motion
                .as_ref()
                .map_or(lock_action::IDLE, |m| m.action + lock_action::UPPER),
            parent: self.owner.map_or(0, |i| BOAT + i as u32),
            ..Pose::default()
        }
    }
}

impl Canal {
    pub(super) fn manual_locks(&self) -> Vec<bool> {
        self.chambers.iter().map(|c| c.manual).collect()
    }
    pub(super) fn set_manual_locks(&mut self, manual: &[bool]) {
        for (chamber, &setting) in self.chambers.iter_mut().zip(manual) {
            chamber.manual = setting
        }
    }
    pub(super) fn pending_input(&self, id: u32) -> bool {
        self.chambers.iter().enumerate().any(|(i, c)| {
            (id == 0 || id == LOCK + i as u32) && c.manual && c.next(&self.boats).is_some()
        })
    }
    pub(super) fn new(city: &City, start: u64) -> Self {
        let mut boats = Vec::new();
        let mut base = vec![0; city.routes.len()];
        for (i, r) in city.routes.iter().enumerate() {
            if r.kind != "boat" {
                continue;
            }
            base[i] = boats.len();
            boats.extend(r.boats.iter().map(|seed| Boat {
                route: i as u32,
                at: seed.at,
                sign: seed.direction,
                pace: seed.speed,
                speed: 0,
                carry: 0,
                side: 0,
                room: 0,
                until: 0,
            }));
        }
        let chambers = city
            .locks
            .iter()
            .map(|l| {
                let owner = (l.boat >= 0).then(|| base[l.route as usize] + l.boat as usize);
                Chamber {
                    owner,
                    inside: owner.is_some(),
                    leaving: false,
                    manual: false,
                    prompted: false,
                    full: owner.is_none_or(|i| boats[i].sign > 0),
                    gates: [false; 2],
                    ready: start + 7 * HZ,
                    motion: None,
                }
            })
            .collect();
        Self {
            boats,
            chambers,
            control: start,
        }
    }

    // Re-evaluate the short braking horizon four times a second. A
    // hard remaining distance prevents stepping over a closed entrance.
    fn plan(&mut self, city: &City, tick: u64, events: &mut Vec<Event>) {
        for (index, (site, c)) in city.locks.iter().zip(&mut self.chambers).enumerate() {
            if c.owner.is_some() {
                continue;
            }
            let candidate = self
                .boats
                .iter()
                .enumerate()
                .filter_map(|(i, b)| {
                    if b.route != site.route {
                        return None;
                    }
                    let d = (site.at - b.at) * b.sign;
                    (1..62_000).contains(&d).then_some((d, i))
                })
                .min();
            if let Some((_, i)) = candidate {
                c.owner = Some(i);
                events.push(Event::new(
                    tick,
                    event::LOCK_RESERVED,
                    LOCK + index as u32,
                    BOAT + i as u32,
                ));
            }
        }
        for i in 0..self.boats.len() {
            let b = &self.boats[i];
            if b.until > tick {
                continue;
            }
            let route = &city.routes[b.route as usize];
            let length = route.lengths[route.lengths.len() - 1];
            let mut room = if b.sign > 0 {
                length - b.at - WHARF
            } else {
                b.at - WHARF
            };
            let mut pace = b.pace;
            let mut side = 0;
            for (site, c) in city.locks.iter().zip(&self.chambers) {
                if site.route != b.route {
                    continue;
                }
                let d = (site.at - b.at) * b.sign;
                if d.abs() < 34_000 {
                    pace = 1120
                }
                if c.owner == Some(i) {
                    if c.leaving {
                        continue;
                    }
                    room = room.min(if c.inside {
                        0
                    } else if c.gates[entry(b)] {
                        d - BERTH * b.sign
                    } else {
                        d - clearance(site)
                    });
                } else if d > 0 {
                    room = room.min(d - 56_000);
                }
            }
            for (j, other) in self.boats.iter().enumerate() {
                if i == j || b.route != other.route {
                    continue;
                }
                let gap = (other.at - b.at) * b.sign;
                if b.sign == other.sign {
                    if gap > 0 {
                        room = room.min(gap - 28_000)
                    }
                } else if gap.abs() < 57_000 {
                    let beam = width(route, b.at - 9000)
                        .min(width(route, b.at + 9000))
                        .min(width(route, b.at));
                    let offset = (beam / 2 - 1100).clamp(0, 1220);
                    side = side.max(offset * (57_000 - gap.abs()).min(30_000) / 30_000);
                }
            }
            let b = &mut self.boats[i];
            b.room = room.max(0);
            b.side += (side * b.sign - b.side).clamp(-112, 112);
            let limit = pace.min((1400_i64 * b.room as i64).isqrt() as i32);
            b.speed += (limit - b.speed).clamp(-175, 87 + ((tick / CONTROL) & 1) as i32);
        }
    }

    pub(super) fn tick(&mut self, city: &City, tick: u64, events: &mut Vec<Event>) {
        for (i, (c, site)) in self.chambers.iter_mut().zip(&city.locks).enumerate() {
            c.tick(site, LOCK + i as u32, &self.boats, tick, events);
        }
        if tick >= self.control {
            self.plan(city, tick, events);
            self.control = tick + CONTROL;
        }
        for (i, b) in self.boats.iter_mut().enumerate() {
            if b.until != 0 {
                if tick < b.until {
                    continue;
                }
                b.sign *= -1;
                b.until = 0;
                events.push(Event::new(tick, event::BOAT_TURNED, BOAT + i as u32, 0));
            }
            if b.room == 0 {
                continue;
            }
            b.carry += b.speed;
            let step = (b.carry / HZ as i32).min(b.room);
            b.carry %= HZ as i32;
            b.at += step * b.sign;
            b.room -= step;
            if b.room == 0 {
                b.speed = 0;
                b.carry = 0;
                let route = &city.routes[b.route as usize];
                if b.at == WHARF || b.at == route.lengths[route.lengths.len() - 1] - WHARF {
                    b.until = tick + 32 * HZ;
                }
            }
        }
        for (j, (site, c)) in city.locks.iter().zip(&mut self.chambers).enumerate() {
            let Some(i) = c.owner else { continue };
            let b = &self.boats[i];
            let id = LOCK + j as u32;
            if c.leaving && (b.at - site.at) * b.sign >= clearance(site) {
                c.owner = None;
                c.inside = false;
                c.leaving = false;
                events.push(Event::new(tick, event::BOAT_CLEARED, id, BOAT + i as u32));
            } else if !c.inside && b.at == site.at - BERTH {
                c.inside = true;
                c.ready = tick + HZ;
                events.push(Event::new(tick, event::BOAT_ENTERED, id, BOAT + i as u32));
            }
        }
    }
    pub(super) fn command(&mut self, city: &City, cmd: &Command, events: &mut Vec<Event>) -> bool {
        let Some(i) = cmd.target.checked_sub(LOCK) else {
            return false;
        };
        let Some(c) = self.chambers.get_mut(i as usize) else {
            return false;
        };
        match cmd.verb.as_str() {
            command::LOCK_AUTO | command::LOCK_MANUAL => {
                c.manual = cmd.verb == command::LOCK_MANUAL;
                c.prompted = false;
                events.push(Event::new(cmd.tick, &cmd.verb, cmd.target, cmd.actor));
            }
            command::LOCK if c.allowed(&self.boats, cmd.value as u32) => {
                c.manual = true;
                c.start(
                    &city.locks[i as usize],
                    cmd.target,
                    cmd.tick,
                    cmd.value as u32,
                    events,
                );
            }
            _ => return false,
        }
        true
    }

    fn boat_pose(&self, city: &City, i: usize, tick: u64) -> Pose {
        let b = &self.boats[i];
        let r = &city.routes[b.route as usize];
        let mut pose = on_line(r, b.at, 8700);
        let [x, z, _] = point(r, b.at - 8700);
        let [u, v, _] = point(r, b.at + 8700);
        pose.x = (x + u) / 2;
        pose.z = (z + v) / 2;
        pose.y = r.points[0][2];
        for (j, (site, c)) in city.locks.iter().zip(&self.chambers).enumerate() {
            if site.route != b.route {
                continue;
            }
            let d = b.at - site.at;
            if d > 0 {
                pose.y = site.low
            }
            if d.abs() >= clearance(site) {
                continue;
            }
            if c.owner == Some(i) {
                pose.parent = LOCK + j as u32;
                if c.inside || c.passage(&self.boats) {
                    pose.y = c.water(site, tick)
                }
            }
            let amount = (clearance(site) - d.abs()).min(4000);
            let align =
                |origin: i32, axis: i32| origin + (d as i64 * axis as i64 / UNIT as i64) as i32;
            pose.x = lerp(pose.x, align(site.x, site.dx), amount, 4000);
            pose.z = lerp(pose.z, align(site.z, site.dz), amount, 4000);
            (pose.dx, pose.dz) = direction(
                lerp(pose.dx, site.dx, amount, 4000),
                lerp(pose.dz, site.dz, amount, 4000),
            );
            break;
        }
        pose.x -= (b.side as i64 * pose.dz as i64 / UNIT as i64) as i32;
        pose.z += (b.side as i64 * pose.dx as i64 / UNIT as i64) as i32;
        pose.id = BOAT + i as u32;
        pose.kind = kind::BOAT;
        pose.dx *= b.sign;
        pose.dz *= b.sign;
        pose.speed = b.speed;
        pose.flags = bits::pack_boat_reverse((b.sign < 0) as u32)
            | bits::pack_boat_waiting((b.until > tick) as u32);
        pose
    }
    pub(super) fn sample(&self, city: &City, tick: u64, mut emit: impl FnMut(Pose)) {
        for i in 0..self.boats.len() {
            emit(self.boat_pose(city, i, tick))
        }
        for (i, (c, site)) in self.chambers.iter().zip(&city.locks).enumerate() {
            emit(c.pose(site, LOCK + i as u32, tick))
        }
    }
    pub(super) fn inspect(&self, city: &City, id: u32, tick: u64) -> Option<Value> {
        if let Some(i) = id.checked_sub(LOCK).map(|i| i as usize) {
            let c = self.chambers.get(i)?;
            let l = &city.locks[i];
            let allowed: Vec<_> = (0..4).filter(|&op| c.allowed(&self.boats, op)).collect();
            return Some(
                json!({"id":id,"kind":"lock","name":l.name,"manual":c.manual,
                "boat":c.owner.map(|v|BOAT+v as u32),"inside":c.inside,"leaving":c.leaving,"gates":c.gates,
                "next":c.next(&self.boats),"allowed":allowed,"water":c.water(l,tick),
                "motion":c.motion,"pose":c.pose(l,id,tick)}),
            );
        }
        let i = id.checked_sub(BOAT)? as usize;
        let b = self.boats.get(i)?;
        Some(
            json!({"id":id,"kind":"boat","route":b.route,"channel":city.routes[b.route as usize].name,
            "at":b.at,"direction":b.sign,"wait":b.until.saturating_sub(tick),"pose":self.boat_pose(city,i,tick)}),
        )
    }
    pub(super) fn validate(&self, city: &City) -> Result<(), String> {
        let mut i = 0;
        for (route, r) in city
            .routes
            .iter()
            .enumerate()
            .filter(|(_, r)| r.kind == "boat")
        {
            let end = r.lengths[r.lengths.len() - 1];
            for seed in &r.boats {
                let Some(b) = self.boats.get(i) else {
                    return Err("Missing boat".into());
                };
                if b.route != route as u32
                    || b.pace != seed.speed
                    || !matches!(b.sign, -1 | 1)
                    || !(WHARF..=end - WHARF).contains(&b.at)
                    || !(0..=5000).contains(&b.speed)
                    || !(0..HZ as i32).contains(&b.carry)
                    || !(-1220..=1220).contains(&b.side)
                    || b.room < 0
                    || b.room
                        > if b.sign > 0 {
                            end - WHARF - b.at
                        } else {
                            b.at - WHARF
                        }
                    || b.until > MAX_TICK + 32 * HZ
                {
                    return Err("Invalid boat state".into());
                }
                i += 1;
            }
        }
        if self.boats.len() != i
            || self.chambers.len() != city.locks.len()
            || self.control > MAX_TICK + CONTROL
        {
            return Err("Invalid navigation state".into());
        }
        for (index, (c, l)) in self.chambers.iter().zip(&city.locks).enumerate() {
            if c.inside && c.owner.is_none()
                || c.leaving && !c.inside
                || c.gates[0] && !c.full
                || c.gates[1] && c.full
                || c.owner.is_some_and(|b| {
                    self.boats.get(b).is_none_or(|v| v.route != l.route)
                        || self.chambers[..index].iter().any(|v| v.owner == Some(b))
                })
                || c.motion.as_ref().is_some_and(|m| {
                    m.action > 3 || m.start >= m.end || m.end > MAX_TICK + 3600 * HZ
                })
            {
                return Err("Invalid chamber state".into());
            }
        }
        Ok(())
    }
}

// Project the horse onto the authored bank 35 m ahead. Drop the line
// at a bridge hole, a lock or a turn that would carry it across the bank.
pub(super) fn leader(city: &City, paths: &[usize], p: Pose) -> Option<Pose> {
    if p.speed <= 50 || p.parent != 0 {
        return None;
    }
    let (x, z) = (p.x + p.dx * 35 / 1000, p.z + p.dz * 35 / 1000);
    if !(-3_330_000..=-195_000).contains(&z) {
        return None;
    }
    let mut best = 100_000_000i64;
    let mut horse = None;
    for &path in paths {
        for pair in city.routes[path].points.windows(2) {
            let [a, b, y] = pair[0];
            let [c, d, h] = pair[1];
            if x < a.min(c) - 10000
                || x > a.max(c) + 10000
                || z < b.min(d) - 10000
                || z > b.max(d) + 10000
            {
                continue;
            }
            let (u, v) = ((c - a) as i64, (d - b) as i64);
            let len = u * u + v * v;
            let dot = (x - a) as i64 * u + (z - b) as i64 * v;
            if dot <= 0 || dot >= len {
                continue;
            }
            let project =
                |a: i32, b: i32| a + (((b - a) as i128 * dot as i128) / len as i128) as i32;
            let (e, n) = (project(a, c), project(b, d));
            let dist = ((x - e) as i64).pow(2) + ((z - n) as i64).pow(2);
            if dist >= best || dist < 23_000_000 {
                continue;
            }
            let (mut dx, mut dz) = direction(c - a, d - b);
            let align = dx as i64 * p.dx as i64 + dz as i64 * p.dz as i64;
            if align.abs() < 950_000_000_000 {
                continue;
            }
            if align < 0 {
                dx = -dx;
                dz = -dz
            }
            best = dist;
            let flags = bits::pack_tow_side(u32::from(
                (x - e) as i64 * dz as i64 > (z - n) as i64 * dx as i64,
            ));
            horse = Some(Pose {
                id: entity::TOW_HORSE + (p.id - BOAT),
                parent: p.id,
                kind: kind::TOW_HORSE,
                x: e,
                z: n,
                dx,
                dz,
                y: project(y, h),
                flags,
                speed: p.speed,
                travel: if bits::boat_reverse(p.flags) != 0 {
                    -p.travel
                } else {
                    p.travel
                },
                ..Pose::default()
            })
        }
    }
    horse
}
