//! The public rooms. Dates and reconstruction notes accompany each house.
//! Company, shifts, stock and orders staged.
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
pub(super) const CAPE_PULL: u32 = 42;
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

// Each engine has its own handle. Several houses share a pattern of brasswork.
#[derive(Clone, Copy)]
pub(super) enum Engine {
    Lamb = 0,
    Eagle = 1,
    Roebuck = 2,
    Cape = 3,
    Wheatsheaf = 4,
    Bear,
    Turf,
    WhiteHorse,
    Farmers,
    KingsArms,
    Plough,
    Crown,
    Coach,
    StarGarter,
    Maidenhead,
    MarketVaults,
    Plumbers,
    Bookbinders,
    CastleHotel,
    Blenheim,
    Chequers,
    GoldenCross,
}

impl Engine {
    fn opening(self) -> u64 {
        match self {
            Self::Eagle => 9 * HOUR + 25 * MIN,
            Self::Cape => 6 * HOUR + 45 * MIN,
            Self::Wheatsheaf => wheatsheaf::OPEN,
            Self::Bear => bear::OPEN,
            Self::Turf => turf::OPEN,
            Self::WhiteHorse => white_horse::OPEN,
            Self::Farmers => farmers::OPEN,
            Self::KingsArms => kings_arms::OPEN,
            Self::Plough => plough::OPEN,
            Self::Crown => crown_inn::OPEN,
            Self::Coach => coach_horses::OPEN,
            Self::StarGarter => star_garter::OPEN,
            Self::Maidenhead => maidenhead::OPEN,
            Self::MarketVaults => market_vaults::OPEN,
            Self::Plumbers => plumbers::OPEN,
            Self::Bookbinders => bookbinders::OPEN,
            Self::CastleHotel => castle_hotel::OPEN,
            Self::Blenheim => royal_blenheim::OPEN,
            Self::Chequers => chequers::OPEN,
            Self::GoldenCross => golden_cross::OPEN,
            _ => 9 * HOUR,
        }
    }
    fn pull(self) -> u32 {
        match self {
            Self::Lamb => PULL,
            Self::Eagle => EAGLE_PULL,
            Self::Cape => CAPE_PULL,
            _ => ROEBUCK_PULL,
        }
    }

    fn id(self) -> u32 {
        // Preserve the five original handle identities. Allocate further
        // fittings downwards from the end of the town range, away from
        // the player-facing cast (including the Randolph at 280).
        match self {
            Self::Lamb | Self::Eagle | Self::Roebuck | Self::Cape | Self::Wheatsheaf => {
                FIRST + 273 + self as u32
            }
            _ => crate::protocol::entity::BELL - 1 - (self as u32 - Self::Bear as u32),
        }
    }
}

const CAPE: &str = "Cape of Good Hope";
const HOUSES: [(&str, fn() -> Bar); 19] = [
    (CAPE, cape_bar),
    (wheatsheaf::HOUSE, wheatsheaf::bar),
    (bear::HOUSE, bear::bar),
    (turf::HOUSE, turf::bar),
    (white_horse::HOUSE, white_horse::bar),
    (farmers::HOUSE, farmers::bar),
    (kings_arms::HOUSE, kings_arms::bar),
    (plough::HOUSE, plough::bar),
    (crown_inn::HOUSE, crown_inn::bar),
    (coach_horses::HOUSE, coach_horses::bar),
    (star_garter::HOUSE, star_garter::bar),
    (maidenhead::HOUSE, maidenhead::bar),
    (market_vaults::HOUSE, market_vaults::bar),
    (plumbers::HOUSE, plumbers::bar),
    (bookbinders::HOUSE, bookbinders::bar),
    (castle_hotel::HOUSE, castle_hotel::bar),
    (royal_blenheim::HOUSE, royal_blenheim::bar),
    (chequers::HOUSE, chequers::bar),
    (golden_cross::HOUSE, golden_cross::bar),
];

// A handle stays in its house after closing. Only a keeper at that
// particular spindle can move it, even when the same fit occurs nearby.
#[derive(Default)]
pub(crate) struct Handles([u32; HOUSES.len()]);

impl Handles {
    pub(crate) fn observe(&mut self, booking: &Booking, p: Pose) {
        if let Some(i) = booking.house() {
            let bar = HOUSES[i].1();
            if p.action & 255 == bar.engine.pull() && (p.x, p.z) == bar.at_pump {
                self.0[i] = p.action >> 16;
            }
        }
    }

    pub(crate) fn poses(self, city: &City) -> impl Iterator<Item = Pose> + '_ {
        HOUSES
            .into_iter()
            .zip(self.0)
            .filter_map(move |((_, build), phase)| {
                let bar = build();
                let floor = bar.floor(city)?;
                Some(lever(bar.engine, bar.at_pump, bar.facing, floor, phase))
            })
    }
}

fn lever(engine: Engine, at: Point, facing: Point, y: i32, action: u32) -> Pose {
    let (x, z) = at;
    let (dx, dz) = direction((facing.0 - x) * 100, (facing.1 - z) * 100);
    Pose {
        id: engine.id(),
        kind: kind::BEER_ENGINE,
        x,
        y,
        z,
        dx,
        dz,
        action,
        flags: match engine {
            Engine::Lamb | Engine::Eagle | Engine::Cape => engine as u32,
            _ => Engine::Roebuck as u32,
        },
        ..Pose::default()
    }
}

impl Street<'_> {
    // A fitting stays in the room even when there is no one at the bar.
    // Use the keeper's frame and exactly the same stroke clock.
    pub(super) fn engine(
        &mut self,
        engine: Engine,
        at: Point,
        facing: Point,
        y: i32,
        elapsed: Option<u64>,
    ) {
        let action = elapsed
            .filter(|&age| age < DRAW)
            .map_or(0, |age| (age * 65536 / DRAW) as u32);
        (self.emit)(lever(engine, at, facing, y, action));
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
    pub keeper: bool,
}

fn distance(a: Point, b: Point) -> u64 {
    crate::distance(b.0 - a.0, b.1 - a.1) as u64
}

impl Booking {
    fn house(&self) -> Option<usize> {
        HOUSES.iter().position(|(name, _)| self.name == *name)
    }

    pub(crate) fn resident_bar(&self) -> bool {
        self.at_counter() && self.house().is_some()
    }

    // Keep the served pair associated until the keeper has returned
    // the glassware. The customer's own appointment still ends on time.
    pub(crate) fn clearance(&self) -> u64 {
        if self.name == chequers::HOUSE {
            27 * HZ
        } else {
            0
        }
    }

    // Keep households' established appointments when more houses open
    // on the same streets. Within a group, visit entrances in survey order.
    pub(crate) fn allocation_group(&self) -> u8 {
        match self.name {
            CAPE | wheatsheaf::HOUSE => 0,
            bear::HOUSE
            | turf::HOUSE
            | white_horse::HOUSE
            | farmers::HOUSE
            | kings_arms::HOUSE
            | plough::HOUSE => 1,
            chequers::HOUSE | chequers::KITCHEN | chequers::ROOMS => 3,
            golden_cross::HOUSE
            | golden_cross::DINING
            | golden_cross::OFFICE
            | golden_cross::KITCHEN
            | golden_cross::PORTER
            | golden_cross::NORTH
            | golden_cross::SOUTH => 4,
            _ if self.house().is_some() => 2,
            _ => 0,
        }
    }

    pub(crate) fn in_yard(&self) -> bool {
        matches!(
            self.name,
            wheatsheaf::HOUSE
                | wheatsheaf::LODGE
                | wheatsheaf::KITCHEN
                | wheatsheaf::OFFICE
                | wheatsheaf::ATTIC
        )
    }

    pub(crate) fn lodge(&self) -> bool {
        self.name == wheatsheaf::LODGE
    }

    pub(crate) fn staff(&self) -> bool {
        self.keeper
            || matches!(
                self.name,
                chequers::KITCHEN
                    | golden_cross::OFFICE
                    | golden_cross::KITCHEN
                    | golden_cross::PORTER
            )
    }

    pub(crate) fn drinking(&self) -> bool {
        // The Castle was a temperance hotel. Its pump serves soft drinks.
        !self.staff()
            && !matches!(
                self.name,
                wheatsheaf::LODGE
                    | wheatsheaf::KITCHEN
                    | wheatsheaf::OFFICE
                    | wheatsheaf::ATTIC
                    | chequers::KITCHEN
                    | chequers::ROOMS
                    | golden_cross::NORTH
                    | golden_cross::SOUTH
                    | golden_cross::DINING
                    | castle_hotel::HOUSE
            )
    }

    fn floor(&self, city: &City, at: Point, leg: usize) -> Option<i32> {
        if matches!(
            self.name,
            golden_cross::NORTH | golden_cross::SOUTH | golden_cross::DINING
        ) {
            return golden_cross::height(city, at, leg, self.name);
        }
        if matches!(self.name, chequers::HOUSE | chequers::ROOMS) {
            return chequers::height(city, at, leg, self.name);
        }
        if self.in_yard() {
            return wheatsheaf::height(city, at, leg, self.name);
        }
        let (x, z) = at;
        let base = city.ground(x, z, 5000, false)?[2];
        Some(city.deck(x, z, base, true).ok()?.unwrap_or(base))
    }

    // Pump, spout and exchange point are fixed in the room. The hands
    // of both people at the counter use the corresponding full-size rig.
    pub(crate) fn at_counter(&self) -> bool {
        self.keeper || self.order.is_some()
    }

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
        if matches!(
            self.name,
            wheatsheaf::KITCHEN | chequers::KITCHEN | golden_cross::KITCHEN
        ) {
            let age = t % (31 * HZ);
            return if age < 6 * HZ {
                (WIPE, TOWEL, age)
            } else {
                (STAFF_IDLE, 0, age)
            };
        }
        if self.name == golden_cross::PORTER {
            return (SWEEP, BROOM, t);
        }
        if self.name == golden_cross::OFFICE {
            return if t % (47 * HZ) < 21 * HZ {
                (READ, BOOKS, t)
            } else {
                (STAFF_IDLE, 0, t)
            };
        }
        if matches!(
            self.name,
            chequers::ROOMS | golden_cross::NORTH | golden_cross::SOUTH
        ) {
            return (READ, BOOKS, t);
        }
        if matches!(self.name, wheatsheaf::OFFICE | wheatsheaf::ATTIC) {
            return (SEATED_LISTEN, 0, t);
        }
        if self.lodge() {
            return wheatsheaf::meeting(t, self.side);
        }
        if let Some((take, serial)) = self.order {
            let full = measure(serial).1;
            if t < take {
                let remaining = take - t;
                if self.name == chequers::HOUSE && remaining > 10 * HZ && remaining <= 12 * HZ {
                    return (OFFER, 0, 12 * HZ - remaining);
                }
                let task = match remaining / HZ {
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
        if self.name == golden_cross::DINING {
            return (if speak { SEATED_TALK } else { SEATED_LISTEN }, 0, beat);
        }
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
        served: bool,
    ) -> Option<Pose> {
        let speed = u64::from(pace.min(1180));
        let mut d = elapsed.min(left) * speed / HZ;
        let outbound = left < elapsed;
        let mut position = pavement;
        let mut facing = self.facing;
        let mut leg = self.route.len();
        for (i, &end) in self.route.iter().enumerate() {
            let length = distance(position, end);
            if d < length {
                let dx = end.0 - position.0;
                let dz = end.1 - position.1;
                let step = |v| (v as i64 * d as i64 / length as i64) as i32;
                position = (position.0 + step(dx), position.1 + step(dz));
                let sign = if outbound { -1 } else { 1 };
                facing = (position.0 + sign * dx, position.1 + sign * dz);
                leg = i;
                break;
            }
            d -= length;
            position = end;
        }
        let walking = leg < self.route.len();
        if self.keeper && !walking {
            let bar = HOUSES[self.house()?].1();
            let job = duty(&bar, tick % DAY, id, served);
            let (x, z) = job.at;
            let (dx, dz) = direction((job.toward.0 - x) * 100, (job.toward.1 - z) * 100);
            return Some(Pose {
                id,
                kind: kind::TOWNSPERSON,
                x,
                z,
                dx,
                dz,
                y: bar.floor(city)?,
                speed: job.pace as i32,
                travel: (job.age * u64::from(job.pace) / HZ) as i32,
                flags: bits::pack_pace(job.pace.max(950)),
                action: gesture(id, job.task, job.item, job.age),
                ..Pose::default()
            });
        }
        let (x, z) = position;
        let floor = self.floor(city, position, leg)?;
        let (dx, dz) = direction((facing.0 - x) * 100, (facing.1 - z) * 100);
        let (task, item, age) = if walking {
            let item = match self.name {
                golden_cross::NORTH | golden_cross::SOUTH => CASE,
                golden_cross::PORTER => BROOM,
                _ => 0,
            };
            (IDLE, item, elapsed)
        } else if self.order.is_some() && !served {
            (LISTEN, 0, elapsed)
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
            ..Pose::default()
        })
    }
}

pub(super) struct Bar {
    // The last point faces the server directly across the counter.
    pub(super) approach: [Point; 5],
    pub(super) serve: Point,
    pub(super) at_pump: Point,
    pub(super) facing: Point,
    pub(super) engine: Engine,
    pub(super) interval: u64,
}

struct Duty {
    at: Point,
    toward: Point,
    task: u32,
    item: u32,
    age: u64,
    pace: u32,
}

impl Bar {
    fn floor(&self, city: &City) -> Option<i32> {
        if matches!(self.engine, Engine::Wheatsheaf) {
            return wheatsheaf::height(city, self.at_pump, 2, wheatsheaf::HOUSE);
        }
        let (x, z) = self.at_pump;
        let base = city.ground(x, z, 5000, false)?[2];
        Some(city.deck(x, z, base, true).ok()?.unwrap_or(base))
    }

    fn takes_order(&self, start: u64, drinking: u64) -> bool {
        start >= self.engine.opening()
            && start + drinking + 15 * HZ < 23 * HOUR
            && (!matches!(self.engine, Engine::Wheatsheaf) || wheatsheaf::round(start))
    }
}

// Each resident keeper and the two St Giles servers use the same sequence.
// Only the employer decides when a particular keeper is here.
fn duty(bar: &Bar, time: u64, id: u32, served: bool) -> Duty {
    let order = *bar.approach.last().unwrap();
    // Independent rounds with a common service at 19:15.
    let cycle = bar.interval * MIN;
    let round = (time + cycle - (19 * HOUR + 15 * MIN) % cycle) % cycle;
    let start = time.saturating_sub(round);
    let serial = (start / cycle) as u32;
    let drinking = 5 * MIN + (serial as u64 * 41 % 149) * HZ;
    let (filling, full) = measure(serial.into());
    let t = if served && bar.takes_order(start, drinking) {
        round
    } else {
        cycle
    };
    if matches!(bar.engine, Engine::Chequers) {
        // The customer offers payment before the keeper turns to draw.
        if (10 * HZ..12 * HZ).contains(&t) {
            return Duty {
                at: bar.serve,
                toward: order,
                task: COLLECT,
                item: 0,
                age: t - 10 * HZ,
                pace: 0,
            };
        }
        // Return used glassware through the opening in the service screen.
        // The keeper remains the same resident throughout the round.
        let clear = drinking + 8 * HZ;
        if (clear..clear + 19 * HZ).contains(&t) {
            let elapsed = t - clear;
            let shelf = chequers::inn(-6610, -3700);
            let stock = chequers::inn(-6610, -2803);
            let station = |at, toward, task, item, age| Duty {
                at,
                toward,
                task,
                item,
                age,
                pace: 0,
            };
            let walk = |a: Point, b: Point, age: u64, item| {
                let delta = |v: i32| (v as i64 * age as i64 / (3 * HZ) as i64) as i32;
                let at = (a.0 + delta(b.0 - a.0), a.1 + delta(b.1 - a.1));
                Duty {
                    at,
                    toward: b,
                    age,
                    task: STAFF_IDLE,
                    item,
                    pace: crate::distance(b.0 - a.0, b.1 - a.1) as u32 / 3,
                }
            };
            return match elapsed / HZ {
                0 => station(bar.serve, order, TAKE, filling, elapsed),
                1..=3 => walk(bar.serve, shelf, elapsed - HZ, filling),
                4 => station(shelf, stock, SET_DOWN, filling, elapsed - 4 * HZ),
                5..=10 => station(shelf, stock, WIPE, TOWEL, elapsed - 5 * HZ),
                11 => station(shelf, stock, TAKE, FILL_GLASS, elapsed - 11 * HZ),
                12..=14 => walk(shelf, bar.serve, elapsed - 12 * HZ, FILL_GLASS),
                15 => station(
                    bar.serve,
                    bar.facing,
                    SET_DOWN,
                    FILL_GLASS,
                    elapsed - 15 * HZ,
                ),
                _ => station(bar.serve, order, WIPE, TOWEL, elapsed - 16 * HZ),
            };
        }
    }
    let (x, z) = bar.serve;
    let (dx, dz) = (bar.at_pump.0 - x, bar.at_pump.1 - z);
    let length = crate::distance(dx, dz) as u64;
    let walk = length * HZ / 790;
    let arrive = 13 * HZ;
    let leave = arrive + DRAW;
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
        Duty {
            at,
            toward,
            task: STAFF_IDLE,
            item,
            age,
            pace: 790,
        }
    } else if (arrive..leave).contains(&t) {
        Duty {
            at: bar.at_pump,
            toward: bar.facing,
            item: filling,
            age: t - arrive,
            pace: 0,
            task: bar.engine.pull(),
        }
    } else {
        let wiping = (time + id as u64 * HZ) % (53 * HZ);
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
        Duty {
            at: bar.serve,
            toward: order,
            task,
            item,
            age,
            pace: 0,
        }
    }
}

fn serve(s: &mut Street, bar: Bar, keeper: Person) {
    let Some(floor) = s.floor(bar.at_pump) else {
        return;
    };
    let d = duty(&bar, s.t, keeper.id, true);
    let draw = matches!(d.task, PULL | EAGLE_PULL).then_some(d.age);
    s.engine(bar.engine, bar.at_pump, bar.facing, floor, draw);
    if s.t >= bar.engine.opening() && s.t < 23 * HOUR {
        s.on_deck(
            Person {
                item: d.item,
                ..keeper
            },
            d.at,
            d.toward,
            d.task,
            d.age,
            d.pace,
            0,
        );
    }
}

pub(super) fn counter(out: &mut Vec<Booking>, bar: Bar, name: &'static str) {
    let cycle = bar.interval * MIN;
    let mut start = (19 * HOUR + 15 * MIN) % cycle;
    while start < 23 * HOUR {
        let serial = start / cycle;
        let drinking = 5 * MIN + (serial * 41 % 149) * HZ;
        if bar.takes_order(start, drinking) {
            out.push(Booking {
                name,
                route: bar.approach.to_vec(),
                seat: 0,
                facing: bar.serve,
                start: start + 8 * HZ,
                end: start + drinking,
                order: Some((start + 22 * HZ, serial)),
                side: 0,
                keeper: false,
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
        approach: [apron, sill, lobby, eagle(-2980, -3510), eagle(-2945, -5326)],
        serve: eagle(-1795, -5326),
        at_pump: eagle(-2070, -7179),
        facing: eagle(-3070, -7019),
        engine: Engine::Eagle,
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
fn inn() -> Bar {
    let [apron, arch, lane, sill] = lamb_entry(-8951);
    Bar {
        approach: [apron, arch, lane, sill, lamb(-1695, -8951)],
        serve: lamb(-2845, -8951),
        at_pump: lamb(-3570, -8420),
        facing: lamb(-4570, -8420),
        engine: Engine::Lamb,
        interval: 13,
    }
}

// The two doors from the coachway lead either side of the boxed stair.
fn lamb_entry(z: i32) -> [Point; 4] {
    [lamb(2720, 850), lamb(2720, 0), lamb(2720, z), lamb(1200, z)]
}

// src/survey/cape.js, millimetres in the bow window frame. The working
// bearing on the dresser is 145 mm to the keeper's right, with the
// centre of the exchange 575 mm from either side of the counter.
fn cape(x: i32, z: i32) -> Point {
    let turn = |a, b| ((-616460_i64 * a as i64 - 787386_i64 * b as i64) / 1_000_000) as i32;
    (1289990 + turn(x, z), 559327 + turn(z, -x))
}

fn iffley_door() -> [Point; 3] {
    [(1287731, 562888), (1288930, 562835), (1290178, 562780)]
}

fn cape_bar() -> Bar {
    let [apron, sill, lobby] = iffley_door();
    Bar {
        approach: [apron, sill, lobby, cape(1220, -3420), cape(720, -4980)],
        serve: cape(720, -6130),
        // Third spindle at +85 mm, 145 mm to the right of the keeper.
        at_pump: cape(-60, -6830),
        facing: cape(-60, -7830),
        engine: Engine::Cape,
        interval: 16,
    }
}

// Licensing (Consolidation) Act 1910, Sixth Schedule 1B. Town weekday
// closing hours 23:00–06:00. The smaller attendance windows are staged.
pub(super) fn poses(s: &mut Street) {
    serve(s, beerhouse(), person(200, woman(SHOP) + 1, 0));
    let relief = if s.t < 16 * HOUR { 230 } else { 237 };
    serve(s, inn(), person(relief, woman(SHOP), 0));
}

pub(super) fn table(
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
                keeper: false,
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
    counter(&mut out, inn(), lamb_name);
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
    let name = CAPE;
    let bar = cape_bar();
    // An inferred weekday rota. Keep the window tables in use on the
    // morning walk to work. Both changes of keeper fall between rounds.
    for (start, end) in [
        (bar.engine.opening(), 9 * HOUR + 49 * MIN),
        (9 * HOUR + 53 * MIN, 15 * HOUR + 56 * MIN),
        (16 * HOUR, 23 * HOUR),
    ] {
        let mut route = iffley_door().to_vec();
        route.extend([
            cape(2470, -3380),
            cape(3080, -4700),
            cape(3160, -5550),
            cape(3090, -6280),
            bar.serve,
        ]);
        out.push(Booking {
            name,
            route,
            seat: 0,
            facing: bar.approach[4],
            start,
            end,
            order: None,
            side: 0,
            keeper: true,
        });
    }
    counter(&mut out, bar, name);
    // Arrive by the door on the same side as the table. Approach the
    // far chair between the end of the bar and the round table edge.
    let cowley = [(1292734, 556475), (1292865, 557668), (1293001, 558910)];
    for (side, door, times) in [
        (
            -1,
            cowley,
            [
                (652, 724),
                (841, 917),
                (1034, 1132),
                (1210, 1328),
                (1703, 1932),
                (2021, 2215),
            ],
        ),
        (
            1,
            iffley_door(),
            [
                (737, 838),
                (914, 1018),
                (1142, 1251),
                (1448, 1604),
                (1834, 2018),
                (2110, 2240),
            ],
        ),
    ] {
        let aisle = cape(side * 2330, -3380);
        table(
            &mut out,
            name,
            &door,
            [
                (&[aisle, cape(side * 4060, -3640)], 465),
                (
                    &[
                        aisle,
                        cape(side * 2440, -4710),
                        cape(side * 3060, -4970),
                        cape(side * 4060, -5020),
                    ],
                    465,
                ),
            ],
            &times,
        );
    }
    // Behind the dresser the two passages serve different rooms.
    // Take the bench from its open end, the chair from the aisle.
    let parlour: Vec<_> = iffley_door()
        .into_iter()
        .chain([
            cape(2470, -3380),
            cape(3080, -4700),
            cape(3160, -5550),
            cape(3850, -6770),
            cape(3950, -7660),
            cape(3950, -8630),
        ])
        .collect();
    table(
        &mut out,
        name,
        &parlour,
        [
            (&[cape(3230, -8180), cape(2217, -8134)], 466),
            (&[cape(3190, -9570), cape(2217, -9563)], 465),
        ],
        &[(1220, 1347), (1609, 1741), (1855, 2118)],
    );
    let club: Vec<_> = cowley
        .into_iter()
        .chain([
            cape(-2470, -3380),
            cape(-3080, -4700),
            cape(-3160, -5550),
            cape(-3820, -6490),
            cape(-3920, -7660),
            cape(-3920, -8580),
            cape(-2740, -8880),
            cape(-2740, -11580),
            cape(-3800, -12870),
            cape(-3800, -14900),
        ])
        .collect();
    table(
        &mut out,
        name,
        &club,
        [
            (&[cape(-4930, -14980), cape(-5285, -15916)], 466),
            (&[cape(-3480, -15270), cape(-3878, -15916)], 465),
        ],
        &[(1312, 1433), (1742, 1921), (1956, 2132)],
    );
    wheatsheaf::appointments(&mut out);
    bear::appointments(&mut out);
    turf::appointments(&mut out);
    white_horse::appointments(&mut out);
    farmers::appointments(&mut out);
    kings_arms::appointments(&mut out);
    plough::appointments(&mut out);
    crown_inn::appointments(&mut out);
    coach_horses::appointments(&mut out);
    star_garter::appointments(&mut out);
    maidenhead::appointments(&mut out);
    market_vaults::appointments(&mut out);
    plumbers::appointments(&mut out);
    bookbinders::appointments(&mut out);
    castle_hotel::appointments(&mut out);
    royal_blenheim::appointments(&mut out);
    chequers::appointments(&mut out);
    golden_cross::appointments(&mut out);
    out
}
