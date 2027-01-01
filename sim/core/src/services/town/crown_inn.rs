//! Crown Inn, Cornmarket, 1911. The shifts, rounds and company are staged.
use super::*;

pub(super) const HOUSE: &str = "Crown Inn";
pub(super) const OPEN: u64 = 8 * HOUR;
const BAR_DOOR: i32 = -2350;
const PARLOUR_DOOR: i32 = 3640;
const SNUG: i32 = -1750;
const AISLE: i32 = -2580;

// Millimetres from the centre of the converted stable front. Positive
// x runs west along the yard, positive z out towards the stores.
fn inn(x: i32, z: i32) -> Point {
    let (x, z) = (i64::from(x), i64::from(z));
    let mm = |n: i64| ((n + 500_000) / 1_000_000) as i32;
    (
        mm(283_997_319_000 - 970146 * x - 242522 * z),
        mm(294_044_020_000 + 242522 * x - 970146 * z),
    )
}

pub(super) fn bar() -> Bar {
    // West footway, through the sign between Nos. 58 and 59, then
    // follow the bend past the projecting windows to the first door.
    Bar {
        approach: [
            (311020, 281886),
            (293815, 287973),
            inn(BAR_DOOR, 2800),
            inn(BAR_DOOR, SNUG),
            inn(-5650, -2420),
        ],
        serve: inn(-5650, -3570),
        at_pump: inn(-7130, -3570),
        facing: inn(-7130, -2570),
        engine: Engine::Crown,
        interval: 18,
    }
}

pub(super) fn appointments(out: &mut Vec<Booking>) {
    let bar = bar();
    let approach = bar.approach;
    let [walk, passage, turn, lobby, order] = approach;
    // Leave the public side at the open end. Change keepers after
    // the last drink of the 11:45, 15:21 and 18:39 rounds.
    for (start, end) in [
        (OPEN, 11 * HOUR + 55 * MIN),
        (11 * HOUR + 59 * MIN, 15 * HOUR + 31 * MIN),
        (15 * HOUR + 35 * MIN, 18 * HOUR + 49 * MIN),
        (18 * HOUR + 53 * MIN, 23 * HOUR),
    ] {
        out.push(Booking {
            name: HOUSE,
            route: vec![
                walk,
                passage,
                turn,
                lobby,
                inn(-3600, SNUG),
                inn(-3600, -3980),
                inn(-5650, -3980),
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

    // The second door serves the tables on the far side of the glazed
    // screen. Both chair pairs face one another across their tables.
    let middle = [walk, passage, turn, inn(BAR_DOOR, AISLE)];
    let parlour = [
        walk,
        passage,
        turn,
        inn(PARLOUR_DOOR, 2700),
        inn(PARLOUR_DOOR, AISLE),
    ];
    let chair = |x, z| [inn(x, AISLE), inn(x, z)];
    table(
        out,
        HOUSE,
        &middle,
        [(&chair(140, -4100), 455), (&chair(1740, -4100), 455)],
        &[(1156, 1254), (1424, 1531), (1839, 1956), (2110, 2225)],
    );
    table(
        out,
        HOUSE,
        &parlour,
        [(&chair(3280, -4040), 455), (&chair(4760, -4040), 455)],
        &[(927, 1034), (1223, 1409), (1721, 1937), (2020, 2216)],
    );

    // Each settle has a little table between the two routes. Turn
    // both sightlines into the room by the same offset to keep the
    // pair on a shared conversation clock.
    for (entry, aisle, centre, z, forward, visits) in [
        (
            &approach[..4],
            SNUG,
            -6880,
            610,
            -3600,
            [
                (844, 942),
                (1141, 1309),
                (1537, 1658),
                (1854, 2040),
                (2119, 2242),
            ],
        ),
        (
            &parlour[..],
            AISLE,
            6280,
            -690,
            -3600,
            [
                (1012, 1126),
                (1247, 1346),
                (1652, 1754),
                (1904, 2013),
                (2056, 2219),
            ],
        ),
        (
            &parlour[..],
            AISLE,
            9080,
            -5030,
            3600,
            [
                (1114, 1150),
                (1326, 1430),
                (1612, 1734),
                (1816, 1944),
                (2018, 2235),
            ],
        ),
    ] {
        let seat = |x| [inn(x, aisle), inn(x, z)];
        let first = out.len();
        table(
            out,
            HOUSE,
            entry,
            [(&seat(centre - 650), 455), (&seat(centre + 650), 455)],
            &visits,
        );
        let (a, b) = inn(0, 0);
        let (e, s) = inn(0, forward);
        for guest in &mut out[first..] {
            guest.facing.0 += e - a;
            guest.facing.1 += s - b;
        }
    }
}
