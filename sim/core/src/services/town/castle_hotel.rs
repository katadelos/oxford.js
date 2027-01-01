//! Castle Hotel, Park End Street. The fittings, rota and visits are staged.
use super::*;

pub(super) const HOUSE: &str = "Castle Hotel";
pub(super) const OPEN: u64 = 8 * HOUR;
const LOBBY: i32 = -2660;
const AISLE: i32 = -5000;
const SEAT: i32 = 459;

// Millimetres from the middle of the hotel front in parkEndSouth.js.
// Positive x runs west towards the station, positive z out to the flags.
fn hotel(x: i32, z: i32) -> Point {
    let turn = |a, b| {
        (-998107_i64 * a as i64 - 61499_i64 * b as i64 + 500000).div_euclid(1_000_000) as i32
    };
    (-395635 + turn(x, z), 262500 + turn(z, -x))
}

pub(super) fn bar() -> Bar {
    Bar {
        approach: [
            hotel(0, 1900),
            hotel(0, 0),
            hotel(0, LOBBY),
            hotel(0, AISLE),
            hotel(0, -6120),
        ],
        serve: hotel(0, -7270),
        at_pump: hotel(-1460, -7270),
        facing: hotel(-1460, -6270),
        engine: Engine::CastleHotel,
        interval: 19,
    }
}

pub(super) fn appointments(out: &mut Vec<Booking>) {
    let bar = bar();
    let [flags, sill, lobby, aisle, order] = bar.approach;
    // Pass the open west end of the counter and turn in front of
    // the dresser. Change hands between the 19-minute rounds.
    for (start, end) in [
        (OPEN, 11 * HOUR + 50 * MIN),
        (11 * HOUR + 54 * MIN, 15 * HOUR + 38 * MIN),
        (15 * HOUR + 42 * MIN, 18 * HOUR + 48 * MIN),
        (18 * HOUR + 52 * MIN, 23 * HOUR),
    ] {
        out.push(Booking {
            name: HOUSE,
            route: vec![
                flags,
                sill,
                lobby,
                aisle,
                hotel(3550, AISLE),
                hotel(3550, -7970),
                hotel(0, -7970),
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

    // Turn off the lobby behind the two window tables and take the
    // outer chair first. Both pairs look along the frontage.
    let entry = [flags, sill, lobby];
    for (side, visits) in [
        (
            -1,
            [
                (822, 905),
                (1147, 1254),
                (1448, 1557),
                (1812, 1931),
                (2021, 2158),
            ],
        ),
        (
            1,
            [
                (1018, 1111),
                (1225, 1341),
                (1628, 1738),
                (1858, 2036),
                (2116, 2239),
            ],
        ),
    ] {
        let chair = |x| [hotel(side * x, LOBBY), hotel(side * x, -1480)];
        table(
            out,
            HOUSE,
            &entry,
            [(&chair(3645), SEAT), (&chair(2075), SEAT)],
            &visits,
        );
    }

    // The table beyond the end of the bar faces across the room.
    // Both chairs are accessible from the strip beside the counter.
    let rear = [flags, sill, lobby, aisle, hotel(3390, AISLE)];
    let chair = |z| [hotel(3390, z), hotel(4090, z)];
    table(
        out,
        HOUSE,
        &rear,
        [(&chair(-8035), SEAT), (&chair(-6465), SEAT)],
        &[(1103, 1210), (1338, 1453), (1734, 1957), (2045, 2227)],
    );
}
