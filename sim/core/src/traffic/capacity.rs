//! Street widths and turning space are derived from the surveyed links,
//! not assigned by street name. All distances and clearances are in mm.
use super::*;
use crate::{Vehicle, direction};
use std::{
    cmp::Reverse,
    collections::{BinaryHeap, HashMap},
};

const RADII: [i32; 7] = [2600, 3800, 5200, 7500, 11000, 18000, 32000];
pub(super) const KERB: i32 = 145;
pub(super) const BETWEEN: i32 = 140;

#[derive(Clone, Copy, PartialEq, Eq)]
pub(super) struct Profile {
    pub width: i32,
    pub front: i32,
    pub rear: i32,
    swept: [i32; 7],
    min_radius: i32,
}

impl Profile {
    fn new(v: &Vehicle) -> Self {
        let width = v.discs.iter().map(|d| d[1] * 2).max().unwrap();
        let front = v.discs.iter().map(|d| d[0] + d[1]).max().unwrap();
        let rear = v.discs.iter().map(|d| d[1] - d[0]).max().unwrap();
        let (axle, pivot, lock) = if let Some(rig) = v.draft {
            (rig.rear, rig.pivot, 620)
        } else {
            let p = v.power.as_ref().unwrap();
            (
                0,
                (p.wheelbase * 1000.).round() as i32,
                (p.lock * 1000.).round() as i32,
            )
        };
        // Follow each collision disc round the rear wheel's circle. The
        // horse leads the front axle, while the tail of a motor swings out.
        let articulated = v.draft.is_some() && pivot > 0;
        let wheelbase = if pivot == 0 { 2910 } else { pivot - axle };
        let min_radius = (i64::from(wheelbase) * 1000 / i64::from(lock.max(1))) as i32;
        let swept = RADII.map(|radius| {
            let mut inner = radius;
            let mut outer = radius;
            let diagonal = distance(radius, wheelbase).max(1);
            for &[s, r] in &v.discs {
                let (along, across) = if articulated && s > pivot {
                    let shaft = i64::from(s - pivot);
                    (
                        wheelbase + (shaft * i64::from(radius) / i64::from(diagonal)) as i32,
                        (shaft * i64::from(wheelbase) / i64::from(diagonal)) as i32,
                    )
                } else {
                    (s - axle, 0)
                };
                let track = distance(radius - across, along);
                inner = inner.min(track - r);
                outer = outer.max(track + r);
            }
            outer - inner
        });
        Self {
            width,
            front,
            rear,
            swept,
            min_radius,
        }
    }

    pub fn length(&self) -> i32 {
        self.front + self.rear
    }

    pub fn sweep(&self, radius: i32) -> i32 {
        if radius > RADII[6] {
            return self.width;
        }
        let k = RADII.partition_point(|&r| r <= radius).saturating_sub(1);
        self.swept[k]
    }

    // A confined corner may require the opposite lane or a slower turn.
    // Keep a sole access road available, with a cost for such movements.
    pub fn delay(&self, radius: i32, width: i32) -> i64 {
        if radius > RADII[6] {
            return 0;
        }
        let need = self.sweep(radius) + 2 * KERB;
        let borrow = (need + self.width + BETWEEN - width).clamp(0, self.width);
        let pinch = (need - width).max(0);
        i64::from(borrow) * 9
            + i64::from(pinch) * 64
            + i64::from((self.min_radius - radius).max(0)) * 11
    }
}

#[derive(Default, Clone, Copy)]
pub(super) struct Site {
    pub width: i32,
    pub loading: i32,
    pub passing: bool,
    pub radius: i32,
    pub bend: i32,
    pub refuge: Option<(i32, usize)>,
}

#[derive(Default)]
pub(super) struct Capacity {
    pub sites: Vec<Site>,
    pub profiles: Vec<Profile>,
    pub classes: Vec<usize>,
    pub normal: i32,
    conflict: HashMap<(i32, i32), Vec<usize>>,
}

// Approximate the radius of the tangent arc which fits between the
// approach stations. The chord through a straight joint has no turn.
pub(super) fn turn_radius(incoming: [i32; 2], outgoing: [i32; 2], run: i32) -> i32 {
    let [a, b] = incoming;
    let [c, d] = outgoing;
    let span = distance(a - c, b - d);
    if span < 100_000 {
        return i32::MAX;
    }
    (i64::from(run) * i64::from(distance(a + c, b + d)) / i64::from(span)).min(i64::from(i32::MAX))
        as i32
}

// Check a strip to either side of the road centre. Trim only the side
// occupied by a solid return. Subsequent berth placement still checks
// individual footsteps, the driver's approach and parked teams.
fn strip(city: &City, x: i32, z: i32, dx: i32, dz: i32, width: i32) -> i32 {
    let half = width / 2;
    if city.clear(x, z, half) {
        return width;
    }
    let side = |sign: i32| {
        let mut n = half;
        while n > 600 {
            let centre = i64::from(sign * n / 2);
            let offset = |v: i32| (i64::from(v) * centre / i64::from(UNIT)) as i32;
            if city.clear(x + offset(dz), z - offset(dx), n / 2) {
                return n;
            }
            n -= 300;
        }
        0
    };
    side(1) + side(-1)
}

const BLOCK: i32 = 32_000;
impl Capacity {
    pub fn conflicts(&self, x: i32, z: i32) -> impl Iterator<Item = usize> + '_ {
        self.conflict
            .get(&(x.div_euclid(BLOCK), z.div_euclid(BLOCK)))
            .into_iter()
            .flatten()
            .copied()
    }
    pub fn profiles(city: &City) -> Self {
        let mut profiles = Vec::new();
        let mut normal = 0;
        let mut classes = Vec::with_capacity(city.vehicles.len());
        for v in &city.vehicles {
            let profile = Profile::new(v);
            if matches!(v.service, RoadService::Work(_) | RoadService::Hire(_)) {
                normal = normal.max(profile.width)
            }
            let class = profiles
                .iter()
                .position(|&p| p == profile)
                .unwrap_or_else(|| {
                    profiles.push(profile);
                    profiles.len() - 1
                });
            classes.push(class);
        }
        if normal == 0 {
            normal = profiles.iter().map(|p| p.width).max().unwrap_or(2180)
        }
        Self {
            profiles,
            classes,
            normal,
            ..Self::default()
        }
    }
    pub fn survey(mut self, city: &City, network: &dispatch::Network) -> Self {
        let pair = 2 * self.normal + 2 * KERB + BETWEEN;
        let mut sites = vec![Site::default(); city.road.nodes.len()];
        let mut queue = BinaryHeap::new();
        let mut conflict = HashMap::<_, Vec<_>>::new();
        for (i, p) in city.road.nodes.iter().enumerate() {
            let mut links = network.links(i);
            let Some((a, axis, w)) = links.next() else {
                continue;
            };
            let degree = network.degree(i);
            let mut site = Site {
                width: strip(city, p.x, p.z, axis[0], axis[1], p.width),
                bend: i32::MAX,
                ..Site::default()
            };
            if degree >= 3 {
                site.radius = (site.width / 2 + 1300).clamp(3600, 8600);
            } else if let Some((b, next, h)) = links.next() {
                let q = &city.road.nodes[a];
                let r = &city.road.nodes[b];
                let run = distance(q.x - p.x, q.z - p.z)
                    .min(distance(r.x - p.x, r.z - p.z))
                    .min(6500);
                site.bend = turn_radius([-axis[0], -axis[1]], next, run);
                if (w < pair) != (h < pair) || site.bend < 8000 && site.width < pair + 1000 {
                    site.radius = 3600;
                }
                // A side street that merely widens at its mouth cannot
                // hold a team. Measure the clear run through both shoulders.
                if site.width >= pair
                    && site.bend >= 11000
                    && network.through(i)
                    && !city.gates.iter().any(|g| inside(g, p.x, p.z, 10_000))
                {
                    let (dx, dz) = direction(q.x - r.x, q.z - r.z);
                    let mut run = 0;
                    for s in [2000, 4000, 6000, 8000] {
                        if ![-s, s].iter().all(|&at| {
                            let shift =
                                |d: i32| (i64::from(d) * i64::from(at) / i64::from(UNIT)) as i32;
                            let (x, z) = (p.x + shift(dx), p.z + shift(dz));
                            let Some([left, right]) = city.road_span(x, z, dx, dz) else {
                                return false;
                            };
                            let width = 2 * left.min(right);
                            width >= pair && strip(city, x, z, dx, dz, width) >= pair
                        }) {
                            break;
                        }
                        run = s;
                    }
                    site.passing = run >= 4000;
                    if site.passing {
                        site.refuge = Some((0, i));
                        queue.push(Reverse((0, i, i)));
                        if site.radius == 0 && w >= pair && h >= pair {
                            site.loading = 2 * run;
                        }
                    }
                }
            }
            if site.radius != 0 {
                let (a, b) = (p.x.div_euclid(BLOCK), p.z.div_euclid(BLOCK));
                for x in a - 1..=a + 1 {
                    for z in b - 1..=b + 1 {
                        conflict.entry((x, z)).or_default().push(i);
                    }
                }
            }
            sites[i] = site;
        }
        // A nearby lay-by across a river or wall is of no use. Propagate
        // road mileage from every verified passing strip simultaneously.
        while let Some(Reverse((travel, source, i))) = queue.pop() {
            if sites[i].refuge != Some((travel, source)) {
                continue;
            }
            let p = &city.road.nodes[i];
            for (j, _, _) in network.links(i) {
                let q = &city.road.nodes[j];
                let cost = travel.saturating_add(distance(q.x - p.x, q.z - p.z));
                if sites[j].refuge.is_none_or(|best| (cost, source) < best) {
                    sites[j].refuge = Some((cost, source));
                    queue.push(Reverse((cost, source, j)));
                }
            }
        }
        self.sites = sites;
        self.conflict = conflict;
        self
    }
    pub fn vehicle(&self, model: u32) -> Profile {
        self.profiles[self.classes[model as usize]]
    }
    pub fn berth(&self, node: usize, model: u32) -> bool {
        let site = self.sites[node];
        let p = self.vehicle(model);
        site.loading >= p.length() + 400 && site.width >= self.normal + p.width + 2 * KERB + BETWEEN
    }
}

impl Traffic {
    pub(super) fn street_info(&self, city: &City, x: i32, z: i32) -> Value {
        let Some(f) = &self.fleet else {
            return Value::Null;
        };
        let net = &f.network;
        let Some(node) = net.origin(
            city,
            Pose {
                x,
                z,
                ..Pose::default()
            },
        ) else {
            return Value::Null;
        };
        let p = &city.road.nodes[node];
        let site = net.capacity.sites[node];
        let passing=site.refuge.map(|(dist,i)|{
            let q=&city.road.nodes[i];
            json!({"node":i,"x":q.x,"z":q.z,"distanceMm":dist.saturating_add(distance(x-p.x,z-p.z)),"widthMm":net.capacity.sites[i].width})
        });
        let mut areas = Vec::new();
        for i in net.capacity.conflicts(x, z) {
            let q = &city.road.nodes[i];
            let j = net.capacity.sites[i];
            if j.radius == 0 || distance(q.x - x, q.z - z) > 32_000 || (p.y - q.y).abs() > 2500 {
                continue;
            }
            areas.push(json!({"node":i,"x":q.x,"z":q.z,"radiusMm":j.radius,"approaches":net.degree(i),"bookings":net.pressure(i),"turns":net.turn_info(i)}));
        }
        let lanes = if site.passing
            || net.degree(node) > 2 && site.width >= 2 * net.capacity.normal + 2 * KERB + BETWEEN
        {
            2
        } else {
            1
        };
        json!({"node":node,"x":p.x,"z":p.z,"widthMm":p.width,"effectiveWidthMm":site.width,
            "lanes":lanes,"loadingLengthMm":site.loading,"bookings":net.pressure(node),
            "passingPlace":passing,"conflictAreas":areas})
    }
}
