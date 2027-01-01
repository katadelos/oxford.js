//! Plumbers Arms, 15 Speedwell Street. The cut corner follows POX0109197.
//! The fittings, shifts and visits are reconstructed.
use super::*;

pub(super) const HOUSE: &str = "Plumbers Arms";
pub(super) const OPEN: u64 = 8 * HOUR;

// Millimetres from the centre of the Speedwell front, z negative inside.
// Measure along the terrace from the uncut corner in friars.js.
fn room(x: i32, z: i32) -> Point {
    let along = x + 2645;
    let turn = |a: i32, b: i32| {
        (993056 * i64::from(a) + 117642 * i64::from(b) + 500000).div_euclid(1_000_000) as i32
    };
    (261430 + turn(along, z), 714900 + turn(z, -along))
}

pub(super) fn bar() -> Bar {
    // From the north footway, cross the splay squarely (x + z = -2645).
    Bar {
        approach: [
            room(-3700, 1055),
            room(-2053, -592),
            room(-900, -1745),
            room(0, -3000),
            room(0, -4950),
        ],
        serve: room(0, -6100),
        at_pump: room(915, -6100),
        facing: room(915, -5100),
        engine: Engine::Plumbers,
        interval: 22,
    }
}

pub(super) fn appointments(out: &mut Vec<Booking>) {
    let bar = bar();
    let [flags, sill, lobby, _, order] = bar.approach;
    // The relief passes the closed Albert Street door on the way
    // round the open end. Change over between rounds.
    for (start, end) in [
        (OPEN, 11 * HOUR + 47 * MIN),
        (11 * HOUR + 51 * MIN, 15 * HOUR + 26 * MIN),
        (15 * HOUR + 30 * MIN, 18 * HOUR + 43 * MIN),
        (18 * HOUR + 47 * MIN, 23 * HOUR),
    ] {
        out.push(Booking {
            name: HOUSE,
            route: vec![
                flags,
                sill,
                lobby,
                room(-1820, -3000),
                room(-1820, -6100),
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

    // Come in beside the window table, one chair from each end.
    let chair = |z| [room(200, z), room(1420, z)];
    table(
        out,
        HOUSE,
        &[flags, sill, lobby, room(200, -1745)],
        [(&chair(-780), 450), (&chair(-2240), 450)],
        &[
            (829, 934),
            (1037, 1144),
            (1204, 1338),
            (1446, 1548),
            (1649, 1819),
            (1902, 2040),
            (2116, 2247),
        ],
    );
}
