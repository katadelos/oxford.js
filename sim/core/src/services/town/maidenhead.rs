//! Maidenhead Hotel, Turl Street, 1908. The room arrangement, shifts
//! and visits are inferred. See the reconstruction alongside turlShops.
use super::*;

pub(super) const HOUSE: &str = "Maidenhead Hotel";
pub(super) const OPEN: u64 = 8 * HOUR;
const DOOR: i32 = 1800;

// Millimetres from the middle of the four gables, as in survey/maidenhead.js.
// Positive x runs north along the Turl, positive z out towards the flags.
fn room(x: i32, z: i32) -> Point {
    let turn = |a: i32, b: i32| {
        (500000 - 282403 * i64::from(a) + 959296 * i64::from(b)).div_euclid(1000000) as i32
    };
    (448670 + turn(x, z), 213910 + turn(z, -x))
}

pub(super) fn bar() -> Bar {
    Bar {
        approach: [
            room(DOOR, 1000),
            room(DOOR, 250),
            room(DOOR, -750),
            room(DOOR, -2650),
            room(DOOR, -4200),
        ],
        serve: room(DOOR, -5350),
        // The second handle is 145 mm to the keeper's right, 490 mm ahead.
        at_pump: room(2800, -5350),
        facing: room(2800, -4350),
        engine: Engine::Maidenhead,
        interval: 19,
    }
}

pub(super) fn appointments(out: &mut Vec<Booking>) {
    let bar = bar();
    let approach = bar.approach;
    let entry = &approach[..4];
    // Pass the south end of the counter. Change shifts in the gaps
    // after the 11:39, 15:46 and 18:37 rounds.
    for (start, end) in [
        (OPEN, 11 * HOUR + 49 * MIN),
        (11 * HOUR + 53 * MIN, 15 * HOUR + 56 * MIN),
        (16 * HOUR, 18 * HOUR + 47 * MIN),
        (18 * HOUR + 51 * MIN, 23 * HOUR),
    ] {
        let mut route = entry.to_vec();
        route.extend([room(-340, -3500), room(-340, -5350), bar.serve]);
        out.push(Booking {
            name: HOUSE,
            route,
            seat: 0,
            facing: approach[4],
            start,
            end,
            order: None,
            side: 0,
            keeper: true,
        });
    }
    counter(out, bar, HOUSE);

    // The window chair takes the inside aisle past the round table.
    // Its companion turns straight from the lobby to the opposite seat.
    for (aisle, x, times) in [
        (
            -1180,
            -2200,
            [
                (838, 919),
                (1131, 1249),
                (1441, 1542),
                (1811, 2006),
                (2102, 2238),
            ],
        ),
        (
            4580,
            5620,
            [
                (953, 1056),
                (1210, 1329),
                (1634, 1735),
                (1906, 2026),
                (2140, 2241),
            ],
        ),
    ] {
        let turn = room(aisle, -2610);
        table(
            out,
            HOUSE,
            entry,
            [
                (&[turn, room(aisle, -1270), room(x, -1270)], 456),
                (&[turn, room(x, -2610)], 456),
            ],
            &times,
        );
    }
}
