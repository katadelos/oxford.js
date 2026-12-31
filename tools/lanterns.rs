// First opaque frontage along each horizontal ray from a street lamp.
// Store 32 half-metre distances in eight exactly representable floats.
// Integrate the visible masonry into four coloured secondary sources.
use std::collections::HashMap;
use std::fs;
use std::hash::{DefaultHasher, Hasher};
use std::io::{self, Read, Write};

const CELL: f32 = 32.;
type Wall = [f32; 10];
fn cell(x: f32) -> i32 {
    (x / CELL).floor() as i32
}

fn bake(source: &[f32], walls: &[&Wall]) -> [f32; 12] {
    let (x, z) = (source[0], source[2]);
    let reach = [21., 28., 30., 14.][source[3] as usize];
    let mut ranges = [reach; 32];
    let mut colour = [[0.; 3]; 32];
    let mut height = [0.; 32];
    for &&[cx, cz, u, v, a, b, h, r, g, blue] in walls {
        if h < 2.2 {
            continue;
        }
        let dx = x - cx;
        let dz = z - cz;
        let along = dx * u + dz * v;
        let across = dz * u - dx * v;
        if along.abs() > reach + a || across.abs() > reach + b {
            continue;
        }
        // Bracket lamps can be embedded in their own host.
        if along.abs() < a + 0.15 && across.abs() < b + 0.15 {
            continue;
        }
        for i in 0..32 {
            let (sz, sx) = ((i as f32 + 0.5) * std::f32::consts::TAU / 32.).sin_cos();
            let du = sx * u + sz * v;
            let dv = sz * u - sx * v;
            let ku = if du.abs() < 1e-6 { 1e6 } else { du.recip() };
            let kv = if dv.abs() < 1e-6 { 1e6 } else { dv.recip() };
            let near = (-along * ku - a * ku.abs()).max(-across * kv - b * kv.abs());
            let far = (-along * ku + a * ku.abs()).min(-across * kv + b * kv.abs());
            if near > 0. && near < ranges[i] && far >= near {
                ranges[i] = near;
                colour[i] = [r, g, blue];
                height[i] = h;
            }
        }
    }
    let mut out = [0.; 12];
    for quadrant in 0..4 {
        let mut flux = [0.; 3];
        let mut distance = 0.;
        let mut angle = 0.;
        let mut weight = 0.;
        for j in 0..8 {
            let i = 8 * quadrant + j;
            let d = ranges[i];
            out[4 + i / 4] += (((d * 2.).round() as u32) << (6 * (i % 4))) as f32;
            if height[i] == 0. {
                continue;
            }
            // Project a vertical strip on the sphere around a burner.
            // Heights in the structural survey are relative to pavement.
            // Use a representative three-metre mounting for the strip
            // limits, with the actual fixture position at render time.
            let sine = |y: f32| y / (y * y + d * d).sqrt();
            let band = sine(height[i] - 3.) + sine(3.);
            let mut power = 0.;
            for (k, channel) in flux.iter_mut().enumerate() {
                // Solid angle / pi for one of 32 azimuths, including
                // the lantern's reduced upward emission above the hood.
                let v = colour[i][k].clamp(0., 1.) * (band - 0.67 * sine((height[i] - 3.).max(0.)))
                    / 16.;
                *channel += v;
                power += v;
            }
            weight += power;
            angle += j as f32 * power;
            distance += d * power;
        }
        if weight > 0. {
            // An exact 24-bit integer. Three bearing bits, six range
            // bits and square-root encoded linear RGB at five bits each.
            let mut code = (angle / weight).round() as u32;
            code |= ((2. * distance / weight).round() as u32) << 3;
            for (k, v) in flux.into_iter().enumerate() {
                code |= ((v.sqrt() * 31.).round() as u32) << (9 + k * 5);
            }
            out[quadrant] = code as f32;
        }
    }
    out
}

// Square-root fixture codes are exact in both static record formats.
// Precompute scene-linear RGB and a staggered closing hour per code.
// Keep a few late rooms lit until dawn. Brighter shop displays close first.
fn room(q: u32) -> [f32; 4] {
    let cd = (q * q) as f32 * (36. / 1048576.);
    let seed = (q as f32 * 0.618034).fract();
    let smooth = |x: f32| {
        let t = x.clamp(0., 1.);
        t * t * (3. - 2. * t)
    };
    let close = if seed > 0.97 && cd < 2. {
        32.
    } else {
        20.5 + 3.5 * seed - smooth((cd - 2.) / 3.)
    };
    let t = smooth((cd - 0.1) / 1.7);
    let g = 0.32 + 0.27 * t;
    let b = 0.068 + 0.192 * t;
    let scale = cd / (0.2126 + 0.7152 * g + 0.0722 * b);
    [scale, g * scale, b * scale, close]
}

pub fn compile() -> io::Result<()> {
    let mut bytes = Vec::new();
    io::stdin().read_to_end(&mut bytes)?;
    let data: Vec<f32> = bytes
        .chunks_exact(4)
        .map(|b| f32::from_le_bytes(b.try_into().unwrap()))
        .collect();
    let (sources, geometry) = data[1..].split_at(data[0] as usize * 4);
    let mut bins: HashMap<(i32, i32), Vec<&Wall>> = HashMap::new();
    for row in geometry.chunks_exact(10) {
        let w: &Wall = row.try_into().unwrap();
        let ex = 30. + w[2].abs() * w[4] + w[3].abs() * w[5];
        let ez = 30. + w[3].abs() * w[4] + w[2].abs() * w[5];
        for x in cell(w[0] - ex)..=cell(w[0] + ex) {
            for z in cell(w[1] - ez)..=cell(w[1] + ez) {
                bins.entry((x, z)).or_default().push(w);
            }
        }
    }
    let mut output = io::BufWriter::new(io::stdout().lock());
    for q in 0..=1024 {
        for value in room(q) {
            output.write_all(&value.to_le_bytes())?;
        }
    }
    let args: Vec<_> = std::env::args_os().collect();
    let old = fs::read(&args[2]).unwrap_or_default();
    let cached: HashMap<_, _> = old
        .chunks_exact(56)
        .map(|r| (u64::from_le_bytes(r[..8].try_into().unwrap()), &r[8..]))
        .collect();
    let mut cache = io::BufWriter::new(fs::File::create(&args[3])?);
    // Hash each neighbourhood once. The halo includes any crossing
    // solid, so extending a wall invalidates nearby lights across bins.
    let mut version = DefaultHasher::new();
    version.write(include_bytes!("lanterns.rs"));
    let mut keys = HashMap::new();
    let mut reused = 0;
    let mut counts = [0; 4];
    for lamp in sources.chunks_exact(4) {
        counts[lamp[3] as usize] += 1;
        let cell_id = (cell(lamp[0]), cell(lamp[2]));
        let walls = bins.get(&cell_id).map_or(&[][..], Vec::as_slice);
        let key = keys.entry(cell_id).or_insert_with(|| {
            let mut hash = version.clone();
            for w in walls {
                for v in w.iter() {
                    hash.write_u32(v.to_bits());
                }
            }
            hash
        });
        let mut hash = key.clone();
        for v in lamp {
            hash.write_u32(v.to_bits());
        }
        let id = hash.finish();
        let mut row = [0u8; 48];
        if let Some(old) = cached.get(&id) {
            row.copy_from_slice(old);
            reused += 1;
        } else {
            for (slot, value) in row.chunks_exact_mut(4).zip(bake(lamp, walls)) {
                slot.copy_from_slice(&value.to_le_bytes());
            }
        }
        output.write_all(&row)?;
        cache.write_all(&id.to_le_bytes())?;
        cache.write_all(&row)?;
    }
    cache.flush()?;
    eprintln!(
        "Lanterns: {} small mantles, {} standard, {} arcs, {} open flames ({reused} reused)",
        counts[0], counts[1], counts[2], counts[3]
    );
    output.flush()
}
