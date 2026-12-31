//! Roebuck Hotel, Cornmarket, 1908. The sale notice in Jackson's Oxford
//! Journal (26 August 1854) puts the bar and commercial room left of
//! the drive and the coffee room right. The Roebuck Tap by the market
//! was a separate establishment. Both the 1901 and 1911 census returns
//! list a bookkeeper, waiters and porters in the Draytons' household.
//! https://www.oxfordhistory.org.uk/cornmarket/east/08_10_roebuck.html
//! The later partitioning, customers, shifts and transactions are staged.
use super::*;

const PUMP: Point = (-7310, -2877);
const FACING: Point = (-7310, -1364);
const PULL_AT: u64 = 11 * HZ;
const TEACUP: u32 = 17;
const CHAIR: i32 = 507;
const STOOL: i32 = 740;

// cornmarketEast.js, run(314.8,242.6,322,262.5). Use roebuckSaloon.js
// coordinates, with negative z going into the hotel. The bar is reached
// through reception, behind the short partition left of the desk.
fn hotel((x, z): Point) -> Point {
    let c = 340225_i64;
    let s = 940344_i64;
    let u = i64::from(x);
    let v = i64::from(z);
    (
        318400 + ((c * u - s * v) / 1000000) as i32,
        252550 + ((s * u + c * v) / 1000000) as i32,
    )
}

// The bar has no street door. Turn out of the drive, pass in front
// of the hotel desk and round the end of the screen at (-3796,-3356).
pub(super) fn customers(out: &mut Vec<Booking>) {
    let approach = [
        (4830, 1480),
        (4830, -3260),
        (3920, -3470),
        (2500, -3470),
        // Pass on the carpet side of the porter at (-2190,-3680)
        // before turning behind the screen's projecting end post.
        (-2350, -2870),
        (-3020, -3330),
        (-3400, -3910),
        (-4280, -3890),
        (-4480, -1739),
    ];
    let mut visit = |at: Point, facing, start: u64, end: u64, order: Option<(u64, u64)>, side| {
        let mut route: Vec<_> = approach.into_iter().map(hotel).collect();
        if order.is_none() {
            // Reach a stool from the window side, behind the other guests.
            route.extend([(-4680, -710), (at.0, -710)].map(hotel));
        }
        route.push(hotel(at));
        out.push(Booking {
            name: "Roebuck",
            keeper: false,
            route,
            seat: if order.is_some() { 0 } else { STOOL },
            facing: hotel(facing),
            start,
            end,
            order,
            side,
        });
    };
    for serial in 65..135 {
        let clock = serial * 10 * MIN - 12 * HZ;
        visit(
            (-5460, -1739),
            (-5460, -2889),
            clock + 3 * HZ,
            clock + 202 * HZ,
            Some((clock + 19 * HZ, serial)),
            0,
        );
    }
    // Overlapping visits leave time for a second round and for a
    // neighbour to arrive mid-conversation. Stagger the narrow turns.
    for (start, end) in [
        (661, 695),
        (707, 784),
        (803, 845),
        (917, 943),
        (1027, 1098),
        (1106, 1153),
        (1162, 1264),
        (1275, 1332),
    ] {
        visit(
            (-7572, -1364),
            (-7244, -2358),
            start * MIN,
            end * MIN,
            None,
            0,
        );
        visit(
            (-6721, -1364),
            (-7083, -2358),
            (start + 3) * MIN,
            (end - 4) * MIN,
            None,
            1,
        );
    }
    for (start, end) in [(727, 753), (1083, 1121), (1157, 1202), (1221, 1311)] {
        visit(
            (-5870, -1364),
            (-6382, -2430),
            start * MIN,
            end * MIN,
            None,
            0,
        );
    }
}

struct Rooms<'a, 'b> {
    street: &'a mut Street<'b>,
    floor: i32,
}

impl Rooms<'_, '_> {
    fn at(&mut self, p: Person, point: Point, facing: Point, seat: i32, task: u32, age: u64) {
        self.street.pose_at(
            p,
            hotel(point),
            hotel(facing),
            task,
            age,
            0,
            self.floor,
            seat,
        );
    }

    fn bar(&mut self, minute: u64) {
        let t = self.street.t;
        let clock = t + 12 * HZ;
        let round = clock % (10 * MIN);
        // Count by the time of the draw. Don't call a customer forward
        // twelve seconds before the bar closes and cut a stroke in half.
        let open = minute >= 10 * 60 + 45 && clock < 22 * HOUR + 30 * MIN;
        self.street.engine(
            Engine::Roebuck,
            hotel(PUMP),
            hotel(FACING),
            self.floor,
            round.checked_sub(PULL_AT).filter(|_| open),
        );
        if !open {
            return;
        }
        self.order(round, clock / (10 * MIN));
    }

    fn order(&mut self, t: u64, serial: u64) {
        // Second of the four pulls. At rest the hand reaches 145 mm
        // to his right and 490 forward to (-7455,-2387). The measure
        // underneath the short brass spout is 208 mm nearer to him.
        let (filling, full) = measure(serial);
        let end = (-5460, -2889);
        let visitor = (-5460, -1739);
        let server = |item| person(260, man(SHOP), item);
        let second = t / HZ;
        let wiping = t % (67 * HZ);
        match second {
            9..=10 => self.cross(server(0), end, PUMP, t - 9 * HZ, 2 * HZ),
            11..=15 => self.at(server(filling), PUMP, FACING, 0, ROEBUCK_PULL, t - PULL_AT),
            16..=17 if t < 17 * HZ + HZ / 2 => {
                self.cross(server(full), PUMP, end, t - 16 * HZ, 3 * HZ / 2)
            }
            17 => self.at(server(full), end, visitor, 0, STAFF_IDLE, t),
            // Allow half a second to turn. The two grips meet .575 m
            // from each side, on the clear counter beyond the bottle.
            18 => self.at(server(full), end, visitor, 0, SET_DOWN, t),
            23..=27 => self.at(server(TOWEL), end, visitor, 0, WIPE, t - 23 * HZ),
            5..=8 | 44..=50 => self.at(server(0), end, visitor, 0, TALK, t),
            30.. if wiping < 5 * HZ => self.at(server(TOWEL), end, visitor, 0, WIPE, wiping),
            _ => self.at(server(0), end, visitor, 0, STAFF_IDLE, t),
        }
    }

    fn coffee(&mut self, minute: u64) {
        let t = self.street.t;
        let meals = (7 * 60 + 15..10 * 60).contains(&minute)
            || (11 * 60 + 41..14 * 60 + 8).contains(&minute)
            || (15 * 60 + 18..18 * 60).contains(&minute)
            || (19 * 60..20 * 60 + 46).contains(&minute);
        // Front table has a teapot and *both* cups set. Only one
        // setting at the book table has a cup on its saucer.
        let front = meals && minute % 60 < 49;
        if front {
            let (a, b) = match t / HZ % 29 {
                0..=7 | 24.. => (SEATED_LISTEN, SEATED_TALK),
                10..=20 => (SEATED_TALK, SEATED_LISTEN),
                _ => (SEATED_LISTEN, SEATED_LISTEN),
            };
            self.at(
                person(264, woman(AFFLUENT), 0),
                (7736, -1241),
                (8366, -1402),
                CHAIR,
                a,
                t,
            );
            self.at(
                person(265, woman(TOWN), 0),
                (9024, -1425),
                (8394, -1265),
                CHAIR,
                b,
                t + HZ,
            );
        }
        if (17..56).contains(&(minute % 60)) && minute < 21 * 60 {
            let age = (t + 9 * HZ) % (41 * HZ);
            let task = if age < 4 * HZ {
                SEATED_SIP
            } else {
                SEATED_LISTEN
            };
            self.at(
                person(266, man(CLERK), TEACUP),
                (8167, -3677),
                (8788, -3485),
                CHAIR,
                task,
                age,
            );
        }
        if front {
            // Attend the buffet, then the two guests by the window.
            // Run down the strip north of the chairs, clear of the door.
            let age = t % (71 * HZ);
            let waiter = person(267, man(SERVICE), 0);
            let buffet = (7200, -4520);
            let table = (7030, -1990);
            match age / HZ {
                0..=3 => self.cross(waiter, buffet, table, age, 4 * HZ),
                4..=18 => {
                    let task = if age < 9 * HZ { ASK } else { LISTEN };
                    self.at(waiter, table, (8310, -1315), 0, task, age);
                }
                19..=22 => self.cross(waiter, table, buffet, age - 19 * HZ, 4 * HZ),
                _ => self.at(waiter, buffet, (8065, -5230), 0, INSPECT, t),
            }
        }
    }

    // Keep staff on the clear strips between fittings.
    fn cross(&mut self, p: Person, a: Point, b: Point, age: u64, duration: u64) {
        let (x, z) = (b.0 - a.0, b.1 - a.1);
        let scale = |d| d * age as i32 / duration as i32;
        let at = (a.0 + scale(x), a.1 + scale(z));
        let ahead = (at.0 + x, at.1 + z);
        let pace = (crate::distance(x, z) as u64 * HZ / duration) as u32;
        let task = if matches!(p.item, ALE | TANKARD) {
            STAFF_IDLE
        } else {
            IDLE
        };
        self.street
            .pose_at(p, hotel(at), hotel(ahead), task, age, pace, self.floor, 0);
    }

    fn reception(&mut self, minute: u64) {
        let t = self.street.t;
        let age = t % (293 * HZ);
        let ledger = (-540, -5068);
        let visitor = (-381, -3580);
        let clerk = person(269, woman(CLERK), 0);
        if age < 68 * HZ {
            let (task, guest) = match age / HZ {
                0..=8 => (LISTEN, ASK),
                9..=23 | 54..=61 => (EXPLAIN, LISTEN),
                24..=40 => (INSPECT, IDLE),
                41..=45 => (OFFER, COLLECT),
                _ => (LISTEN, TALK),
            };
            self.at(clerk, ledger, visitor, 0, task, age);
            self.at(
                person(270, man(AFFLUENT), CASE),
                visitor,
                ledger,
                0,
                guest,
                age,
            );
        } else {
            self.at(clerk, ledger, (-548, -4411), 0, INSPECT, t);
        }
        // The chair backs on the sash. The open register is on the
        // sloping writing surface facing into the room.
        if minute % 60 < 42 && minute < 20 * 60 + 45 {
            self.at(
                person(271, man(CLERK), 0),
                (-2103, -430),
                (-2008, -1073),
                CHAIR,
                SEATED_LISTEN,
                t,
            );
        }
        // A porter can pass behind the partition, which ends at
        // (-3796,-3356), without crossing either the desk or the bar.
        let porter = person(272, man(SERVICE), KEYS);
        let start = (-2190, -3680);
        let end = (-5570, -4280);
        // Keep this path out of the approach to the bar as the guest
        // reaches the end of the partition on either leg of a round.
        let visit = (t + 76 * HZ) % (2 * MIN);
        match visit / HZ {
            0..=2 => self.cross(porter, start, end, visit, 3 * HZ),
            3..=17 => self.at(porter, end, (-7310, -2877), 0, TALK, visit),
            18..=20 => self.cross(porter, end, start, visit - 18 * HZ, 3 * HZ),
            _ => self.at(porter, start, ledger, 0, IDLE, t),
        }
    }
}

pub(super) fn poses(s: &mut Street) {
    let minute = s.t / MIN;
    let (x, z) = hotel(PUMP);
    let Some([_, _, floor]) = s.city.ground(x, z, 5000, false) else {
        return;
    };
    let mut rooms = Rooms { street: s, floor };
    rooms.bar(minute);
    if (7 * 60..22 * 60 + 30).contains(&minute) {
        rooms.coffee(minute);
        rooms.reception(minute);
    }
}
