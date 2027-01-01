use super::*;
use crate::direction;

impl Traffic {
    pub(super) fn relocate(&mut self, city: &City, c: &Command, events: &mut Vec<Event>) -> bool {
        let (mut x, mut z) = (c.x, c.z);
        let feet = if c.actor == PLAYER {
            c.value
        } else {
            city.foot_level(x, z).unwrap_or(0)
        };
        let mut level = city.walking_level(x, z, feet, None);
        // A map pin can be inside a building. Only an obstructed pin
        // without a specified floor needs a nearby pavement instead.
        if c.actor != PLAYER
            && level == Err("obstacle")
            && let Some([a, b, h]) = city.nearest_node(x, z, 20_000, false)
        {
            (x, z) = (a, b);
            level = city.walking_level(x, z, h, None);
        }
        let Ok((y, deck)) = level else {
            return false;
        };
        if c.actor == PLAYER && !deck && feet.abs_diff(y) > 780 {
            return false;
        }
        self.detach(city);
        self.movement = [0; 4];
        self.player = Some(Pose {
            id: PLAYER,
            kind: kind::PLAYER,
            x,
            z,
            y,
            flags: u32::from(deck),
            dx: UNIT,
            ..Pose::default()
        });
        events.push(Event::new(c.tick, event::RELOCATE, PLAYER, 0));
        true
    }
    pub(super) fn walk(&mut self, cmd: &Command) -> bool {
        if self.player.is_none_or(|p| p.parent != 0) {
            return false;
        }
        let speed = distance(cmd.x, cmd.z);
        let limit = crate::protocol::walk_speed::FAST as i32;
        let v = |n: i32| (n as i64 * limit as i64 / speed.max(limit) as i64) as i32;
        self.movement = [v(cmd.x), v(cmd.z), 0, 0];
        true
    }
    pub(super) fn walk_step(
        &mut self,
        city: &City,
        tick: u64,
        people: &Population,
        obstacles: &[Obstacle],
    ) {
        let Some(p) = self.player.as_mut().filter(|p| p.parent == 0) else {
            return;
        };
        let [vx, vz, rx, rz] = self.movement;
        let hz = HZ as i32;
        if vx == 0 && vz == 0 {
            p.speed = 0;
            return;
        }
        let (a, b) = ((vx + rx) / hz, (vz + rz) / hz);
        self.movement[2] = (vx + rx) % hz;
        self.movement[3] = (vz + rz) % hz;
        (p.dx, p.dz) = direction(vx, vz);
        p.speed = 0;
        for (u, v) in [(a, b), (a, 0), (0, b)] {
            if u == 0 && v == 0 {
                continue;
            }
            let (x, z) = (p.x + u, p.z + v);
            let Ok((height, deck)) = city.walking_level(x, z, p.y, Some(p.flags == 1)) else {
                continue;
            };
            if !deck && people.occupied(city, tick - 1, x, z, 510)
                || obstacles.iter().any(|o| {
                    if o.id < GATE {
                        if !o.at_level(height) {
                            return false;
                        }
                        let next = distance(x - o.x, z - o.z);
                        return next < o.radius + 230 && next < distance(p.x - o.x, p.z - o.z);
                    }
                    let g = &city.gates[(o.id - GATE) as usize];
                    !inside(g, p.x, p.z, 300) && inside(g, x, z, 300)
                })
                || self
                    .yard
                    .as_ref()
                    .is_some_and(|yard| yard.blocks(x, z) && !yard.blocks(p.x, p.z))
                || self.drivers.iter().any(|d| {
                    let q = d.pose;
                    if (q.y - p.y).abs() > 2300 || (q.x - x).abs().max((q.z - z).abs()) > 6200 {
                        return false;
                    }
                    let vehicle = &city.vehicles[d.model as usize];
                    vehicle.footprint(q).iter().any(|&[along, r]| {
                        let (i, j) = vehicle.disc(q, along);
                        distance(x - i, z - j) < r + 230
                            && distance(x - i, z - j) < distance(p.x - i, p.z - j)
                    })
                })
            {
                continue;
            }
            p.x = x;
            p.z = z;
            p.flags = u32::from(deck);
            p.y = height;
            let step = distance(u, v);
            p.speed = step * hz;
            p.travel = p.travel.wrapping_add(step);
            break;
        }
    }
}

impl Traffic {
    pub(super) fn leave_vehicle(&mut self, city: &City, i: usize, now: u64) -> bool {
        let d = &self.drivers[i];
        if d.pose.speed != 0 {
            return false;
        }
        let (x, z) = ahead(d.pose, 450);
        for side in [-1650, 1650, -2400, 2400] {
            let x = x - (d.pose.dz as i64 * side / UNIT as i64) as i32;
            let z = z + (d.pose.dx as i64 * side / UNIT as i64) as i32;
            if city.clear(x, z, 285)
                && let Some(y) = city.foot_level(x, z)
            {
                let exit = Pose {
                    x,
                    z,
                    y,
                    ..self.player.unwrap()
                };
                self.journey = Journey::Road {
                    driver: i,
                    phase: Transfer::Alighting(now + 2 * HZ - 1, exit),
                };
                self.motor.throttle = 0;
                return true;
            }
        }
        false
    }
}
