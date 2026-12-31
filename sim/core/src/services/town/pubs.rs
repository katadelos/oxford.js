//! Public rooms on St Giles, 1911. Street levels and furniture from the
//! Lamb and Eagle house frames. Company, shifts, stock and orders staged.
use super::*;

// Keep these in the order of rig.townClips and the pub pieces of townKit.
pub(super) const SEATED_SIP: u32 = 16;
pub(super) const SEATED_TALK: u32 = 17;
pub(super) const SEATED_LISTEN: u32 = 18;
pub(super) const STAND_SIP: u32 = 19;
pub(super) const PULL: u32 = 20;
pub(super) const WIPE: u32 = 21;
pub(super) const STAND_TALK: u32 = 22;
pub(super) const STAND_LISTEN: u32 = 23;
pub(super) const EAGLE_PULL: u32 = 24;
pub(super) const ROEBUCK_PULL: u32 = 25;
pub(super) const STAFF_IDLE: u32 = 26;
pub(super) const ALE: u32 = 13;
pub(super) const TANKARD: u32 = 14;
pub(super) const TOWEL: u32 = 15;
pub(super) const SET_DOWN: u32 = 27;
pub(super) const TAKE: u32 = 28;
pub(super) const DRAW: u64 = 5 * HZ;
const FILL_GLASS: u32 = 16;
const FILL_TANKARD: u32 = 18;

// Changing the fill geometry to a full measure leaves the same grip
// in the server's hand and, after the exchange, the customer's.
pub(super) fn measure(round: u64) -> (u32, u32) {
    if round % 2 == 0 {
        (FILL_GLASS, ALE)
    } else {
        (FILL_TANKARD, TANKARD)
    }
}

impl Street<'_> {
    // A fitting stays in the room even when there is no one at the bar.
    // Use the keeper's frame and exactly the same stroke clock.
    pub(super) fn engine(
        &mut self,
        index: u32,
        at: Point,
        facing: Point,
        y: i32,
        elapsed: Option<u64>,
    ) {
        let (x, z) = at;
        let (dx, dz) = direction((facing.0 - x) * 100, (facing.1 - z) * 100);
        let action = elapsed
            .filter(|&age| age < DRAW)
            .map_or(0, |age| (age * 65536 / DRAW) as u32);
        (self.emit)(Pose {
            id: FIRST + 273 + index,
            kind: kind::BEER_ENGINE,
            x,
            y,
            z,
            dx,
            dz,
            action,
            flags: index,
            ..Pose::default()
        });
    }
}

// Millimetres in the house frames of eagleLevels.js and lambLevels.js.
// Keep the doors, stool centres and beer engines tied to the joinery.
fn eagle(x: i32, z: i32) -> Point {
    let dx = |a, b| ((-191211_i64 * a as i64 + 981549_i64 * b as i64) / 1_000_000) as i32;
    (150030 + dx(x, z), -262890 + dx(z, -x))
}
fn lamb(x: i32, z: i32) -> Point {
    let dx = |a, b| ((95814_i64 * a as i64 - 995399_i64 * b as i64) / 1_000_000) as i32;
    (208420 + dx(x, z), -281125 + dx(z, -x))
}

// Two people can listen through a pause. Divide one conversation clock
// between them, including time for the listener to finish a mouthful.
fn table(
    s: &mut Street,
    id: u32,
    a: (Point, i32, u32),
    b: (Point, i32, u32),
    visits: &[(u64, u64)],
) {
    let clock = |hhmm| hhmm / 100 * HOUR + hhmm % 100 * MIN;
    let Some((start, end)) = visits
        .iter()
        .map(|&(u, v)| (clock(u), clock(v)))
        .find(|&(u, v)| (u..v).contains(&s.t))
    else {
        return;
    };
    let t = s.t - start;
    let period = 74 + id as u64 * 11 % 39;
    let beat = (t + (id as u64 * 37 % period) * HZ) % (period * HZ);
    let both = t >= 27 * HZ && s.t + 47 * HZ < end;
    for (i, ((point, height, cut), other)) in [(a, b.0), (b, a.0)].into_iter().enumerate() {
        if i == 1 && !both {
            continue;
        }
        let speak = match beat / HZ {
            0..=6 | 16..=21 | 35..=37 | 49..=58 | 69..=71 | 84..=90 => i == 0,
            8..=14 | 23..=32 | 40..=46 | 61..=67 | 77..=82 | 93..=102 => i == 1,
            _ => false,
        };
        let sip = if i == 0 { 24 } else { 53 };
        let (task, age) = if (sip * HZ..(sip + 4) * HZ).contains(&beat) {
            (
                if height == 0 { STAND_SIP } else { SEATED_SIP },
                beat - sip * HZ,
            )
        } else if both && speak {
            (if height == 0 { STAND_TALK } else { SEATED_TALK }, beat)
        } else {
            (
                if height == 0 {
                    STAND_LISTEN
                } else {
                    SEATED_LISTEN
                },
                beat + i as u64 * HZ,
            )
        };
        let mug = if (id / 2 + i as u32) % 3 == 0 {
            TANKARD
        } else {
            ALE
        };
        s.on_deck(
            person(id + i as u32, cut, mug),
            point,
            other,
            task,
            age,
            0,
            height,
        );
    }
}

struct Bar {
    keeper: Person,
    // The last point faces the server directly across the counter.
    approach: [Point; 5],
    serve: Point,
    at_pump: Point,
    facing: Point,
    pump: u32,
    interval: u64,
}

fn serve(s: &mut Street, bar: Bar) {
    let order = bar.approach[4];
    // The two houses have independent rounds, lining up once at 19:15.
    let cycle = bar.interval * MIN;
    let round = (s.t + cycle - (19 * HOUR + 15 * MIN) % cycle) % cycle;
    let start = s.t.saturating_sub(round);
    let serial = (start / cycle) as u32;
    let drinking = 5 * MIN + (serial as u64 * 41 % 149) * HZ;
    let (filling, full) = measure(serial.into());
    let (index, opening) = if bar.pump == EAGLE_PULL {
        (1, 9 * HOUR + 25 * MIN)
    } else {
        (0, 9 * HOUR)
    };
    let open = start >= opening && start + drinking + 15 * HZ < 23 * HOUR;
    let keeper = bar.keeper;
    let t = if open { round } else { cycle };
    let (x, z) = bar.serve;
    let (dx, dz) = (bar.at_pump.0 - x, bar.at_pump.1 - z);
    let length = crate::distance(dx, dz) as u64;
    let walk = length * HZ / 790;
    let arrive = 13 * HZ;
    let leave = arrive + DRAW;
    let Some(floor) = s.floor(bar.at_pump) else {
        return;
    };
    s.engine(index, bar.at_pump, bar.facing, floor, t.checked_sub(arrive));
    if s.t < opening || s.t >= 23 * HOUR {
        return;
    }
    // On the outward walk the server threads the gap between the two
    // hatches. Return with a full glass, back to the same place on the lip.
    if (arrive - walk..arrive).contains(&t) || (leave..leave + walk).contains(&t) {
        let back = t >= leave;
        let u = if back {
            leave + walk - t
        } else {
            t + walk - arrive
        };
        let step = |d| (d as i64 * u as i64 / walk as i64) as i32;
        let at = (x + step(dx), z + step(dz));
        let (item, facing, age) = if back {
            (full, bar.serve, t - leave)
        } else {
            (0, bar.at_pump, u)
        };
        let toward = if at == facing { order } else { facing };
        s.on_deck(
            Person { item, ..keeper },
            at,
            toward,
            STAFF_IDLE,
            age,
            790,
            0,
        );
    } else if (arrive..leave).contains(&t) {
        s.pose_at(
            Person {
                item: filling,
                ..keeper
            },
            bar.at_pump,
            bar.facing,
            bar.pump,
            t - arrive,
            0,
            floor,
            0,
        );
    } else {
        let wiping = (s.t + keeper.id as u64 * HZ) % (53 * HZ);
        let (task, item, age) = match t / HZ {
            18..=20 => (STAFF_IDLE, full, t - leave),
            21 => (SET_DOWN, full, t - 21 * HZ),
            23..=27 => (WIPE, TOWEL, t - 23 * HZ),
            29..=34 | 58..=62 => (TALK, 0, t),
            0..=22 => (STAFF_IDLE, 0, t),
            _ if wiping < 5 * HZ => (WIPE, TOWEL, wiping),
            _ if t < drinking && wiping / HZ >= 42 && wiping / HZ < 47 => (EXPLAIN, 0, wiping),
            _ => (STAFF_IDLE, 0, wiping),
        };
        s.on_deck(Person { item, ..keeper }, bar.serve, order, task, age, 0, 0);
    }
    if !open || t > drinking + 15 * HZ {
        return;
    }
    let cut = [
        man(CLERK),
        man(TOWN),
        man(MANUAL),
        man(SERVICE),
        man(RURAL),
        man(TOWN) + 1,
    ][serial as usize % 6];
    let customer = person(keeper.id + 1 + serial % 6, cut, 0);
    if t >= drinking {
        let mut route = bar.approach;
        route.reverse();
        s.walk(customer, &route, t - drinking, 1130);
        return;
    }
    if t < 12 * HZ && s.walk(customer, &bar.approach, t, 1170).is_none() {
        return;
    }
    let (task, item, age) = match t / HZ {
        0..=10 => (ASK, 0, t),
        11..=20 => (LISTEN, 0, t),
        21 => (IDLE, 0, t),
        22 => (TAKE, full, t - 22 * HZ),
        _ => {
            let beat = (t - 23 * HZ) % ((79 + serial as u64 % 14) * HZ);
            match beat / HZ {
                2..=5 | 24..=30 | 45..=47 => (STAND_TALK, full, beat),
                12..=15 => (STAND_SIP, full, beat - 12 * HZ),
                _ => (STAND_LISTEN, full, beat),
            }
        }
    };
    s.on_deck(
        Person { item, ..customer },
        order,
        bar.serve,
        task,
        age,
        0,
        0,
    );
}

// No. 49. 1911 census, Kate Kempson, 63, Hall's beer retailer.
// https://oxfordhistory.org.uk/stgiles/tour/west/48_49_eagle.html
// Insall, 49–51 St Giles (2024), pp.49,62,66–67. The front parlours
// have separate fires. Service from the third parlour and its outshut
// follows the reconstruction in eagleInteriorBar, not a dated bar plan.
fn beerhouse(s: &mut Street) {
    // The central handpull is 88 mm behind the lip of the west hatch.
    // Align the wrist with it, following the .16 skew of Wellington Place.
    serve(
        s,
        Bar {
            keeper: person(200, woman(SHOP) + 1, 0),
            approach: [
                eagle(-4440, 2320),
                eagle(-2980, 1080),
                eagle(-2980, 0),
                eagle(-2980, -3510),
                eagle(-2945, -5326),
            ],
            serve: eagle(-1795, -5326),
            at_pump: eagle(-2070, -7179),
            facing: eagle(-3070, -7019),
            pump: EAGLE_PULL,
            interval: 17,
        },
    );

    table(
        s,
        208,
        (eagle(-4645, -551), 468, man(MANUAL)),
        (eagle(-3954, -1684), 475, man(TOWN)),
        &[(1110, 1257), (1451, 1544), (1712, 1956), (2035, 2223)],
    );
    table(
        s,
        210,
        (eagle(-1564, -551), 468, man(CLERK)),
        (eagle(-1365, -3634), 475, woman(TOWN)),
        &[(1234, 1405), (1640, 1757), (1853, 2052)],
    );
    // The loose bench in the crush room faces the shelf just inside
    // the rear entrance. Leave the path back to the lobby clear.
    table(
        s,
        212,
        (eagle(-4330, -9886), 468, man(TOWN) + 1),
        (eagle(-4610, -7170), 0, man(RURAL)),
        &[(1003, 1107), (1256, 1331), (1826, 2020), (2105, 2247)],
    );
}

// No. 12. 1911 census: Albert Price's household included a barmaid
// and his adult daughter Lilian, described as a beer maker.
// https://oxfordhistory.org.uk/stgiles/tour/east/12_13_lamb.html
// Keep visitors in No.12. The partitions, two smoke rooms and short
// counter are projected back from SJCA BUNDLE12/210A (1935–36).
fn inn(s: &mut Street) {
    // The four-motion engine stands on the dresser, opposite the
    // counter. A customer from Museum Road comes in by the second door.
    let keeper = if s.t < 16 * HOUR { 230 } else { 237 };
    serve(
        s,
        Bar {
            keeper: person(keeper, woman(SHOP), 0),
            approach: [
                lamb(2610, -14980),
                lamb(2710, -10040),
                lamb(2290, -8951),
                lamb(1200, -8951),
                lamb(-1695, -8951),
            ],
            serve: lamb(-2845, -8951),
            at_pump: lamb(-3570, -8420),
            facing: lamb(-4570, -8420),
            pump: PULL,
            interval: 13,
        },
    );
    // Front room. A small table in the window and two along the settle.
    table(
        s,
        244,
        (lamb(-1103, -1049), 476, man(CLERK)),
        (lamb(360, -1067), 476, man(TOWN)),
        &[(1120, 1310), (1512, 1601), (1751, 2004), (2059, 2227)],
    );
    table(
        s,
        246,
        (lamb(-3932, -1467), 454, man(MANUAL)),
        (lamb(-2650, -1467), 476, man(RURAL)),
        &[(934, 1031), (1208, 1345), (1642, 1841), (1905, 2117)],
    );
    table(
        s,
        248,
        (lamb(-3932, -3541), 454, man(TOWN) + 1),
        (lamb(-2650, -3541), 476, man(CLERK)),
        &[(1253, 1410), (1822, 1940), (2014, 2157)],
    );
    // Beyond the stair screen the narrow way past both tables stays
    // empty. The last settles face across the table by the kitchen fire.
    table(
        s,
        250,
        (lamb(-3628, -11310), 454, man(SERVICE)),
        (lamb(-2391, -11300), 476, man(MANUAL)),
        &[(1147, 1222), (1353, 1435), (1739, 1949), (2021, 2250)],
    );
    table(
        s,
        252,
        (lamb(-3628, -16263), 454, man(CLERK)),
        (lamb(-2403, -16300), 476, man(AFFLUENT)),
        &[(1243, 1345), (1552, 1701), (1917, 2117)],
    );
}

// Licensing (Consolidation) Act 1910, Sixth Schedule 1B. Town weekday
// closing hours 23:00–06:00. The smaller attendance windows are staged.
pub(super) fn poses(s: &mut Street) {
    beerhouse(s);
    inn(s);
}
