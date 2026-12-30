//! Right of way on single-track approaches. Reservation order uses stable
//! vehicle indices. The grid is rebuilt from the last committed tick.
use super::*;

pub(super) fn nose(p: Pose) -> i32 {
    if p.kind == kind::MOTOR { 2400 } else { 4500 }
}

// Two team lengths, measured along the actual lane. A tangent taken before
// the turn would miss a driver about to cross the opposite stream.
const LENGTH: i32 = 6000;
type Approach = [[i32; 2]; 3];

fn approach(city: &City, d: &Driver) -> Option<Approach> {
    let (points, lengths) = d.track.line(city);
    let end = *lengths.last()?;
    if end == 0 {
        return None;
    }
    let mut path = [[d.pose.x, d.pose.z]; 3];
    for k in 1..=2 {
        let mut at = d.at + LENGTH * k as i32;
        if at >= end {
            if points.first() == points.last() {
                at %= end;
            } else {
                at = end;
            }
        }
        let i = lengths.partition_point(|&s| s < at).max(1);
        let span = i64::from(lengths[i] - lengths[i - 1]);
        for axis in 0..2 {
            let (a, b) = (points[i - 1][axis], points[i][axis]);
            path[k][axis] = a
                + d.shift[axis]
                + (i64::from(b - a) * i64::from(at - lengths[i - 1]) / span) as i32;
        }
    }
    Some(path)
}

// Find a crossing of the swept centrelines. Parallel queues and ordinary
// head-on passing use their own following distances and side clearances.
fn yield_at(a: Approach, p: Pose, b: Approach, q: Pose) -> Option<i32> {
    let diff = |u: [i32; 2], v: [i32; 2]| [i64::from(u[0] - v[0]), i64::from(u[1] - v[1])];
    let cross = |u: [i64; 2], v: [i64; 2]| u[0] * v[1] - u[1] * v[0];
    for i in 0..2 {
        let u = diff(a[i + 1], a[i]);
        for j in 0..2 {
            let v = diff(b[j + 1], b[j]);
            let det = cross(u, v);
            if det.abs() < 15_000_000 {
                continue;
            }
            let gap = diff(b[j], a[i]);
            let along = |dir| (cross(gap, dir) * i64::from(LENGTH) / det) as i32;
            let (s, t) = (along(v), along(u));
            if !(0..=LENGTH).contains(&s) || !(0..=LENGTH).contains(&t) {
                continue;
            }
            let mine = s + i as i32 * LENGTH - nose(p);
            let other = t + j as i32 * LENGTH - nose(q);
            // A team already across the line must finish the turn. Otherwise
            // give the nearer horse first passage, breaking exact ties by id.
            if mine >= 0 && (mine, p.id) > (other, q.id) {
                return Some((mine - 2150).max(0));
            }
        }
    }
    None
}

impl Traffic {
    pub(super) fn reserve_junctions(&mut self, city: &City, tick: u64) {
        let mut paths = vec![None; self.drivers.len()];
        for j in 0..self.drivers.len() {
            let d = &self.drivers[j];
            if d.desired <= 0
                || tick < d.back_until
                || self.motor.manual && self.motor.index == Some(j)
            {
                continue;
            }
            let p = d.pose;
            let (x, z) = ahead(p, 7500);
            let (col, row) = (x.div_euclid(CELL), z.div_euclid(CELL));
            let mut priority = (i32::MAX, 0);
            for cx in col - 1..=col + 1 {
                for cz in row - 1..=row + 1 {
                    for &i in &self.grid[bucket(cx, cz)] {
                        let other = &self.drivers[i];
                        let q = other.pose;
                        if i == j
                            || other.blocking == p.id
                            || other.held >= 2 * HZ
                            || (p.y - q.y).abs() > 2500
                            || (x - q.x).abs().max((z - q.z).abs()) > CELL
                        {
                            continue;
                        }
                        let Some(a) = paths[j].or_else(|| approach(city, d)) else {
                            continue;
                        };
                        paths[j] = Some(a);
                        let Some(b) = paths[i].or_else(|| approach(city, other)) else {
                            continue;
                        };
                        paths[i] = Some(b);
                        if let Some(room) = yield_at(a, p, b, q) {
                            priority = priority.min((room, q.id));
                        }
                    }
                }
            }
            let (room, leader) = priority;
            if room != i32::MAX {
                let d = &mut self.drivers[j];
                d.desired = d
                    .desired
                    .min((i64::from(room) * 2800).isqrt() as i32)
                    .min(room * 10);
                if d.desired == 0 {
                    d.blocking = leader;
                }
            }
        }
    }

    // Check a possible manoeuvre against the previous poses, including the
    // horse ahead of the axle. Permit separation from an existing contact,
    // never an increase in penetration.
    fn escape_clear(
        &self,
        city: &City,
        people: &Population,
        tick: u64,
        j: usize,
        offset: [i32; 2],
    ) -> bool {
        let p = self.drivers[j].pose;
        let scale = offset[0].abs().max(offset[1].abs()) / 350 + 1;
        let a = p.x.div_euclid(CELL);
        let b = p.z.div_euclid(CELL);
        for k in 1..=scale {
            let dx = offset[0] * k / scale;
            let dz = offset[1] * k / scale;
            for &[t, radius] in city.vehicles[self.drivers[j].model as usize].footprint(p) {
                let (u, v) = ahead(p, t);
                let (x, z) = (u + dx, v + dz);
                if !city.clear(x, z, radius)
                    || city.road_level(x, z, radius - 140).is_none()
                    || people.approaching(city, tick - 1, (u, v), (x, z), radius + 285)
                    || self
                        .player
                        .is_some_and(|q| q.parent == 0 && distance(q.x - x, q.z - z) < 1300)
                    || self
                        .flight_obstacle()
                        .is_some_and(|q| distance(q.x - x, q.z - z) < q.radius + 1050)
                    || city.gates.iter().any(|g| inside(g, x, z, 1050))
                {
                    return false;
                }
                for col in a - 1..=a + 1 {
                    for row in b - 1..=b + 1 {
                        for &i in &self.grid[bucket(col, row)] {
                            let q = self.drivers[i].pose;
                            if i == j
                                || (q.y - p.y).abs() > 2500
                                || (q.x - x).abs().max((q.z - z).abs()) > 7600
                            {
                                continue;
                            }
                            for &[along, r] in
                                city.vehicles[self.drivers[i].model as usize].footprint(q)
                            {
                                let (s, h) = ahead(q, along);
                                let gap = distance(s - x, h - z);
                                let clearance = radius + r + 4;
                                if gap < clearance && gap < distance(s - u, h - v) {
                                    return false;
                                }
                            }
                        }
                    }
                }
            }
        }
        true
    }

    // Retreat along the committed approach. Only one team backs at a
    // time, and a follower can prevent even that team moving.
    fn give_ground(
        &mut self,
        city: &City,
        people: &Population,
        tick: u64,
        cycle: &[usize],
    ) -> bool {
        // Prefer a full retreat by either team. If a bend denies both
        // teams room for half a minute, try just one decision interval
        // (75 mm at 750 mm/s) under the same wheel and stride checks.
        for step in [420, 75] {
            if step == 75
                && (cycle.len() < 2 || cycle.iter().any(|&j| self.drivers[j].held < 30 * HZ))
            {
                break;
            }
            for &j in cycle.iter().rev() {
                let d = &self.drivers[j];
                if d.at < 1000
                    || d.back_until != 0 && tick < d.back_until + 20 * HZ
                    || matches!(d.track, Track::Freight { .. } | Track::Standing)
                {
                    continue;
                }
                let p = d.pose;
                let (x, z) = ahead(p, -step);
                if self.escape_clear(city, people, tick, j, [x - p.x, z - p.z]) {
                    let d = &mut self.drivers[j];
                    d.back_until = tick + 4 * HZ;
                    d.pull = d.shift;
                    d.passing_until = d.back_until;
                    return true;
                }
            }
        }
        false
    }

    fn yield_cycle(&mut self, city: &City, people: &Population, tick: u64, cycle: &[usize]) {
        // A stationary team can turn its horse but cannot shift the axle.
        // If that first turn failed, make room before offering another.
        if cycle.iter().all(|&j| self.drivers[j].held >= 5 * HZ)
            && self.give_ground(city, people, tick, cycle)
        {
            return;
        }
        let mut yielding = false;
        for &j in cycle {
            let d = &self.drivers[j];
            if matches!(d.track, Track::Freight { .. } | Track::Standing) {
                continue;
            }
            let p = d.pose;
            // Each driver tries the near side first. At a bend the
            // horse may be aimed across the lane during a turn, so a
            // tangent alone cannot tell us which side of the road to use.
            for side in [1350, -1350, 2450, -2450, 750, -750] {
                let shift = |n: i32| (n as i64 * side as i64 / UNIT as i64) as i32;
                let goal = [shift(p.dz), shift(-p.dx)];
                let delta = [goal[0] - d.shift[0], goal[1] - d.shift[1]];
                if distance(delta[0], delta[1]) < 350
                    || !self.escape_clear(city, people, tick, j, delta)
                {
                    continue;
                }
                let d = &mut self.drivers[j];
                d.pull = goal;
                d.passing_until = tick + 6 * HZ;
                yielding = true;
                break;
            }
        }
        if !yielding {
            self.give_ground(city, people, tick, cycle);
        }
    }

    pub(super) fn resolve_queues(
        &mut self,
        city: &City,
        tick: u64,
        people: &Population,
        events: &mut Vec<Event>,
    ) {
        // One traversal per component even in long, stationary queues.
        let mut marks = std::mem::take(&mut self.marks);
        marks.clear();
        marks.resize(self.drivers.len(), 0);
        let mut chain = std::mem::take(&mut self.chain);
        for start in 0..self.drivers.len() {
            // A pedestrian may have no room to step away from a cart
            // against the wall. Reopen the crossing from behind instead.
            let d = &self.drivers[start];
            if d.blocking == PLAYER
                && d.held >= 5 * HZ
                && self.give_ground(city, people, tick, &[start])
            {
                continue;
            }
            let d = &self.drivers[start];
            if d.blocking == PLAYER && d.held >= HZ && tick >= d.passing_until {
                // A trapped pedestrian cannot always move farther onto
                // the pavement. Try turning the horse away from that
                // shoulder before asking the whole queue to back up.
                let p = d.pose;
                let offset =
                    if p.kind == kind::CARRIAGE && !matches!(d.track, Track::Freight { .. }) {
                        [640, -640, 360, -360].into_iter().find_map(|side| {
                            let shift = |n: i32| (i64::from(n) * side / i64::from(UNIT)) as i32;
                            let delta = [shift(p.dz), shift(-p.dx)];
                            let goal = [d.shift[0] + delta[0], d.shift[1] + delta[1]];
                            (distance(goal[0], goal[1]) <= 1400
                                && self.escape_clear(city, people, tick, start, delta))
                            .then_some(goal)
                        })
                    } else {
                        None
                    };
                if let Some(offset) = offset {
                    let d = &mut self.drivers[start];
                    d.pull = offset;
                    d.passing_until = tick + 5 * HZ;
                }
            }
            if marks[start] != 0 || self.drivers[start].held < 2 * HZ {
                continue;
            }
            chain.clear();
            let mut i = start;
            while i < marks.len() && self.drivers[i].held >= 2 * HZ {
                if marks[i] == start + 1 {
                    let head = chain.iter().position(|&j| j == i).unwrap();
                    let cycle = &mut chain[head..];
                    cycle.sort_unstable();
                    let delay = cycle.iter().map(|&j| self.drivers[j].held).min().unwrap();
                    if (STOP_AFTER..STOP_AFTER + HZ).contains(&delay) {
                        let d = &self.drivers[cycle[0]];
                        events.push(Event::new(tick, event::DEADLOCK, d.pose.id, d.blocking));
                    }
                    if delay % (3 * HZ) >= 2 * HZ {
                        self.yield_cycle(city, people, tick, cycle);
                    }
                    break;
                }
                if marks[i] != 0 {
                    break;
                }
                marks[i] = start + 1;
                chain.push(i);
                let Some(k) = self.drivers[i].blocking.checked_sub(BASE) else {
                    break;
                };
                i = k as usize;
            }
        }
        self.chain = chain;
        self.marks = marks;
    }

    pub(super) fn retreat(&self, city: &City, tick: u64, people: &Population, j: usize) -> bool {
        let d = &self.drivers[j];
        if tick >= d.back_until
            || d.at <= 100
            || matches!(d.track, Track::Standing | Track::Freight { .. })
        {
            return false;
        }
        let p = d.pose;
        // The first successful step clears held and restores the usual lookahead.
        let (x, z) = ahead(p, if d.held >= 30 * HZ { -75 } else { -160 });
        self.escape_clear(city, people, tick, j, [x - p.x, z - p.z])
    }
}
