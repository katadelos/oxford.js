// Survey heights are unsigned 16-bit samples. Both predictors operate
// modulo 65536, including at a row boundary or the join between surveys.
use crate::Compressor;
use std::io::{self, Read, Write};
use std::thread;

fn invalid() -> io::Error {
    io::Error::new(io::ErrorKind::InvalidData, "Invalid terrain grid")
}

fn zigzag(delta: i16) -> u16 {
    ((delta << 1) ^ (delta >> 15)) as u16
}

// Horizontal differences continue over the whole sheet. Take the
// vertical difference against the previous row within this grid only.
fn slopes(samples: &mut [i16], width: usize) {
    for i in (width..samples.len()).rev() {
        samples[i] = samples[i].wrapping_sub(samples[i - width]);
    }
}

fn planes(samples: &[i16], dest: &mut [u8]) {
    let (lo, hi) = dest.split_at_mut(samples.len());
    for (i, &value) in samples.iter().enumerate() {
        [lo[i], hi[i]] = zigzag(value).to_le_bytes();
    }
}

// The standalone reader restores the grid in place, one pair of byte
// planes per row. The fine grid and the horizon have different widths.
fn relief(
    samples: &mut [i16],
    width: usize,
    rows: usize,
    across: usize,
    data: &mut [u8],
) -> io::Result<()> {
    let split = rows.checked_mul(width).ok_or_else(invalid)?;
    if split >= samples.len() || (samples.len() - split) % across != 0 {
        return Err(invalid());
    }
    let (field, valley) = samples.split_at_mut(split);
    let (fine, coarse) = data.split_at_mut(2 * split);
    for (grid, dest, cols) in [(field, fine, width), (valley, coarse, across)] {
        slopes(grid, cols);
        for (row, bytes) in grid.chunks_exact(cols).zip(dest.chunks_exact_mut(2 * cols)) {
            planes(row, bytes);
        }
    }
    Ok(())
}

// Keep quiet valley floors and steep banks in separate roughness bins.
// The decoder has only the preceding rows available to choose the bin.
fn horizon(samples: &mut [i16], width: usize) -> Vec<u8> {
    const HEADER: usize = 4 + 18 * 4;
    let n = samples.len();
    let mut data = vec![0; HEADER + 2 * n];
    data[..4].copy_from_slice(&(width as u32).to_le_bytes());
    let mut cursor = [0usize; 18];
    let mut bins = vec![0u8; n];
    cursor[0] = n.min(2 * width);
    for i in 2 * width..n {
        let j = i - width;
        let sum = [samples[j - 1], samples[j], samples[j + 1]]
            .iter()
            .map(|&v| i32::from(v).unsigned_abs())
            .sum::<u32>();
        let bin = 32 - sum.leading_zeros();
        bins[i] = bin as u8;
        cursor[bin as usize] += 1;
    }
    let mut offset = HEADER;
    for (entry, bytes) in cursor.iter_mut().zip(data[4..HEADER].chunks_exact_mut(4)) {
        bytes.copy_from_slice(&(offset as u32).to_le_bytes());
        offset += std::mem::replace(entry, offset);
    }
    for (i, &sample) in samples.iter().enumerate() {
        let prediction = if i >= 2 * width {
            let j = i - width;
            let sum = i32::from(samples[j - 1]) + i32::from(samples[j]) + i32::from(samples[j + 1]);
            ((sum - i32::from(samples[j - width]) + 2) >> 2) as i16
        } else {
            0
        };
        let pos = &mut cursor[bins[i] as usize];
        [data[*pos], data[*pos + n]] = zigzag(sample.wrapping_sub(prediction)).to_le_bytes();
        *pos += 1;
    }
    data
}

fn sheet(samples: &mut [i16], width: usize) -> Vec<u8> {
    slopes(samples, width);
    let mut data = vec![0; 4 + 2 * samples.len()];
    data[..4].copy_from_slice(&(width as u32).to_le_bytes());
    planes(samples, &mut data[4..]);
    data
}

fn differences(samples: &mut [i16]) {
    for i in (1..samples.len()).rev() {
        samples[i] = samples[i].wrapping_sub(samples[i - 1]);
    }
}

// Host sends a single band at a time. Each tile has its own origin and
// predictor, with zero padding at the eastern and southern survey edges.
fn tiles(samples: &[i16], width: usize, side: usize, out: &mut impl Write) -> io::Result<()> {
    if side > 1024 || samples.len() / width > side {
        return Err(invalid());
    }
    let count = width.div_ceil(side);
    let workers = thread::available_parallelism()?.get().min(4);
    let group = count.div_ceil(workers);
    thread::scope(|scope| -> io::Result<()> {
        let mut jobs = Vec::new();
        for start in (0..count).step_by(group) {
            jobs.push(scope.spawn(move || -> io::Result<Vec<u8>> {
                let mut compressor = Compressor::new(8)?;
                let mut records = Vec::new();
                let mut tile = vec![0; side * side];
                for col in start..(start + group).min(count) {
                    let x = col * side;
                    let span = side.min(width - x);
                    tile.fill(0);
                    for (from, to) in samples.chunks_exact(width).zip(tile.chunks_exact_mut(side)) {
                        to[..span].copy_from_slice(&from[x..x + span]);
                    }
                    differences(&mut tile);
                    let packet = compressor.gzip(&sheet(&mut tile, side))?;
                    records.extend_from_slice(&(packet.len() as u32).to_le_bytes());
                    records.extend_from_slice(packet);
                }
                Ok(records)
            }));
        }
        for job in jobs {
            out.write_all(&job.join().unwrap()?)?;
        }
        Ok(())
    })
}

pub fn compile() -> io::Result<()> {
    let mut args = std::env::args().skip(2);
    let kind = args.next().ok_or_else(invalid)?;
    let mut dimension = || {
        args.next()?
            .parse::<u32>()
            .ok()
            .filter(|&n| n > 0)
            .map(|n| n as usize)
    };
    let width = dimension().ok_or_else(invalid)?;
    let mut bytes = Vec::new();
    io::stdin().read_to_end(&mut bytes)?;
    if bytes.is_empty() || bytes.len() % 2 != 0 {
        return Err(invalid());
    }
    let mut samples: Vec<i16> = bytes
        .chunks_exact(2)
        .map(|a| i16::from_le_bytes([a[0], a[1]]))
        .collect();
    let mut out = io::stdout().lock();
    if kind == "relief" {
        let rows = dimension().ok_or_else(invalid)?;
        let across = dimension().ok_or_else(invalid)?;
        differences(&mut samples);
        relief(&mut samples, width, rows, across, &mut bytes)?;
        drop(samples);
        return out.write_all(Compressor::new(6)?.gzip(&bytes)?);
    }
    drop(bytes);
    if samples.len() % width != 0 {
        return Err(invalid());
    }
    if kind == "row" {
        return tiles(&samples, width, dimension().ok_or_else(invalid)?, &mut out);
    }
    differences(&mut samples);
    let data = match kind.as_str() {
        "horizon" if width >= 2 => {
            slopes(&mut samples, width);
            horizon(&mut samples, width)
        }
        "wallingford" => sheet(&mut samples, width),
        _ => return Err(invalid()),
    };
    // The horizon is on every startup path. The two standalone sheets
    // can afford a stronger search than the hundreds of streamed tiles.
    out.write_all(Compressor::new(10)?.gzip(&data)?)
}
