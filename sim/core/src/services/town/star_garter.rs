//! Star and Garter, 20 Cornmarket, 1911. The public bar and parlour
//! follow the reconstructed fittings. Shifts, orders and visits are staged.
use super::*;

pub(super) const HOUSE: &str = "Star and Garter";
pub(super) const OPEN: u64 = 8 * HOUR;
const BAR_DOOR: i32 = -1540;
const PASSAGE: i32 = 1560;
const FLAGS: i32 = -1920;
const SERVER: i32 = -1380;

// Millimetres from the midpoint of No. 20. x runs from Buol's towards
// Market Street and d into the house, as in survey/starGarter.js.
fn inn(x: i32, d: i32) -> Point {
    let turn = |a: i32, b: i32| {
        (350956 * i64::from(a) + 936392 * i64::from(b) + 500000).div_euclid(1_000_000) as i32
    };
    (295946 + turn(x, d), 196307 + turn(-d, x))
}

pub(super) fn bar() -> Bar {
    Bar {
        approach: [
            inn(BAR_DOOR, FLAGS),
            inn(BAR_DOOR, 0),
            inn(BAR_DOOR, 1650),
            inn(SERVER + 1150, 2800),
            inn(SERVER + 1150, 4300),
        ],
        serve: inn(SERVER, 4300),
        at_pump: inn(SERVER, 5460),
        facing: inn(SERVER + 1000, 5460),
        engine: Engine::StarGarter,
        interval: 19,
    }
}

pub(super) fn appointments(out: &mut Vec<Booking>) {
    let bar = bar();
    // Keep straight on behind the near end of the counter. Handovers
    // follow the 11:39, 15:46 and 18:37 rounds, once the customer has left.
    for (start, end) in [
        (OPEN, 11 * HOUR + 49 * MIN),
        (11 * HOUR + 53 * MIN, 15 * HOUR + 55 * MIN),
        (15 * HOUR + 59 * MIN, 18 * HOUR + 47 * MIN),
        (18 * HOUR + 51 * MIN, 23 * HOUR),
    ] {
        out.push(Booking {
            name: HOUSE,
            route: vec![
                bar.approach[0],
                bar.approach[1],
                inn(BAR_DOOR, 2160),
                inn(SERVER, 2580),
                bar.serve,
            ],
            seat: 0,
            facing: bar.approach[4],
            start,
            end,
            order: None,
            side: 0,
            keeper: true,
        });
    }
    counter(out, bar, HOUSE);

    // The second street door leads past the bar screen to the parlour.
    // Slide onto the settles at opposite ends, clear of the table tops.
    let passage = [
        inn(PASSAGE, FLAGS),
        inn(PASSAGE, 0),
        inn(PASSAGE, 8080),
        inn(900, 8080),
        inn(0, 8320),
        inn(0, 8940),
    ];
    for (side, centre, near, far, times) in [
        (
            -1,
            10720,
            9550,
            11950,
            [
                (844, 932),
                (1131, 1252),
                (1434, 1518),
                (1724, 1816),
                (1850, 2017),
                (2108, 2227),
            ],
        ),
        (
            1,
            13310,
            11620,
            14550,
            [
                (1012, 1111),
                (1217, 1321),
                (1509, 1631),
                (1819, 1948),
                (2023, 2117),
                (2135, 2242),
            ],
        ),
    ] {
        let place = |d, seat| [inn(0, d), inn(side * 1955, d), inn(side * 1955, seat)];
        let first = out.len();
        table(
            out,
            HOUSE,
            &passage,
            [
                (&place(near, centre - 450), 465),
                (&place(far, centre + 450), 465),
            ],
            &times,
        );
        // Move both sightlines into the room by the same amount, so
        // the two neighbours still share a single conversation clock.
        let (x, z) = inn(-side * 2500, 0);
        let (a, b) = inn(0, 0);
        for guest in &mut out[first..] {
            guest.facing.0 += x - a;
            guest.facing.1 += z - b;
        }
    }
}
