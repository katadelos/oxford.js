//! Keep the survey's lookup order. Neighbouring square patches share
//! samples on the boundary, but bridge tiles can have different datums.
use super::{INVALID, Terrain, columns, identity, rows};
use std::collections::HashMap;

const VOID: i16 = i16::MIN;

// Continue the preceding row's slope. At the water's edge use a valid
// neighbour instead of turning the void marker into a large elevation.
fn predict(left: i16, above: i16, corner: i16, last: i16) -> i16 {
    if left == VOID {
        if above == VOID { last } else { above }
    } else if above == VOID || corner == VOID {
        left
    } else {
        left.wrapping_add(above.wrapping_sub(corner))
    }
}

pub(super) fn pack(
    tiles: &[Terrain],
    fields: &mut Vec<u8>,
) -> Result<(Vec<u8>, Vec<u8>, Vec<u8>), String> {
    let mut prior = HashMap::new();
    let mut sheets = Vec::with_capacity(tiles.len());
    let (mut masks, mut heights, mut exceptions) = (Vec::new(), Vec::new(), Vec::new());
    let mut literals = Vec::new();
    let mut shift = 0;
    let mut last = 0;
    for (id, t) in tiles.iter().enumerate() {
        let w = t.cols as usize;
        if w < 2 || t.data.len() < 2 * w || t.data.len() % w != 0 {
            return Err(INVALID.into());
        }
        let (mut west, mut north) = (0, 0);
        if t.datum.is_none() && w.checked_mul(w) == Some(t.data.len()) {
            let size = (t.cols as i32 - 1) * t.step;
            let key = |x, z| (x, z, t.step, t.cols);
            if let Some(&i) = prior.get(&key(t.x - size, t.z)) {
                let other: &Terrain = &tiles[i];
                if (0..w).all(|r| other.data[(r + 1) * w - 1] == t.data[r * w]) {
                    west = (id - i) as i32;
                }
            }
            if let Some(&i) = prior.get(&key(t.x, t.z - size)) {
                let other: &Terrain = &tiles[i];
                if other.data[w * w - w..] == t.data[..w] {
                    north = (id - i) as i32;
                }
            }
            prior.insert(key(t.x, t.z), id);
        }
        sheets.push([
            t.x,
            t.z,
            t.step,
            t.cols as i32,
            t.data.len() as i32,
            t.datum.unwrap_or(0),
            t.datum.is_some() as i32,
            west,
            north,
        ]);
        for r in usize::from(north != 0)..t.data.len() / w {
            let row = &t.data[r * w..][..w];
            let mask = masks.len();
            masks.resize(mask + w.div_ceil(8), 0);
            for col in usize::from(west != 0)..w {
                let value = row[col];
                if value == VOID {
                    continue;
                }
                masks[mask + col / 8] |= 1 << (col % 8);
                let left = if col == 0 { VOID } else { row[col - 1] };
                let above = if r == 0 {
                    VOID
                } else {
                    t.data[(r - 1) * w + col]
                };
                let corner = if r == 0 || col == 0 {
                    VOID
                } else {
                    t.data[(r - 1) * w + col - 1]
                };
                let d = value.wrapping_sub(predict(left, above, corner, last));
                last = value;
                let code = ((d << 1) ^ (d >> 15)) as u16;
                if code >= 255 {
                    exceptions.extend(code.to_le_bytes());
                }
                // Most pitches continue the preceding slope to within one
                // contour. Keep those three cases together, then the larger
                // residuals and finally their full-width escape values.
                if code >= 3 {
                    literals.push(code.min(255) as u8);
                }
                if shift == 0 {
                    heights.push(0);
                }
                *heights.last_mut().unwrap() |= (code.min(3) as u8) << shift;
                shift = (shift + 2) & 7;
            }
        }
    }
    columns(fields, sheets, identity);
    let count = heights.len() as u32;
    heights.extend(literals);
    heights.extend(count.to_le_bytes());
    Ok((masks, heights, exceptions))
}

pub(super) fn unpack(
    fields: &mut &[u8],
    mut masks: &[u8],
    heights: &[u8],
    mut exceptions: &[u8],
) -> Result<Vec<Terrain>, String> {
    let (bytes, count) = heights.split_last_chunk().ok_or(INVALID)?;
    let (codes, mut literals) = bytes
        .split_at_checked(u32::from_le_bytes(*count) as usize)
        .ok_or(INVALID)?;
    let mut index = 0usize;
    let sheets = rows::<9>(fields, identity)?;
    let mut tiles: Vec<Terrain> = Vec::with_capacity(sheets.len());
    let mut data = Vec::new();
    let mut last = 0;
    for [x, z, step, cols, length, base, present, west, north] in sheets {
        if cols < 2 || length < 0 || !(0..=1).contains(&present) {
            return Err(INVALID.into());
        }
        let (w, len) = (cols as usize, length as usize);
        if len < 2 * w || len % w != 0 || len / 2 > masks.len().saturating_mul(8) {
            return Err(INVALID.into());
        }
        let neighbour = |back: i32| {
            tiles
                .len()
                .checked_sub(back as usize)
                .and_then(|i| tiles.get(i))
                .filter(|t| t.cols as usize == w && t.sample_count() == len)
                .ok_or(INVALID)
        };
        data.clear();
        data.reserve_exact(len);
        if north != 0 {
            let tile = neighbour(north)?;
            data.extend((len - w..len).map(|j| tile.sample(j)));
        }
        let edge = (west != 0).then(|| neighbour(west)).transpose()?;
        for start in (data.len()..len).step_by(w) {
            let mask = masks.split_off(..w.div_ceil(8)).ok_or(INVALID)?;
            let mut left = VOID;
            let mut corner = VOID;
            if let Some(t) = edge {
                left = t.sample(start + w - 1);
                data.push(left);
                if start != 0 {
                    corner = data[start - w];
                }
            }
            for col in usize::from(edge.is_some())..w {
                let above = if start == 0 {
                    VOID
                } else {
                    data[start - w + col]
                };
                let value = if mask[col / 8] & (1 << (col % 8)) == 0 {
                    VOID
                } else {
                    let small = (*codes.get(index >> 2).ok_or(INVALID)? >> ((index & 3) * 2)) & 3;
                    index += 1;
                    let code = if small < 3 {
                        u16::from(small)
                    } else {
                        match *literals.split_off_first().ok_or(INVALID)? {
                            255 => {
                                let (value, rest) =
                                    exceptions.split_first_chunk().ok_or(INVALID)?;
                                exceptions = rest;
                                u16::from_le_bytes(*value)
                            }
                            b => u16::from(b),
                        }
                    };
                    let d = (code >> 1) as i16 ^ -(code as i16 & 1);
                    last = predict(left, above, corner, last).wrapping_add(d);
                    last
                };
                data.push(value);
                left = value;
                corner = above;
            }
        }
        let (packed, origin, bits) = compact(&data);
        tiles.push(Terrain {
            x,
            z,
            step,
            cols: cols as u32,
            data: packed,
            base: origin,
            bits,
            count: length as u32,
            datum: (present == 1).then_some(base),
        });
    }
    if !masks.is_empty()
        || index.div_ceil(4) != codes.len()
        || !literals.is_empty()
        || !exceptions.is_empty()
    {
        return Err(INVALID.into());
    }
    Ok(tiles)
}

// Datum-relative storage in the web solver. Different pitches and bridges
// require different ranges. Zero is always a void, including in an all-water
// tile. The terrain sampler still reaches any four neighbours directly.
fn compact(data: &[i16]) -> (Vec<i16>, i16, u16) {
    let mut lo = i16::MAX;
    let mut hi = i16::MIN;
    for &h in data {
        if h != VOID {
            lo = lo.min(h)
        }
        hi = hi.max(h);
    }
    let base = lo - 1;
    let bits = (16 - hi.max(lo).wrapping_sub(base).leading_zeros()) as u16;
    let mut packed = Vec::with_capacity((data.len() * usize::from(bits)).div_ceil(16) + 1);
    let mut word = 0u32;
    let mut used = 0;
    for &h in data {
        let code = if h == VOID {
            0
        } else {
            h.wrapping_sub(base) as u16
        };
        word |= u32::from(code) << used;
        used += bits;
        if used >= 16 {
            packed.push(word as i16);
            word >>= 16;
            used -= 16;
        }
    }
    packed.push(word as i16);
    if used != 0 {
        packed.push(0);
    }
    (packed, base, bits)
}
