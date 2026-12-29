// Input is a sequence of independent tiles. All coordinates stay f64 in
// survey space. No scene graph, graphics API or persistent object IDs.
use std::ffi::c_void;
use std::io::{self, Read, Write};
mod attributes;
mod cover;
mod instances;
mod repaint;
mod tiles;
mod tile_workers;
mod lanterns;
mod surfaces;
mod terrain;
mod transport;

#[link(name = "deflate")]
extern "C" {
    fn libdeflate_alloc_compressor(level: i32) -> *mut c_void;
    fn libdeflate_free_compressor(c: *mut c_void);
    fn libdeflate_gzip_compress_bound(c: *mut c_void, n: usize) -> usize;
    fn libdeflate_gzip_compress(
        c: *mut c_void, src: *const u8, n: usize, dst: *mut u8, cap: usize,
    ) -> usize;
}

// Each worker owns a compressor and reuses its buffer between packets.
struct Compressor {
    handle: *mut c_void,
    output: Vec<u8>,
}

impl Compressor {
    fn new(level: i32) -> io::Result<Self> {
        let handle = unsafe { libdeflate_alloc_compressor(level) };
        if handle.is_null() {
            return Err(io::Error::other("Cannot allocate compressor"));
        }
        Ok(Self { handle, output: Vec::new() })
    }

    fn gzip(&mut self, input: &[u8]) -> io::Result<&[u8]> {
        // The library supplies the maximum gzip size for this input.
        // Both slices remain live and disjoint throughout the call.
        let capacity = unsafe { libdeflate_gzip_compress_bound(self.handle, input.len()) };
        self.output.resize(capacity, 0);
        let n = unsafe {
            libdeflate_gzip_compress(self.handle, input.as_ptr(), input.len(), self.output.as_mut_ptr(), capacity)
        };
        if n == 0 {
            return Err(io::Error::other("Cannot compress packet"));
        }
        Ok(&self.output[..n])
    }
}

impl Drop for Compressor {
    fn drop(&mut self) {
        unsafe { libdeflate_free_compressor(self.handle) };
    }
}

fn round(x: f64) -> f64 {
    (x + 0.5).floor()
}

fn visibility(targets: &[f64], walls: &[f64]) -> Vec<f64> {
    let mut result = Vec::new();
    let mut cells = Vec::new();
    for (id, t) in targets.chunks_exact(4).enumerate() {
        cells.clear();
        let [x, y, z, r] = *t else { unreachable!() };
        for wall in walls.chunks_exact(7) {
            let [wx, wy, wz, u, v, w, h] = *wall else {
                unreachable!()
            };
            let (dx, dz) = (x - wx, z - wz);
            if dx.abs() > 48. || dz.abs() > 48. {
                continue;
            }
            let depth = dx * v - dz * u;
            let far = depth.abs();
            if far < r + 0.1 || far > 36. {
                continue;
            }
            let across = (dx * u + dz * v).abs() + r;
            let high = (y - wy).abs() + r;
            let ey = round((wy - h + 2.) / 2.);
            let up = (2. * ey - wy).abs() + 1.3;
            // Both endpoints are bounds on the entire eye cell and target.
            // A wall has to cover their interpolation at both extrema.
            for a in -4..=4 {
                let ex = round(wx / 4.) + f64::from(a);
                let dx = 4. * ex - wx;
                for c in -4..=4 {
                    let ez = round(wz / 4.) + f64::from(c);
                    let dz = 4. * ez - wz;
                    let d = -depth.signum() * (dx * v - dz * u);
                    if d < 4.5 {
                        continue;
                    }
                    let lo = (d - 3.4) / (d - 3.4 + far + r);
                    let hi = (d + 3.4) / (d + 3.4 + far - r);
                    let along = (dx * u + dz * v).abs() + 3.4;
                    let covers = |a: f64, b: f64, limit: f64| {
                        a + (b - a) * if b > a { hi } else { lo } < limit
                    };
                    if covers(along, across, w) && covers(up, high, h) {
                        let cell = ex + 32768. * ez + 1073741824. * ey;
                        if !cells.contains(&cell) {
                            cells.push(cell)
                        }
                    }
                }
            }
            if cells.len() >= 96 {
                break;
            }
        }
        if !cells.is_empty() {
            result.extend([id as f64, cells.len() as f64]);
            result.extend_from_slice(&cells);
        }
    }
    result
}

// Match the source viewer's fittingMask in survey order. The first
// enclosing rectangle owns its ground. A raised sill can remove another
// raised fitting, but cannot remove the plinth below it.
fn fittings(values: &[f64]) -> io::Result<()> {
    use std::collections::HashMap;
    let (rows, tail) = values.as_chunks::<7>();
    if !tail.is_empty() {
        return Err(io::Error::other("Incomplete street fitting"));
    }
    let cell = |x: f64| (x / 3.0).floor() as i64;
    let mut cells = HashMap::<(i64, i64), Vec<usize>>::new();
    let mut mask = vec![0u8; rows.len().div_ceil(8)];
    for (id, &[x, z, c, s, w, d, raised]) in rows.iter().enumerate() {
        if let Some(nearby) = cells.get(&(cell(x), cell(z))) {
            let contained = nearby.iter().any(|&k| {
                let [a, b, l, t, width, depth, upper] = rows[k];
                if raised == 0.0 && upper != 0.0 {
                    return false;
                }
                let (dx, dz) = (x - a, z - b);
                let cos = (l * c + t * s).abs();
                let sin = (l * s - t * c).abs();
                (l * dx - t * dz).abs() + w * cos + d * sin <= width + 0.003
                    && (t * dx + l * dz).abs() + w * sin + d * cos <= depth + 0.003
            });
            if contained {
                continue;
            }
        }
        let u = (c * w).abs() + (s * d).abs();
        let v = (s * w).abs() + (c * d).abs();
        for j in cell(z - v)..=cell(z + v) {
            for i in cell(x - u)..=cell(x + u) {
                cells.entry((i, j)).or_default().push(id);
            }
        }
        mask[id / 8] |= 1 << (id % 8);
    }
    io::stdout().lock().write_all(&mask)
}

fn main() -> io::Result<()> {
    match std::env::args().nth(1).as_deref() {
        Some("streets") => return tile_workers::compile(),
        Some("cover") => return cover::compile(),
        Some("terrain") => return terrain::compile(),
        Some("lanterns") => return lanterns::compile(),
        Some("surfaces") => return surfaces::compile(),
        Some("transport") => return transport::compile(),
        Some("courses") => return courses(),
        _ => {}
    }
    let mut input = Vec::new();
    io::stdin().read_to_end(&mut input)?;
    assert_eq!(input.len() % 8, 0);
    let values: Vec<_> = input
        .chunks_exact(8)
        .map(|b| f64::from_le_bytes(b.try_into().unwrap()))
        .collect();
    if std::env::args().nth(1).as_deref() == Some("fittings") {
        return fittings(&values);
    }
    if std::env::args().nth(1).as_deref() == Some("layout") {
        return layout(&values);
    }
    let mut tiles = values.as_slice();
    let mut out = io::BufWriter::new(io::stdout().lock());
    std::thread::scope(|scope| -> io::Result<()> {
        let mut jobs = Vec::new();
        while !tiles.is_empty() {
            let (n, m) = (tiles[0] as usize, tiles[1] as usize);
            let (targets, tail) = tiles[2..].split_at(n * 4);
            let (walls, tail) = tail.split_at(m * 7);
            tiles = tail;
            jobs.push(scope.spawn(move || visibility(targets, walls)));
        }
        for job in jobs {
            let batch = job.join().unwrap();
            out.write_all(&(batch.len() as f64).to_le_bytes())?;
            for value in batch {
                out.write_all(&value.to_le_bytes())?
            }
        }
        out.flush()
    })
}

// Match daylight's highp grain() with single precision operations. Each
// pair of stone courses shares a bed joint, with independent widths and
// offsets above and below it. Brick courses have a regular English bond.
fn grain(x: f32, y: f32) -> f32 {
    let fract = |x: f32| x - x.floor();
    let a = fract(x * 0.1031);
    let b = fract(y * 0.103);
    let c = fract(x * 0.0973);
    let dot = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33);
    fract(((a + dot) + (b + dot)) * (c + dot))
}

fn courses() -> io::Result<()> {
    let mut out = io::BufWriter::new(io::stdout().lock());
    for i in -512..1536 {
        let pair = i as f32;
        let row = |level: f32| [0.63 + 0.74 * grain(level, 4.), 0.74 * grain(level, 7.)];
        let [a, b] = row(2. * pair);
        let [c, d] = row(2. * pair + 1.);
        for value in [grain(pair, 12.) - 0.5, a, b, 0., c, d, 0., 0.] {
            out.write_all(&value.to_le_bytes())?;
        }
    }
    // Rows 0..16 contain paired masonry courses. Rows 16..272
    // contain all four corner heights in one RGBA32F texel per cell.
    let mut apron = vec![0; 257 * 257 * 2];
    io::stdin().read_exact(&mut apron)?;
    for row in 0..256 {
        for col in 0..256 {
            for corner in [0, 1, 257, 258] {
                let i = 2 * (row * 257 + col + corner);
                let h = u16::from_le_bytes([apron[i], apron[i + 1]]);
                out.write_all(&(f32::from(h) / 256. - 32.).to_le_bytes())?;
            }
        }
    }
    out.flush()
}

// A packet must retain whole render objects (including every child of
// an LOD switch). Reorder indices in place at fixed survey grid lines.
// Increasing the detail on one street then leaves unrelated branches alone.
fn partition(
    items: &[f64],
    ids: &mut [u32],
    limit: f64,
    extent: f64,
    output: &mut impl Write,
) -> io::Result<()> {
    let mut low = [f64::INFINITY; 2];
    let mut high = [f64::NEG_INFINITY; 2];
    let mut bounds = [
        f64::INFINITY,
        f64::INFINITY,
        f64::NEG_INFINITY,
        f64::NEG_INFINITY,
    ];
    let mut size = 0.;
    for &id in ids.iter() {
        let i = id as usize * 4;
        size += items[i + 3];
        for k in 0..2 {
            let x = items[i + k];
            low[k] = low[k].min(x);
            high[k] = high[k].max(x);
            bounds[k] = bounds[k].min(x - items[i + 2]);
            bounds[k + 2] = bounds[k + 2].max(x + items[i + 2]);
        }
    }
    let axis = usize::from(high[1] - low[1] > high[0] - low[0]);
    let span = high[axis] - low[axis];
    if (size > limit || (span > extent && size > 65536.)) && ids.len() > 1 {
        let step = if span > 0. {
            2f64.powi(span.log2().floor() as i32)
        } else {
            1.
        };
        let line = ((low[axis] / step).floor() + 1.) * step;
        let mut cut = 0;
        for j in 0..ids.len() {
            if items[ids[j] as usize * 4 + axis] < line {
                ids.swap(cut, j);
                cut += 1;
            }
        }
        if cut == 0 || cut == ids.len() {
            cut = ids.len() / 2
        }
        let (a, b) = ids.split_at_mut(cut);
        partition(items, a, limit, extent, output)?;
        return partition(items, b, limit, extent, output);
    }
    output.write_all(&(ids.len() as u32).to_le_bytes())?;
    for (i, v) in bounds.iter().enumerate() {
        let edge = if i < 2 { v.floor() } else { v.ceil() };
        output.write_all(&(edge as i32).to_le_bytes())?;
    }
    for id in ids {
        output.write_all(&id.to_le_bytes())?
    }
    Ok(())
}

fn layout(mut records: &[f64]) -> io::Result<()> {
    let mut out = io::BufWriter::new(io::stdout().lock());
    while !records.is_empty() {
        let count = records[0] as u32;
        let limit = records[1];
        let extent = records[2];
        let (items, tail) = records[3..].split_at(count as usize * 4);
        partition(items, &mut (0..count).collect::<Vec<_>>(), limit, extent, &mut out)?;
        records = tail;
    }
    out.flush()
}
