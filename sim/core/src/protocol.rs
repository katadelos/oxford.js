// Generated from sim/protocol.json by tools/sim-protocol.py.

use serde::{Deserialize, Serialize};

#[repr(C)]
#[derive(Debug, Default, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
pub struct Pose {
    pub id: u32,
    pub kind: u32,
    pub x: i32,
    pub y: i32,
    pub z: i32,
    pub dx: i32,
    pub dz: i32,
    pub speed: i32,
    pub travel: i32,
    pub flags: u32,
    pub action: u32,
    pub parent: u32,
    pub power: u32,
    pub road: u32,
    pub controls: u32,
}

#[rustfmt::skip]
pub const STEP_MM: [u32; 113] = [0, 555, 680, 749, 555, 483, 0, 0, 0, 660, 0, 0, 0, 0, 0, 0, 0, 555, 0, 0, 0, 0, 604, 0, 0, 0, 0, 0, 0, 0, 0, 0, 609, 566, 715, 538, 0, 0, 0, 0, 493, 0, 0, 582, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 555, 555, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 535, 502, 502, 502, 502, 502];

#[rustfmt::skip]
pub const HORSE_STEP_MM: [u32; 2] = [1840, 980];

pub mod unit {
    pub const HZ: u32 = 60;
    pub const MM: u32 = 1000;
    pub const DIRECTION: u32 = 1000000;
    pub const MILLIRADIAN: u32 = 1000;
    pub const PER_MILLE: u32 = 1000;
    pub const GATE_SWING: u32 = 240;
    pub const ROUTINE_SLOTS: u32 = 32;
    pub const CASK_SECONDS: u32 = 15;
}

pub mod walk_speed {
    pub const NORMAL: u32 = 2600;
    pub const FAST: u32 = 6500;
}

pub mod garb {
    pub const TOWN: u32 = 0;
    pub const MANUAL: u32 = 1;
    pub const RURAL: u32 = 2;
    pub const SERVICE: u32 = 3;
    pub const SHOP: u32 = 4;
    pub const CLERK: u32 = 5;
    pub const AFFLUENT: u32 = 6;
    pub const UNDERGRADUATE: u32 = 7;
    pub const DON: u32 = 8;
    pub const RAILWAY: u32 = 9;
    pub const CONSTABLE: u32 = 10;
    pub const BASE: u32 = 1200;
    pub const VARIANTS: u32 = 32;
}

pub mod gait {
    pub const IDLE: u32 = 0;
    pub const STROLL: u32 = 1;
    pub const WALK: u32 = 2;
    pub const BRISK: u32 = 3;
    pub const DRESS: u32 = 4;
    pub const TURN: u32 = 6;
    pub const QUICK_DRESS: u32 = 9;
    pub const AMBLE: u32 = 22;
    pub const PURPOSEFUL: u32 = 34;
    pub const RESTLESS: u32 = 38;
    pub const ELDER: u32 = 5;
    pub const HURRY: u32 = 32;
    pub const CHILD_DRESS: u32 = 33;
    pub const SLOW_DRESS: u32 = 40;
    pub const PUSH_PRAM: u32 = 55;
    pub const WALK_DOG: u32 = 56;
    pub const SWAY: u32 = 107;
    pub const STAGGER: u32 = 108;
    pub const CATCH_LEFT: u32 = 109;
    pub const RECOVER_LEFT: u32 = 110;
    pub const CATCH_RIGHT: u32 = 111;
    pub const RECOVER_RIGHT: u32 = 112;
}

pub mod kind {
    pub const RESIDENT: u32 = 1;
    pub const CARRIAGE: u32 = 2;
    pub const MOTOR: u32 = 3;
    pub const TRAIN: u32 = 4;
    pub const BOAT: u32 = 5;
    pub const LOCK: u32 = 6;
    pub const GATE: u32 = 7;
    pub const DRAY: u32 = 8;
    pub const PLAYER: u32 = 9;
    pub const CATTLE: u32 = 10;
    pub const CAT: u32 = 11;
    pub const PIGEON: u32 = 12;
    pub const PUNT: u32 = 13;
    pub const AIRCRAFT: u32 = 14;
    pub const CRICKET: u32 = 15;
    pub const PHOTOGRAPHER: u32 = 16;
    pub const MILL: u32 = 17;
    pub const BIRD: u32 = 18;
    pub const SHUNT: u32 = 19;
    pub const HORSE: u32 = 20;
    pub const GROOM: u32 = 21;
    pub const FARE: u32 = 22;
    pub const TOW_HORSE: u32 = 23;
    pub const TRAM: u32 = 24;
    pub const CYCLE: u32 = 25;
    pub const TOWNSPERSON: u32 = 26;
    pub const BELL: u32 = 27;
    pub const BEER_ENGINE: u32 = 28;
    pub const CASK: u32 = 29;
}

pub mod entity {
    pub const RESIDENT: u32 = 1;
    pub const VEHICLE: u32 = 1000000000;
    pub const TRAIN: u32 = 2000000000;
    pub const BOAT: u32 = 2100000000;
    pub const TOW_HORSE: u32 = 2150000000;
    pub const LOCK: u32 = 2200000000;
    pub const ROUTINE: u32 = 2300000000;
    pub const AIRCRAFT: u32 = 2500000000;
    pub const HORSE: u32 = 2600000000;
    pub const GROOM: u32 = 2600000010;
    pub const FARE: u32 = 2600000020;
    pub const ACTIVITY: u32 = 2700000000;
    pub const TRAM: u32 = 2800000000;
    pub const CYCLE: u32 = 2810000000;
    pub const TOWNSPERSON: u32 = 2820000000;
    pub const BELL: u32 = 2830000000;
    pub const CASK: u32 = 2840000000;
    pub const PLAYER: u32 = 3000000000;
    pub const CROSSING_WALKER: u32 = 3999999998;
    pub const CROSSING_CART: u32 = 3999999999;
    pub const GATE: u32 = 4000000000;
    pub const META: u32 = 4294967295;
}

pub mod vehicle_action {
    pub const FREE: u32 = 0;
    pub const APPROACH: u32 = 1;
    pub const PICKUP: u32 = 2;
    pub const BOARDING: u32 = 3;
    pub const RIDING: u32 = 4;
    pub const ARRIVED: u32 = 5;
    pub const CHAUFFEUR: u32 = 6;
    pub const STOP_REQUESTED: u32 = 7;
    pub const ALIGHTING: u32 = 8;
}

pub mod flight_action {
    pub const PARK: u32 = 0;
    pub const BOARD: u32 = 1;
    pub const CLIMB: u32 = 2;
    pub const CRUISE: u32 = 3;
    pub const HOVER: u32 = 4;
    pub const DESCEND: u32 = 5;
    pub const ALIGHT: u32 = 6;
    pub const PILOT: u32 = 7;
}

pub mod lock_action {
    pub const IDLE: u32 = 0;
    pub const UPPER: u32 = 1;
    pub const LOWER: u32 = 2;
    pub const FILL: u32 = 3;
    pub const EMPTY: u32 = 4;
}

pub mod yard_stage {
    pub const YARD: u32 = 1;
    pub const OUT: u32 = 2;
    pub const RANK: u32 = 3;
    pub const BOARDING: u32 = 4;
    pub const FARE: u32 = 5;
    pub const ALIGHTING: u32 = 6;
    pub const HOME: u32 = 7;
}

pub mod groom_task {
    pub const WALK: u32 = 0;
    pub const LEAD: u32 = 1;
    pub const HOLD: u32 = 2;
    pub const BRUSH: u32 = 3;
    pub const FEED: u32 = 4;
    pub const TUGS: u32 = 5;
    pub const TRACES: u32 = 6;
    pub const GIRTH: u32 = 7;
    pub const REINS: u32 = 8;
    pub const RAISE: u32 = 9;
    pub const INSPECT: u32 = 10;
    pub const STEP: u32 = 11;
    pub const CLIMB: u32 = 12;
}

pub mod command {
    pub const RELOCATE: &str = "relocate";
    pub const WALK: &str = "walk";
    pub const HAIL: &str = "hail";
    pub const BOOK: &str = "book";
    pub const BOARD: &str = "board";
    pub const CANCEL: &str = "cancel";
    pub const ALIGHT: &str = "alight";
    pub const FLY: &str = "fly";
    pub const PILOT: &str = "pilot";
    pub const LAND: &str = "land";
    pub const DRIVE: &str = "drive";
    pub const STEER: &str = "steer";
    pub const CHAUFFEUR: &str = "chauffeur";
    pub const BRAKE: &str = "brake";
    pub const LOCK_AUTO: &str = "lock_auto";
    pub const LOCK_MANUAL: &str = "lock_manual";
    pub const LOCK: &str = "lock";
    pub const WEATHER: &str = "weather";
    pub const GEAR: &str = "gear";
    pub const CLUTCH: &str = "clutch";
    pub const CRANK: &str = "crank";
    pub const HORN: &str = "horn";
    pub const LAMPS: &str = "lamps";
    pub const SIGNAL: &str = "signal";
    pub const SERVICE: &str = "service";
    pub const ALL: &[&str] = &[
        RELOCATE,
        WALK,
        HAIL,
        BOOK,
        BOARD,
        CANCEL,
        ALIGHT,
        FLY,
        PILOT,
        LAND,
        DRIVE,
        STEER,
        CHAUFFEUR,
        BRAKE,
        LOCK_AUTO,
        LOCK_MANUAL,
        LOCK,
        WEATHER,
        GEAR,
        CLUTCH,
        CRANK,
        HORN,
        LAMPS,
        SIGNAL,
        SERVICE,
    ];
}

pub mod event {
    pub const ACCEPTED: &str = "accepted";
    pub const REFUSED: &str = "refused";
    pub const RELOCATE: &str = "relocate";
    pub const BLOCKED: &str = "blocked";
    pub const HELD: &str = "held";
    pub const DEADLOCK: &str = "deadlock";
    pub const BOARDED: &str = "boarded";
    pub const ALIGHTED: &str = "alighted";
    pub const CAB_READY: &str = "cab_ready";
    pub const CAB_ARRIVED: &str = "cab_arrived";
    pub const MOTOR_ARRIVED: &str = "motor_arrived";
    pub const TAKEOFF: &str = "takeoff";
    pub const LANDED: &str = "landed";
    pub const GATE_WARNING: &str = "gate_warning";
    pub const GATE_CLOSED: &str = "gate_closed";
    pub const GATE_OPEN: &str = "gate_open";
    pub const CART_CLEAR: &str = "cart_clear";
    pub const WALKER_CLEAR: &str = "walker_clear";
    pub const TRAIN_HELD: &str = "train_held";
    pub const TRAIN_ENTER: &str = "train_enter";
    pub const TRAIN_CLEAR: &str = "train_clear";
    pub const TRAIN_ARRIVED: &str = "train_arrived";
    pub const TRAIN_DEPARTED: &str = "train_departed";
    pub const BOAT_TURNED: &str = "boat_turned";
    pub const BOAT_ENTERED: &str = "boat_entered";
    pub const BOAT_CLEARED: &str = "boat_cleared";
    pub const LOCK_STARTED: &str = "lock_started";
    pub const LOCK_FINISHED: &str = "lock_finished";
    pub const LOCK_RESERVED: &str = "lock_reserved";
    pub const INPUT_REQUIRED: &str = "input_required";
    pub const LOCK_AUTO: &str = "lock_auto";
    pub const LOCK_MANUAL: &str = "lock_manual";
    pub const STABLE_UNHITCHED: &str = "stable_unhitched";
    pub const STABLE_RETURN: &str = "stable_return";
    pub const STABLE_HITCHED: &str = "stable_hitched";
    pub const STABLE_WATER: &str = "stable_water";
    pub const STATION_QUEUE: &str = "station_queue";
    pub const STATION_BOARDING: &str = "station_boarding";
    pub const STATION_FARE: &str = "station_fare";
    pub const STATION_ALIGHTING: &str = "station_alighting";
    pub const STATION_HOME: &str = "station_home";
    pub const CLOCK_IN: &str = "clock_in";
    pub const CLOCK_OUT: &str = "clock_out";
    pub const ORDER_COLLECTED: &str = "order_collected";
    pub const ORDER_HOME: &str = "order_home";
    pub const ALL: &[&str] = &[
        ACCEPTED,
        REFUSED,
        RELOCATE,
        BLOCKED,
        HELD,
        DEADLOCK,
        BOARDED,
        ALIGHTED,
        CAB_READY,
        CAB_ARRIVED,
        MOTOR_ARRIVED,
        TAKEOFF,
        LANDED,
        GATE_WARNING,
        GATE_CLOSED,
        GATE_OPEN,
        CART_CLEAR,
        WALKER_CLEAR,
        TRAIN_HELD,
        TRAIN_ENTER,
        TRAIN_CLEAR,
        TRAIN_ARRIVED,
        TRAIN_DEPARTED,
        BOAT_TURNED,
        BOAT_ENTERED,
        BOAT_CLEARED,
        LOCK_STARTED,
        LOCK_FINISHED,
        LOCK_RESERVED,
        INPUT_REQUIRED,
        LOCK_AUTO,
        LOCK_MANUAL,
        STABLE_UNHITCHED,
        STABLE_RETURN,
        STABLE_HITCHED,
        STABLE_WATER,
        STATION_QUEUE,
        STATION_BOARDING,
        STATION_FARE,
        STATION_ALIGHTING,
        STATION_HOME,
        CLOCK_IN,
        CLOCK_OUT,
        ORDER_COLLECTED,
        ORDER_HOME,
    ];
}

pub mod bits {
    pub const fn held(word: u32) -> u32 {
        word & 1
    }
    pub const fn pack_held(value: u32) -> u32 {
        value & 1
    }
    pub const fn outfit(word: u32) -> u32 {
        (word >> 1) & 4095
    }
    pub const fn pack_outfit(value: u32) -> u32 {
        (value & 4095) << 1
    }
    pub const fn companion(word: u32) -> u32 {
        (word >> 13) & 3
    }
    pub const fn pack_companion(value: u32) -> u32 {
        (value & 3) << 13
    }
    pub const fn prop(word: u32) -> u32 {
        (word >> 15) & 3
    }
    pub const fn pack_prop(value: u32) -> u32 {
        (value & 3) << 15
    }
    pub const fn pace(word: u32) -> u32 {
        (word >> 17) & 2047
    }
    pub const fn pack_pace(value: u32) -> u32 {
        (value & 2047) << 17
    }
    pub const fn unsteady(word: u32) -> u32 {
        (word >> 28) & 3
    }
    pub const fn pack_unsteady(value: u32) -> u32 {
        (value & 3) << 28
    }
    pub const fn fitted(word: u32) -> u32 {
        (word >> 30) & 1
    }
    pub const fn pack_fitted(value: u32) -> u32 {
        (value & 1) << 30
    }
    pub const fn model(word: u32) -> u32 {
        word & 65535
    }
    pub const fn pack_model(value: u32) -> u32 {
        value & 65535
    }
    pub const fn steering(word: u32) -> i32 {
        (word as i32) >> 16
    }
    pub const fn pack_steering(value: i32) -> u32 {
        (value as u32 & 65535) << 16
    }
    pub const fn rpm(word: u32) -> u32 {
        word & 8191
    }
    pub const fn pack_rpm(value: u32) -> u32 {
        value & 8191
    }
    pub const fn gear(word: u32) -> i32 {
        ((word << 15) as i32) >> 28
    }
    pub const fn pack_gear(value: i32) -> u32 {
        (value as u32 & 15) << 13
    }
    pub const fn effort(word: u32) -> u32 {
        (word >> 17) & 127
    }
    pub const fn pack_effort(value: u32) -> u32 {
        (value & 127) << 17
    }
    pub const fn skid(word: u32) -> u32 {
        (word >> 24) & 127
    }
    pub const fn pack_skid(value: u32) -> u32 {
        (value & 127) << 24
    }
    pub const fn holding(word: u32) -> u32 {
        (word >> 31) & 1
    }
    pub const fn pack_holding(value: u32) -> u32 {
        (value & 1) << 31
    }
    pub const fn front_ride(word: u32) -> i32 {
        ((word << 24) as i32) >> 24
    }
    pub const fn pack_front_ride(value: i32) -> u32 {
        value as u32 & 255
    }
    pub const fn rear_ride(word: u32) -> i32 {
        ((word << 16) as i32) >> 24
    }
    pub const fn pack_rear_ride(value: i32) -> u32 {
        (value as u32 & 255) << 8
    }
    pub const fn side_ride(word: u32) -> i32 {
        ((word << 8) as i32) >> 24
    }
    pub const fn pack_side_ride(value: i32) -> u32 {
        (value as u32 & 255) << 16
    }
    pub const fn surface(word: u32) -> u32 {
        (word >> 24) & 7
    }
    pub const fn pack_surface(value: u32) -> u32 {
        (value & 7) << 24
    }
    pub const fn wet(word: u32) -> u32 {
        (word >> 27) & 31
    }
    pub const fn pack_wet(value: u32) -> u32 {
        (value & 31) << 27
    }
    pub const fn horn(word: u32) -> u32 {
        word & 1
    }
    pub const fn pack_horn(value: u32) -> u32 {
        value & 1
    }
    pub const fn lamp(word: u32) -> u32 {
        (word >> 1) & 1
    }
    pub const fn pack_lamp(value: u32) -> u32 {
        (value & 1) << 1
    }
    pub const fn signal(word: u32) -> i32 {
        ((word << 28) as i32) >> 30
    }
    pub const fn pack_signal(value: i32) -> u32 {
        (value as u32 & 3) << 2
    }
    pub const fn manual_gears(word: u32) -> u32 {
        (word >> 4) & 1
    }
    pub const fn pack_manual_gears(value: u32) -> u32 {
        (value & 1) << 4
    }
    pub const fn clutch(word: u32) -> u32 {
        (word >> 5) & 1
    }
    pub const fn pack_clutch(value: u32) -> u32 {
        (value & 1) << 5
    }
    pub const fn heat(word: u32) -> u32 {
        (word >> 6) & 255
    }
    pub const fn pack_heat(value: u32) -> u32 {
        (value & 255) << 6
    }
    pub const fn wear(word: u32) -> u32 {
        (word >> 14) & 127
    }
    pub const fn pack_wear(value: u32) -> u32 {
        (value & 127) << 14
    }
    pub const fn crank(word: u32) -> u32 {
        (word >> 21) & 1
    }
    pub const fn pack_crank(value: u32) -> u32 {
        (value & 1) << 21
    }
    pub const fn alert(word: u32) -> u32 {
        (word >> 22) & 127
    }
    pub const fn pack_alert(value: u32) -> u32 {
        (value & 127) << 22
    }
    pub const fn braking(word: u32) -> u32 {
        (word >> 29) & 1
    }
    pub const fn pack_braking(value: u32) -> u32 {
        (value & 1) << 29
    }
    pub const fn ford(word: u32) -> u32 {
        (word >> 30) & 1
    }
    pub const fn pack_ford(value: u32) -> u32 {
        (value & 1) << 30
    }
    pub const fn exhausted(word: u32) -> u32 {
        (word >> 31) & 1
    }
    pub const fn pack_exhausted(value: u32) -> u32 {
        (value & 1) << 31
    }
    pub const fn bank(word: u32) -> i32 {
        ((word << 16) as i32) >> 16
    }
    pub const fn pack_bank(value: i32) -> u32 {
        value as u32 & 65535
    }
    pub const fn pitch(word: u32) -> i32 {
        (word as i32) >> 16
    }
    pub const fn pack_pitch(value: i32) -> u32 {
        (value as u32 & 65535) << 16
    }
    pub const fn train_stopped(word: u32) -> u32 {
        word & 1
    }
    pub const fn pack_train_stopped(value: u32) -> u32 {
        value & 1
    }
    pub const fn train_reverse(word: u32) -> u32 {
        (word >> 1) & 1
    }
    pub const fn pack_train_reverse(value: u32) -> u32 {
        (value & 1) << 1
    }
    pub const fn train_held(word: u32) -> u32 {
        (word >> 2) & 1
    }
    pub const fn pack_train_held(value: u32) -> u32 {
        (value & 1) << 2
    }
    pub const fn boat_reverse(word: u32) -> u32 {
        word & 1
    }
    pub const fn pack_boat_reverse(value: u32) -> u32 {
        value & 1
    }
    pub const fn boat_waiting(word: u32) -> u32 {
        (word >> 1) & 1
    }
    pub const fn pack_boat_waiting(value: u32) -> u32 {
        (value & 1) << 1
    }
    pub const fn tow_side(word: u32) -> u32 {
        word & 1
    }
    pub const fn pack_tow_side(value: u32) -> u32 {
        value & 1
    }
    pub const fn manual(word: u32) -> u32 {
        word & 1
    }
    pub const fn pack_manual(value: u32) -> u32 {
        value & 1
    }
    pub const fn full(word: u32) -> u32 {
        (word >> 1) & 1
    }
    pub const fn pack_full(value: u32) -> u32 {
        (value & 1) << 1
    }
    pub const fn gate_upper(word: u32) -> u32 {
        (word >> 2) & 1
    }
    pub const fn pack_gate_upper(value: u32) -> u32 {
        (value & 1) << 2
    }
    pub const fn gate_lower(word: u32) -> u32 {
        (word >> 3) & 1
    }
    pub const fn pack_gate_lower(value: u32) -> u32 {
        (value & 1) << 3
    }
    pub const fn inside(word: u32) -> u32 {
        (word >> 4) & 1
    }
    pub const fn pack_inside(value: u32) -> u32 {
        (value & 1) << 4
    }
    pub const fn leaving(word: u32) -> u32 {
        (word >> 5) & 1
    }
    pub const fn pack_leaving(value: u32) -> u32 {
        (value & 1) << 5
    }
    pub const fn stopping(word: u32) -> u32 {
        word & 1
    }
    pub const fn pack_stopping(value: u32) -> u32 {
        value & 1
    }
    pub const fn train_present(word: u32) -> u32 {
        (word >> 1) & 1
    }
    pub const fn pack_train_present(value: u32) -> u32 {
        (value & 1) << 1
    }
    pub const fn busy(word: u32) -> u32 {
        (word >> 2) & 1
    }
    pub const fn pack_busy(value: u32) -> u32 {
        (value & 1) << 2
    }
    pub const fn dray_load(word: u32) -> u32 {
        word & 7
    }
    pub const fn pack_dray_load(value: u32) -> u32 {
        value & 7
    }
    pub const fn casks(word: u32) -> u32 {
        (word >> 3) & 1
    }
    pub const fn pack_casks(value: u32) -> u32 {
        (value & 1) << 3
    }
    pub const fn parked_dray(word: u32) -> u32 {
        (word >> 4) & 1
    }
    pub const fn pack_parked_dray(value: u32) -> u32 {
        (value & 1) << 4
    }
    pub const fn dray_steering(word: u32) -> i32 {
        (word as i32) >> 8
    }
    pub const fn pack_dray_steering(value: i32) -> u32 {
        (value as u32 & 16777215) << 8
    }
    pub const fn handling_item(word: u32) -> u32 {
        word & 15
    }
    pub const fn pack_handling_item(value: u32) -> u32 {
        value & 15
    }
    pub const fn handling(word: u32) -> u32 {
        (word >> 4) & 134217727
    }
    pub const fn pack_handling(value: u32) -> u32 {
        (value & 134217727) << 4
    }
    pub const fn unloading(word: u32) -> u32 {
        (word >> 31) & 1
    }
    pub const fn pack_unloading(value: u32) -> u32 {
        (value & 1) << 31
    }
    pub const fn dray_outfit(word: u32) -> u32 {
        word & 4095
    }
    pub const fn pack_dray_outfit(value: u32) -> u32 {
        value & 4095
    }
    pub const fn mate_outfit(word: u32) -> u32 {
        (word >> 2) & 4095
    }
    pub const fn pack_mate_outfit(value: u32) -> u32 {
        (value & 4095) << 2
    }
    pub const fn airborne(word: u32) -> u32 {
        word & 1
    }
    pub const fn pack_airborne(value: u32) -> u32 {
        value & 1
    }
    pub const fn delivery(word: u32) -> u32 {
        word & 1
    }
    pub const fn pack_delivery(value: u32) -> u32 {
        value & 1
    }
    pub const fn reverse_end(word: u32) -> u32 {
        (word >> 1) & 1
    }
    pub const fn pack_reverse_end(value: u32) -> u32 {
        (value & 1) << 1
    }
    pub const fn shunt_shed(word: u32) -> u32 {
        word & 1
    }
    pub const fn pack_shunt_shed(value: u32) -> u32 {
        value & 1
    }
    pub const fn shunt_side(word: u32) -> u32 {
        (word >> 1) & 1
    }
    pub const fn pack_shunt_side(value: u32) -> u32 {
        (value & 1) << 1
    }
    pub const fn shunt_loaded(word: u32) -> u32 {
        (word >> 2) & 1
    }
    pub const fn pack_shunt_loaded(value: u32) -> u32 {
        (value & 1) << 2
    }
    pub const fn shunt_task(word: u32) -> u32 {
        (word >> 3) & 3
    }
    pub const fn pack_shunt_task(value: u32) -> u32 {
        (value & 3) << 3
    }
    pub const fn harness(word: u32) -> u32 {
        word & 1023
    }
    pub const fn pack_harness(value: u32) -> u32 {
        value & 1023
    }
    pub const fn hitch(word: u32) -> u32 {
        (word >> 10) & 1023
    }
    pub const fn pack_hitch(value: u32) -> u32 {
        (value & 1023) << 10
    }
    pub const fn feed(word: u32) -> u32 {
        (word >> 20) & 1023
    }
    pub const fn pack_feed(value: u32) -> u32 {
        (value & 1023) << 20
    }
    pub const fn tied(word: u32) -> u32 {
        (word >> 30) & 1
    }
    pub const fn pack_tied(value: u32) -> u32 {
        (value & 1) << 30
    }
    pub const fn backing(word: u32) -> u32 {
        (word >> 31) & 1
    }
    pub const fn pack_backing(value: u32) -> u32 {
        (value & 1) << 31
    }
    pub const fn drink_or_rest(word: u32) -> u32 {
        word & 65535
    }
    pub const fn pack_drink_or_rest(value: u32) -> u32 {
        value & 65535
    }
    pub const fn turn(word: u32) -> i32 {
        (word as i32) >> 16
    }
    pub const fn pack_turn(value: i32) -> u32 {
        (value as u32 & 65535) << 16
    }
    pub const fn task(word: u32) -> u32 {
        word & 255
    }
    pub const fn pack_task(value: u32) -> u32 {
        value & 255
    }
    pub const fn lift(word: u32) -> i32 {
        (word as i32) >> 16
    }
    pub const fn pack_lift(value: i32) -> u32 {
        (value as u32 & 65535) << 16
    }
    pub const fn progress(word: u32) -> u32 {
        word & 65535
    }
    pub const fn pack_progress(value: u32) -> u32 {
        value & 65535
    }
    pub const fn moving(word: u32) -> u32 {
        (word >> 16) & 65535
    }
    pub const fn pack_moving(value: u32) -> u32 {
        (value & 65535) << 16
    }
    pub const fn stage(word: u32) -> u32 {
        word & 255
    }
    pub const fn pack_stage(value: u32) -> u32 {
        value & 255
    }
    pub const fn seated(word: u32) -> u32 {
        (word >> 8) & 1
    }
    pub const fn pack_seated(value: u32) -> u32 {
        (value & 1) << 8
    }
    pub const fn driver_lift(word: u32) -> i32 {
        (word as i32) >> 16
    }
    pub const fn pack_driver_lift(value: i32) -> u32 {
        (value as u32 & 65535) << 16
    }
}
