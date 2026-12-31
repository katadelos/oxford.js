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

// Furniture positions and appointment times live here alongside the
// keeper's clock. The population chooses who is free to attend.
pub(crate) struct Booking {
    pub name: &'static str,
    pub route: Vec<Point>,
    pub seat: i32,
    pub facing: Point,
    pub start: u64,
    pub end: u64,
    pub order: Option<(u64, u64)>,
    pub side: u32,
}

fn distance(a: Point, b: Point) -> u64 {
    crate::distance(b.0 - a.0, b.1 - a.1) as u64
}

impl Booking {
    fn length(&self, pavement: Point) -> u64 {
        distance(pavement, self.route[0])
            + self
                .route
                .windows(2)
                .map(|w| distance(w[0], w[1]))
                .sum::<u64>()
    }

    pub(crate) fn duration(&self, pavement: Point, pace: u16) -> u64 {
        (self.length(pavement) * HZ).div_ceil(u64::from(pace.min(1180)))
    }

    fn company(&self, t: u64) -> (u32, u32, u64) {
        if let Some((take, serial)) = self.order {
            let full = measure(serial).1;
            if t < take {
                let task = match (take - t) / HZ {
                    11..=14 => ASK,
                    0..=10 => LISTEN,
                    _ => IDLE,
                };
                return (task, 0, t);
            }
            if t < take + HZ {
                return (TAKE, full, t - take);
            }
            let beat = (t - take - HZ) % ((79 + serial % 14) * HZ);
            return match beat / HZ {
                2..=5 | 24..=30 | 45..=47 => (STAND_TALK, full, beat),
                12..=15 => (STAND_SIP, full, beat - 12 * HZ),
                _ => (STAND_LISTEN, full, beat),
            };
        }
        // Share a clock between both sides of a conversation. The
        // listener gets a chance to finish a mouthful before replying.
        // Pair clock has the same phase at both seats, different at the next table.
        let seat = self.route.last().unwrap();
        let centre = (seat.0 + self.facing.0).unsigned_abs();
        let beat = (t + u64::from(centre % 104) * HZ) % (104 * HZ);
        let speak = match beat / HZ {
            0..=6 | 16..=21 | 35..=37 | 49..=58 | 69..=71 | 84..=90 => self.side == 0,
            8..=14 | 23..=32 | 40..=46 | 61..=67 | 77..=82 | 93..=102 => self.side == 1,
            _ => false,
        };
        let sip = if self.side == 0 { 24 } else { 53 } * HZ;
        let (task, age) = if (sip..sip + 4 * HZ).contains(&beat) {
            (
                if self.seat == 0 {
                    STAND_SIP
                } else {
                    SEATED_SIP
                },
                beat - sip,
            )
        } else if speak {
            (
                if self.seat == 0 {
                    STAND_TALK
                } else {
                    SEATED_TALK
                },
                beat,
            )
        } else {
            (
                if self.seat == 0 {
                    STAND_LISTEN
                } else {
                    SEATED_LISTEN
                },
                beat,
            )
        };
        let item = if (self.start / MIN + u64::from(self.side)) % 3 == 0 {
            TANKARD
        } else {
            ALE
        };
        (task, item, age)
    }

    pub(crate) fn pose(
        &self,
        city: &City,
        id: u32,
        pavement: Point,
        pace: u16,
        tick: u64,
        elapsed: u64,
        left: u64,
    ) -> Option<Pose> {
        let speed = u64::from(pace.min(1180));
        let mut d = elapsed.min(left) * speed / HZ;
        let outbound = left < elapsed;
        let mut position = pavement;
        let mut facing = self.facing;
        let mut walking = false;
        for &end in &self.route {
            let length = distance(position, end);
            if d < length {
                let dx = end.0 - position.0;
                let dz = end.1 - position.1;
                let step = |v| (v as i64 * d as i64 / length as i64) as i32;
                position = (position.0 + step(dx), position.1 + step(dz));
                let sign = if outbound { -1 } else { 1 };
                facing = (position.0 + sign * dx, position.1 + sign * dz);
                walking = true;
                break;
            }
            d -= length;
            position = end;
        }
        let (x, z) = position;
        let base = city.ground(x, z, 5000, false)?[2];
        let floor = city.deck(x, z, base, true).ok()?.unwrap_or(base);
        let (dx, dz) = direction((facing.0 - x) * 100, (facing.1 - z) * 100);
        let (task, item, age) = if walking {
            (IDLE, 0, elapsed)
        } else {
            self.company(tick % DAY)
        };
        let seat = if !walking && self.seat != 0 {
            self.seat - 467
        } else {
            0
        };
        let travel = if outbound {
            self.length(pavement).saturating_sub(left * speed / HZ)
        } else {
            elapsed * speed / HZ
        };
        Some(Pose {
            id,
            kind: kind::TOWNSPERSON,
            x,
            z,
            y: floor + seat,
            dx,
            dz,
            speed: if walking { speed as i32 } else { 0 },
            travel: if walking { travel as i32 } else { 0 },
            flags: bits::pack_pace(speed as u32),
            action: gesture(id, task, item, age),
            parent: 0,
        })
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
    let order = *bar.approach.last().unwrap();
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
}

fn counter(out: &mut Vec<Booking>, bar: Bar, name: &'static str) {
    let cycle = bar.interval * MIN;
    let opening = if bar.pump == EAGLE_PULL {
        9 * HOUR + 25 * MIN
    } else {
        9 * HOUR
    };
    let mut start = (19 * HOUR + 15 * MIN) % cycle;
    while start < 23 * HOUR {
        let serial = start / cycle;
        let drinking = 5 * MIN + (serial * 41 % 149) * HZ;
        if start >= opening && start + drinking + 15 * HZ < 23 * HOUR {
            out.push(Booking {
                name,
                route: bar.approach.to_vec(),
                seat: 0,
                facing: bar.serve,
                start: start + 8 * HZ,
                end: start + drinking,
                order: Some((start + 22 * HZ, serial)),
                side: 0,
            });
        }
        start += cycle;
    }
}

// No. 49. 1911 census, Kate Kempson, 63, Hall's beer retailer.
// https://oxfordhistory.org.uk/stgiles/tour/west/48_49_eagle.html
// Insall, 49–51 St Giles (2024), pp.49,62,66–67. The front parlours
// have separate fires. Service from the third parlour and its outshut
// follows the reconstruction in eagleInteriorBar, not a dated bar plan.
fn beerhouse() -> Bar {
    // The central handpull is 88 mm behind the lip of the west hatch.
    // Align the wrist with it, following the .16 skew of Wellington Place.
    let [apron, sill, lobby] = eagle_entry();
    Bar {
        keeper: person(200, woman(SHOP) + 1, 0),
        approach: [apron, sill, lobby, eagle(-2980, -3510), eagle(-2945, -5326)],
        serve: eagle(-1795, -5326),
        at_pump: eagle(-2070, -7179),
        facing: eagle(-3070, -7019),
        pump: EAGLE_PULL,
        interval: 17,
    }
}

fn eagle_entry() -> [Point; 3] {
    [eagle(-2980, 1080), eagle(-2980, 0), eagle(-2980, -2670)]
}

// No. 12. 1911 census: Albert Price's household included a barmaid
// and his adult daughter Lilian, described as a beer maker.
// https://oxfordhistory.org.uk/stgiles/tour/east/12_13_lamb.html
// Keep visitors in No.12. The partitions, two smoke rooms and short
// counter are projected back from SJCA BUNDLE12/210A (1935–36).
fn inn(t: u64) -> Bar {
    let keeper = if t < 16 * HOUR { 230 } else { 237 };
    let [apron, arch, lane, sill] = lamb_entry(-8951);
    Bar {
        keeper: person(keeper, woman(SHOP), 0),
        approach: [apron, arch, lane, sill, lamb(-1695, -8951)],
        serve: lamb(-2845, -8951),
        at_pump: lamb(-3570, -8420),
        facing: lamb(-4570, -8420),
        pump: PULL,
        interval: 13,
    }
}

// The two doors from the coachway lead either side of the boxed stair.
fn lamb_entry(z: i32) -> [Point; 4] {
    [lamb(2720, 850), lamb(2720, 0), lamb(2720, z), lamb(1200, z)]
}

// Licensing (Consolidation) Act 1910, Sixth Schedule 1B. Town weekday
// closing hours 23:00–06:00. The smaller attendance windows are staged.
pub(super) fn poses(s: &mut Street) {
    serve(s, beerhouse());
    serve(s, inn(s.t));
}

fn table(
    out: &mut Vec<Booking>,
    name: &'static str,
    aisle: &[Point],
    pair: [(&[Point], i32); 2],
    windows: &[(u64, u64)],
) {
    let clock = |hhmm| hhmm / 100 * HOUR + hhmm % 100 * MIN;
    for &(from, until) in windows {
        for (i, &(path, seat)) in pair.iter().enumerate() {
            let side = i as u32;
            let stagger = if i == 0 {
                0
            } else {
                51 + (from * 17 + until) % 106
            };
            let early = if i == 0 {
                0
            } else {
                41 + (from + until * 11) % 182
            };
            out.push(Booking {
                name,
                route: aisle.iter().chain(path).copied().collect(),
                seat,
                facing: *pair[1 - i].0.last().unwrap(),
                start: clock(from) + stagger * HZ,
                end: clock(until) - early * HZ,
                order: None,
                side,
            });
        }
    }
}

pub(crate) fn bookings() -> &'static [Booking] {
    static PLACES: std::sync::OnceLock<Vec<Booking>> = std::sync::OnceLock::new();
    PLACES.get_or_init(appointments)
}

fn appointments() -> Vec<Booking> {
    let mut out = Vec::new();
    let eagle_name = "Eagle and Child";
    let lamb_name = "Lamb and Flag";
    counter(&mut out, beerhouse(), eagle_name);
    counter(&mut out, inn(0), lamb_name);
    // Pass the two short lobby screens at their open returns. Approach
    // the settles from an end, leaving the trestle in front of the knees.
    let e = eagle_entry();
    table(
        &mut out,
        eagle_name,
        &e,
        [
            (
                &[
                    // Turn between the projecting hearth and the loose
                    // chair before sliding round the end of the table.
                    eagle(-4540, -2670),
                    eagle(-4560, -1580),
                    eagle(-4800, -1390),
                    eagle(-5200, -1350),
                    eagle(-5200, -610),
                    eagle(-4645, -551),
                ],
                468,
            ),
            (&[eagle(-4080, -2670), eagle(-3954, -1684)], 475),
        ],
        &[(1110, 1257), (1451, 1544), (1712, 1956), (2035, 2223)],
    );
    table(
        &mut out,
        eagle_name,
        &e,
        [
            (
                &[
                    eagle(-1860, -2670),
                    eagle(-2110, -1460),
                    eagle(-2110, -620),
                    eagle(-1564, -551),
                ],
                468,
            ),
            (&[eagle(-1640, -2670), eagle(-1365, -3634)], 475),
        ],
        &[(1234, 1405), (1640, 1757), (1853, 2052)],
    );
    let crush: Vec<_> = e
        .into_iter()
        .chain([
            eagle(-3240, -4010),
            eagle(-3460, -4750),
            eagle(-3460, -5540),
            eagle(-3370, -6230),
            eagle(-3540, -7720),
        ])
        .collect();
    table(
        &mut out,
        eagle_name,
        &crush,
        [
            (
                &[
                    eagle(-4440, -8410),
                    eagle(-4970, -8780),
                    eagle(-4970, -9790),
                    eagle(-4330, -9886),
                ],
                468,
            ),
            (&[eagle(-4610, -7170)], 0),
        ],
        &[(1003, 1107), (1256, 1331), (1826, 2020), (2105, 2247)],
    );

    let front: Vec<_> = lamb_entry(-5430)
        .into_iter()
        .chain([lamb(-740, -5430), lamb(-740, -4680), lamb(-1480, -2890)])
        .collect();
    table(
        &mut out,
        lamb_name,
        &front,
        [
            (&[lamb(-1150, -1940), lamb(-1103, -1049)], 476),
            (&[lamb(-330, -1780), lamb(360, -1067)], 476),
        ],
        &[(1120, 1310), (1512, 1601), (1751, 2004), (2059, 2227)],
    );
    table(
        &mut out,
        lamb_name,
        &front,
        [
            (
                &[lamb(-2290, -2510), lamb(-3520, -2510), lamb(-3932, -1467)],
                454,
            ),
            (&[lamb(-2150, -1470), lamb(-2650, -1467)], 476),
        ],
        &[(934, 1031), (1208, 1345), (1642, 1841), (1905, 2117)],
    );
    table(
        &mut out,
        lamb_name,
        &front,
        [
            (
                &[lamb(-2290, -2510), lamb(-3520, -2510), lamb(-3932, -3541)],
                454,
            ),
            (&[lamb(-2150, -3520), lamb(-2650, -3541)], 476),
        ],
        &[(1253, 1410), (1822, 1940), (2014, 2157)],
    );
    let back: Vec<_> = lamb_entry(-8951)
        .into_iter()
        .chain([lamb(-790, -8951), lamb(-790, -10082), lamb(-860, -10620)])
        .collect();
    table(
        &mut out,
        lamb_name,
        &back,
        [
            (
                &[
                    lamb(-1510, -10500),
                    lamb(-3470, -10490),
                    lamb(-3628, -11310),
                ],
                454,
            ),
            (&[lamb(-1830, -10780), lamb(-2391, -11300)], 476),
        ],
        &[(1147, 1222), (1353, 1435), (1739, 1949), (2021, 2250)],
    );
    let kitchen: Vec<_> = back
        .into_iter()
        .chain([lamb(-870, -14850), lamb(-1420, -15010)])
        .collect();
    table(
        &mut out,
        lamb_name,
        &kitchen,
        [
            (&[lamb(-3500, -15090), lamb(-3628, -16263)], 454),
            (&[lamb(-1830, -15900), lamb(-2403, -16300)], 476),
        ],
        &[(1243, 1345), (1552, 1701), (1917, 2117)],
    );
    super::roebuck::customers(&mut out);
    out
}
