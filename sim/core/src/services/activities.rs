//! One clock drives the ball and both teams, the photographer's shutter
//! and tripod occupancy, and the workroom and tenter frames at Witney.
use super::*;
use crate::Obstacle;

use crate::protocol::entity::ACTIVITY as FIRST;
const DELIVERY: u64 = 20 * HZ;
const WORKS: u64 = 120 * HZ;
const HOUR: u64 = 3600 * HZ;

// A summer weekday, with early practice in the Parks and later club
// matches. The sessions and Taunt's working hours are illustrative.
fn playing(i: usize, tick: u64) -> bool {
    let hour = tick % DAY / HOUR;
    match i % 3 {
        0 => (10..17).contains(&hour),
        1 => (13..19).contains(&hour),
        _ => (7..12).contains(&hour) || (14..18).contains(&hour),
    }
}

pub(super) fn validate(city: &City) -> Result<(), String> {
    for a in &city.activities {
        if !matches!(a.kind.as_str(), "photographer" | "cricket" | "mill")
            || [a.x, a.z, a.y]
                .iter()
                .any(|v| v.unsigned_abs() > 100_000_000)
            || a.pitch.unsigned_abs() > 2000
            || a.dx.unsigned_abs() > UNIT as u32
            || a.dz.unsigned_abs() > UNIT as u32
            || (crate::distance(a.dx, a.dz) - UNIT).abs() > 4
        {
            return Err(format!("Invalid activity at {}", a.name));
        }
    }
    Ok(())
}

impl Services {
    pub fn set_weather(&mut self, wet: bool) {
        self.wet = wet
    }
    fn photographer(&self, city: &City, tick: u64) -> Option<Pose> {
        let r = &city.routes[self.index(city).photographer?];
        let day = tick % DAY;
        if !(7 * HOUR..19 * HOUR).contains(&day) {
            return None;
        }
        let t = (day - 7 * HOUR) % r.period;
        let index = r.stops.partition_point(|s| s.arrive <= t) - 1;
        let s = &r.stops[index];
        let mut stations = city
            .activities
            .iter()
            .enumerate()
            .filter(|(_, a)| a.kind == "photographer");
        let id = FIRST + stations.clone().next()?.0 as u32;
        let a = stations.nth(index)?.1;
        if t < s.depart && !self.wet {
            return Some(Pose {
                id,
                kind: kind::PHOTOGRAPHER,
                x: a.x,
                z: a.z,
                y: a.y,
                dx: a.dx,
                dz: a.dz,
                action: ((t - s.arrive) % (29 * HZ)) as u32,
                travel: a.pitch,
                ..Pose::default()
            });
        }
        let (end, arrive) = r
            .stops
            .get(index + 1)
            .map_or((*r.lengths.last()?, r.period), |q| (q.at, q.arrive));
        let at = lerp(
            s.at,
            end,
            t.saturating_sub(s.depart) as i32,
            (arrive - s.depart) as i32,
        );
        let mut p = on_line(r, at, 350);
        p.kind = kind::PHOTOGRAPHER;
        p.id = id;
        p.flags = 1;
        p.speed = if t >= s.depart { r.speed } else { 0 };
        Some(p)
    }
    pub fn obstacles(&self, city: &City, out: &mut Vec<Obstacle>) {
        if let Some(p) = self.photographer(city, self.tick + 1) {
            out.push(Obstacle {
                body: None,
                id: p.id,
                x: p.x,
                z: p.z,
                radius: 310,
            });
            if p.flags == 0 {
                out.push(Obstacle {
                    body: None,
                    id: p.id,
                    x: p.x + p.dx * 680 / UNIT,
                    z: p.z + p.dz * 680 / UNIT,
                    radius: 310,
                })
            }
        }
    }
    pub(super) fn activities(&self, city: &City, mut emit: impl FnMut(Pose)) {
        if let Some(p) = self.photographer(city, self.tick) {
            emit(p)
        }
        for (i, a) in city.activities.iter().enumerate() {
            let mut p = Pose {
                id: FIRST + i as u32,
                x: a.x,
                z: a.z,
                y: a.y,
                dx: a.dx,
                dz: a.dz,
                ..Pose::default()
            };
            match a.kind.as_str() {
                "cricket" if !self.wet && playing(i, self.tick) => {
                    let clock = self.tick + a.z.unsigned_abs() as u64 * HZ / 1000 % DELIVERY;
                    let number = clock / DELIVERY;
                    p.kind = kind::CRICKET;
                    p.action = (clock % DELIVERY) as u32;
                    p.flags = bits::pack_delivery((number % 2 == 0) as u32)
                        | bits::pack_reverse_end((number % 4 >= 2) as u32);
                }
                "mill" => {
                    p.kind = kind::MILL;
                    p.action = (self.tick % WORKS) as u32;
                }
                _ => continue,
            }
            emit(p)
        }
    }
    pub(super) fn activity(&self, city: &City, id: u32) -> Option<Value> {
        let index = id.checked_sub(FIRST)? as usize;
        let a = city.activities.get(index)?;
        let mut pose = None;
        self.activities(city, |p| {
            if p.id == id {
                pose = Some(p)
            }
        });
        Some(json!({"id":id,"kind":a.kind,"name":a.name,"pose":pose}))
    }
}
