// Recover a page's original full-precision instance stream. In particular,
// affine tints must not pass through the touch viewer's byte conversion.
use crate::instances;
use std::io;

struct Batch {
    matrix: usize,
    color: usize,
    count: usize,
    step: usize,
    rgb: usize,
}

fn invalid() -> io::Error {
    io::Error::new(io::ErrorKind::InvalidData, "Invalid street repaint")
}

fn word(bytes: &[u8]) -> usize {
    u32::from_le_bytes(bytes[..4].try_into().unwrap()) as usize
}

fn delta(bytes: &mut std::slice::Iter<u8>) -> io::Result<u32> {
    let mut value = 0u32;
    for shift in (0..=28).step_by(7) {
        let b = *bytes.next().ok_or_else(invalid)?;
        if shift == 28 && b > 15 {
            return Err(invalid());
        }
        value |= u32::from(b & 127) << shift;
        if b < 128 {
            return Ok((value >> 1) ^ (value & 1).wrapping_neg());
        }
    }
    Err(invalid())
}

pub fn repaint(
    packed_page: &[u8],
    layout: &[u8],
    offset: usize,
    words: usize,
    positions: usize,
    edits: &[u8],
    output: &mut Vec<u8>,
) -> io::Result<[usize; 3]> {
    let codes = packed_page.get(offset..words).ok_or_else(invalid)?;
    let literals = packed_page.get(words..positions).ok_or_else(invalid)?;
    let mut positions = packed_page.get(positions..).ok_or_else(invalid)?.iter();
    if layout.len() % 16 != 0 || edits.len() % 20 != 0 || literals.len() % 8 != 0 {
        return Err(invalid());
    }

    // The published GPU layout aligns byte tints to a word. The native
    // packer's input instead places a batch header directly after them.
    let n = layout.len() / 16;
    let mut batches = Vec::with_capacity(n);
    let mut raw = (n as u32).to_le_bytes().to_vec();
    let mut base = 0;
    let mut refs = 0;
    for row in layout.chunks_exact(16) {
        let count = word(&row[4..]);
        let step = word(&row[8..]);
        let rgb = word(&row[12..]);
        refs += count * if rgb == 0 { 3 } else { 4 };
        if word(row) != base
            || !matches!(step, 12 | 16)
            || !matches!(rgb, 0 | 1 | 4)
            || refs > codes.len()
        {
            return Err(invalid());
        }
        raw.extend_from_slice(&row[8..12]);
        raw.extend_from_slice(&row[4..8]);
        raw.extend_from_slice(&row[12..]);
        let matrix = raw.len();
        let color = matrix + count * step * 4;
        raw.resize(color + count * 3 * rgb, 0);
        base += count * step * 4 + (count * 3 * rgb).next_multiple_of(4);
        batches.push(Batch {
            matrix,
            color,
            count,
            step,
            rgb,
        });
    }
    if refs.next_multiple_of(8) != codes.len() {
        return Err(invalid());
    }

    // A reference can cross both batch and column boundaries. Only literal
    // triples advance the ring, including an all-zero literal.
    let mut codes = codes.iter();
    let mut literals = literals.as_chunks::<4>().0.iter();
    let mut recent = [[[0u8; 4]; 3]; 256];
    let mut next = 1usize;
    for column in 0..4 {
        for b in &batches {
            let (mut dst, stride) = match column {
                3 if b.rgb == 0 => continue,
                3 => (b.color, 3 * b.rgb),
                _ => (b.matrix + column * b.step, 4 * b.step),
            };
            for _ in 0..b.count {
                let tag = *codes.next().ok_or_else(invalid)?;
                let slot = if tag < 248 {
                    let age = usize::from(tag) + 1;
                    if age >= next {
                        return Err(invalid());
                    }
                    (next - age) & 255
                } else {
                    let slot = next & 255;
                    next += 1;
                    for (i, channel) in recent[slot].iter_mut().enumerate() {
                        *channel = if tag & (1 << i) == 0 {
                            [0; 4]
                        } else {
                            *literals.next().ok_or_else(invalid)?
                        };
                    }
                    slot
                };
                let triple = &recent[slot];
                if column == 3 && b.rgb == 1 {
                    raw[dst..dst + 3].copy_from_slice(&triple.map(|x| x[0]));
                } else {
                    raw[dst..dst + 12].copy_from_slice(triple.as_flattened());
                }
                dst += stride;
            }
        }
    }
    if literals.len() > 1 {
        return Err(invalid());
    }
    for axis in 0..3 {
        let mut value = 0u32;
        for b in &batches {
            let mut dst = b.matrix + 3 * b.step + axis * 4;
            for _ in 0..b.count {
                value = value.wrapping_add(delta(&mut positions)?);
                raw[dst..dst + 4].copy_from_slice(&value.to_le_bytes());
                if b.step == 16 && axis == 2 {
                    raw[dst + 4..dst + 8].copy_from_slice(&1f32.to_le_bytes());
                }
                dst += 4 * b.step;
            }
        }
    }

    // Apply edits after decoding so a new colour cannot change the meaning
    // of any later reference to the original tint.
    let mut previous = (0, 0);
    for edit in edits.chunks_exact(20) {
        let key = (word(edit), word(&edit[4..]));
        let b = batches.get(key.0).ok_or_else(invalid)?;
        if key < previous || key.1 >= b.count || b.rgb != 4 {
            return Err(invalid());
        }
        previous = key;
        let dst = b.color + key.1 * 12;
        raw[dst..dst + 12].copy_from_slice(&edit[8..]);
    }
    instances::pack(&raw, output)
}
