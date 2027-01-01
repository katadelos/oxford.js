//! Right of way on single-track approaches. Reservation order uses stable
//! vehicle indices. The grid is rebuilt from the last committed tick.
use super::*;

pub(super) fn nose(p: Pose) -> i32 {
    if p.kind == kind::MOTOR { 2400 } else { 4500 }
}

// Stop within the free distance, including the next decision interval.
// A slipping clutch or a fractional dray profile can leave the wheels
// motionless at a tiny positive demand. Keep the blocker in the queue.
pub(super) fn safe_speed(p: Pose, room: i32, rules: rules::Rules) -> i32 {
    let minimum = match p.kind {
        kind::MOTOR => 12,
        // Below a tenth of a metre per second the timed freight
        // profile can round a request to zero for the entire interval.
        kind::DRAY => (rules.reaction_ms / 10).max(12),
        _ => 1,
    };
    if room < minimum {
        0
    } else {
        let room = room.min(CELL);
        ((i64::from(room) * i64::from(2 * rules.braking)).isqrt() as i32)
            .min(room * 1000 / rules.reaction_ms)
    }
}

// Three team lengths, measured along the actual lane. A tangent taken before
// the turn would miss a driver about to cross the opposite stream.
const LENGTH: i32 = 6000;
type Approach = [[i32; 2]; 4];

fn road_line<'a>(city: &'a City, d: &'a Driver) -> Option<(&'a [road::Point], &'a [i32])> {
    // Brewery teams follow their timed profile rather than a cab lane.
    // They still need to reserve the crossing ahead while on the move.
    let (points, lengths) = if let Track::Freight { route, .. } = d.track {
        if bits::casks(d.pose.flags) == 0
            || bits::parked_dray(d.pose.flags) != 0
            || d.pose.action != 0
        {
            return None;
        }
        let r = &city.routes[route as usize];
        (r.points.as_slice(), r.lengths.as_slice())
    } else {
        d.track.line(city)
    };
    (*lengths.last()? > 0).then_some((points, lengths))
}

fn approach(city: &City, d: &Driver) -> Option<Approach> {
    let (points, lengths) = road_line(city, d)?;
    let end = *lengths.last()?;
    let mut path = [[d.pose.x, d.pose.z]; 4];
    for (k, pos) in path.iter_mut().enumerate().skip(1) {
        let mut at = d.at + LENGTH * k as i32;
        if at >= end {
            if points.first() == points.last() {
                at %= end
            } else {
                at = end;
            }
        }
        let i = lengths.partition_point(|&s| s < at).max(1);
        let span = i64::from(lengths[i] - lengths[i - 1]);
        for axis in 0..2 {
            let (a, b) = (points[i - 1][axis], points[i][axis]);
            pos[axis] = a
                + d.shift[axis]
                + (i64::from(b - a) * i64::from(at - lengths[i - 1]) / span) as i32;
        }
    }
    Some(path)
}

#[derive(Clone, Copy)]
struct Entry {
    node: usize,
    inside: bool,
    distance: i32,
    sweep: i32,
    arrival: i32,
    leave: i32,
    blocked: u32,
}

// Project the intersection onto the route: a crossing behind a vehicle
// or on the other side of a bend must not reserve the road in front.
fn crossing(path: &Approach, x: i32, z: i32, radius: i32) -> Option<i32> {
    let mut nearest = None;
    for (k, pair) in path.windows(2).enumerate() {
        let (a, b) = (pair[0], pair[1]);
        let (u, v) = (i64::from(b[0] - a[0]), i64::from(b[1] - a[1]));
        let (dx, dz) = (i64::from(x - a[0]), i64::from(z - a[1]));
        let span = u * u + v * v;
        if span == 0 {
            continue;
        }
        let dot = dx * u + dz * v;
        if dot > span && k == 2 {
            continue;
        }
        let t = dot.clamp(0, span);
        let gap = (dx - u * t / span).pow(2) + (dz - v * t / span).pow(2);
        let at = LENGTH * k as i32 + (t * i64::from(LENGTH) / span) as i32;
        if gap <= i64::from(radius).pow(2) && nearest.is_none_or(|p| (gap, at) < p) {
            nearest = Some((gap, at))
        }
    }
    nearest.map(|(_, at)| at)
}

fn bend(path: &Approach) -> i32 {
    let mut radius = i32::MAX;
    for turn in path.windows(3) {
        let heading = |a: [i32; 2], b: [i32; 2]| {
            let (dx, dz) = crate::direction(b[0] - a[0], b[1] - a[1]);
            [dx, dz]
        };
        if turn[0] != turn[1] && turn[1] != turn[2] {
            radius = radius.min(capacity::turn_radius(
                heading(turn[0], turn[1]),
                heading(turn[1], turn[2]),
                LENGTH,
            ));
        }
    }
    radius
}

// Find a crossing of the swept centrelines. Parallel queues and ordinary
// head-on passing use their own following distances and side clearances.
fn yield_at(a: Approach, p: Pose, b: Approach, q: Pose, rules: rules::Rules) -> Option<i32> {
    // The brewery horse is on a long pole. Its leading collision disc
    // is 5.3 m from the bed centre, before the half-metre nose radius.
    let reach = |d: Pose| if d.kind == kind::DRAY { 5300 } else { nose(d) };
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
            let mine = s + i as i32 * LENGTH - reach(p);
            let other = t + j as i32 * LENGTH - reach(q);
            // A team already across the line must finish the turn. Otherwise
            // give the nearer horse first passage, breaking exact ties by id.
            if mine >= 0 && (mine, p.id) > (other, q.id) {
                // The turning team sweeps its horse ahead of the
                // chord through the corner. Leave it the same room
                // as a team backing out of a blocked turn.
                let turning = |path: Approach| {
                    cross(diff(path[1], path[0]), diff(path[2], path[1])).abs() >= 15_000_000
                };
                let clearance = if turning(a) || turning(b) {
                    rules.following_gap
                } else {
                    rules.passing_separation * 3 / 4
                };
                return Some((mine - clearance).max(0));
            }
        }
    }
    None
}

// The bed centreline can merge beside the through lane without ever
// crossing it. Keep the approach to that turn clear of the other horse
// while it is still running out straight ahead of its axle.
fn tangent(p: Pose) -> Approach {
    [0, LENGTH, 2 * LENGTH, 3 * LENGTH].map(|at| {
        let (x, z) = ahead(p, at);
        [x, z]
    })
}

impl Driver {
    // Once a driver has offered the crossing, hold the opening long
    // enough for the other horse to start and the axle to clear it.
    pub(super) fn yielding(&self, tick: u64) -> bool {
        self.back_until != 0 && tick < self.back_until + 6 * HZ
    }

    pub(super) fn can_back(&self, city: &City) -> bool {
        match self.track {
            Track::Standing => false,
            Track::Freight { route, clock, .. } => {
                // Never reverse a transfer, or pass the previous stop.
                // A decision interval at 750 mm/s is at most 75 mm.
                bits::casks(self.pose.flags) != 0
                    && bits::parked_dray(self.pose.flags) == 0
                    && self.pose.action == 0
                    && clock > 0
                    && city.routes[route as usize]
                        .stops
                        .iter()
                        .all(|s| self.at.abs_diff(s.at) > 250)
            }
            _ => true,
        }
    }
}

impl Traffic {
    // Freight drivers keep their service ids when joining road traffic.
    // Follow a queue through those ids as well as through the vehicle pool.
    pub(super) fn queue_index(&self, id: u32) -> Option<usize> {
        if (entity::ROUTINE..entity::AIRCRAFT).contains(&id) {
            self.drivers.iter().rposition(|d| d.pose.id == id)
        } else {
            id.checked_sub(BASE).map(|i| i as usize)
        }
    }

    // Before committing, look beyond the crossing to the position where
    // the last wheel will clear it. A stationary leader can leave room for
    // a horse while stranding the carriage across the other stream.
    fn exit_blocker(
        &self,
        city: &City,
        j: usize,
        at: i32,
        rig: capacity::Profile,
        eta: i32,
    ) -> Option<u32> {
        let d = &self.drivers[j];
        let (points, lengths) = road_line(city, d)?;
        let end = *lengths.last()?;
        let s = d.at + at;
        if s > end && points.first() != points.last() {
            return None;
        }
        let mut exit = d.pose;
        place(
            &mut exit,
            points,
            lengths,
            if s > end { s % end } else { s },
        );
        exit.x += d.shift[0];
        exit.z += d.shift[1];
        let (cx, cz) = (exit.x.div_euclid(CELL), exit.z.div_euclid(CELL));
        let project = |x: i32, z: i32| {
            (i64::from(x) * i64::from(exit.dx) + i64::from(z) * i64::from(exit.dz))
                / i64::from(UNIT)
        };
        let capacity = &self.fleet.as_ref()?.network.capacity;
        let mut blocked = None;
        for col in cx - 1..=cx + 1 {
            for row in cz - 1..=cz + 1 {
                for &k in &self.grid[bucket(col, row)] {
                    let other = &self.drivers[k];
                    let q = other.pose;
                    let (x, z) = (q.x - exit.x, q.z - exit.z);
                    let parked = matches!(other.track, Track::Standing);
                    if k == j
                        || q.y.abs_diff(exit.y) > 2500
                        || x.abs().max(z.abs()) > CELL
                        || !parked && project(q.dx, q.dz) < 700000
                        || other.blocking == d.pose.id
                    {
                        continue;
                    }
                    let lead = capacity.vehicle(other.model);
                    let side = project(z, -x).abs() as i32;
                    let along = project(x, z) as i32;
                    if side > (rig.width + lead.width) / 2 + capacity::BETWEEN || along < -rig.rear
                    {
                        continue;
                    }
                    // A rank beside the exit is harmless when the carriage
                    // can pass on the remaining strip of road.
                    if parked
                        && let Some([a, b]) = city.road_span(q.x, q.z, exit.dx, exit.dz)
                        && a.max(b)
                            >= lead.width / 2 + rig.width + capacity::KERB + capacity::BETWEEN
                    {
                        continue;
                    }
                    // Only count progress the leader can actually make in
                    // the forecast window. A headway must fit there too.
                    let travel = other.desired.min(q.speed).clamp(0, 14000)
                        * eta.min(self.rules.forecast_ms)
                        / 1000;
                    let gap = along + travel - lead.rear - rig.front;
                    if gap < self.rules.following_gap {
                        let key = (gap, q.id);
                        if blocked.is_none_or(|v| key < v) {
                            blocked = Some(key)
                        }
                    }
                }
            }
        }
        blocked.map(|(_, id)| id)
    }

    fn junction(&self, city: &City, j: usize, path: &Approach) -> Option<Entry> {
        let d = &self.drivers[j];
        let p = d.pose;
        let network = &self.fleet.as_ref()?.network;
        let cap = &network.capacity;
        let profile = cap.vehicle(d.model);
        let mut next = None;
        for i in cap.conflicts(p.x, p.z) {
            let site = &cap.sites[i];
            if site.radius == 0 {
                continue;
            }
            let n = &city.road.nodes[i];
            if (n.y - p.y).abs() > 2500 || (n.x - p.x).abs().max((n.z - p.z).abs()) > 22000 {
                continue;
            }
            let Some(along) = crossing(path, n.x, n.z, site.radius + profile.width / 2) else {
                continue;
            };
            if next.is_none_or(|v| (along, i) < v) {
                next = Some((along, i))
            }
        }
        let (along, node) = next?;
        let site = cap.sites[node];
        let sweep = profile.sweep(bend(path).min(site.bend));
        let radius = site.radius + (sweep - profile.width) / 2;
        let front = along - profile.front;
        let inside = front < radius;
        let pace = p.speed.max(d.desired).max(850);
        let arrival = (front - radius).max(0) * 1000 / pace;
        let clear = along + radius + profile.rear + 350;
        let leave = clear * 1000 / pace;
        let distance = (front - self.rules.junction_clearance.max(radius + 250)).max(0);
        let blocked = if inside || d.desired <= 0 {
            0
        } else {
            self.exit_blocker(city, j, clear, profile, leave)
                .unwrap_or(0)
        };
        Some(Entry {
            node,
            inside,
            distance,
            sweep,
            arrival,
            leave,
            blocked,
        })
    }

    pub(super) fn reserve_junctions(&mut self, city: &City, tick: u64) {
        let mut paths = vec![None; self.drivers.len()];
        let mut entries = vec![None; self.drivers.len()];
        let mut first = std::collections::HashMap::new();
        // Treat an already committed turn as occupied until its tail is
        // through. Otherwise offer entry by arrival time, allowing for
        // waits on the minor road. Resolve simultaneous claims by id.
        for (j, d) in self.drivers.iter().enumerate() {
            if d.yielding(tick) {
                continue;
            }
            let manual = self.motor.manual && self.motor.index == Some(j);
            let Some(path) = (if manual && d.pose.speed > 0 {
                Some(tangent(d.pose))
            } else {
                approach(city, d)
            }) else {
                continue;
            };
            paths[j] = Some(path);
            let Some(entry) = self.junction(city, j, &path) else {
                continue;
            };
            entries[j] = Some(entry);
            if !entry.inside && (entry.blocked != 0 || d.desired <= 0 && !manual) {
                continue;
            }
            // A team just starting must keep its turn. A bonus on every
            // stopped tick swaps the lead at 10 Hz when two horses arrive
            // together, so neither gets through its first stride. Honour
            // a moving approach within half a second of a close tie and
            // only award waiting time for whole seconds at rest.
            let waited = (d.held / HZ).min(2) as i32 * 250;
            let commitment = if d.pose.speed > 0 { 500 } else { waited };
            let key = (
                !entry.inside,
                !manual,
                // A loaded team on a fixed line cannot bend round the
                // tail of a carriage. Reserve its whole turn before a
                // flexible cab starts, unless the cab is already inside.
                !matches!(d.track, Track::Freight { .. }),
                entry.arrival - commitment,
                d.pose.id,
                j,
            );
            let winner = first.entry(entry.node).or_insert(key);
            *winner = (*winner).min(key);
        }
        for j in 0..self.drivers.len() {
            let d = &self.drivers[j];
            if d.desired <= 0
                || d.yielding(tick)
                || self.motor.manual && self.motor.index == Some(j)
            {
                continue;
            }
            let p = d.pose;
            let (x, z) = ahead(p, 7500);
            let (col, row) = (x.div_euclid(CELL), z.div_euclid(CELL));
            let mut priority = (i32::MAX, 0);
            if let Some(entry) = entries[j]
                && !entry.inside
            {
                if entry.blocked != 0 {
                    priority = (entry.distance, entry.blocked);
                } else if let Some(&(_, _, _, _, leader, k)) = first.get(&entry.node)
                    && k != j
                {
                    let other = entries[k].unwrap();
                    let q = self.drivers[k].pose;
                    let site = self.fleet.as_ref().unwrap().network.capacity.sites[entry.node];
                    // Opposite through movements can share a wide junction.
                    // Allow for shafts sweeping across the lane on a bend.
                    let opposed = i64::from(p.dx) * i64::from(q.dx)
                        + i64::from(p.dz) * i64::from(q.dz)
                        < -930_000_000_000;
                    let need = entry.sweep + other.sweep + 2 * capacity::KERB + capacity::BETWEEN;
                    let share = opposed
                        && site.width >= need
                        && yield_at(paths[j].unwrap(), p, paths[k].unwrap(), q, self.rules)
                            .is_none()
                        && yield_at(paths[k].unwrap(), q, paths[j].unwrap(), p, self.rules)
                            .is_none();
                    if !share
                        && (other.inside || entry.arrival < other.leave + self.rules.reaction_ms)
                    {
                        priority = (entry.distance, leader);
                    }
                }
            }
            for cx in col - 1..=col + 1 {
                for cz in row - 1..=row + 1 {
                    for &i in &self.grid[bucket(cx, cz)] {
                        let other = &self.drivers[i];
                        let q = other.pose;
                        if i == j
                            || entries[j]
                                .zip(entries[i])
                                .is_some_and(|(a, b)| a.node == b.node && !(a.inside && b.inside))
                            || other.yielding(tick)
                            || (p.y - q.y).abs() > 2500
                            || (x - q.x).abs().max((z - q.z).abs()) > CELL
                        {
                            continue;
                        }
                        let (Some(a), Some(b)) = (paths[j], paths[i]) else {
                            continue;
                        };
                        let mut room = yield_at(a, p, b, q, self.rules);
                        if let Some(gap) = yield_at(tangent(p), p, tangent(q), q, self.rules) {
                            room = Some(room.map_or(gap, |r| r.min(gap)));
                        }
                        if let Some(room) = room {
                            priority = priority.min((room, q.id));
                        }
                    }
                }
            }
            let (room, leader) = priority;
            if room != i32::MAX {
                let d = &mut self.drivers[j];
                d.desired = d.desired.min(safe_speed(p, room, self.rules));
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
            let model = &city.vehicles[self.drivers[j].model as usize];
            for &[t, radius] in model.footprint(p) {
                let (u, v) = model.disc(p, t);
                let (x, z) = (u + dx, v + dz);
                // A turning horse can already be over the kerb. Let
                // it step back onto the road without requiring every
                // inch of its existing reach to be in the carriageway.
                let backing = i64::from(dx) * i64::from(p.dx) + i64::from(dz) * i64::from(p.dz) < 0;
                let margin =
                    if backing && (t > 1500 || city.road_level(u, v, radius - 140).is_none()) {
                        -400
                    } else {
                        radius - 140
                    };
                if !city.clear(x, z, radius)
                    || city.road_level(x, z, margin).is_none()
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
                            let other = &city.vehicles[self.drivers[i].model as usize];
                            for &[along, r] in other.footprint(q) {
                                let (s, h) = other.disc(q, along);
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

    // A full retreat is useful only if the widening is on the track
    // just travelled. A passing place on a side road is no help here.
    fn bay_behind(&self, city: &City, d: &Driver) -> Option<i32> {
        let net = &self.fleet.as_ref()?.network;
        let (points, stations) = road_line(city, d)?;
        let mut p = d.pose;
        for back in [2500, 5000, 7500, 10000] {
            if d.at < back + 100 {
                break;
            }
            place(&mut p, points, stations, d.at - back);
            if net
                .nearest(city, p.x, p.z, 4200, |i| {
                    let n = &city.road.nodes[i];
                    if !net.capacity.sites[i].passing || (p.y - n.y).abs() > 1800 {
                        return false;
                    }
                    let along = i64::from(n.x - d.pose.x) * i64::from(d.pose.dx)
                        + i64::from(n.z - d.pose.z) * i64::from(d.pose.dz);
                    along < -i64::from(UNIT) * 1500
                })
                .is_some()
            {
                return Some(back);
            }
        }
        None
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
        // A refused reverse step can briefly re-establish the cycle.
        // Let the first offer expire before asking the other team.
        if cycle.iter().any(|&i| self.drivers[i].yielding(tick)) {
            return true;
        }
        // Prefer a reachable passing strip, then a flexible carriage
        // over a fixed freight route. Keep the same tie-break on replay.
        let mut bids = Vec::with_capacity(cycle.len());
        for &j in cycle {
            let d = &self.drivers[j];
            if d.at < 175 || d.back_until != 0 && tick < d.back_until + 10 * HZ || !d.can_back(city)
            {
                continue;
            }
            let rigid = matches!(d.track, Track::Freight { .. });
            let bay = if rigid || cycle.len() == 1 {
                None
            } else {
                self.bay_behind(city, d)
            };
            bids.push((rigid, bay.unwrap_or(i32::MAX), std::cmp::Reverse(j)));
        }
        bids.sort_unstable();
        // Prefer the driver with room for a whole horse, then try a
        // shorter retreat down to one decision interval (75 mm).
        for step in [2200, 420, 75] {
            for &(_, bay, std::cmp::Reverse(j)) in &bids {
                let d = &self.drivers[j];
                if d.at < step + 100 {
                    continue;
                }
                let p = d.pose;
                let (x, z) = ahead(p, -step);
                if self.escape_clear(city, people, tick, j, [x - p.x, z - p.z]) {
                    let d = &mut self.drivers[j];
                    let duration = if p.kind == kind::DRAY {
                        6 * HZ
                    } else if bay != i32::MAX && step == 2200 {
                        (HZ * bay as u64 / 750 + HZ).max(4 * HZ)
                    } else {
                        4 * HZ
                    };
                    d.back_until = tick + duration;
                    d.pull = d.shift;
                    d.passing_until = d.back_until + 6 * HZ;
                    return true;
                }
            }
        }
        false
    }

    fn yield_cycle(&mut self, city: &City, people: &Population, tick: u64, cycle: &[usize]) {
        // Try drawing to the side at a walk. When the wheels have no
        // room to roll, make space behind the blocked turn first.
        if (cycle
            .iter()
            .any(|&j| self.drivers[j].pose.kind == kind::DRAY)
            || cycle.iter().all(|&j| self.drivers[j].held >= 5 * HZ))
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
        if (!yielding || cycle.iter().all(|&j| self.drivers[j].held >= 8 * HZ))
            && !self.give_ground(city, people, tick, cycle)
        {
            // If another cart has closed the gap behind the turn,
            // first move that follower, while its leader stays put.
            for i in 0..self.drivers.len() {
                let d = &self.drivers[i];
                if d.held >= 2 * HZ
                    && !cycle.contains(&i)
                    && cycle.iter().any(|&j| self.drivers[j].pose.id == d.blocking)
                    && self.give_ground(city, people, tick, &[i])
                {
                    break;
                }
            }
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
            // A pedestrian or cyclist may have no room to step away
            // from a cart against the wall. Reopen the crossing behind.
            let d = &self.drivers[start];
            let vulnerable = d.blocking == PLAYER || kerb_contact(d.blocking);
            if vulnerable && d.held >= 5 * HZ && self.give_ground(city, people, tick, &[start]) {
                continue;
            }
            let d = &self.drivers[start];
            if vulnerable && d.held >= HZ && tick >= d.passing_until {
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
                let Some(k) = self.queue_index(self.drivers[i].blocking) else {
                    break;
                };
                i = k;
            }
        }
        self.chain = chain;
        self.marks = marks;
    }

    pub(super) fn retreat(&self, city: &City, tick: u64, people: &Population, j: usize) -> bool {
        let d = &self.drivers[j];
        if tick >= d.back_until || d.at <= 100 || !d.can_back(city) {
            return false;
        }
        let p = d.pose;
        // One decision interval at the maximum retreat speed.
        let (x, z) = ahead(p, -75);
        self.escape_clear(city, people, tick, j, [x - p.x, z - p.z])
    }
}

// The driver may already be turning the horse to pass. Measure the
// obstruction against the route underneath the axle, not against that
// temporary bearing, or the driver steers back into the stopped team.
fn lane_at(d: &Driver, city: &City, distance: i32) -> Option<Pose> {
    let (points, lengths) = d.track.line(city);
    let end = *lengths.last()?;
    if end == 0 {
        return None;
    }
    let mut q = d.pose;
    let at = d.at + distance;
    if at > end && points.first() != points.last() {
        place(&mut q, points, lengths, end);
        (q.x, q.z) = ahead(q, at - end);
    } else {
        place(
            &mut q,
            points,
            lengths,
            if at > end { at % end } else { at },
        );
    }
    Some(q)
}

fn lateral(p: Pose, left: i32) -> [i32; 2] {
    let scale = |v: i32| (v as i64 * left as i64 / UNIT as i64) as i32;
    [scale(p.dz), scale(-p.dx)]
}

impl Traffic {
    // Check a whole passing strip, including the horses on parked cabs
    // and an approaching team's next two seconds. Driver::advance still
    // tests each actual movement including the swing out and back.
    fn strip_clear(
        &self,
        city: &City,
        tick: u64,
        people: &Population,
        j: usize,
        offset: [i32; 2],
        until: i32,
    ) -> bool {
        let d = &self.drivers[j];
        let model = &city.vehicles[d.model as usize];
        let width = crate::population::Body::new(model, d.pose, false).width + 80;
        let steps = until / 1350 + 1;
        for step in 0..=steps {
            let Some(p) = lane_at(d, city, until * step / steps) else {
                return false;
            };
            let (x, z) = (p.x + offset[0], p.z + offset[1]);
            if city.road_level(x, z, width).is_none()
                || !city.clear(x, z, width)
                || people.occupied(city, tick - 1, x, z, width + 240)
                || self
                    .player
                    .is_some_and(|q| q.parent == 0 && distance(x - q.x, z - q.z) < width + 270)
                || self
                    .flight_obstacle()
                    .is_some_and(|o| distance(x - o.x, z - o.z) < o.radius + width)
                || city.gates.iter().any(|g| inside(g, x, z, width))
            {
                return false;
            }
            let (cx, cz) = (x.div_euclid(CELL), z.div_euclid(CELL));
            for col in cx - 1..=cx + 1 {
                for row in cz - 1..=cz + 1 {
                    for &i in &self.grid[bucket(col, row)] {
                        let other = &self.drivers[i];
                        let q = other.pose;
                        if i == j
                            || (q.y - p.y).abs() > 2500
                            || (q.x - x).abs().max((q.z - z).abs()) > CELL
                        {
                            continue;
                        }
                        let model = &city.vehicles[other.model as usize];
                        let approach = (i64::from(x - q.x) * i64::from(q.dx)
                            + i64::from(z - q.z) * i64::from(q.dz))
                            / i64::from(UNIT);
                        for &[along, r] in model.footprint(q) {
                            let travel = (approach as i32 - along)
                                .clamp(0, self.rules.forecast_ms * q.speed.clamp(0, 12000) / 1000);
                            let (u, v) = model.disc(q, along);
                            let (u, v) = ahead(Pose { x: u, z: v, ..q }, travel);
                            if distance(u - x, v - z) < width + r + 65 {
                                return false;
                            }
                        }
                    }
                }
            }
        }
        true
    }

    pub(super) fn pass_parked(
        &self,
        city: &City,
        tick: u64,
        people: &Population,
        j: usize,
        other: usize,
    ) -> Option<[i32; 2]> {
        let d = &self.drivers[j];
        let p = lane_at(d, city, 0)?;
        let obstruction = &self.drivers[other];
        let q = obstruction.pose;
        let body = crate::population::Body::new(&city.vehicles[d.model as usize], p, false);
        let mut lo = i32::MAX;
        let mut hi = i32::MIN;
        let mut first = i32::MAX;
        let mut last = i32::MIN;
        let rig = &city.vehicles[obstruction.model as usize];
        for &[at, r] in rig.footprint(q) {
            let (x, z) = rig.disc(q, at);
            let (along, right) = body.local(x - p.x, z - p.z);
            first = first.min(along - r);
            last = last.max(along + r);
            lo = lo.min(-right - r);
            hi = hi.max(-right + r);
        }
        // Include the tail clearance of the overtaking carriage before
        // releasing a pull. A stationary passenger may still be boarding.
        if last < body.centre - body.half - 450 || lo > body.width + 200 || hi < -body.width - 200 {
            return None;
        }
        let [left, right] = city.road_span(p.x, p.z, p.dx, p.dz)?;
        let available = [
            (left - body.width - 100).max(0),
            (right - body.width - 100).max(0),
        ];
        let mut choices = [
            (1, hi + body.width, available[0]),
            (-1, body.width - lo, available[1]),
        ];
        let current = -body.local(d.shift[0], d.shift[1]).1;
        let alongside = first <= body.centre + body.half + 500 && current.abs() > 250;
        choices.sort_by_key(|&(side, space, _)| (space - current * side).max(0));
        for (side, space, limit) in choices {
            // Once abreast, brake for an occupied strip rather than
            // steering across the parked rig to try its opposite side.
            if alongside && current * side < 0 {
                continue;
            }
            if space + 180 > limit {
                continue;
            }
            // Start outside the bare touching point. The axle approaches
            // this target progressively as the team makes forward travel.
            // A route pulling up just beyond the parked car bends
            // towards the kerb. Check the extra sweep on the open side.
            for margin in [430, 1100, 1900] {
                let offset = lateral(p, side * (space + margin).min(limit));
                if self.strip_clear(
                    city,
                    tick,
                    people,
                    j,
                    offset,
                    (last + 1500).clamp(5000, 23000),
                ) {
                    return Some(offset);
                }
                if space + margin >= limit {
                    break;
                }
            }
        }
        alongside.then_some(d.shift)
    }

    pub(super) fn passing_space(
        &self,
        city: &City,
        tick: u64,
        people: &Population,
        j: usize,
    ) -> Option<[i32; 2]> {
        let d = &self.drivers[j];
        if let Some(i) = d.blocking.checked_sub(BASE).map(|v| v as usize)
            && self
                .drivers
                .get(i)
                .is_some_and(|q| matches!(q.track, Track::Standing) || self.journey.boarding(i))
        {
            return self.pass_parked(city, tick, people, j, i);
        }
        let p = lane_at(d, city, 0)?;
        let [left, right] = city.road_span(p.x, p.z, p.dx, p.dz)?;
        let width =
            crate::population::Body::new(&city.vehicles[d.model as usize], p, false).width + 100;
        // At a persistent pedestrian obstruction, work outwards only
        // within the measured carriageway. Keep the nearer strip first.
        let limit = (left.max(right) - width).clamp(0, 12000);
        for step in (1450..=limit + 450).step_by(500) {
            for (sign, edge) in [(-1, right), (1, left)] {
                let shift = sign * step.min(edge - width);
                if edge - width < 1350 {
                    continue;
                }
                let offset = lateral(p, shift);
                if self.strip_clear(city, tick, people, j, offset, 10800) {
                    return Some(offset);
                }
            }
        }
        None
    }
}
