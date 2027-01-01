//! Display state for one observer. Never referenced by the world or a save.
mod footing;
pub(crate) mod tyres;
use crate::{OX_ERROR, OX_OK, OxfordMotion};
use oxford_sim::{
    HZ, Pose, UNIT,
    protocol::{HORSE_STEP_MM, STEP_MM, bits, gait, garb, kind::*},
};
use std::{
    collections::HashMap,
    f32::consts::{PI, TAU},
};

fn arc(angle: f32) -> f32 {
    angle - TAU * (angle / TAU).round()
}

pub(crate) fn smooth(low: f32, high: f32, x: f32) -> f32 {
    let t = ((x - low) / (high - low)).clamp(0., 1.);
    t * t * (3. - 2. * t)
}

fn directed(p: Pose) -> bool {
    let x = p.dx as f32 / UNIT as f32;
    let z = p.dz as f32 / UNIT as f32;
    (x * x + z * z - 1.).abs() < 0.02
}

fn point(p: &mut Pose, angle: f32) {
    let (sin, cos) = angle.sin_cos();
    p.dx = (sin * UNIT as f32).round() as i32;
    p.dz = (cos * UNIT as f32).round() as i32;
}

// Read the same atlas address at every street corner, even while stopped.
// The chosen walking pace, rather than the instantaneous speed in a queue,
// selects the gait. The player and grooms have separate fitted outfits.
fn walk(row: &mut OxfordMotion) {
    let p = row.pose;
    let id = u64::from(p.id);
    let (style, dress, age, pace, companion) = if matches!(p.kind, RESIDENT | TOWNSPERSON) {
        let style = bits::outfit(p.flags);
        let cut = style.saturating_sub(garb::BASE) / garb::VARIANTS;
        (
            style,
            cut & 4 != 0,
            cut & 3,
            bits::pace(p.flags),
            bits::companion(p.flags),
        )
    } else {
        let style = ((id * 37 + id / 17 * 13) % 120) as u32;
        (style, style % 5 < 2, 2, 1200, 0)
    };
    let seed = (style + 1).wrapping_mul(0x9e3779b1);
    let height = (id * 7 % 11) as f32;
    // A worker keeps the same stature on the pavement as at a fitted
    // chair, time recorder or bench. This also keeps stride length in step.
    let fitted = matches!(p.kind, RESIDENT | TOWNSPERSON) && bits::fitted(p.flags) != 0;
    let scale = match age {
        _ if fitted => 1.,
        0 => 0.625 + height * 0.022,
        3 => (if dress { 0.83 } else { 0.89 }) + height * 0.013,
        _ => (if dress { 0.855 } else { 0.915 }) + height * 0.014,
    };
    let unsteady = if p.parent == 0
        && companion == 0
        && age != 0
        && (p.kind == RESIDENT || p.kind == TOWNSPERSON && (p.action & 0xffff) < 16)
    {
        bits::unsteady(p.flags)
    } else {
        0
    };
    let clip = match (companion, age, dress, pace) {
        _ if unsteady > 1 => gait::STAGGER,
        _ if unsteady == 1 => gait::SWAY,
        (1, ..) => gait::PUSH_PRAM,
        (2, ..) => gait::WALK_DOG,
        (_, 0, true, _) => gait::CHILD_DRESS,
        (_, 0, false, _) => gait::HURRY,
        (_, 3, true, _) => gait::SLOW_DRESS,
        (_, 3, false, _) => gait::ELDER,
        (_, _, true, 1241..) => gait::QUICK_DRESS,
        (_, _, true, _) => gait::DRESS,
        (_, _, false, ..1110) => gait::STROLL,
        (_, _, false, 1431..) => gait::BRISK,
        (_, _, false, 1311..) => gait::PURPOSEFUL,
        _ if id % 3 == 0 => gait::AMBLE,
        _ => gait::WALK,
    };
    row.clip = clip;
    row.stride = STEP_MM[clip as usize] as f32 * 0.002 * scale;
    row.style = style;
    row.dress = u32::from(dress);
    row.scale = scale;
    row.build = if fitted { 1. } else { 0.89 + ((seed >> 20) & 7) as f32 * 0.034 };
}

// One wider, bracing footfall occupies two consecutive stride clips.
// Select both from the same travelled distance. Stopping at a crossing
// or seeking back into the walk cannot skip or repeat the recovery.
fn stagger(row: &mut OxfordMotion) {
    let p = row.pose;
    let cycles = p.travel as f64 / (1000. * row.stride as f64);
    row.phase = cycles.rem_euclid(1.) as f32;
    let period = if bits::unsteady(p.flags) == 3 { 5 } else { 10 } + p.id % 4;
    let step = cycles.floor() as u32 + p.id % period;
    let left = (step / period + p.id) & 1 == 0;
    row.clip = match (step % period, left) {
        (0, true) => gait::CATCH_LEFT,
        (1, true) => gait::RECOVER_LEFT,
        (0, false) => gait::CATCH_RIGHT,
        (1, false) => gait::RECOVER_RIGHT,
        _ => gait::STAGGER,
    };
}

impl OxfordMotion {
    fn new(p: Pose) -> Self {
        let mut row = Self {
            pose: p,
            heading: (p.dx as f32).atan2(p.dz as f32),
            ..Self::default()
        };
        if matches!(p.kind, CARRIAGE | MOTOR) {
            row.steer = bits::steering(p.flags) as f32 / 1000.;
            if p.kind == MOTOR {
                row.pitch = bits::pitch(p.parent) as f32 / 1000.;
                row.bank = bits::bank(p.parent) as f32 / 1000.;
            }
        } else if p.kind == DRAY {
            row.steer = (bits::dray_steering(p.flags) as f32 / UNIT as f32)
                .clamp(-1., 1.)
                .asin();
        }
        match p.kind {
            RESIDENT | TOWNSPERSON | PLAYER | GROOM => walk(&mut row),
            CARRIAGE | MOTOR | HORSE | TOW_HORSE | DRAY => {
                let back = p.speed < 0 || p.kind == HORSE && bits::backing(p.flags) != 0;
                row.stride =
                    HORSE_STEP_MM[back as usize] as f32 * if back { -0.001 } else { 0.001 };
            }
            CATTLE => row.stride = 0.92,
            _ => return row,
        }
        row.phase = (p.travel as f64 / (1000. * row.stride as f64)).rem_euclid(1.) as f32;
        row.weight = smooth(35., 410., (p.speed as f32).abs());
        row
    }

    fn follows(&self, last: &Self, dt: f32) -> bool {
        let (a, b) = (last.pose, self.pose);
        if a.kind != b.kind
            || b.kind != MOTOR && a.parent != b.parent
            || matches!(b.kind, CARRIAGE | MOTOR) && bits::model(a.flags) != bits::model(b.flags)
            || b.kind == TRAIN
                && (b.travel < a.travel
                    || bits::train_reverse(a.flags) != bits::train_reverse(b.flags))
            || b.kind == PHOTOGRAPHER && a.flags != b.flags
        {
            return false;
        }
        let dx = b.x.abs_diff(a.x) as f32;
        let dz = b.z.abs_diff(a.z) as f32;
        let dy = b.y.abs_diff(a.y) as f32;
        // Exclude relocations even if the host published them in the
        // same generation. Long train and aircraft steps have more room.
        if matches!(b.kind, RESIDENT | TOWNSPERSON) {
            return dy < 500. && dx * dx + dz * dz < (3500. * dt + 35.).powi(2);
        }
        let bound = 1200. + dt * 60_000.;
        dy < bound
            && dx * dx + dz * dz < bound * bound
            && b.travel.wrapping_sub(a.travel).unsigned_abs() as f32 <= bound
    }

    fn connect(&mut self, last: Self, dt: f32) {
        self.continuous = 1;
        let p = self.pose;
        let old = last.pose;
        if matches!(p.kind, RESIDENT | TOWNSPERSON) && directed(p) && directed(old) {
            if dt == 0. {
                *self = last;
                return;
            }
            let x = (p.x - old.x) as f32 * 0.001;
            let z = (p.z - old.z) as f32 * 0.001;
            let distance = (x * x + z * z).sqrt();
            let speed = distance / dt;
            if speed > 0.12 {
                let u = p.dx as f32 / UNIT as f32;
                let v = p.dz as f32 / UNIT as f32;
                let steer = (x * v - z * u).atan2((x * u + z * v).max(0.08 * dt));
                self.heading += steer * smooth(0.12, 0.58, speed);
            }
            let yaw = (arc(self.heading - last.heading) * (1. - (-10. * dt).exp()))
                .clamp(-3.5 * dt, 3.5 * dt);
            self.heading = arc(last.heading + yaw);
            point(&mut self.pose, self.heading);
            // Plant both feet before changing between a step and a pivot.
            let turn = yaw.abs();
            let turning = last.stride == 0.;
            let pivot = if turning {
                turn > dt * 0.65 && distance < turn * 0.43
            } else {
                turn > dt * 1.05 && distance < turn * 0.29
            };
            let settle = turning != pivot && last.weight > 0.11;
            let pivot = if settle { turning } else { pivot };
            let step = if pivot {
                self.stride = 0.;
                turn / PI
            } else {
                distance / self.stride
            };
            self.phase = (last.phase + step).fract();
            let target = if settle {
                0.
            } else if pivot {
                1.
            } else {
                smooth(0.035, 0.41, speed)
            };
            self.weight = target + (last.weight - target) * (-16. * dt).exp();
            if (self.weight - target).abs() < 0.01 {
                self.weight = target;
            }
        } else if matches!(p.kind, CARRIAGE | MOTOR | DRAY) {
            // Integrate at published axles, never per display refresh.
            // The outside tyre travels farther and the steered axle
            // traces a longer arc than the rear wheels.
            self.turn = last.turn + arc(last.heading - self.heading);
            let steer = (self.steer + last.steer) * 0.5;
            let metres = p.travel.wrapping_sub(old.travel) as f32 * 0.001;
            self.front = last.front + metres * (1. / steer.cos().max(0.1) - 1.);
        }
    }
}

#[derive(Clone, Copy)]
struct Interval {
    from: OxfordMotion,
    to: OxfordMotion,
}

impl Interval {
    fn sample(&self, f: f32) -> OxfordMotion {
        let Self { from: a, to: b } = *self;
        // Bell pitch, tick and strike age are discrete, not a velocity
        // and odometer. Keep the three values from the same instant.
        if b.continuous == 0 || f >= 1. || b.pose.kind == BELL {
            return b;
        }
        let mut m = b;
        let (p, q) = (a.pose, b.pose);
        let mix = |x: f32, y: f32| x + (y - x) * f;
        // Interpolate the difference, preserving mm precision far from the
        // origin and across a signed odometer rollover.
        let mm = |x: i32, y: i32| x.wrapping_add((y.wrapping_sub(x) as f32 * f).round() as i32);
        m.pose.x = mm(p.x, q.x);
        m.pose.y = mm(p.y, q.y);
        m.pose.z = mm(p.z, q.z);
        m.pose.speed = mm(p.speed, q.speed);
        if !matches!(q.kind, LOCK | GATE | CRICKET | MILL)
            && !(q.kind == PHOTOGRAPHER && q.flags == 0)
        {
            m.pose.travel = mm(p.travel, q.travel);
        }
        if a.heading != b.heading && directed(p) && directed(q) {
            m.heading = arc(a.heading + arc(b.heading - a.heading) * f);
            point(&mut m.pose, m.heading);
        }
        m.steer = mix(a.steer, b.steer);
        m.pitch = mix(a.pitch, b.pitch);
        m.bank = mix(a.bank, b.bank);
        m.turn = mix(a.turn, b.turn);
        m.front = mix(a.front, b.front);
        m.acceleration = mix(a.acceleration, b.acceleration);
        m.slip = mix(a.slip, b.slip);
        m.weight = mix(a.weight, b.weight);
        // The high half of a town action is a wrapping stroke, e.g. the
        // cleaver over its block. Keep item and task switches discrete.
        if q.kind == BEER_ENGINE && q.action >= p.action {
            m.pose.action = mm(p.action as i32, q.action as i32) as u32;
        } else if q.kind == TOWNSPERSON && p.action as u16 == q.action as u16 {
            let advance = q.action.wrapping_sub(p.action) >> 16;
            let phase = (p.action >> 16) + (advance as f32 * f).round() as u32;
            m.pose.action = (phase << 16) | (q.action & 0xffff);
        }
        if matches!(q.kind, RESIDENT | TOWNSPERSON) {
            m.phase = (a.phase + (b.phase - a.phase).rem_euclid(1.) * f).fract();
        } else if m.stride != 0. {
            m.phase = (m.pose.travel as f64 / (1000. * m.stride as f64)).rem_euclid(1.) as f32;
        }
        m
    }
}

#[derive(Default)]
pub struct OxfordPresentation {
    // The native renderer can borrow a compiled crossing even when the
    // corresponding road or landscape page isn't resident.
    #[cfg(not(target_arch = "wasm32"))]
    city: Option<std::sync::Arc<oxford_sim::City>>,
    sounds: crate::acoustics::Street,
    tyres: tyres::Tyres,
    footing: footing::Footing,
    generation: Option<u32>,
    tick: u64,
    begin: f64,
    shown: f64,
    rate: f64,
    prior: HashMap<u32, (OxfordMotion, usize)>,
    intervals: Vec<Interval>,
    rows: Vec<OxfordMotion>,
}

impl OxfordPresentation {
    fn push(&mut self, poses: impl Iterator<Item = Pose>, tick: u64, generation: u32) {
        let gap = tick.saturating_sub(self.tick);
        let same_run = self.generation == Some(generation) && tick >= self.tick;
        let continuous = same_run && gap as f64 <= 12. * self.rate.clamp(1., 8.);
        self.prior.clear();
        if continuous {
            for (i, s) in self.intervals.iter().enumerate() {
                self.prior.insert(s.to.pose.id, (s.to, i));
            }
        } else {
            self.shown = tick as f64;
            // A slow street upload can interrupt interpolation while the
            // same road remains in view. Only a new timeline erases its ink.
            if !same_run {
                self.tyres.clear();
            }
        }
        self.intervals.clear();
        self.tick = tick;
        self.generation = Some(generation);
        self.begin = self.shown;
        let dt = gap as f32 / HZ as f32;
        for p in poses {
            let mut to = OxfordMotion::new(p);
            let from = if let Some(&(old, i)) = self.prior.get(&p.id)
                && to.follows(&old, dt)
            {
                to.connect(old, dt);
                if p.kind == MOTOR && self.tyres.motor(p) {
                    tyres::braking(&mut to, old, dt);
                }
                self.rows[i]
            } else {
                to
            };
            self.intervals.push(Interval { from, to });
        }
        // More than one publication may arrive before a paint. Preserve
        // the actual display point and never retain an input pointer.
        self.rows.clear();
        self.rows.extend(self.intervals.iter().map(|s| s.from));
    }
    fn fraction(&self) -> f64 {
        let span = self.tick as f64 - self.begin;
        if span > 0. {
            (self.shown - self.begin) / span
        } else {
            1.
        }
    }
    fn sample(&mut self, elapsed: f64, rate: f64) {
        let previous = self.shown;
        let end = self.tick as f64;
        self.rate = if rate.is_finite() { rate } else { 0. };
        self.shown = if self.rate > 0. && elapsed.is_finite() && elapsed <= 0.25 {
            let step = elapsed.max(0.) * HZ as f64 * self.rate;
            // Keep a little interpolation room for uneven snapshot delivery.
            // Correct the clock gently outside a one-tick band. Retain the
            // three-tick latency bound and never predict through a collision.
            let spare = (end - self.shown - step) / self.rate;
            let correction = (spare - spare.clamp(0.35, 1.35)).clamp(-1., 1.);
            let advance = step * (1. + 0.1 * correction);
            (self.shown + advance).max(end - 3. * self.rate).min(end)
        } else {
            end
        };
        let f = self.fraction() as f32;
        let seconds = (self.shown / HZ as f64).rem_euclid(86_400.) as f32;
        for (row, interval) in self.rows.iter_mut().zip(&self.intervals) {
            let last = *row;
            *row = interval.sample(f);
            if row.pose.kind == PLAYER {
                let dt = (self.shown - previous) / HZ as f64;
                self.footing.sample(last.pose, row, dt as f32, elapsed as f32, self.rate);
            }
            if row.pose.kind == MOTOR && row.slip != last.slip && row.continuous != 0 {
                self.tyres.mark(last, *row, self.shown);
            }
            if matches!(row.pose.kind, RESIDENT | TOWNSPERSON | PLAYER) {
                if row.clip == gait::STAGGER && row.stride > 0. {
                    stagger(row);
                }
                let id = row.pose.id;
                let scan = seconds * (0.88 + 0.036 * (id % 9) as f32) + (id % 997) as f32 * 2.39;
                row.gaze = 0.35 * smooth(0.22, 0.91, scan.sin()) * (0.53 * scan).sin()
                    + 0.048 * (1.63 * scan).sin();
            }
        }
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_present_create() -> *mut OxfordPresentation {
    Box::into_raw(Box::default())
}

#[cfg(not(target_arch = "wasm32"))]
#[unsafe(no_mangle)]
pub extern "C" fn ox_present_surfaces(h: &mut OxfordPresentation, sim: &crate::OxfordSim) -> i32 {
    h.city = sim.city.clone();
    if h.city.is_some() { OX_OK } else { OX_ERROR }
}

#[cfg(not(target_arch = "wasm32"))]
#[unsafe(no_mangle)]
pub extern "C" fn ox_present_bridge(h: &OxfordPresentation, x: i32, z: i32) -> f32 {
    h.city
        .as_ref()
        .and_then(|c| c.crossing_level(x, z))
        .map_or(f32::NAN, |y| y as f32 * 0.001)
}

/// # Safety
/// Release this handle once, after all row reads have finished.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn ox_present_destroy(handle: *mut OxfordPresentation) {
    if !handle.is_null() {
        drop(unsafe { Box::from_raw(handle) })
    }
}

/// # Safety
/// The caller lends count readable poses from a separate buffer for this call.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn ox_present_push(
    h: &mut OxfordPresentation,
    poses: *const Pose,
    count: u32,
    tick: u64,
    generation: u32,
) -> i32 {
    if count != 0 && poses.is_null() || count as usize > isize::MAX as usize / size_of::<Interval>()
    {
        return OX_ERROR;
    }
    // The web transfer buffer comes from ox_alloc and need not be aligned.
    h.push(
        (0..count as usize).map(|i| unsafe { poses.add(i).read_unaligned() }),
        tick,
        generation,
    );
    OX_OK
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_present_sample(
    h: &mut OxfordPresentation,
    elapsed_seconds: f64,
    rate: f64,
) -> u32 {
    h.sample(elapsed_seconds, rate);
    h.rows.len() as u32
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_present_walk(h: &OxfordPresentation) -> *const footing::OxfordWalk {
    &h.footing.view
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_present_rows(h: &OxfordPresentation) -> *const OxfordMotion {
    h.rows.as_ptr()
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_motor_axle(h: &mut OxfordPresentation, model: u32, rear: f32, track: f32) {
    h.tyres.axle(model, rear, track);
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_present_skids(
    h: &mut OxfordPresentation,
    eye_x: f32,
    eye_z: f32,
    x: f32,
    z: f32,
    c: f32,
    s: f32,
) -> *const tyres::Field {
    h.tyres.field(h.shown, [eye_x, eye_z], [x, z], c, s)
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_present_tick(h: &OxfordPresentation) -> f64 {
    h.shown
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_present_fraction(h: &OxfordPresentation) -> f64 {
    h.fraction()
}

/// # Safety
/// The host lends a packed survey of `words` readable floats.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn ox_sound_water(
    h: &mut OxfordPresentation,
    data: *const f32,
    words: u32,
) -> i32 {
    if data.is_null() || words % 9 != 0 || words > 9 * 100_000 {
        return OX_ERROR;
    }
    for i in 0..(words / 9) as usize {
        let line = unsafe { data.cast::<[f32; 9]>().add(i).read_unaligned() };
        if !h.sounds.waterways.add(line) {
            return OX_ERROR;
        }
    }
    OX_OK
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_sound_team(
    h: &mut OxfordPresentation,
    model: u32,
    count: u32,
    front_axle: u32,
    dray: u32,
) {
    h.sounds.team(model, count, front_axle != 0, dray != 0);
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_present_sounds(
    h: &mut OxfordPresentation,
    e: f32,
    s: f32,
    y: f32,
    right_e: f32,
    right_s: f32,
) -> u32 {
    h.sounds.listen(
        &h.rows,
        &h.tyres,
        h.shown,
        h.generation,
        [e, s, y],
        [right_e, right_s],
    );
    h.sounds.notes.len() as u32
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_sound_rows(h: &OxfordPresentation) -> *const crate::acoustics::OxfordSound {
    h.sounds.notes.as_ptr()
}
