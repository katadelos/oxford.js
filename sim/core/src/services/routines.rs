//! Closed, surveyed circuits whose progress can be evaluated from the
//! committed tick. No ticking or geometry residency is needed to query one.
use super::{lerp, on_line, point};
use crate::{City, DAY, HZ, Pose, Route};

use crate::protocol::{bits, entity::ROUTINE as FIRST, kind, unit::ROUTINE_SLOTS as SLOTS};

pub(super) fn valid(r: &Route) -> bool {
    if r.kind == "photographer" {
        return (1..=DAY).contains(&r.period)
            && !r.stops.is_empty()
            && r.stops[0].arrive == 0
            && r.stops
                .iter()
                .all(|s| s.arrive < s.depart && s.depart < r.period)
            && r.stops
                .windows(2)
                .all(|w| w[0].depart < w[1].arrive && w[0].at < w[1].at);
    }
    if r.kind == "shunt" {
        return r.driver <= 1
            && r.count == 1
            && r.phase <= DAY
            && (2..=DAY).contains(&r.period)
            && r.ends.len() == r.stops.len()
            && !r.stops.is_empty()
            && r.stops[0].arrive == 0
            && r.stops.iter().all(|s| {
                s.arrive < s.depart && s.depart < r.period && matches!(s.direction, -1 | 1)
            })
            && r.stops.windows(2).all(|w| w[0].arrive < w[1].arrive)
            && r.ends
                .iter()
                .all(|e| e[0].unsigned_abs() < 500_000_000 && matches!(e[1], 0 | 1))
            && r.profile.first() == Some(&[0, 0])
            && r.profile.last() == Some(&[r.period as i32, *r.lengths.last().unwrap()])
            && r.profile
                .windows(2)
                .all(|w| w[0][0] < w[1][0] && w[0][1] <= w[1][1]);
    }
    if r.count > SLOTS {
        return false;
    }
    if !matches!(
        r.kind.as_str(),
        "dray" | "punt" | "cattle" | "cat" | "pigeon" | "bird"
    ) {
        return true;
    }
    if !(1..=SLOTS).contains(&r.count) || r.speed == 0 {
        return false;
    }
    if r.kind == "punt" {
        return r.start >= 0 && r.phase <= DAY;
    }
    if !(2..=DAY).contains(&r.period) || r.phase > DAY || r.start < 0 {
        return false;
    }
    if r.kind == "bird" {
        return r.driver < 6;
    }
    if matches!(r.kind.as_str(), "dray" | "cattle") {
        return r.profile.first() == Some(&[0, 0])
            && r.profile
                .last()
                .is_some_and(|p| p[0] == r.period as i32 && p[1] > 0 && p[1] <= 500_000_000)
            && r.profile
                .windows(2)
                .all(|w| w[0][0] < w[1][0] && w[0][1] <= w[1][1]);
    }
    true
}

pub(super) fn profile(route: &Route, t: u64) -> (i32, i32) {
    let i = route.profile.partition_point(|v| v[0] <= t as i32);
    let [begin, a] = route.profile[i - 1];
    let [end, b] = route.profile[i];
    let at = lerp(a, b, t as i32 - begin, end - begin);
    let speed = ((b - a) as i64 * HZ as i64 / (end - begin) as i64).min(i32::MAX as i64) as i32;
    (at, speed)
}

fn sample(route: &Route, slot: u32, tick: u64) -> Option<Pose> {
    let length = *route.lengths.last()? as u64;
    let time = tick + route.phase;
    let mut flags = 0;
    let mut gait = None;
    let (kind, at, speed, chord, reverse, action) = match route.kind.as_str() {
        "shunt" => {
            let t = time % route.period;
            let i = route.stops.partition_point(|s| s.arrive <= t) - 1;
            let s = &route.stops[i];
            let elapsed = t - s.arrive;
            let (at, speed) = profile(route, t);
            let [from, loaded] = route.ends[i];
            let selected = if elapsed < 78 {
                &route.stops[(i + route.stops.len() - 1) % route.stops.len()]
            } else {
                s
            };
            let task = match s.name.as_str() {
                "split" => 1,
                "pick" => 2,
                "leave" => 3,
                _ => 0,
            };
            flags = bits::pack_shunt_shed(route.driver)
                | bits::pack_shunt_side(u32::from(selected.side > 0))
                | bits::pack_shunt_loaded(loaded as u32)
                | bits::pack_shunt_task(task);
            gait = Some(from + s.direction * (at - s.at));
            (
                kind::SHUNT,
                at,
                -s.direction * speed,
                1200,
                s.direction > 0,
                elapsed as u32,
            )
        }
        "dray" => {
            let t = (time + route.period * slot as u64 / route.count as u64) % route.period;
            let (at, speed) = profile(route, t);
            let handling = t % (route.period / 2);
            let action = if handling < 30 * HZ {
                bits::pack_bale(1 + (handling / (5 * HZ)) as u32)
                    | bits::pack_handling(handling as u32)
            } else {
                0
            };
            let hoisted = (handling / (5 * HZ)).min(6) as u32;
            flags = if t < route.period / 2 {
                hoisted
            } else {
                5u32.saturating_sub(hoisted)
            };
            (kind::DRAY, at, speed, 1260, false, action)
        }
        "punt" => {
            let id = route.start as u64 + slot as u64;
            flags = id as u32;
            let beat = (380 + 17 * (id % 5)) * HZ / 100;
            let t = time + 173 * id * HZ / 100;
            let phase = t % beat;
            let at =
                (length * slot as u64 / route.count as u64 + t * route.speed as u64 / HZ) % length;
            (
                kind::PUNT,
                at as i32,
                route.speed,
                2800,
                false,
                (phase * 1000 / beat) as u32,
            )
        }
        "cattle" => {
            let t = time % route.period;
            let cycle = time / route.period;
            let stride = route.profile.last()?[1] as u64;
            let (d, speed) = profile(route, t);
            let at = (route.start as u64 + (cycle % length) * stride + d as u64) % length;
            flags = (route.vehicle == "pen") as u32;
            gait = Some(d);
            (
                kind::CATTLE,
                at as i32,
                speed,
                300,
                false,
                (speed == 0) as u32,
            )
        }
        "bird" => {
            flags = route.driver;
            let t = (time + route.period - ((slot as u64 * 86) % route.period)) % route.period;
            let at = (t * length / route.period) as i32;
            (
                kind::BIRD,
                at,
                route.speed,
                5200,
                false,
                (t * 1000 / route.period) as u32,
            )
        }
        "cat" | "pigeon" => {
            let phase = time % (route.period * 2);
            let back = phase >= route.period;
            let at = ((phase % route.period) * route.speed as u64 / HZ).min(length);
            let speed = if at < length { route.speed } else { 0 };
            gait = Some(if back { length + at } else { at } as i32);
            let at = if back { length - at } else { at };
            (
                if route.kind == "cat" {
                    kind::CAT
                } else {
                    kind::PIGEON
                },
                at as i32,
                speed,
                150,
                back,
                (speed == 0) as u32,
            )
        }
        _ => return None,
    };
    let mut p = on_line(route, at, chord);
    if kind == kind::BIRD && slot > 0 {
        let offset = (slot as i32 + 1) / 2 * 600 * if slot % 2 == 0 { 1 } else { -1 };
        p.x += (offset as i64 * p.dz as i64 / crate::UNIT as i64) as i32;
        p.z -= (offset as i64 * p.dx as i64 / crate::UNIT as i64) as i32;
        p.y += 340 * (slot % 3) as i32;
    }
    if kind == kind::DRAY {
        // Bed and shafts take different bearings through a bend. The low
        // byte gives the load and the signed high bits carry sin(steer).
        let [a, b, _] = point(route, at - 1260);
        let [x, z, _] = point(route, at + 1260);
        let [horse_x, horse_z, _] = point(route, at + 4170);
        let (dx, dz) = crate::city::direction(horse_x - x, horse_z - z);
        let sine = (p.dz as i64 * dx as i64 - p.dx as i64 * dz as i64) / crate::UNIT as i64;
        flags = bits::pack_bales(flags) | bits::pack_dray_steering(sine as i32);
        p.x = (a + x) / 2;
        p.z = (b + z) / 2;
    }
    p.flags = flags;
    if let Some(d) = gait {
        p.travel = d
    }
    p.kind = kind;
    p.action = action;
    p.speed = speed;
    if reverse {
        p.dx = -p.dx;
        p.dz = -p.dz
    }
    Some(p)
}

// Most paths are local walks and flight circles. Keep only a compact
// east-sorted list hot, leaving the point and profile arrays cold until
// a query reaches their district. Derived entirely from immutable data.
#[derive(Default)]
pub(super) struct Index {
    pub(super) photographer: Option<usize>,
    pub(super) tow: Vec<usize>,
    local: Vec<(i32, i32, usize)>,
    long: Vec<usize>,
}
const REACH: i32 = 120_000;
impl Index {
    pub(super) fn new(city: &City) -> Self {
        let mut idx = Self::default();
        for (i, r) in city.routes.iter().enumerate() {
            if r.kind == "photographer" {
                idx.photographer = Some(i)
            }
            if r.kind == "towpath" {
                idx.tow.push(i)
            }
            if r.count == 0 || r.kind == "dray" {
                continue;
            }
            let [x, z, _] = r.points[0];
            if r.points
                .iter()
                .all(|p| (p[0] - x).abs().max((p[1] - z).abs()) <= REACH - 10000)
            {
                idx.local.push((x, z, i));
            } else {
                idx.long.push(i)
            }
        }
        idx.local.sort_unstable();
        idx
    }
    pub(super) fn poses(
        &self,
        city: &City,
        tick: u64,
        x: i32,
        z: i32,
        radius: i32,
        mut emit: impl FnMut(Pose),
    ) {
        let reach = radius.saturating_add(REACH);
        let start = self
            .local
            .partition_point(|p| p.0 < x.saturating_sub(reach));
        let end = self
            .local
            .partition_point(|p| p.0 <= x.saturating_add(reach));
        let local = self.local[start..end]
            .iter()
            .filter(|p| p.1.abs_diff(z) <= reach as u32)
            .map(|p| p.2);
        for r in self.long.iter().copied().chain(local) {
            let route = &city.routes[r];
            for slot in 0..route.count {
                if let Some(mut p) = sample(route, slot, tick) {
                    p.id = FIRST + r as u32 * SLOTS + slot;
                    emit(p)
                }
            }
        }
    }
}

pub(super) fn inspect(city: &City, tick: u64, id: u32) -> Option<serde_json::Value> {
    let offset = id.checked_sub(FIRST)?;
    let r = offset / SLOTS;
    let slot = offset % SLOTS;
    let route = city.routes.get(r as usize)?;
    if slot >= route.count || route.kind == "dray" {
        return None;
    }
    let mut p = sample(route, slot, tick)?;
    p.id = id;
    Some(serde_json::json!({"id":id,"kind":route.kind,"route":r,"name":route.name,"pose":p}))
}

/// Freight is scheduled on this profile but advances only after a street
/// clearance. Its local clock includes any accumulated traffic delays.
pub(crate) fn dray(city: &City, r: u32, slot: u32, tick: u64) -> Pose {
    let mut p = sample(&city.routes[r as usize], slot, tick).unwrap();
    p.y = city.vehicle_level(p.x, p.z, p.y);
    p.id = FIRST + r * SLOTS + slot;
    p
}
