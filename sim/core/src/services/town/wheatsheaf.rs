//! Wheatsheaf Yard, 1913. The appointments, rota and rounds are staged.
//! Albion Lodge and the arrangement of the upper room follow the plate
//! and committee portraits used in the inn model (Picture Oxon
//! POX0137284, POX0071912 and POX0072138).
use super::*;

pub(super) const HOUSE: &str = "Wheatsheaf";
pub(super) const LODGE: &str = "Wheatsheaf, Albion Lodge";
pub(super) const OPEN: u64 = 7 * HOUR + 32 * MIN;
const INTERVAL: u64 = 12;
const FRONT: i32 = -2000;
const SOUTH: i32 = 9150;
const AISLE: i32 = 1650;
const STAIR_X: i32 = 10920;
const STAIR_D: i32 = 3240;
const UPPER: i32 = 3600;

// Millimetres from the centre of the front. x increases down the yard
// towards Blue Boar Street, d goes east through the front doors.
fn inn(x: i32, d: i32) -> Point {
    let turn = |a, b| ((184678_i64 * a as i64 + 982799_i64 * b as i64) / 1_000_000) as i32;
    (438535 + turn(x, d), 362285 + turn(-d, x))
}

fn through(x: i32) -> [Point; 3] {
    [inn(x, -2800), inn(x, 0), inn(x, AISLE)]
}

// An unobstructed sample in the aisle serves both the fitted seats
// and the keeper's side of the counter.
fn ground(city: &City) -> Option<i32> {
    let (x, z) = inn(FRONT, AISLE);
    let base = city.ground(x, z, 5000, false)?[2];
    city.deck(x, z, base, true).ok().flatten()
}

pub(super) fn height(city: &City, (x, z): Point, leg: usize, upstairs: bool) -> Option<i32> {
    if leg == 0 {
        return Some(city.ground(x, z, 5000, false)?[2]);
    }
    let base = ground(city)?;
    if leg == 1 {
        // Lift from the yard flags onto the threshold.
        let pavement = city.ground(x, z, 5000, false)?[2];
        let (u, v) = inn(FRONT, 0);
        let d = (((x - u) as i64 * 982799 - (z - v) as i64 * 184678) / 1_000_000) as i32;
        return Some(base + (pavement - base) * (-d).clamp(0, 1000) / 1000);
    }
    if !upstairs || leg < 5 {
        return Some(base);
    }
    if leg > 5 {
        return Some(base + UPPER);
    }
    // Leg five walks from x=10.92 to x=5.32. Interpolate between
    // the centres of twenty 240 mm treads, starting at x=10.48.
    let (a, b) = inn(STAIR_X, STAIR_D);
    let along = crate::distance(x - a, z - b);
    Some(base + (along - (STAIR_X - 10720)).clamp(0, 4800) * 180 / 240)
}

pub(super) fn bar() -> Bar {
    let [yard, sill, aisle] = through(FRONT);
    Bar {
        approach: [yard, sill, aisle, inn(-2850, AISLE), inn(-2850, 2400)],
        serve: inn(-2850, 3550),
        at_pump: inn(-1855, 3669),
        facing: inn(-1855, 2669),
        engine: Engine::Wheatsheaf,
        interval: INTERVAL,
    }
}

pub(crate) fn wheatsheaf_engine(city: &City, keeper: Option<Pose>) -> Option<Pose> {
    let bar = bar();
    let phase = keeper
        .filter(|p| p.action & 255 == ROEBUCK_PULL)
        .map_or(0, |p| p.action >> 16);
    Some(lever(
        bar.engine,
        bar.at_pump,
        bar.facing,
        ground(city)?,
        phase,
    ))
}

// A quieter house before the dinner trade and between dinner and tea.
pub(super) fn round(start: u64) -> bool {
    (11 * HOUR + 30 * MIN..14 * HOUR + 30 * MIN).contains(&start)
        || start >= 17 * HOUR
        || start / (INTERVAL * MIN) % 2 == 0
}

pub(super) fn appointments(out: &mut Vec<Booking>) {
    let counter_bar = bar();
    // The public entrance is opposite the engine. The keeper uses the
    // south door and goes behind the open end of the bar instead.
    for (start, end) in [
        (OPEN, 11 * HOUR + 43 * MIN),
        (11 * HOUR + 47 * MIN, 15 * HOUR + 43 * MIN),
        (15 * HOUR + 47 * MIN, 18 * HOUR + 43 * MIN),
        (18 * HOUR + 47 * MIN, 23 * HOUR),
    ] {
        let mut route = through(SOUTH).to_vec();
        route.extend([
            inn(3500, AISLE),
            inn(3500, 4040),
            inn(-2850, 4040),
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

    // Leave the middle of the public room open. A person bound for
    // the settle or for a stool turns out of the aisle at that seat.
    let mut pair = |door: i32, x: i32, u: i32, d: i32, seats: [i32; 2], windows: &[(u64, u64)]| {
        let first = out.len();
        table(
            out,
            HOUSE,
            &through(door),
            [
                (&[inn(x, AISLE), inn(x, d)], seats[0]),
                (&[inn(u, AISLE), inn(u, d)], seats[1]),
            ],
            windows,
        );
        // Two neighbours on a single bench turn in towards the room.
        // The two chairs at each table face one another squarely.
        if d != 3360 {
            let ahead = if d == 826 { 1740 } else { 3230 };
            for b in &mut out[first..] {
                b.facing = inn((x + u) / 2, ahead);
            }
        }
    };
    for (x, windows) in [
        (
            -9850,
            [
                (854, 939),
                (1202, 1334),
                (1653, 1817),
                (1844, 2022),
                (2120, 2241),
            ],
        ),
        (
            -7200,
            [
                (1041, 1133),
                (1221, 1310),
                (1420, 1534),
                (1753, 1919),
                (1950, 2216),
            ],
        ),
    ] {
        pair(FRONT, x - 680, x + 680, 3360, [456; 2], &windows);
    }
    pair(
        FRONT,
        -4650,
        -3630,
        2425,
        [743; 2],
        &[
            (754, 828),
            (1125, 1233),
            (1540, 1613),
            (1825, 2019),
            (2112, 2246),
        ],
    );
    pair(
        FRONT,
        -680,
        400,
        2425,
        [743; 2],
        &[
            (1007, 1052),
            (1239, 1339),
            (1641, 1740),
            (1911, 2048),
            (2153, 2231),
        ],
    );
    pair(
        SOUTH,
        1580,
        2330,
        2425,
        [743, 0],
        &[(1311, 1414), (1752, 1928), (2027, 2135)],
    );
    for (x, door, windows) in [
        (
            -9310,
            FRONT,
            [(1111, 1208), (1355, 1441), (1745, 1838), (1942, 2124)],
        ),
        (
            -5650,
            FRONT,
            [(810, 858), (1203, 1318), (1657, 1823), (1912, 2158)],
        ),
        (
            1670,
            FRONT,
            [(1019, 1117), (1224, 1352), (1715, 1803), (1932, 2049)],
        ),
        (
            5350,
            SOUTH,
            [(945, 1021), (1240, 1334), (1822, 1902), (1944, 2145)],
        ),
    ] {
        pair(door, x - 430, x + 430, 826, [456; 2], &windows);
    }
    lodge(out);
}

const CHAIRMAN: u32 = 14;
const LODGE_AISLE: i32 = 2840;

fn lodge(out: &mut Vec<Booking>) {
    let mut upstairs = through(SOUTH).to_vec();
    upstairs.extend([
        inn(STAIR_X, AISLE),
        inn(STAIR_X, STAIR_D),
        inn(5320, STAIR_D),
        inn(4900, 3240),
        inn(4300, LODGE_AISLE),
    ]);
    // Take the far places first. The narrow way behind the tables
    // empties from the stair end when the meeting breaks up.
    for side in 0..=CHAIRMAN {
        let mut route = upstairs.clone();
        let (facing, rank) = if side == CHAIRMAN {
            route.extend([
                inn(-8180, LODGE_AISLE),
                inn(-8180, 1050),
                inn(-10100, 1050),
                inn(-10100, 2640),
            ]);
            (inn(0, 2640), 0)
        } else {
            let x = -3250 + 750 * (side / 2) as i32;
            let front = side % 2 == 0;
            if front {
                route.extend([
                    inn(2075, LODGE_AISLE),
                    inn(2075, 1160),
                    inn(x, 1160),
                    inn(x, 780),
                ]);
            } else {
                route.extend([inn(x, LODGE_AISLE), inn(x, 4500)]);
            }
            (inn(x, LODGE_AISLE), u64::from(side) + 1)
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
