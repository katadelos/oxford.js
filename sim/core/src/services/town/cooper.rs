//! Frank Cooper, 1907. Quinton CEDBP 206 NS, Woolley fig. 20, places
//! the cutting and tying rooms above the cartway. Taunt POX0146861,
//! POX0106035 and POX0146854 inform the groups at the tables, copper
//! and dispatch bench. Identities, staffing, hours and actions staged.
use super::*;

mod routes;
pub(crate) use routes::{duration, punch, transfer};

pub(super) const STIR: u32 = 29;
const CUT: u32 = 30;
const TIE: u32 = 31;
const PUSH: u32 = 32;
const PARK: u32 = 33;
const BACK: u32 = 34;
const PACK: u32 = 35;
const SCOOP: u32 = 36;
const PASS: u32 = 37;
pub(crate) const CARRY: u32 = 38;
const LEDGER: u32 = 39;
pub(super) const HAND_OVER: u32 = 40;
pub(crate) const PUNCH: u32 = 41;

const PADDLE: u32 = 19;
const KNIFE: u32 = 20;
const CORD: u32 = 21;
const LOADED: u32 = 22;
const EMPTY: u32 = 23;
const POT: u32 = 24;
const LADLE: u32 = 25;
const CRATE: u32 = 26;
const PEN: u32 = 27;
pub(crate) const ORDER: u32 = 28;
const TRAY: u32 = 29;
const EMPTY_TRAY: u32 = 30;
pub(crate) const CARD_IN: u32 = 31;
pub(crate) const CARD_OUT: u32 = 32;
const TEACUP: u32 = 17;
const CHAIR: i32 = 450;
const SHIFT: u64 = 7 * HOUR;
const CLEAN: u64 = 17 * HOUR + 30 * MIN;

// Survey/cooper.js, millimetres. Positive x goes west. The cart goes
// straight back along d, with the foot passage on the east side.
pub(crate) const fn works(x: i32, d: i32) -> Point {
    const fn east(u: i32, v: i32) -> i32 {
        ((-997907_i64 * u as i64 + 64659_i64 * v as i64) / 1_000_000) as i32
    }
    (-362520 + east(x, d), 260460 + east(-d, x))
}

pub(super) fn period(id: u32, task: u32) -> u64 {
    let offset = (id as u64 * 17) % 23;
    match task {
        STIR => 3 * HZ + HZ / 3,
        CUT => HZ + 6 + offset,
        TIE => 4 * HZ + 2 * offset,
        PACK | SCOOP => 5 * HZ + 2 * offset,
        PASS | HAND_OVER => 4 * HZ,
        PUNCH => 3 * HZ,
        PUSH | CARRY => 6 * HZ / 5,
        BACK => 3 * HZ / 2,
        _ => 3 * HZ + offset,
    }
}

pub(super) fn carrying(item: u32) -> u32 {
    match item {
        CRATE | ORDER | TRAY | EMPTY_TRAY => CARRY,
        _ => IDLE,
    }
}

pub(crate) fn barrow(p: Pose) -> bool {
    p.kind == kind::TOWNSPERSON && (PUSH..=BACK).contains(&(p.action & 255))
}

pub(crate) const CLOCK: Point = (-1190, 6120);
const CHANGE: u64 = 12 * HOUR + 30 * MIN;
const RELIEF: Point = (320, 19680);
const STOCK: Point = (-7160, 9250);
const ROUND: u64 = 90 * HZ;
// Both porters are back at their stations. The truck stands empty.
const REST: u64 = 58 * HZ;

pub(crate) fn hours(slot: u32) -> (u64, u64) {
    match slot {
        290 => (SHIFT, CHANGE),
        291 => (CHANGE, CLEAN),
        297 | 298 | 320 => (8 * HOUR, 18 * HOUR),
        324..=326 => (CLEAN, 18 * HOUR),
        _ => (SHIFT, CLEAN),
    }
}

pub(crate) fn floor(city: &City) -> Option<i32> {
    let (x, z) = works(0, 7000);
    let [_, _, base] = city.ground(x, z, 5000, false)?;
    city.deck(x, z, base, true).ok().flatten()
}

// Match each moving job at the shift boundaries to its home station.
// All rounds with moving loads finish before the evening clock-out.
fn production(s: &Street) -> u64 {
    s.t.clamp(SHIFT, CLEAN) - SHIFT
}

fn delivery(s: &mut Street, ground: i32) {
    // Two 555 mm steps per wheel turn. Ten turns inward in 12 seconds,
    // the same number backing out in 15. The truck stays facing inwards.
    let elapsed = (production(s) + REST) % ROUND;
    let (task, age, speed, d) = match elapsed / HZ {
        8..20 => {
            let t = elapsed - 8 * HZ;
            (PUSH, t, 925, 1150 + (t * 925 / HZ) as i32)
        }
        29..44 => {
            let t = elapsed - 29 * HZ;
            (BACK, t, 740, 12250 - (t * 740 / HZ) as i32)
        }
        20..29 => (PARK, elapsed, 0, 12250),
        _ => (PARK, elapsed, 0, 1150),
    };
    let load = if (4 * HZ..22 * HZ).contains(&elapsed) {
        LOADED
    } else {
        EMPTY
    };
    s.pose_at(
        person(292, man(MANUAL), load),
        works(700, d),
        works(700, d + 1000),
        task,
        age,
        speed,
        ground,
        0,
    );

    // At the two ends the same box is owned in turn by the loader, the
    // truck and the receiver. Their palms meet the top slat at full reach.
    let loader = person(293, man(MANUAL), 0);
    let stock = works(STOCK.0, STOCK.1);
    let cart = works(STOCK.0, 10110);
    let front = works(1400, 2210);
    // Take the top case from the two-wheeler in the east store. Pass
    // the clock in the footway, then round the handles of the barrow
    // at the street end. Turn the box inside the reveal of the arch.
    let mut store = [
        stock,
        works(-6600, 8280),
        works(-490, 8280),
        works(-490, 1150),
        works(-220, 500),
        works(100, 360),
        works(820, 360),
        works(1150, 450),
        works(1360, 1070),
        front,
    ];
    let t = (elapsed + 22 * HZ) % ROUND;
    match t / HZ {
        0..4 => {
            let item = if t < 2 * HZ { 0 } else { CRATE };
            s.pose_at(
                Person { item, ..loader },
                stock,
                cart,
                HAND_OVER,
                t,
                0,
                ground,
                0,
            );
        }
        4..24 => {
            let carrying = Person {
                item: CRATE,
                ..loader
            };
            if s.walk_on(carrying, &store, t - 4 * HZ, 925, Some(ground))
                .is_some()
            {
                s.pose_at(carrying, front, works(700, 2210), PASS, 0, 0, ground, 0);
            }
        }
        24..28 => {
            let item = if t < 26 * HZ { CRATE } else { 0 };
            s.pose_at(
                Person { item, ..loader },
                front,
                works(700, 2210),
                PASS,
                t - 24 * HZ,
                0,
                ground,
                0,
            );
        }
        _ => {
            store.reverse();
            if let Some(wait) = s.walk_on(loader, &store, t - 28 * HZ, 1170, Some(ground)) {
                let task = if wait / HZ % 16 < 5 { INSPECT } else { IDLE };
                s.pose_at(loader, stock, cart, task, wait, 0, ground, 0);
            }
        }
    }

    let receiver = person(294, man(SHOP), 0);
    let rear = works(700, 14010);
    let bench = works(-1830, 14500);
    let work = works(-2530, 14500);
    let route = [bench, works(360, 14500), rear];
    match elapsed / HZ {
        16..20 => {
            if let Some(age) = s.walk_on(receiver, &route, elapsed - 16 * HZ, 1010, Some(ground)) {
                s.pose_at(receiver, rear, works(700, 13310), IDLE, age, 0, ground, 0);
            }
        }
        20..24 => {
            let item = if elapsed >= 22 * HZ { CRATE } else { 0 };
            s.pose_at(
                Person { item, ..receiver },
                rear,
                works(700, 13310),
                PASS,
                elapsed - 20 * HZ,
                0,
                ground,
                0,
            );
        }
        24..27 => {
            let carrying = Person {
                item: CRATE,
                ..receiver
            };
            if s.walk_on(
                carrying,
                &[rear, bench],
                elapsed - 24 * HZ,
                925,
                Some(ground),
            )
            .is_some()
            {
                s.pose_at(carrying, bench, work, PASS, 0, 0, ground, 0);
            }
        }
        27..31 => {
            let item = if elapsed < 29 * HZ { CRATE } else { 0 };
            s.pose_at(
                Person { item, ..receiver },
                bench,
                work,
                PASS,
                elapsed - 27 * HZ,
                0,
                ground,
                0,
            );
        }
        _ => s.pose_at(receiver, bench, work, INSPECT, s.t, 0, ground, 0),
    }
    // From the other side of the landing bench round the pot truck
    // to the hoist. The next box arrives after the porter returns.
    let porter = person(322, man(SHOP), 0);
    let mut aisle = [
        works(-2530, 15200),
        works(-4420, 15540),
        works(-6810, 15540),
        works(-6810, 19650),
        works(-6730, 20540),
    ];
    let t = (elapsed + ROUND - 27 * HZ) % ROUND;
    if t < 4 * HZ {
        let item = if t >= 2 * HZ { CRATE } else { 0 };
        s.pose_at(
            Person { item, ..porter },
            aisle[0],
            work,
            HAND_OVER,
            t,
            0,
            ground,
            0,
        );
    } else if let Some(age) = s.walk_on(
        Person {
            item: CRATE,
            ..porter
        },
        &aisle,
        t - 4 * HZ,
        925,
        Some(ground),
    ) {
        if age < 4 * HZ {
            let item = if age < 2 * HZ { CRATE } else { 0 };
            s.pose_at(
                Person { item, ..porter },
                aisle[4],
                works(-6730, 21240),
                PASS,
                age,
                0,
                ground,
                0,
            );
        } else {
            aisle.reverse();
            if let Some(wait) = s.walk_on(porter, &aisle, age - 4 * HZ, 1050, Some(ground)) {
                s.pose_at(
                    porter,
                    aisle[4],
                    works(-3220, 14500),
                    WRAP,
                    wait,
                    0,
                    ground,
                    0,
                );
            }
        }
    }
}

fn rooms(s: &mut Street, ground: i32, buyer: Option<(u32, u64)>) {
    // Account book on the east desk. A packing note comes through the
    // back of the office. Walk round the end of the desk to present it.
    let clerk = person(297, man(CLERK), PEN);
    let seat = works(-5175, 3490);
    let mut route = [
        works(-7290, 5750),
        works(-6560, 5410),
        works(-6560, 1780),
        works(-5180, 1780),
    ];
    let open = s.t.clamp(8 * HOUR, 18 * HOUR) - 8 * HOUR;
    let t = open % (157 * HZ);
    let messenger = person(320, man(MANUAL), BOOKS);
    let mut writing = true;
    if let Some(age) = s.walk_on(messenger, &route, t, 1120, Some(ground)) {
        if age < 28 * HZ {
            writing = false;
            let (a, b) = match age / HZ {
                0..6 => (SEATED_LISTEN, EXPLAIN),
                6..14 => (SEATED_TALK, LISTEN),
                14..21 => (SEATED_LISTEN, ASK),
                _ => (SEATED_TALK, IDLE),
            };
            s.pose_at(
                Person { item: 0, ..clerk },
                seat,
                route[3],
                a,
                age,
                0,
                ground,
                507,
            );
            s.pose_at(messenger, route[3], seat, b, age, 0, ground, 0);
        } else {
            route.reverse();
            if let Some(age) = s.walk_on(messenger, &route, age - 28 * HZ, 1110, Some(ground)) {
                s.pose_at(
                    messenger,
                    route[3],
                    works(-7290, 6420),
                    INSPECT,
                    age,
                    0,
                    ground,
                    0,
                );
            }
        }
    }
    if writing {
        s.pose_at(clerk, seat, works(-5175, 2900), LEDGER, t, 0, ground, 507);
    }

    collection(s, ground, open, buyer);
}

// The Park End Street pavement node shared with the population graph.
pub(crate) const CUSTOMER_DOOR: Point = (-363453, 258364);
const PAVEMENT: i32 = -6515;
const ENTRANCE: u64 = 18 * HZ;
pub(crate) const HANDOFF: u64 = 41 * HZ;
const LEAVE: u64 = HANDOFF + 2 * HZ;
const CARRY_PACE: u32 = 925;
const TO_COUNTER: [Point; 7] = [
    CUSTOMER_DOOR,
    works(-570, -540),
    works(-570, 4550),
    works(3220, 4550),
    works(3220, 3150),
    works(5250, 3150),
    works(5250, 3730),
];

// Sum whole millimetres per leg as in Street::walk_on. Round up to the
// first tick on the pavement only after reversing the entire walk.
const fn counter_distance(legs: usize) -> u64 {
    let mut total = 0;
    let mut i = 0;
    while i < legs {
        let (a, b) = (TO_COUNTER[i], TO_COUNTER[i + 1]);
        let (x, z) = ((b.0 - a.0) as i64, (b.1 - a.1) as i64);
        total += (x * x + z * z).isqrt() as u64;
        i += 1;
    }
    total
}
const APPROACH: i32 = counter_distance(1) as i32;
pub(crate) const VISIT: u64 =
    LEAVE + (counter_distance(TO_COUNTER.len() - 1) * HZ).div_ceil(CARRY_PACE as u64);

pub(crate) fn next_collection(earliest: u64) -> u64 {
    // Cross at the far end of the barrow's run, then return while the
    // truck is parked and the loader is still at the fruit trolley.
    let phase = (earliest % ROUND + REST) % ROUND;
    earliest + (ROUND + ENTRANCE - phase) % ROUND
}

fn collection(s: &mut Street, ground: i32, open: u64, buyer: Option<(u32, u64)>) {
    // The 1906 lights are those of an office. Treat the western
    // counter as a collection point for a previously wrapped order.
    let seller = person(298, woman(SHOP), 0);
    let counter = works(5250, 5130);
    let customer = TO_COUNTER[TO_COUNTER.len() - 1];
    if let Some((id, t)) = buyer.filter(|&(_, t)| t < VISIT) {
        let mut door = TO_COUNTER;
        let parcel = if t < HANDOFF { 0 } else { ORDER };
        let owner = person(id, man(MANUAL), parcel);
        // Retain the street identity, and meet the graph at its actual
        // height. The diagonal across the pavement ends before the jamb.
        let mut visit = Street {
            city: s.city,
            t: s.t,
            emit: &mut |mut p: Pose| {
                p.id = id;
                let d = crate::distance(p.x - CUSTOMER_DOOR.0, p.z - CUSTOMER_DOOR.1);
                if d < APPROACH {
                    p.y = PAVEMENT + (ground - PAVEMENT) * d / APPROACH;
                }
                (s.emit)(p)
            },
        };
        if t >= LEAVE {
            door.reverse();
            visit.walk_on(owner, &door, t - LEAVE, CARRY_PACE, Some(ground));
        } else if t >= HANDOFF - 2 * HZ {
            let age = t - (HANDOFF - 2 * HZ);
            visit.pose_at(owner, customer, counter, HAND_OVER, age, 0, ground, 0);
            s.pose_at(
                Person {
                    item: ORDER - parcel,
                    ..seller
                },
                counter,
                customer,
                HAND_OVER,
                age,
                0,
                ground,
                0,
            );
            return;
        } else if let Some(wait) = visit.walk_on(owner, &door, t, 1160, Some(ground)) {
            let (seller_task, customer_task) = match t / HZ {
                0..16 => (LISTEN, ASK),
                16..22 => (EXPLAIN, LISTEN),
                22..27 => (INSPECT, ASK),
                27..35 => (WRAP, IDLE),
                35..37 => (TALK, INSPECT),
                _ => (LISTEN, TALK),
            };
            visit.pose_at(owner, customer, counter, customer_task, wait, 0, ground, 0);
            s.pose_at(seller, counter, customer, seller_task, wait, 0, ground, 0);
            return;
        }
    }
    // Take stock twice a round, with or without a customer. The first
    // trip ends before they reach the counter. The other starts three
    // seconds after the parcel leaves it.
    let shelf = works(7100, 5690);
    let t = (open + ROUND + REST - ENTRANCE + 6 * HZ) % ROUND;
    let t = if t >= 52 * HZ { t - 52 * HZ } else { t };
    if let Some(t) = s.walk_on(seller, &[counter, shelf], t, 851, Some(ground)) {
        if t < 9 * HZ {
            s.pose_at(seller, shelf, works(7100, 6400), INSPECT, t, 0, ground, 0);
        } else if let Some(t) = s.walk_on(seller, &[shelf, counter], t - 9 * HZ, 861, Some(ground))
        {
            s.pose_at(seller, counter, customer, WRAP, t, 0, ground, 0);
        }
    }
}

fn small_jars(s: &mut Street, floor: i32) {
    // Start in the wide rack aisle. Come squarely through the opening
    // at x=5.82, then turn in to the west table. Return the empty tray.
    let runner = person(323, woman(SHOP), TRAY);
    let rack = works(6300, 11780);
    let jars = works(5090, 11780);
    let table = works(5580, 5540);
    let mut route = [
        rack,
        works(6300, 8530),
        works(5820, 7520),
        works(5820, 6190),
        works(5580, 5920),
        table,
    ];
    let clock = production(s) % (70 * HZ);
    if clock < 4 * HZ {
        let item = if clock < 2 * HZ { 0 } else { TRAY };
        s.pose_at(
            Person { item, ..runner },
            rack,
            jars,
            HAND_OVER,
            clock,
            0,
            floor,
            0,
        );
    } else if let Some(age) = s.walk_on(runner, &route, clock - 4 * HZ, 925, Some(floor)) {
        let empty = Person {
            item: EMPTY_TRAY,
            ..runner
        };
        if age < 12 * HZ {
            let time = if age < 2 * HZ {
                age
            } else {
                (2 * HZ).max(age.saturating_sub(8 * HZ))
            };
            let p = if age < 9 * HZ { runner } else { empty };
            s.pose_at(p, table, works(5580, 4840), HAND_OVER, time, 0, floor, 0);
        } else {
            route.reverse();
            if let Some(wait) = s.walk_on(empty, &route, age - 12 * HZ, 925, Some(floor)) {
                if wait < 4 * HZ {
                    let item = if wait < 2 * HZ { EMPTY_TRAY } else { 0 };
                    s.pose_at(
                        Person { item, ..runner },
                        rack,
                        jars,
                        HAND_OVER,
                        wait,
                        0,
                        floor,
                        0,
                    );
                } else {
                    s.pose_at(
                        Person { item: 0, ..runner },
                        rack,
                        jars,
                        INSPECT,
                        wait,
                        0,
                        floor,
                        0,
                    );
                }
            }
        }
    }
}

// Station x, table centre d, and working side in cooper.js. The first
// fourteen workers sit to cut fruit. The last five stand to tie pots.
const TABLES: [(i32, i32, i32); 19] = [
    (-6600, 2100, 1),
    (-4560, 2100, 1),
    (-510, 2100, 1),
    (510, 2100, 1),
    (3540, 2100, 1),
    (4560, 2100, 1),
    (-5580, 2100, -1),
    (-510, 2100, -1),
    (4560, 2100, -1),
    (-510, 4800, 1),
    (1530, 4800, 1),
    (-4560, 4800, -1),
    (-3540, 4800, -1),
    (1530, 4800, -1),
    (-5580, 2100, 1),
    (510, 2100, 1),
    (3540, 2100, 1),
    (-3540, 4800, -1),
    (1530, 4800, -1),
];
fn tables(s: &mut Street, ground: i32) {
    for (i, (x, d, side)) in TABLES.into_iter().enumerate() {
        let id = 300 + i as u32;
        let worker = person(id, woman(SHOP) - (i % 2 == 0) as u32, 0);
        let t = s.t + 173 * i as u64;
        if routes::lunch(s, worker, ground, i, t) {
            continue;
        }
        let at = works(x, d - side * 740);
        let facing = works(x, d);
        let cutting = id < 314;
        let work = if cutting { CUT } else { TIE };
        let tool = if cutting { KNIFE } else { CORD };
        let clock = t % ((33 + i as u64 % 11) * HZ);
        let (task, item) = if clock < 26 * HZ {
            (work, tool)
        } else if cutting {
            (
                if clock < 31 * HZ {
                    SEATED_LISTEN
                } else {
                    SEATED_TALK
                },
                0,
            )
        } else {
            (if clock < 31 * HZ { INSPECT } else { WRAP }, 0)
        };
        let (floor, seat) = if cutting {
            (ground + 6960, CHAIR)
        } else {
            (ground + 3630, 0)
        };
        s.pose_at(
            Person { item, ..worker },
            at,
            facing,
            task,
            clock,
            0,
            floor,
            seat,
        );
    }
}

const CLEANERS: [Point; 3] = [(1450, 6600), (-740, 17970), (-4850, 25520)];

/// The roster chooses the occupants and handles arrival and departure.
/// Emit by post here so the exchanges all use the same frame of city time.
pub(crate) fn duty(
    city: &City,
    tick: u64,
    ground: i32,
    buyer: Option<(u32, u64)>,
    mut emit: impl FnMut(Pose),
) {
    let t = tick % DAY;
    let s = &mut Street {
        city,
        t,
        emit: &mut emit,
    };
    rooms(s, ground, buyer);
    for (i, (x, d)) in CLEANERS.into_iter().enumerate() {
        s.pose_at(
            person(324 + i as u32, man(MANUAL), BROOM),
            works(x, d),
            works(x, d + 850),
            SWEEP,
            t + 145 * i as u64,
            0,
            ground,
            0,
        );
    }
    delivery(s, ground);
    tables(s, ground);
    small_jars(s, ground + 3630);
    let pan = works(1980, 19220);
    for slot in [290, 291] {
        let operator = person(slot, man(SHOP), 0);
        if slot == 291 {
            // Wait on the south side until the day man has turned
            // north. The paddle stays at the copper during the change.
            let elapsed = t.saturating_sub(CHANGE);
            let at = works(RELIEF.0, RELIEF.1);
            if elapsed < HZ {
                s.pose_at(operator, at, pan, IDLE, elapsed, 0, ground, 0);
                continue;
            }
            if s.walk_on(operator, &[at, pan], elapsed - HZ, 1080, Some(ground))
                .is_none()
            {
                continue;
            }
        }
        s.pose_at(
            Person {
                item: PADDLE,
                ..operator
            },
            pan,
            works(3000, 19220),
            STIR,
            t,
            0,
            ground,
            0,
        );
    }
    let scoop = (t / HZ) % 41 < 34;
    s.pose_at(
        person(295, woman(SHOP), if scoop { LADLE } else { 0 }),
        works(-3620, 18460),
        works(-4130, 18460),
        if scoop { SCOOP } else { INSPECT },
        t,
        0,
        ground,
        0,
    );
    let pack = (t / HZ) % 57 < 46;
    s.pose_at(
        person(296, man(SHOP), if pack { POT } else { 0 }),
        works(6850, 10350),
        works(7360, 10350),
        if pack { PACK } else { WRAP },
        t,
        0,
        ground,
        0,
    );
    let sieve = works(-7160, 12110);
    s.pose_at(
        person(319, woman(SHOP), 0),
        sieve,
        works(-7160, 12860),
        if t / HZ % 34 < 25 { WRAP } else { INSPECT },
        t,
        0,
        ground + 6960,
        0,
    );
    // Pass the front of the boiler to read the gauge. The east side
    // stays free for the fire door to open.
    let fireman = person(321, man(MANUAL), 0);
    let gauge = works(5820, 20540);
    let coal = works(7260, 21660);
    let mut route = [gauge, works(7160, 20540), coal];
    if let Some(t) = s.walk_on(
        fireman,
        &route,
        production(s) % (63 * HZ),
        783,
        Some(ground),
    ) {
        if t < 17 * HZ {
            s.pose_at(fireman, coal, works(8320, 21660), INSPECT, t, 0, ground, 0);
        } else {
            route.reverse();
            if let Some(age) = s.walk_on(fireman, &route, t - 17 * HZ, 840, Some(ground)) {
                s.pose_at(fireman, gauge, works(5600, 21940), IDLE, age, 0, ground, 0);
            }
        }
    }
}
