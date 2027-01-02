//! Oxford's portable clock and committed world. Continuous playback and direct clock jumps.
mod city;
mod crossing;
pub mod landscape;
pub mod population;
pub mod protocol;
mod services;
mod space;
mod traffic;
pub use city::*;
use crossing::Crossings;
use population::Population;
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use services::Services;
use space::Space;
use std::sync::Arc;
use traffic::Traffic;
pub use traffic::rules::Rules as TrafficRules;
#[cfg(feature = "workshop")]
pub use traffic::workshop::Boundary;

const SESSION: &[u8; 8] = b"OXSESS04";
const RULES: &str = env!("OXFORD_RULES");
use protocol::{command, entity, entity::PLAYER, event};
const MAX_TICK: u64 = DAY * 365 * 100;

pub use protocol::Pose;
#[derive(Default, Clone, Copy, Debug)]
pub struct Obstacle {
    pub(crate) body: Option<population::Body>,
    pub(crate) floor: Option<i32>,
    pub id: u32,
    pub x: i32,
    pub z: i32,
    pub radius: i32,
}

impl Obstacle {
    // The vehicle clearance also applies to people on stacked floors.
    // Gates and the low aircraft reserve their whole footprint.
    fn at_level(&self, y: i32) -> bool {
        self.floor.is_none_or(|h| h.abs_diff(y) <= 1650)
    }
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(default, deny_unknown_fields)]
pub struct Config {
    pub seed: u64,
    pub count: u32,
    pub start: u64,
    pub scenario: String,
    pub weather: String,
}
impl Default for Config {
    fn default() -> Self {
        Self {
            seed: 1897,
            count: population::DEFAULT_COUNT,
            start: 7 * 3600 * HZ,
            scenario: "day".into(),
            weather: "Clear".into(),
        }
    }
}
#[derive(Default, Clone, Debug, Serialize, Deserialize)]
#[serde(default, deny_unknown_fields)]
pub struct Command {
    pub tick: u64,
    pub sequence: u64,
    pub actor: u32,
    pub verb: String,
    pub x: i32,
    pub z: i32,
    pub target: u32,
    pub value: i32,
}
#[derive(Default, Clone, Debug, Serialize, Deserialize)]
#[serde(default, deny_unknown_fields)]
pub struct Stop {
    pub kind: String,
    pub id: u32,
}
#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct Progress {
    pub tick: u64,
    pub reason: String,
}
#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct Event {
    pub tick: u64,
    pub kind: String,
    pub id: u32,
    pub other: u32,
}
impl Event {
    pub fn new(tick: u64, kind: &str, id: u32, other: u32) -> Self {
        Self {
            tick,
            kind: kind.into(),
            id,
            other,
        }
    }
}

#[derive(Serialize, Deserialize)]
struct State {
    tick: u64,
    cursor: usize,
    population: Population,
    crossings: Crossings,
    traffic: Traffic,
    services: Services,
    weather: String,
}
#[derive(Serialize, Deserialize)]
struct Origin {
    visitor: traffic::jump::Origin,
    manual_locks: Vec<bool>,
}
#[derive(Serialize)]
struct Save<'a> {
    city: u64,
    config: &'a Config,
    origin: &'a Option<Origin>,
    commands: &'a [Command],
    state: &'a State,
}
#[derive(Deserialize)]
struct Loaded {
    city: u64,
    config: Config,
    origin: Option<Origin>,
    commands: Vec<Command>,
    state: State,
}

/// One mutable owner. Snapshots, presentation and the event reader have no
/// influence on command acceptance, route ordering or the passage of time.
pub struct Simulation {
    monitor: traffic::incidents::Monitor,
    city: Arc<City>,
    config: Config,
    origin: Option<Origin>,
    commands: Vec<Command>,
    state: State,
    sequence: u64,
    events: Vec<Event>,
    obstacles: Vec<Obstacle>,
}
impl Config {
    fn validate(&self, city: &City) -> Result<(), String> {
        if self.start > MAX_TICK
            || self.count > 1_000_000
            || (self.count > 0 && (city.walk.nodes.is_empty() || city.doors.is_empty()))
        {
            return Err("Invalid start, population or walk graph".into());
        }
        if !matches!(self.weather.as_str(), "Rain" | "Snow" | "Clear") {
            return Err("Unknown weather".into());
        }
        if !matches!(self.scenario.as_str(), "day" | "crossing" | "morning-rush") {
            return Err("Unknown scenario".into());
        }
        Ok(())
    }
}
impl Command {
    fn validate(&self) -> Result<(), String> {
        if self.tick > MAX_TICK
            || self.sequence == u64::MAX
            || self.x.unsigned_abs() > 100_000_000
            || self.z.unsigned_abs() > 100_000_000
        {
            return Err("Command out of range".into());
        }
        if !command::ALL.contains(&self.verb.as_str()) {
            return Err(format!("Unknown command {}", self.verb));
        }
        Ok(())
    }
}
impl Simulation {
    pub fn new(city: Arc<City>, config: Config) -> Result<Self, String> {
        Self::initialize(city, config, None)
    }
    pub fn shared_city(&self) -> Arc<City> {
        self.city.clone()
    }
    pub fn install_web_roofs(&mut self, bytes: Box<[u8]>) -> Result<(), String> {
        Arc::get_mut(&mut self.city)
            .ok_or("Cannot install roofs while the physical city is shared")?
            .install_roofs(bytes)
    }
    fn initialize(city: Arc<City>, config: Config, origin: Option<Origin>) -> Result<Self, String> {
        config.validate(&city)?;
        let tick = config.start;
        let crossings = Crossings::new(&city, tick, &config.scenario)?;
        let mut services = Services::new(&city, tick);
        services.set_weather(config.weather != "Clear");
        services.sync_trains(&crossings.clocks);
        let mut traffic = Traffic::new(&city, &config, origin.as_ref().map(|o| &o.visitor));
        if let Some(o) = &origin {
            services.set_manual_locks(&o.manual_locks);
            traffic.resume(&city, &services, &o.visitor, tick)?;
        }
        let mut obstacles = Vec::new();
        crossings.obstacles(&city, &mut obstacles);
        traffic.obstacles(&city, &mut obstacles);
        services.obstacles(&city, &mut obstacles);
        let population = Population::new(&city, &config, &obstacles);
        traffic.crew_drays(&city, &population);
        services.cycles.step(
            &city,
            tick,
            &population,
            &mut obstacles,
            config.weather != "Clear",
            true,
        );
        let state = State {
            tick,
            cursor: 0,
            population,
            crossings,
            traffic,
            services,
            weather: config.weather.clone(),
        };
        Ok(Self {
            monitor: Default::default(),
            city,
            config,
            origin,
            state,
            commands: Vec::new(),
            sequence: 0,
            events: Vec::new(),
            obstacles,
        })
    }
    /// Begin a new recorded interval at the selected minute of day. Earlier
    /// minutes mean tomorrow. No intermediate street events are generated.
    pub fn jump(&mut self, minute: u32) -> Result<(), String> {
        if minute >= 1440 {
            return Err("Expected a minute of day from 0 to 1439".into());
        }
        let today = self.tick() % DAY;
        let target = u64::from(minute) * 60 * HZ;
        if today / (60 * HZ) == u64::from(minute) {
            return Ok(());
        }
        let start = self.tick() + (target + DAY - today) % DAY;
        if start > MAX_TICK {
            return Err("Jump exceeds simulation time limit".into());
        }
        // A paused viewer may still have an uncommitted relocation, boarding
        // or settings change. Honour that single input boundary before leaving.
        if self
            .commands
            .get(self.state.cursor)
            .is_some_and(|cmd| cmd.tick == self.tick() + 1)
        {
            self.step();
        }
        let mut config = self.config.clone();
        config.start = start;
        config.weather.clone_from(&self.state.weather);
        let mut origin = Origin {
            visitor: self.state.traffic.origin(self.tick(), start),
            manual_locks: self.state.services.manual_locks(),
        };
        let cut = self.commands.partition_point(|cmd| cmd.tick <= start);
        for cmd in &self.commands[self.state.cursor..cut] {
            match cmd.verb.as_str() {
                command::WEATHER if (0..3).contains(&cmd.value) => {
                    config.weather = ["Clear", "Rain", "Snow"][cmd.value as usize].into()
                }
                command::LOCK_AUTO | command::LOCK_MANUAL => {
                    if let Some(i) = cmd.target.checked_sub(services::LOCK)
                        && let Some(lock) = origin.manual_locks.get_mut(i as usize)
                    {
                        *lock = cmd.verb == command::LOCK_MANUAL;
                    }
                }
                _ => {}
            }
        }
        let mut next = Self::initialize(self.city.clone(), config, Some(origin))?;
        next.commands = self.commands.split_off(cut);
        next.sequence = next
            .commands
            .iter()
            .map(|c| c.sequence)
            .max()
            .unwrap_or_default();
        *self = next;
        Ok(())
    }
    pub fn tick(&self) -> u64 {
        self.state.tick
    }
    pub fn config(&self) -> &Config {
        &self.config
    }
    pub fn enqueue(&mut self, mut cmd: Command) -> Result<(u64, u64), String> {
        if cmd.tick == 0 {
            cmd.tick = self.tick() + 1
        }
        if cmd.sequence == 0 {
            cmd.sequence = self.sequence + 1
        }
        cmd.validate()?;
        if matches!(
            cmd.verb.as_str(),
            command::FLY | command::LAND | command::PILOT | command::CHAUFFEUR
        ) {
            self.city.require_roofs()?;
        }
        if cmd.tick <= self.tick() {
            return Err("Tick already committed".into());
        }
        if cmd.sequence <= self.sequence {
            return Err("Expected an increasing command sequence".into());
        }
        let index = self.commands.partition_point(|c| c.tick <= cmd.tick);
        self.sequence = cmd.sequence;
        let accepted = (cmd.tick, cmd.sequence);
        self.commands.insert(index, cmd);
        Ok(accepted)
    }
    fn step(&mut self) {
        let event_start = self.events.len();
        let s = &mut self.state;
        let city = &self.city;
        let events = &mut self.events;
        s.tick += 1;
        let now = s.tick;
        while let Some(cmd) = self.commands.get(s.cursor).filter(|c| c.tick == now) {
            let accepted = match cmd.verb.as_str() {
                command::WEATHER if (0..3).contains(&cmd.value) => {
                    s.weather = ["Clear", "Rain", "Snow"][cmd.value as usize].into();
                    s.population.set_weather(cmd.value != 0);
                    s.services.set_weather(cmd.value != 0);
                    true
                }
                command::LOCK_AUTO | command::LOCK_MANUAL | command::LOCK => {
                    s.services.command(city, cmd, events)
                }
                _ => s
                    .traffic
                    .command(city, &s.services, &s.population, cmd, events),
            };
            events.push(Event::new(
                now,
                if accepted {
                    event::ACCEPTED
                } else {
                    event::REFUSED
                },
                cmd.actor,
                cmd.target,
            ));
            s.cursor += 1;
        }
        s.crossings.advance(city, now, events, |index, g| {
            s.traffic.gate_occupied(g)
                || s.services.cycles.gate_occupied(g)
                || s.population.gate_occupied(city, now - 1, index as u32)
        });
        self.obstacles.clear();
        s.crossings.obstacles(city, &mut self.obstacles);
        s.services.obstacles(city, &mut self.obstacles);
        s.population
            .works_step(city, now, &s.traffic, &mut self.obstacles, events);
        s.population.cab_obstacles(&mut self.obstacles);
        let fixed = self.obstacles.len();
        s.services.cycles.obstacles(&mut self.obstacles);
        s.traffic.tick(
            city,
            now,
            &s.population,
            &self.obstacles,
            &s.weather,
            events,
        );
        // Drivers have cleared the bicycles' previous positions. Advance
        // the bicycles against those committed vehicles before walkers.
        self.obstacles.truncate(fixed);
        s.traffic.obstacles(city, &mut self.obstacles);
        s.services.cycles.step(
            city,
            now,
            &s.population,
            &mut self.obstacles,
            s.weather != "Clear",
            false,
        );
        // Set passengers down before routing so the walk from the kerb
        // can begin on the very tick they leave their cab.
        s.population.cab_fares(city, now, &mut s.traffic);
        s.population.tick(
            city,
            now,
            &self.obstacles,
            s.services.cycles.approaches(),
            events,
        );
        let arrivals = events.len();
        s.services.tick(city, now, &s.crossings.clocks, events);
        s.traffic.station_arrivals(city, now, &events[arrivals..]);
        s.traffic.ride(city, &s.services, now, events);
        if events.len() != event_start {
            self.monitor.events(&events[event_start..], &s.traffic);
        }
        if now % HZ == 0 {
            let mut monitor = std::mem::take(&mut self.monitor);
            monitor.observe(self);
            self.monitor = monitor;
        }
    }
    fn wait_status(&self, stop: &Stop) -> Option<&'static str> {
        let c = &self.city;
        let id = stop.id;
        if !stop.kind.is_empty()
            && self.state.services.pending_input(id)
            && !self.commands[self.state.cursor..].iter().any(|cmd| {
                matches!(cmd.verb.as_str(), command::LOCK | command::LOCK_AUTO)
                    && (id == 0 || id == cmd.target)
            })
        {
            return Some(if stop.kind == event::INPUT_REQUIRED {
                "matched"
            } else {
                "input"
            });
        }
        let present = match stop.kind.as_str() {
            "" => return None,
            event::ORDER_COLLECTED | event::ORDER_HOME => self.state.population.collecting(c, id),
            event::CLOCK_IN | event::CLOCK_OUT => self.state.population.employed(c, id),
            event::CAB_READY | event::CAB_ARRIVED | event::MOTOR_ARRIVED => {
                return self
                    .state
                    .traffic
                    .cab_wait(stop, &self.commands[self.state.cursor..]);
            }
            event::CART_CLEAR | event::WALKER_CLEAR => {
                self.config.scenario == "crossing"
                    && c.gates.iter().enumerate().any(|(i, g)| {
                        g.name == "eynsham" && (id == 0 || id == crossing::GATE + i as u32)
                    })
            }
            event::GATE_WARNING
            | event::GATE_CLOSED
            | event::GATE_OPEN
            | event::TRAIN_HELD
            | event::TRAIN_ENTER
            | event::TRAIN_CLEAR => {
                c.gates.iter().enumerate().any(|(i, g)| {
                    !g.events.is_empty() && (id == 0 || id == crossing::GATE + i as u32)
                })
            }
            event::TRAIN_ARRIVED | event::TRAIN_DEPARTED => c
                .routes
                .iter()
                .enumerate()
                .any(|(i, r)| r.kind == "train" && (id == 0 || id == entity::TRAIN + i as u32)),
            event::LOCK_FINISHED
            | event::LOCK_STARTED
            | event::LOCK_RESERVED
            | event::LOCK_AUTO
            | event::LOCK_MANUAL
            | event::BOAT_CLEARED
            | event::BOAT_ENTERED
            | event::INPUT_REQUIRED => {
                !c.locks.is_empty()
                    && (id == 0
                        || (entity::LOCK..entity::LOCK + c.locks.len() as u32).contains(&id))
            }
            event::TAKEOFF | event::LANDED => self
                .state
                .traffic
                .flight_available(id, &self.commands[self.state.cursor..]),
            event::BOAT_TURNED
            | event::HELD
            | event::DEADLOCK
            | event::BLOCKED
            | event::ACCEPTED
            | event::RELOCATE
            | event::BOARDED
            | event::ALIGHTED => true,
            _ => return Some("invalid"),
        };
        (!present).then_some("lost")
    }
    pub fn advance(&mut self, through: u64, stop: &Stop, max_work: u32) -> Progress {
        let mut reason = "limit";
        if through < self.tick() || through > MAX_TICK || max_work == 0 {
            reason = "invalid";
        } else if let Some(status) = self.wait_status(stop) {
            reason = status;
        } else {
            let end = through.min(self.tick() + u64::from(max_work));
            while self.tick() < end {
                let first = self.events.len();
                self.step();
                if !stop.kind.is_empty() {
                    for e in &self.events[first..] {
                        if stop.kind == e.kind && (stop.id == 0 || stop.id == e.id) {
                            reason = "matched";
                            break;
                        }
                        if e.kind == event::REFUSED {
                            reason = "invalid";
                            break;
                        }
                        if e.kind == event::INPUT_REQUIRED && (stop.id == 0 || e.id == stop.id) {
                            reason = "input";
                            break;
                        }
                        if e.kind == event::BLOCKED && (stop.id == 0 || e.id == stop.id) {
                            reason = event::BLOCKED;
                            break;
                        }
                    }
                    if reason != "limit" {
                        break;
                    }
                    if self.events.len() != first
                        && let Some(status) = self.wait_status(stop)
                    {
                        reason = status;
                        break;
                    }
                }
            }
            if self.tick() < through && reason == "limit" {
                reason = "yield"
            }
        }
        Progress {
            tick: self.tick(),
            reason: reason.into(),
        }
    }
    pub fn events(&mut self) -> Vec<Event> {
        std::mem::take(&mut self.events)
    }
    /// Constant-time observation of one resident. Indoor residents have no street pose.
    pub fn resident_pose(&self, id: u32) -> Option<Pose> {
        self.state
            .population
            .resident_pose(&self.city, &self.state.traffic, self.tick(), id)
    }
    pub fn sample(&self, x: i32, z: i32, radius: i32) -> Vec<Pose> {
        let mut out = Vec::new();
        if radius < 0 || x.unsigned_abs() > 100_000_000 || z.unsigned_abs() > 100_000_000 {
            return out;
        }
        let r = radius.min(300_000_000);
        let city = &self.city;
        let tick = self.tick();
        let parent = self.state.traffic.attachment();
        let mut push = |p: Pose| {
            if p.id == PLAYER
                || p.id == parent
                || (p.x as i64 - x as i64).pow(2) + (p.z as i64 - z as i64).pow(2)
                    <= i64::from(r).pow(2)
            {
                out.push(p)
            }
        };
        self.state.crossings.sample(city, &mut push);
        self.state.traffic.sample(&mut push);
        self.state
            .services
            .sample(city, tick, x, z, r, parent, &mut out);
        for p in &mut out {
            self.state.traffic.surface_transport(city, p);
        }
        self.state
            .population
            .sample(city, &self.state.traffic, tick, x, z, r, &mut out);
        out
    }
    pub fn traffic_report(&self, id: u32) -> Value {
        self.monitor.report(id)
    }
    pub fn inspect(&self, id: u32) -> Value {
        if id == 0 {
            return json!({"tick":self.tick(),"start":self.config.start,"rules":RULES,"weather":self.state.weather,"world":format!("{:016x}",self.city.identity),
                "population":self.state.population.stats(),"traffic":self.state.traffic.stats(),"trafficIncidents":self.traffic_report(0),
                "crossings":self.state.crossings,"commands":self.state.cursor,"pending":self.commands.len()-self.state.cursor});
        }
        if id == entity::META {
            let c = &self.city;
            return json!({
                "vehicles":c.vehicles.iter().map(|v|&v.vehicle).collect::<Vec<_>>(),
                "garage":c.vehicles.iter().filter(|v|v.driving().is_some()).map(|v|v.id).collect::<Vec<_>>(),
                "mounts":c.vehicles.iter().map(|v|v.driving().map(|d|json!({
                    "centre":d.centre,"length":d.length,"eye":d.eye,"top":d.top,"reverse":d.reverse,"gears":d.gears.len()
                }))).collect::<Vec<_>>(),
                "cabEyes":c.seats.iter().map(|s|(&s.kind, s.seat)).collect::<std::collections::BTreeMap<_,_>>(),
                "aisles":c.routes.iter().map(|r|(r.kind=="train").then(||r.aisle())).collect::<Vec<_>>(),
                "seats":c.seats.iter().map(|s|&s.kind).collect::<Vec<_>>(),
                "gates":c.gates.iter().map(|g|&g.name).collect::<Vec<_>>(),
                "locks":c.locks.iter().map(|l|&l.name).collect::<Vec<_>>(),
                "trains":c.routes.iter().enumerate().filter_map(|(i,r)|(r.kind=="train").then_some(i)).collect::<Vec<_>>(),
                "routes":c.routes.iter().map(|r|json!({"kind":r.kind,"name":r.name})).collect::<Vec<_>>()
            });
        }
        if id <= self.config.count {
            return self
                .state
                .population
                .inspect(&self.city, &self.state.traffic, self.tick(), id);
        }
        if let Some(data) = self.state.services.inspect(&self.city, id) {
            return data;
        }
        if let Some(data) = self.state.traffic.inspect(&self.city, id) {
            return data;
        }
        let mut matched = None;
        self.state.crossings.sample(&self.city, |p| {
            if p.id == id {
                matched = Some(p)
            }
        });
        self.state.traffic.sample(|p| {
            if p.id == id {
                matched = Some(p)
            }
        });
        json!(matched)
    }
    pub fn checkpoint(&self) -> Result<Vec<u8>, String> {
        let mut bytes = city::encode(
            SESSION,
            &Save {
                city: self.city.identity,
                config: &self.config,
                origin: &self.origin,
                commands: &self.commands,
                state: &self.state,
            },
        )?;
        bytes.extend_from_slice(RULES.as_bytes());
        Ok(bytes)
    }
    pub fn restore(city: Arc<City>, bytes: &[u8], fork: Option<u64>) -> Result<Self, String> {
        city.require_roofs()?;
        let bytes = bytes
            .strip_suffix(RULES.as_bytes())
            .ok_or("Incompatible simulation rules or damaged session")?;
        Self::decode_state(city, SESSION, bytes, fork)
    }
    fn decode_state(
        city: Arc<City>,
        tag: &[u8; 8],
        bytes: &[u8],
        fork: Option<u64>,
    ) -> Result<Self, String> {
        let (
            _,
            Loaded {
                city: key,
                config,
                origin,
                mut commands,
                mut state,
            },
        ) = city::decode::<Loaded>(tag, bytes)?;
        if key != city.identity {
            return Err("Session requires a different physical city".into());
        }
        config.validate(&city)?;
        if state.tick < config.start
            || state.tick > MAX_TICK
            || state.cursor != commands.partition_point(|c| c.tick <= state.tick)
            || !commands
                .windows(2)
                .all(|p| (p[0].tick, p[0].sequence) < (p[1].tick, p[1].sequence))
        {
            return Err("Invalid session cursor".into());
        }
        for c in &commands {
            c.validate()?;
            if c.tick <= config.start {
                return Err("Invalid command time".into());
            }
        }
        if !matches!(state.weather.as_str(), "Rain" | "Snow" | "Clear") {
            return Err("Invalid weather".into());
        }
        if let Some(at) = fork {
            if at < config.start || at > state.tick {
                return Err("Fork outside recorded interval".into());
            }
            commands.truncate(commands.partition_point(|c| c.tick <= at));
            let mut sim = Self::initialize(city, config, origin)?;
            sim.sequence = commands
                .iter()
                .map(|c| c.sequence)
                .max()
                .unwrap_or_default();
            sim.commands = commands;
            while sim.tick() < at {
                sim.advance(at, &Stop::default(), 4096);
                sim.events.clear();
            }
            return Ok(sim);
        }
        state.crossings.validate(&city)?;
        state.traffic.validate(&city, state.tick)?;
        state.traffic.restore_fleet(&city);
        state.services.validate(&city)?;
        state.population.validate(&city, config.count, state.tick)?;
        state.population.validate_fares(&city, &state.traffic)?;
        let sequence = commands
            .iter()
            .map(|c| c.sequence)
            .max()
            .unwrap_or_default();
        Ok(Self {
            monitor: Default::default(),
            city,
            state,
            commands,
            config,
            origin,
            sequence,
            events: Vec::new(),
            obstacles: Vec::new(),
        })
    }
}
