//! Each working team has one appointment, a reserved stopping place and
//! its own time on the kerb. The network and booking index are derived.
use super::*;
use dispatch::Network;
use duties::{Duties, Job};
use std::collections::HashSet;

#[derive(Clone, Serialize, Deserialize)]
pub(super) struct Work {
    pub job: Job,
    single: Vec<u32>,
    pub completed: u64,
    pub departure: u64,
    reconsider: u64,
    tries: u32,
}

pub(super) struct Fleet {
    pub network: Network,
    book: Duties,
    booked: HashSet<(i32, i32)>,
}

fn berth(city: &City, node: usize) -> (i32, i32) {
    let p = &city.road.nodes[node];
    (p.x.div_euclid(8000), p.z.div_euclid(8000))
}

impl Driver {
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
            booked: HashSet::new(),
        }
    }
    fn free(&self, city: &City, node: usize) -> bool {
        let (x, z) = berth(city, node);
        (x - 1..=x + 1).all(|i| (z - 1..=z + 1).all(|j| !self.booked.contains(&(i, j))))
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
                .assign(city, seed, pose.id, model, start, 0, trial)
            else {
                continue;
            };
            if !self.free(city, job.node) {
                continue;
            }
            let key = seed ^ ((pose.id as u64) << 32) ^ trial as u64;
            let base = Pose {
                x: p.x,
                y: p.y,
                z: p.z,
                dx: 0,
                dz: 0,
                ..*pose
            };
            let Some((path, single)) = self.network.route(city, base, start, job.node, key, None)
            else {
                continue;
            };
            let end = *path.lengths.last()?;
            if end < 25000 {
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
            self.booked.insert(berth(city, job.node));
            self.network.book(&single);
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
                    single,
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
        x: i32,
        z: i32,
        driver: Option<usize>,
        pavement: impl FnOnce(Pose) -> Option<u32>,
    ) -> Option<(usize, u32)> {
        let fleet = self.fleet.as_mut()?;
        let node = fleet.network.origin(
            city,
            Pose {
                x,
                z,
                ..Pose::default()
            },
        )?;
        let available = self.drivers.iter().enumerate().filter_map(|(j, d)| {
            let w = d.work.as_ref()?;
            if let Some(i) = driver {
                return (i == j).then_some((j, d.pose));
            }
            let vehicle = &city.vehicles[d.model as usize];
            (d.pose.action == vehicle_action::FREE
                && matches!(
                    vehicle.vehicle.as_str(),
                    "hansom" | "victoria" | "brougham" | "landau"
                )
                && d.passenger_eye(city).is_some()
                && (w.departure != 0 || !matches!(w.job.purpose, duties::Purpose::SetDown))
                && distance(x - d.pose.x, z - d.pose.z) < 440_000)
                .then_some((j, d.pose))
        });
        let (j, path) = fleet
            .network
            .request(city, x, z, available, &self.drivers)?;
        let end = *path.lengths.last()?;
        if end < 5500 || (driver.is_none() && end > 540_000) {
            return None;
        }
        let d = &mut self.drivers[j];
        let mut arrival = d.pose;
        place(&mut arrival, &path.points, &path.lengths, end);
        let stop = pavement(arrival)?;
        let w = d.work.as_mut()?;
        let old = berth(city, w.job.node);
        let new = berth(city, node);
        if old != new && fleet.booked.contains(&new) {
            return None;
        }
        fleet.network.release(&w.single);
        w.single.clear();
        fleet.booked.remove(&old);
        fleet.booked.insert(new);
        w.job.node = node;
        w.departure = 0;
        (w.job.purpose, d.pose.action) = if driver.is_none() {
            (duties::Purpose::CollectPassenger, vehicle_action::APPROACH)
        } else {
            (duties::Purpose::SetDown, vehicle_action::BOARDING)
        };
        d.route(Track::Trip(path));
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
                    f.booked.insert(berth(city, w.job.node));
                    f.network.book(&w.single);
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
            let d = &self.drivers[j];
            let Some(w) = &d.work else { continue };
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
                    )?;
                    if !f.free(city, job.node) {
                        return None;
                    }
                    let (path, single) =
                        f.network.route(city, d.pose, start, job.node, seed, None)?;
                    if path.lengths.last().copied().unwrap_or(0) < 15000 {
                        return None;
                    }
                    Some((job, path, single))
                });
                let d = &mut self.drivers[j];
                if let Some((job, path, single)) = next {
                    f.network.release(&d.work.as_ref().unwrap().single);
                    f.network.book(&single);
                    f.booked.remove(&berth(city, start));
                    f.booked.insert(berth(city, job.node));
                    d.route(Track::Trip(path));
                    d.pace = job.pace;
                    d.work = Some(Work {
                        job,
                        single,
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
            } else if d.held >= 30 * HZ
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
                if let Some((path, single)) = path
                    && path.lengths.last().copied().unwrap_or(0) > 10000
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
                    f.network.release(&w.single);
                    f.network.book(&single);
                    w.single = single;
                    d.route(Track::Trip(path));
                    d.held = held;
                    d.blocking = block;
                }
                d.work.as_mut().unwrap().reconsider = now + 45 * HZ;
                budget -= 1;
            }
        }
    }
}
