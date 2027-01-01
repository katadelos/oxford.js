//! The Bear Inn. The shifts, trade and conversations are staged.
use super::*;

pub(super) const HOUSE: &str = "Bear Inn";
pub(super) const OPEN: u64 = 8 * HOUR;
const AISLE: i32 = -1810;
const REAR: i32 = -6280;

// Millimetres from the middle of the Alfred Street front. The positive
// z axis points out to the street, along the keeper's line of sight.
fn inn(x: i32, z: i32) -> Point {
    let east = |a, b| ((-375270_i64 * a as i64 + 926916_i64 * b as i64) / 1_000_000) as i32;
    (476440 + east(x, z), 360245 + east(z, -x))
}

pub(super) fn bar() -> Bar {
    // Turn from the Alfred Street walk onto the flags, then through
    // the open leaves and left through the gap in the screen.
    Bar {
        approach: [
            inn(1180, 1100),
            inn(1180, 0),
            inn(1180, AISLE),
            inn(-580, AISLE),
            inn(-580, -2425),
        ],
        serve: inn(-580, -3575),
        // The second spindle is 145 mm to the right and 490 mm ahead.
        at_pump: inn(830, -3575),
        facing: inn(830, -2575),
        engine: Engine::Bear,
        interval: 21,
    }
}

pub(super) fn appointments(out: &mut Vec<Booking>) {
    let bar = bar();
    let [apron, sill, lobby, _, order] = bar.approach;
    let entry = [apron, sill, lobby];
    // Each change falls between rounds. Go round the open right end
    // and pass the drip tray before stepping up to the counter.
    for (start, end) in [
        (OPEN, 11 * HOUR + 49 * MIN),
        (11 * HOUR + 53 * MIN, 15 * HOUR + 37 * MIN),
        (15 * HOUR + 41 * MIN, 18 * HOUR + 47 * MIN),
        (18 * HOUR + 51 * MIN, 23 * HOUR),
    ] {
        let mut route = entry.to_vec();
        route.extend([
            inn(3050, AISLE),
            inn(3050, -3930),
            inn(-580, -3930),
            bar.serve,
        ]);
        out.push(Booking {
            name: HOUSE,
            route,
            seat: 0,
            facing: order,
            start,
            end,
            order: None,
            side: 0,
            keeper: true,
        });
    }
    counter(out, bar, HOUSE);

    // Turn past the little window table just short of the fire.
    let front = out.len();
    table(
        out,
        HOUSE,
        &entry,
        [
            (&[inn(-2810, AISLE), inn(-2900, -670)], 456),
            (&[inn(-1820, AISLE), inn(-1820, -670)], 456),
        ],
        &[
            (842, 922),
            (1134, 1309),
            (1457, 1609),
            (1712, 1832),
            (1854, 2038),
            (2117, 2247),
        ],
    );
    // On each settle the pair turn in towards the room. Extend the
    // sightlines past their meeting point to keep a shared talk clock.
    for b in &mut out[front..] {
        b.facing = inn(if b.side == 0 { -1820 } else { -2900 }, -2830);
    }

    // The passage beside the counter opens onto the far side of
    // the hearth. Approach the two chairs from the same side.
    let rear = [apron, sill, lobby, inn(-2200, AISLE), inn(-2200, REAR)];
    table(
        out,
        HOUSE,
        &rear,
        [
            (&[inn(-730, REAR), inn(-730, -7120)], 456),
            (&[inn(730, REAR), inn(730, -7120)], 456),
        ],
        &[
            (1114, 1226),
            (1254, 1407),
            (1628, 1735),
            (1823, 1954),
            (2028, 2223),
        ],
    );
    let back = out.len();
    table(
        out,
        HOUSE,
        &rear,
        [
            (&[inn(1480, REAR), inn(1480, -8910)], 456),
            (
                &[
                    inn(2170, REAR),
                    inn(2170, -7410),
                    inn(2480, -7830),
                    inn(2480, -8910),
                ],
                456,
            ),
        ],
        &[(1029, 1118), (1210, 1328), (1750, 1937), (2002, 2208)],
    );
    for b in &mut out[back..] {
        b.facing = inn(if b.side == 0 { 2480 } else { 1480 }, -6710);
    }
}
