//! A persistent aerial screw. Each voyage is a vertical lift, a level
//! crossing of the surveyed skyline, and (on request) a vertical descent.
use super::*;
use crate::direction;

use crate::protocol::{entity::AIRCRAFT as SCREW, flight_action::*};
const DECK: i32 = 520;
const STEP: u64 = 2 * HZ;
const SKIDS: i32 = 1450;
const ROTOR: i32 = 2850;

#[derive(Clone, Serialize, Deserialize)]
pub(super) struct Aircraft {
    pose: Pose,
    // Leg origin, final aim and level in survey mm.
    from: [i32; 3],
    aim: [i32; 3],
    level: i32,
    elapsed: u64,
    duration: u64,
    landing: bool,
    // Pilot demand, actual velocity and residual millimetres, ordered X,Z,Y.
    demand: [i32; 3],
    velocity: [i32; 3],
    residual: [i32; 3],
}

fn bearing(x: i32, z: i32) -> (i32, i32) {
    if x.abs().max(z.abs()) < 10000 {
        direction(x * 100000, z * 100000)
    } else {
        direction(x, z)
    }
}

fn terrain(city: &City, x: i32, z: i32) -> Option<i32> {
    city.ground(x, z, 80_000, false)
        .or_else(|| city.ground(x, z, 80_000, true))
        .map(|n| n[2])
}

fn suitable(city: &City, [x, z, y]: [i32; 3]) -> bool {
    city.clear(x, z, SKIDS)
        && city.roof(x, z, ROTOR).is_none_or(|h| h <= y + 400)
        && !city.gates.iter().any(|g| inside(g, x, z, ROTOR))
}

// A cubic with zero velocity at both ends. At its midpoint the speed is
// 3/2 of the mean. The fixed-point products fit signed 64-bit words.
fn ease(a: i32, b: i32, elapsed: u64, duration: u64) -> i32 {
    const SCALE: i64 = 1 << 28;
    let t = elapsed as i64 * SCALE / duration as i64;
    let frac = (t * t / SCALE) * (3 * SCALE - 2 * t) / SCALE;
    a + ((b - a) as i64 * frac / SCALE) as i32
}

impl Aircraft {
    pub(super) fn new(city: &City) -> Option<Self> {
        // The survey sets aside the first landing for the aerial screw.
        let [x, z, y] = *city.landings.first().filter(|&&site| suitable(city, site))?;
        let pose = Pose {
            id: SCREW,
            kind: kind::AIRCRAFT,
            x,
            z,
            y: y + DECK,
            dz: -UNIT,
            ..Pose::default()
        };
        Some(Self {
            pose,
            from: [x, z, pose.y],
            aim: [x, z, pose.y],
            level: pose.y,
            elapsed: 0,
            duration: 1,
            landing: false,
            demand: [0; 3],
            velocity: [0; 3],
            residual: [0; 3],
        })
    }
    fn phase(&mut self, action: u32, duration: u64) {
        self.from = [self.pose.x, self.pose.z, self.pose.y];
        self.elapsed = 0;
        self.duration = duration.max(1);
        self.pose.action = action;
        self.pose.flags = bits::pack_airborne(u32::from(
            (CLIMB..=DESCEND).contains(&action) || action == PILOT,
        ));
        self.pose.speed = 0;
    }
    fn plan(&mut self, city: &City, aim: [i32; 3]) {
        let [x, z, y] = aim;
        let a = self.pose.x;
        let b = self.pose.z;
        let d = distance(x - a, z - b);
        let mut level =
            (y + 24_000).max(self.pose.y + if self.pose.flags == 0 { 24_000 } else { 0 });
        if d > 1_200_000 {
            // Bound long journeys by the high-water mark for the full
            // survey, including streets between the endpoint districts.
            for rect in &city.roofs {
                level = level.max(rect[6] + 8000)
            }
            for node in &city.walk.nodes {
                level = level.max(node.y + 24000)
            }
        } else {
            // At two metres between samples the extra metre covers
            // the full swept rotor, even over a thin chimney cap.
            let steps = (d + 1999) / 2000;
            for i in 0..=steps {
                let sample =
                    |a: i32, b: i32| a + ((b - a) as i64 * i as i64 / steps.max(1) as i64) as i32;
                let (u, v) = (sample(a, x), sample(b, z));
                if let Some(h) = city.roof(u, v, ROTOR + 1000) {
                    level = level.max(h + 8000)
                }
                if let Some([_, _, h]) = city.ground(u, v, 12000, false) {
                    level = level.max(h + 24000)
                }
            }
        }
        self.aim = aim;
        self.level = level;
    }
    fn climb(&mut self) {
        let ticks = (self.level - self.pose.y).unsigned_abs() as u64 * 3 * HZ / 32_000;
        self.phase(CLIMB, ticks.max(2 * HZ));
    }
    fn cruise(&mut self) {
        let (x, z) = (self.aim[0] - self.pose.x, self.aim[1] - self.pose.z);
        let d = distance(x, z);
        if d == 0 {
            self.phase(HOVER, 1);
            return;
        }
        let (dx, dz) = bearing(x, z);
        self.pose.dx = dx;
        self.pose.dz = dz;
        self.phase(CRUISE, (d as u64 * 3 * HZ / 72_000).max(2 * HZ));
    }
    fn approach(&mut self, city: &City, site: [i32; 3]) {
        let [x, z, y] = site;
        let target = [x, z, y + DECK];
        if self.pose.x != x || self.pose.z != z {
            self.plan(city, target);
            self.climb();
        } else {
            self.aim = target;
            let ticks = (self.pose.y - target[2]).unsigned_abs() as u64 * 3 * HZ / 20_000;
            self.phase(DESCEND, ticks.max(2 * HZ));
        }
    }
    fn pilot(&mut self, c: &Command) {
        if self.pose.action != PILOT {
            self.velocity = [self.pose.dx, self.pose.dz, 0]
                .map(|v| (v as i64 * self.pose.speed as i64 / UNIT as i64) as i32);
            self.residual = [0; 3];
            self.phase(PILOT, 1);
        }
        let scale = distance(c.x, c.z).max(36_000) as i64;
        self.demand = [
            (c.x as i64 * 36_000 / scale) as i32,
            (c.z as i64 * 36_000 / scale) as i32,
            c.value.clamp(-19_000, 19_000),
        ];
        self.landing = false;
    }
    fn steer(&mut self, city: &City) -> bool {
        let mut step = [0; 3];
        for (i, d) in step.iter_mut().enumerate() {
            let v = &mut self.velocity[i];
            *v += (self.demand[i] - *v).clamp(-300, 300);
            let amount = *v + self.residual[i];
            *d = amount / HZ as i32;
            self.residual[i] = amount % HZ as i32;
        }
        let [u, v, h] = step;
        let p = &mut self.pose;
        let (x, z) = (p.x + u, p.z + v);
        let Some(y) = terrain(city, x, z) else {
            return false;
        };
        // Cover the entire step, including a diagonal turn beside a spire.
        // Climb over an obstacle only as fast as the machine can ascend.
        let floor = (y + 4000).max(city.roof(x, z, ROTOR + distance(u, v)).unwrap_or(y) + 1800);
        if p.y < floor {
            p.y += (floor - p.y).min(270);
            p.speed = 0;
            if u != 0 || v != 0 {
                (p.dx, p.dz) = bearing(u, v)
            }
        } else {
            p.y = (p.y + h).min(y + 300_000).max(floor);
            p.x = x;
            p.z = z;
            p.speed = distance(self.velocity[0], self.velocity[1]);
            p.travel = p.travel.wrapping_add(distance(u, v));
            if p.speed > 0 {
                (p.dx, p.dz) = bearing(self.velocity[0], self.velocity[1])
            }
        }
        self.aim = [p.x, p.z, p.y];
        self.level = p.y;
        if self.velocity == [0; 3] && self.demand == [0; 3] {
            self.phase(HOVER, 1)
        }
        true
    }
    fn move_leg(&mut self) {
        let at = |a, b| ease(a, b, self.elapsed, self.duration);
        let p = &mut self.pose;
        if p.action == CRUISE {
            let x = at(self.from[0], self.aim[0]);
            let z = at(self.from[1], self.aim[1]);
            let d = distance(x - p.x, z - p.z);
            p.travel = p.travel.wrapping_add(d);
            p.speed = d.saturating_mul(HZ as i32);
            p.x = x;
            p.z = z;
        } else {
            if p.action == CLIMB && (p.x != self.aim[0] || p.z != self.aim[1]) {
                // Swing to the course during the lift, at no more than
                // a quarter-turn a second. Choose the same side at 180°.
                let (dx, dz) = bearing(self.aim[0] - p.x, self.aim[1] - p.z);
                let (u, v) = (p.dx as i64, p.dz as i64);
                if u * dx as i64 + v * dz as i64 >= 999_650_000_000 {
                    (p.dx, p.dz) = (dx, dz)
                } else {
                    let sign = if u * dz as i64 >= v * dx as i64 {
                        1
                    } else {
                        -1
                    };
                    (p.dx, p.dz) = direction(
                        (u - v * sign * 26186 / 1000000) as i32,
                        (v + u * sign * 26186 / 1000000) as i32,
                    );
                }
            }
            p.y = at(
                self.from[2],
                if p.action == CLIMB {
                    self.level
                } else {
                    self.aim[2]
                },
            );
        }
    }
}

impl Traffic {
    pub(super) fn flying(&self) -> bool {
        self.player.is_some_and(|p| p.parent == SCREW)
    }
    pub(super) fn flight_obstacle(&self) -> Option<Obstacle> {
        let a = self.aircraft.as_ref()?;
        let p = a.pose;
        let low = match p.action {
            CLIMB => p.y - a.from[2] < 4000,
            DESCEND => p.y - a.aim[2] < 5000,
            _ => p.flags == 0,
        };
        low.then_some(Obstacle {
            body: None,
            floor: None,
            id: SCREW,
            x: p.x,
            z: p.z,
            radius: SKIDS,
        })
    }
    pub(super) fn flight_pose(&self) -> Option<Pose> {
        self.aircraft.as_ref().map(|a| a.pose)
    }
    pub(super) fn flight_inspect(&self, id: u32) -> Option<Value> {
        let a = self.aircraft.as_ref().filter(|_| id == SCREW)?;
        Some(
            json!({"id":SCREW,"kind":"aerial_screw","pose":a.pose,"destination":a.aim,
            "airborne":a.pose.flags!=0,"aboard":self.flying(),"landing":a.landing,"level":a.level}),
        )
    }
    pub(super) fn flight_valid(&self, _city: &City) -> Result<(), String> {
        if let Some(a) = &self.aircraft {
            let p = a.pose;
            if p.id != SCREW
                || p.kind != kind::AIRCRAFT
                || p.action > PILOT
                || a.demand
                    .iter()
                    .chain(&a.velocity)
                    .any(|v| v.unsigned_abs() > 40_000)
                || a.residual.iter().any(|v| v.unsigned_abs() >= HZ as u32)
                || p.flags != u32::from((CLIMB..=DESCEND).contains(&p.action) || p.action == PILOT)
                || a.duration == 0
                || a.duration > 4_000_000
                || a.elapsed > a.duration
                || a.from
                    .iter()
                    .chain(&a.aim)
                    .chain([p.x, p.z, p.y, a.level].iter())
                    .any(|v| v.unsigned_abs() > 110_000_000)
                || p.dx.unsigned_abs() > 2_000_000
                || p.dz.unsigned_abs() > 2_000_000
                || self.flying() && (p.action == PARK || !matches!(self.journey, Journey::Free))
            {
                return Err("Invalid flight".into());
            }
        } else if self.flying() {
            return Err("Missing aircraft".into());
        }
        Ok(())
    }
    pub(super) fn flight_detach(&mut self) {
        if !self.flying() {
            return;
        }
        if let Some(a) = self.aircraft.as_mut() {
            if a.pose.flags != 0 {
                if a.pose.action == PILOT {
                    a.demand = [0; 3]
                }
                a.landing = true
            } else {
                a.landing = false;
                a.phase(PARK, 1)
            }
        }
    }
    pub(super) fn flight_command(
        &mut self,
        city: &City,
        c: &Command,
        _events: &mut Vec<Event>,
    ) -> bool {
        let aboard = self.flying();
        let Some(a) = self.aircraft.as_mut() else {
            return false;
        };
        let Some(player) = self.player.as_mut() else {
            return false;
        };
        if c.target != 0 && c.target != SCREW {
            return false;
        }
        if c.verb == command::PILOT {
            if !aboard || !matches!(a.pose.action, CLIMB | CRUISE | HOVER | PILOT) {
                return false;
            }
            a.pilot(c);
            return true;
        }
        if c.verb == command::LAND {
            if !aboard || !matches!(a.pose.action, BOARD | CLIMB | CRUISE | HOVER | PILOT) {
                return false;
            }
            if a.pose.action == PILOT {
                a.demand = [0; 3]
            }
            a.landing = true;
            return true;
        }
        let Some(y) = terrain(city, c.x, c.z) else {
            return false;
        };
        if aboard && matches!(a.pose.action, BOARD | CLIMB | CRUISE | HOVER | PILOT) {
            // Re-survey the new course from the current position. While
            // boarding, finish the existing step before beginning the lift.
            a.plan(city, [c.x, c.z, y + DECK]);
            if a.pose.action != BOARD {
                a.climb();
            }
        } else {
            if a.pose.action != PARK
                || player.parent != 0
                || distance(a.pose.x - player.x, a.pose.z - player.z) > 4000
                || (a.pose.y - player.y).abs() > 1500
            {
                return false;
            }
            for i in 1..=12 {
                let x = player.x + (a.pose.x - player.x) * i / 12;
                let z = player.z + (a.pose.z - player.z) * i / 12;
                if !city.clear(x, z, 230) {
                    return false;
                }
            }
            player.parent = SCREW;
            self.movement = [0; 4];
            a.plan(city, [c.x, c.z, y + DECK]);
            a.phase(BOARD, STEP);
        }
        a.landing = false;
        true
    }
    pub(super) fn flight_step(
        &mut self,
        city: &City,
        now: u64,
        people: &Population,
        events: &mut Vec<Event>,
    ) {
        let aboard = self.flying();
        let Some(a) = self.aircraft.as_mut().filter(|a| a.pose.action != PARK) else {
            return;
        };
        let clear = |x: i32, z: i32| {
            !people.occupied(city, now - 1, x, z, 1900)
                && !self.drivers.iter().any(|d| {
                    let p = d.pose;
                    if (p.x - x).abs().max((p.z - z).abs()) > 9000 {
                        return false;
                    }
                    let model = &city.vehicles[d.model as usize];
                    model.footprint(p).iter().any(|&[along, r]| {
                        let (u, v) = model.disc(p, along);
                        distance(u - x, v - z) < SKIDS + r
                    })
                })
        };
        a.elapsed = (a.elapsed + 1).min(a.duration);
        let done = a.elapsed == a.duration;
        let phase = a.pose.action;
        if matches!(phase, CLIMB | CRUISE | DESCEND) {
            a.move_leg();
        } else if phase == PILOT && !a.steer(city) {
            a.phase(HOVER, 1);
            events.push(Event::new(now, event::BLOCKED, SCREW, 0))
        }
        if let Some(p) = self.player.as_mut().filter(|p| p.parent == SCREW) {
            let (mut x, mut z, mut y) = (a.pose.x, a.pose.z, a.pose.y);
            if phase == ALIGHT {
                x += a.pose.dz / 800;
                z -= a.pose.dx / 800;
                y -= DECK;
            }
            let left = if matches!(phase, BOARD | ALIGHT) {
                (a.duration - a.elapsed + 1) as i32
            } else {
                1
            };
            p.x += (x - p.x) / left;
            p.z += (z - p.z) / left;
            p.y += (y - p.y) / left;
            p.dx = a.pose.dx;
            p.dz = a.pose.dz;
            p.speed = a.pose.speed;
            p.action = if phase == ALIGHT {
                5
            } else if phase == BOARD {
                3
            } else {
                4
            };
            if phase == ALIGHT && done {
                p.parent = 0;
                p.action = 0
            }
        }
        match phase {
            BOARD if done => {
                a.climb();
                events.push(Event::new(now, event::TAKEOFF, SCREW, PLAYER))
            }
            CLIMB if done => a.cruise(),
            CRUISE if done => a.phase(HOVER, 1),
            HOVER if a.landing => {
                let site = city
                    .landings
                    .iter()
                    .filter_map(|&s| {
                        let d = distance(s[0] - a.pose.x, s[1] - a.pose.z);
                        // An abandoned machine cannot be steered out of a
                        // district with no landing nearby. Let it fly home.
                        (!aboard || d <= 80000).then_some((d, s))
                    })
                    .filter(|&(_, s)| suitable(city, s) && clear(s[0], s[1]))
                    .min_by_key(|p| p.0);
                if let Some((_, s)) = site {
                    a.approach(city, s)
                } else {
                    a.landing = false;
                    events.push(Event::new(now, event::BLOCKED, SCREW, 0))
                }
            }
            DESCEND if a.pose.y - a.aim[2] < 5000 && !clear(a.pose.x, a.pose.z) => {
                a.landing = false;
                a.climb();
                events.push(Event::new(now, event::BLOCKED, SCREW, 0))
            }
            DESCEND if done => {
                a.landing = false;
                if aboard {
                    a.phase(ALIGHT, STEP)
                } else {
                    a.phase(PARK, 1);
                    events.push(Event::new(now, event::LANDED, SCREW, 0))
                }
            }
            ALIGHT if done => {
                a.phase(PARK, 1);
                events.push(Event::new(now, event::LANDED, SCREW, PLAYER))
            }
            _ => {}
        }
    }
}
