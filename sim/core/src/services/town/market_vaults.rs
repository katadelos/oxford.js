//! Market Vaults Hotel, 134 High Street, 1901. The bar plan, shifts
//! and visits are staged.
use super::*;

pub(super) const HOUSE: &str = "Market Vaults Hotel";
pub(super) const OPEN: u64 = 8 * HOUR;
const DOOR: i32 = 1490;
const CROSSING: i32 = -3270;

// Millimetres from the centre of the High Street frontage. Positive
// x runs towards Carfax and positive z out onto the south footway.
fn room(x: i32, z: i32) -> Point {
    let turn = |a, b| ((-956674_i64 * a as i64 - 291162_i64 * b as i64) / 1_000_000) as i32;
    (389469 + turn(x, z), 317770 + turn(z, -x))
}

pub(super) fn bar() -> Bar {
    Bar {
        approach: [
            room(DOOR, 1100),
            room(DOOR, 0),
            room(DOOR, CROSSING),
            room(35, CROSSING),
            room(35, -6400),
        ],
        serve: room(1185, -6400),
        // The keeper steps towards the street to draw from the second
        // spindle, then carries the measure back along the counter.
        at_pump: room(1185, -5040),
        facing: room(185, -5040),
        engine: Engine::MarketVaults,
        interval: 19,
    }
}

pub(super) fn appointments(out: &mut Vec<Booking>) {
    let bar = bar();
    let [walk, sill, turn, _, order] = bar.approach;
    // Take the short end of the counter on the Carfax side. Change
    // shifts after the 11:39, 15:46 and 18:37 customers have left.
    for (start, end) in [
        (OPEN, 11 * HOUR + 49 * MIN),
        (11 * HOUR + 53 * MIN, 15 * HOUR + 55 * MIN),
        (15 * HOUR + 59 * MIN, 18 * HOUR + 47 * MIN),
        (18 * HOUR + 51 * MIN, 23 * HOUR),
    ] {
        out.push(Booking {
            name: HOUSE,
            route: vec![
                walk,
                sill,
                turn,
                room(1550, CROSSING),
                room(1550, -6400),
                bar.serve,
            ],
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

    // Clear the open leaf before turning back towards the window chair.
    table(
        out,
        HOUSE,
        &[walk, sill, room(DOOR, -1950), room(0, -1950)],
        [
            (&[room(0, -1230), room(-1190, -1230)], 456),
            (&[room(0, -2650), room(-1190, -2650)], 456),
        ],
        &[
            (825, 921),
            (1112, 1246),
            (1354, 1502),
            (1712, 1814),
            (1852, 2008),
            (2118, 2236),
        ],
    );

    // Pass behind the customer at the bar, then turn into the rear
    // room and approach each chair from the open side of the table.
    table(
        out,
        HOUSE,
        &[
            walk,
            sill,
            turn,
            room(-800, CROSSING),
            room(-800, -8350),
            room(140, -8350),
        ],
        [
            (&[room(140, -9010), room(1300, -9010)], 456),
            (&[room(140, -10430), room(1300, -10430)], 456),
        ],
        &[
            (1033, 1143),
            (1227, 1406),
            (1541, 1655),
            (1828, 1945),
            (2022, 2204),
        ],
    );
}
