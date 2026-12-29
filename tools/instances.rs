// Each street page owns a dictionary. Keep the exact IEEE words, including
// negative zero, through prediction and dictionary lookup.
use std::io;

struct Batch<'a> {
    step: usize,
    matrix: &'a [[u8; 4]],
    rgb: usize,
    color: &'a [u8],
}

fn invalid() -> io::Error {
    io::Error::new(io::ErrorKind::InvalidData, "Invalid instance batch")
}

fn take<'a>(input: &mut &'a [u8], n: usize) -> io::Result<&'a [u8]> {
    let (data, rest) = input.split_at_checked(n).ok_or_else(invalid)?;
    *input = rest;
    Ok(data)
}

fn number(input: &mut &[u8]) -> io::Result<usize> {
    Ok(u32::from_le_bytes(take(input, 4)?.try_into().unwrap()) as usize)
}

fn pad(output: &mut Vec<u8>, start: usize) -> usize {
    let end = start + (output.len() - start).next_multiple_of(8);
    output.resize(end, 0);
    end
}

// Headers and matrices can follow an odd number of RGB bytes. Borrow
// unaligned words as byte arrays instead of copying or casting the page.
pub fn pack(mut input: &[u8], output: &mut Vec<u8>) -> io::Result<[usize; 3]> {
    let count = number(&mut input)?;
    if count > input.len() / 12 {
        return Err(invalid());
    }
    let mut batches = Vec::with_capacity(count);
    let mut refs = 0;
    for _ in 0..count {
        let step = number(&mut input)?;
        let n = number(&mut input)?;
        let rgb = number(&mut input)?;
        if !matches!(step, 12 | 16) || !matches!(rgb, 0 | 1 | 4) {
            return Err(invalid());
        }
        let matrix = take(&mut input, n.checked_mul(step * 4).ok_or_else(invalid)?)?
            .as_chunks::<4>()
            .0;
        if step == 16 {
            for m in matrix.chunks_exact(16) {
                if m[3] != [0; 4]
                    || m[7] != [0; 4]
                    || m[11] != [0; 4]
                    || m[15] != 1f32.to_le_bytes()
                {
                    return Err(io::Error::other("Non-affine city transform"));
                }
            }
        }
        let color = take(&mut input, n * 3 * rgb)?;
        refs += n * if rgb == 0 { 3 } else { 4 };
        batches.push(Batch {
            step,
            matrix,
            rgb,
            color,
        });
    }
    if !input.is_empty() {
        return Err(invalid());
    }

    // The number of codes is known in advance. Fill them in place while
    // appending literal words immediately after their padded column.
    let offset = output.len();
    let words = offset + refs.next_multiple_of(8);
    output.resize(words, 0);
    let mut code = offset;
    let mut recent = [[0; 3]; 256];
    let mut slots = [0u32; 4096];
    let mut next = 1u32;
    let mut encode = |[x, y, z]: [u32; 3]| {
        let key =
            (x.wrapping_mul(0x9e3779b1) ^ y.wrapping_mul(0x517cc1b7) ^ z.wrapping_mul(0x1b873593))
                >> 20;
        let last = slots[key as usize];
        let triple = [x, y, z];
        if last != 0 && next - last <= 248 && recent[(last & 255) as usize] == triple {
            output[code] = (next - last - 1) as u8;
        } else {
            // Codes 248..255 select the nonzero components of a literal.
            let mut tag = 248;
            for (i, word) in triple.into_iter().enumerate() {
                if word != 0 {
                    tag |= 1 << i;
                    output.extend_from_slice(&word.to_le_bytes());
                }
            }
            output[code] = tag;
            recent[(next & 255) as usize] = triple;
            slots[key as usize] = next;
            next += 1;
        }
        code += 1;
    };
    for column in 0..3 {
        for b in &batches {
            let start = column * (b.step / 4);
            for m in b.matrix.chunks_exact(b.step) {
                encode(
                    m[start..]
                        .first_chunk::<3>()
                        .unwrap()
                        .map(u32::from_le_bytes),
                );
            }
        }
    }
    for b in &batches {
        if b.rgb == 1 {
            for rgb in b.color.as_chunks::<3>().0 {
                encode(rgb.map(u32::from));
            }
        } else if b.rgb == 4 {
            for rgb in b.color.as_chunks::<4>().0.as_chunks::<3>().0 {
                encode(rgb.map(u32::from_le_bytes));
            }
        }
    }

    // One signed delta stream per axis, continuing across batch boundaries.
    let positions = pad(output, words);
    for axis in 0..3 {
        let mut previous = 0;
        for b in &batches {
            let index = b.step * 3 / 4 + axis;
            for m in b.matrix.chunks_exact(b.step) {
                let current = u32::from_le_bytes(m[index]);
                let delta = current.wrapping_sub(previous) as i32;
                previous = current;
                let mut value = ((delta << 1) ^ (delta >> 31)) as u32;
                while value >= 128 {
                    output.push(128 | value as u8);
                    value >>= 7;
                }
                output.push(value as u8);
            }
        }
    }
    pad(output, positions);
    Ok([offset, words, positions])
}
