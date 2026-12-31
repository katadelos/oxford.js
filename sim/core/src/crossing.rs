//! Crossing interlocks. A hold delays just the train that needs this gate.
use crate::{City, Event, Gate, GateEvent, HZ, Obstacle, Pose};
use serde::{Deserialize, Serialize};

pub(crate) use crate::protocol::entity::GATE;
use crate::protocol::entity::{CROSSING_CART, CROSSING_WALKER};
use crate::protocol::{bits, event, garb, kind, unit::GATE_SWING as SWING};
const HOLD: u64 = 7 * HZ;
const RELEASE: u64 = HZ + HZ / 2;

#[derive(Serialize, Deserialize)]
struct Leaf {
    stopping: bool,
    swing: u32,
    train: bool,
    busy: bool,
}
#[derive(Serialize, Deserialize)]
struct Approach {
    index: usize,
    walker: i32,
    cart: i32,
}
#[derive(Serialize, Deserialize)]
pub struct Crossings {
    leaves: Vec<Leaf>,
    pub clocks: Vec<u64>,
    held: Vec<bool>,
    approach: Option<Approach>,
}
fn until(e: &GateEvent, clock: u64) -> u64 {
    (e.period + e.enter % e.period - clock % e.period) % e.period
}
fn condition(g: &Gate, clocks: &[u64]) -> (bool, bool) {
    let mut stopping = false;
    let mut train = false;
    for e in &g.events {
        let t = until(e, clocks[e.route as usize]);
        let age = (e.period - t) % e.period;
        train |= age < e.span;
        stopping |= t <= g.warning || age < e.span + RELEASE;
    }
    (stopping, train)
}
fn clock_count(city: &City) -> usize {
    city.routes
        .iter()
        .rposition(|r| r.kind == "train")
        .map_or(0, |i| i + 1)
}
impl Crossings {
    pub fn new(city: &City, start: u64, scenario: &str) -> Result<Self, String> {
        let mut clocks = vec![start; clock_count(city)];
        let approach = if scenario == "crossing" {
            let index = city
                .gates
                .iter()
                .position(|g| g.name == "eynsham")
                .ok_or("This city has no Eynsham crossing")?;
            let g = &city.gates[index];
            let e = g.events.first().ok_or("No Eynsham crossing movement")?;
            // Set the service phase at scenario creation. The gate is just about
            // to refuse new entries. A walker is already on the planking.
            clocks[e.route as usize] = (e.enter + e.period - g.warning - 1) % e.period;
            Some(Approach {
                index,
                walker: -g.reach + 100,
                cart: -g.reach - 5600,
            })
        } else {
            None
        };
        let leaves = city
            .gates
            .iter()
            .map(|g| {
                let (stopping, train) = condition(g, &clocks);
                Leaf {
                    stopping,
                    train,
                    swing: if stopping { SWING } else { 0 },
                    busy: false,
                }
            })
            .collect();
        let held = vec![false; clocks.len()];
        Ok(Self {
            leaves,
            clocks,
            held,
            approach,
        })
    }
    pub fn validate(&self, city: &City) -> Result<(), String> {
        if self.leaves.len() != city.gates.len()
            || self.clocks.len() != clock_count(city)
            || self.held.len() != self.clocks.len()
            || self
                .approach
                .as_ref()
                .is_some_and(|a| a.index >= self.leaves.len())
            || self.leaves.iter().any(|l| l.swing > SWING)
            || self
                .clocks
                .iter()
                .any(|t| *t > crate::MAX_TICK + crate::DAY * 7)
        {
            return Err("Invalid crossing state".into());
        }
        Ok(())
    }
    pub fn advance(
        &mut self,
        city: &City,
        tick: u64,
        events: &mut Vec<Event>,
        mut occupied: impl FnMut(usize, &Gate) -> bool,
    ) {
        self.held.fill(false);
        for (index, (g, leaf)) in city.gates.iter().zip(&self.leaves).enumerate() {
            if !leaf.stopping || leaf.swing == SWING {
                continue;
            }
            for e in &g.events {
                let route = e.route as usize;
                let ahead = until(e, self.clocks[route]);
                if (1..=HOLD).contains(&ahead) {
                    if ahead == HOLD && !leaf.busy {
                        events.push(Event::new(
                            tick,
                            event::TRAIN_HELD,
                            GATE + index as u32,
                            e.route,
                        ))
                    }
                    self.held[route] = true;
                }
            }
        }
        for (clock, hold) in self.clocks.iter_mut().zip(&self.held) {
            if !hold {
                *clock += 1;
            }
        }
        for (i, (g, leaf)) in city.gates.iter().zip(&mut self.leaves).enumerate() {
            let id = GATE + i as u32;
            let (shut, train) = condition(g, &self.clocks);
            let was_stopping = leaf.stopping;
            if shut && !was_stopping {
                events.push(Event::new(tick, event::GATE_WARNING, id, 0))
            }
            let mut busy = false;
            if let Some(a) = &mut self.approach
                && a.index == i
            {
                if a.walker < g.reach + 2000 {
                    let before = a.walker;
                    a.walker += 15;
                    if before <= g.reach + 560 && a.walker > g.reach + 560 {
                        events.push(Event::new(tick, event::WALKER_CLEAR, id, 0))
                    }
                }
                if (!shut && !was_stopping || a.cart > -g.reach - 5600) && a.cart < g.reach + 9000 {
                    let before = a.cart;
                    a.cart += 40;
                    if before <= g.reach + 1500 && a.cart > g.reach + 1500 {
                        events.push(Event::new(tick, event::CART_CLEAR, id, 0))
                    }
                }
                busy = a.walker <= g.reach + 560
                    || (a.cart > -g.reach - 5600 && a.cart <= g.reach + 1500);
            }
            if train != leaf.train {
                events.push(Event::new(
                    tick,
                    if train {
                        event::TRAIN_ENTER
                    } else {
                        event::TRAIN_CLEAR
                    },
                    id,
                    0,
                ));
            }
            if !shut {
                leaf.swing = leaf.swing.saturating_sub(1);
            } else if was_stopping && leaf.swing < SWING && !busy && !occupied(i, g) {
                leaf.swing += 1;
                if leaf.swing == SWING {
                    events.push(Event::new(tick, event::GATE_CLOSED, id, 0))
                }
            }
            leaf.busy = g.events.iter().any(|e| self.held[e.route as usize]);
            leaf.train = train;
            leaf.stopping = shut || leaf.swing > 0;
            if was_stopping && !leaf.stopping {
                events.push(Event::new(tick, event::GATE_OPEN, id, 0))
            }
        }
    }
    pub fn obstacles(&self, city: &City, out: &mut Vec<Obstacle>) {
        for (i, (l, g)) in self.leaves.iter().zip(&city.gates).enumerate() {
            if l.stopping {
                out.push(Obstacle {
                    body: None,
                    floor: None,
                    id: GATE + i as u32,
                    x: g.x,
                    z: g.z,
                    radius: g.reach,
                })
            }
        }
    }
    pub fn sample(&self, city: &City, mut push: impl FnMut(Pose)) {
        for (i, (l, g)) in self.leaves.iter().zip(&city.gates).enumerate() {
            push(Pose {
                id: GATE + i as u32,
                kind: kind::GATE,
                x: g.x,
                z: g.z,
                y: g.head,
                dx: g.dx,
                dz: g.dz,
                flags: bits::pack_stopping(l.stopping as u32)
                    | bits::pack_train_present(l.train as u32)
                    | bits::pack_busy(l.busy as u32),
                action: l.swing,
                ..Pose::default()
            });
        }
        if let Some(a) = &self.approach {
            let g = &city.gates[a.index];
            for (id, kind, along, side) in [
                (CROSSING_WALKER, kind::RESIDENT, a.walker, -g.width / 3),
                (CROSSING_CART, kind::CARRIAGE, a.cart, g.width / 5),
            ] {
                let (x, z) = g.point(along, side);
                push(Pose {
                    id,
                    kind,
                    x,
                    z,
                    y: g.head,
                    dx: g.dx,
                    dz: g.dz,
                    travel: along,
                    flags: if id == CROSSING_WALKER {
                        bits::pack_outfit(garb::BASE + 2 * garb::VARIANTS) | bits::pack_pace(900)
                    } else {
                        0
                    },
                    ..Pose::default()
                });
            }
        }
    }
}
