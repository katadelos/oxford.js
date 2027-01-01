#ifndef OXFORD_SIMULATION_H
#define OXFORD_SIMULATION_H

#include "OxfordProtocol.h"
#include "OxfordLandscape.h"

#ifdef __cplusplus
extern "C" {
#endif

// One serial owner per handle. All byte counts are in bytes, ticks in 1/60 s
// and survey coordinates in mm. Inputs remain caller-owned for the call.
typedef struct OxfordSim OxfordSim;

OxfordSim *ox_create(void);
void ox_destroy(OxfordSim *);
uint32_t ox_abi(void);
uint64_t ox_tick(const OxfordSim *);
uint32_t ox_generation(const OxfordSim *);

// Output and samples are immutable until the next mutating call. OX_ERROR
// returns a UTF-8 diagnostic in output. The remaining structured results are
// JSON, except checkpoint (portable binary) and sample (OxfordPose array).
const uint8_t *ox_output(const OxfordSim *);
uint32_t ox_length(const OxfordSim *);
void ox_release_output(OxfordSim *);
int32_t ox_describe(OxfordSim *);
int32_t ox_open(OxfordSim *, const uint8_t *city, uint32_t city_size,
                const uint8_t *config, uint32_t config_size);
int32_t ox_restore(OxfordSim *, const uint8_t *bytes, uint32_t size,
                   uint32_t fork, uint64_t fork_tick);
// Start a new timeline, paused at minute of day (0...1439). Earlier
// minutes mean tomorrow. The current minute just pauses playback.
int32_t ox_jump(OxfordSim *, uint32_t minute);
int32_t ox_checkpoint(OxfordSim *);
int32_t ox_inspect(OxfordSim *, uint32_t id);
int32_t ox_enqueue(OxfordSim *, const uint8_t *commands, uint32_t size);
int32_t ox_events(OxfordSim *);

// Advance is bounded even at maximum speed. A zero-length stop requests
// normal progress. Waits run at maximum speed until a committed stop.
int32_t ox_advance(OxfordSim *, uint64_t through, uint32_t max_work,
                   const uint8_t *stop, uint32_t size);
int32_t ox_play(OxfordSim *, int32_t rate, const uint8_t *stop, uint32_t size);
int32_t ox_pump(OxfordSim *, uint64_t elapsed_ns, uint32_t max_work);
int32_t ox_sample(OxfordSim *, int32_t x, int32_t z, int32_t radius);
const OxfordPose *ox_poses(const OxfordSim *);
uint32_t ox_count(const OxfordSim *);

// Independent display cursor. Push copies a complete sample in one call.
// Sample advances by elapsed real seconds, returning the number of rows
// in the latest push order. Rows are valid until push, sample or destroy.
// Rate 0 (paused) or -1 (unbounded) selects the latest published tick.
// Tick includes the fractional part. Fraction is progress through the
// current interval, measured from the last displayed point.
// OxfordMotion angles are radians. Heading is atan2(east,south), turn
// accumulates right turns and front adds metres at the steered axle.
// Stride is metres per cycle (zero on a pivot), phase is a cycle fraction
// and clip indexes the wardrobe atlas. Reset contacts if continuous is 0.
typedef struct OxfordPresentation OxfordPresentation;
OxfordPresentation *ox_present_create(void);
void ox_present_destroy(OxfordPresentation *);
// Bind once on the simulation queue before the native display starts.
// The cursor retains only immutable city data. Survey mm in, metres out.
// Outside a surveyed bridge and its approaches the result is NaN.
int32_t ox_present_surfaces(OxfordPresentation *, const OxfordSim *);
float ox_present_bridge(const OxfordPresentation *, int32_t x, int32_t z);
int32_t ox_present_push(OxfordPresentation *, const OxfordPose *poses,
                        uint32_t count, uint64_t tick, uint32_t generation);
uint32_t ox_present_sample(OxfordPresentation *, double elapsed_seconds, double rate);
double ox_present_tick(const OxfordPresentation *);
double ox_present_fraction(const OxfordPresentation *);
const OxfordMotion *ox_present_rows(const OxfordPresentation *);
// Vertical camera offsets in metres. Negative strike age means no new
// player footstep this frame, otherwise seconds since contact.
typedef struct { float ground, breath, rise, strike_age, run; } OxfordWalk;
const OxfordWalk *ox_present_walk(const OxfordPresentation *);

// Rear axle in metres ahead of the pose and tyre centres across the car.
// Only registered motor cars receive engine, brake and road effects.
void ox_motor_axle(OxfordPresentation *, uint32_t model, float rear, float track, float wheelbase);
// World bounds xmin,zmin,xmax,zmax and up to 24 pairs of marks. Each is
// (x,y,z,darkness),(u,v,half length,half track). Negative track denotes
// displaced water. Up to six pairs of lamps follow as (x,y,z,half spacing),
// (u,v,slope,intensity). Zero darkness or spacing ends the respective list.
typedef struct { float bounds[4], marks[24][8], lamps[6][8]; } OxfordSkids;
const OxfordSkids *ox_present_skids(OxfordPresentation *, float eyeX, float eyeZ,
                                    float originX, float originZ, float cosine, float sine);

// Survey metres, including the camera's right vector in the same axes.
// Cue names are static. Rows last until the next listen or destruction.
typedef struct {
    const char *name;
    float level, pan, pitch, delay; // seconds, negative to enter a bell's decay
    uint32_t kind; // 0 impact, 1 clock, 2 moving loop, 3 reset, 4 horse voice
} OxfordSound;
// Copy water sound sources in survey metres. Each nine-float record is
// type (0 stream, 1 still, 2 bridge, 3 drop) then two (e,s,y,half width).
int32_t ox_sound_water(OxfordPresentation *, const float *data, uint32_t words);
// Register the same team as the drawing rig. Detachable horses arrive
// as independent HORSE rows, so their empty cabs have no permanent team.
void ox_sound_team(OxfordPresentation *, uint32_t model, uint32_t count,
                   float rear, uint32_t dray);
uint32_t ox_present_sounds(OxfordPresentation *, float e, float s, float y,
                           float right_e, float right_s);
const OxfordSound *ox_sound_rows(const OxfordPresentation *);
uint32_t ox_sound_floor(float e, float s, float y); // 1 hard indoor floor, 2 sawdust, 3 vault, 4 boards
float ox_sound_path(float e, float s, float y, float source_e, float source_s, float source_y);

// Rig outputs are local to the authored mesh, in metres and radians.
// Pass steering, turn and extra travel directly from the sampled motion.
// Pin is the distance from the centre line to either front kingpin.
void ox_motor_rig(OxfordMotorRig *out, double travel, float slip, float steer, float turn,
                  float extra, float radius, float track, float wheelbase, float pin,
                  float frontLeft, float frontRight, float rearLeft, float rearRight);
void ox_team_rig(OxfordTeamRig *out, double travel, float steer, float turn,
                 float extra, uint32_t front, float lift, float boardingFraction);
void ox_dray_rig(OxfordDrayRig *out, double travel, float extra,
                 float axleHeight, float horseHeight, float horsePitch);
// 0 absent, 1 on the bed, 2 on the skids at the near rail.
uint32_t ox_cask_rig(OxfordCaskRig *out, uint32_t flags, uint32_t action, uint32_t slot);
float ox_skid_pitch(uint32_t action);
uint32_t ox_tack(uint32_t horseFlags);
uint32_t ox_lead_rig(OxfordLeadRig *out, float span, double seconds);

#ifdef __cplusplus
}
#endif
#endif
