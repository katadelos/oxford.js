//! Survey constraints shared by the offline baker and the runtime reader.
use super::{CASK_TICKS, City, DAY, Route, UNIT, distance};
use crate::protocol::unit::ROUTINE_SLOTS as SLOTS;

pub(super) fn validate_city(city: &City) -> Result<(), String> {
    validate_activities(city)?;
    if city
        .landings
        .iter()
        .flatten()
        .any(|v| v.unsigned_abs() > 100_000_000)
    {
        return Err("Invalid landing site".into());
    }
    if city.routes.len() > 6_000_000 {
        return Err("Too many service routes".into());
    }
    for route in &city.routes {
        let lengths = &route.lengths;
        if lengths.len() != route.points.len()
            || lengths.len() < 2
            || lengths[0] != 0
            || lengths.windows(2).any(|p| p[1] <= p[0])
        {
            return Err(format!("Invalid mileage on {}", route.name));
        }
        let end = lengths[lengths.len() - 1];
        if end > 500_000_000
            || !valid_routine(route)
            || route.stops.iter().any(|s| !(0..=end).contains(&s.at))
        {
            return Err(format!("Invalid stopping mark on {}", route.name));
        }
        match route.kind.as_str() {
            "train" => {
                if !(1..=DAY * 7).contains(&route.period)
                    || route.entry.unsigned_abs() > 60_000
                    || route.floor.unsigned_abs() > 10_000
                    || route
                        .stops
                        .iter()
                        .any(|s| !matches!(s.side, -1 | 1) || !matches!(s.direction, -1 | 1))
                    || route.phase > DAY * 7
                    || route.stops.is_empty()
                    || route.stops[0].arrive != 0
                    || route.stops.iter().any(|p| {
                        p.depart < p.arrive
                            || p.depart >= route.period
                            || p.depart - p.arrive != p.wait
                    })
                    || route.stops.windows(2).any(|s| s[0].depart >= s[1].arrive)
                    || route.profile.first() != Some(&[0, 0])
                    || route.profile.last() != Some(&[route.period as i32, end])
                    || route
                        .profile
                        .windows(2)
                        .any(|pair| pair[0][0] >= pair[1][0] || pair[0][1] > pair[1][1])
                {
                    return Err(format!("Invalid railway working on {}", route.name));
                }
            }
            "boat" => {
                if end <= 24_000
                    || route.widths.len() != lengths.len()
                    || route.widths.iter().any(|&w| !(1..=1_000_000).contains(&w))
                    || route.boats.iter().any(|b| {
                        !(12_000..=end - 12_000).contains(&b.at)
                            || !matches!(b.direction, -1 | 1)
                            || !(1..=5000).contains(&b.speed)
                    })
                {
                    return Err(format!("Invalid canal working on {}", route.name));
                }
            }
            _ => {}
        }
    }
    for gate in &city.gates {
        for e in &gate.events {
            if !city
                .routes
                .get(e.route as usize)
                .is_some_and(|r| r.kind == "train" && r.period == e.period)
            {
                return Err(format!("Unknown train at {}", gate.name));
            }
        }
    }
    for (index, lock) in city.locks.iter().enumerate() {
        if !city.routes.get(lock.route as usize).is_some_and(|r| {
            r.kind == "boat"
                && (30_000..=r.lengths[r.lengths.len() - 1] - 30_000).contains(&lock.at)
                && (lock.boat == -1
                    || r.boats
                        .get(lock.boat as usize)
                        .is_some_and(|b| b.at == lock.at - 1180))
        }) || city.locks[..index]
            .iter()
            .any(|l| l.route == lock.route && lock.boat >= 0 && l.boat == lock.boat)
            || lock.high <= lock.low
            || lock.high > 100_000
            || lock.low < -100_000
            || !(1..=60_000).contains(&lock.length)
            || !(1..=10_000).contains(&lock.width)
            || lock.dx.unsigned_abs() > UNIT as u32
            || lock.dz.unsigned_abs() > UNIT as u32
            || lock.x.unsigned_abs() > 100_000_000
            || lock.z.unsigned_abs() > 100_000_000
        {
            return Err(format!("Invalid lock at {}", lock.name));
        }
    }
    Ok(())
}

fn validate_activities(city: &City) -> Result<(), String> {
    for a in &city.activities {
        if !matches!(a.kind.as_str(), "photographer" | "cricket" | "mill")
            || [a.x, a.z, a.y]
                .iter()
                .any(|v| v.unsigned_abs() > 100_000_000)
            || a.pitch.unsigned_abs() > 2000
            || a.dx.unsigned_abs() > UNIT as u32
            || a.dz.unsigned_abs() > UNIT as u32
            || (distance(a.dx, a.dz) - UNIT).abs() > 4
        {
            return Err(format!("Invalid activity at {}", a.name));
        }
    }
    Ok(())
}

// Every stop records the two stock counts on either side of the call.
// A 0 -> 0 call is the return to the yard and releases the drayman.
fn valid_round(r: &Route) -> bool {
    r.period == DAY
        && r.count == 1
        && r.phase == 0
        && r.points.first() == r.points.last()
        && r.profile.last() == Some(&[DAY as i32, *r.lengths.last().unwrap()])
        && r.stops.len() == r.ends.len()
        && r.ends.first() == Some(&[0, 6])
        && r.ends.last() == Some(&[0, 0])
        && r.ends.windows(2).all(|w| w[0][1] == w[1][0])
        && r.stops.windows(2).all(|w| w[0].depart < w[1].arrive)
        && r.stops.iter().zip(&r.ends).all(|(s, &[a, b])| {
            (0..=6).contains(&a)
                && (0..=6).contains(&b)
                && (a > b || a == 0)
                && s.arrive > 0
                && s.depart < DAY
                && s.depart.checked_sub(s.arrive) == Some(u64::from(a.abs_diff(b)) * CASK_TICKS)
        })
}

fn valid_routine(r: &Route) -> bool {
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
        return (r.vehicle != "beer" || valid_round(r))
            && r.profile.first() == Some(&[0, 0])
            && r.profile
                .last()
                .is_some_and(|p| p[0] == r.period as i32 && p[1] > 0 && p[1] <= 500_000_000)
            && r.profile
                .windows(2)
                .all(|w| w[0][0] < w[1][0] && w[0][1] <= w[1][1]);
    }
    true
}
