//! The driver is a resident on the works roster. The traffic clock owns
//! the journey from the first cask to the return to the loading place.
use super::*;
use crate::{
    DAY,
    city::CASK_TICKS,
    services::{routines::dray, town},
};

fn board(city: &City, people: &Population, name: &str, p: &mut Pose) -> Option<u32> {
    let (driver, outfit) = people.drayman(city, name)?;
    let (mate, coat) = people.dray_mate(city, name)?;
    p.parent = driver;
    p.power = bits::pack_dray_outfit(outfit);
    p.controls = bits::pack_mate_outfit(coat);
    Some(mate)
}

impl Pose {
    /// Longitudinal centres on the bed, from rear to front, in mm.
    pub fn cask_station(slot: u32) -> i32 {
        (slot % 3) as i32 * 860 - 1140
    }
}

// The inn receives each full kilderkin individually. Move each to
// cellar stock three minutes later. Keep the day's receipts after
// the pavement clears.
const CELLAR: u64 = 180 * HZ;
#[derive(Clone, Serialize, Deserialize)]
pub(super) struct Receipt {
    pose: Pose,
    stop: usize,
    received: u64,
    stowed: bool,
}

impl Receipt {
    pub(super) fn valid(&self, city: &City, now: u64) -> bool {
        let Some(id) = self.pose.parent.checked_sub(entity::ROUTINE) else {
            return false;
        };
        let route = id / crate::protocol::unit::ROUTINE_SLOTS;
        self.pose.kind == kind::CASK
            && self.received <= now
            && self.stowed == (now - self.received >= CELLAR)
            && city.routes.get(route as usize).is_some_and(|r| {
                r.vehicle == "beer" && r.ends.get(self.stop).is_some_and(|[a, b]| a > b)
            })
    }
}

pub(super) fn receive(city: &City, d: Pose, tick: u64, ledger: &mut Vec<Receipt>) {
    let route = (d.id - entity::ROUTINE) / crate::protocol::unit::ROUTINE_SLOTS;
    let line = &city.routes[route as usize];
    let stop = line.stops.partition_point(|s| s.at < d.travel);
    let Some(&[before, _]) = line.ends.get(stop) else {
        return;
    };
    let count = before - bits::handling_item(d.action) as i32;
    // An upright row against the window wall, well clear of the tap
    // doors and of the next cask. Surveyed from west/hythe.js and
    // survey/royalBlenheim.js. These handover places are inferred.
    let (x, z, dx, dz) = match line.stops[stop].name.as_str() {
        "Robin Hood" => (-331150, 196080, 550, -155),
        "Running Horses" => (-195160, 154540, 500, -220),
        "Royal Blenheim" => (230800, 460400, 560, 28),
        _ => return,
    };
    let (x, z) = (x + count * dx, z + count * dz);
    let (dx, dz) = crate::direction(dx * 100, dz * 100);
    let floor = city.ground(x, z, 5000, false).map_or(d.y, |p| p[2]);
    ledger.push(Receipt {
        pose: Pose {
            id: entity::CASK + 64 * route + 8 * stop as u32 + count as u32,
            kind: kind::CASK,
            parent: d.id,
            x,
            z,
            y: floor + 340,
            dx,
            dz,
            ..Pose::default()
        },
        stop,
        received: tick,
        stowed: false,
    });
}

impl Traffic {
    pub(super) fn pavement_casks(&self) -> impl Iterator<Item = Pose> + '_ {
        self.deliveries.iter().filter(|c| !c.stowed).map(|c| c.pose)
    }

    pub(super) fn stow(&mut self, now: u64) {
        if now % DAY == 0 {
            self.deliveries.retain(|c| !c.stowed);
        }
        for c in &mut self.deliveries {
            c.stowed = now >= c.received + CELLAR;
        }
    }

    // At a direct clock jump the street must be laid out before residents
    // are assigned their walks. Match the roster once it is available.
    pub(crate) fn crew_drays(&mut self, city: &City, people: &Population) {
        let mut start = 0;
        for d in &mut self.drivers {
            let Track::Freight {
                route,
                slot,
                clock,
                ref mut mate,
            } = d.track
            else {
                continue;
            };
            if bits::casks(d.pose.flags) == 0 {
                continue;
            }
            start = clock;
            let line = &city.routes[route as usize];
            let mut ready = d.pose;
            if let Some(id) = board(city, people, &line.name, &mut ready) {
                if bits::parked_dray(d.pose.flags) == 0 {
                    *mate = id;
                    d.pose = ready;
                }
            } else if bits::parked_dray(d.pose.flags) == 0 {
                d.pose = dray(city, route, slot, 0);
            }
            // Reconstruct earlier deliveries from the cards at loading
            // time. In continuous play traffic delays shift each receipt.
            let mut staffed = false;
            for (stop, &[a, b]) in line.stops.iter().zip(&line.ends) {
                let arrival = clock - clock % DAY + stop.arrive;
                if arrival > clock {
                    break;
                }
                if b > a {
                    staffed = people.staffed_round(city, &line.name, arrival);
                } else if staffed {
                    for n in 1..=a - b {
                        let t = arrival + n as u64 * CASK_TICKS;
                        if t <= clock {
                            receive(
                                city,
                                dray(city, route, slot, t - 1),
                                t,
                                &mut self.deliveries,
                            );
                        }
                    }
                }
            }
            d.at = d.pose.travel;
        }
        self.stow(start);
    }

    pub(crate) fn beer_dray(&self, city: &City, name: &str) -> Option<Pose> {
        self.drivers.iter().rev().find_map(|d| {
            let Track::Freight { route, .. } = d.track else {
                return None;
            };
            (d.pose.parent != 0 && city.routes[route as usize].name == name).then_some(d.pose)
        })
    }

    // Step down on the near side, check the descent from alongside the
    // head, then come back to the next pair of skids. Only climb back
    // to the box after the last delivery at this particular house.
    pub(crate) fn unloading(&self, city: &City, d: Pose) -> Option<Pose> {
        if bits::unloading(d.action) == 0 {
            return None;
        }
        let index = (d.id - entity::ROUTINE) / crate::protocol::unit::ROUTINE_SLOTS;
        let line = &city.routes[index as usize];
        let stop = line.stops.partition_point(|s| s.at < d.travel);
        let [before, after] = line.ends[stop];
        let item = bits::handling_item(d.action);
        let first = item == before as u32;
        let last = item == after as u32 + 1;
        let alongside = |slot| Pose::cask_station(slot) + 690;
        let at = alongside(item - 1);
        let tread = [2120, -530, 1088];
        let step = [1998, -484, 846];
        let road = [1860, -1390, 0];
        let start = if first {
            road
        } else {
            [(at + alongside(item)) / 2, -1390, 0]
        };
        let end = if last {
            road
        } else {
            [(at + alongside(item - 2)) / 2, -1390, 0]
        };
        // Thousandths of a transfer. The cask is in motion from 200 to
        // 700 (ox_cask_rig). Far-side casks take longer to reach the edge.
        let t = (u64::from(bits::handling(d.action)) * 1000 / CASK_TICKS) as i32;
        let path = [
            (0, if first { tread } else { start }),
            (45, if first { step } else { start }),
            (95, start),
            (200, [at, -1390, 0]),
            (if item <= 3 { 425 } else { 370 }, [at, -1390, 0]),
            (520, [at, -2090, 0]),
            (660, [at, -2740, 0]),
            (720, [at, -2740, 0]),
            (905, end),
            (955, if last { step } else { end }),
            (1000, if last { tread } else { end }),
        ];
        let mut travel = 0;
        for pair in path.windows(2) {
            let (a, from) = pair[0];
            let (b, to) = pair[1];
            let (u, v) = (to[0] - from[0], to[1] - from[1]);
            let length = distance(u, v);
            if t >= b {
                travel += length;
                continue;
            }
            let mix = |i: usize| from[i] + (to[i] - from[i]) * (t - a) / (b - a);
            let orient = |u: i32, v: i32| {
                let (dx, dz) = (i64::from(d.dx), i64::from(d.dz));
                let (u, v) = (i64::from(u), i64::from(v));
                (
                    ((u * dx - v * dz) / i64::from(UNIT)) as i32,
                    ((u * dz + v * dx) / i64::from(UNIT)) as i32,
                )
            };
            let (x, z) = orient(mix(0), mix(1));
            let (x, z) = (x + d.x, z + d.z);
            let ground = city.ground(x, z, 5000, false).map_or(d.y, |p| p[2]);
            let working = (200..720).contains(&t);
            let (dx, dz) = if working || length == 0 {
                orient(-UNIT, 0)
            } else {
                let (a, b) = crate::direction(u * 100, v * 100);
                orient(a, b)
            };
            let speed = length * 1000 / ((b - a) * crate::protocol::unit::CASK_SECONDS as i32);
            return Some(Pose {
                kind: kind::TOWNSPERSON,
                x,
                z,
                y: ground + mix(2),
                dx,
                dz,
                speed: if working { speed / 2 } else { speed },
                travel: travel + length * (t - a) / (b - a),
                action: if working {
                    town::gesture(item, town::WRAP, 0, u64::from(bits::handling(d.action)))
                } else {
                    0
                },
                flags: bits::pack_pace(1010),
                ..Pose::default()
            });
        }
        None
    }
}

impl Driver {
    // Reserve the two loose planks out to the foot of the skids.
    // The dray itself already excludes walkers up to the outside tyre.
    pub(super) fn skids(&self, body: crate::population::Body, out: &mut Vec<Obstacle>) {
        let p = self.pose;
        let station = Pose::cask_station(bits::handling_item(p.action) - 1);
        for side in [-1170, -1660, -2150, -2640] {
            let (x, z) = body.world(station, side);
            out.push(Obstacle {
                id: p.id,
                x: p.x + x,
                z: p.z + z,
                radius: 345,
                floor: Some(p.y),
                body: None,
            });
        }
    }

    pub(super) fn delivery(&self, city: &City, ledger: &[Receipt]) -> Option<Value> {
        let Track::Freight {
            route, clock, mate, ..
        } = self.track
        else {
            return None;
        };
        let p = self.pose;
        if bits::casks(p.flags) == 0 {
            return None;
        }
        let line = &city.routes[route as usize];
        let t = clock % DAY;
        let parked = bits::parked_dray(p.flags) != 0;
        let next = line.stops.partition_point(|s| s.depart <= t) % line.stops.len();
        let state = if parked {
            "in_yard"
        } else if bits::unloading(p.action) != 0 {
            "unloading"
        } else if p.action != 0 {
            "loading"
        } else if bits::dray_load(p.flags) == 0 {
            "returning"
        } else {
            "delivering"
        };
        let call = if parked {
            &line.name
        } else {
            &line.stops[next].name
        };
        let mut received = std::collections::BTreeMap::new();
        for cask in ledger.iter().filter(|c| c.pose.parent == p.id) {
            let name = &line.stops[cask.stop].name;
            let (total, cellar, latest) = received.entry(name).or_insert((0, 0, 0));
            *total += 1;
            *cellar += u32::from(cask.stowed);
            *latest = cask.received;
        }
        let receipts:Vec<_> = received.into_iter().map(|(name,(total,cellar,last))| {
            json!({"house":name,"received":total,"onPavement":total-cellar,"inCellar":cellar,"lastTick":last})
        }).collect();
        Some(
            json!({"id":p.id,"pose":p,"route":route,"name":line.name,"state":state,
            "driver":(p.parent!=0).then_some(p.parent),"casks":bits::dray_load(p.flags),
            "mate":(mate!=0).then_some(mate),"receipts":receipts,
            "onSkids":bits::handling_item(p.action),"call":call,
            "held":self.held,"blocking":self.blocking,"calls":line.stops,"loads":line.ends}),
        )
    }

    // Delays run down the interval between rounds. A missed turn cannot
    // start in the middle of the night or with an empty driver's seat.
    pub(super) fn dispatch_dray(&mut self, city: &City, people: &Population, now: u64) {
        self.team.rest(now);
        if now % (60 * HZ) != 0 {
            return;
        }
        let Track::Freight {
            route,
            slot,
            clock,
            mate,
        } = &mut self.track
        else {
            unreachable!()
        };
        let line = &city.routes[*route as usize];
        if line
            .stops
            .iter()
            .zip(&line.ends)
            .any(|(s, end)| s.arrive == now % DAY && *end == [0, 6])
        {
            let mut ready = dray(city, *route, *slot, now);
            let Some(id) = board(city, people, &line.name, &mut ready) else {
                return;
            };
            *mate = id;
            *clock = now;
            self.pose = ready;
            self.at = self.pose.travel;
            self.remainder = 0;
        }
    }
}
