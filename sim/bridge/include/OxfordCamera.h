#ifndef OXFORD_CAMERA_H
#define OXFORD_CAMERA_H
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

// Offset from the sampled vehicle (or the traveller on foot)
// in scene metres, followed by a unit quaternion for a camera facing -Z.
typedef struct OxfordCamera {
    float x, y, z, qx, qy, qz, qw;
} OxfordCamera;

// All angles are radians. Mount dimensions come from the city's garage,
// in millimetres, with the same forward, up, right axes as DrivingSpec.
void ox_camera(OxfordCamera *out, uint32_t kind, uint32_t outside,
               float yaw, float pitch, float bearing, float incline, float bank,
               int32_t centre, int32_t length, int32_t forward, int32_t height, int32_t right,
               float heave, float pitch_spring, float roll_spring, float surge, float sway,
               float gaze_turn, float strength);
// Body relative to the passenger eye, facing the authored cab bench.
void ox_passenger(OxfordCamera *out, float heading, float facing, float heave,
                  float pitch_spring, float roll_spring, float surge, float sway);

#ifdef __cplusplus
}
#endif
#endif
