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
// coordinates, with negative z going into the hotel. Both closed rooms
// are visible through real glazing. Keep the drive x=3305..6355 empty.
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
            2,
            hotel(PUMP),
            hotel(FACING),
            self.floor,
            round.checked_sub(PULL_AT).filter(|_| open),
        );
        if !open {
            return;
        }
        let lunch = (11 * 60 + 45..14 * 60).contains(&minute);
        let evening = (17 * 60..22 * 60 + 12).contains(&minute);
        let occupied = lunch || evening || minute % 60 < 32;
        self.order(round, clock / (10 * MIN));
        if !occupied {
            return;
        }

        // Two commercial visitors on the stools turn a little towards
        // each other. The third place remains free most of the day.
        let pair = (lunch || evening) && minute % 60 < 47;
        let left = person(261, man(CLERK), ALE);
        let right = person(262, man(AFFLUENT), TANKARD);
        let age = t % (37 * HZ);
        let (a, b) = match age / HZ {
            0..=3 => (SEATED_SIP, SEATED_TALK),
            4..=9 | 26..=30 => (SEATED_LISTEN, SEATED_TALK),
            10..=15 | 20..=25 => (SEATED_TALK, SEATED_LISTEN),
            16..=19 => (SEATED_TALK, SEATED_SIP),
            _ => (SEATED_LISTEN, SEATED_LISTEN),
        };
        self.at(
            left,
            (-7572, -1364),
            (-7244, -2358),
            STOOL,
            if pair || a == SEATED_SIP {
                a
            } else {
                SEATED_LISTEN
            },
            age,
        );
        if pair {
            self.at(right, (-6721, -1364), (-7083, -2358), STOOL, b, age);
        }
        if evening && (12..41).contains(&(minute % 60)) {
            let age = (t + 11 * HZ) % (43 * HZ);
            let task = if age < 4 * HZ {
                SEATED_SIP
            } else {
                SEATED_LISTEN
            };
            self.at(
                person(263, man(TOWN), ALE),
                (-5870, -1364),
                (-6382, -2430),
                STOOL,
                task,
                age,
            );
        }
    }

    fn order(&mut self, t: u64, serial: u64) {
        // Second of the four pulls. At rest the hand reaches 145 mm
        // to his right and 490 forward to (-7455,-2387). The measure
        // underneath the short brass spout is 208 mm nearer to him.
        let (filling, full) = measure(serial);
        let end = (-5460, -2889);
        let visitor = (-5460, -1739);
        let server = |item| person(260, man(SHOP), item);
        let guest = |item| person(268, man(TOWN), item);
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
        let door = (-4280, -4071);
        let corner = (-4480, -1739);
        let drink = (t + 17 * HZ) % (53 * HZ);
        match second {
            0..=1 => self.cross(guest(0), door, corner, t, 2 * HZ),
            2 => self.cross(guest(0), corner, visitor, t - 2 * HZ, HZ),
            3..=5 => self.at(guest(0), visitor, end, 0, ASK, t),
            6..=18 => self.at(guest(0), visitor, end, 0, LISTEN, t),
            19 => self.at(guest(full), visitor, end, 0, TAKE, t),
            20..=201 => {
                let task = match drink / HZ {
                    0..=3 => STAND_SIP,
                    11..=18 => STAND_TALK,
                    _ => STAND_LISTEN,
                };
                self.at(guest(full), visitor, end, 0, task, drink);
            }
            202 => self.cross(guest(0), visitor, corner, t - 202 * HZ, HZ),
            203..=204 => self.cross(guest(0), corner, door, t - 203 * HZ, 2 * HZ),
            _ => {}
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

    // Furniture stands inside the same footprint that keeps pedestrians
    // out. Only interpolate along the known clear strips between it.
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
    let Some([_, _, base]) = s.city.ground(318400, 252550, 5000, false) else {
        return;
    };
    let mut rooms = Rooms {
        street: s,
        floor: base + 148,
    };
    rooms.bar(minute);
    if (7 * 60..22 * 60 + 30).contains(&minute) {
        rooms.coffee(minute);
        rooms.reception(minute);
    }
}
