//! Hall’s 67/C/6/2, existing western range. Household, shifts and rounds
//! are staged. Survey millimetres match src/survey/chequers.js.
use super::*;

pub(super) const HOUSE: &str = "The Chequers";
pub(super) const ROOMS: &str = "Chequers chambers";
pub(super) const KITCHEN: &str = "Chequers kitchen";
pub(super) const OPEN: u64 = 9 * HOUR;

pub(super) fn inn(x: i32, z: i32) -> Point {
    let axis = |v: i32| (v as i64 * 164399 / 1_000_000) as i32;
    (407550 + axis(6 * z - x), 323670 - axis(6 * x + z))
}

pub(super) fn bar() -> Bar {
    Bar {
        approach: [
            inn(-3820, 990),
            inn(-3820, 0),
            inn(-3750, -1070),
            inn(-2950, -2000),
            inn(-3310, -3450),
        ],
        serve: inn(-4625, -3450),
        at_pump: inn(-4875, -2903),
        facing: inn(-4875, -1903),
        engine: Engine::Chequers,
        interval: 22,
    }
}

pub(super) fn height(city: &City, (x, z): Point, leg: usize, name: &str) -> Option<i32> {
    let h = |a, b| {
        let base = city.ground(a, b, 5000, false)?[2];
        Some(city.deck(a, b, base, true).ok()?.unwrap_or(base))
    };
    // The same boards run under all the seats. The player's deck
    // has holes for the fixed benches and cannot place seated guests.
    if leg < 2 {
        return h(x, z);
    }
    let (u, v) = inn(-2950, -4200);
    let base = h(u, v)?;
    if name == HOUSE || leg < 5 {
        return Some(base);
    }
    if leg > 5 {
        return Some(base + 3040);
    }
    let run = ((x - 407550) + 6 * (z - 323670)) as i64 * 164399 / 1_000_000;
    let tread = if run < 3880 {
        0
    } else {
        1 + (run - 3880) / 250
    };
    Some(base + 190 * tread.min(16) as i32)
}

pub(super) fn appointments(out: &mut Vec<Booking>) {
    let bar = bar();
    let [apron, sill, inside, turn, customer] = bar.approach;
    let visit = |name, route, facing, start, end, keeper| Booking {
        name,
        route,
        facing,
        start,
        end,
        keeper,
        seat: 0,
        order: None,
        side: 0,
    };
    // Enter through the hinged end of the counter between rounds.
    for (start, end) in [
        (OPEN, 12 * HOUR + 54 * MIN),
        (12 * HOUR + 58 * MIN, 18 * HOUR + 20 * MIN),
        (18 * HOUR + 24 * MIN, 23 * HOUR),
    ] {
        out.push(visit(
            HOUSE,
            vec![
                apron,
                sill,
                inside,
                turn,
                inn(-2950, -4530),
                inn(-4800, -4530),
                bar.serve,
            ],
            customer,
            start,
            end,
            true,
        ));
    }
    counter(out, bar, HOUSE);
    table(
        out,
        HOUSE,
        &[apron, sill, inside],
        [
            (&[inn(-2950, -560), inn(-1641, -560)], 455),
            (&[turn, inn(-1641, -1892)], 455),
        ],
        &[
            (933, 1012),
            (1157, 1240),
            (1520, 1556),
            (1730, 1822),
            (1912, 2012),
            (2104, 2148),
        ],
    );
    table(
        out,
        HOUSE,
        &[inn(-8910, 20), inn(-8910, -2540), inn(-8910, -3970)],
        [
            (&[inn(-11020, -3860), inn(-11552, -4635)], 455),
            (&[inn(-10188, -3970), inn(-10188, -4635)], 455),
        ],
        &[
            (1105, 1142),
            (1244, 1332),
            (1620, 1716),
            (1835, 1926),
            (2007, 2056),
        ],
    );
    table(
        out,
        HOUSE,
        &[inn(-16675, -310), inn(-16675, -2840), inn(-16675, -4190)],
        [
            (&[inn(-19710, -4190), inn(-19710, -5480)], 455),
            (&[inn(-18310, -4190), inn(-18310, -5480)], 455),
        ],
        &[(1205, 1312), (1810, 1853), (1907, 2035), (2111, 2208)],
    );
    // The foot of the private stair is beyond the lifting flap. Use
    // the same itinerary in reverse to reach the High after work.
    out.push(visit(
        ROOMS,
        vec![
            apron,
            sill,
            inside,
            turn,
            inn(-2950, -5650),
            inn(-8160, -5650),
            inn(-8160, -4200),
            inn(-3390, -4200),
            inn(-2840, -1740),
        ],
        inn(-2840, -700),
        11 * HOUR + 7 * MIN,
        12 * HOUR + 18 * MIN,
        false,
    ));
    let kitchen = |u: i32, v: i32| {
        let a = |v: i32| (v as f64 * 0.997412).round() as i32;
        let b = |v: i32| (v as f64 * 0.0719).round() as i32;
        inn(-15250 - a(u) - b(v), 1307 - b(u) + a(v))
    };
    for (start, end) in [(8, 14), (16, 21)] {
        out.push(visit(
            KITCHEN,
            vec![
                kitchen(-350, -1420),
                kitchen(-350, 0),
                kitchen(-350, 1612),
                kitchen(-2680, 1612),
                kitchen(-2680, 3830),
            ],
            kitchen(-2680, 4850),
            start * HOUR,
            end * HOUR,
            false,
        ));
    }
}
