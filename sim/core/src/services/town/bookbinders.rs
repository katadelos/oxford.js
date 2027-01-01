//! Bookbinders Arms, Jericho, 1911. The counter, seats, weekday
//! shifts and company follow the reconstructed public room.
use super::*;

pub(super) const HOUSE: &str = "Bookbinders Arms";
pub(super) const OPEN: u64 = 8 * HOUR;
const LOBBY: i32 = 1800;
const AISLE: i32 = -2850;
const SEAT: i32 = 456;

// Millimetres from the midpoint of the Victor Street wall. Positive
// x runs towards Canal Street and positive z faces out onto Victor.
fn room(x: i32, z: i32) -> Point {
    let turn = |a: i32, b: i32| {
        (500_000 - 787384 * i64::from(a) - 616463 * i64::from(b)).div_euclid(1_000_000) as i32
    };
    (-496767 + turn(x, z), -381796 + turn(z, -x))
}

pub(super) fn bar() -> Bar {
    // Come off the narrow flags on Canal Street. Pass the open leaf
    // before turning through the break in the screen.
    Bar {
        approach: [
            room(5210, -1180),
            room(4915, -1180),
            room(LOBBY, -1180),
            room(-700, AISLE),
            room(-700, -5385),
        ],
        serve: room(-700, -6535),
        at_pump: room(540, -6535),
        facing: room(540, -5535),
        engine: Engine::Bookbinders,
        interval: 22,
    }
}

pub(super) fn appointments(out: &mut Vec<Booking>) {
    let bar = bar();
    let approach = bar.approach;
    let entry = &approach[..3];
    let passage = [room(LOBBY, AISLE), room(2790, AISLE)];
    // The keeper goes round the Canal end and passes behind the
    // drip tray. Relief follows the 11:33, 15:35 and 18:31 rounds.
    for (start, end) in [
        (OPEN, 11 * HOUR + 42 * MIN),
        (11 * HOUR + 46 * MIN, 15 * HOUR + 45 * MIN),
        (15 * HOUR + 49 * MIN, 18 * HOUR + 41 * MIN),
        (18 * HOUR + 45 * MIN, 23 * HOUR),
    ] {
        let mut route = entry.to_vec();
        route.extend(passage);
        route.extend([room(2790, -6890), room(-700, -6890), bar.serve]);
        out.push(Booking {
            name: HOUSE,
            route,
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

    // Approach each place beside the end of its table. On the two
    // settles, move both sightlines two metres into the room so the
    // neighbours sit partly turned towards one another.
    let first = out.len();
    let front = |x| [room(LOBBY, -1840), room(x, -1840), room(x, -600)];
    table(
        out,
        HOUSE,
        entry,
        [(&front(-490), SEAT), (&front(630), SEAT)],
        &[
            (822, 916),
            (1148, 1249),
            (1439, 1524),
            (1740, 1934),
            (2012, 2139),
        ],
    );
    for b in &mut out[first..] {
        b.facing = room(if b.side == 0 { 630 } else { -490 }, -2600);
    }
    let mut canal = entry.to_vec();
    canal.extend(passage);
    let first = out.len();
    let window = |z| [room(2790, z), room(4315, z)];
    table(
        out,
        HOUSE,
        &canal,
        [(&window(-4590), SEAT), (&window(-5710), SEAT)],
        &[
            (1022, 1126),
            (1232, 1341),
            (1611, 1719),
            (1839, 2018),
            (2101, 2241),
        ],
    );
    for b in &mut out[first..] {
        b.facing = room(2315, if b.side == 0 { -5710 } else { -4590 });
    }

    // Keep to the passage between the game table and the counter,
    // taking the far chair first and leaving it last.
    let mut games = approach[..4].to_vec();
    games.push(room(-2680, AISLE));
    let chair = |z| [room(-2680, z), room(-3552, z)];
    table(
        out,
        HOUSE,
        &games,
        [(&chair(-6770), SEAT), (&chair(-5290), SEAT)],
        &[
            (1118, 1257),
            (1354, 1459),
            (1721, 1826),
            (1907, 2054),
            (2121, 2249),
        ],
    );
}
