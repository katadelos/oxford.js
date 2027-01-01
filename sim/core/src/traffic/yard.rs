//! Taylor's three station cabs share seven horses, a covered passage and
//! the rank at Oxford. Distances, tack and crew are authoritative even with
//! the yard out of sight. Only the skin and reach of the hands are visual.
use super::*;
use crate::{Vehicle, direction};
use std::collections::VecDeque;

use crate::protocol::{
    entity::{FARE, GROOM as HAND, HORSE},
    groom_task, yard_stage,
};
const SADDLE: i32 = 2910;
const STAND: i32 = 8750;
const BOX: i32 = -2400;
const SPARE: usize = 6;
type Point = (i32, i32);

impl Vehicle {
    pub(crate) fn footprint(&self, p: Pose) -> &[[i32; 2]] {
        if p.kind == kind::DRAY && bits::parked_dray(p.flags) != 0 {
            return &self.discs[..self.discs.partition_point(|d| d[0] <= 1500)];
        }
        if matches!(self.service, RoadService::Yard(_))
            && p.kind == kind::CARRIAGE
            && bits::stage(p.action) == yard_stage::YARD
            && p.parent == 0
        {
            // Shafts remain, but the horse is an independent obstacle.
            &self.discs[..self.discs.partition_point(|d| d[0] <= 1500)]
        } else {
            &self.discs
        }
    }
}

fn blend(a: i32, b: i32, t: i32) -> i32 {
    a + (((b - a) as i64 * t as i64) / 1000) as i32
}
fn ease(t: i32) -> i32 {
    (t as i64 * t as i64 * (3000 - 2 * t) as i64 / 1_000_000) as i32
}
fn arch(t: i32) -> i32 {
    let s = t as i64 * (1000 - t) as i64;
    (16_000 * s / (5_000_000 - 4 * s)) as i32
}
fn scaled(x: i32, d: i32) -> i32 {
    (x as i64 * d as i64 / UNIT as i64) as i32
}
fn offset(p: Pose, u: i32, v: i32) -> Point {
    (
        p.x + scaled(p.dx, u) - scaled(p.dz, v),
        p.z + scaled(p.dz, u) + scaled(p.dx, v),
    )
}
fn local(p: Pose, x: i32, z: i32) -> Point {
    let (a, b) = (x - p.x, z - p.z);
    (
        scaled(a, p.dx) + scaled(b, p.dz),
        scaled(b, p.dx) - scaled(a, p.dz),
    )
}
fn occupied(p: Pose, x: i32, z: i32) -> bool {
    let (u, v) = local(p, x, z);
    v.abs() < 650 && (u - 200).abs() < 1620
}

// Read the building's axis and pitch from the baked standing marks. The
// court coordinates match the stable survey, u east, f towards the inn.
#[derive(Clone, Copy, Serialize, Deserialize)]
struct Court {
    origin: Pose,
    pitch: i32,
}
impl Court {
    fn new(a: [i32; 3], b: [i32; 3]) -> Self {
        let (dx, dz) = direction(b[0] - a[0], b[1] - a[1]);
        let pitch = (distance(b[0] - a[0], b[1] - a[1]) + 2) / 4;
        let mut origin = Pose {
            x: a[0],
            z: a[1],
            y: a[2],
            dx,
            dz,
            ..Pose::default()
        };
        (origin.x, origin.z) = offset(origin, 3 * pitch + 900, STAND);
        Self { origin, pitch }
    }
    fn stall(self, i: usize) -> i32 {
        (i as i32 - 3) * self.pitch
    }
    fn berth(self, i: usize) -> i32 {
        self.stall(i * 2) - 900
    }
    fn at(self, u: i32, f: i32) -> Point {
        offset(self.origin, u, -f)
    }
    fn post(self, b: i32) -> Pose {
        let (x, z) = self.at(b + SADDLE, STAND);
        Pose {
            x,
            z,
            ..self.origin
        }
    }
    fn lane(self, line: &[Point]) -> road::Path {
        let mut path = road::Path::default();
        let mut point = |u, f| {
            let (x, z) = self.at(u, f);
            path.add([x, z, 0]);
        };
        point(line[0].0, line[0].1);
        for w in line.windows(3) {
            let [(a, b), (u, f), (x, z)] = [w[0], w[1], w[2]];
            let r = distance(a - u, b - f);
            let s = distance(x - u, z - f);
            let radius = 1720.min(r.min(s) * 49 / 100);
            for j in 0..=10 {
                let from = radius * (10 - j) * (10 - j) / 100;
                let to = radius * j * j / 100;
                point(
                    u + (a - u) * from / r + (x - u) * to / s,
                    f + (b - f) * from / r + (z - f) * to / s,
                );
            }
        }
        let &(u, f) = line.last().unwrap();
        point(u, f);
        path
    }
}

#[derive(Serialize, Deserialize)]
struct Mount {
    pose: Pose,
    off_duty: team::Team,
    ring: Point,
    rest: u64,
    harness: i32,
    hitch: i32,
    feed: i32,
    drink: i32,
    turn: i32,
    tied: bool,
    backing: bool,
}
impl Mount {
    fn new(c: Court, i: usize) -> Self {
        let u = c.stall(i);
        let (x, z) = c.at(u, BOX);
        let tied = i % 2 == 1 || i == SPARE;
        let tack = if tied { 0 } else { 1000 };
        Self {
            pose: Pose {
                id: HORSE + i as u32,
                kind: kind::HORSE,
                x,
                z,
                dx: -c.origin.dz,
                dz: c.origin.dx,
                ..c.origin
            },
            ring: c.at(u + 650, -3390),
            off_duty: Default::default(),
            rest: if tied { (480 + 63 * i as u64) * HZ } else { 0 },
            harness: tack,
            hitch: tack,
            feed: 0,
            drink: 0,
            turn: 0,
            tied,
            backing: false,
        }
    }
    fn sample(&self) -> Pose {
        Pose {
            flags: bits::pack_harness(self.harness as u32)
                | bits::pack_hitch(self.hitch as u32)
                | bits::pack_feed(self.feed as u32)
                | bits::pack_tied(self.tied as u32)
                | bits::pack_backing(self.backing as u32),
            action: bits::pack_drink_or_rest(if self.tied {
                (self.rest / HZ).min(65535) as u32
            } else {
                self.drink as u32
            }) | bits::pack_turn(self.turn),
            ..self.pose
        }
    }
    fn rest(&mut self, i: usize, age: u64, feeding: bool) {
        if !self.tied {
            return;
        }
        self.rest += 1;
        if !feeding {
            let beat = ((age * (230 + 9 * i as u64) / HZ + 2280 * i as u64) % 6283) as i32;
            let sin = arch(beat % 3142 * 1000 / 3142) * if beat < 3142 { 1 } else { -1 };
            self.feed = ease((420 + sin * 85 / 100).clamp(0, 1000));
        }
    }
}

#[derive(Clone, Copy, Serialize, Deserialize, PartialEq)]
#[repr(u8)]
enum Action {
    Walk = groom_task::WALK as u8,
    Lead = groom_task::LEAD as u8,
    Hold = groom_task::HOLD as u8,
    Brush = groom_task::BRUSH as u8,
    Feed = groom_task::FEED as u8,
    Tugs = groom_task::TUGS as u8,
    Traces = groom_task::TRACES as u8,
    Girth = groom_task::GIRTH as u8,
    Reins = groom_task::REINS as u8,
    Raise = groom_task::RAISE as u8,
    Inspect = groom_task::INSPECT as u8,
    Step = groom_task::STEP as u8,
    Climb = groom_task::CLIMB as u8,
}
use Action::*;
#[derive(Serialize, Deserialize)]
struct Worker {
    pose: Pose,
    action: Action,
    progress: i32,
    lift: i32,
    moving: i32,
}
impl Worker {
    fn new(i: usize) -> Self {
        Self {
            pose: Pose {
                id: HAND + i as u32,
                kind: kind::GROOM,
                ..Pose::default()
            },
            action: Walk,
            progress: 0,
            lift: 0,
            moving: 0,
        }
    }
    fn sample(&self) -> Pose {
        Pose {
            flags: bits::pack_task(self.action as u32) | bits::pack_lift(self.lift),
            action: bits::pack_progress(self.progress as u32)
                | bits::pack_moving(self.moving as u32),
            ..self.pose
        }
    }
    fn go(&mut self, (x, z): Point, heading: Point, pace: i32) -> bool {
        let p = &mut self.pose;
        if p.dx == 0 && p.dz == 0 {
            (p.x, p.z) = (x, z);
            (p.dx, p.dz) = heading;
        }
        let (a, b) = (x - p.x, z - p.z);
        let r = distance(a, b);
        let step = r.min(pace);
        let (dx, dz) = if r - step > 115 && self.action != Lead {
            direction(a, b)
        } else {
            heading
        };
        // Use the same shortest arc even on the first step back from a shaft.
        let (dot, cross) = local(Pose { x: 0, z: 0, ..*p }, dx, dz);
        let angle = if dot < 0 {
            245000 * if cross >= 0 { 1 } else { -1 }
        } else {
            cross / 8
        };
        (p.dx, p.dz) = direction(p.dx - scaled(p.dz, angle), p.dz + scaled(p.dx, angle));
        let sign = if self.action == Lead && scaled(a, dx) + scaled(b, dz) < 0 {
            -1
        } else {
            1
        };
        if r > 0 {
            p.x += a * step / r;
            p.z += b * step / r;
            p.travel = p.travel.wrapping_add(step * sign);
        }
        p.speed = step * HZ as i32;
        self.moving = blend(self.moving, (p.speed * 100 / 49).min(1000), 182);
        r <= 45
    }
    fn walk(&mut self, point: Point, facing: Point) -> bool {
        self.action = Walk;
        self.progress = 0;
        self.go(point, facing, 21)
    }
    fn work(&mut self, h: Pose, ring: Point, action: Action, t: i32) {
        self.action = action;
        self.progress = t;
        self.pose.parent = h.id;
        let (mut u, mut v) = match action {
            Lead | Hold => (1090, 820),
            Brush => (64, 857),
            Feed => (1310, 750),
            Tugs => (183, 956),
            Traces => (-1656, 1104),
            Girth => (121, 942),
            Reins => (436, 831),
            Raise => (340, 861),
            Inspect => (-2580, 1330),
            Step => (-3950, 990),
            Walk | Climb => return,
        };
        if matches!(action, Lead | Hold | Feed) {
            let r = distance(h.x - ring.0, h.z - ring.1);
            v = blend(v, 990, ((2180 - r) * 1000 / 580).clamp(0, 1000));
        }
        if matches!(action, Step | Raise) {
            let x = local(h, self.pose.x, self.pose.z).0 + SADDLE;
            let via = match action {
                Step if x > -920 => Some(if x > 930 { 920 } else { -930 }),
                Raise if x < 890 => Some(if x < -940 { -930 } else { 900 }),
                _ => None,
            };
            if let Some(d) = via {
                u = d - SADDLE;
                v = 1250
            }
        }
        let side = if (HAND + 3..HAND + 6).contains(&self.pose.id) {
            1
        } else {
            -1
        };
        let heading = match action {
            Lead => (h.dx, h.dz),
            Hold => direction(
                h.dx * 637 + h.dz * 771 * side,
                h.dz * 637 - h.dx * 771 * side,
            ),
            _ => (h.dz * side, -h.dx * side),
        };
        self.go(
            offset(h, u, v * side),
            heading,
            if action == Lead { 36 } else { 21 },
        );
    }
    fn climb(&mut self, c: Court, b: i32, t: i32, mount: u32) {
        self.action = Climb;
        self.progress = t;
        self.pose.parent = mount;
        (self.pose.x, self.pose.z) = c.at(b - 1040, 7760);
        (self.pose.dx, self.pose.dz) = (-c.origin.dx, -c.origin.dz);
        self.pose.speed = 0;
        self.moving = 0;
    }
}

#[derive(Serialize, Deserialize)]
enum Task {
    Walk(Point),
    Climb(bool),
    Lift(i32, i32),
    Buckle(Action, i32, i32),
    Harness(bool),
    Brush,
    Feed,
    Lead(road::Path, i32, bool, i32),
    Turn,
    Step,
    Seat,
    Water,
    Untie,
}
#[derive(Default, Serialize, Deserialize)]
struct Job {
    putting: bool,
    elapsed: i32,
    tasks: VecDeque<(i32, Task)>,
}
impl Job {
    fn add(&mut self, tenths: i32, task: Task) {
        self.tasks.push_back((tenths * 6, task));
    }
    fn lead(&mut self, c: Court, line: &[Point], pace: i32, reverse: bool) {
        let path = c.lane(line);
        self.tasks.push_back((
            path.lengths.last().unwrap() * HZ as i32 / pace + 42,
            Task::Lead(path, pace, reverse, 0),
        ));
    }
    fn back_out(&mut self, c: Court, u: i32) {
        self.lead(c, &[(u, BOX), (u, 2350)], 790, true);
        self.add(27, Task::Turn);
    }
    fn buckles(&mut self) {
        // The driver takes the tugs first, then trace eyes, then holdbacks.
        // Reverse the order to unhitch before raising the shafts.
        let parts = [
            (32, Tugs, 0, 190),
            (50, Traces, 190, 630),
            (50, Girth, 630, 940),
            (26, Girth, 940, 1000),
            (30, Reins, 1000, 1000),
        ];
        for i in 0..parts.len() {
            let (duration, action, a, b) =
                parts[if self.putting { i } else { parts.len() - 1 - i }];
            self.add(
                duration,
                if self.putting {
                    Task::Buckle(action, a, b)
                } else {
                    Task::Buckle(action, b, a)
                },
            );
        }
    }
    fn tend(&mut self, seconds: i32) {
        self.add(seconds * 10, Task::Brush);
        self.add(80, Task::Feed);
    }
    fn unhitch(c: Court, b: i32, u: i32) -> Self {
        let mut job = Self::default();
        job.add(29, Task::Climb(false));
        job.add(40, Task::Lift(0, 0));
        job.buckles();
        job.add(23, Task::Lift(0, 1000));
        let x = b + 6350;
        job.lead(
            c,
            &[
                (b + SADDLE, STAND),
                (x, STAND),
                (x, 4020),
                (u, 4020),
                (u, BOX),
            ],
            1080,
            false,
        );
        job.add(29, Task::Lift(1000, -1000));
        job.add(70, Task::Harness(false));
        job.tend(14);
        job
    }
    fn put_to(c: Court, b: i32, u: i32, old: i32) -> Self {
        let mut job = Self {
            putting: true,
            ..Self::default()
        };
        job.add(50, Task::Walk(c.at(old + 950, 1000)));
        job.add(50, Task::Walk(c.at(u + 950, 1000)));
        job.tend(9);
        job.add(80, Task::Harness(true));
        job.add(30, Task::Lift(-1000, -1000));
        job.add(30, Task::Lift(-1000, 1000));
        job.back_out(c, u);
        let x = b + 5120;
        job.lead(
            c,
            &[
                (u, 2350),
                (u, 4900),
                (x, 4900),
                (x, STAND),
                (b + 6550, STAND),
            ],
            1010,
            false,
        );
        job.lead(c, &[(b + 6550, STAND), (b + SADDLE, STAND)], 650, true);
        job.add(24, Task::Lift(1000, 0));
        job.buckles();
        job.add(40, Task::Step);
        job.add(29, Task::Climb(true));
        job.add(20, Task::Seat);
        job.add(20, Task::Walk(c.at(b + 3950, 10460)));
        job
    }
    fn water(c: Court) -> Self {
        let mut job = Self::default();
        let u = c.stall(SPARE);
        job.add(20, Task::Untie);
        job.back_out(c, u);
        job.lead(
            c,
            &[
                (u, 2350),
                (u, 4100),
                (0, 4100),
                (-16000, 2640),
                (-18000, 2720),
                (-20000, 3000),
            ],
            1250,
            false,
        );
        job.add(140, Task::Water);
        job.lead(c, &[(-20000, 3000), (-17550, 3000)], 670, true);
        job.lead(
            c,
            &[
                (-17550, 3000),
                (-19400, 3000),
                (-19400, 6100),
                (u, 6100),
                (u, BOX),
            ],
            1210,
            false,
        );
        job.tend(9);
        job
    }
    fn valid(&self) -> bool {
        !self.tasks.is_empty()
            && self.tasks.len() < 40
            && self.elapsed >= 0
            && self.elapsed < self.tasks[0].0
            && self.tasks.iter().all(|(dt, task)| {
                *dt > 0
                    && *dt < 6000
                    && match task {
                        Task::Lead(line, pace, _, along) => {
                            line.valid()
                                && (500..=1500).contains(pace)
                                && *along >= 0
                                && *along <= *line.lengths.last().unwrap()
                        }
                        _ => true,
                    }
            })
    }
}

fn path_point(line: &road::Path, s: i32) -> Point {
    let last = line.lengths.len() - 1;
    let d = s.clamp(0, line.lengths[last]);
    let i = line.lengths.partition_point(|&x| x < d).clamp(1, last);
    let t = (d - line.lengths[i - 1]) * 1000 / (line.lengths[i] - line.lengths[i - 1]);
    let [a, b] = [line.points[i - 1], line.points[i]];
    (blend(a[0], b[0], t), blend(a[1], b[1], t))
}
fn can_step(h: &mut Pose, next: Pose, eye: Option<Pose>) -> bool {
    if eye.is_some_and(|p| occupied(next, p.x, p.z) && !occupied(*h, p.x, p.z)) {
        h.speed = 0;
        return false;
    }
    *h = next;
    true
}

struct Change<'a> {
    b: i32,
    driver: &'a mut Worker,
    seated: &'a mut bool,
    lift: &'a mut i32,
}
impl Job {
    fn tick(
        &mut self,
        c: Court,
        h: &mut Mount,
        hand: &mut Worker,
        mut team: Option<Change<'_>>,
        eye: Option<Pose>,
    ) -> bool {
        let (duration, task) = self.tasks.front_mut().unwrap();
        let elapsed = self.elapsed + 1;
        let t = elapsed * 1000 / *duration;
        let mut action = Hold;
        let mut ready = true;
        h.pose.speed = 0;
        match task {
            Task::Walk(p) => {
                hand.walk(*p, (c.origin.dx, c.origin.dz));
                action = Walk;
            }
            Task::Climb(up) => {
                let change = team.as_mut().unwrap();
                change
                    .driver
                    .climb(c, change.b, if *up { t } else { 1000 - t }, h.pose.id);
            }
            Task::Lift(a, b) => {
                let change = team.as_mut().unwrap();
                let post = Pose {
                    id: h.pose.id,
                    ..c.post(change.b)
                };
                change.driver.lift = blend(*a, *b, ease(t));
                *change.lift = change.driver.lift;
                if *b == -1000 {
                    h.tied = true
                }
                change.driver.work(post, h.ring, Raise, t);
            }
            Task::Buckle(task, a, b) => {
                h.hitch = blend(*a, *b, ease(t));
                team.as_mut().unwrap().driver.work(h.pose, h.ring, *task, t);
            }
            Task::Harness(putting) => {
                if *putting {
                    h.tied = false;
                    h.feed = 0
                }
                h.harness = if *putting { ease(t) } else { 1000 - ease(t) };
                action = Brush;
            }
            Task::Brush => action = Brush,
            Task::Feed => {
                h.feed = arch(t).pow(2) / 1000;
                action = Feed
            }
            Task::Lead(line, pace, reverse, along) => {
                let ramp = |n: i32| {
                    if n < 42 {
                        *pace * n * n / (84 * 60)
                    } else {
                        *pace * (n - 21) / 60
                    }
                };
                let d = if elapsed * 2 < *duration {
                    ramp(elapsed)
                } else {
                    line.lengths.last().unwrap() - ramp(*duration - elapsed)
                };
                let (x, z) = path_point(line, d);
                let (a, b) = path_point(line, d - 320);
                let (u, v) = path_point(line, d + 320);
                let sign = if *reverse { -1 } else { 1 };
                let (dx, dz) = direction((u - a) * sign, (v - b) * sign);
                let speed = if elapsed == *duration {
                    0
                } else {
                    (d - *along).abs() * 60
                };
                let travel = h.pose.travel.wrapping_add((d - *along) * sign);
                let next = Pose {
                    x,
                    z,
                    dx,
                    dz,
                    speed,
                    travel,
                    ..h.pose
                };
                ready = can_step(&mut h.pose, next, eye);
                if ready {
                    *along = d;
                    h.backing = *reverse && t < 1000;
                }
                action = Lead;
            }
            Task::Turn => {
                let s = ease(t);
                let sin = arch(s);
                let cos = if s <= 500 {
                    arch(500 + s)
                } else {
                    -arch(s - 500)
                };
                let (dx, dz) = direction(
                    -c.origin.dz * cos - c.origin.dx * sin,
                    c.origin.dx * cos - c.origin.dz * sin,
                );
                let speed = arch(t) * 8 / 10;
                let next = Pose {
                    dx,
                    dz,
                    speed,
                    travel: h.pose.travel.wrapping_add(speed / 60),
                    ..h.pose
                };
                ready = can_step(&mut h.pose, next, eye);
                if ready {
                    h.turn = if t == 1000 { 0 } else { s * 3142 / 1000 }
                }
                action = Lead;
            }
            Task::Step => team.as_mut().unwrap().driver.work(h.pose, h.ring, Step, t),
            Task::Seat => *team.as_mut().unwrap().seated = true,
            Task::Water => h.drink = 1000.min(8 * t).min(8 * (1000 - t)),
            Task::Untie => {
                h.tied = false;
                h.feed = h.feed * (1000 - t) / 1000
            }
        }
        if action != Walk {
            hand.work(h.pose, h.ring, action, t)
        }
        if ready {
            self.elapsed = elapsed;
            if elapsed == *duration {
                self.elapsed = 0;
                self.tasks.pop_front();
            }
        }
        self.tasks.is_empty()
    }
}

#[derive(Clone, Copy, Serialize, Deserialize, PartialEq, Debug)]
#[repr(u8)]
enum Stage {
    Yard = yard_stage::YARD as u8,
    Out = yard_stage::OUT as u8,
    Rank = yard_stage::RANK as u8,
    Boarding = yard_stage::BOARDING as u8,
    Fare = yard_stage::FARE as u8,
    Alighting = yard_stage::ALIGHTING as u8,
    Home = yard_stage::HOME as u8,
}

#[derive(Serialize, Deserialize)]
struct Team {
    driver: usize,
    mount: usize,
    relief: usize,
    stage: Stage,
    entered: u64,
    trips: u32,
    lift: i32,
    seated: bool,
    stride: i32,
    change: Option<Job>,
    clear: i32,
    front: i32,
    destination: i32,
    end: i32,
}
impl Team {
    fn start(&mut self, stage: Stage, now: u64) {
        self.stage = stage;
        self.entered = now;
    }
    fn receive(
        &mut self,
        c: Court,
        i: usize,
        h: &mut Mount,
        driver: &mut Worker,
        d: &mut Driver,
        now: u64,
    ) {
        self.start(Stage::Yard, now);
        let b = c.berth(i);
        self.seated = false;
        self.trips += 1;
        d.route(d.track.clone());
        d.steering = 0;
        h.off_duty = std::mem::take(&mut d.team);
        d.pose.speed = 0;
        (d.pose.x, d.pose.z) = c.at(b, STAND);
        (d.pose.dx, d.pose.dz) = (c.origin.dx, c.origin.dz);
        (h.pose.x, h.pose.z) = c.at(b + SADDLE, STAND);
        (h.pose.dx, h.pose.dz) = (c.origin.dx, c.origin.dz);
        h.pose.travel = d.pose.travel.wrapping_add(self.stride);
        h.pose.speed = 0;
        h.rest = 0;
        self.change = Some(Job::unhitch(c, b, c.stall(self.mount)));
        driver.climb(c, b, 1000, h.pose.id);
    }
    fn encode(&self, d: &mut Driver) {
        d.pose.parent = if self.seated {
            HORSE + self.mount as u32
        } else {
            0
        };
        d.pose.action = bits::pack_stage(self.stage as u32)
            | bits::pack_seated(self.seated as u32)
            | bits::pack_driver_lift(self.lift);
    }
    fn waiting(&self) -> bool {
        matches!(self.stage, Stage::Rank | Stage::Boarding)
    }
    fn passenger(&self, p: Pose, now: u64) -> Option<Pose> {
        let t = ((now - self.entered) * 1000 / (13 * HZ)).min(1000) as u32;
        let action = match self.stage {
            Stage::Boarding => t,
            Stage::Fare => 1000,
            Stage::Alighting => 1000 - t,
            _ => return None,
        };
        Some(Pose {
            id: FARE + 41000 + bits::model(p.flags) * 311 + self.trips % 11 * 23,
            kind: kind::FARE,
            parent: p.id,
            action,
            flags: (self.stage == Stage::Alighting) as u32,
            ..p
        })
    }
}

#[derive(Serialize, Deserialize)]
pub(super) struct Yard {
    court: Court,
    born: u64,
    now: u64,
    train_until: u64,
    last_fare: Option<u64>,
    teams: [Team; 3],
    mounts: [Mount; 7],
    hands: [Worker; 7],
    queue: Vec<usize>,
    round: Option<Job>,
}
impl Yard {
    pub(super) fn new(city: &City, start: u64, drivers: &mut [Driver]) -> Option<Self> {
        let stations: Vec<_> = drivers
            .iter()
            .enumerate()
            .filter_map(|(i, d)| {
                let RoadService::Yard(duty) = city.vehicles[d.model as usize].service else {
                    return None;
                };
                Some((i, &city.routes[duty.route as usize], duty))
            })
            .collect();
        if stations.len() != 3 {
            return None;
        }
        let c = Court::new(stations[0].1.points[0], stations[2].1.points[0]);
        let mut mounts = std::array::from_fn(|i| Mount::new(c, i));
        let mut hands = std::array::from_fn(Worker::new);
        let mut queue = Vec::new();
        let teams = std::array::from_fn(|i| {
            let (driver, r, duty) = stations[i];
            let d = &mut drivers[driver];
            let mut team = Team {
                driver,
                mount: i * 2,
                relief: i * 2 + 1,
                stage: Stage::Rank,
                entered: start,
                trips: 0,
                lift: 0,
                seated: true,
                stride: 0,
                change: None,
                clear: duty.clear,
                front: duty.front,
                destination: duty.destination,
                end: *r.lengths.last().unwrap(),
            };
            if d.at == 0 {
                team.receive(c, i, &mut mounts[team.mount], &mut hands[3 + i], d, start);
                let h = &mounts[team.mount];
                hands[i].work(h.pose, h.ring, Hold, 0);
            } else {
                queue.push(i);
                let h = &mounts[team.relief];
                hands[i].work(h.pose, h.ring, Brush, 0);
            }
            team.encode(d);
            team
        });
        let h = &mounts[SPARE];
        hands[SPARE].work(h.pose, h.ring, Brush, 0);
        let mut yard = Self {
            court: c,
            born: start,
            now: start,
            train_until: 0,
            last_fare: None,
            teams,
            mounts,
            hands,
            queue,
            round: None,
        };
        yard.ground(city);
        Some(yard)
    }
    fn ground(&mut self, city: &City) {
        for p in self
            .mounts
            .iter_mut()
            .map(|h| &mut h.pose)
            .chain(self.hands.iter_mut().map(|w| &mut w.pose))
        {
            if self.now != self.born && p.speed == 0 && p.y != 0 {
                continue;
            }
            p.y = city
                .tyre_level(p.x, p.z, self.court.origin.y)
                .unwrap_or(self.court.origin.y);
        }
    }
    pub(super) fn validate(&self, city: &City, drivers: &[Driver]) -> Result<(), String> {
        let invalid_team = self.teams.iter().enumerate().any(|(i, t)| {
            let Some(d) = drivers.get(t.driver) else {
                return true;
            };
            let Track::Duty(route) = d.track else {
                return true;
            };
            let Some(r) = city.routes.get(route as usize) else {
                return true;
            };
            let Some(RoadService::Yard(duty)) =
                city.vehicles.get(d.model as usize).map(|v| &v.service)
            else {
                return true;
            };
            t.entered > self.now
                || t.entered < self.born
                || t.mount / 2 != i
                || t.relief / 2 != i
                || t.mount == t.relief
                || self.queue.iter().filter(|&&k| i == k).count() != t.waiting() as usize
                || t.change
                    .as_ref()
                    .is_some_and(|j| !j.valid() || t.stage != Stage::Yard)
                || t.stage == Stage::Boarding && self.queue.first() != Some(&i)
                || route != duty.route
                || duty.clear != t.clear
                || duty.front != t.front
                || duty.destination != t.destination
                || r.lengths.last() != Some(&t.end)
                || t.seated && d.pose.parent != HORSE + t.mount as u32
        });
        let invalid_round = self.round.as_ref().is_some_and(|j| {
            !j.valid()
                || j.tasks.iter().any(|(_, t)| {
                    !matches!(
                        t,
                        Task::Turn
                            | Task::Lead(..)
                            | Task::Untie
                            | Task::Water
                            | Task::Brush
                            | Task::Feed
                    )
                })
        });
        if self.born > self.now
            || self.now > crate::MAX_TICK
            || self.last_fare.is_some_and(|t| t > self.now)
            || self.queue.iter().any(|&i| i >= 3)
            || !(3000..=6000).contains(&self.court.pitch)
            || self.mounts.iter().enumerate().any(|(i, h)| {
                h.pose.id != HORSE + i as u32
                    || !h.off_duty.valid()
                    || h.rest > crate::MAX_TICK + crate::DAY
                    || [h.harness, h.hitch, h.feed, h.drink]
                        .into_iter()
                        .any(|n| !(0..=1000).contains(&n))
            })
            || invalid_team
            || invalid_round
        {
            return Err("Invalid station duty".into());
        }
        Ok(())
    }
    pub(super) fn summary(&self, drivers: &[Driver]) -> Value {
        json!({"teams":self.teams.each_ref().map(|t| json!({"driver":drivers[t.driver].pose.id,"trips":t.trips,"mount":t.mount,
            "stage":t.stage,"changing":t.change.is_some(),"at":drivers[t.driver].at,"stop":t.front,"length":t.end})),
            "rest":self.mounts.each_ref().map(|h|h.rest/HZ),"watering":self.round.is_some(),"queue":self.queue})
    }
    pub(super) fn tick(
        &mut self,
        city: &City,
        now: u64,
        drivers: &mut [Driver],
        eye: Option<Pose>,
        events: &mut Vec<Event>,
    ) {
        self.now = now;
        let age = now - self.born;
        let night = !(5..21).contains(&((now / 3600 / HZ) % 24));
        let c = self.court;
        let (hands, coachmen) = self.hands.split_at_mut(3);
        for (i, t) in self.teams.iter_mut().enumerate() {
            let d = &mut drivers[t.driver];
            let late = night && i != 0;
            let elapsed = now - t.entered;
            let before = t.stage;
            let driver = &mut coachmen[i];
            let hand = &mut hands[i];
            let b = c.berth(i);
            match t.stage {
                Stage::Yard => {
                    if t.change.is_none() && !late && self.mounts[t.relief].rest >= 300 * HZ {
                        std::mem::swap(&mut t.mount, &mut t.relief);
                        t.change = Some(Job::put_to(c, b, c.stall(t.mount), c.stall(t.relief)));
                    }
                    if let Some(job) = &mut t.change {
                        let h = &mut self.mounts[t.mount];
                        let change = Change {
                            driver,
                            b,
                            seated: &mut t.seated,
                            lift: &mut t.lift,
                        };
                        if job.tick(c, h, hand, Some(change), eye) {
                            h.rest = 0;
                            if job.putting {
                                d.team = std::mem::take(&mut h.off_duty);
                                d.team.rest(now);
                                t.stride = h.pose.travel.wrapping_sub(d.pose.travel);
                                t.start(Stage::Out, now);
                            } else {
                                events.push(Event::new(
                                    now,
                                    event::STABLE_UNHITCHED,
                                    d.pose.id,
                                    h.pose.id,
                                ));
                            }
                            t.change = None;
                        }
                    }
                }
                Stage::Out if d.at > t.front - 59000 => {
                    self.queue.push(i);
                    t.start(Stage::Rank, now);
                }
                Stage::Rank
                    if self.queue.first() == Some(&i) && d.at >= t.front && elapsed >= 5 * HZ =>
                {
                    let since = self.last_fare.map_or(age + 45 * HZ, |a| now - a);
                    if (now < self.train_until && since > 8 * HZ) || (!late && since > 105 * HZ) {
                        self.last_fare = Some(now);
                        self.train_until = 0;
                        t.start(Stage::Boarding, now);
                    } else if late {
                        self.queue.remove(0);
                        t.start(Stage::Home, now);
                    }
                }
                Stage::Boarding if elapsed >= 14 * HZ => {
                    self.queue.remove(0);
                    t.start(Stage::Fare, now);
                }
                Stage::Fare if d.at >= t.destination => t.start(Stage::Alighting, now),
                Stage::Alighting if elapsed >= 14 * HZ => t.start(Stage::Home, now),
                Stage::Home if d.at == 0 => {
                    t.receive(c, i, &mut self.mounts[t.mount], driver, d, now);
                }
                _ => {}
            }
            if t.stage != before {
                let name = match t.stage {
                    Stage::Yard => event::STABLE_RETURN,
                    Stage::Out => event::STABLE_HITCHED,
                    Stage::Rank => event::STATION_QUEUE,
                    Stage::Boarding => event::STATION_BOARDING,
                    Stage::Fare => event::STATION_FARE,
                    Stage::Alighting => event::STATION_ALIGHTING,
                    Stage::Home => event::STATION_HOME,
                };
                events.push(Event::new(now, name, d.pose.id, HORSE + t.mount as u32));
            }
            t.encode(d);
            let east = (c.origin.dx, c.origin.dz);
            if t.stage == Stage::Yard
                && t.lift == -1000
                && (t.change.as_ref().is_none_or(|j| !j.putting) || driver.action == Inspect)
            {
                if night && t.change.is_none() {
                    driver.walk(c.at(b + 360, 7430), east);
                } else {
                    let h = &self.mounts[t.mount];
                    driver.work(
                        Pose {
                            id: h.pose.id,
                            ..c.post(b)
                        },
                        h.ring,
                        Inspect,
                        0,
                    );
                }
            }
            if t.change.is_some() {
                continue;
            }
            let id = if t.stage == Stage::Yard {
                t.mount
            } else {
                t.relief
            };
            let h = &self.mounts[id];
            let by_box = c.at(c.stall(id) + 920, 1000);
            if t.stage == Stage::Home && t.end - d.at < 22000 {
                hand.walk(
                    if t.end - d.at < 11800 {
                        c.at(b + 4000, 9570)
                    } else {
                        by_box
                    },
                    east,
                );
                continue;
            }
            if t.stage == Stage::Out && d.at < 6000 {
                continue;
            }
            if hand.action == Walk && hand.pose.parent != h.pose.id && !hand.walk(by_box, east) {
                continue;
            }
            let cycle = (age + (40200 + i as u64) * 9 * HZ) % (79 * HZ);
            hand.work(
                h.pose,
                h.ring,
                if cycle < 26 * HZ { Brush } else { Hold },
                (cycle * 1000 / (79 * HZ)) as i32,
            );
        }

        // A single team through the arch. The other cab waits on its
        // standing, or where it set down its passenger at the Town Hall.
        let leaving = self
            .teams
            .iter()
            .position(|t| t.stage == Stage::Out && (1..t.clear).contains(&drivers[t.driver].at));
        let arriving = self
            .teams
            .iter()
            .any(|t| t.stage == Stage::Home && drivers[t.driver].at >= t.destination);
        let outgoing = leaving.or_else(|| {
            self.teams
                .iter()
                .position(|t| !arriving && t.stage == Stage::Out)
        });
        for (i, t) in self.teams.iter().enumerate() {
            let d = &mut drivers[t.driver];
            let at = d.at;
            let stop = match t.stage {
                Stage::Out if outgoing == Some(i) || at > 0 => t.front,
                Stage::Rank => {
                    t.front - 10000 * self.queue.iter().position(|&n| n == i).unwrap() as i32
                }
                Stage::Fare => t.destination,
                Stage::Home if leaving.is_some() && at <= t.destination => t.destination,
                Stage::Home => t.end,
                _ => at,
            };
            if stop <= at {
                d.pace = 0;
                d.desired = 0;
                d.blocking = 0;
                d.remainder = 0;
                d.pull = d.shift;
            } else {
                d.pace = if at < t.clear || at >= t.destination {
                    1340
                } else if (at - t.front).abs() < 55000 {
                    1160
                } else {
                    3420
                };
                d.desired = d
                    .desired
                    .min(d.pace)
                    .min((i64::from(stop - at) * 1900).isqrt() as i32 + 60)
                    .min((stop - at).saturating_mul(HZ as i32));
                if at == 0 {
                    d.desired = d.desired.max(0)
                }
            }
        }
        for (i, h) in self.mounts.iter_mut().enumerate() {
            h.rest(
                i,
                age,
                self.hands
                    .iter()
                    .any(|p| p.pose.parent == h.pose.id && p.action == Feed),
            );
        }
        let lad = &mut self.hands[SPARE];
        if self.round.is_none()
            && !night
            && age > 39 * HZ
            && self.mounts[SPARE].rest > 155 * HZ
            && self.teams.iter().all(|t| match t.stage {
                Stage::Yard => {
                    t.change.as_ref().is_none_or(|j| !j.putting) && self.mounts[t.mount].tied
                }
                Stage::Out => drivers[t.driver].at > t.clear,
                _ => t.end - drivers[t.driver].at > 385000,
            })
        {
            self.round = Some(Job::water(c));
            events.push(Event::new(
                now,
                event::STABLE_WATER,
                HORSE + SPARE as u32,
                HAND + SPARE as u32,
            ));
        }
        let spare = &mut self.mounts[SPARE];
        if let Some(job) = &mut self.round {
            if job.tick(c, spare, lad, None, eye) {
                spare.tied = true;
                spare.rest = 0;
                self.round = None;
            }
        } else {
            lad.work(
                spare.pose,
                spare.ring,
                Brush,
                ((age % (7 * HZ)) * 1000 / (7 * HZ)) as i32,
            );
        }
        self.ground(city);
    }
    fn attached(&self, i: usize) -> Option<&Team> {
        self.teams.get(i / 2).filter(|t| t.seated && t.mount == i)
    }
    fn present(&self, i: usize) -> bool {
        !(3..6).contains(&i) || !self.teams[i - 3].seated
    }
    pub(super) fn sample(&self, drivers: &[Driver], push: &mut impl FnMut(Pose)) {
        for (i, h) in self.mounts.iter().enumerate() {
            let mut p = h.sample();
            if let Some(t) = self.attached(i) {
                let d = drivers[t.driver].pose;
                (p.x, p.z) = ahead(d, SADDLE);
                (p.dx, p.dz) = (d.dx, d.dz);
                p.parent = d.id;
                p.y = d.y;
                p.speed = d.speed;
                p.travel = d.travel.wrapping_add(t.stride);
            }
            push(p);
        }
        // Morrell’s two off-duty horses face the mangers in the east
        // and west ranges across the street. Their boxes are physical
        // obstacles in lionStalls.js. The dray team has separate duty.
        for (i, x, z, y, dx, dz) in [
            (7, -163940, 339060, -6920, 996232, -86730),
            (8, -177800, 339370, -6979, -996989, 77539),
        ] {
            let age = self.now / HZ;
            let minute = (age / 60) % 1440;
            let feed = if matches!(minute, 450..=482 | 700..=723 | 977..=1010) {
                let beat = ((self.now * (241 + 7 * i as u64) / HZ) % 6283) as i32;
                ease(320 + arch(beat * 1000 / 6283) * 2 / 3)
            } else {
                0
            };
            push(Pose {
                id: HORSE + i,
                kind: kind::HORSE,
                x,
                z,
                y,
                dx,
                dz,
                flags: bits::pack_tied(1) | bits::pack_feed(feed as u32),
                action: bits::pack_drink_or_rest(600 + (age % 3600) as u32),
                ..Pose::default()
            });
        }
        for (i, worker) in self.hands.iter().enumerate() {
            if self.present(i) {
                push(worker.sample())
            }
        }
        for t in &self.teams {
            if let Some(p) = t.passenger(drivers[t.driver].pose, self.now) {
                push(p)
            }
        }
    }
    pub(super) fn blocks(&self, x: i32, z: i32) -> bool {
        let a = self.court.origin;
        (x - a.x).abs().max((z - a.z).abs()) < 27000
            && (self
                .mounts
                .iter()
                .enumerate()
                .any(|(i, h)| self.attached(i).is_none() && occupied(h.pose, x, z))
                || self
                    .hands
                    .iter()
                    .enumerate()
                    .any(|(i, w)| self.present(i) && distance(w.pose.x - x, w.pose.z - z) < 440))
    }
    pub(super) fn obstacles(&self, out: &mut Vec<Obstacle>) {
        for (i, h) in self.mounts.iter().enumerate() {
            if self.attached(i).is_some() {
                continue;
            }
            for d in [-900, 200, 1300] {
                let (x, z) = ahead(h.pose, d);
                out.push(Obstacle {
                    id: h.pose.id,
                    floor: Some(h.pose.y),
                    x,
                    z,
                    radius: 455,
                    body: None,
                })
            }
        }
        for (i, w) in self.hands.iter().enumerate() {
            if self.present(i) {
                out.push(Obstacle {
                    id: w.pose.id,
                    floor: Some(w.pose.y),
                    x: w.pose.x,
                    z: w.pose.z,
                    radius: 220,
                    body: None,
                });
            }
        }
    }
}

impl Traffic {
    pub(crate) fn station_arrivals(&mut self, city: &City, now: u64, events: &[Event]) {
        if let Some(yard) = &mut self.yard
            && events.iter().any(|e| {
                e.kind == event::TRAIN_ARRIVED
                    && e.id
                        .checked_sub(entity::TRAIN)
                        .and_then(|r| city.routes.get(r as usize))
                        .and_then(|r| r.stops.get(e.other as usize))
                        .is_some_and(|s| s.name == "Oxford")
            })
        {
            yard.train_until = now + 55 * HZ;
        }
    }
}
