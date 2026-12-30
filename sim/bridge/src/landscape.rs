use oxford_sim::landscape;
use std::slice;

/// # Safety
/// The caller owns the input slice for the duration of the call.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn ox_landscape_size(data: *const u8, len: u32) -> u64 {
    if data.is_null() {
        return 0;
    }
    let bytes = unsafe { slice::from_raw_parts(data, len as usize) };
    let Some((vertices, indices)) = landscape::size(bytes) else {
        return 0;
    };
    (u64::from(indices) << 32) | u64::from(vertices)
}

/// # Safety
/// Input and writable output buffers are caller-owned and do not overlap.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn ox_landscape_mesh(
    data: *const u8,
    len: u32,
    out: *mut u8,
    capacity: u32,
    stride: u32,
) -> u32 {
    if data.is_null() || out.is_null() || !matches!(stride, 24 | 44) {
        return 0;
    }
    let bytes = unsafe { slice::from_raw_parts(data, len as usize) };
    let dst = unsafe { slice::from_raw_parts_mut(out, capacity as usize) };
    landscape::mesh(bytes, dst, stride as usize).unwrap_or(0) as u32
}

/// # Safety
/// The caller owns the input slice for the duration of the call.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn ox_landscape_height(data: *const u8, len: u32, x: f64, z: f64) -> f64 {
    if data.is_null() {
        return f64::NAN;
    }
    let bytes = unsafe { slice::from_raw_parts(data, len as usize) };
    landscape::height(bytes, x, z).unwrap_or(f64::NAN)
}
