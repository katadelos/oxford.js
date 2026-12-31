//! Scheduled services own their physical state independently of renderer residency.
mod activities;
mod bells;
mod canal;
pub(crate) mod routines;
pub(crate) mod town;
mod transport;
pub(crate) use transport::tram_at;
use crate::city::direction;
use crate::{City, Command, DAY, Event, HZ, MAX_TICK, Pose, Route, UNIT};
use canal::Canal;
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};

pub(crate) use crate::protocol::entity::LOCK;
use crate::protocol::{
    bits,
    entity::{BOAT, TRAIN},
    event, kind,
};

#[derive(Serialize, Deserialize)]
struct Train {
    route: u32,
    clock: u64,
    held: bool,
}

#[derive(Serialize, Deserialize)]
pub struct Services {
    trains: Vec<Train>,
    canal: Canal,
    wet: bool,
    #[serde(skip)]
    survey: std::sync::OnceLock<routines::Index>,
    tick: u64,
}

pub(crate) fn validate_city(city: &City) -> Result<(), String> {
    activities::validate(city)?;
    if city
        .landings
        .iter()
        .flatten()
        .any(|v| v.unsigned_abs() > 100_000_000)
    {
        return Err("Invalid landing site".into());
    }
    if city.routes.len() > 6_000_000 {
        return Err("Too many service routes".into());
    }
    for route in &city.routes {
        let lengths = &route.lengths;
        if lengths.len() != route.points.len()
            || lengths.len() < 2
            || lengths[0] != 0
            || lengths.windows(2).any(|p| p[1] <= p[0])
        {
            return Err(format!("Invalid mileage on {}", route.name));
        }
        let end = lengths[lengths.len() - 1];
        if end > 500_000_000
            || !routines::valid(route)
            || route.stops.iter().any(|s| !(0..=end).contains(&s.at))
        {
            return Err(format!("Invalid stopping mark on {}", route.name));
        }
        match route.kind.as_str() {
            "train" => {
                if !(1..=DAY * 7).contains(&route.period)
                    || route.entry.unsigned_abs() > 60_000
                    || route.floor.unsigned_abs() > 10_000
                    || route
                        .stops
                        .iter()
                        .any(|s| !matches!(s.side, -1 | 1) || !matches!(s.direction, -1 | 1))
                    || route.phase > DAY * 7
                    || route.stops.is_empty()
                    || route.stops[0].arrive != 0
                    || route.stops.iter().any(|p| {
                        p.depart < p.arrive
                            || p.depart >= route.period
                            || p.depart - p.arrive != p.wait
                    })
                    || route.stops.windows(2).any(|s| s[0].depart >= s[1].arrive)
                    || route.profile.first() != Some(&[0, 0])
                    || route.profile.last() != Some(&[route.period as i32, end])
                    || route
                        .profile
                        .windows(2)
                        .any(|pair| pair[0][0] >= pair[1][0] || pair[0][1] > pair[1][1])
                {
                    return Err(format!("Invalid railway working on {}", route.name));
                }
            }
            "boat" => {
                if end <= 24_000
                    || route.widths.len() != lengths.len()
                    || route.widths.iter().any(|&w| !(1..=1_000_000).contains(&w))
                    || route.boats.iter().any(|b| {
                        !(12_000..=end - 12_000).contains(&b.at)
                            || !matches!(b.direction, -1 | 1)
                            || !(1..=5000).contains(&b.speed)
                    })
                {
                    return Err(format!("Invalid canal working on {}", route.name));
                }
            }
            _ => {}
        }
    }
    for gate in &city.gates {
        for e in &gate.events {
            if !city
                .routes
                .get(e.route as usize)
                .is_some_and(|r| r.kind == "train" && r.period == e.period)
            {
                return Err(format!("Unknown train at {}", gate.name));
            }
        }
    }
    for (index, lock) in city.locks.iter().enumerate() {
        if !city.routes.get(lock.route as usize).is_some_and(|r| {
            r.kind == "boat"
                && (30_000..=r.lengths[r.lengths.len() - 1] - 30_000).contains(&lock.at)
                && (lock.boat == -1
                    || r.boats
                        .get(lock.boat as usize)
                        .is_some_and(|b| b.at == lock.at - 1180))
        }) || city.locks[..index]
            .iter()
            .any(|l| l.route == lock.route && lock.boat >= 0 && l.boat == lock.boat)
            || lock.high <= lock.low
            || lock.high > 100_000
            || lock.low < -100_000
            || !(1..=60_000).contains(&lock.length)
            || !(1..=10_000).contains(&lock.width)
            || lock.dx.unsigned_abs() > UNIT as u32
            || lock.dz.unsigned_abs() > UNIT as u32
            || lock.x.unsigned_abs() > 100_000_000
            || lock.z.unsigned_abs() > 100_000_000
        {
            return Err(format!("Invalid lock at {}", lock.name));
        }
    }
    Ok(())
}

fn lerp(a: i32, b: i32, t: i32, length: i32) -> i32 {
    a + ((b - a) as i64 * t as i64 / length as i64) as i32
}
fn segment(route: &Route, at: i32) -> (usize, i32, i32) {
    let l = &route.lengths;
    let i = l.partition_point(|&v| v <= at).clamp(1, l.len() - 1) - 1;
    let span = l[i + 1] - l[i];
    (i, (at - l[i]).clamp(0, span), span)
}
fn point(route: &Route, at: i32) -> [i32; 3] {
    let (i, d, span) = segment(route, at);
    std::array::from_fn(|k| lerp(route.points[i][k], route.points[i + 1][k], d, span))
}
fn on_line(route: &Route, at: i32, chord: i32) -> Pose {
    let [x, z, y] = point(route, at);
    let [a, b, _] = point(route, at - chord);
    let [c, d, _] = point(route, at + chord);
    let (dx, dz) = direction(c - a, d - b);
    Pose {
        x,
        z,
        y,
        dx,
        dz,
        travel: at,
        ..Pose::default()
    }
}
fn visible(p: &Pose, x: i32, z: i32, radius: i32) -> bool {
    let dx = p.x as i64 - x as i64;
    let dz = p.z as i64 - z as i64;
    let r = radius as i64;
    dx.abs() <= r && dz.abs() <= r && dx * dx + dz * dz <= r * r
}

impl Train {
    fn elapsed(&self, r: &Route) -> u64 {
        (self.clock % r.period + r.period - r.phase % r.period) % r.period
    }
    fn station(&self, r: &Route) -> usize {
        let t = self.elapsed(r);
        r.stops.partition_point(|s| s.arrive <= t) - 1
    }
    fn pose(&self, r: &Route) -> Pose {
        let t = self.elapsed(r);
        let (at, speed) = routines::profile(r, t);
        let mut p = on_line(r, at, 2_000);
        let index = self.station(r);
        let stop = &r.stops[index];
        // At a reversal the adjacent track runs the other way. Both
        // ends of a heading chord must lie on this working's leg.
        let next = r
            .stops
            .get(index + 1)
            .map_or(*r.lengths.last().unwrap(), |s| s.at);
        if at - stop.at < 2000 || next - at < 2000 {
            let [a, b, _] = point(r, (at - 2000).max(stop.at));
            let [c, d, _] = point(r, (at + 2000).min(next));
            (p.dx, p.dz) = direction(c - a, d - b);
        }
        let wait = stop.depart.saturating_sub(t);
        p.id = TRAIN + self.route;
        p.kind = kind::TRAIN;
        p.speed = if self.held { 0 } else { speed };
        p.action = wait as u32;
        p.flags = bits::pack_train_stopped((wait > 0) as u32)
            | bits::pack_train_reverse((stop.direction < 0) as u32)
            | bits::pack_train_held(self.held as u32);
        p
    }
    fn tick(&mut self, r: &Route, clock: u64, tick: u64, events: &mut Vec<Event>) {
        self.held = self.clock == clock;
        if self.held {
            return;
        }
        self.clock = clock;
        let t = self.elapsed(r);
        let index = self.station(r);
        let stop = &r.stops[index];
        for (at, name) in [
            (stop.arrive, event::TRAIN_ARRIVED),
            (stop.depart, event::TRAIN_DEPARTED),
        ] {
            if at == t {
                events.push(Event::new(tick, name, TRAIN + self.route, index as u32))
            }
        }
    }
}

impl Services {
    pub(crate) fn manual_locks(&self) -> Vec<bool> {
        self.canal.manual_locks()
    }
    pub(crate) fn set_manual_locks(&mut self, manual: &[bool]) {
        self.canal.set_manual_locks(manual)
    }
    fn index(&self, city: &City) -> &routines::Index {
        self.survey.get_or_init(|| routines::Index::new(city))
    }
    pub fn pending_input(&self, id: u32) -> bool {
        self.canal.pending_input(id)
    }
    pub fn new(city: &City, start: u64) -> Self {
        let trains = city
            .routes
            .iter()
            .enumerate()
            .filter(|(_, r)| r.kind == "train")
            .map(|(i, _)| Train {
                route: i as u32,
                clock: start,
                held: false,
            })
            .collect();
        Self {
            trains,
            canal: Canal::new(city, start),
            wet: false,
            survey: Default::default(),
            tick: start,
        }
    }
    pub fn sync_trains(&mut self, clocks: &[u64]) {
        for t in &mut self.trains {
            t.clock = clocks[t.route as usize]
        }
    }
    fn doorway(&self, city: &City, train: u32, platform: bool) -> Option<Pose> {
        let t = self.trains.iter().find(|t| TRAIN + t.route == train)?;
        let r = &city.routes[t.route as usize];
        let station = &r.stops[t.station(r)];
        let mut p = t.pose(r);
        if platform && p.action < 2 * HZ as u32 {
            return None;
        }
        // The locomotive can run round, but the coaches do not turn.
        // Measure both aisle and platform in the original train frame.
        let [along, floor, right] = r.aisle();
        let forward = i64::from(along * station.direction);
        let lateral = i64::from(
            station.direction
                * if platform {
                    2420 * station.side
                } else {
                    -right
                },
        );
        p.x += ((forward * p.dx as i64 + lateral * p.dz as i64) / UNIT as i64) as i32;
        p.z += ((forward * p.dz as i64 - lateral * p.dx as i64) / UNIT as i64) as i32;
        p.y += if platform { 710 } else { floor };
        p.kind = kind::PLAYER;
        p.id = crate::PLAYER;
        p.parent = if platform { 0 } else { train };
        p.action = 0;
        p.flags = 0;
        Some(p)
    }
    pub fn alight(&self, city: &City, train: u32) -> Option<Pose> {
        let mut platform = self.doorway(city, train, true)?;
        if !city.clear(platform.x, platform.z, 0) {
            return None;
        }
        if let Some([_, _, y]) = city.ground(platform.x, platform.z, 3500, false)
            && (platform.y - y).abs() < 450
        {
            platform.y = y
        }
        Some(platform)
    }
    pub fn ride(&self, city: &City, train: u32) -> Option<Pose> {
        self.doorway(city, train, false)
    }
    pub fn board(&self, city: &City, train: u32, player: &Pose) -> Option<Pose> {
        let threshold = self.alight(city, train)?;
        if player.parent != 0
            || (player.y - threshold.y).unsigned_abs() > 1000
            || crate::distance(player.x - threshold.x, player.z - threshold.z) > 3200
        {
            return None;
        }
        for i in 1..8 {
            if !city.clear(
                lerp(player.x, threshold.x, i, 8),
                lerp(player.z, threshold.z, i, 8),
                0,
            ) {
                return None;
            }
        }
        self.ride(city, train)
    }
    pub fn tick(&mut self, city: &City, tick: u64, train_times: &[u64], events: &mut Vec<Event>) {
        self.tick = tick;
        for train in &mut self.trains {
            let i = train.route as usize;
            train.tick(&city.routes[i], train_times[i], tick, events);
        }
        self.canal.tick(city, tick, events);
    }
    pub fn command(&mut self, city: &City, cmd: &Command, events: &mut Vec<Event>) -> bool {
        self.canal.command(city, cmd, events)
    }
    pub fn sample(
        &self,
        city: &City,
        tick: u64,
        x: i32,
        z: i32,
        radius: i32,
        parent: u32,
        out: &mut Vec<Pose>,
    ) {
        let mut emit = |p: Pose| {
            if p.kind == kind::BELL || p.id == parent || visible(&p, x, z, radius) {
                out.push(p)
            }
        };
        for t in &self.trains {
            emit(t.pose(&city.routes[t.route as usize]))
        }
        self.canal.sample(city, tick, |p| {
            if p.kind == kind::BOAT
                && visible(&p, x, z, radius.saturating_add(48_000))
                && let Some(leader) = canal::leader(city, &self.index(city).tow, p)
            {
                emit(leader)
            }
            emit(p)
        });
        self.activities(city, &mut emit);
        self.index(city).poses(city, tick, x, z, radius, emit);
    }
    pub fn inspect(&self, city: &City, id: u32) -> Option<Value> {
        if let Some(t) = self.trains.iter().find(|t| TRAIN + t.route == id) {
            let r = &city.routes[t.route as usize];
            let station = t.station(r);
            let stop = &r.stops[station];
            return Some(
                json!({"id":id,"kind":"train","route":t.route,"service":r.name,"clock":t.clock,
                "held":t.held,"platform":self.alight(city,id),"aisle":self.ride(city,id),"station":stop.name,"next":r.stops[(station+1)%r.stops.len()].name,
                "dwell":stop.depart.saturating_sub(t.elapsed(r)),"pose":t.pose(r)}),
            );
        }
        self.canal
            .inspect(city, id, self.tick)
            .or_else(|| routines::inspect(city, self.tick, id))
            .or_else(|| self.activity(city, id))
    }
    pub fn validate(&self, city: &City) -> Result<(), String> {
        if self.tick > MAX_TICK
            || self.trains.iter().map(|t| t.route as usize).ne(city
                .routes
                .iter()
                .enumerate()
                .filter(|(_, r)| r.kind == "train")
                .map(|(i, _)| i))
            || self.trains.iter().any(|t| t.clock > MAX_TICK + 7 * DAY)
        {
            return Err("Invalid train schedule state".into());
        }
        self.canal.validate(city)
    }
}
