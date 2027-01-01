// Generated from sim/protocol.json by tools/sim-protocol.py.

#[repr(C)]
#[derive(Clone, Copy, Default)]
pub struct OxfordMotion {
    pub pose: Pose,
    pub heading: f32,
    pub steer: f32,
    pub pitch: f32,
    pub bank: f32,
    pub turn: f32,
    pub front: f32,
    pub acceleration: f32,
    pub slip: f32,
    pub stride: f32,
    pub phase: f32,
    pub weight: f32,
    pub continuous: u32,
    pub clip: u32,
    pub style: u32,
    pub dress: u32,
    pub scale: f32,
    pub build: f32,
    pub gaze: f32,
    pub heave: f32,
    pub pitch_spring: f32,
    pub roll_spring: f32,
    pub surge: f32,
    pub sway: f32,
    pub gaze_turn: f32,
}

const _: () = assert!(std::mem::offset_of!(Pose, id) == 0);
const _: fn(Pose) -> u32 = |row| row.id;
const _: () = assert!(std::mem::offset_of!(Pose, kind) == 4);
const _: fn(Pose) -> u32 = |row| row.kind;
const _: () = assert!(std::mem::offset_of!(Pose, x) == 8);
const _: fn(Pose) -> i32 = |row| row.x;
const _: () = assert!(std::mem::offset_of!(Pose, y) == 12);
const _: fn(Pose) -> i32 = |row| row.y;
const _: () = assert!(std::mem::offset_of!(Pose, z) == 16);
const _: fn(Pose) -> i32 = |row| row.z;
const _: () = assert!(std::mem::offset_of!(Pose, dx) == 20);
const _: fn(Pose) -> i32 = |row| row.dx;
const _: () = assert!(std::mem::offset_of!(Pose, dz) == 24);
const _: fn(Pose) -> i32 = |row| row.dz;
const _: () = assert!(std::mem::offset_of!(Pose, speed) == 28);
const _: fn(Pose) -> i32 = |row| row.speed;
const _: () = assert!(std::mem::offset_of!(Pose, travel) == 32);
const _: fn(Pose) -> i32 = |row| row.travel;
const _: () = assert!(std::mem::offset_of!(Pose, flags) == 36);
const _: fn(Pose) -> u32 = |row| row.flags;
const _: () = assert!(std::mem::offset_of!(Pose, action) == 40);
const _: fn(Pose) -> u32 = |row| row.action;
const _: () = assert!(std::mem::offset_of!(Pose, parent) == 44);
const _: fn(Pose) -> u32 = |row| row.parent;
const _: () = assert!(std::mem::offset_of!(Pose, power) == 48);
const _: fn(Pose) -> u32 = |row| row.power;
const _: () = assert!(std::mem::offset_of!(Pose, road) == 52);
const _: fn(Pose) -> u32 = |row| row.road;
const _: () = assert!(std::mem::offset_of!(Pose, controls) == 56);
const _: fn(Pose) -> u32 = |row| row.controls;
const _: () = assert!(std::mem::size_of::<Pose>() == 60);
const _: () = assert!(std::mem::offset_of!(OxfordMotion, pose) == 0);
const _: fn(OxfordMotion) -> Pose = |row| row.pose;
const _: () = assert!(std::mem::offset_of!(OxfordMotion, heading) == 60);
const _: fn(OxfordMotion) -> f32 = |row| row.heading;
const _: () = assert!(std::mem::offset_of!(OxfordMotion, steer) == 64);
const _: fn(OxfordMotion) -> f32 = |row| row.steer;
const _: () = assert!(std::mem::offset_of!(OxfordMotion, pitch) == 68);
const _: fn(OxfordMotion) -> f32 = |row| row.pitch;
const _: () = assert!(std::mem::offset_of!(OxfordMotion, bank) == 72);
const _: fn(OxfordMotion) -> f32 = |row| row.bank;
const _: () = assert!(std::mem::offset_of!(OxfordMotion, turn) == 76);
const _: fn(OxfordMotion) -> f32 = |row| row.turn;
const _: () = assert!(std::mem::offset_of!(OxfordMotion, front) == 80);
const _: fn(OxfordMotion) -> f32 = |row| row.front;
const _: () = assert!(std::mem::offset_of!(OxfordMotion, acceleration) == 84);
const _: fn(OxfordMotion) -> f32 = |row| row.acceleration;
const _: () = assert!(std::mem::offset_of!(OxfordMotion, slip) == 88);
const _: fn(OxfordMotion) -> f32 = |row| row.slip;
const _: () = assert!(std::mem::offset_of!(OxfordMotion, stride) == 92);
const _: fn(OxfordMotion) -> f32 = |row| row.stride;
const _: () = assert!(std::mem::offset_of!(OxfordMotion, phase) == 96);
const _: fn(OxfordMotion) -> f32 = |row| row.phase;
const _: () = assert!(std::mem::offset_of!(OxfordMotion, weight) == 100);
const _: fn(OxfordMotion) -> f32 = |row| row.weight;
const _: () = assert!(std::mem::offset_of!(OxfordMotion, continuous) == 104);
const _: fn(OxfordMotion) -> u32 = |row| row.continuous;
const _: () = assert!(std::mem::offset_of!(OxfordMotion, clip) == 108);
const _: fn(OxfordMotion) -> u32 = |row| row.clip;
const _: () = assert!(std::mem::offset_of!(OxfordMotion, style) == 112);
const _: fn(OxfordMotion) -> u32 = |row| row.style;
const _: () = assert!(std::mem::offset_of!(OxfordMotion, dress) == 116);
const _: fn(OxfordMotion) -> u32 = |row| row.dress;
const _: () = assert!(std::mem::offset_of!(OxfordMotion, scale) == 120);
const _: fn(OxfordMotion) -> f32 = |row| row.scale;
const _: () = assert!(std::mem::offset_of!(OxfordMotion, build) == 124);
const _: fn(OxfordMotion) -> f32 = |row| row.build;
const _: () = assert!(std::mem::offset_of!(OxfordMotion, gaze) == 128);
const _: fn(OxfordMotion) -> f32 = |row| row.gaze;
const _: () = assert!(std::mem::offset_of!(OxfordMotion, heave) == 132);
const _: fn(OxfordMotion) -> f32 = |row| row.heave;
const _: () = assert!(std::mem::offset_of!(OxfordMotion, pitch_spring) == 136);
const _: fn(OxfordMotion) -> f32 = |row| row.pitch_spring;
const _: () = assert!(std::mem::offset_of!(OxfordMotion, roll_spring) == 140);
const _: fn(OxfordMotion) -> f32 = |row| row.roll_spring;
const _: () = assert!(std::mem::offset_of!(OxfordMotion, surge) == 144);
const _: fn(OxfordMotion) -> f32 = |row| row.surge;
const _: () = assert!(std::mem::offset_of!(OxfordMotion, sway) == 148);
const _: fn(OxfordMotion) -> f32 = |row| row.sway;
const _: () = assert!(std::mem::offset_of!(OxfordMotion, gaze_turn) == 152);
const _: fn(OxfordMotion) -> f32 = |row| row.gaze_turn;
const _: () = assert!(std::mem::size_of::<OxfordMotion>() == 156);
const OX_ABI: i32 = 2;
const OX_OK: i32 = 0;
const OX_IDLE: i32 = 1;
const OX_STOPPED: i32 = 2;
const OX_YIELD: i32 = 3;
const OX_ERROR: i32 = -1;
const LAYOUT: &[u8] = br#"{"stride":15,"offset":{"id":0,"kind":1,"x":2,"y":3,"z":4,"dx":5,"dz":6,"speed":7,"travel":8,"flags":9,"action":10,"parent":11,"power":12,"road":13,"controls":14},"motion":{"stride":39,"offset":{"pose":0,"heading":15,"steer":16,"pitch":17,"bank":18,"turn":19,"front":20,"acceleration":21,"slip":22,"stride":23,"phase":24,"weight":25,"continuous":26,"clip":27,"style":28,"dress":29,"scale":30,"build":31,"gaze":32,"heave":33,"pitch_spring":34,"roll_spring":35,"surge":36,"sway":37,"gaze_turn":38}},"OX_ABI":2,"OX_OK":0,"OX_IDLE":1,"OX_STOPPED":2,"OX_YIELD":3,"OX_ERROR":-1}"#;

#[repr(C)]
pub struct OxfordMotorRig {
    pub height: f32,
    pub pitch: f32,
    pub bank: f32,
    pub left_lock: f32,
    pub right_lock: f32,
    pub rear_left: f32,
    pub rear_right: f32,
    pub front_left: f32,
    pub front_right: f32,
    pub wheel: f32,
    pub grip: f32,
    pub look: f32,
}
const _: () = assert!(std::mem::size_of::<OxfordMotorRig>() == 48);

#[repr(C)]
pub struct OxfordTeamRig {
    pub angle: f32,
    pub pivot_x: f32,
    pub pivot_z: f32,
    pub saddle_x: f32,
    pub saddle_z: f32,
    pub tip: f32,
    pub tip_x: f32,
    pub tip_y: f32,
    pub rear_roll: f32,
    pub front_roll: f32,
    pub distance: f32,
    pub sweep: f32,
    pub door: f32,
    pub door_x: f32,
    pub door_z: f32,
}
const _: () = assert!(std::mem::size_of::<OxfordTeamRig>() == 60);

#[repr(C)]
pub struct OxfordDrayRig {
    pub rear_roll: f32,
    pub front_roll: f32,
    pub shaft_pitch: f32,
    pub shaft_x: f32,
    pub shaft_y: f32,
}
const _: () = assert!(std::mem::size_of::<OxfordDrayRig>() == 20);

#[repr(C)]
pub struct OxfordCaskRig {
    pub x: f32,
    pub y: f32,
    pub z: f32,
    pub roll: f32,
}
const _: () = assert!(std::mem::size_of::<OxfordCaskRig>() == 16);

#[repr(C)]
pub struct OxfordLeadRig {
    pub slack: f32,
    pub between: f32,
    pub bight: f32,
    pub drop: f32,
}
const _: () = assert!(std::mem::size_of::<OxfordLeadRig>() == 16);

mod tack {
    pub const HALTER: u32 = 1;
    pub const BRIDLE: u32 = 2;
    pub const COLLAR: u32 = 4;
    pub const SADDLE: u32 = 8;
    pub const TUGS: u32 = 16;
    pub const NEARTRACE: u32 = 32;
    pub const OFFTRACE: u32 = 64;
    pub const NEARHOLD: u32 = 128;
    pub const OFFHOLD: u32 = 256;
    pub const NEARLOOP: u32 = 512;
    pub const OFFLOOP: u32 = 1024;
    pub const BELLYBAND: u32 = 2048;
}
