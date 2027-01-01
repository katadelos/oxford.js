//! Synthetic errands on the surveyed carriageway. Entrances, ranks and
//! station stops describe opportunities, not named tenants or actual fares.
use super::{City, HZ, dispatch::Network, distance, inside};
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

#[derive(Clone, Copy, Debug, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Purpose {
    CollectPassenger,
    SetDown,
    StationTransfer,
    ShopCall,
    CollectGoods,
    Delivery,
    StationParcels,
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize)]
pub struct Job {
    pub node: usize,
    pub purpose: Purpose,
    pub dwell: u64,
    pub pace: i32,
}

struct Stop {
    node: usize,
    frontage: bool,
    shop: bool,
    station: bool,
    rank: bool,
}

pub struct Duties {
    origins: [Vec<usize>; 3],
    components: Vec<usize>,
    stops: BTreeMap<usize, Vec<Stop>>,
    districts: BTreeMap<(usize, i32, i32), Vec<usize>>,
}

const DISTRICT: i32 = 1_000_000;

// A team's next choice is independent of when other teams arrive or
// replan. Narrow only after taking the remainder, including on wasm32.
fn draw(mut n: u64) -> u64 {
    n = n.wrapping_add(0x9e3779b97f4a7c15);
    n = (n ^ (n >> 30)).wrapping_mul(0xbf58476d1ce4e5b9);
    n = (n ^ (n >> 27)).wrapping_mul(0x94d049bb133111eb);
    n ^ (n >> 31)
}

impl Duties {
    pub fn new(city: &City, network: &Network) -> Self {
        let g = &city.road;
        let components: Vec<_> = (0..g.nodes.len()).map(|i| network.component(i)).collect();
        let mut clear: Vec<_> = g
            .nodes
            .iter()
            .enumerate()
            .map(|(i, p)| {
                components[i] != usize::MAX
                    && network.degree(i) == 2
                    && network.through(i)
                    && network.capacity.sites[i].loading > 0
                    && city.clear(p.x, p.z, 1400)
                    && !city.gates.iter().any(|gate| inside(gate, p.x, p.z, 10_000))
            })
            .collect();
        // A standing team must leave room for another to round a corner.
        for &[a, b, _] in &g.edges {
            let (a, b) = (a as usize, b as usize);
            let (p, q) = (&g.nodes[a], &g.nodes[b]);
            if distance(p.x - q.x, p.z - q.z) < 10_000 {
                if network.degree(a) != 2 {
                    clear[b] = false
                }
                if network.degree(b) != 2 {
                    clear[a] = false
                }
            }
        }
        let mut entrances = BTreeMap::new();
        let cell = |x: i32| x.div_euclid(40_000);
        for d in &city.doors {
            entrances
                .entry((cell(d.x), cell(d.z)))
                .or_insert_with(Vec::new)
                .push(d);
        }
        let mut stations = Vec::new();
        for route in city.routes.iter().filter(|r| r.kind == "train") {
            for s in &route.stops {
                let i = route.lengths.partition_point(|&x| x < s.at);
                if let Some(&p) = route.points.get(i) {
                    stations.push(p)
                }
            }
        }
        let mut stops: BTreeMap<usize, Vec<Stop>> = BTreeMap::new();
        for (node, p) in g.nodes.iter().enumerate().filter(|(i, _)| clear[*i]) {
            let (x, z) = (cell(p.x), cell(p.z));
            let mut frontage = false;
            let mut shop = false;
            for i in x - 1..=x + 1 {
                for j in z - 1..=z + 1 {
                    if let Some(ds) = entrances.get(&(i, j)) {
                        for d in ds {
                            if distance(p.x - d.x, p.z - d.z) < 40_000 {
                                frontage = true;
                                shop |= d.kind == "glazed";
                            }
                        }
                    }
                }
            }
            let station = stations
                .iter()
                .any(|&[a, b, _]| distance(a - p.x, b - p.z) < 135_000);
            let rank = city
                .ranks
                .iter()
                .any(|&[a, b]| distance(a - p.x, b - p.z) < 75_000);
            stops.entry(components[node]).or_default().push(Stop {
                node,
                frontage,
                shop,
                station,
                rank,
            });
        }
        let mut districts = BTreeMap::<_, Vec<_>>::new();
        for (&component, pool) in &stops {
            for (i, stop) in pool.iter().enumerate() {
                let p = &g.nodes[stop.node];
                districts
                    .entry((
                        component,
                        p.x.div_euclid(DISTRICT),
                        p.z.div_euclid(DISTRICT),
                    ))
                    .or_default()
                    .push(i);
            }
        }
        let mut origins: [Vec<usize>; 3] = Default::default();
        // Exclude isolated fragments where one pair of teams would occupy
        // every available call. Preserve the survey order inside each band.
        for group in stops.values().filter(|s| s.len() >= 8) {
            for stop in group {
                let p = &g.nodes[stop.node];
                let band = match distance(p.x - 333_000, p.z - 323_000) {
                    0..1_500_000 => 0,
                    1_500_000..4_000_000 => 1,
                    _ => 2,
                };
                origins[band].push(stop.node);
            }
        }
        Self {
            origins,
            components,
            stops,
            districts,
        }
    }

    pub fn origin(&self, seed: u64, id: u32, trial: u32) -> Option<usize> {
        // Oxford has many more metres of country roads than of city
        // streets. Weight the centre without tying supply to the viewer.
        let n = draw(seed ^ ((id as u64) << 32) ^ u64::from(trial));
        let band = match n % 10 {
            0..=3 => 0,
            4..=6 => 1,
            _ => 2,
        };
        for i in 0..3 {
            let pool = &self.origins[(band + i) % 3];
            if !pool.is_empty() {
                return Some(pool[(draw(n) % pool.len() as u64) as usize]);
            }
        }
        None
    }

    pub fn assign(
        &self,
        city: &City,
        seed: u64,
        id: u32,
        model: u32,
        from: usize,
        leg: u64,
        trial: u32,
        price: impl Fn(usize) -> Option<u64>,
    ) -> Option<Job> {
        use Purpose::*;
        let component = *self.components.get(from)?;
        let pool = self.stops.get(&component)?;
        let a = &city.road.nodes[from];
        let vehicle = city.vehicles.get(model as usize)?;
        let carrier = !city.seats.iter().any(|s| s.kind == vehicle.vehicle);
        let driver = draw(seed ^ u64::from(id));
        let round = draw(driver ^ leg);
        // A short call differs from a through journey. Keep a small
        // proportion of longer bookings, particularly for goods traffic.
        let through = round % 10 < if carrier { 3 } else { 1 };
        let local = !through && (round >> 16) % 3 != 0;
        let range = if through {
            2_500_000 + round % 4_500_000
        } else if local {
            260_000 + (round >> 8) % 820_000
        } else {
            450_000 + round % 1_450_000
        };
        let mut state = draw(round ^ u64::from(trial));
        let mut best = None;
        // Sample a bounded choice of connected street stops. Vary both
        // caller and range so the fleet does not converge on a single depot.
        let (u, v) = (a.x.div_euclid(DISTRICT), a.z.div_euclid(DISTRICT));
        for sample in 0..96 {
            state = draw(state);
            // A local round samples nearby streets in each direction, including
            // quiet suburbs with few door records. Keep through calls possible.
            let index = if local && sample < 72 {
                let Some(area) =
                    self.districts
                        .get(&(component, u + sample % 3 - 1, v + sample / 3 % 3 - 1))
                else {
                    continue;
                };
                area[(state % area.len() as u64) as usize]
            } else {
                (state % pool.len() as u64) as usize
            };
            let stop = &pool[index];
            if stop.node == from {
                continue;
            }
            let b = &city.road.nodes[stop.node];
            let d = distance(b.x - a.x, b.z - a.z) as u64;
            if d < 185_000 {
                continue;
            }
            let score = d.abs_diff(range)
                + (state >> 32) % 410_000
                + if stop.station && round % 7 == 0 {
                    0
                } else if stop.shop && (carrier || round % 4 == 0) || stop.rank && !carrier {
                    250_000
                } else if stop.frontage {
                    450_000
                } else {
                    if local { 620_000 } else { 850_000 }
                };
            if best.is_some_and(|(cost, _)| score >= cost) {
                continue;
            }
            let Some(traffic) = price(stop.node) else {
                continue;
            };
            let score = score + traffic;
            if best.is_none_or(|(cost, _)| score < cost) {
                best = Some((score, stop))
            }
        }
        let (_, stop) = best?;
        let purpose = match (carrier, stop.station) {
            (true, true) => StationParcels,
            (false, true) => StationTransfer,
            (true, false) if leg % 2 == 0 => CollectGoods,
            (true, false) => Delivery,
            _ if stop.shop => ShopCall,
            _ if stop.rank || leg % 2 == 0 => CollectPassenger,
            _ => SetDown,
        };
        let seconds = match purpose {
            StationParcels | CollectGoods | Delivery => 15 + state % 29,
            StationTransfer | ShopCall => 10 + state % 14,
            _ => 6 + state % 10,
        };
        // Retain the team's authored pace and vary it slightly by load.
        let crate::RoadService::Work(normal) = vehicle.service else {
            return None;
        };
        let pace = normal * (94 + ((round >> 24) % 13) as i32) / 100;
        Some(Job {
            node: stop.node,
            purpose,
            dwell: seconds * HZ,
            pace,
        })
    }
}
