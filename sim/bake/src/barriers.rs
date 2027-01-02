//! Physical rectangles in author order, followed by the irregular plots.
use crate::{doubles, frame, round};
use std::io::Read;

type Rect = [i32; 6];

fn mm(x: f64) -> i32 {
    round(x * 1000.) as i32
}

// The walking survey includes a shoulder margin. The simulation tests
// each body's own radius. Keeping both pinches the Eagle and Child shut.
fn solid(
    out: &mut Vec<Rect>,
    [mut x, mut z, mut c, sin, w, d]: [f64; 6],
    rotation: Option<(f64, f64)>,
    shoulder: i32,
) -> Result<(), String> {
    let mut s = -sin;
    if let Some((u, v)) = rotation {
        (x, z) = (
            336. + u * (x + 83.) + v * (z - 58.),
            326. - v * (x + 83.) + u * (z - 58.),
        );
        (c, s) = (u * c + v * s, u * s - v * c);
    }
    if ![x, z, c, s, w, d].iter().all(|n| n.is_finite()) {
        return Err("Invalid barrier measurement".into());
    }
    let (w, d) = (mm(w), mm(d));
    if w > shoulder && d > shoulder {
        out.push([
            mm(x),
            mm(z),
            round(c * 1e6) as i32,
            round(s * 1e6) as i32,
            w - shoulder,
            d - shoulder,
        ]);
    }
    Ok(())
}

pub fn read(input: &mut impl Read) -> Result<Vec<Rect>, String> {
    let spec = doubles(input)?;
    let &[c, s, west, north, scale, cols, rows] = spec.as_slice() else {
        return Err("Missing plot grid".into());
    };
    let rotation = Some((c, s));
    let mut out = Vec::new();
    for transform in [rotation, None] {
        let bytes = frame(input)?;
        let (blocks, tail) = bytes.as_chunks::<48>();
        if !tail.is_empty() {
            return Err("Incomplete barrier".into());
        }
        out.reserve(blocks.len());
        for block in blocks {
            let data: [[u8; 8]; 6] = block.as_chunks::<8>().0.try_into().unwrap();
            solid(&mut out, data.map(f64::from_le_bytes), transform, 230)?;
        }
    }
    let fittings = frame(input)?;
    let (boxes, tail) = fittings.as_chunks::<24>();
    if !tail.is_empty() {
        return Err("Incomplete fitting".into());
    }
    out.reserve(boxes.len());
    for (i, b) in boxes.iter().enumerate() {
        // The protected railway bed precedes the projecting fittings.
        let data: [[u8; 4]; 6] = b.as_chunks::<4>().0.try_into().unwrap();
        solid(
            &mut out,
            data.map(|v| f32::from_le_bytes(v) as f64),
            rotation,
            if i == 0 { 0 } else { 240 },
        )?;
    }
    let leaves = frame(input)?;
    let (doors, tail) = leaves.as_chunks::<24>();
    if !tail.is_empty() {
        return Err("Incomplete door leaf".into());
    }
    for door in doors {
        let data: [[u8; 4]; 6] = door.as_chunks::<4>().0.try_into().unwrap();
        out.push(data.map(i32::from_le_bytes));
    }

    // A horizontal run can only extend the rectangle starting in the
    // same column on the preceding row. Record its exclusive right edge.
    let cells = frame(input)?;
    let (cols, rows) = (cols as usize, rows as usize);
    if cols == 0
        || rows == 0
        || cols.checked_mul(rows).map(|n| n.div_ceil(8)) != Some(cells.len())
        || scale <= 0.
        || 500. % scale != 0.
    {
        return Err("Invalid plot grid".into());
    }
    let half = (500. / scale) as i32;
    let mut last = vec![(0, 0, 0usize); cols];
    // Rows are not byte aligned. Find each transition in the packed
    // bits, skipping a whole byte of identical cells at a time.
    let edge = |mut bit: usize, end: usize, fill: u8| {
        while bit < end {
            let change = (cells[bit >> 3] ^ fill) >> (bit & 7);
            if change != 0 {
                return end.min(bit + change.trailing_zeros() as usize);
            }
            bit = (bit | 7) + 1;
        }
        end
    };
    for j in 0..rows {
        let start = j * cols;
        let end = start + cols;
        let mut bit = start;
        while bit < end {
            bit = edge(bit, end, 0);
            if bit == end {
                break;
            }
            let left = bit - start;
            bit = edge(bit, end, 255);
            let i = bit - start;
            let (next, end, index) = &mut last[left];
            if *next == j && *end == i {
                out[*index][1] += half;
                out[*index][5] += half;
            } else {
                *index = out.len();
                *end = i;
                out.push([
                    mm(west) + half * (left + i) as i32,
                    mm(north) + half * (j * 2 + 1) as i32,
                    1_000_000,
                    0,
                    half * (i - left) as i32,
                    half,
                ]);
            }
            *next = j + 1;
        }
    }
    Ok(out)
}
