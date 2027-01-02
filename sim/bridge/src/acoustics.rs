//! The two mixers receive the same sound onsets, at the same displayed
//! contacts. No listener state is part of a save or the physical simulation.
mod brewery;
mod cooper;
mod horses;
mod pubs;
mod water;
use crate::{
    OxfordMotion,
    presentation::{smooth, tyres::Tyres},
};
use oxford_sim::{
    HZ, Pose,
    protocol::{HORSE_STEP_MM, bits, gait, kind::*},
};
use std::{
    collections::HashMap,
    ffi::{CStr, c_char},
};

type Point = [f32; 3]; // survey east, south, altitude (metres)

// Market Survey: local x across the four aisles and z along them.
// Absorption is an estimate. Preserve the hard clear way and both drains
// through the actual swept strips (marketTiling.js, Taunt HT11025).
fn market([e, s, y]: Point) -> Option<(f32, f32)> {
    if y > 8. || !(364. ..446.).contains(&e) || !(174. ..304.).contains(&s) {
        return None;
    }
    let (a, b) = (e - 411.35, s - 276.5);
    let x = 0.97655 * a - 0.2153 * b;
    let z = 35. + 0.2153 * a + 0.97655 * b;
    if x.abs() > 25.5 || z < -48. - 0.35 * x || z > 51.6 {
        return None;
    }
    if z > 35. && ![-19.9, -5.6, 9.3, 21.6].iter().any(|u| (x - u).abs() < 1.8) {
        return None;
    }
    Some((x, z))
}

// Entrance centre, axis towards court, half-width, half-depth.
// Tom Tower, Exeter on the Turl, Merton Street and the inn passages.
const GATES: [[f32; 6]; 6] = [
    [417.45, 515.06, 0.99577, -0.09187, 2.65, 6.25],
    [435.43, 133.68, 0.965, -0.261, 2., 4.44],
    [718.605, 395.73, 0.26, 0.966, 1.33, 3.63],
    [331.347, 277.155, 0.955336, -0.295520, 1.36, 4.55],
    [356.343, 260.845, -0.295520, -0.955336, 1.49, 3.055],
    [427.85, 318.525, 0.21693, 0.97619, 1.106, 7.514],
];
fn gate([e, s, _]: Point, [x, z, u, v, ..]: [f32; 6]) -> (f32, f32) {
    let (a, b) = (e - x, s - z);
    (a * u + b * v, b * u - a * v)
}

// Same front and room depths as the Wheatsheaf appointments. The open
// stair carries voices between floors. From outside, test the ray at the
// actual door plane so the long brick returns still screen the bar.
fn sheaf([e, s, y]: Point) -> Option<(f32, f32)> {
    let (u, v) = (430.9 - e, 337.45 - s);
    if u.abs() > 7.6 || v.abs() > 16.5 || !(-0.7..10.9).contains(&y) {
        return None;
    }
    let x = 0.215088 * u + 0.976595 * v;
    let d = 0.976595 * u - 0.215088 * v;
    ((-15.39..11.622).contains(&x) && (0. ..5.27).contains(&d)).then_some((x, d))
}

// Golden Cross. Project the ray onto the door of the occupied range.
// The covered passage underneath the gallery remains open to the back yard.
fn cross([e, s, y]: Point) -> Option<(u8, f32, f32)> {
    if !(331. ..372.).contains(&e) || !(254. ..283.).contains(&s) || y > 13. {
        return None;
    }
    let (a, b) = (e - 327., s - 278.5);
    let x = 0.955336 * a - 0.295520 * b;
    let z = 0.295520 * a + 0.955336 * b;
    let north = if x < 19.4 { -5.6 } else { -4.3 };
    let east = 35. + (z + 5.14).max(0.) * 0.61 / 8.34;
    let room = if (9.1..31.5).contains(&x) && (-11.25..north).contains(&z) {
        1
    } else if (14.1..31.5).contains(&x) && (1.55..6.8).contains(&z) {
        2
    } else if (east..42.98).contains(&x) && (-11.25..3.2).contains(&z) {
        3
    } else if y > 3.6 && (31.5..35.).contains(&x) && (-11.25..-5.14).contains(&z) {
        1
    } else {
        return None;
    };
    Some((room, x, z))
}

fn cross_path(a: Point, b: Point) -> Option<f32> {
    let (room, x, z) = cross(a)?;
    if let Some((other, _, _)) = cross(b) {
        return Some(if room != other {
            0.12
        } else if (a[2] > 3.6) != (b[2] > 3.6) {
            0.31
        } else {
            1.
        });
    }
    let (u, v) = (b[0] - a[0], b[1] - a[1]);
    let (dx, dz) = (0.955336 * u - 0.295520 * v, 0.295520 * u + 0.955336 * v);
    let (d, span, at, along, doors) = match room {
        1 => (-4.3 - z, dz, x, dx, [21.05, 26.97]),
        2 => (z - 1.55, -dz, x, dx, [18.88, 27.47]),
        _ => (x - 35.08, -dx, z, dz, [-3.98, -3.98]),
    };
    if span <= d {
        return Some(0.16);
    }
    let k = d / span;
    let offset = doors.map(|door| (at + k * along - door).abs());
    let through = (1. - smooth(0.41, 0.79, offset[0].min(offset[1])))
        * (1. - smooth(3.61, 4.18, a[2] + k * (b[2] - a[2])));
    Some(0.19 + 0.74 * through)
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_sound_floor(e: f32, s: f32, y: f32) -> u32 {
    let p = [e, s, y];
    if cross(p).is_some() || sheaf(p).is_some() {
        return 4;
    }
    if let Some(surface) = pubs::floor(p) {
        return surface;
    }
    if let Some(surface) = brewery::floor(p) {
        return surface;
    }
    if let Some(room) = cooper::room(p) {
        return match room {
            cooper::Room::Vault => 3,
            cooper::Room::Stair | cooper::Room::Upper(..) => 4,
            _ => 1,
        };
    }
    if let Some((x, z)) = market(p) {
        for (mid, start) in [(-4.25, 2.), (9.4, -1.), (21.4, -1.)] {
            let dx = x - mid;
            let d = dx.abs();
            let end = start + 0.83 * dx.signum();
            if (end..end + 18.).contains(&z)
                && (0.49..2.34).contains(&d)
                && (d - 1.78).abs() > 0.104
            {
                return 2;
            }
        }
        return 1;
    }
    if y < 7.
        && GATES.iter().any(|&g| {
            let (along, across) = gate(p, g);
            along.abs() < g[5] && across.abs() < g[4]
        })
    {
        3
    } else {
        0
    }
}

// Reduce direct energy across the line of stalls and through masonry.
// Along an open passage the street stays audible, even under the vault.
fn path(a: Point, b: Point) -> f32 {
    if let Some(transmission) = brewery::path(a, b) {
        return transmission;
    }
    if let Some(transmission) = cooper::path(a, b) {
        return transmission;
    }
    if let Some(transmission) = pubs::path(a, b) {
        return transmission;
    }
    if let Some(t) = cross_path(a, b).or_else(|| cross_path(b, a)) {
        return t;
    }
    match (sheaf(a), sheaf(b)) {
        (Some((x, _)), Some((u, _))) if (a[2] >= 3.) != (b[2] >= 3.) => {
            return 0.18 + 0.58 * smooth(1.8, 4.6, x.min(u));
        }
        (Some((x, d)), None) | (None, Some((x, d))) => {
            let (inside, outside) = if sheaf(a).is_some() { (a, b) } else { (b, a) };
            let (u, v) = (inside[0] - outside[0], inside[1] - outside[1]);
            let through = 0.215088 * v - 0.976595 * u;
            if through <= d {
                return 0.18;
            }
            let t = d / through;
            let at = x + t * (0.215088 * u + 0.976595 * v);
            let gap = (at + 0.90)
                .abs()
                .min((at - 4.04).abs())
                .min((at + 9.51).abs());
            let y = inside[2] + t * (outside[2] - inside[2]);
            return 0.24 + 0.7 * (1. - smooth(0.5, 1., gap)) * (1. - smooth(1.8, 2.2, y));
        }
        _ => {}
    }
    match (market(a), market(b)) {
        (Some((x, z)), Some((u, v))) => {
            if (x - u).abs() > 6.
                && ![-34., -10., -4., 30.]
                    .iter()
                    .any(|cross| (z - cross).abs() < 3. && (v - cross).abs() < 3.)
            {
                return 0.42;
            }
            return 1.;
        }
        (Some(local), None) | (None, Some(local)) => {
            let (x, z) = local;
            let depth = (z + 48. + 0.35 * x).min(51.6 - z);
            let along = (b[0] - a[0]) * 0.2153 + (b[1] - a[1]) * 0.97655;
            let across = (b[0] - a[0]) * 0.97655 - (b[1] - a[1]) * 0.2153;
            let off_axis = across.abs() / (along.abs() + 0.5);
            return 1.
                - smooth(0., 3., depth)
                    * (0.26 + 0.48 * smooth(0.06, 0.6, off_axis) + 0.15 * smooth(0., 22., depth));
        }
        _ => {}
    }
    if a[2] < 7. && b[2] < 7. {
        for g in GATES {
            let (x, w) = gate(a, g);
            if x.abs() > 50. || w.abs() > 32. {
                continue;
            }
            let (u, t) = gate(b, g);
            if x * u < 0. && u.abs() < 50. && t.abs() < 32. {
                let across = w + (t - w) * x / (x - u);
                if across.abs() > g[4] {
                    return 0.22;
                }
            }
        }
    }
    1.
}
#[unsafe(no_mangle)]
pub extern "C" fn ox_sound_path(e: f32, s: f32, y: f32, a: f32, b: f32, h: f32) -> f32 {
    path([e, s, y], [a, b, h])
}

#[repr(C)]
pub struct OxfordSound {
    name: *const c_char,
    level: f32,
    pan: f32,
    pitch: f32,
    delay: f32,
    kind: u32,
}
#[derive(Default)]
pub struct Street {
    pub notes: Vec<OxfordSound>,
    tick: f64,
    generation: Option<u32>,
    eye: Point,
    right: [f32; 2],
    horses: horses::Stable,
    brakes: HashMap<u32, Brake>,
    pub waterways: water::Waterways,
    prior: HashMap<u32, Pose>,
    current: HashMap<u32, Pose>,
}
#[derive(Default)]
struct Brake {
    slip: f32,
    applied: bool,
    skid: bool,
    release: f64,
}
fn position(p: Pose) -> Point {
    [p.x as f32 * 0.001, p.z as f32 * 0.001, p.y as f32 * 0.001]
}

impl Street {
    pub fn listen(
        &mut self,
        rows: &[OxfordMotion],
        tyres: &Tyres,
        tick: f64,
        generation: Option<u32>,
        eye: Point,
        right: [f32; 2],
    ) {
        self.notes.clear();
        let dt = (tick - self.tick) / HZ as f64;
        let jump = self.generation != generation
            || !(0. ..=0.6).contains(&dt)
            || (eye[0] - self.eye[0]).abs() + (eye[1] - self.eye[1]).abs() > 15.;
        if jump {
            self.prior.clear();
            self.brakes.clear();
            self.notes.push(OxfordSound {
                name: c"".as_ptr(),
                level: 0.,
                pan: 0.,
                pitch: 1.,
                delay: 0.,
                kind: 3,
            });
        }
        self.generation = generation;
        self.eye = eye;
        self.right = right;
        self.current.clear();
        self.water();
        self.breweries(tick, jump);
        self.horses(rows, tick, if jump { 0. } else { dt }, jump);
        for row in rows {
            let p = row.pose;
            let at = position(p);
            if p.kind != BELL && ((eye[0] - at[0]).abs() > 80. || (eye[1] - at[1]).abs() > 80.) {
                continue;
            }
            let old = self.prior.get(&p.id).copied().filter(|q| q.kind == p.kind);
            if matches!(p.kind, CARRIAGE | MOTOR | CYCLE | TRAM | DRAY) {
                self.wheels(row, old, p.kind == MOTOR && tyres.motor(p));
            }
            match p.kind {
                CARRIAGE | MOTOR if !tyres.motor(p) => {}
                DRAY => {
                    let item = bits::handling_item(p.action);
                    if bits::casks(p.flags) != 0
                        && item != 0
                        && let Some(q) = old.filter(|q| bits::handling_item(q.action) == item)
                    {
                        // Knock of the hook, then the duller sound as the
                        // bilge settles. Follow the cask out to the kerb.
                        let cycle = oxford_sim::protocol::unit::CASK_SECONDS * HZ as u32;
                        let down = bits::unloading(p.action) != 0;
                        for (phase, name) in [
                            (if down { 2 } else { 1 }, c"wheelJoint"),
                            (if down { 7 } else { 9 }, c"crate"),
                        ] {
                            let tap = cycle * phase / 10;
                            if bits::handling(q.action) < tap && bits::handling(p.action) >= tap {
                                let mut cask = crate::OxfordCaskRig {
                                    x: 0.,
                                    y: 0.,
                                    z: 0.,
                                    roll: 0.,
                                };
                                crate::rig::ox_cask_rig(&mut cask, p.flags, p.action, item - 1);
                                let (u, v) = (p.dx as f32 * 1e-6, p.dz as f32 * 1e-6);
                                let source = [
                                    at[0] + cask.x * u - cask.z * v,
                                    at[1] + cask.x * v + cask.z * u,
                                    at[2] + cask.y,
                                ];
                                self.effect(name, source, if phase <= 2 { 0.09 } else { 0.18 }, 6.);
                            }
                        }
                    }
                }
                LOCK => {
                    self.lock(p);
                    continue;
                }
                BELL => {
                    // travel is civil tick, action the age of the strike.
                    // Rejoining mid-peal starts in the decay of one blow.
                    if p.flags == 0
                        || old.is_some_and(|q| {
                            q.flags == p.flags
                                && q.travel.wrapping_sub(q.action as i32)
                                    == p.travel.wrapping_sub(p.action as i32)
                        })
                    {
                        self.current.insert(p.id, p);
                        continue;
                    }
                    let (name, level, radius) = match p.flags {
                        1 => (c"jackSmall", 0.18, 60.),
                        2 => (c"jackLarge", 0.21, 76.),
                        3 => (c"chime", 0.21, 105.),
                        4 => (c"hour", 0.27, 168.),
                        5 => (c"tom", 0.35, 285.),
                        _ => (c"college", 0.19, 95.),
                    };
                    self.play(
                        name,
                        at,
                        level,
                        radius,
                        p.speed as f32 * 0.001,
                        1,
                        -(p.action as f32) / HZ as f32,
                    );
                }
                TRAM | CYCLE => {
                    self.transport(p, old);
                }
                MOTOR if tyres.motor(p) => self.motor(row, old, tick),
                TOWNSPERSON => self.town(p, old),
                CATTLE | PIGEON | RESIDENT => {
                    if p.kind == RESIDENT {
                        let threshold = p.action >> 24;
                        if threshold != 0 && old.is_some_and(|q| q.action >> 24 == 0) {
                            let door = [at[0], at[1], at[2] + 1.];
                            if threshold == 2 {
                                self.effect(c"door", door, 0.16, 6.);
                            } else {
                                self.effect(c"latch", door, 0.12, 4.);
                            }
                        }
                        if row.clip != gait::WALK_DOG {
                            self.current.insert(p.id, p);
                            continue;
                        }
                    }
                    if old.is_some() && dt > 0. {
                        let (name, period, vol, radius) = match p.kind {
                            CATTLE => (c"moo", 176., 0.16, 11.),
                            PIGEON => (c"pigeon", 62., 0.10, 4.),
                            _ => (c"dog", 91., 0.12, 8.),
                        };
                        let offset = f64::from(p.id.wrapping_mul(2654435761)) / 4294967296.;
                        let span = HZ as f64 * period * (0.74 + 0.5 * offset);
                        if (tick / span + offset).floor() != (self.tick / span + offset).floor() {
                            self.effect(name, at, vol, radius);
                        }
                    }
                }
                _ => continue,
            }
            self.current.insert(p.id, p);
        }
        self.brakes.retain(|id, _| self.current.contains_key(id));
        std::mem::swap(&mut self.current, &mut self.prior);
        self.tick = tick;
    }

    fn play(
        &mut self,
        name: &'static CStr,
        p: Point,
        level: f32,
        radius: f32,
        pitch: f32,
        kind: u32,
        after: f32,
    ) {
        let x = p[0] - self.eye[0];
        let z = p[1] - self.eye[1];
        let d = (x * x + z * z + (p[2] - self.eye[2]).powi(2)).sqrt();
        let level = level * path(self.eye, p) / (1. + (d / radius).powi(2));
        if level < 0.003 {
            return;
        }
        let pan = ((self.right[0] * x + self.right[1] * z) / d.max(1.5)).clamp(-0.9, 0.9);
        let delay = d / 343. + after;
        // Preserve an attack a few frames late, seek into older tails.
        let delay = if delay < -0.14 { delay } else { delay.max(0.) };
        self.notes.push(OxfordSound {
            name: name.as_ptr(),
            level,
            pan,
            pitch,
            delay,
            kind,
        });
    }
    fn effect(&mut self, name: &'static CStr, p: Point, level: f32, radius: f32) {
        self.play(name, p, level, radius, 1., 0, 0.);
    }

    // A single bed per rolling mechanism. Pan towards the loudest
    // carriage when two pass; their joint impacts remain independent.
    fn rolling(&mut self, name: &'static CStr, p: Point, level: f32, radius: f32, pitch: f32) {
        let n = self.notes.len();
        self.play(name, p, level, radius, pitch, 2, 0.);
        if self.notes.len() == n {
            return;
        }
        if let Some(i) = self.notes[..n]
            .iter()
            .position(|q| q.kind == 2 && q.name == name.as_ptr())
        {
            let mut q = self.notes.pop().unwrap();
            if self.notes[i].level < q.level {
                std::mem::swap(&mut self.notes[i], &mut q)
            }
            let a = &mut self.notes[i];
            let t = q.level / (q.level + a.level);
            a.pan += (q.pan - a.pan) * t;
            a.level = a.level.hypot(q.level).min(0.20);
        }
    }
    fn wheels(&mut self, row: &OxfordMotion, old: Option<Pose>, motor: bool) {
        let p = row.pose;
        let at = position(p);
        let v = (p.speed as f32).abs() * 0.001;
        let weight = smooth(0.12, 3., v) * if p.kind == CYCLE { 0.34 } else { 1. };
        let wet = bits::wet(p.road) as f32 / 31.;
        let material = bits::surface(p.road);
        let rate = (0.62 + v * 0.055).min(1.9);
        if wet > 0. {
            self.rolling(c"wetWheels", at, wet * weight * 0.097, 5.5, rate);
        }
        if matches!(material, 1..=3) {
            self.rolling(
                c"roadGrit",
                at,
                weight * if material == 1 { 0.056 } else { 0.105 },
                5.1,
                rate,
            );
        }
        let Some(q) = old.filter(|_| row.continuous != 0) else {
            return;
        };
        if p.travel == q.travel {
            return;
        }
        let scale = if motor { 0.65 } else { 1. };
        for (front, axis) in [
            (true, bits::front_ride as fn(u32) -> i32),
            (false, bits::rear_ride),
        ] {
            let rise = axis(p.road);
            let change = (rise - axis(q.road)).abs();
            if !front
                && rise == bits::front_ride(p.road)
                && axis(q.road) == bits::front_ride(q.road)
            {
                continue;
            }
            let rail = material == 4 && p.kind != TRAM && rise >= 5 && axis(q.road) < 5;
            let joint = material == 6 && rise <= -3 && axis(q.road) > -3;
            if !rail && !joint && (change < 6 || rise.abs() <= axis(q.road).abs()) {
                continue;
            }
            let offset = if front {
                if motor { 2.6 } else { 1.28 }
            } else if motor {
                0.3
            } else {
                -0.48
            };
            let wheel = [
                at[0] + offset * p.dx as f32 * 1e-6,
                at[1] + offset * p.dz as f32 * 1e-6,
                at[2] + 0.24,
            ];
            let strength = (0.048 + 0.008 * change as f32).min(0.19) * weight * scale;
            self.effect(
                if rail { c"railClack" } else { c"wheelJoint" },
                wheel,
                strength,
                6.,
            );
            if !motor && matches!(p.kind, CARRIAGE | MOTOR | DRAY) {
                self.effect(c"leather", at, strength * 0.4, 3.);
                if change >= 8 {
                    self.effect(c"loosePane", at, strength * 0.22, 2.7);
                }
            }
        }
    }
    fn motor(&mut self, row: &OxfordMotion, old: Option<Pose>, tick: f64) {
        let p = row.pose;
        let [x, z, y] = position(p);
        let (u, v) = (p.dx as f32 * 1e-6, p.dz as f32 * 1e-6);
        let speed = (p.speed as f32).abs() * 0.001;
        let rolling = smooth(0.15, 3., speed);
        let scrub = row.steer.abs().min(0.6);
        let road = rolling * (0.041 + 0.007 * speed.min(14.) + 0.04 * scrub);
        self.rolling(
            c"motorTyres",
            [x + u, z + v, y],
            road,
            6.5,
            (0.57 + 0.074 * speed).min(1.7),
        );
        let load = bits::effort(p.power) as f32 / 127.;
        let rpm = bits::rpm(p.power) as f32;
        let gear = bits::gear(p.power);
        let bonnet = [x + 2.25 * u, z + 2.25 * v, y + 0.88];
        if let Some(q) = old.filter(|_| row.continuous != 0) {
            if bits::horn(p.controls) > bits::horn(q.controls) {
                self.effect(c"bulbHorn", bonnet, 0.31, 16.);
            }
            if bits::crank(p.controls) > bits::crank(q.controls) {
                self.effect(c"crankHandle", bonnet, 0.18, 4.);
            }
            if gear != bits::gear(q.power) && rpm > 0. {
                self.effect(c"dogsEngage", [x + u, z + v, y + 0.45], 0.11, 3.);
            }
        }
        if rpm > 0. && gear != 0 && bits::clutch(p.controls) == 0 {
            self.rolling(
                c"gearMesh",
                [x + u, z + v, y + 0.45],
                rolling * (0.026 + 0.049 * load) / (gear.abs() as f32).sqrt(),
                3.7,
                (rpm / 1100.).clamp(0.45, 2.4),
            );
        }
        self.rolling(
            c"motorPull",
            [x + 2.25 * u, z + 2.25 * v, y + 0.72],
            0.14 * load,
            10.,
            (0.53 + rpm / 2100.).min(2.3),
        );

        let brake = self.brakes.entry(p.id).or_default();
        let first = old.is_none() || row.continuous == 0;
        let slipping = row.slip != brake.slip;
        brake.slip = row.slip;
        // Ignore ordinary coasting, including the quadratic drag at the
        // top of a gear. Let repeated decisions count as one pedal press.
        let decel = -row.acceleration;
        if decel < 0.55 || speed < 0.1 {
            brake.applied = false;
            brake.skid = false;
        }
        let squeeze = decel > 1.15 + 0.002 * speed * speed && speed > 0.65;
        let squeak = squeeze && !brake.applied && tick >= brake.release && !first;
        let scuff = slipping && !brake.skid && !first;
        brake.applied |= squeeze;
        brake.skid |= slipping;
        if squeak {
            brake.release = tick + 0.85 * HZ as f64;
            self.play(
                c"motorBrake",
                [x, z, y + 0.35],
                0.115 + 0.065 * smooth(1., 5., decel),
                7.5,
                0.92 + 0.03 * (p.id % 6) as f32,
                0,
                0.,
            );
        }
        if scuff {
            self.play(
                c"motorSkid",
                [x, z, y],
                0.14 + 0.085 * smooth(3., 11., speed),
                9.,
                0.91 + 0.012 * speed.min(19.),
                0,
                0.,
            );
        }
    }
    fn transport(&mut self, p: Pose, old: Option<Pose>) {
        let at = position(p);
        let speed = p.speed as f32 * 0.001;
        let weight = smooth(0.1, 2., speed);
        let u = p.dx as f32 * 0.000001;
        let v = p.dz as f32 * 0.000001;
        if p.kind == CYCLE {
            self.rolling(c"cycleChain", at, 0.085 * weight, 4., 0.6 + speed * 0.09);
            // A warning while slowing to put a foot down. Not all riders ring.
            if old.is_some_and(|q| q.action < 180 && p.action >= 180) && p.id % 3 != 0 {
                self.effect(c"cycleBell", [at[0], at[1], at[2] + 1.], 0.15, 7.);
            }
            return;
        }
        self.rolling(c"tramRoll", at, 0.15 * weight, 13., 0.44 + speed * 0.22);
        let Some(q) = old else { return };
        if (1..=12000).contains(&p.action) && !(1..=12000).contains(&q.action) {
            self.effect(c"tramBrake", at, 0.15, 10.);
        }
        if !(1..=12000).contains(&p.action) && (1..=12000).contains(&q.action) {
            self.effect(
                c"tramBell",
                [at[0] + u * 2., at[1] + v * 2., at[2] + 2.],
                0.20,
                14.,
            );
        }
    }

    fn town(&mut self, p: Pose, old: Option<Pose>) {
        // Let the strongest occupied table carry the room tone. A low
        // radius keeps it behind the door even on a busy St Giles evening.
        let mut at = position(p);
        let task = p.action & 255;
        let tavern =
            matches!(task, 16..=28 | 42) && cooper::room(at).is_none() && !brewery::at_work(at);
        if tavern {
            // The Eagle is west of St Giles. Its room keeps the same
            // pitch as the closest drinker changes, even mid-conversation.
            let voices = match pubs::voices(at) {
                // A keeper laying out an empty room makes their own
                // sounds. Bring up conversation with the first company.
                Some(tone) => matches!(task, 16..=19 | 22 | 23 | 28).then_some(tone),
                None => Some([0.102, 2.85, if p.x < 164_000 { 0.94 } else { 1.02 }]),
            };
            if let Some([level, radius, pitch]) = voices {
                self.rolling(c"tavern", [at[0], at[1], at[2] + 1.2], level, radius, pitch);
            }
        }
        if matches!(task, 29 | 32 | 34) && !brewery::at_work(at) {
            self.works_loops(p, task);
        }
        let Some(q) = old else { return };
        // services/town.rs packs the activity, load and a normalised
        // stroke. Count the impact once even when a pose spans many paints.
        let phase = p.action >> 16;
        let before = q.action >> 16;
        let hit = |beat: u32| {
            if task != (q.action & 255) {
                phase >= beat
            } else if before > phase {
                before < beat || phase >= beat
            } else {
                before < beat && phase >= beat
            }
        };
        let (name, vol, reach, height) = match task {
            1 | 2 | 7 if hit(6000) => (
                if p.id % 2 == 0 { c"talk" } else { c"reply" },
                0.118,
                4.,
                1.55,
            ),
            4 | 5 if brewery::at_work(at) && hit(36000) => (c"axle", 0.068, 2.4, 1.1),
            4 | 5 if brewery::at_work(at) => return,
            4 if hit(18000) => (c"wrap", 0.12, 3., 1.),
            5 if hit(42000) => (c"coins", 0.13, 3., 1.),
            8 if hit(32000) => (c"paper", 0.12, 4., 1.),
            9 if hit(32768) => (c"knock", 0.235, 9., 1.4),
            10 if hit(23000) => (c"latch", 0.155, 5., 1.),
            11 if (p.action >> 8) & 255 == 33 && hit(32768) => (c"anvil", 0.19, 7., 0.93),
            11 if hit(32768) => (c"cleaver", 0.19, 7., 0.95),
            12 if hit(21000) => (c"sweep", 0.135, 5., 0.1),
            13 if hit(46000) => (c"cup", 0.085, 3., 1.1),
            15 if hit(26000) => (c"paper", 0.08, 3., 1.1),
            17 | 22 if hit(8500) && (!tavern || p.id % 3 != 0) => (
                if p.id % 2 == 0 { c"talk" } else { c"reply" },
                0.055,
                2.5,
                if task == 17 { 1.15 } else { 1.55 },
            ),
            // Two draws from the cylinder (pumpStroke.js). The sound of
            // ale hitting the measure spans the short return between them.
            20 | 24 | 25 | 42 if hit(14418) || hit(31326) => {
                if hit(14418) {
                    self.play(
                        c"ale",
                        [at[0], at[1], at[2] + 1.],
                        0.114,
                        3.,
                        0.95,
                        0,
                        0.065,
                    );
                }
                (c"pump", 0.086, 3.5, 1.2)
            }
            27 if hit(35000) => (c"tankard", 0.102, 3., 1.),
            16 | 19 if (p.action >> 8) & 255 == 17 && hit(58500) => (c"cup", 0.058, 2., 0.94),
            29..=41 => return self.works_contact(p, task, hit),
            _ => return,
        };
        at[2] += height;
        self.effect(name, at, vol, reach);
    }
}
