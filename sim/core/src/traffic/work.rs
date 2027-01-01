//! Each working team has one appointment, a reserved stopping place and
//! its own time on the kerb. The network and booking index are derived.
use super::*;
use dispatch::Network;
use duties::{Duties, Job};
use std::collections::{HashMap, HashSet};

#[derive(Clone, Serialize, Deserialize)]
pub(super) struct Work {
    pub job: Job,
    lanes: Vec<u32>,
    endpoint: road::Point,
    pub completed: u64,
    pub departure: u64,
    reconsider: u64,
    tries: u32,
}

pub(super) struct Fleet {
    pub network: Network,
    book: Duties,
    booked: HashMap<(i32, i32), road::Point>,
    calls: HashMap<(i32, i32), u32>,
}

fn berth(city: &City, node: usize) -> (i32, i32) {
    let p = &city.road.nodes[node];
    (p.x.div_euclid(8000), p.z.div_euclid(8000))
}

impl Driver {
    fn divert(&mut self, city: &City, path: road::Path) {
        if self.at == 0 || !matches!(self.track, Track::Trip(_)) {
            self.route(Track::Trip(path));
            return;
        }
        // Keep the actual approach under the wheels so that a
        // second obstruction can still be cleared in reverse.
        let (line, stations) = self.track.line(city);
        let begin = stations
            .partition_point(|&s| s < self.at - 15_000)
            .saturating_sub(1);
        let end = stations.partition_point(|&s| s < self.at);
        let mut joined = road::Path::default();
        for &p in &line[begin..end] {
            joined.add(p)
        }
        joined.add(path.points[0]);
        let at = *joined.lengths.last().unwrap();
        for &p in &path.points[1..] {
            joined.add(p)
        }
        self.route(Track::Trip(joined));
        self.at = at;
    }

    pub(super) fn boarding_fare(&self) -> bool {
        self.work.is_some() && self.pose.action == vehicle_action::BOARDING
    }
}

impl Fleet {
    pub fn new(city: &City) -> Self {
        let network = Network::new(city);
        let book = Duties::new(city, &network);
        Self {
            network,
            book,
            booked: HashMap::new(),
            calls: HashMap::new(),
        }
    }
    fn free(&self, city: &City, node: usize) -> bool {
        let (x, z) = berth(city, node);
        (x - 1..=x + 1).all(|i| (z - 1..=z + 1).all(|j| !self.booked.contains_key(&(i, j))))
    }
    // Two nodes on opposite sides of a block boundary can still give
    // the same stopping place after pulling forward to the kerb.
    fn clear_stop(&self, city: &City, node: usize, path: &road::Path) -> bool {
        let Some(&[x, z, y]) = path.points.last() else {
            return false;
        };
        let own = berth(city, node);
        self.booked.iter().all(|(&key, &[u, v, h])| {
            key == own
                || (h - y).abs() > 2500
                || (u - x).abs().max((v - z).abs()) > 8000
                || distance(u - x, v - z) > 7800
        })
    }
    fn reserve(&mut self, city: &City, node: usize, at: road::Point) {
        let (x, z) = berth(city, node);
        self.booked.insert((x, z), at);
        *self
            .calls
            .entry((x.div_euclid(24), z.div_euclid(24)))
            .or_default() += 1;
    }
    fn release(&mut self, city: &City, node: usize) {
        let (x, z) = berth(city, node);
        self.booked.remove(&(x, z));
        let area = (x.div_euclid(24), z.div_euclid(24));
        if let Some(n) = self.calls.get_mut(&area) {
            *n -= 1;
            if *n == 0 {
                self.calls.remove(&area);
            }
        }
    }
    fn price(&self, city: &City, node: usize, model: u32) -> Option<u64> {
        if !self.free(city, node) || !self.network.capacity.berth(node, model) {
            return None;
        }
        let (x, z) = berth(city, node);
        let calls = self
            .calls
            .get(&(x.div_euclid(24), z.div_euclid(24)))
            .copied()
            .unwrap_or(0);
        Some(
            u64::from(calls.min(8)) * 165_000
                + u64::from(self.network.pressure(node).min(6)) * 64_000,
        )
    }
    pub fn start(
        &mut self,
        city: &City,
        seed: u64,
        tick: u64,
        pose: &mut Pose,
        model: u32,
        used: &HashSet<(i32, i32)>,
    ) -> Option<(Track, i32, Work)> {
        // Only initialisation can place a driver part way through a job.
        // Select the road, destination and occupied stretch independently.
        for trial in 0..96 {
            let Some(start) = self.book.origin(seed, pose.id, trial) else {
                continue;
            };
            let p = &city.road.nodes[start];
            let (a, b) = (p.x.div_euclid(6400), p.z.div_euclid(6400));
            if (a - 1..=a + 1).any(|i| (b - 1..=b + 1).any(|j| used.contains(&(i, j)))) {
                continue;
            }
            let Some(job) = self
                .book
                .assign(city, seed, pose.id, model, start, 0, trial, |i| {
                    self.price(city, i, model)
                })
            else {
                continue;
            };

            let key = seed ^ ((pose.id as u64) << 32) ^ trial as u64;
            let base = Pose {
                x: p.x,
                y: p.y,
                z: p.z,
                dx: 0,
                dz: 0,
                ..*pose
            };
            let Some((path, lanes)) = self.network.route(city, base, start, job.node, key, None)
            else {
                continue;
            };
            let end = *path.lengths.last()?;
            if end < 25000 || !self.clear_stop(city, job.node, &path) {
                continue;
            }
            let n = key.wrapping_mul(0x9e3779b97f4a7c15).rotate_left(11);
            // Include the call itself in the opening distribution. A
            // long unloading job is more likely to be seen at the kerb.
            let running = end as u64 * HZ / job.pace as u64;
            let phase = n % (running + job.dwell);
            let stopped = phase >= running;
            let at = if stopped {
                end
            } else {
                (phase * job.pace as u64 / HZ) as i32
            };
            place(pose, &path.points, &path.lengths, at);
            let (a, b) = (pose.x.div_euclid(6400), pose.z.div_euclid(6400));
            if (a - 1..=a + 1).any(|i| (b - 1..=b + 1).any(|j| used.contains(&(i, j)))) {
                continue;
            }
            if !city.clear(pose.x, pose.z, 1020)
                || city.gates.iter().any(|g| inside(g, pose.x, pose.z, 6000))
            {
                continue;
            }
            let endpoint = *path.points.last()?;
            self.reserve(city, job.node, endpoint);
            let lanes = if stopped { Vec::new() } else { lanes };
            self.network.book(&lanes);
            pose.speed = if stopped { 0 } else { job.pace };
            return Some((
                if stopped {
                    Track::Standing
                } else {
                    Track::Trip(path)
                },
                if stopped { 0 } else { at },
                Work {
                    job,
                    lanes,
                    endpoint,
                    completed: 0,
                    departure: if stopped {
                        tick + running + job.dwell - phase
                    } else {
                        0
                    },
                    reconsider: 0,
                    tries: 0,
                },
            ));
        }
        None
    }
}

impl Traffic {
    // The rank is reserved for player hires. A resident can book a working
    // carriage on its rounds. Both calls use the same kerb and turning
    // rules as a hire, with a pedestrian connection checked before booking.
    pub(crate) fn cab_to(
        &mut self,
        city: &City,
        now: u64,
        x: i32,
        z: i32,
        driver: Option<usize>,
        pavement: impl FnOnce(Pose) -> Option<u32>,
    ) -> Option<(usize, u32)> {
        let fleet = self.fleet.as_mut()?;
        let radius = if driver.is_some() { 58_000 } else { 19_500 };
        let node = fleet.network.nearest(city, x, z, radius, |i| {
            let p = &city.road.nodes[i];
            fleet.network.degree(i) == 2
                && fleet.network.through(i)
                && p.width >= 4500
                && fleet.network.capacity.sites[i].passing
                && fleet.free(city, i)
        })?;
        let available = self.drivers.iter().enumerate().filter_map(|(j, d)| {
            d.work.as_ref()?;
            if let Some(i) = driver {
                return (i == j && matches!(d.track, Track::Standing)).then_some((j, d.pose));
            }
            (d.pose.action == vehicle_action::FREE
                && d.blocking == 0
                && d.held == 0
                && d.shift == [0; 2]
                && d.pull == [0; 2]
                && !d.yielding(now)
                && now >= d.passing_until
                && (matches!(d.track, Track::Standing) || d.pose.speed > 0)
                && distance(x - d.pose.x, z - d.pose.z) < 440_000
                && d.passenger_eye(city).is_some())
            .then_some((j, d.pose))
        });
        // A resident can walk from the next street to a courtyard door.
        // At pickup the cab must reach the waiting person instead.
        let p = &city.road.nodes[node];
        let (x, z) = if driver.is_some() && distance(p.x - x, p.z - z) > 11_500 {
            (p.x, p.z)
        } else {
            (x, z)
        };
        let (j, path, lanes) = fleet
            .network
            .call(city, x, z, node, available, &self.drivers)?;
        let end = *path.lengths.last()?;
        if end < 5500 || (driver.is_none() && end > 540_000) || !fleet.clear_stop(city, node, &path)
        {
            return None;
        }
        let d = &mut self.drivers[j];
        let mut arrival = d.pose;
        place(&mut arrival, &path.points, &path.lengths, end);
        let stop = pavement(arrival)?;
        if driver.is_none() {
            // The passenger must be clear while the horse draws level,
            // several metres before the cab step reaches the kerb.
            let rig = &city.vehicles[d.model as usize];
            let mut p = arrival;
            for back in (0..=end.min(18_000)).step_by(500) {
                place(&mut p, &path.points, &path.lengths, end - back);
                let b = crate::population::Body::new(rig, p, false);
                let (along, side) = b.local(x - p.x, z - p.z);
                if (along - b.centre).abs() < b.half + 950 && side.abs() < b.width + 435 {
                    return None;
                }
            }
        }
        let w = d.work.as_mut()?;
        fleet.network.release(&w.lanes);
        fleet.network.book(&lanes);
        w.lanes = lanes;
        fleet.release(city, w.job.node);
        w.endpoint = [arrival.x, arrival.z, arrival.y];
        fleet.reserve(city, node, w.endpoint);
        w.job.node = node;
        w.departure = 0;
        (w.job.purpose, d.pose.action) = if driver.is_none() {
            (duties::Purpose::CollectPassenger, vehicle_action::APPROACH)
        } else {
            (duties::Purpose::SetDown, vehicle_action::BOARDING)
        };
        d.divert(city, path);
        Some((j, stop))
    }

    pub(crate) fn fare_seat(&self, city: &City, driver: usize) -> Option<(Pose, bool)> {
        let d = self.drivers.get(driver)?;
        d.work.as_ref()?;
        Some((d.passenger_eye(city)?, matches!(d.track, Track::Standing)))
    }

    pub(crate) fn depart_cab(&mut self, driver: usize) {
        self.drivers[driver].pose.action = vehicle_action::RIDING;
    }

    pub(crate) fn release_cab(&mut self, driver: usize, now: u64) {
        let d = &mut self.drivers[driver];
        d.pose.action = vehicle_action::FREE;
        if matches!(d.track, Track::Standing) {
            d.work.as_mut().unwrap().departure = now + 4 * HZ;
        }
    }

    pub(crate) fn restore_fleet(&mut self, city: &City) {
        if !self.drivers.is_empty() {
            let mut f = Fleet::new(city);
            for d in &self.drivers {
                if let Some(w) = &d.work {
                    f.reserve(city, w.job.node, w.endpoint);
                    f.network.book(&w.lanes);
                }
            }
            self.fleet = Some(f);
        }
    }
    pub(super) fn work(&mut self, city: &City, now: u64) {
        let Some(f) = self.fleet.as_mut() else { return };
        let mut budget = 2;
        for j in 0..self.drivers.len() {
            if budget == 0 {
                break;
            }
            let d = &mut self.drivers[j];
            let Some(w) = &mut d.work else { continue };
            if w.departure != 0 && !w.lanes.is_empty() {
                f.network.release(&w.lanes);
                w.lanes.clear();
            } else if d.at > 10_000
                && !w.lanes.is_empty()
                && (now / PERIOD) % (HZ / PERIOD) == j as u64 % (HZ / PERIOD)
                && let Track::Trip(path) = &d.track
            {
                let mut rear = d.pose;
                place(&mut rear, &path.points, &path.lengths, d.at - 10_000);
                f.network.passed(&mut w.lanes, rear.x, rear.z);
            }
            let d = &self.drivers[j];
            let w = d.work.as_ref().unwrap();
            // A passenger, including one still coming out to meet the
            // carriage, owns its departure clock and the exact kerb stop.
            if d.pose.action != vehicle_action::FREE {
                continue;
            }
            if w.departure != 0 && now >= w.departure {
                let start = w.job.node;
                let leg = w.completed;
                let seed = self.seed ^ leg.rotate_left(16) ^ ((d.pose.id as u64) << 32);
                let next = (0..16).find_map(|r| {
                    let job = f.book.assign(
                        city,
                        self.seed,
                        d.pose.id,
                        d.model,
                        start,
                        leg,
                        w.tries.wrapping_add(r),
                        |i| f.price(city, i, d.model),
                    )?;
                    let (path, lanes) =
                        f.network.route(city, d.pose, start, job.node, seed, None)?;
                    if path.lengths.last().copied().unwrap_or(0) < 15000
                        || !f.clear_stop(city, job.node, &path)
                    {
                        return None;
                    }
                    Some((job, path, lanes))
                });
                let d = &mut self.drivers[j];
                if let Some((job, path, lanes)) = next {
                    f.network.book(&lanes);
                    f.release(city, start);
                    let endpoint = *path.points.last().unwrap();
                    f.reserve(city, job.node, endpoint);
                    d.route(Track::Trip(path));
                    d.pace = job.pace;
                    d.work = Some(Work {
                        job,
                        lanes,
                        endpoint,
                        completed: leg,
                        departure: 0,
                        reconsider: 0,
                        tries: 0,
                    });
                } else {
                    let w = d.work.as_mut().unwrap();
                    w.tries = w.tries.wrapping_add(16);
                    w.departure = now + 10 * HZ;
                }
                budget -= 1;
            } else if d.held >= 18 * HZ
                && !d.yielding(now)
                && d.shift == [0; 2]
                && d.pull == [0; 2]
                && now >= d.passing_until
                && now >= w.reconsider
                && d.blocking >= BASE
                && d.blocking < 2 * BASE
            {
                // Replan only this leg. A loaded carriage keeps its customer
                // and its reserved destination, including after a restore.
                let block = self
                    .drivers
                    .get((d.blocking - BASE) as usize)
                    .map(|v| v.pose);
                // When already alongside another rig, turning onto a new
                // path would discard the approach needed to back clear.
                if block.is_some_and(|v| distance(v.x - d.pose.x, v.z - d.pose.z) < 7000) {
                    continue;
                }
                let avoid = block.and_then(|p| f.network.origin(city, p)).or_else(|| {
                    let (x, z) = ahead(d.pose, 12500);
                    f.network.origin(city, Pose { x, z, ..d.pose })
                });
                let seed = self.seed ^ ((d.pose.id as u64) << 32) ^ now;
                let path = f
                    .network
                    .origin(city, d.pose)
                    .and_then(|i| f.network.route(city, d.pose, i, w.job.node, seed, avoid));
                let d = &mut self.drivers[j];
                if let Some((path, lanes)) = path
                    && path.lengths.last().copied().unwrap_or(0) > 10000
                    && f.clear_stop(city, d.work.as_ref().unwrap().job.node, &path)
                    && {
                        // Replacing a route with the same blocked approach
                        // erases the distance available to back out along it.
                        // Require the detour to give the team a different
                        // line through the obstruction, not just beyond it.
                        let (line, stations) = d.track.line(city);
                        let mut old = d.pose;
                        let mut new = d.pose;
                        place(
                            &mut old,
                            line,
                            stations,
                            d.at.saturating_add(7500)
                                .min(*stations.last().unwrap_or(&d.at)),
                        );
                        place(&mut new, &path.points, &path.lengths, 7500);
                        distance(old.x - new.x, old.z - new.z) > 1450
                    }
                {
                    // Retain the queue clock until actual movement resumes.
                    let (held, block) = (d.held, d.blocking);
                    let w = d.work.as_mut().unwrap();
                    w.endpoint = *path.points.last().unwrap();
                    f.booked.insert(berth(city, w.job.node), w.endpoint);
                    f.network.release(&w.lanes);
                    f.network.book(&lanes);
                    w.lanes = lanes;
                    d.divert(city, path);
                    d.held = held;
                    d.blocking = block;
                }
                d.work.as_mut().unwrap().reconsider = now + (25 + u64::from(d.pose.id % 13)) * HZ;
                budget -= 1;
            }
        }
    }
}
