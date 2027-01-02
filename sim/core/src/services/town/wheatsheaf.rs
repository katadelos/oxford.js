//! Wheatsheaf Yard, 1913. The appointments, rota and rounds are staged.
//! Albion Lodge and the arrangement of the upper room follow the plate
//! and committee portraits used in the inn model (Picture Oxon
//! POX0137284, POX0071912 and POX0072138).
use super::*;

pub(super) const HOUSE: &str = "Wheatsheaf";
pub(super) const LODGE: &str = "Wheatsheaf, Albion Lodge";
pub(super) const OPEN: u64 = 7 * HOUR + 32 * MIN;
const INTERVAL: u64 = 12;
pub(super) const KITCHEN: &str = "Wheatsheaf, kitchen";
pub(super) const OFFICE: &str = "Wheatsheaf, office";
pub(super) const ATTIC: &str = "Wheatsheaf, lodgings";
const FRONT: i32 = -900;
const STAIR: i32 = 4040;
const SERVICE: i32 = -9510;
const AISLE: i32 = 1650;
const UPPER: i32 = 3600;
const LOFT: i32 = 7760;

// Millimetres from the centre of the front. x increases up the yard
// towards the High, d goes west through the front doors.
fn inn(x: i32, d: i32) -> Point {
    let turn = |a, b| ((215088_i64 * a as i64 + 976595_i64 * b as i64) / 1_000_000) as i32;
    (430900 - turn(x, d), 337450 - turn(-d, x))
}

fn through(x: i32) -> [Point; 3] {
    [
        inn(x, -1106),
        inn(x, 0),
        inn(
            x,
            match x {
                STAIR => 1017,
                SERVICE => 820,
                _ => AISLE,
            },
        ),
    ]
}

// An unobstructed sample in the aisle serves both the fitted seats
// and the keeper's side of the counter.
fn ground(city: &City) -> Option<i32> {
    let (x, z) = inn(FRONT, AISLE);
    let base = city.ground(x, z, 5000, false)?[2];
    city.deck(x, z, base, true).ok().flatten()
}

pub(super) fn height(city: &City, (x, z): Point, leg: usize, room: &str) -> Option<i32> {
    if leg == 0 {
        return Some(city.ground(x, z, 5000, false)?[2]);
    }
    let base = ground(city)?;
    if leg == 1 {
        // Lift from the yard flags onto the threshold.
        let pavement = city.ground(x, z, 5000, false)?[2];
        let (u, v) = inn(FRONT, 0);
        let d = (((u - x) as i64 * 976595 - (v - z) as i64 * 215088) / 1_000_000) as i32;
        return Some(base + (pavement - base) * (-d).clamp(0, 1000) / 1000);
    }
    if !matches!(room, LODGE | OFFICE | ATTIC) || leg < 4 {
        return Some(base);
    }
    // The first two runs share a half landing against the blind wall.
    // The shorter attic stair turns over the closet ceiling. Centre
    // each transition on the nosing, including the last at the landing.
    let (a, b) = inn(0, 0);
    let station = (((a - x) as i64 * 215088 + (b - z) as i64 * 976595) / 1_000_000) as i32;
    let depth = (((a - x) as i64 * 976595 - (b - z) as i64 * 215088) / 1_000_000) as i32;
    let climb = |d: i32, going: i32, steps: i32, height: i32| {
        (d + going / 2).clamp(0, steps * going) * height / (steps * going)
    };
    let landing = (LOFT - UPPER) / 4;
    Some(
        base + match leg {
            4 => climb(depth - 1550, 250, 10, UPPER / 2),
            5 => UPPER / 2,
            6 => UPPER / 2 + climb(3800 - depth, 250, 10, UPPER / 2),
            8 if room == ATTIC => UPPER + climb(depth - 1550, 260, 6, landing),
            9 if room == ATTIC => UPPER + landing + climb(6224 - station, 297, 18, 3 * landing),
            10.. if room == ATTIC => LOFT,
            _ => UPPER,
        },
    )
}

pub(super) fn bar() -> Bar {
    let [yard, sill, aisle] = through(FRONT);
    Bar {
        approach: [yard, sill, aisle, inn(-1960, AISLE), inn(-1960, 2400)],
        serve: inn(-1960, 3550),
        at_pump: inn(-965, 3669),
        facing: inn(-965, 2669),
        engine: Engine::Wheatsheaf,
        interval: INTERVAL,
    }
}

// A quieter house before the dinner trade and between dinner and tea.
pub(super) fn round(start: u64) -> bool {
    (11 * HOUR + 30 * MIN..14 * HOUR + 30 * MIN).contains(&start)
        || start >= 17 * HOUR
        || start / (INTERVAL * MIN) % 2 == 0
}

pub(super) fn appointments(out: &mut Vec<Booking>) {
    let counter_bar = bar();
    // Benbow, existing July 1956. Come through the kitchen and bar
    // parlour to the south end of the counter.
    for (start, end) in [
        (OPEN, 11 * HOUR + 43 * MIN),
        (11 * HOUR + 47 * MIN, 15 * HOUR + 43 * MIN),
        (15 * HOUR + 47 * MIN, 18 * HOUR + 43 * MIN),
        (18 * HOUR + 47 * MIN, 23 * HOUR),
    ] {
        let mut route = through(SERVICE).to_vec();
        route.extend([
            inn(-8430, 1450),
            inn(-8200, 1510),
            inn(-7570, 1590),
            inn(-6600, 1590),
            inn(-5920, 2200),
            inn(-5920, 3970),
            inn(-4100, 3970),
            inn(-1960, 3970),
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

    // Face the two settles across each lounge table. Reach them from
    // the aisle between the tables, keeping the cross screen clear.
    let mut lobby = through(STAIR).to_vec();
    lobby.extend([inn(4984, 1017), inn(6700, 952), inn(8600, 1800)]);
    for (x, windows) in [
        (
            7550,
            [
                (854, 939),
                (1202, 1334),
                (1653, 1817),
                (1844, 2022),
                (2120, 2241),
            ],
        ),
        (
            9650,
            [
                (1041, 1133),
                (1221, 1310),
                (1420, 1534),
                (1753, 1919),
                (1950, 2216),
            ],
        ),
    ] {
        table(
            out,
            HOUSE,
            &lobby,
            [
                (&[inn(8600, 3130), inn(x, 3130)], 457),
                (&[inn(8600, 4450), inn(x, 4450)], 457),
            ],
            &windows,
        );
    }
    for (x, u, d, windows) in [
        (
            -3560,
            -2785,
            2425,
            [(754, 828), (1125, 1233), (1540, 1613), (1825, 2019)],
        ),
        (
            232,
            1103,
            2425,
            [(1007, 1052), (1239, 1339), (1641, 1740), (2153, 2231)],
        ),
        (
            -3410,
            -2550,
            810,
            [(810, 858), (1203, 1318), (1657, 1823), (1912, 2058)],
        ),
        (
            310,
            1170,
            810,
            [(1019, 1117), (1224, 1352), (1715, 1803), (1932, 2049)],
        ),
    ] {
        let first = out.len();
        let seat = if d == 810 { 456 } else { 743 };
        table(
            out,
            HOUSE,
            &through(FRONT),
            [
                (&[inn(x, AISLE), inn(x, d)], seat),
                (&[inn(u, AISLE), inn(u, d)], seat),
            ],
            &windows,
        );
        for b in &mut out[first..] {
            b.facing = inn((x + u) / 2, d + 940);
        }
    }
    staff(out);
    lodge(out);
}

fn landing() -> Vec<Point> {
    let mut path = through(STAIR).to_vec();
    path.extend([
        inn(4364, 1017),
        inn(4364, 4340),
        inn(5604, 4340),
        inn(5604, 969),
    ]);
    path
}

fn staff(out: &mut Vec<Booking>) {
    let mut post = |name, route: Vec<Point>, facing, seat, start, end, side| {
        out.push(Booking {
            name,
            route,
            facing,
            seat,
            start,
            end,
            side,
            order: None,
            keeper: false,
        });
    };
    for (side, from, to) in [(0, 8, 11), (1, 11, 14), (0, 16, 19), (1, 19, 22)] {
        let mut kitchen = through(SERVICE).to_vec();
        kitchen.extend([
            inn(-8430, 1450),
            inn(-8200, 1510),
            inn(-8550, 1770),
            inn(-8940, 2050),
            inn(-9660, 2810),
            inn(-9660, 3500),
        ]);
        if side == 1 {
            kitchen.extend([inn(-11430, 3780), inn(-12050, 3780), inn(-13550, 3780)]);
        }
        post(
            KITCHEN,
            kitchen,
            inn(if side == 0 { -9660 } else { -13550 }, 4800),
            0,
            from * HOUR,
            to * HOUR,
            side,
        );
    }
    let mut desk = landing();
    desk.extend([
        inn(7404, 1015),
        inn(7840, 1115),
        inn(7976, 1820),
        inn(10020, 1710),
        inn(10020, 4395),
        inn(8834, 4395),
    ]);
    post(
        OFFICE,
        desk,
        inn(8910, 3414),
        467,
        10 * HOUR,
        12 * HOUR + 37 * MIN,
        0,
    );
    let mut loft = landing();
    loft.extend([
        inn(6814, 969),
        inn(6814, 3440),
        inn(630, 3440),
        inn(630, 2278),
        inn(7400, 2278),
        inn(8450, 2650),
        inn(9466, 2990),
        inn(9466, 3530),
    ]);
    post(
        ATTIC,
        loft,
        inn(9466, 1560),
        462,
        17 * HOUR + 17 * MIN,
        18 * HOUR + 39 * MIN,
        0,
    );
}

const CHAIRMAN: u32 = 14;
const LODGE_AISLE: i32 = 2840;

fn lodge(out: &mut Vec<Booking>) {
    let mut upstairs = landing();
    upstairs.extend([
        inn(3380, 969),
        inn(3380, 1320),
        inn(3210, 1861),
        inn(1660, 1822),
        inn(272, 1822),
        inn(107, 2320),
        inn(53, LODGE_AISLE),
    ]);
    let place = |x, d| inn(x - 3960, d);
    // Take the far places first. The narrow way behind the tables
    // empties from the stair end when the meeting breaks up.
    for side in 0..=CHAIRMAN {
        let mut route = upstairs.clone();
        let (facing, rank) = if side == CHAIRMAN {
            route.extend([
                place(-8180, LODGE_AISLE),
                place(-8180, 1050),
                place(-10100, 1050),
                place(-10100, 2640),
            ]);
            (place(0, 2640), 0)
        } else {
            let x = -3250 + 750 * (side / 2) as i32;
            let front = side % 2 == 0;
            if front {
                route.extend([
                    place(2075, LODGE_AISLE),
                    place(2075, 1160),
                    place(x, 1160),
                    place(x, 780),
                ]);
            } else {
                route.extend([place(x, LODGE_AISLE), place(x, 4500)]);
            }
            (place(x, LODGE_AISLE), u64::from(side) + 1)
        };
        out.push(Booking {
            name: LODGE,
            route,
            seat: 467,
            facing,
            start: 19 * HOUR + 3 * MIN + rank * 73 * HZ,
            end: 21 * HOUR + 22 * MIN + (14 - rank) * 49 * HZ,
            order: None,
            side,
            keeper: false,
        });
    }
}

pub(super) fn meeting(t: u64, side: u32) -> (u32, u32, u64) {
    // One voice from the chair, a reply from the floor and a second
    // member answering it. Before and after, smaller conversations.
    let (speaking, age) = if (19 * HOUR + 23 * MIN..21 * HOUR + 19 * MIN).contains(&t) {
        let elapsed = t - (19 * HOUR + 23 * MIN);
        let turn = elapsed / (53 * HZ);
        let age = elapsed % (53 * HZ);
        let speaker = (turn * 5 % 14) as u32;
        match age / HZ {
            0..14 => (side == CHAIRMAN, age),
            16..33 => (side == speaker, age - 16 * HZ),
            35..48 => (side == (speaker + 3) % 14, age - 35 * HZ),
            _ => (false, age),
        }
    } else {
        let age = (t + u64::from(side / 2) * 7 * HZ) % (19 * HZ);
        (
            (side % 2 == 0 && age < 8 * HZ) || (side % 2 == 1 && age > 9 * HZ),
            age,
        )
    };
    (if speaking { SEATED_TALK } else { SEATED_LISTEN }, 0, age)
}
