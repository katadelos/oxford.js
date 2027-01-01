//! Native development checkpoints have their own format, never accepted as
//! saved games. Bump this tag when the layout or meaning of State changes.
//! Reuse after behaviour edits still requires a matching city and all normal
//! state validation. A final continuous run starts at the original clock.
use super::*;
use crate::{Save, Simulation, city};
use std::sync::Arc;

const FORMAT: &[u8; 8] = b"OXTRAF01";

impl Simulation {
    pub fn workshop_save(&self) -> Result<Vec<u8>, String> {
        if self.state.traffic.playback.is_some() {
            return Err("A local comparison cannot replace a city checkpoint".into());
        }
        city::encode(
            FORMAT,
            &Save {
                city: self.city.identity,
                config: &self.config,
                origin: &self.origin,
                commands: &self.commands,
                state: &self.state,
            },
        )
    }
    pub fn workshop_load(city: Arc<City>, bytes: &[u8]) -> Result<Self, String> {
        Self::decode_state(city, FORMAT, bytes, None)
    }
    // Seeking a gameplay recording keeps the later player inputs for replay.
    pub fn workshop_seek(self, tick: u64) -> Result<Self, String> {
        if tick < self.config.start || tick > self.tick() {
            return Err("Seek outside the gameplay recording".into());
        }
        let mut sim = Self::initialize(self.city, self.config, self.origin)?;
        sim.commands = self.commands;
        sim.sequence = self.sequence;
        while sim.tick() < tick {
            sim.advance(tick, &Stop::default(), 4096);
            sim.events.clear();
        }
        sim.clear_observations();
        Ok(sim)
    }
    pub fn set_rules(&mut self, rules: rules::Rules) -> Result<(), String> {
        self.state.traffic.rules = rules.checked()?;
        Ok(())
    }
    pub fn street(&self, x: i32, z: i32) -> Value {
        self.state.traffic.street_info(&self.city, x, z)
    }
    pub fn workshop_incident(&self, kind: &str, id: u32, since: u64) -> Option<Event> {
        self.monitor.find(kind, id, since)
    }
    pub fn clear_observations(&mut self) {
        self.monitor = Default::default();
        self.events.clear();
    }
    pub fn traffic_sample(&self, id: u32) -> Value {
        let traffic = &self.state.traffic;
        if let Some(d) = traffic
            .queue_index(id)
            .and_then(|i| traffic.drivers.get(i))
            .filter(|d| d.pose.id == id)
        {
            let p = d.pose;
            return json!({"tick":self.tick(),"x":p.x,"z":p.z,"speed":p.speed,"blocking":d.blocking,
                "desired":d.desired,"held":d.held,"station":d.at,"shift":d.shift,"pull":d.pull});
        }
        let p = self
            .state
            .services
            .cycles
            .rider(id)
            .or_else(|| self.resident_pose(id));
        if let Some(p) = p {
            return json!({"tick":self.tick(),"x":p.x,"z":p.z,"speed":p.speed});
        }
        json!({"tick":self.tick(),"entity":self.inspect(id)})
    }
}

// A short comparison can replay distant traffic as recorded moving
// obstacles. Keep every incoming or departing vehicle, fare, service and
// decision close to the selected street live, including the approaches.
// The walking calendar, signals, animals, trams and bicycles stay on the
// same whole-city clock. The boundary is never used in saved sessions.
#[derive(Clone, Copy)]
struct Frame {
    pose: Pose,
    desired: i32,
    held: u64,
    blocking: u32,
    at: i32,
    shift: [i32; 2],
}

pub struct Boundary {
    centre: [i32; 2],
    target: u32,
    radius: i32,
    start: u64,
    frames: Vec<Vec<Frame>>,
}

impl Boundary {
    pub fn new(sim: &Simulation, centre: [i32; 2], radius: i32, target: u32) -> Self {
        Self {
            centre,
            target,
            radius: radius + 35_000,
            start: sim.tick(),
            frames: sim
                .state
                .traffic
                .drivers
                .iter()
                .map(|_| Vec::new())
                .collect(),
        }
    }
    pub fn record(&mut self, sim: &Simulation) {
        let elapsed = sim.tick() - self.start;
        for (j, d) in sim.state.traffic.drivers.iter().enumerate() {
            let frames = &mut self.frames[j];
            if frames.len() as u64 + 1 != elapsed {
                continue;
            }
            let p = d.pose;
            if p.id == self.target
                || d.work.is_none()
                || d.blocking != 0
                || d.boarding_fare()
                || !matches!(d.track, Track::Trip(_))
                || p.action != vehicle_action::FREE
                || distance(p.x - self.centre[0], p.z - self.centre[1]) <= self.radius
                || d.held > 0
                || d.back_until >= sim.tick()
            {
                frames.clear();
                continue;
            }
            frames.push(Frame {
                pose: p,
                desired: d.desired,
                held: d.held,
                blocking: d.blocking,
                at: d.at,
                shift: d.shift,
            });
        }
    }
    pub fn replay(self: &Arc<Self>, sim: &mut Simulation) -> Result<usize, String> {
        if sim.tick() != self.start || self.frames.len() != sim.state.traffic.drivers.len() {
            return Err("Mismatched traffic boundary".into());
        }
        let count = self.frames.iter().filter(|f| !f.is_empty()).count();
        sim.state.traffic.playback = Some(Playback {
            boundary: self.clone(),
            index: 0,
        });
        Ok(count)
    }
}

pub(super) struct Playback {
    boundary: Arc<Boundary>,
    pub(super) index: usize,
}
impl Playback {
    pub(super) fn has(&self, j: usize) -> bool {
        self.index < self.boundary.frames[j].len()
    }
    pub(super) fn apply(&self, j: usize, d: &mut Driver) -> bool {
        let Some(f) = self.boundary.frames[j].get(self.index) else {
            return false;
        };
        if d.pose.action != vehicle_action::FREE || !matches!(d.track, Track::Trip(_)) {
            return false;
        }
        d.pose = f.pose;
        d.at = f.at;
        d.desired = f.desired;
        d.held = f.held;
        d.blocking = f.blocking;
        d.shift = f.shift;
        true
    }
}
