//! The Plough, 38 Cornmarket, before the 1925 rebuilding. The Cornmarket
//! door follows Vernon's view from Ship Street. The layout, rota and
//! visits are staged.
use super::*;

pub(super) const HOUSE: &str = "Plough";
pub(super) const OPEN: u64 = 8 * HOUR;
const DOOR: i32 = -1877;
const CROSSING: i32 = 2150;
const AISLE: i32 = 330;

// Millimetres from the middle of the frontage. x runs towards St Michael's
// Street, d into the house. See src/survey/plough.js.
fn room(x: i32, d: i32) -> Point {
    let turn = |a, b| ((-310000_i64 * a as i64 - 950737_i64 * b as i64) / 1_000_000) as i32;
    (264311 + turn(x, d), 152842 + turn(-d, x))
}

pub(super) fn bar() -> Bar {
    Bar {
        approach: [
            room(DOOR, -1660), // middle of the west footway
            room(DOOR, CROSSING),
            room(AISLE, CROSSING),
            room(AISLE, 4650),
            room(-310, 4650),
        ],
        serve: room(-1460, 4650),
        at_pump: room(-1460, 5645),
        facing: room(-460, 5645),
        engine: Engine::Plough,
        interval: 20,
    }
}

pub(super) fn appointments(out: &mut Vec<Booking>) {
    let bar = bar();
    let approach = bar.approach;
    // The keeper turns behind the open end of the counter. Change over
    // in the gaps after the 11:35, 15:35 and 18:35 rounds.
    for (start, end) in [
        (OPEN, 11 * HOUR + 48 * MIN),
        (11 * HOUR + 53 * MIN, 15 * HOUR + 47 * MIN),
        (15 * HOUR + 52 * MIN, 18 * HOUR + 46 * MIN),
        (18 * HOUR + 51 * MIN, 23 * HOUR),
    ] {
        out.push(Booking {
            name: HOUSE,
            route: vec![
                approach[0],
                room(DOOR, 1800),
                room(-1660, 1800),
                room(-1660, 4650),
                bar.serve,
            ],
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

    // Take the bench at each end of its table. Both neighbours turn
    // inwards towards the room, leaving a clear space for knees.
    let first = out.len();
    table(
        out,
        HOUSE,
        &approach[..2],
        [
            (&[room(190, CROSSING), room(190, 590)], 456),
            (&[room(1230, CROSSING), room(1230, 590)], 456),
        ],
        &[
            (851, 943),
            (1141, 1250),
            (1442, 1538),
            (1826, 1940),
            (2046, 2202),
        ],
    );
    for b in &mut out[first..] {
        b.facing = room(710, 1760);
    }

    let aisle = &approach[..3];
    for (centre, windows) in [
        (
            4480,
            [(1011, 1124), (1239, 1356), (1707, 1814), (1955, 2146)],
        ),
        (
            7920,
            [(1130, 1233), (1452, 1558), (1841, 2032), (2115, 2245)],
        ),
    ] {
        let path = |d| [room(AISLE, d), room(1870, d)];
        let first = out.len();
        table(
            out,
            HOUSE,
            aisle,
            [(&path(centre - 550), 456), (&path(centre + 550), 456)],
            &windows,
        );
        for b in &mut out[first..] {
            b.facing = room(680, centre);
        }
    }

    // Pass behind the customer waiting for a drink. The two stools
    // face the counter on either side of the exchange.
    let first = out.len();
    let stools = [3204, 6397];
    let stool = |d| [room(AISLE, d), room(-268, d)];
    table(
        out,
        HOUSE,
        aisle,
        [(&stool(stools[0]), 743), (&stool(stools[1]), 743)],
        &[
            (938, 1020),
            (1219, 1318),
            (1638, 1727),
            (1905, 1950),
            (2150, 2232),
        ],
    );
    for b in &mut out[first..] {
        b.facing = room(-1460, stools[b.side as usize]);
    }

    // Cross beyond the hearth, then approach the rear chairs on
    // opposite sides of the table.
    let rear = [aisle[0], aisle[1], aisle[2], room(AISLE, 9640)];
    table(
        out,
        HOUSE,
        &rear,
        [
            (&[room(-1440, 9640), room(-1440, 10950)], 456),
            (&[room(0, 9640), room(0, 10950)], 456),
        ],
        &[(1259, 1438), (1729, 1901), (1927, 2143)],
    );
}
