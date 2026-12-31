//! Randolph Hotel, Beaumont Street, 1908. The hotel's advertisement in
//! Alden's Oxford Guide offers a ladies' coffee room and a night porter.
//! People, hours, visits and gestures are staged. Millimetres in the
//! porch frame of survey/randolph.js, furniture from randolphRooms.js and randolphGuests.js.
use super::*;

const CHAIR: i32 = 507;
const TEACUP: u32 = 17;

fn hotel(x: i32, z: i32) -> Point {
    let project = |a, b| ((-966390_i64 * a as i64 - 257081_i64 * b as i64) / 1000000) as i32;
    (196080 + project(x, z), -23950 + project(z, -x))
}

// Take the level of the final tread, then follow the first-floor
// gallery across the vault. The return trip uses the same waypoints.
fn bedroom(s: &mut Street, guest: Person, age: u64, landing: Point) -> Option<u64> {
    let floor = s.floor(landing)?;
    let rack = hotel(-5450, -5960);
    let case = hotel(-6310, -5960);
    let chair = hotel(-5498, -4414);
    let mut gallery = [
        landing,
        hotel(-1310, -4020),
        hotel(-1310, -8825),
        hotel(-5870, -8825),
        hotel(-5870, -6900),
        hotel(-5450, -6380),
        rack,
    ];
    let mut to_desk = [rack, hotel(-5210, -5160), chair];
    let age = s.walk_on(guest, &gallery, age, 940, Some(floor))?;
    let reader = Person { item: 0, ..guest };
    if age < 7 * HZ {
        s.pose_at(guest, rack, case, INSPECT, age, 0, floor, 0);
        return None;
    }
    let age = s.walk_on(reader, &to_desk, age - 7 * HZ, 765, Some(floor))?;
    if age < 11 * MIN {
        s.pose_at(
            reader,
            chair,
            hotel(-5340, -3784),
            SEATED_LISTEN,
            age,
            0,
            floor,
            CHAIR,
        );
        return None;
    }
    to_desk.reverse();
    let age = s.walk_on(reader, &to_desk, age - 11 * MIN, 765, Some(floor))?;
    if age < 7 * HZ {
        s.pose_at(reader, rack, case, INSPECT, age, 0, floor, 0);
        return None;
    }
    gallery.reverse();
    s.walk_on(guest, &gallery, age - 7 * HZ, 940, Some(floor))
}

// A chamber attendant goes back to the press for linen, then sees to
// the single room. Keep her clear of the guest's door on the passage.
fn linen(s: &mut Street) {
    let Some(floor) = s.floor(hotel(1910, -4020)) else {
        return;
    };
    let maid = person(288, woman(SERVICE), 0);
    let press = hotel(-8620, -8790);
    let bed = hotel(-7690, -6200);
    let basin = hotel(-8700, -4620);
    let mut hall = [press, hotel(-7480, -8825), hotel(-7480, -6660), bed];
    let mut room = [bed, hotel(-7880, -5440), basin];
    let age = s.t % (90 * HZ);
    let Some(age) = s.walk_on(maid, &hall, age, 830, Some(floor)) else {
        return;
    };
    if age < 27 * HZ {
        s.pose_at(maid, bed, hotel(-9006, -6600), INSPECT, age, 0, floor, 0);
        return;
    }
    let Some(age) = s.walk_on(maid, &room, age - 27 * HZ, 760, Some(floor)) else {
        return;
    };
    if age < 28 * HZ {
        s.pose_at(maid, basin, hotel(-9473, -4620), INSPECT, age, 0, floor, 0);
        return;
    }
    room.reverse();
    hall.reverse();
    let Some(age) = s.walk_on(maid, &room, age - 28 * HZ, 760, Some(floor)) else {
        return;
    };
    if let Some(age) = s.walk_on(maid, &hall, age, 830, Some(floor)) {
        s.pose_at(maid, press, hotel(-8620, -9560), INSPECT, age, 0, floor, 0);
    }
}

fn arrivals(s: &mut Street, minute: u64) {
    let register = hotel(3300, -7250);
    let visitor = hotel(1580, -7200);
    let post = hotel(3300, -8530);
    let keys = hotel(3300, -5810);
    let night = !(7 * 60..22 * 60).contains(&minute);
    let clerk = person(if night { 281 } else { 280 }, man(SERVICE), KEYS);
    let t = s.t;
    // Approach from under the carriage canopy. Keep the north end of
    // the carpet free for cases and pass the newel on its east side.
    if !night {
        let guest = person(282, man(AFFLUENT), CASE);
        let age = t % (15 * MIN);
        let mut approach = [hotel(0, 2060), hotel(0, -5080), hotel(781, -6820), visitor];
        let Some(wait) = s.walk(guest, &approach, age, 1070) else {
            s.stand(clerk, register, visitor, IDLE, t);
            return;
        };
        if wait < 63 * HZ {
            let (staff, traveller) = match wait / HZ {
                0..=8 => (LISTEN, ASK),
                9..=21 => (EXPLAIN, LISTEN),
                22..=38 => (INSPECT, IDLE),
                39..=43 => (OFFER, COLLECT),
                44..=54 => (LISTEN, TALK),
                _ => (EXPLAIN, LISTEN),
            };
            s.stand(clerk, register, visitor, staff, wait);
            s.stand(guest, visitor, register, traveller, wait);
            return;
        }
        let mut stairs = [
            visitor,
            hotel(-1230, -8060),
            hotel(-1230, -10440),
            hotel(5110, -10440),
            hotel(5110, -4020),
            hotel(1910, -4020),
        ];
        if let Some(age) = s
            .walk(guest, &stairs, wait - 63 * HZ, 820)
            .and_then(|age| bedroom(s, guest, age, stairs[5]))
        {
            stairs.reverse();
            approach.reverse();
            if let Some(age) = s.walk(guest, &stairs, age, 820) {
                s.walk(guest, &approach, age, 1070);
            }
        }
    }
    // Between arrivals sort letters and check returned keys. At the
    // quarter hour be back at the book even on the late shift.
    let age = t % (3 * MIN);
    match age / HZ {
        120..=121 => {
            s.walk(clerk, &[register, post], age - 120 * HZ, 640);
        }
        122..=136 => s.stand(clerk, post, hotel(4000, -8550), INSPECT, age),
        137..=140 => {
            s.walk(clerk, &[post, keys], age - 137 * HZ, 680);
        }
        141..=151 => s.stand(clerk, keys, hotel(4000, -5850), INSPECT, age),
        152..=153 => {
            s.walk(clerk, &[keys, register], age - 152 * HZ, 720);
        }
        _ => s.stand(clerk, register, visitor, STAFF_IDLE, t),
    }
}

pub(super) fn poses(s: &mut Street) {
    let minute = s.t / MIN;
    arrivals(s, minute);
    if (8 * 60..18 * 60).contains(&minute) {
        linen(s);
    }
    if !(7 * 60..22 * 60).contains(&minute) {
        return;
    }
    let t = s.t;
    let sitter = |s: &mut Street, p, at, toward, task, age| {
        s.on_deck(p, at, toward, task, age, 0, CHAIR);
    };
    if minute % 60 < 52 {
        let left = hotel(-8061, -1779);
        let right = hotel(-6761, -1743);
        let (a, b) = match t / HZ % 37 {
            0..=9 => (SEATED_TALK, SEATED_LISTEN),
            13..=29 => (SEATED_LISTEN, SEATED_TALK),
            _ => (SEATED_LISTEN, SEATED_LISTEN),
        };
        sitter(s, person(283, woman(TOWN), 0), left, right, a, t);
        sitter(s, person(284, woman(AFFLUENT), 0), right, left, b, t + HZ);
    }
    // The book table has a cup on the right and an empty setting to
    // the left. Give the left-hand chair's occupant her own cup.
    if (8..54).contains(&(minute % 60)) {
        let age = t % (47 * HZ);
        let task = if age < 4 * HZ {
            SEATED_SIP
        } else {
            SEATED_LISTEN
        };
        sitter(
            s,
            person(285, woman(AFFLUENT), TEACUP),
            hotel(-5078, -1673),
            hotel(-4437, -1779),
            task,
            age,
        );
    }
    if (13..49).contains(&(minute % 60)) {
        sitter(
            s,
            person(286, man(CLERK), 0),
            hotel(-8271, -10088),
            hotel(-8449, -10714),
            SEATED_LISTEN,
            t,
        );
    }
    let waiter = person(287, man(SERVICE), 0);
    let buffet = hotel(-8640, -4270);
    let table = hotel(-7430, -2630);
    let age = t % (83 * HZ);
    if minute % 60 >= 52 {
        s.stand(waiter, buffet, hotel(-9650, -4420), INSPECT, age);
        return;
    }
    match age / HZ {
        0..=1 => {
            s.walk(waiter, &[buffet, table], age, 1020);
        }
        2..=15 => s.stand(
            waiter,
            table,
            hotel(-7880, -1790),
            if age < 8 * HZ { ASK } else { LISTEN },
            age,
        ),
        16..=17 => {
            s.walk(waiter, &[table, buffet], age - 16 * HZ, 1020);
        }
        _ => s.stand(waiter, buffet, hotel(-9650, -4420), INSPECT, t),
    }
}
