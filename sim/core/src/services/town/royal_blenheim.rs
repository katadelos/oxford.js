//! Royal Blenheim, Pembroke Street. The bar, shifts and visits are staged.
use super::*;

pub(super) const HOUSE: &str = "Royal Blenheim";
pub(super) const OPEN: u64 = 8 * HOUR;
const AISLE: i32 = -2200;

// Millimetres from the middle of the Pembroke Street front. The keeper
// faces +z towards the windows, with St Ebbe's Street to the west.
fn room(x: i32, z: i32) -> Point {
    let turn = |a, b| ((998628_i64 * a as i64 - 52363_i64 * b as i64) / 1_000_000) as i32;
    (228775 + turn(x, z), 459750 + turn(z, -x))
}

pub(super) fn bar() -> Bar {
    Bar {
        approach: [
            room(-8430, -600), // St Ebbe's footway
            // Cross the splayed sill at (-6384, -786) square to the doors.
            room(-7229, 514),
            room(-5469, -2195),
            room(-750, AISLE),
            room(-750, -5275),
        ],
        serve: room(-750, -6425),
        at_pump: room(700, -6425),
        facing: room(700, -5425),
        engine: Engine::Blenheim,
        interval: 18,
    }
}

pub(super) fn appointments(out: &mut Vec<Booking>) {
    let bar = bar();
    let [walk, corner, lobby, _, order] = bar.approach;
    let entry = [walk, corner, lobby];
    // Change after the 11:45, 15:39 and 18:39 rounds. Turn between
    // the west table and the counter to reach the serving side.
    for (start, end) in [
        (OPEN, 11 * HOUR + 55 * MIN),
        (11 * HOUR + 59 * MIN, 15 * HOUR + 49 * MIN),
        (15 * HOUR + 53 * MIN, 18 * HOUR + 49 * MIN),
        (18 * HOUR + 53 * MIN, 23 * HOUR),
    ] {
        let mut route = entry.to_vec();
        route.extend([
            room(-3340, AISLE),
            room(-3340, -6640),
            room(-750, -6640),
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

    // Each chair is approached from the side, turning off the aisle
    // towards the windows or back into the room beside the fire.
    for (x, z, windows) in [
        (
            -4980,
            -4250,
            [
                (942, 1041),
                (1142, 1309),
                (1434, 1522),
                (1811, 1950),
                (2037, 2201),
            ],
        ),
        (
            1210,
            -1370,
            [
                (817, 912),
                (1217, 1355),
                (1627, 1732),
                (1857, 2014),
                (2112, 2243),
            ],
        ),
        (
            3920,
            -4250,
            [
                (1032, 1139),
                (1250, 1402),
                (1542, 1651),
                (1745, 1934),
                (2003, 2227),
            ],
        ),
    ] {
        let chair = |u| [room(u, AISLE), room(u, z)];
        table(
            out,
            HOUSE,
            &entry,
            [(&chair(x - 780), 456), (&chair(x + 780), 456)],
            &windows,
        );
    }
}
