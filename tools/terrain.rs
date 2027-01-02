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

// Both compiler stages restore the grid in place, one pair of byte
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

// A single field contains the changed bands in survey order. Each tile
// has its own predictor and zero padding on the eastern and southern edges.
// The inner city takes longer to compress than a patch of open ground.
fn tiles(field: &[u8], width: usize, side: usize, out: &mut impl Write) -> io::Result<()> {
    use std::sync::atomic::{AtomicUsize, Ordering};
    if side > 1024 || field.len() / 2 % width != 0 {
        return Err(invalid());
    }
    let across = width.div_ceil(side);
    let count = across * (field.len() / 2 / width).div_ceil(side);
    let workers = thread::available_parallelism()?.get().min(count);
    let next = AtomicUsize::new(0);
    let mut packets = vec![Vec::new(); count];
    thread::scope(|scope| -> io::Result<()> {
        let mut jobs = Vec::new();
        for _ in 0..workers {
            jobs.push(scope.spawn(|| -> io::Result<_> {
                let mut compressor = Compressor::new(12)?;
                let mut records = Vec::new();
                let mut tile = vec![0; side * side];
                loop {
                    let id = next.fetch_add(1, Ordering::Relaxed);
                    if id >= count {
                        break;
                    }
                    let x = (id % across) * side;
                    let y = (id / across) * side;
                    let span = side.min(width - x);
                    let rows = field[y * width * 2..].chunks_exact(2 * width);
                    tile.fill(0);
                    for (from, to) in rows.zip(tile.chunks_exact_mut(side)) {
                        for (src, dst) in from[2 * x..2 * (x + span)].chunks_exact(2).zip(to) {
                            *dst = i16::from_le_bytes([src[0], src[1]]);
                        }
                    }
                    differences(&mut tile);
                    let packet = compressor.gzip(&sheet(&mut tile, side))?;
                    records.push((id, packet.to_vec()));
                }
                Ok(records)
            }));
        }
        for job in jobs {
            for (id, packet) in job.join().unwrap()? {
                packets[id] = packet;
            }
        }
        Ok(())
    })?;
    for packet in packets {
        out.write_all(&(packet.len() as u32).to_le_bytes())?;
        out.write_all(&packet)?;
    }
    Ok(())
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
    let mut out = io::stdout().lock();
    if kind == "field" {
        return tiles(&bytes, width, dimension().ok_or_else(invalid)?, &mut out);
    }
    let mut samples: Vec<i16> = bytes
        .chunks_exact(2)
        .map(|a| i16::from_le_bytes([a[0], a[1]]))
        .collect();
    if kind == "relief" {
        let rows = dimension().ok_or_else(invalid)?;
        let across = dimension().ok_or_else(invalid)?;
        differences(&mut samples);
        relief(&mut samples, width, rows, across, &mut bytes)?;
        drop(samples);
        // This grid only travels through the local compiler cache. Both
        // stages wait for it, so reserve the deep search for published tiles.
        return out.write_all(Compressor::new(1)?.gzip(&bytes)?);
    }
    drop(bytes);
    if samples.len() % width != 0 {
        return Err(invalid());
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
    // The horizon is on every startup path. The two large sheets
    // can afford a stronger search than the hundreds of streamed tiles.
    out.write_all(Compressor::new(12)?.gzip(&data)?)
}
