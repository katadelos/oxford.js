//! Jolly Farmers, 20 Paradise Street, 1907. The two thresholds follow
//! Museum of Oxford City Stories 920.2. The fittings, rota and visits
//! are reconstructed for the public room.
use super::*;

pub(super) const HOUSE: &str = "Jolly Farmers";
pub(super) const OPEN: u64 = 8 * HOUR;
const TAP: i32 = -1520;
const PARLOUR: i32 = 910;
const SEAT: i32 = 455;

// Millimetres from the midpoint of the frontage in paradise.js.
// x runs west along the jetty, d south into the house.
fn house(x: i32, d: i32) -> Point {
    let turn = |a, b| ((-999736_i64 * a as i64 - 22982_i64 * b as i64) / 1_000_000) as i32;
    (-2270 + turn(x, d), 461030 + turn(-d, x))
}

fn through(x: i32, aisle: i32) -> [Point; 3] {
    // The flags follow the bend in Paradise Street past both doors.
    let flags = if x == TAP { -1310 } else { -1360 };
    [house(x, flags), house(x, 0), house(x, aisle)]
}

pub(super) fn bar() -> Bar {
    let [flags, sill, aisle] = through(TAP, 1700);
    Bar {
        approach: [flags, sill, aisle, house(-780, 1700), house(-780, 2680)],
        serve: house(-780, 3830),
        at_pump: house(300, 3830),
        facing: house(300, 2830),
        engine: Engine::Farmers,
        interval: 18,
    }
}

pub(super) fn appointments(out: &mut Vec<Booking>) {
    let counter_bar = bar();
    // Relief comes in by the parlour and rounds the west end of the
    // counter. Leave the narrow way free between successive keepers.
    for (start, end) in [
        (OPEN, 11 * HOUR + 36 * MIN),
        (11 * HOUR + 40 * MIN, 15 * HOUR + 12 * MIN),
        (15 * HOUR + 16 * MIN, 18 * HOUR + 49 * MIN),
        (18 * HOUR + 53 * MIN, 23 * HOUR),
    ] {
        let mut route = through(PARLOUR, 1700).to_vec();
        route.extend([
            house(2270, 1700),
            house(2270, 4060),
            house(-780, 4060),
            counter_bar.serve,
        ]);
        out.push(Booking {
            name: HOUSE,
            route,
            seat: 0,
            facing: counter_bar.approach[4],
            start,
            end,
            order: None,
            side: 0,
            keeper: true,
        });
    }
    counter(out, counter_bar, HOUSE);

    // Step round the little tables to the window settles. Both people
    // look obliquely across the table towards the room. Extending each
    // sightline to the opposite seat's x keeps their conversation in sync.
    for (side, door, visits) in [
        (
            -1,
            TAP,
            [
                (835, 924),
                (1157, 1310),
                (1629, 1740),
                (1847, 2003),
                (2056, 2224),
            ],
        ),
        (
            1,
            PARLOUR,
            [
                (1012, 1104),
                (1230, 1349),
                (1501, 1555),
                (1751, 1938),
                (2017, 2210),
            ],
        ),
    ] {
        let first = out.len();
        let settle = |x| [house(side * x, 1540), house(side * x, 555)];
        table(
            out,
            HOUSE,
            &through(door, 1540),
            [(&settle(3570), SEAT), (&settle(2470), SEAT)],
            &visits,
        );
        for guest in &mut out[first..] {
            guest.facing = house(side * if guest.side == 0 { 2470 } else { 3570 }, 2205);
        }
    }

    // Continue between the hearth and the bar, taking the stool by
    // the end wall first, before the nearer visitor arrives.
    let mut corner = through(TAP, 1860).to_vec();
    corner.extend([house(-2530, 1860), house(-2530, 3520)]);
    table(
        out,
        HOUSE,
        &corner,
        [
            (&[house(-3700, 3520), house(-3700, 4160)], SEAT),
            (&[house(-2520, 4160)], SEAT),
        ],
        &[
            (1102, 1140),
            (1307, 1417),
            (1724, 1815),
            (1906, 2042),
            (2117, 2230),
        ],
    );
}
