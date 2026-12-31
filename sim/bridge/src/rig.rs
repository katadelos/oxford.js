//! Articulation for visible actors only. Coordinates are local to the
//! authored model. Ground queries and skin anchors come from each renderer.
use crate::{
    OxfordDrayRig, OxfordLeadRig, OxfordMotorRig, OxfordTeamRig, presentation::smooth, tack::*,
};
use oxford_sim::protocol::bits;
use std::f64::consts::TAU;

// Keep the odometer in double precision until the angle fits in one
// revolution. A pooled rig never inherits its last occupant's wheel phase.
fn roll(distance: f64, radius: f64) -> f32 {
    (-distance / radius % TAU) as f32
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_motor_rig(
    out: &mut OxfordMotorRig,
    travel: f64,
    slip: f32,
    steer: f32,
    turn: f32,
    extra: f32,
    radius: f32,
    track: f32,
    wheelbase: f32,
    pin: f32,
    fl: f32,
    fr: f32,
    rl: f32,
    rr: f32,
) {
    // +X to the right, -Z forward. The two kingpins are inboard of
    // the tyres. At right lock the right knuckle has the tighter angle.
    let tangent = steer.tan();
    let lock = |x| -tangent.atan2(1. - x * tangent / wheelbase);
    let front = travel + extra as f64;
    let rear = travel - slip as f64;
    let rear_arc = (0.5 * track * turn) as f64;
    let front_arc = (pin * turn) as f64;
    *out = OxfordMotorRig {
        height: (fl + fr + rl + rr) / 4.,
        pitch: (fl + fr - rl - rr).atan2(2. * wheelbase),
        bank: (fr + rr - fl - rl).atan2(2. * track),
        left_lock: lock(-pin),
        right_lock: lock(pin),
        rear_left: roll(rear + rear_arc, radius as f64),
        rear_right: roll(rear - rear_arc, radius as f64),
        front_left: roll(front + front_arc, radius as f64),
        front_right: roll(front - front_arc, radius as f64),
        wheel: -1.6 * steer,
        grip: (0.5 + 0.8 * steer).clamp(0., 1.),
        look: -0.32 * steer,
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_team_rig(
    out: &mut OxfordTeamRig,
    travel: f64,
    steer: f32,
    turn: f32,
    extra: f32,
    front: u32,
    lift: f32,
    board: f32,
) {
    // The front axle turns about the kingbolt 1.38 m forward of the
    // body datum. A two-wheeler carries its shafts rigidly with the body.
    let angle = if front != 0 { -steer } else { 0. };
    let (sin, cos) = angle.sin_cos();
    let distance = if front != 0 {
        travel + extra as f64
    } else {
        travel
    };
    // NT 272938.1. The nose-heavy hansom rests on its gravel irons.
    // When the groom lifts the shafts both tyres stay on the ground.
    let tip = lift * if lift < 0. { 0.157 } else { 0.228 };
    let (rise, level) = tip.sin_cos();
    // NT 272938.1. The driver trips the catch as the fare steps up.
    // Mirror the off-side hinge through the centre of the footboard.
    let door = -1.49 * smooth(0.36, 0.48, board) * (1. - smooth(0.955, 1., board));
    let (s, c) = door.sin_cos();
    *out = OxfordTeamRig {
        angle,
        pivot_x: 1.38 * (1. - cos),
        pivot_z: 1.38 * sin,
        saddle_x: 1.38 + 1.53 * cos,
        saddle_z: -1.53 * sin,
        tip,
        tip_x: 0.73 * rise,
        tip_y: 0.73 * (1. - level),
        rear_roll: roll(travel, 0.73),
        front_roll: roll(distance, 0.47),
        distance: distance as f32,
        sweep: turn - angle,
        door,
        door_x: 0.723 * (1. - c) - 0.583 * s,
        door_z: 0.583 * (1. - c) + 0.723 * s,
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_dray_rig(
    out: &mut OxfordDrayRig,
    travel: f64,
    extra: f32,
    axle_height: f32,
    horse_height: f32,
    pitch: f32,
) {
    // The horse follows its own incline. Express the centre of the
    // front hub in that frame before pitching the shafts through the tugs.
    let (sin, cos) = pitch.sin_cos();
    let dy = axle_height + 0.43 - horse_height;
    let x = dy * sin - 2.91 * cos;
    let y = dy * cos + 2.91 * sin;
    let shaft_pitch = (1.14 - y).atan2(0.183 - x) - 0.71_f32.atan2(3.093);
    *out = OxfordDrayRig {
        rear_roll: roll(travel, 0.52),
        front_roll: roll(travel + extra as f64, 0.43),
        shaft_pitch,
        shaft_x: x + 0.43 * shaft_pitch.sin(),
        shaft_y: y - 0.43 * shaft_pitch.cos(),
    }
}

// Armatage, The Horse (1896), Harnessing and Putting-to. Lower the
// shafts, hook each trace, then secure the holdbacks.
#[unsafe(no_mangle)]
pub extern "C" fn ox_tack(flags: u32) -> u32 {
    let harness = bits::harness(flags);
    let hitch = bits::hitch(flags);
    let mut parts = if harness >= 860 { BRIDLE } else { HALTER };
    if harness >= 200 {
        parts |= COLLAR;
    }
    if harness >= 550 {
        parts |= SADDLE;
        if hitch >= 100 {
            parts |= TUGS;
        }
        parts |= if hitch >= 350 { NEARTRACE } else { NEARLOOP };
        parts |= if hitch >= 550 { OFFTRACE } else { OFFLOOP };
        if hitch >= 720 {
            parts |= NEARHOLD;
        }
        if hitch >= 860 {
            parts |= OFFHOLD;
        }
        if hitch >= 950 {
            parts |= BELLYBAND;
        }
    }
    parts
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_lead_rig(out: &mut OxfordLeadRig, span: f32, seconds: f64) -> u32 {
    // Slack from the ring to the near hand, between the palms, then a
    // loose bight outside the foreleg. Never span a detached team.
    if span * span >= 1.3 {
        return 0;
    }
    *out = OxfordLeadRig {
        slack: 0.047 + 0.115 * (1. - smooth(0.26, 0.67, span)),
        between: 0.092,
        bight: 0.308 + 0.023 * (2.65 * seconds).sin() as f32,
        drop: 0.157,
    };
    1
}
