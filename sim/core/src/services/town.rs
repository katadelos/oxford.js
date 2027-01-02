//! A weekday in term. The occupations and places have textual precedents.
//! Times between appointments, individual trips, transactions and gestures
//! are staged. Everything, including who has the parcel, follows city time.
use super::*;
use crate::protocol::{entity::TOWNSPERSON as FIRST, garb::*};
mod bear;
mod bookbinders;
mod castle_hotel;
mod chequers;
mod coach_horses;
pub(crate) mod cooper;
mod crown_inn;
mod farmers;
mod golden_cross;
mod kings_arms;
mod maidenhead;
mod market_vaults;
mod plough;
mod plumbers;
mod pubs;
mod randolph;
mod roebuck;
mod royal_blenheim;
mod star_garter;
mod turf;
mod wheatsheaf;
mod white_horse;
use pubs::*;
pub(crate) use pubs::{Booking, Handles, bookings};

const MIN: u64 = 60 * HZ;
const HOUR: u64 = 60 * MIN;

// Low byte selects the shared motion atlas entry (rig.townClips), next
// byte the tool (townKit), upper half a normalized gesture clock.
const IDLE: u32 = 0;
pub(crate) const TALK: u32 = 1;
pub(crate) const EXPLAIN: u32 = 2;
pub(crate) const LISTEN: u32 = 3;
pub(crate) const WRAP: u32 = 4;
pub(crate) const OFFER: u32 = 5;
pub(crate) const INSPECT: u32 = 6;
const ASK: u32 = 7;
const HAWK: u32 = 8;
const KNOCK: u32 = 9;
const COLLECT: u32 = 10;
pub(crate) const CHOP: u32 = 11;
pub(crate) const SWEEP: u32 = 12;
pub(crate) const TEA: u32 = 13;
const SALUTE: u32 = 14;
pub(crate) const READ: u32 = 15;

const BASKET: u32 = 1;
const PARCEL: u32 = 2;
const BOOKS: u32 = 3;
const NEWS: u32 = 4;
const POST: u32 = 5;
pub(crate) const BROOM: u32 = 6;
const FRUIT: u32 = 7;
const CASE: u32 = 8;
const KEYS: u32 = 9;
const GUIDE: u32 = 10;
const CLEAVER: u32 = 11;
pub(crate) const CUP: u32 = 12;

type Point = (i32, i32);
const fn man(trade: u32) -> u32 {
    trade * 8 + 2
}
const fn woman(trade: u32) -> u32 {
    trade * 8 + 6
}
const STUDENT: u32 = UNDERGRADUATE * 8 + 1;
const READER: u32 = UNDERGRADUATE * 8 + 5;

#[derive(Clone, Copy)]
struct Person {
    id: u32,
    cut: u32,
    item: u32,
}

fn person(id: u32, cut: u32, item: u32) -> Person {
    Person { id, cut, item }
}

struct Street<'a> {
    city: &'a City,
    t: u64,
    emit: &'a mut dyn FnMut(Pose),
}

pub(crate) fn gesture(id: u32, task: u32, item: u32, age: u64) -> u32 {
    let span = match task {
        cooper::STIR..=cooper::PUNCH => cooper::period(id, task),
        SET_DOWN | TAKE => HZ,
        SEATED_SIP | STAND_SIP => 4 * HZ,
        PULL | EAGLE_PULL | ROEBUCK_PULL | CAPE_PULL => DRAW,
        WIPE => 5 * HZ,
        KNOCK => HZ,
        CHOP => 3 * HZ / 2,
        SWEEP => 2 * HZ,
        HAWK => 3 * HZ,
        _ => 3 * HZ + (id as u64 * 29) % HZ,
    };
    let phase = ((age % span) * 65536 / span) as u32;
    task | (item << 8) | (phase << 16)
}

impl Street<'_> {
    fn clock(&self, h: u64, m: u64) -> Option<u64> {
        self.t.checked_sub(h * HOUR + m * MIN)
    }

    fn show(&mut self, actor: Person, at: Point, toward: Point, task: u32, age: u64, pace: u32) {
        if self.city.clear(at.0, at.1, 220) {
            self.on_deck(actor, at, toward, task, age, pace, 0);
        }
    }

    // Fitted occupants of the chairs and settles sit inside their furniture's
    // walking obstruction. Keep the same deck lookup as for the street.
    fn on_deck(
        &mut self,
        actor: Person,
        at: Point,
        toward: Point,
        task: u32,
        age: u64,
        pace: u32,
        seat_mm: i32,
    ) {
        if let Some(floor) = self.floor(at) {
            self.pose_at(actor, at, toward, task, age, pace, floor, seat_mm);
        }
    }

    fn floor(&self, (x, z): Point) -> Option<i32> {
        let [_, _, base] = self.city.ground(x, z, 5000, false)?;
        Some(self.city.deck(x, z, base, true).ok()?.unwrap_or(base))
    }

    fn pose_at(
        &mut self,
        actor: Person,
        at: Point,
        toward: Point,
        task: u32,
        age: u64,
        pace: u32,
        floor_mm: i32,
        seat_mm: i32,
    ) {
        let (x, z) = at;
        let (dx, dz) = direction((toward.0 - x) * 100, (toward.1 - z) * 100);
        let Person { id, cut, item } = actor;
        let mut variant = (id * 19 + id / 3) % VARIANTS;
        if cut / 8 == SHOP {
            variant |= 1;
        } // white trade apron
        if cut == STUDENT {
            variant &= !1;
        } // commoner's gown
        let style = BASE + cut * VARIANTS + variant;
        let hand =
            item != 0 && task < SEATED_SIP && !matches!(task, READ | HAWK | SWEEP | CHOP | TEA);
        (self.emit)(Pose {
            id: FIRST + id,
            kind: kind::TOWNSPERSON,
            x,
            z,
            y: floor_mm + if seat_mm == 0 { 0 } else { seat_mm - 467 },
            dx,
            dz,
            speed: pace as i32,
            travel: (age * pace as u64 / HZ) as i32,
            flags: bits::pack_outfit(style)
                | bits::pack_pace(pace.max(950))
                | bits::pack_prop(hand as u32),
            action: gesture(id, task, item, age),
            ..Pose::default()
        });
    }

    fn stand(&mut self, actor: Person, at: Point, toward: Point, task: u32, age: u64) {
        self.show(actor, at, toward, task, age, 0)
    }

    // A walk returns elapsed ticks at the far end. The same clock can
    // then drive both ends of a conversation or an exchange of goods.
    fn walk(&mut self, actor: Person, route: &[Point], age: u64, pace: u32) -> Option<u64> {
        self.walk_on(actor, route, age, pace, None)
    }

    // A route on an upper floor passes above the street obstacles.
    fn walk_on(
        &mut self,
        actor: Person,
        route: &[Point],
        age: u64,
        pace: u32,
        floor: Option<i32>,
    ) -> Option<u64> {
        let mut distance = age * pace as u64 / HZ;
        for leg in route.windows(2) {
            let [a, b] = [leg[0], leg[1]];
            let (x, z) = (b.0 - a.0, b.1 - a.1);
            let len = crate::distance(x, z) as u64;
            if distance < len {
                let step = |d| (d as i64 * distance as i64 / len as i64) as i32;
                let p = (a.0 + step(x), a.1 + step(z));
                let toward = (p.0 + x, p.1 + z);
                if let Some(y) = floor {
                    let task = cooper::carrying(actor.item);
                    self.pose_at(actor, p, toward, task, age, pace, y, 0);
                } else {
                    self.show(actor, p, toward, IDLE, age, pace);
                }
                return None;
            }
            distance -= len;
        }
        Some(distance * HZ / pace as u64)
    }

    fn pair(&mut self, a: Person, p: Point, b: Person, q: Point, age: u64) {
        let (l, r) = match age / HZ % 23 {
            0..=4 => (ASK, LISTEN),
            5..=11 => (LISTEN, EXPLAIN),
            12..=15 => (TALK, LISTEN),
            16..=20 => (LISTEN, TALK),
            _ => (IDLE, IDLE),
        };
        self.stand(a, p, q, l, age);
        self.stand(b, q, p, r, age + HZ / 3);
    }
}

// The four avenues and stalls use marketSurvey.marketGrid, -0.217 rad.
// Stay inside the strip between the back of each trestle and the rack.
// Station 14 and the counter opposite Clark's have cutting blocks at
// their centres (marketStalls.js). The sale itself is illustrative.
fn market(u: i32, v: i32) -> Point {
    let turn = |x, z| ((976547_i64 * x as i64 + 215301_i64 * z as i64) / 1_000_000) as i32;
    (411350 + turn(u, v - 35000), 276500 + turn(v - 35000, -u))
}

fn trade(s: &mut Street) {
    if !(5 * HOUR + 30 * MIN..19 * HOUR + 30 * MIN).contains(&s.t) {
        return;
    }
    // Aisle, side, bay centre, outgoing purchase. The other bays remain
    // unstaffed, including the shallow eastern row and glazed shops.
    let counters = [
        (-17800, 1, -39320, PARCEL),
        (-17800, -1, -26760, FRUIT),
        (-17800, 1, -19070, FRUIT),
        (-17800, -1, -11390, FRUIT),
        (-17800, 1, 7360, CLEAVER),
        (-17800, -1, 18840, FRUIT),
        (-4250, -1, -40110, PARCEL),
        (-4250, -1, -26760, FRUIT),
        (-4250, 1, -16390, FRUIT),
        (-4250, -1, -11390, PARCEL),
        (-4250, -1, 2150, PARCEL),
        (-4250, -1, 7360, PARCEL),
        (-4250, 1, 9810, CLEAVER),
        (-4250, -1, 13100, PARCEL),
        (-4250, 1, 17570, PARCEL),
        (9400, -1, -39540, FRUIT),
        (9400, 1, -27760, PARCEL),
        (9400, 1, -16390, PARCEL),
        (9400, -1, 10100, PARCEL),
        (9400, -1, 17040, PARCEL),
        (21400, -1, -40660, FRUIT),
        (21400, -1, -16390, PARCEL),
        (21400, -1, 17040, FRUIT),
    ];
    for (i, (x, d, v, goods)) in counters.into_iter().enumerate() {
        let id = i as u32;
        let t = s.t + i as u64 * 37 * HZ;
        if s.t < 5 * HOUR + (30 + 7 * i as u64 % 43) * MIN
            || s.t > 18 * HOUR + (19 + 11 * i as u64 % 70) * MIN
        {
            continue;
        }
        let seller = market(x + d * 3980, v);
        let customer = market(x + d * 1450, v);
        let role = if goods == FRUIT && i % 3 != 0 {
            woman(SHOP)
        } else {
            man(SHOP)
        };
        let mut task = if t / HZ % 21 < 13 { WRAP } else { IDLE };
        let mut age = t;
        let mut item = 0;
        if goods == CLEAVER {
            if t / HZ % 27 < 9 {
                task = CHOP;
                age = t % (27 * HZ);
                item = CLEAVER;
            }
        } else if (6 * HOUR..18 * HOUR + 10 * MIN).contains(&s.t) {
            let period = (141 + i as u64 % 7 * 3) * HZ;
            let cycle = t % period;
            let start = s.t - cycle;
            let busy =
                (8 * HOUR..13 * HOUR).contains(&start) || (15 * HOUR..17 * HOUR).contains(&start);
            if !busy && (t / period + i as u64) % 2 == 0 {
                s.stand(person(id, role, item), seller, customer, task, age);
                continue;
            }
            let cut = match (i as u64 + t / period) % 5 {
                0 => man(TOWN),
                1 => woman(SERVICE),
                2 => woman(RURAL),
                3 => man(SERVICE),
                _ => woman(TOWN),
            };
            let shopper = person(40 + id, cut, if goods == FRUIT { BASKET } else { 0 });
            // Leave the upright hamper opposite Clark's and the stair
            // entirely clear, crossing its waist on the eastern track.
            let lane = |z| {
                let side = if x == -4250 {
                    260 + 175 * (i as i32 % 3)
                } else {
                    d * (360 + 135 * (i as i32 % 3))
                };
                market(x + side, z)
            };
            let entry = lane(-46300 - x * 35 / 100);
            let exit = lane(28100);
            let pace = 955 + 49 * ((id + (t / period) as u32) % 7);
            if let Some(wait) = s.walk(shopper, &[entry, lane(v - 1710), customer], cycle, pace) {
                if wait < 25 * HZ {
                    let (them, us) = match wait / HZ {
                        0..=4 => (INSPECT, LISTEN),
                        5..=8 => (ASK, LISTEN),
                        9..=14 => (LISTEN, OFFER),
                        15..=20 => (INSPECT, WRAP),
                        _ => (TALK, OFFER),
                    };
                    task = us;
                    age = wait;
                    let item = if wait >= 23 * HZ { goods } else { shopper.item };
                    s.stand(Person { item, ..shopper }, customer, seller, them, wait);
                } else {
                    s.walk(
                        Person {
                            item: goods,
                            ..shopper
                        },
                        &[customer, lane(v + 1710), exit],
                        wait - 25 * HZ,
                        pace + 60,
                    );
                }
            }
        }
        s.stand(person(id, role, item), seller, customer, task, age);
    }
    // A porter takes the long passage serving the butchers.
    let t = s.t % (119 * HZ);
    s.walk(
        person(70, man(MANUAL), PARCEL),
        &[market(-4270, -43800), market(-4270, 26700)],
        t,
        1360,
    );
}

// St Anne's, Nettleship Library history I–II. The Clarendon lending
// window and 16 Ship Street are distinct destinations. The upper rooms
// are off-stage. Follow the surveyed pedestrian links round the Turl.
fn readers(s: &mut Street) {
    const ROUTE: &[Point] = &[
        (548160, 25740),
        (544990, 12850),
        (536050, 20170),
        (510860, 31810),
        (502140, 37860),
        (497260, 42930),
        (487230, 49000),
        (451880, 60420),
        (433130, 65530),
        (412310, 70060),
        (419510, 95200),
        (413710, 104120),
        (390790, 111310),
    ];
    for (i, (h, m)) in [(12, 11), (12, 39), (13, 2), (13, 16)]
        .into_iter()
        .enumerate()
    {
        for j in 0..2 {
            let door = if j == 0 {
                (392670, 110620)
            } else {
                (391950, 110900)
            };
            let reader = person(100 + 2 * i as u32 + j, READER, BOOKS);
            if let Some(t) = s.clock(h, m).and_then(|t| t.checked_sub(j as u64 * HZ))
                && t < 4 * MIN
                && let Some(t) = s.walk(reader, ROUTE, t, 1380)
                && let Some(wait) = s.walk(reader, &[ROUTE[ROUTE.len() - 1], door], t, 1050)
                && wait < 4 * HZ
            {
                s.stand(
                    reader,
                    door,
                    (392480, 110040),
                    if j == 0 { KNOCK } else { IDLE },
                    wait,
                );
            }
        }
    }
}

// The small Victorian Market box survives at the north court. Kelly's
// Directory 1899 supplies a precedent for repeated collections. Follow
// Market Street into the hall, out by the High and on to the GPO wicket.
fn post(s: &mut Street) {
    const ROUTE: &[Point] = &[
        (432250, 173300),
        (431500, 173260),
        (429110, 175460),
        (419620, 179720),
        (416420, 180470),
        (414680, 181390),
        (406940, 186090),
        (402940, 186510),
        (403110, 188500),
        (388930, 196780),
        (391500, 206200),
        (400350, 246340),
        (405670, 270480),
        (405300, 275070),
        (409910, 295890),
        (388440, 300940),
        (363050, 307140),
        (364250, 321330),
        (353880, 323800),
        (333630, 337260),
        (337650, 347700),
        (345190, 370010),
        (357710, 402040),
        (360750, 411600),
        (366970, 426090),
        (369260, 431380),
        (370220, 437060),
        (368470, 438500),
    ];
    for (h, m) in [(8, 25), (11, 35), (14, 40), (17, 15), (19, 55)] {
        if let Some(t) = s.clock(h, m)
            && t < 6 * MIN
        {
            let clerk = person(110, man(RAILWAY), POST);
            if t < 11 * HZ {
                s.stand(
                    clerk,
                    ROUTE[0],
                    (432250, 174090),
                    if t < 4 * HZ { COLLECT } else { INSPECT },
                    t,
                );
            } else if let Some(wait) = s.walk(clerk, ROUTE, t - 11 * HZ, 1410)
                && wait < 4 * HZ
            {
                s.stand(clerk, (368470, 438500), (367830, 438710), COLLECT, wait);
            }
        }
    }
}

// Alden's Oxford Guide (1903), trades and advertisements. A parcel
// from 35 Cornmarket to the Mitre is a possible commission. The two
// sides of the handover have a single owner even after a clock jump.
fn commission(s: &mut Street) {
    const ROUTE: &[Point] = &[
        (256850, 124940),
        (257440, 124510),
        (264050, 145640),
        (275080, 149600),
        (278920, 156640),
        (302710, 217600),
        (309930, 232780),
        (315270, 250240),
        (316720, 251430),
        (317390, 256430),
        (332270, 300990),
        (335240, 307570),
        (339620, 309510),
        (345580, 310640),
        (359730, 308020),
        (393130, 299520),
        (434500, 290470),
        (445100, 287900),
    ];
    let t = s.t % (17 * MIN);
    let messenger = person(112, MANUAL * 8 + 1, PARCEL);
    let shop = (255900, 124000);
    let door = (446200, 286850);
    let mut accepted = false;
    let mut sent = false;
    if t < 12 * HZ {
        s.stand(
            Person {
                item: 0,
                ..messenger
            },
            ROUTE[0],
            shop,
            LISTEN,
            t,
        );
        sent = true;
    } else if let Some(wait) = s.walk(messenger, ROUTE, t - 12 * HZ, 1470)
        && wait < 14 * HZ
    {
        accepted = wait >= 8 * HZ;
        s.stand(
            Person {
                item: if accepted { 0 } else { PARCEL },
                ..messenger
            },
            *ROUTE.last().unwrap(),
            door,
            if accepted { SALUTE } else { OFFER },
            wait,
        );
    }
    s.stand(
        person(113, man(SHOP), if sent { PARCEL } else { 0 }),
        shop,
        ROUTE[0],
        if sent {
            OFFER
        } else if t / HZ % 24 < 13 {
            INSPECT
        } else {
            IDLE
        },
        t,
    );
    s.stand(
        person(114, man(SERVICE), if accepted { PARCEL } else { 0 }),
        door,
        *ROUTE.last().unwrap(),
        if accepted { TALK } else { IDLE },
        t,
    );
}

fn gates(s: &mut Street, wet: bool) {
    let hour = s.t / HOUR;
    // A quiet side of each opening for the porter. Keep the walk down
    // the middle free. A late arrival at Merton knocks after Tom.
    for (i, (lodge, caller)) in [
        ((365220, 49100), (365800, 50100)),   // Balliol
        ((431730, 135800), (430300, 135900)), // Exeter
        ((411000, 514500), (409900, 514600)), // Christ Church
        ((711750, 392900), (710400, 393000)), // Merton
    ]
    .into_iter()
    .enumerate()
    {
        let id = 120 + 2 * i as u32;
        let t = s.t + 91 * i as u64 * HZ;
        let visit = (9..17).contains(&hour) && !wet;
        let late = i == 3 && s.t >= 21 * HOUR + 5 * MIN;
        let cycle = t
            % ((if visit {
                137
            } else if late {
                417
            } else {
                253
            }) * HZ);
        let (mut task, mut item) = (IDLE, KEYS);
        if cycle < 40 * HZ {
            let visitor = if visit {
                person(id + 1, man(AFFLUENT), GUIDE)
            } else if i == 3 && hour < 12 {
                person(id + 1, man(MANUAL), PARCEL)
            } else {
                person(id + 1, STUDENT, BOOKS)
            };
            let action = match cycle / HZ {
                0..=2 if late => KNOCK,
                0..=7 if visit => READ,
                0..=7 => IDLE,
                8..=14 => {
                    task = LISTEN;
                    ASK
                }
                15..=24 => {
                    task = EXPLAIN;
                    LISTEN
                }
                25..=32 if visitor.item == PARCEL => {
                    task = INSPECT;
                    OFFER
                }
                33.. if visitor.item == PARCEL => {
                    task = TALK;
                    item = PARCEL;
                    SALUTE
                }
                _ => {
                    task = SALUTE;
                    TALK
                }
            };
            let hand = if item == PARCEL { 0 } else { visitor.item };
            s.stand(
                Person {
                    item: hand,
                    ..visitor
                },
                caller,
                lodge,
                action,
                cycle,
            );
        }
        s.stand(person(id, man(SERVICE), item), lodge, caller, task, t);
    }
}

fn street(s: &mut Street, wet: bool) {
    let hour = s.t / HOUR;
    let t = s.t;
    // Oxford Chronicle 25 July 1885, Broad Street cabmen's shelter.
    // Wait at the door in the canted east end, between the traffic lanes.
    if (6..22).contains(&hour) {
        let a = (391500, 60200);
        let b = (392500, 60500);
        if t / HZ % 89 < 51 {
            s.pair(
                person(130, man(SERVICE), 0),
                a,
                person(131, man(MANUAL), 0),
                b,
                t,
            );
        } else {
            s.stand(person(130, man(SERVICE), CUP), a, b, TEA, t);
        }
    }
    if (6..20).contains(&hour) {
        // Passenger waiting at Queen's and another on the High.
        for (i, (p, q)) in [
            ((791200, 244900), (790000, 238220)),
            ((415000, 309500), (414000, 303000)),
        ]
        .into_iter()
        .enumerate()
        {
            let age = t + 32 * i as u64 * HZ;
            if age / HZ % 119 < 77 {
                s.stand(
                    person(
                        132 + i as u32,
                        if i == 0 { man(CLERK) } else { woman(TOWN) },
                        CASE,
                    ),
                    p,
                    q,
                    if age / HZ % 119 >= 73 { SALUTE } else { IDLE },
                    age,
                );
            }
        }
    }
    if (6..9).contains(&hour) || (17..21).contains(&hour) {
        // Mackenzie, Sinister Street II, VII. A paperboy's calls in
        // the evening crowd. The match and paper are left unspecified.
        for (i, (p, q)) in [
            ((323400, 318500), (333000, 323000)),
            ((399000, 42000), (401000, 54000)),
        ]
        .into_iter()
        .enumerate()
        {
            let age = t + 9 * i as u64 * HZ;
            s.stand(
                person(134 + i as u32, MANUAL * 8, NEWS),
                p,
                q,
                if age / HZ % 29 < 6 { HAWK } else { IDLE },
                age % (29 * HZ),
            );
        }
    }
    if (6..9).contains(&hour) || (17..19).contains(&hour) {
        for (i, (p, q)) in [
            ((254700, 120300), (256300, 120000)),
            ((441000, 288300), (441250, 289300)),
            ((386000, 198000), (385000, 198500)),
        ]
        .into_iter()
        .enumerate()
        {
            let age = t + i as u64 * 231 * HZ;
            if age / HZ % 401 < 118 && !wet && (i != 2 || t / HZ % 177 >= 89) {
                s.stand(person(136 + i as u32, man(SHOP), BROOM), p, q, SWEEP, age);
            }
        }
    }
    if (7..19).contains(&hour) {
        commission(s);
    }
    if (6..12).contains(&hour) && t / HZ % 177 < 89 {
        s.pair(
            person(140, man(SHOP), PARCEL),
            (386000, 198000),
            person(141, woman(SERVICE), BASKET),
            (385000, 198500),
            t,
        );
    }
    if (9..18).contains(&hour) && !wet {
        let a = (317500, 317600);
        let b = (318000, 318500);
        if t / HZ % 109 < 39 {
            s.stand(
                person(142, man(AFFLUENT), GUIDE),
                a,
                (309280, 321060),
                READ,
                t,
            );
            s.stand(
                person(143, woman(AFFLUENT), 0),
                b,
                (309280, 321060),
                IDLE,
                t,
            );
        } else if t / HZ % 109 < 72 {
            s.pair(
                person(142, man(AFFLUENT), GUIDE),
                a,
                person(143, woman(AFFLUENT), 0),
                b,
                t,
            );
        }
    }
    if (17..20).contains(&hour) {
        let t = t % (107 * HZ);
        s.walk(
            person(144, STUDENT, 0),
            &[(258830, 128940), (270050, 165420), (282540, 201850)],
            t,
            970,
        );
        s.walk(
            person(145, STUDENT, 0),
            &[(258140, 129170), (269360, 165650), (281850, 202080)],
            t,
            970,
        );
    }
    if let Some(t) = s.clock(18, 55)
        && t < 3 * MIN
    {
        let student = person(146, STUDENT, BOOKS);
        let start = (446580, 186020);
        if t < 36 * HZ {
            s.stand(student, start, (447650, 185650), INSPECT, t);
        } else {
            s.walk(
                student,
                &[
                    start,
                    (445110, 181710),
                    (443070, 177550),
                    (434330, 148200),
                    (432820, 143140),
                    (430960, 138190),
                    (430310, 135560),
                    (431800, 134650),
                    (440970, 131980),
                ],
                t - 36 * HZ,
                1940,
            );
        }
    }
}

pub(super) fn poses(city: &City, tick: u64, wet: bool, mut emit: impl FnMut(Pose)) {
    let mut s = Street {
        city,
        t: tick % DAY,
        emit: &mut emit,
    };
    // The beer engines remain part of the bars after closing.
    pubs::poses(&mut s);
    roebuck::poses(&mut s);
    randolph::poses(&mut s);
    if s.t < 5 * HOUR + 30 * MIN || s.t >= 23 * HOUR {
        return;
    }
    trade(&mut s);
    street(&mut s, wet);
    post(&mut s);
    readers(&mut s);
    if s.t >= 6 * HOUR {
        gates(&mut s, wet);
    }
}
