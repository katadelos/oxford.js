#ifndef OXFORD_LANDSCAPE_H
#define OXFORD_LANDSCAPE_H
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

// A recipe describes one patch in local metres. Calls are independent,
// including across streaming queues. All lengths and strides are bytes.
// The low word is the vertex count, the high word the index count.
uint64_t ox_landscape_size(const uint8_t *data, uint32_t len);

// Write vertices followed by UInt32 triangle indices. Stride 24 selects
// Metal VertexRecord, 44 selects Float32 XYZ, normal, linear RGB and UV.
// Returns the number of bytes written. Both functions return zero on error.
uint32_t ox_landscape_mesh(const uint8_t *data, uint32_t len, uint8_t *out,
                           uint32_t capacity, uint32_t stride);

// Upper physical surface in scene metres, NaN outside the patch.
// Decorative gravel and loose stone do not affect contact.
double ox_landscape_height(const uint8_t *data, uint32_t len,
                           double localX, double localZ);

#ifdef __cplusplus
}
#endif
#endif
