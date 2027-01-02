//! Free exploration starts a selected rig in an empty lane near the map pin.
//! Ordinary drivers, street duties and the parked vehicle use separate slots.
use super::*;

const RUNOUT: i32 = 4_000;
const LOOKAHEAD: u64 = 4 * HZ; // Two seconds to board and two to move off.

// Only the selected vehicle occupies a street slot. Its engine or horses
// keep their condition while another vehicle is out.
#[derive(Clone, Serialize, Deserialize)]
pub(super) struct Condition {
    model: u32,
    since: u64,
    engine: engine::Engine,
    team: team::Team,
}
impl Condition {
    pub(super) fn valid(&self, city: &City, tick: u64) -> bool {
        self.since <= tick
            && self.team.valid()
            && city
                .vehicles
                .get(self.model as usize)
                .is_some_and(|m| m.driving().is_some() && self.engine.valid(m))
    }
}

impl Traffic {
    // Allocate a road slot only after a successful selection or when
    // carrying the visitor's own vehicle across a change of clock.
    pub(super) fn add_visitor_vehicle(&mut self, mut driver: Driver) {
        let i = self.drivers.len();
        driver.pose.id = BASE + i as u32;
        self.drivers.push(driver);
        self.motor.index = Some(i);
    }

    // A car appears while the player is still on the kerb. Allow for traffic
    // already on its way through both spaces, including as we pull away.
    fn boarding_clear(
        &self,
        city: &City,
        p: Pose,
        spec: &crate::DrivingSpec,
        foot: (i32, i32),
    ) -> bool {
        let span = (spec.length - spec.width) / 2;
        let rear = spec.centre - span;
        let front = spec.centre + span + RUNOUT;
        for d in &self.drivers {
            let mut q = d.pose;
            let reach = 16_000 + (LOOKAHEAD / HZ) as i32 * q.speed.abs();
            if q.id == p.id || (q.x - p.x).abs().max((q.z - p.z).abs()) > reach {
                continue;
            }
            let model = &city.vehicles[d.model as usize];
            let discs = model.footprint(q);
            // A moving team can change its line as it negotiates a turn.
            // Keep another shoulder's width for the sweep of the horse.
            let margin = if q.speed == 0 { 300 } else { 750 };
            let clashes = |q: Pose| {
                (q.y - p.y).abs() < 2500
                    && discs.iter().any(|&[at, r]| {
                        let (x, z) = model.disc(q, at);
                        let along = ((i64::from(x - p.x) * i64::from(p.dx)
                            + i64::from(z - p.z) * i64::from(p.dz))
                            / i64::from(UNIT)) as i32;
                        let (u, v) = ahead(p, along.clamp(rear, front));
                        distance(x - u, z - v) < r + spec.width / 2 + margin
                            || distance(x - foot.0, z - foot.1) < r + 260 + margin
                    })
            };
            if clashes(q) {
                return false;
            }
            if q.speed == 0 {
                continue;
            }
            let (line, stations) = d.track.line(city);
            for dt in (PERIOD..=LOOKAHEAD).step_by(PERIOD as usize) {
                if let Track::Freight {
                    route, slot, clock, ..
                } = d.track
                {
                    q = crate::services::routines::dray(city, route, slot, clock + dt);
                } else if let Some(&end) = stations.last() {
                    let at = d.at + d.pose.speed * dt as i32 / HZ as i32;
                    let at = if end > 0 && line.first() == line.last() {
                        at.rem_euclid(end)
                    } else {
                        at.clamp(0, end)
                    };
                    place(&mut q, line, stations, at);
                    q.x += d.shift[0];
                    q.z += d.shift[1];
                } else {
                    break;
                }
                if clashes(q) {
                    return false;
                }
            }
        }
        true
    }

    pub(super) fn select_vehicle(
        &mut self,
        city: &City,
        people: &Population,
        cmd: &Command,
    ) -> bool {
        let id = self.motor.index.map_or(0, |i| self.drivers[i].pose.id);
        if self.fleet.is_none() || cmd.target != 0 && cmd.target != id {
            return false;
        }
        let Some((model, spec)) = city
            .vehicles
            .iter()
            .filter_map(|v| v.driving().map(|s| (v, s)))
            .nth((cmd.value - 1) as usize)
        else {
            return false;
        };
        let road = &city.road;
        let mut lanes = Vec::new();
        for (index, &[from, to, _]) in road.edges.iter().enumerate() {
            let (a, b) = (&road.nodes[from as usize], &road.nodes[to as usize]);
            let (dx, dz) = (b.x - a.x, b.z - a.z);
            let len = distance(dx, dz);
            if len < 100 {
                continue;
            }
            let dot = (cmd.x - a.x) as i64 * dx as i64 + (cmd.z - a.z) as i64 * dz as i64;
            let along = (dot / len as i64).clamp(0, len as i64) as i32;
            let lerp = |x: i32, y: i32| x + ((y - x) as i64 * along as i64 / len as i64) as i32;
            let (x, z) = (lerp(a.x, b.x), lerp(a.z, b.z));
            let gap = distance(cmd.x - x, cmd.z - z);
            if gap > 200_000 {
                continue;
            }
            let [w, h] = road
                .widths
                .get(index)
                .copied()
                .unwrap_or([a.width, b.width]);
            let width = lerp(w, h);
            if width < spec.width + 200 {
                continue;
            }
            let left = (width / 4).min((width - spec.width - 400).max(0) / 2);
            let (dx, dz) = crate::direction(dx, dz);
            for sign in [1, -1] {
                let mut p = Pose {
                    id,
                    kind: kind::MOTOR,
                    flags: model.id,
                    x,
                    z,
                    y: lerp(a.y, b.y),
                    dx: dx * sign,
                    dz: dz * sign,
                    ..Pose::default()
                };
                p.x += (p.dz as i64 * left as i64 / UNIT as i64) as i32;
                p.z -= (p.dx as i64 * left as i64 / UNIT as i64) as i32;
                for shift in [0, -3000, 3000, -6000, 6000, -12000, 12000] {
                    let mut q = p;
                    (q.x, q.z) = ahead(p, shift - spec.centre);
                    let (cx, cz) = ahead(q, spec.centre);
                    lanes.push((distance(cmd.x - cx, cmd.z - cz), q));
                }
            }
        }
        lanes.sort_by_key(|&(gap, _)| gap);
        let aircraft = self.flight_obstacle();
        let clear = |x: i32, z: i32, r: i32, y: i32| {
            city.clear(x, z, r)
                && !people.occupied(city, cmd.tick - 1, x, z, r + 320)
                && city.deck(x, z, y, false).is_ok()
                && !aircraft.is_some_and(|o| distance(x - o.x, z - o.z) < r + o.radius)
                && !city.gates.iter().any(|g| inside(g, x, z, r))
        };
        let Some(&[nose, radius]) = model.discs.last() else {
            return false;
        };
        'choice: for (_, mut p) in lanes {
            let (a, b) = ahead(p, spec.centre);
            let Some(y) = city.road_level(a, b, spec.width / 2) else {
                continue;
            };
            p.y = y;
            let Some(mut levels) = spec.contacts(city, p) else {
                continue;
            };
            spec.settle(&mut p, levels);
            if !model.discs.iter().all(|&[at, r]| {
                let (x, z) = ahead(p, at);
                city.road_level(x, z, r - 80).is_some() && clear(x, z, r, y)
            }) {
                continue;
            }
            // Check the first roll as well as the resting footprint. A long
            // team's wheels and horse may approach different kerbs on a bend.
            let mut q = p;
            for step in (500..=RUNOUT).step_by(500) {
                (q.x, q.z) = ahead(p, step);
                let (x, z) = ahead(q, nose);
                let Some(next) = spec.contacts(city, q) else {
                    continue 'choice;
                };
                if next
                    .iter()
                    .zip(levels)
                    .any(|(&a, b)| a.abs_diff(b) > motor::STEP)
                    || !clear(x, z, radius + 150, q.y)
                    || city.road_level(x, z, radius - 80).is_none()
                {
                    continue 'choice;
                }
                levels = next;
                spec.settle(&mut q, levels);
            }
            for side in [-1, 1] {
                let (x, z) = ahead(p, spec.eye[0]);
                let step = side * (spec.width / 2 + 525);
                let x = x - (p.dz as i64 * step as i64 / UNIT as i64) as i32;
                let z = z + (p.dx as i64 * step as i64 / UNIT as i64) as i32;
                if !clear(x, z, 260, y) {
                    continue;
                }
                let Some(height) = city.tyre_level(x, z, y) else {
                    continue;
                };
                if !self.boarding_clear(city, p, spec, (x, z)) {
                    continue;
                }
                self.detach(city);
                self.player = Some(Pose {
                    id: PLAYER,
                    kind: kind::PLAYER,
                    x,
                    z,
                    y: height,
                    dx: p.dx,
                    dz: p.dz,
                    ..Pose::default()
                });
                let Some(i) = self.motor.index else {
                    let mut d = Driver::new(p, model.id);
                    d.team.rest(cmd.tick);
                    self.add_visitor_vehicle(d);
                    return true;
                };
                let d = &mut self.drivers[i];
                d.route(Track::Standing);
                d.engine.park();
                if d.model != model.id {
                    self.garage.push(Condition {
                        model: d.model,
                        since: cmd.tick,
                        engine: std::mem::take(&mut d.engine),
                        team: std::mem::take(&mut d.team),
                    });
                    if let Some(index) = self.garage.iter().position(|g| g.model == model.id) {
                        let stored = self.garage.swap_remove(index);
                        d.team = stored.team;
                        d.engine = stored.engine;
                        d.engine.cool(cmd.tick.saturating_sub(stored.since));
                    }
                }
                d.team.rest(cmd.tick);
                d.model = model.id;
                d.pose = p;
                d.signals = Default::default();
                d.steering = 0;
                d.pace = 0;
                return true;
            }
        }
        false
    }
}
