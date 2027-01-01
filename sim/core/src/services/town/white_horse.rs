//! White Horse, 52 Broad Street, 1910. Fitted positions follow the
//! reconstructed public room. The rota and visits are staged.
use super::*;

pub(super) const HOUSE: &str = "White Horse";
pub(super) const OPEN: u64 = 8 * HOUR;

// Millimetres from the centre of the Broad Street front. Positive x
// goes towards Blackwell's, positive depth into the house.
fn house(x: i32, depth: i32) -> Point {
    let turn = |a, b| ((979579_i64 * a as i64 - 201059_i64 * b as i64) / 1_000_000) as i32;
    (467255 + turn(x, depth), 31390 + turn(-depth, x))
}

fn entrance() -> [Point; 3] {
    [house(-1250, -1300), house(-1250, 0), house(-1250, 1420)]
}

pub(super) fn bar() -> Bar {
    let [flags, sill, lobby] = entrance();
    Bar {
        approach: [flags, sill, lobby, house(-680, 1420), house(-90, 2720)],
        serve: house(1060, 2720),
        at_pump: house(1060, 3720),
        facing: house(60, 3720),
        engine: Engine::WhiteHorse,
        interval: 19,
    }
}

pub(super) fn appointments(out: &mut Vec<Booking>) {
    let bar = bar();
    let door = entrance();
    // Pass the window settle and turn behind the street end of the
    // counter. Change keepers in the gaps between nineteen-minute rounds.
    for (start, end) in [
        (OPEN, 11 * HOUR + 30 * MIN),
        (11 * HOUR + 34 * MIN, 15 * HOUR),
        (15 * HOUR + 4 * MIN, 18 * HOUR + 28 * MIN),
        (18 * HOUR + 32 * MIN, 23 * HOUR),
    ] {
        let mut route = door.to_vec();
        route.extend([house(1060, 1420), bar.serve]);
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

    let first = out.len();
    table(
        out,
        HOUSE,
        &door,
        [
            (&[house(-20, 1420), house(-20, 710)], 456),
            (&[house(840, 1420), house(840, 710)], 456),
        ],
        &[
            (821, 921),
            (1013, 1114),
            (1207, 1309),
            (1536, 1638),
            (1731, 1814),
            (1846, 2006),
            (2041, 2221),
        ],
    );
    // Sit side by side under the window. Move both sight lines a metre
    // into the room together to preserve the shared conversation clock.
    for visit in &mut out[first..] {
        visit.facing.0 -= 201;
        visit.facing.1 -= 980;
    }

    // Keep to the 520 mm gap between each settle and the table until
    // directly beside the seat. Fill the far places first and empty last.
    let mut aisle = door.to_vec();
    aisle.extend([house(-680, 1420), house(-680, 6060)]);
    for (depth, windows) in [
        (
            7960,
            [
                (936, 1056),
                (1149, 1347),
                (1439, 1600),
                (1711, 1947),
                (2021, 2239),
            ],
        ),
        (
            7120,
            [
                (953, 1037),
                (1226, 1328),
                (1519, 1543),
                (1807, 1930),
                (2059, 2201),
            ],
        ),
    ] {
        table(
            out,
            HOUSE,
            &aisle,
            [
                (&[house(-680, depth), house(-1140, depth)], 456),
                (
                    &[house(680, 6060), house(680, depth), house(1140, depth)],
                    456,
                ),
            ],
            &windows,
        );
    }
}
