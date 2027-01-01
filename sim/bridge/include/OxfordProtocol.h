// Generated from sim/protocol.json by tools/sim-protocol.py.

#ifndef OXFORD_PROTOCOL_H
#define OXFORD_PROTOCOL_H
#include <stdint.h>

typedef struct OxfordPose {
    uint32_t id;
    uint32_t kind;
    int32_t x;
    int32_t y;
    int32_t z;
    int32_t dx;
    int32_t dz;
    int32_t speed;
    int32_t travel;
    uint32_t flags;
    uint32_t action;
    uint32_t parent;
    uint32_t power;
    uint32_t road;
    uint32_t controls;
} OxfordPose;

typedef struct OxfordMotion {
    OxfordPose pose;
    float heading;
    float steer;
    float pitch;
    float bank;
    float turn;
    float front;
    float acceleration;
    float slip;
    float stride;
    float phase;
    float weight;
    uint32_t continuous;
    uint32_t clip;
    uint32_t style;
    uint32_t dress;
    float scale;
    float build;
    float gaze;
    float heave;
    float pitch_spring;
    float roll_spring;
    float surge;
    float sway;
    float gaze_turn;
} OxfordMotion;

enum {
    OX_ABI = 2,
    OX_OK = 0,
    OX_IDLE = 1,
    OX_STOPPED = 2,
    OX_YIELD = 3,
    OX_ERROR = -1,
};

typedef struct OxfordMotorRig {
    float height;
    float pitch;
    float bank;
    float left_lock;
    float right_lock;
    float rear_left;
    float rear_right;
    float front_left;
    float front_right;
    float wheel;
    float grip;
    float look;
} OxfordMotorRig;

typedef struct OxfordTeamRig {
    float angle;
    float pivot_x;
    float pivot_z;
    float saddle_x;
    float saddle_z;
    float tip;
    float tip_x;
    float tip_y;
    float rear_roll;
    float front_roll;
    float distance;
    float sweep;
    float door;
    float door_x;
    float door_z;
} OxfordTeamRig;

typedef struct OxfordDrayRig {
    float rear_roll;
    float front_roll;
    float shaft_pitch;
    float shaft_x;
    float shaft_y;
} OxfordDrayRig;

typedef struct OxfordCaskRig {
    float x;
    float y;
    float z;
    float roll;
} OxfordCaskRig;

typedef struct OxfordLeadRig {
    float slack;
    float between;
    float bight;
    float drop;
} OxfordLeadRig;
#define OX_TACK_HALTER 1u
#define OX_TACK_BRIDLE 2u
#define OX_TACK_COLLAR 4u
#define OX_TACK_SADDLE 8u
#define OX_TACK_TUGS 16u
#define OX_TACK_NEARTRACE 32u
#define OX_TACK_OFFTRACE 64u
#define OX_TACK_NEARHOLD 128u
#define OX_TACK_OFFHOLD 256u
#define OX_TACK_NEARLOOP 512u
#define OX_TACK_OFFLOOP 1024u
#define OX_TACK_BELLYBAND 2048u

#define OX_UNIT_HZ 60u
#define OX_UNIT_MM 1000u
#define OX_UNIT_DIRECTION 1000000u
#define OX_UNIT_MILLIRADIAN 1000u
#define OX_UNIT_PER_MILLE 1000u
#define OX_UNIT_GATE_SWING 240u
#define OX_UNIT_ROUTINE_SLOTS 32u
#define OX_UNIT_CASK_SECONDS 15u

#define OX_WALK_SPEED_NORMAL 2600u
#define OX_WALK_SPEED_FAST 6500u

#define OX_GARB_TOWN 0u
#define OX_GARB_MANUAL 1u
#define OX_GARB_RURAL 2u
#define OX_GARB_SERVICE 3u
#define OX_GARB_SHOP 4u
#define OX_GARB_CLERK 5u
#define OX_GARB_AFFLUENT 6u
#define OX_GARB_UNDERGRADUATE 7u
#define OX_GARB_DON 8u
#define OX_GARB_RAILWAY 9u
#define OX_GARB_CONSTABLE 10u
#define OX_GARB_BASE 1200u
#define OX_GARB_VARIANTS 32u

#define OX_GAIT_IDLE 0u
#define OX_GAIT_STROLL 1u
#define OX_GAIT_WALK 2u
#define OX_GAIT_BRISK 3u
#define OX_GAIT_DRESS 4u
#define OX_GAIT_TURN 6u
#define OX_GAIT_QUICK_DRESS 9u
#define OX_GAIT_AMBLE 22u
#define OX_GAIT_PURPOSEFUL 34u
#define OX_GAIT_RESTLESS 38u
#define OX_GAIT_ELDER 5u
#define OX_GAIT_HURRY 32u
#define OX_GAIT_CHILD_DRESS 33u
#define OX_GAIT_SLOW_DRESS 40u
#define OX_GAIT_PUSH_PRAM 55u
#define OX_GAIT_WALK_DOG 56u
#define OX_GAIT_SWAY 107u
#define OX_GAIT_STAGGER 108u
#define OX_GAIT_CATCH_LEFT 109u
#define OX_GAIT_RECOVER_LEFT 110u
#define OX_GAIT_CATCH_RIGHT 111u
#define OX_GAIT_RECOVER_RIGHT 112u

#define OX_KIND_RESIDENT 1u
#define OX_KIND_CARRIAGE 2u
#define OX_KIND_MOTOR 3u
#define OX_KIND_TRAIN 4u
#define OX_KIND_BOAT 5u
#define OX_KIND_LOCK 6u
#define OX_KIND_GATE 7u
#define OX_KIND_DRAY 8u
#define OX_KIND_PLAYER 9u
#define OX_KIND_CATTLE 10u
#define OX_KIND_CAT 11u
#define OX_KIND_PIGEON 12u
#define OX_KIND_PUNT 13u
#define OX_KIND_AIRCRAFT 14u
#define OX_KIND_CRICKET 15u
#define OX_KIND_PHOTOGRAPHER 16u
#define OX_KIND_MILL 17u
#define OX_KIND_BIRD 18u
#define OX_KIND_SHUNT 19u
#define OX_KIND_HORSE 20u
#define OX_KIND_GROOM 21u
#define OX_KIND_FARE 22u
#define OX_KIND_TOW_HORSE 23u
#define OX_KIND_TRAM 24u
#define OX_KIND_CYCLE 25u
#define OX_KIND_TOWNSPERSON 26u
#define OX_KIND_BELL 27u
#define OX_KIND_BEER_ENGINE 28u
#define OX_KIND_CASK 29u

#define OX_ENTITY_RESIDENT 1u
#define OX_ENTITY_VEHICLE 1000000000u
#define OX_ENTITY_TRAIN 2000000000u
#define OX_ENTITY_BOAT 2100000000u
#define OX_ENTITY_TOW_HORSE 2150000000u
#define OX_ENTITY_LOCK 2200000000u
#define OX_ENTITY_ROUTINE 2300000000u
#define OX_ENTITY_AIRCRAFT 2500000000u
#define OX_ENTITY_HORSE 2600000000u
#define OX_ENTITY_GROOM 2600000010u
#define OX_ENTITY_FARE 2600000020u
#define OX_ENTITY_ACTIVITY 2700000000u
#define OX_ENTITY_TRAM 2800000000u
#define OX_ENTITY_CYCLE 2810000000u
#define OX_ENTITY_TOWNSPERSON 2820000000u
#define OX_ENTITY_BELL 2830000000u
#define OX_ENTITY_CASK 2840000000u
#define OX_ENTITY_PLAYER 3000000000u
#define OX_ENTITY_CROSSING_WALKER 3999999998u
#define OX_ENTITY_CROSSING_CART 3999999999u
#define OX_ENTITY_GATE 4000000000u
#define OX_ENTITY_META 4294967295u

#define OX_VEHICLE_ACTION_FREE 0u
#define OX_VEHICLE_ACTION_APPROACH 1u
#define OX_VEHICLE_ACTION_PICKUP 2u
#define OX_VEHICLE_ACTION_BOARDING 3u
#define OX_VEHICLE_ACTION_RIDING 4u
#define OX_VEHICLE_ACTION_ARRIVED 5u
#define OX_VEHICLE_ACTION_CHAUFFEUR 6u
#define OX_VEHICLE_ACTION_STOP_REQUESTED 7u
#define OX_VEHICLE_ACTION_ALIGHTING 8u

#define OX_FLIGHT_ACTION_PARK 0u
#define OX_FLIGHT_ACTION_BOARD 1u
#define OX_FLIGHT_ACTION_CLIMB 2u
#define OX_FLIGHT_ACTION_CRUISE 3u
#define OX_FLIGHT_ACTION_HOVER 4u
#define OX_FLIGHT_ACTION_DESCEND 5u
#define OX_FLIGHT_ACTION_ALIGHT 6u
#define OX_FLIGHT_ACTION_PILOT 7u

#define OX_LOCK_ACTION_IDLE 0u
#define OX_LOCK_ACTION_UPPER 1u
#define OX_LOCK_ACTION_LOWER 2u
#define OX_LOCK_ACTION_FILL 3u
#define OX_LOCK_ACTION_EMPTY 4u

#define OX_YARD_STAGE_YARD 1u
#define OX_YARD_STAGE_OUT 2u
#define OX_YARD_STAGE_RANK 3u
#define OX_YARD_STAGE_BOARDING 4u
#define OX_YARD_STAGE_FARE 5u
#define OX_YARD_STAGE_ALIGHTING 6u
#define OX_YARD_STAGE_HOME 7u

#define OX_GROOM_TASK_WALK 0u
#define OX_GROOM_TASK_LEAD 1u
#define OX_GROOM_TASK_HOLD 2u
#define OX_GROOM_TASK_BRUSH 3u
#define OX_GROOM_TASK_FEED 4u
#define OX_GROOM_TASK_TUGS 5u
#define OX_GROOM_TASK_TRACES 6u
#define OX_GROOM_TASK_GIRTH 7u
#define OX_GROOM_TASK_REINS 8u
#define OX_GROOM_TASK_RAISE 9u
#define OX_GROOM_TASK_INSPECT 10u
#define OX_GROOM_TASK_STEP 11u
#define OX_GROOM_TASK_CLIMB 12u

#define OX_COMMAND_RELOCATE "relocate"
#define OX_COMMAND_WALK "walk"
#define OX_COMMAND_HAIL "hail"
#define OX_COMMAND_BOOK "book"
#define OX_COMMAND_BOARD "board"
#define OX_COMMAND_CANCEL "cancel"
#define OX_COMMAND_ALIGHT "alight"
#define OX_COMMAND_FLY "fly"
#define OX_COMMAND_PILOT "pilot"
#define OX_COMMAND_LAND "land"
#define OX_COMMAND_DRIVE "drive"
#define OX_COMMAND_STEER "steer"
#define OX_COMMAND_CHAUFFEUR "chauffeur"
#define OX_COMMAND_BRAKE "brake"
#define OX_COMMAND_LOCK_AUTO "lock_auto"
#define OX_COMMAND_LOCK_MANUAL "lock_manual"
#define OX_COMMAND_LOCK "lock"
#define OX_COMMAND_WEATHER "weather"
#define OX_COMMAND_GEAR "gear"
#define OX_COMMAND_CLUTCH "clutch"
#define OX_COMMAND_CRANK "crank"
#define OX_COMMAND_HORN "horn"
#define OX_COMMAND_LAMPS "lamps"
#define OX_COMMAND_SIGNAL "signal"
#define OX_COMMAND_SERVICE "service"

#define OX_EVENT_ACCEPTED "accepted"
#define OX_EVENT_REFUSED "refused"
#define OX_EVENT_RELOCATE "relocate"
#define OX_EVENT_BLOCKED "blocked"
#define OX_EVENT_HELD "held"
#define OX_EVENT_DEADLOCK "deadlock"
#define OX_EVENT_BOARDED "boarded"
#define OX_EVENT_ALIGHTED "alighted"
#define OX_EVENT_CAB_READY "cab_ready"
#define OX_EVENT_CAB_ARRIVED "cab_arrived"
#define OX_EVENT_MOTOR_ARRIVED "motor_arrived"
#define OX_EVENT_TAKEOFF "takeoff"
#define OX_EVENT_LANDED "landed"
#define OX_EVENT_GATE_WARNING "gate_warning"
#define OX_EVENT_GATE_CLOSED "gate_closed"
#define OX_EVENT_GATE_OPEN "gate_open"
#define OX_EVENT_CART_CLEAR "cart_clear"
#define OX_EVENT_WALKER_CLEAR "walker_clear"
#define OX_EVENT_TRAIN_HELD "train_held"
#define OX_EVENT_TRAIN_ENTER "train_enter"
#define OX_EVENT_TRAIN_CLEAR "train_clear"
#define OX_EVENT_TRAIN_ARRIVED "train_arrived"
#define OX_EVENT_TRAIN_DEPARTED "train_departed"
#define OX_EVENT_BOAT_TURNED "boat_turned"
#define OX_EVENT_BOAT_ENTERED "boat_entered"
#define OX_EVENT_BOAT_CLEARED "boat_cleared"
#define OX_EVENT_LOCK_STARTED "lock_started"
#define OX_EVENT_LOCK_FINISHED "lock_finished"
#define OX_EVENT_LOCK_RESERVED "lock_reserved"
#define OX_EVENT_INPUT_REQUIRED "input_required"
#define OX_EVENT_LOCK_AUTO "lock_auto"
#define OX_EVENT_LOCK_MANUAL "lock_manual"
#define OX_EVENT_STABLE_UNHITCHED "stable_unhitched"
#define OX_EVENT_STABLE_RETURN "stable_return"
#define OX_EVENT_STABLE_HITCHED "stable_hitched"
#define OX_EVENT_STABLE_WATER "stable_water"
#define OX_EVENT_STATION_QUEUE "station_queue"
#define OX_EVENT_STATION_BOARDING "station_boarding"
#define OX_EVENT_STATION_FARE "station_fare"
#define OX_EVENT_STATION_ALIGHTING "station_alighting"
#define OX_EVENT_STATION_HOME "station_home"
#define OX_EVENT_CLOCK_IN "clock_in"
#define OX_EVENT_CLOCK_OUT "clock_out"
#define OX_EVENT_ORDER_COLLECTED "order_collected"
#define OX_EVENT_ORDER_HOME "order_home"
static inline uint32_t ox_held(uint32_t word) { return (word >> 0) & 1u; }
static inline uint32_t ox_outfit(uint32_t word) { return (word >> 1) & 4095u; }
static inline uint32_t ox_companion(uint32_t word) { return (word >> 13) & 3u; }
static inline uint32_t ox_prop(uint32_t word) { return (word >> 15) & 3u; }
static inline uint32_t ox_pace(uint32_t word) { return (word >> 17) & 2047u; }
static inline uint32_t ox_unsteady(uint32_t word) { return (word >> 28) & 3u; }
static inline uint32_t ox_fitted(uint32_t word) { return (word >> 30) & 1u; }
static inline uint32_t ox_model(uint32_t word) { return (word >> 0) & 65535u; }
static inline int32_t ox_steering(uint32_t word) { return (int32_t)(word << 0) >> 16; }
static inline uint32_t ox_rpm(uint32_t word) { return (word >> 0) & 8191u; }
static inline int32_t ox_gear(uint32_t word) { return (int32_t)(word << 15) >> 28; }
static inline uint32_t ox_effort(uint32_t word) { return (word >> 17) & 127u; }
static inline uint32_t ox_skid(uint32_t word) { return (word >> 24) & 127u; }
static inline uint32_t ox_holding(uint32_t word) { return (word >> 31) & 1u; }
static inline int32_t ox_front_ride(uint32_t word) { return (int32_t)(word << 24) >> 24; }
static inline int32_t ox_rear_ride(uint32_t word) { return (int32_t)(word << 16) >> 24; }
static inline int32_t ox_side_ride(uint32_t word) { return (int32_t)(word << 8) >> 24; }
static inline uint32_t ox_surface(uint32_t word) { return (word >> 24) & 7u; }
static inline uint32_t ox_wet(uint32_t word) { return (word >> 27) & 31u; }
static inline uint32_t ox_horn(uint32_t word) { return (word >> 0) & 1u; }
static inline uint32_t ox_lamp(uint32_t word) { return (word >> 1) & 1u; }
static inline int32_t ox_signal(uint32_t word) { return (int32_t)(word << 28) >> 30; }
static inline uint32_t ox_manual_gears(uint32_t word) { return (word >> 4) & 1u; }
static inline uint32_t ox_clutch(uint32_t word) { return (word >> 5) & 1u; }
static inline uint32_t ox_heat(uint32_t word) { return (word >> 6) & 255u; }
static inline uint32_t ox_wear(uint32_t word) { return (word >> 14) & 127u; }
static inline uint32_t ox_crank(uint32_t word) { return (word >> 21) & 1u; }
static inline uint32_t ox_alert(uint32_t word) { return (word >> 22) & 127u; }
static inline uint32_t ox_braking(uint32_t word) { return (word >> 29) & 1u; }
static inline uint32_t ox_ford(uint32_t word) { return (word >> 30) & 1u; }
static inline uint32_t ox_exhausted(uint32_t word) { return (word >> 31) & 1u; }
static inline int32_t ox_bank(uint32_t word) { return (int32_t)(word << 16) >> 16; }
static inline int32_t ox_pitch(uint32_t word) { return (int32_t)(word << 0) >> 16; }
static inline uint32_t ox_train_stopped(uint32_t word) { return (word >> 0) & 1u; }
static inline uint32_t ox_train_reverse(uint32_t word) { return (word >> 1) & 1u; }
static inline uint32_t ox_train_held(uint32_t word) { return (word >> 2) & 1u; }
static inline uint32_t ox_boat_reverse(uint32_t word) { return (word >> 0) & 1u; }
static inline uint32_t ox_boat_waiting(uint32_t word) { return (word >> 1) & 1u; }
static inline uint32_t ox_tow_side(uint32_t word) { return (word >> 0) & 1u; }
static inline uint32_t ox_manual(uint32_t word) { return (word >> 0) & 1u; }
static inline uint32_t ox_full(uint32_t word) { return (word >> 1) & 1u; }
static inline uint32_t ox_gate_upper(uint32_t word) { return (word >> 2) & 1u; }
static inline uint32_t ox_gate_lower(uint32_t word) { return (word >> 3) & 1u; }
static inline uint32_t ox_inside(uint32_t word) { return (word >> 4) & 1u; }
static inline uint32_t ox_leaving(uint32_t word) { return (word >> 5) & 1u; }
static inline uint32_t ox_stopping(uint32_t word) { return (word >> 0) & 1u; }
static inline uint32_t ox_train_present(uint32_t word) { return (word >> 1) & 1u; }
static inline uint32_t ox_busy(uint32_t word) { return (word >> 2) & 1u; }
static inline uint32_t ox_dray_load(uint32_t word) { return (word >> 0) & 7u; }
static inline uint32_t ox_casks(uint32_t word) { return (word >> 3) & 1u; }
static inline uint32_t ox_parked_dray(uint32_t word) { return (word >> 4) & 1u; }
static inline int32_t ox_dray_steering(uint32_t word) { return (int32_t)(word << 0) >> 8; }
static inline uint32_t ox_handling_item(uint32_t word) { return (word >> 0) & 15u; }
static inline uint32_t ox_handling(uint32_t word) { return (word >> 4) & 134217727u; }
static inline uint32_t ox_unloading(uint32_t word) { return (word >> 31) & 1u; }
static inline uint32_t ox_dray_outfit(uint32_t word) { return (word >> 0) & 4095u; }
static inline uint32_t ox_mate_outfit(uint32_t word) { return (word >> 2) & 4095u; }
static inline uint32_t ox_airborne(uint32_t word) { return (word >> 0) & 1u; }
static inline uint32_t ox_delivery(uint32_t word) { return (word >> 0) & 1u; }
static inline uint32_t ox_reverse_end(uint32_t word) { return (word >> 1) & 1u; }
static inline uint32_t ox_shunt_shed(uint32_t word) { return (word >> 0) & 1u; }
static inline uint32_t ox_shunt_side(uint32_t word) { return (word >> 1) & 1u; }
static inline uint32_t ox_shunt_loaded(uint32_t word) { return (word >> 2) & 1u; }
static inline uint32_t ox_shunt_task(uint32_t word) { return (word >> 3) & 3u; }
static inline uint32_t ox_harness(uint32_t word) { return (word >> 0) & 1023u; }
static inline uint32_t ox_hitch(uint32_t word) { return (word >> 10) & 1023u; }
static inline uint32_t ox_feed(uint32_t word) { return (word >> 20) & 1023u; }
static inline uint32_t ox_tied(uint32_t word) { return (word >> 30) & 1u; }
static inline uint32_t ox_backing(uint32_t word) { return (word >> 31) & 1u; }
static inline uint32_t ox_drink_or_rest(uint32_t word) { return (word >> 0) & 65535u; }
static inline int32_t ox_turn(uint32_t word) { return (int32_t)(word << 0) >> 16; }
static inline uint32_t ox_task(uint32_t word) { return (word >> 0) & 255u; }
static inline int32_t ox_lift(uint32_t word) { return (int32_t)(word << 0) >> 16; }
static inline uint32_t ox_progress(uint32_t word) { return (word >> 0) & 65535u; }
static inline uint32_t ox_moving(uint32_t word) { return (word >> 16) & 65535u; }
static inline uint32_t ox_stage(uint32_t word) { return (word >> 0) & 255u; }
static inline uint32_t ox_seated(uint32_t word) { return (word >> 8) & 1u; }
static inline int32_t ox_driver_lift(uint32_t word) { return (int32_t)(word << 0) >> 16; }
#endif
