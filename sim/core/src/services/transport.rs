//! Oxford and District Tramways, c.1910. Oxford History, "Transport in
//! the High", and Culham Station, "Oxford Horse Trams": request stops,
//! two horses on the open double deckers, single lines with passing places.
//! The slots, requests and loading below are staging, not a timetable.
use super::{City, DAY, HZ, Pose, UNIT, direction, kind};
use crate::{city::distance, protocol::entity};
use std::sync::OnceLock;

struct Line {
    // Survey decimetres at source, millimetres along the rails here.
    points: Vec<(i32, i32, i32)>,
    loops: Vec<i32>,
}

impl Line {
    fn new(plan: &[(i32, i32)], axis: usize, loops: &[i32]) -> Self {
        let mut points = Vec::with_capacity(plan.len());
        let mut station = 0;
        for &(a, b) in plan {
            let (x, z) = (a * 100, b * 100);
            if let Some(&(u, v, _)) = points.last() {
                station += distance(x - u, z - v);
            }
            points.push((x, z, station));
        }
        let mut line = Self {
            points,
            loops: vec![],
        };
        line.loops = loops
            .iter()
            .map(|&at| line.station(axis, at * 1000))
            .collect();
        line
    }
    fn station(&self, axis: usize, at: i32) -> i32 {
        let i = self.points.partition_point(|&(x, z, _)| [x, z][axis] < at);
        if i == 0 {
            return 0;
        }
        if i == self.points.len() {
            return self.points[i - 1].2;
        }
        let (x, z, s) = self.points[i - 1];
        let (u, v, t) = self.points[i];
        let a = [x, z][axis];
        s + ((at - a) as i64 * (t - s) as i64 / ([u, v][axis] - a) as i64) as i32
    }
    fn at(&self, d: i32) -> (i32, i32) {
        let i = self
            .points
            .partition_point(|p| p.2 < d)
            .clamp(1, self.points.len() - 1);
        let (x, z, s) = self.points[i - 1];
        let (u, v, t) = self.points[i];
        let lerp = |a, b: i32| a + ((b - a) as i64 * (d - s) as i64 / (t - s) as i64) as i32;
        (lerp(x, u), lerp(z, v))
    }
    fn place(&self, city: &City, s: i32, sign: i32, offset: i32, mut p: Pose) -> Option<Pose> {
        let (x, z) = self.at(s);
        let (a, b) = self.at(s - 1300 * sign);
        let (u, v) = self.at(s + 1300 * sign);
        (p.dx, p.dz) = direction(u - a, v - b);
        // Left-hand running. Carry each bicycle on the inside of the
        // kerb, away from the grooves, even on the narrow Queen Street.
        let gap = if p.kind == kind::CYCLE {
            (city.road_width(x, z)? / 2 - 680).clamp(1400, 3510)
        } else {
            offset
        };
        let lateral = |a| (a as i64 * gap as i64 / UNIT as i64) as i32;
        p.x = x + lateral(p.dz);
        p.z = z - lateral(p.dx);
        p.y = city.road_level(p.x, p.z, -440)?;
        Some(p)
    }
}

// Integral of a linear brake and pick-up. The odometer drives both
// wheels and hooves, and stays still for the whole platform movement.
fn motion(t: f64, brake: f64, ramp: f64, hold: f64) -> (f64, f64, f64) {
    let a = ((t - brake) / ramp).clamp(0., 1.);
    let b = ((t - brake - ramp - hold) / ramp).clamp(0., 1.);
    let waiting = (t - brake - ramp).clamp(0., hold);
    (
        t - ramp * (a * a / 2. + b - b * b / 2.) - waiting,
        1. - a + b,
        waiting,
    )
}

const SLOT: u64 = 150 * HZ;
fn trams(city: &City, line: &Line, route: u32, tick: u64, emit: &mut impl FnMut(Pose)) {
    let slot = tick / SLOT;
    let t = (tick % SLOT) as f64 / HZ as f64;
    let end = *line.loops.last().unwrap();
    for (i, w) in line.loops.windows(2).enumerate() {
        // Alternate direction by section. At each slot boundary both
        // cars continue through the loop with the same id and odometer.
        let reverse = (slot as usize + i) % 2 == 1;
        let leg = if reverse { line.loops.len() - 2 - i } else { i };
        let trip = slot as u32 - leg as u32;
        let start = trip as u64 * SLOT;
        if start < 5 * 3600 * HZ || start > 22 * 3600 * HZ {
            continue;
        }
        let span = w[1] - w[0];
        let speed = span as f64 / 134.;
        // Leave the crossing itself free. Market passengers flag down
        // a car a little way east of Carfax, Cornmarket's to its north.
        let request = match (route, i) {
            (0, 2) => 0.41,
            (1, 2) => 0.31,
            _ => 0.46,
        } + ((trip * 17 + i as u32 * 5) % 9) as f64 * 0.007;
        let brake = 134. * (if reverse { 1. - request } else { request }) - 2.;
        let (run, pace, wait) = motion(t, brake, 4., 12.);
        let d = (run * speed).round() as i32;
        let (s, sign) = if reverse {
            (w[1] - d, -1)
        } else {
            (w[0] + d, 1)
        };
        let (flat, limit) = if route == 1 && (s - line.loops[4]).abs() < 63000 {
            (44000, 63000)
        } else {
            (9500, 31000)
        };
        let u = ((limit - d.min(span - d)) as f64 / (limit - flat) as f64).clamp(0., 1.);
        let gap = if s < 31000 || end - s < 31000 {
            0
        } else {
            (1560. * u * u * (3. - 2. * u)) as i32
        };
        let step = if pace == 0. {
            1 + (wait * 1000.) as u32
        } else if wait > 0. {
            12001
        } else {
            0
        };
        let p = Pose {
            id: entity::TRAM + route * 10000 + 2 * trip + reverse as u32,
            kind: kind::TRAM,
            speed: (speed * pace).round() as i32,
            travel: if reverse { end - s } else { s },
            action: if leg % 2 == 0 { step } else { 12001 - step },
            flags: 2 * route + reverse as u32,
            ..Pose::default()
        };
        if let Some(row) = line.place(city, s, sign, gap, p) {
            emit(row);
        }
    }
}

fn cycles(city: &City, line: &Line, route: u32, tick: u64, wet: bool, emit: &mut impl FnMut(Pose)) {
    // Higgins, A Day in the Life of an Undergraduate (1914): the rush to roll-call, then changes
    // of lecture. Stagger the two roads and opposing streams at Carfax.
    let (a, b) = if route == 0 { (1, 5) } else { (1, 4) };
    let (from, to) = (line.loops[a], line.loops[b]);
    let duration = 360 * HZ;
    for reverse in [false, true] {
        // Stagger the four streams at the diamond, allowing for the
        // different approaches and the stops before Carfax.
        let phase = [[0, 21], [12, 14]][route as usize][reverse as usize];
        let now = tick + phase * HZ;
        let headway = 40 * HZ;
        for n in 0..duration / headway {
            let trip = now / headway - n;
            let departure = trip * headway;
            let minute = departure / HZ / 60;
            let rush =
                (465..495).contains(&minute) || (535..795).contains(&minute) && minute % 60 >= 48;
            if !(330..1285).contains(&minute)
                || (!rush || wet) && trip % 2 != 0
                || wet && trip % 3 != 0
            {
                continue;
            }
            let t = (now - departure) as f64 / HZ as f64;
            let (run, pace, _) = motion(t, 105. + (trip % 13) as f64, 2., 4.);
            let speed = (to - from) as f64 / 354.;
            let d = (speed * run).round() as i32;
            let (s, sign) = if reverse { (to - d, -1) } else { (from + d, 1) };
            let p = Pose {
                id: entity::CYCLE + (route * 2 + reverse as u32) * 10000 + trip as u32,
                kind: kind::CYCLE,
                speed: (speed * pace) as i32,
                travel: d,
                flags: ((trip + route as u64) % 4) as u32,
                action: (1000. * (1. - pace * 2.).max(0.)) as u32,
                ..Pose::default()
            };
            if let Some(row) = line.place(city, s, sign, 0, p) {
                emit(row);
            }
        }
    }
}

pub(super) fn poses(city: &City, tick: u64, wet: bool, mut emit: impl FnMut(Pose)) {
    let clock = tick % DAY;
    if !(4 * 3600 * HZ..23 * 3600 * HZ).contains(&clock) {
        return;
    }
    for (i, line) in lines().iter().enumerate() {
        trams(city, line, i as u32, clock, &mut emit);
        cycles(city, line, i as u32, clock, wet, &mut emit);
    }
}

// A trip keeps its ID across passing loops. Passenger movement samples
// the same position as the service, independently of the visible region.
pub(crate) fn tram_at(city: &City, id: u32, tick: u64) -> Option<Pose> {
    let route = id.checked_sub(entity::TRAM)? / 10000;
    let line = lines().get(route as usize)?;
    let clock = tick % DAY;
    if !(4 * 3600 * HZ..23 * 3600 * HZ).contains(&clock) {
        return None;
    }
    let mut car = None;
    trams(city, line, route, clock, &mut |p| {
        if p.id == id {
            car = Some(p)
        }
    });
    car
}

fn lines() -> &'static [Line; 2] {
    static LINES: OnceLock<[Line; 2]> = OnceLock::new();
    // The High loop between Catte Street and Queen's Lane is described
    // in the Culham account. Folly Bridge follows POX0106373. Other
    // passing stations are approximate. Offsets keep the diamond clear.
    LINES.get_or_init(|| {
        [
            Line::new(HIGH, 0, &[-500, -139, 221, 706, 1057, 1507, 1852, 2141]),
            Line::new(CORNMARKET, 1, &[-778, -411, 96, 515, 970, 1320, 1623]),
        ]
    })
}

// Stations, Park End Street, New Road, Queen Street, High Street, Magdalen Bridge, Cowley Road.
#[rustfmt::skip]
const HIGH: &[(i32,i32)] = &[
    (-5000,2020),(-4960,2110),(-4900,2190),(-4810,2270),(-4720,2340),(-4620,2408),
    (-4540,2471),(-4450,2497),(-4360,2515),(-4250,2517),(-3940,2506),(-3640,2493),
    (-3510,2483),(-3370,2467),(-3230,2460),(-3020,2447),(-2650,2410),(-2430,2397),
    (-2140,2376),(-1933,2359),(-1720,2340),(-1490,2330),(-1330,2320),(-1200,2330),(-1130,2340),(-1090,2360),(-990,2348),(-810,2387),
    (-590,2480),(-450,2530),(-260,2630),(-60,2730),(150,2850),(420,3000),
    (640,3130),(680,3155),(800,3230),(830,3250),(980,3350),(1120,3426),
    (1310,3524),(1530,3634),(1710,3710),(1790,3700),(1860,3691),(1940,3680),
    (1980,3674),(2060,3652),(2130,3641),(2210,3625),(2320,3601),(2440,3574),
    (2570,3546),(2670,3524),(2750,3504),(2820,3483),(2900,3455),(2990,3420),
    (3060,3391),(3130,3333),(3190,3300),(3330,3230),(3520,3170),(3730,3120),
    (3900,3080),(4140,3030),(4310,2990),(4627,2906),(4840,2855),(4990,2823),
    (5230,2770),(5430,2721),(5650,2664),(5900,2594),(6080,2545),(6270,2496),
    (6418,2464),(6623,2420),(6829,2384),(7061,2355),(7296,2340),(7500,2343),
    (7700,2357),(7900,2382),(8068,2411),(8275,2441),(8600,2515),(8848,2574),
    (8980,2604),(9108,2636),(9355,2690),(9555,2758),(9750,2837),(9945,2923),
    (10115,3002),(10180,3034),(10307,3110),(10441,3213),(10574,3343),(10740,3510),
    (10980,3728),(11132,3860),(12149,4744),(12294,4880),(12408,4996),(12457,5064),
    (12504,5162),(12558,5257),(12605,5304),(12664,5342),(12781,5394),(12874,5442),
    (12985,5515),(13139,5618),(13270,5701),(13472,5816),(13626,5896),(13816,6001),
    (14012,6106),(14252,6210),(14433,6267),(14591,6330),(14843,6392),(15074,6457),
    (15243,6533),(15498,6642),(15662,6712),(15797,6757),(15974,6851),(16276,7010),
    (16573,7153),(17335,7508),(17542,7608),(18021,7836),(18156,7901),(18518,8072),
    (18878,8247),(19188,8412),(19432,8553),(19603,8660),(20328,9121),(20527,9256),
    (21411,9841),
];

// Banbury Road, St Giles, Cornmarket, St Aldate’s, Folly Bridge, Abingdon Road.
#[rustfmt::skip]
const CORNMARKET: &[(i32,i32)] = &[
    (1424,-7789),(1460,-7560),(1496,-7250),(1516,-7000),(1542,-6700),(1564,-6400),
    (1576,-6220),(1592,-6020),(1608,-5820),(1621,-5620),(1639,-5420),(1660,-5220),
    (1694,-5020),(1726,-4850),(1737,-4620),(1743,-4420),(1746,-4220),(1754,-4020),
    (1767,-3820),(1778,-3640),(1610,-3510),(1695,-3200),(1748,-3000),(1793,-2800),
    (1830,-2600),(1865,-2400),(1902,-2200),(1928,-2110),(1977,-1900),(2058,-1672),
    (2120,-1440),(2184,-1220),(2220,-900),(2230,-600),(2217,-381),
    (2241,-290),(2268,-190),(2295,-20),(2311,133),(2342,264),(2398,460),
    (2474,712),(2510,839),(2550,960),(2586,1055),(2610,1140),(2654,1320),
    (2700,1480),(2790,1740),(2845,1890),(2928,2100),(2985,2250),(3010,2310),
    (3090,2540),(3150,2730),(3227,2930),(3270,3050),(3330,3230),(3386,3355),
    (3430,3450),(3556,3740),(3655,3990),(3728,4180),(3798,4400),(3878,4650),
    (3905,4762),(3934,4910),(3970,5150),(4001,5430),(4025,5660),(4052,5910),
    (4095,6304),(4106,6400),(4117,6500),(4146,6750),(4166,6944),(4187,7180),
    (4213,7510),(4241,7790),(4258,8036),(4282,8370),(4300,8629),(4320,9000),
    (4326,9060),(4337,9200),(4380,9700),(4406,10000),(4414,10100),(4428,10330),
    (4440,10500),(4452,10680),(4464,10830),(4480,10950),(4523,11300),(4574,11700),
    (4645,12200),(4687,12430),(4765,12740),(4903,13200),(5034,13600),(5163,13990),
    (5316,14400),(5464,14780),(5585,15060),(5762,15460),(5959,15900),(6109,16230),
];
