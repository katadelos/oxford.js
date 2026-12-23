// Sparse light field for the standing city. Cast a horizon in each azimuth
// through a 1 m raster with a halo. Each worker owns its scratch raster.
// Cache keys cover the contributing solids, including those across borders.
use std::collections::{BTreeMap, HashMap};
use std::hash::{DefaultHasher, Hash, Hasher};
use std::io::{self, Read, Write};
use std::{fs, thread};

const PAGE: usize = 128;
const HALO: usize = 32;
const STRIDE: usize = PAGE + 2 * HALO + 1;
const HEIGHTS: [f32; 3] = [1., 8., 15.];
const LAYERS: usize = HEIGHTS.len() * 2;
const SLOT: usize = 9; // eight intervals plus the common boundary sample
const ROW: usize = 32;
const WIDTH: usize = ROW * SLOT;
const GRID: usize = 512;
const DIRECTIONS: usize = 16;
type Wall = [f32; 10];

struct Page {
    x: i32,
    z: i32,
    scale: usize,
    walls: Vec<usize>,
    data: Vec<u8>,
    key: u64,
}

struct Ray {
    x: f32,
    z: f32,
    steps: Vec<(isize, f32)>,
}

fn rays() -> Vec<Ray> {
    (0..DIRECTIONS)
        .map(|i| {
            let angle = i as f32 * std::f32::consts::TAU / DIRECTIONS as f32;
            let (z, x) = angle.sin_cos();
            let steps = (2..=HALO)
                .map(|r| {
                    let r = r as f32;
                    (
                        (x * r).round() as isize + STRIDE as isize * (z * r).round() as isize,
                        1. / r,
                    )
                })
                .collect();
            Ray { x, z, steps }
        })
        .collect()
}

fn byte(x: f32) -> u8 {
    (255. * x + 0.5) as u8
}

impl Page {
    fn bake(&mut self, walls: &[Wall], rays: &[Ray]) {
        let mut field = vec![[0f32; 4]; STRIDE * STRIDE];
        for &id in &self.walls {
            let [x, z, u, v, w, d, top, r, g, b] = walls[id];
            let x = x - (self.x * PAGE as i32) as f32 + HALO as f32;
            let z = z - (self.z * PAGE as i32) as f32 + HALO as f32;
            let dx = u.abs() * w + v.abs() * d + 0.5;
            let dz = v.abs() * w + u.abs() * d + 0.5;
            let margin = (u.abs() + v.abs()) * 0.5;
            for j in (z - dz).ceil() as usize..=((z + dz) as usize).min(STRIDE - 1) {
                for i in (x - dx).ceil() as usize..=((x + dx) as usize).min(STRIDE - 1) {
                    let a = i as f32 - x;
                    let b0 = j as f32 - z;
                    let sample = &mut field[j * STRIDE + i];
                    if top > sample[0]
                        && (u * a + v * b0).abs() <= w + margin
                        && (u * b0 - v * a).abs() <= d + margin
                    {
                        *sample = [top, r, g, b];
                    }
                }
            }
        }
        let size = self.scale * (SLOT - 1) + 1;
        let step = PAGE / (size - 1);
        let plane = size * size * 4;
        self.data.resize(plane * LAYERS, 0);
        for j in 0..size {
            for i in 0..size {
                let center = ((HALO + j * step) * STRIDE + HALO + i * step) as isize;
                let mut sums = [[0f32; 7]; 3];
                for ray in rays {
                    let mut slope = [0f32; 3];
                    let mut hit = [[0f32; 4]; 3];
                    let mut near = [0f32; 3];
                    for &(offset, inv) in &ray.steps {
                        let cell = field[(center + offset) as usize];
                        if cell[0] <= HEIGHTS[0] {
                            continue;
                        }
                        for k in 0..3 {
                            let rise = (cell[0] - HEIGHTS[k]) * inv;
                            if rise > slope[k] {
                                slope[k] = rise;
                                hit[k] = cell;
                                near[k] = near[k]
                                    .max(rise * rise / (1. + rise * rise) * (inv * 3.).min(1.));
                            }
                        }
                    }
                    for k in 0..3 {
                        // Integral of the cosine-weighted sky hidden below
                        // the horizon is sin^2(elevation), with a radial
                        // window to avoid counting a wall at the hard limit.
                        let s = slope[k];
                        let distance = (hit[k][0] - HEIGHTS[k]) / s.max(0.001);
                        let weight = s * s / (1. + s * s) * (2. - distance / 16.).clamp(0., 1.);
                        let sum = &mut sums[k];
                        sum[0] += weight;
                        sum[1] += weight * ray.x;
                        sum[2] += weight * ray.z;
                        sum[3] += near[k];
                        for c in 1..4 {
                            sum[3 + c] += weight * hit[k][c];
                        }
                    }
                }
                for (k, sum) in sums.iter().enumerate() {
                    let f = 1. / DIRECTIONS as f32;
                    let a = k * 2 * plane + (j * size + i) * 4;
                    self.data[a..a + 4].copy_from_slice(&[
                        byte(1. - sum[0] * f),
                        byte(0.5 + sum[1] * f),
                        byte(0.5 + sum[2] * f),
                        byte(sum[3] * f),
                    ]);
                    // Premultiply bounce by solid angle before filtering.
                    self.data[a + plane..a + plane + 4].copy_from_slice(&[
                        byte(sum[4] * f),
                        byte(sum[5] * f),
                        byte(sum[6] * f),
                        byte(sum[0] * f),
                    ]);
                }
            }
        }
    }
}

pub fn compile() -> io::Result<()> {
    let args: Vec<_> = std::env::args_os().collect();
    let mut raw = Vec::new();
    io::stdin().read_to_end(&mut raw)?;
    assert_eq!(raw.len() % 40, 0);
    let walls: Vec<Wall> = raw
        .chunks_exact(40)
        .map(|chunk| {
            std::array::from_fn(|i| f32::from_le_bytes(chunk[i * 4..i * 4 + 4].try_into().unwrap()))
        })
        .collect();
    let mut pages = BTreeMap::new();
    for (i, &[x, z, u, v, w, d, ..]) in walls.iter().enumerate() {
        let dx = u.abs() * w + v.abs() * d + HALO as f32 + 1.;
        let dz = v.abs() * w + u.abs() * d + HALO as f32 + 1.;
        let tile = |p: f32| (p / PAGE as f32).floor() as i32;
        for j in tile(z - dz)..=tile(z + dz) {
            for k in tile(x - dx)..=tile(x + dx) {
                let dist = (k * 2 + 1).abs().max((j * 2 + 1).abs());
                if dist >= GRID as i32 {
                    continue;
                }
                let scale = if dist < 12 {
                    4
                } else if dist < 36 {
                    2
                } else {
                    1
                };
                pages
                    .entry((j, k))
                    .or_insert_with(|| Page {
                        x: k,
                        z: j,
                        scale,
                        walls: vec![],
                        data: vec![],
                        key: 0,
                    })
                    .walls
                    .push(i);
            }
        }
    }
    let mut pages: Vec<_> = pages.into_values().collect();
    let previous = fs::read(&args[2]).unwrap_or_default();
    let mut cursor = previous.as_slice();
    let mut cached = HashMap::new();
    while cursor.len() >= 12 {
        let key = u64::from_le_bytes(cursor[..8].try_into().unwrap());
        let n = u32::from_le_bytes(cursor[8..12].try_into().unwrap()) as usize;
        if n > cursor.len() - 12 {
            break;
        }
        cached.insert(key, &cursor[12..12 + n]);
        cursor = &cursor[12 + n..];
    }
    let mut source = DefaultHasher::new();
    include_str!("transport.rs").hash(&mut source);
    let mut reused = 0;
    for page in &mut pages {
        let mut hash = source.clone();
        (page.x, page.z).hash(&mut hash);
        for &id in &page.walls {
            hash.write(&raw[id * 40..id * 40 + 40]);
        }
        page.key = hash.finish();
        if let Some(data) = cached.get(&page.key) {
            page.data.extend_from_slice(data);
            reused += 1;
        }
    }
    let rays = rays();
    let workers = thread::available_parallelism()?.get().min(6);
    thread::scope(|scope| {
        let walls = &walls;
        let rays = &rays;
        let chunk = pages.len().div_ceil(workers).max(1);
        for batch in pages.chunks_mut(chunk) {
            scope.spawn(move || {
                for p in batch {
                    if p.data.is_empty() {
                        p.bake(walls, rays);
                    }
                }
            });
        }
    });
    let mut cache = io::BufWriter::new(fs::File::create(&args[3])?);
    let mut grid = vec![0u32; GRID * GRID];
    let mut atlas = vec![];
    let mut slot = 0;
    for p in &pages {
        cache.write_all(&p.key.to_le_bytes())?;
        cache.write_all(&(p.data.len() as u32).to_le_bytes())?;
        cache.write_all(&p.data)?;
        let root = GRID as i32 / 2;
        grid[(p.z + root) as usize * GRID + (p.x + root) as usize] =
            (p.scale as u32) << 24 | slot as u32;
        let size = p.scale * (SLOT - 1) + 1;
        for j in 0..p.scale {
            for i in 0..p.scale {
                let layer = slot / (ROW * ROW) * LAYERS;
                let x = slot % ROW * SLOT;
                let y = slot / ROW % ROW * SLOT;
                if x == 0 && y == 0 {
                    atlas.resize((layer + LAYERS) * WIDTH * WIDTH * 4, 0u8);
                }
                // Place the three elevations of each quantity together for
                // a single hardware trilinear lookup. Keep cache pages unchanged.
                for k in 0..LAYERS {
                    let slice = layer + (k % 2) * HEIGHTS.len() + k / 2;
                    for r in 0..SLOT {
                        let a = ((k * size + j * (SLOT - 1) + r) * size + i * (SLOT - 1)) * 4;
                        let b = ((slice * WIDTH + y + r) * WIDTH + x) * 4;
                        atlas[b..b + SLOT * 4].copy_from_slice(&p.data[a..a + SLOT * 4]);
                    }
                }
                slot += 1;
            }
        }
    }
    cache.flush()?;
    eprintln!(
        "Indirect light: {} solids, {} pages ({} reused), {} atlas bytes",
        walls.len(),
        pages.len(),
        reused,
        atlas.len()
    );
    assert!(slot > 0 && atlas.len() <= WIDTH * WIDTH * 4 * 256);
    let mut output = io::BufWriter::new(io::stdout().lock());
    for word in grid {
        output.write_all(&word.to_le_bytes())?;
    }
    output.write_all(&atlas)?;
    output.flush()
}
