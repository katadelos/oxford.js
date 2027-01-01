//! Coach and Horses, 35 Broad Street, 1905. The rota and visits are
//! staged around the reconstructed counter and two window settles.
use super::*;

pub(super) const HOUSE: &str = "Coach and Horses";
pub(super) const OPEN: u64 = 8 * HOUR;

// Millimetres from the middle of broadShopFronts[11..=12]. Positive x
// goes towards Parks Road, d runs in through the Broad Street door.
fn inn(x: i32, d: i32) -> Point {
    let turn = |a, b| ((845080_i64 * a as i64 - 534640_i64 * b as i64) / 1_000_000) as i32;
    (548490 + turn(x, d), -4821 + turn(-d, x))
}

fn entrance() -> [Point; 3] {
    [inn(0, -1230), inn(0, 0), inn(0, 2080)]
}

pub(super) fn bar() -> Bar {
    let [flags, sill, aisle] = entrance();
    Bar {
        approach: [flags, sill, aisle, inn(-220, 3340), inn(-220, 4265)],
        serve: inn(-220, 5415),
        at_pump: inn(-1215, 5415),
        facing: inn(-1215, 4415),
        engine: Engine::Coach,
        interval: 22,
    }
}

pub(super) fn appointments(out: &mut Vec<Booking>) {
    let bar = bar();
    let door = entrance();
    // Pass between the free end of the counter and the stair enclosure.
    // Change keepers in the pauses between rounds.
    for (start, end) in [
        (OPEN, 11 * HOUR + 45 * MIN),
        (11 * HOUR + 49 * MIN, 15 * HOUR + 47 * MIN),
        (15 * HOUR + 51 * MIN, 18 * HOUR + 44 * MIN),
        (18 * HOUR + 48 * MIN, 23 * HOUR),
    ] {
        let mut route = door.to_vec();
        route.extend([inn(900, 3340), inn(900, 5700), inn(-220, 5700), bar.serve]);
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

    // Clear the open leaf before doubling back to the window end.
    // Each pair approaches the settle on either side of its own table.
    for (side, times) in [
        (
            -1,
            [
                (832, 916),
                (1114, 1212),
                (1246, 1341),
                (1632, 1715),
                (1817, 2008),
                (2125, 2241),
            ],
        ),
        (
            1,
            [
                (949, 1040),
                (1150, 1308),
                (1420, 1518),
                (1720, 1814),
                (1858, 1949),
                (2032, 2155),
            ],
        ),
    ] {
        let first = out.len();
        let seat = |d| {
            [
                inn(side * 860, 2080),
                inn(side * 860, d),
                inn(side * 2040, d),
            ]
        };
        table(
            out,
            HOUSE,
            &door,
            [(&seat(666), 456), (&seat(1676), 456)],
            &times,
        );
        // Turn both neighbours towards the table centre at x = ±1430.
        // Equal offsets keep the conversation clock in step.
        for guest in &mut out[first..] {
            guest.facing.0 -= side * 1031;
            guest.facing.1 += side * 652;
        }
    }
}
