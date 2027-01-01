//! King's Arms Hotel, 40 Holywell Street. The entrance is on Parks Road.
//! The arrangement of the bar and the weekday rota and company are staged.
use super::*;

pub(super) const HOUSE: &str = "King’s Arms Hotel";
pub(super) const OPEN: u64 = 8 * HOUR;
const AISLE: i32 = 5465;

// Millimetres from the midpoint of the Holywell frontage, along the
// 9.451, −2.236 survey line. Depth increases towards the inn yard.
fn inn(x: i32, d: i32) -> Point {
    let turn = |a, b| ((973136_i64 * a as i64 - 230233_i64 * b as i64) / 1_000_000) as i32;
    (566436 + turn(x, d), -20116 + turn(-d, x))
}

fn entrance() -> [Point; 3] {
    [inn(-6856, AISLE), inn(-4856, AISLE), inn(-2700, AISLE)]
}

pub(super) fn bar() -> Bar {
    let [flags, sill, lobby] = entrance();
    Bar {
        approach: [flags, sill, lobby, inn(550, AISLE), inn(550, 7780)],
        serve: inn(550, 8930),
        // Spindle 145 mm to the keeper's right, 490 mm in front.
        at_pump: inn(1550, 8930),
        facing: inn(1550, 7930),
        engine: Engine::KingsArms,
        interval: 17,
    }
}

pub(super) fn appointments(out: &mut Vec<Booking>) {
    let bar = bar();
    // Turn left before the counter to reach the open end. The relief
    // takes over between rounds, after the previous customer has left.
    for (start, end) in [
        (OPEN, 11 * HOUR + 45 * MIN),
        (11 * HOUR + 49 * MIN, 15 * HOUR + 44 * MIN),
        (15 * HOUR + 48 * MIN, 18 * HOUR + 51 * MIN),
        (18 * HOUR + 55 * MIN, 23 * HOUR),
    ] {
        let mut route = entrance().to_vec();
        route.extend([inn(-2700, 8930), bar.serve]);
        out.push(Booking {
            name: HOUSE,
            route,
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

    // Enter the Holywell room through the central opening. Reach each
    // chair from the aisle behind the tables, clear of the window bench.
    let mut front = entrance().to_vec();
    front.extend([inn(0, AISLE), inn(0, 3350)]);
    for (x, visits) in [
        (
            -3000,
            [
                (826, 918),
                (1115, 1228),
                (1310, 1428),
                (1732, 1930),
                (2015, 2218),
            ],
        ),
        (
            0,
            [
                (938, 1035),
                (1207, 1330),
                (1519, 1641),
                (1808, 2004),
                (2102, 2238),
            ],
        ),
        (
            3000,
            [
                (1020, 1112),
                (1247, 1410),
                (1557, 1717),
                (1906, 2047),
                (2138, 2242),
            ],
        ),
    ] {
        table(
            out,
            HOUSE,
            &front,
            [
                (&[inn(x - 720, 3350), inn(x - 720, 1940)], 456),
                (&[inn(x + 720, 3350), inn(x + 720, 1940)], 456),
            ],
            &visits,
        );
    }
}
