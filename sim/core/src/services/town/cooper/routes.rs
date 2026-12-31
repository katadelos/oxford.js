//! Walk the same stair and passages as the visitor. Millimetres from
//! the arch centreline, the front of the works and the ground floor.
use super::*;
use std::sync::OnceLock;

const LEVEL: [i32; 4] = [0, 3630, 6960, 10730];
const LANDING: Point = (-3550, 8150);
const WALK: u32 = 1080;
const CLIMB: u32 = 770;

struct Mark {
    at: Point,
    height: i32,
    distance: u64,
    time: u64,
}

#[derive(Default)]
struct Path(Vec<Mark>);

impl Path {
    fn add(&mut self, p: Point, height: i32) {
        let at = works(p.0, p.1);
        let mut mark = Mark {
            at,
            height,
            distance: 0,
            time: 0,
        };
        if let Some(last) = self.0.last() {
            let length = crate::distance(at.0 - last.at.0, at.1 - last.at.1) as u64;
            if length == 0 {
                return;
            }
            let pace = if last.height == height { WALK } else { CLIMB };
            mark.time = last.time + (length * HZ).div_ceil(pace as u64);
            mark.distance = last.distance + length;
        }
        self.0.push(mark);
    }

    fn flat(&mut self, level: usize, points: &[Point]) {
        for &p in points {
            self.add(p, LEVEL[level]);
        }
    }

    // Two ten-riser flights. Interpolate between tread centres. Cross
    // behind the end of the handrail, on the half-landing at d=12.72.
    fn climb(&mut self, low: usize) {
        let rise = |n| LEVEL[low] + (LEVEL[low + 1] - LEVEL[low]) * n / 20;
        self.flat(low, &[(-4220, 8460), (-4220, 9232)]);
        for i in 0..10 {
            self.add((-4220, 9507 + i * 275), rise(i + 1));
        }
        self.add((-4220, 12720), rise(10));
        self.add((-2880, 12720), rise(10));
        self.add((-2880, 12257), rise(10));
        for i in 0..10 {
            self.add((-2880, 11982 - i * 275), rise(i + 11));
        }
        self.flat(low + 1, &[(-2880, 8460), LANDING]);
    }

    fn end(&self) -> &Mark {
        self.0.last().unwrap()
    }

    fn walk(&self, s: &mut Street, actor: Person, ground: i32, reverse: bool, elapsed: u64) {
        let end = self.end();
        let t = if reverse { end.time - elapsed } else { elapsed };
        let i = self.0.partition_point(|m| m.time < t).max(1);
        let (a, b) = (&self.0[i - 1], &self.0[i]);
        let (from, to, dt) = if reverse {
            (b, a, b.time - t)
        } else {
            (a, b, t - a.time)
        };
        let span = b.time - a.time;
        let part = |len: i32| (len as i64 * dt as i64 / span as i64) as i32;
        let (x, d) = (to.at.0 - from.at.0, to.at.1 - from.at.1);
        let at = (from.at.0 + part(x), from.at.1 + part(d));
        let height = from.height + part(to.height - from.height);
        let pace = if a.height == b.height { WALK } else { CLIMB };
        // Keep the foot cycle continuous as the worker steps on and
        // off the stairs, even though the pace changes at each landing.
        let distance = if reverse {
            end.distance - b.distance
        } else {
            a.distance
        };
        let travel = distance + (b.distance - a.distance) * dt / span;
        let age = travel * HZ / pace as u64;
        s.pose_at(
            actor,
            at,
            (at.0 + x, at.1 + d),
            IDLE,
            age,
            pace,
            ground + height,
            0,
        );
    }
}

fn room(slot: u32) -> usize {
    match slot {
        300..=313 | 319 => 2,
        314..=318 | 323 => 1,
        _ => 0,
    }
}

// Start and finish at the landing. Keep clear of the post halfway
// along each aisle. Enter the chairs from the side, clear of the back.
fn table_path(i: usize) -> Vec<Point> {
    let (x, d, side) = TABLES[i];
    let seat = d - side * 740;
    let side_step = if x.abs() > 2500 {
        -x.signum()
    } else {
        x.signum()
    };
    let aisle = 2540 * x.signum();
    let past_post = aisle - 480 * side_step;
    let mut points = vec![LANDING, (-3550, 6220)];
    let row = match seat {
        5540 => 6220,
        1360 => {
            points.extend([
                (aisle, 6220),
                (aisle, 4120),
                (past_post, 3840),
                (past_post, 3060),
                (aisle, 2780),
                (aisle, 885),
            ]);
            885
        }
        _ => {
            points.extend([
                (aisle, 6220),
                (aisle, 4120),
                (past_post, 3840),
                (past_post, 3450),
            ]);
            3450
        }
    };
    let beside = x + 510 * side_step;
    points.extend([(beside, row), (beside, seat), (x, seat)]);
    points
}

fn commute(slot: u32, arriving: bool) -> Path {
    let mut route = Path::default();
    route.add(CLOCK, 0);
    let floor = room(slot);
    if floor > 0 {
        route.flat(0, &[(-1190, 8150), LANDING]);
        for n in 0..floor {
            route.climb(n);
        }
        match slot {
            319 => route.flat(2, &[(-6580, 8150), (-6580, 11550), (-7160, 12110)]),
            323 => route.flat(
                1,
                &[(-670, 8150), (-670, 9720), (6300, 9720), (6300, 11780)],
            ),
            _ => route.flat(floor, &table_path((slot - 300) as usize)),
        }
        return route;
    }

    if matches!(slot, 290 | 291 | 294 | 295 | 321 | 322 | 325 | 326) {
        route.flat(0, &[(-710, 6870), (-710, 14250)]);
    }
    let points: &[Point] = match slot {
        291 if arriving => &[(0, 15100), (0, 19680), RELIEF],
        290 | 291 => &[(0, 15100), (0, 18650), (1310, 18770), (1980, 19220)],
        292 => &[(-480, 5200), (-480, 1150), (700, 1150)],
        293 => &[(-1190, 8280), (-6600, 8280), STOCK],
        294 => &[(-1830, 14500)],
        295 => &[(-1260, 15780), (-3350, 15780), (-3620, 18460)],
        296 => &[(-1190, 8150), (6850, 8150), (6850, 10350)],
        // Enter the offices by the rear doors to leave the queue clear.
        // On the east side keep to the near jamb for the loading round.
        297 => &[
            (-1190, 7680),
            (-3260, 7680),
            (-3260, 4550),
            (-4220, 4550),
            (-4220, 3490),
            (-5175, 3490),
        ],
        298 => &[(-1190, 8150), (3260, 8150), (3260, 5480), (5250, 5130)],
        320 => &[
            (-1190, 7680),
            (-3260, 7680),
            (-3260, 5410),
            (-6560, 5410),
            (-7290, 5750),
        ],
        321 => &[(0, 15570), (6600, 15570), (6600, 20540), (5820, 20540)],
        322 => &[(-1300, 15500), (-2530, 15200)],
        324..=326 => &[],
        _ => unreachable!(),
    };
    route.flat(0, points);
    if slot == 326 {
        route.flat(0, &[(0, 16320), (0, 25520)]);
    }
    if (324..=326).contains(&slot) {
        route.add(CLEANERS[(slot - 324) as usize], 0);
    }
    route
}

// Only the relief arrives and leaves by different paths. Timetabling
// queries each journey repeatedly when coordinating the clock queue.
fn path(slot: u32, outbound: bool) -> &'static Path {
    static PATHS: [OnceLock<Path>; 38] = [const { OnceLock::new() }; 38];
    let index = if slot == 291 && outbound {
        37
    } else {
        (slot - 290) as usize
    };
    PATHS[index].get_or_init(|| commute(slot, !outbound))
}

pub(crate) fn duration(slot: u32, outbound: bool) -> u64 {
    path(slot, outbound).end().time
}

pub(crate) fn transfer(
    city: &City,
    slot: u32,
    ground: i32,
    outbound: bool,
    elapsed: u64,
) -> Option<Pose> {
    let path = path(slot, outbound);
    let mut pose = None;
    let s = &mut Street {
        city,
        t: elapsed,
        emit: &mut |p| pose = Some(p),
    };
    let worker = person(slot, man(MANUAL), 0);
    let end = path.end();
    if elapsed < end.time {
        path.walk(s, worker, ground, outbound, elapsed);
    } else if !outbound {
        let (task, item, seat) = match slot {
            292 => (PARK, EMPTY, 0),
            297 => (SEATED_LISTEN, 0, 507),
            300..=313 => (SEATED_LISTEN, 0, CHAIR),
            _ => (IDLE, 0, 0),
        };
        let facing = match slot {
            290 | 291 | 296 => works(1000, 0),
            294 | 295 | 323 => works(-1000, 0),
            297 | 298 | 322 => works(0, -1000),
            300..=318 => works(0, TABLES[(slot - 300) as usize].2 * 1000),
            _ => works(0, 1000),
        };
        let at = end.at;
        let base = works(0, 0);
        s.pose_at(
            Person { item, ..worker },
            at,
            (at.0 + facing.0 - base.0, at.1 + facing.1 - base.1),
            task,
            elapsed - end.time,
            0,
            ground + end.height,
            seat,
        );
    }
    pose
}

pub(crate) fn punch(city: &City, slot: u32, ground: i32, age: u64, outbound: bool) -> Pose {
    let mut pose = None;
    let s = &mut Street {
        city,
        t: age,
        emit: &mut |p| pose = Some(p),
    };
    let card = if outbound { CARD_OUT } else { CARD_IN };
    s.pose_at(
        person(slot, man(MANUAL), card),
        works(CLOCK.0, CLOCK.1),
        works(-1650, CLOCK.1),
        PUNCH,
        age,
        0,
        ground,
        0,
    );
    pose.unwrap()
}

fn dining(j: usize) -> (i32, i32) {
    let x = -7700 + 910 * (j % 5) as i32;
    (x, if j < 5 { 1360 } else { 2840 })
}

fn to_lunch(i: usize) -> &'static Path {
    static MEALS: [OnceLock<Path>; TABLES.len()] = [const { OnceLock::new() }; TABLES.len()];
    MEALS[i].get_or_init(|| {
        let mut route = Path::default();
        let floor = room(300 + i as u32);
        for p in table_path(i).into_iter().rev() {
            route.add(p, LEVEL[floor]);
        }
        for n in floor..3 {
            route.climb(n);
        }
        let (x, seat) = dining(i / 2);
        let row = if seat < 2100 { 885 } else { 3450 };
        route.flat(
            3,
            &[
                (-3660, 6220),
                (-2990, 6220),
                (-2990, row),
                (x + 455, row),
                (x + 455, seat),
                (x, seat),
            ],
        );
        route
    })
}

pub(super) fn lunch(s: &mut Street, worker: Person, ground: i32, i: usize, t: u64) -> bool {
    // Two sittings in the women's dining room. Leave the tying room
    // last so the cutters have cleared the stair before the next flight.
    let j = i / 2;
    let start = 12 * HOUR + (i % 2) as u64 * 30 * MIN + j as u64 * 12 * HZ;
    if !(start..start + 26 * MIN).contains(&s.t) {
        return false;
    }
    let path = to_lunch(i);
    let age = s.t - start;
    if age < path.end().time {
        path.walk(s, worker, ground, false, age);
    } else if age >= 25 * MIN {
        if age >= 25 * MIN + path.end().time {
            return false;
        }
        path.walk(s, worker, ground, true, age - 25 * MIN);
    } else {
        let (x, seat) = dining(j);
        let cycle = t % (51 * HZ);
        let task = if cycle < 4 * HZ {
            SEATED_SIP
        } else if (s.t / (9 * HZ) + j as u64) % 2 == 0 {
            SEATED_TALK
        } else {
            SEATED_LISTEN
        };
        s.pose_at(
            Person {
                item: TEACUP,
                ..worker
            },
            works(x, seat),
            works(x, 2100),
            task,
            cycle,
            0,
            ground + LEVEL[3],
            CHAIR,
        );
    }
    true
}
