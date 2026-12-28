// Sparse light field for the standing city. Cast a horizon in each azimuth
// through a half-metre raster with a halo. Each worker owns its scratch raster.
// Cache keys cover the contributing solids, including those across borders.
use std::collections::{BTreeMap, HashMap};
use std::hash::{DefaultHasher, Hash, Hasher};
use std::io::{self, Read, Write};
use std::{fs, thread};

const PAGE: usize = 128;
const HALO: usize = 32;
const RATE: usize = 2;
const STRIDE: usize = (PAGE + 2 * HALO) * RATE + 1;
const HEIGHTS: [f32; 3] = [1., 8., 15.];
const LAYERS: usize = HEIGHTS.len() * 3 + 1;
const SLOT: usize = 9; // eight intervals plus the common boundary sample
const ROW: usize = 32;
const WIDTH: usize = ROW * SLOT;
const STRIP: usize = ROW * 2; // slotsPerStrip in lighting/transportLayout.js
const GRID: usize = 512;
const DIRECTIONS: usize = 32;
type Wall = [f32; 10];

struct Page {
    x: i32,
    z: i32,
    scale: usize,
    structures: usize,
    walls: Vec<usize>,
    data: Vec<u8>,
    key: u64,
}

// A Hilbert curve keeps consecutive pages local across changes in probe
// density. Offset the grid by one 11-page view to keep the central streets
// away from the meeting of four large quadrants.
fn atlas_order(page: &Page) -> i32 {
    let origin = GRID as i32 / 2 + 11;
    let (mut x, mut z) = (page.x + origin, page.z + origin);
    let mut order = 0;
    let mut bit = GRID as i32;
    while bit > 0 {
        let a = i32::from(x & bit != 0);
        let b = i32::from(z & bit != 0);
        order += bit * bit * ((3 * a) ^ b);
        if b == 0 {
            if a == 1 {
                x = bit - 1 - x;
                z = bit - 1 - z;
            }
            std::mem::swap(&mut x, &mut z);
        }
        bit >>= 1;
    }
    order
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
            let steps = (3..=HALO * RATE)
                .filter(|&r| r <= 8 * RATE || r % RATE == 0)
                .map(|r| {
                    let r = r as f32;
                    (
                        (x * r).round() as isize + STRIDE as isize * (z * r).round() as isize,
                        RATE as f32 / r,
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

// Cosine-weighted horizon integrals for a horizontal receiver and the
// first azimuthal harmonic of a vertical receiver. The latter is
// atan(slope) + slope/(1 + slope²); shallow rooflines affect walls
// substantially more than a horizontal pavement.
#[derive(Clone, Copy, Default)]
struct Horizon {
    slope: f32,
    distance: f32,
    rgb: [f32; 3],
    near: f32,
}

impl Horizon {
    fn visibility(self) -> f32 {
        (2. - self.distance / 16.).clamp(0., 1.)
    }

    // Approximate opposing facades as two parallel strips. Evaluate the
    // diffuse form factor at the centre of the visible wall, with the
    // receiver height as the base of the strip. The same visibility
    // window as the primary ray keeps page halos finite.
    fn exchange(self, other: Self) -> f32 {
        if other.slope == 0. {
            return 0.;
        }
        let height = self.slope * self.distance * 0.5;
        let separation = self.distance + other.distance;
        let sine = |h: f32| h / (h * h + separation * separation).sqrt();
        0.5 * (sine(other.slope * other.distance - height) + sine(height)) * other.visibility()
    }
}

impl Page {
    // A shared edge is sampled at the coarser neighbour's spacing.
    // Both pages cast identical rays at the common samples. Fill in
    // intervening texels only when assembling the atlas, so changing
    // the neighbour's density never invalidates this page's bake.
    fn align_edges(&mut self, scales: &HashMap<(i32, i32), usize>) {
        let n = self.scale * (SLOT - 1);
        let size = n + 1;
        for (dx, dz, start, stride) in [
            (-1, 0, 0, size),
            (1, 0, n, size),
            (0, -1, 0, 1),
            (0, 1, n * size, 1),
        ] {
            let Some(&scale) = scales.get(&(self.x + dx, self.z + dz)) else {
                continue;
            };
            if scale >= self.scale {
                continue;
            }
            let step = self.scale / scale;
            for layer in self.data.chunks_exact_mut(4 * size * size) {
                for i in (0..n).step_by(step) {
                    let a = 4 * (start + stride * i);
                    let b = a + 4 * stride * step;
                    for t in 1..step {
                        for c in 0..4 {
                            let value =
                                (step - t) * layer[a + c] as usize + t * layer[b + c] as usize;
                            layer[a + 4 * stride * t + c] = ((value + step / 2) / step) as u8;
                        }
                    }
                }
            }
        }
    }

    fn bake(&mut self, walls: &[Wall], rays: &[Ray], field: &mut [[f32; 4]]) {
        field.fill([0.; 4]);
        for &id in &self.walls {
            let [x, z, u, v, w, d, top, r, g, b] = walls[id];
            let x = (x - (self.x * PAGE as i32) as f32 + HALO as f32) * RATE as f32;
            let z = (z - (self.z * PAGE as i32) as f32 + HALO as f32) * RATE as f32;
            let (w, d) = (w * RATE as f32, d * RATE as f32);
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
                let center = (((HALO + j * step) * STRIDE + HALO + i * step) * RATE) as isize;
                let mut sums = [[0f32; 12]; 3];
                let mut horizon = [[Horizon::default(); 3]; DIRECTIONS];
                for (ray, samples) in rays.iter().zip(&mut horizon) {
                    for &(offset, inv) in &ray.steps {
                        let [top, r, g, b] = field[(center + offset) as usize];
                        if top <= HEIGHTS[0] {
                            continue;
                        }
                        for (sample, height) in samples.iter_mut().zip(HEIGHTS) {
                            let rise = (top - height) * inv;
                            if rise > sample.slope {
                                sample.slope = rise;
                                sample.distance = 1. / inv;
                                sample.rgb = [r, g, b];
                                sample.near = sample
                                    .near
                                    .max(rise * rise / (1. + rise * rise) * (inv * 3.).min(1.));
                            }
                        }
                    }
                }
                for (azimuth, ray) in rays.iter().enumerate() {
                    let reverse = (azimuth + DIRECTIONS / 2) % DIRECTIONS;
                    for (k, sum) in sums.iter_mut().enumerate() {
                        let wall = horizon[azimuth][k];
                        let s = wall.slope;
                        if s <= 0. {
                            continue;
                        }
                        let opposite = horizon[reverse][k];
                        let factor = wall.exchange(opposite);
                        let window = wall.visibility();
                        let weight = s * s / (1. + s * s) * window;
                        let lateral = (s.atan() + s / (1. + s * s)) * window;
                        sum[0] += weight;
                        sum[1] += lateral * ray.x;
                        sum[2] += lateral * ray.z;
                        sum[3] += wall.near;
                        // Part of the incoming hemisphere sees another wall
                        // instead of sky. Return its coloured second bounce.
                        for c in 0..3 {
                            let incoming = 1. - factor + factor * opposite.rgb[c];
                            sum[4 + c] += weight * wall.rgb[c] * incoming;
                        }
                        // Project the receiver's view of this patch on the
                        // four solar bearings. The opposite roof clips the
                        // beam at a different angle from the one measured
                        // on the street: trace from halfway up the patch.
                        let rise = opposite.slope * opposite.distance - 0.5 * s * wall.distance;
                        let separation = wall.distance + opposite.distance;
                        sum[7] += weight * opposite.visibility() * rise.max(0.)
                            / (rise * rise + separation * separation).sqrt();
                        for (channel, facing) in
                            sum[8..].iter_mut().zip([-ray.x, -ray.z, ray.x, ray.z])
                        {
                            *channel += weight * facing.max(0.);
                        }
                    }
                }
                // Store the sine of the skyline elevation in four broad
                // lobes (+X,+Z,-X,-Z). Reuse the ground rays and filter
                // neighbouring azimuths for rough, low-frequency reflections.
                let sky = (LAYERS - 1) * plane + (j * size + i) * 4;
                for axis in 0..4 {
                    let mut elevation = 0.;
                    for (k, weight) in [1., 2., 3., 2., 1.].iter().enumerate() {
                        let az = (axis * DIRECTIONS / 4 + DIRECTIONS + k * DIRECTIONS / 16
                            - DIRECTIONS / 8)
                            % DIRECTIONS;
                        let wall = horizon[az][0];
                        elevation += weight * wall.visibility() * wall.slope
                            / (1. + wall.slope * wall.slope).sqrt();
                    }
                    self.data[sky + axis] = byte(elevation / 9.);
                }
                for (k, sum) in sums.iter().enumerate() {
                    let f = 1. / DIRECTIONS as f32;
                    let a = k * 3 * plane + (j * size + i) * 4;
                    self.data[a..a + 4].copy_from_slice(&[
                        byte(1. - sum[0] * f),
                        byte(128. / 255. + sum[1] * f),
                        byte(128. / 255. + sum[2] * f),
                        byte(sum[3] * f),
                    ]);
                    // Premultiply bounce by solid angle before filtering.
                    self.data[a + plane..a + plane + 4].copy_from_slice(&[
                        byte(sum[4] * f),
                        byte(sum[5] * f),
                        byte(sum[6] * f),
                        byte(sum[7] * f),
                    ]);
                    for c in 0..4 {
                        self.data[a + 2 * plane + c] = byte(sum[8 + c] * f * 3.);
                    }
                }
            }
        }
    }

    // Each page stays in one strip. The packed layout is identical in
    // both draws, apart from the height of the destination sheet.
    fn rows(&self, mut slot: usize, rows: usize, mut put: impl FnMut(usize, &[u8])) {
        let size = self.scale * (SLOT - 1) + 1;
        for j in 0..self.scale {
            for i in 0..self.scale {
                let layer = slot / (ROW * rows) * LAYERS;
                let x = slot % ROW * SLOT;
                let y = slot / ROW % rows * SLOT;
                // Place the three elevations of each quantity together for
                // a single hardware trilinear lookup. Keep cache pages unchanged.
                for k in 0..LAYERS {
                    let slice = layer
                        + if k == LAYERS - 1 {
                            k
                        } else {
                            (k % 3) * HEIGHTS.len() + k / 3
                        };
                    for r in 0..SLOT {
                        let a = ((k * size + j * (SLOT - 1) + r) * size + i * (SLOT - 1)) * 4;
                        let b = ((slice * rows * SLOT + y + r) * WIDTH + x) * 4;
                        put(b, &self.data[a..a + SLOT * 4]);
                    }
                }
                slot += 1;
            }
        }
    }
}

// An albedo edit preserves every slot and its sampling density. Recast
// only the pages containing an edited solid, including the ray halo.
// Use the full survey for edge spacing, even if the adjoining page lies
// outside the clipped set of solids sent by the unit compiler.
fn repaint(pages: Vec<Page>, walls: &[Wall], header: &[u8]) -> io::Result<()> {
    let (grid, ids) = header.split_at(4 * GRID * GRID);
    let word = |bytes: &[u8]| u32::from_le_bytes(bytes[..4].try_into().unwrap()) as usize;
    let mut changed = vec![false; walls.len()];
    for id in ids.chunks_exact(4) {
        changed[word(id)] = true;
    }
    let slot = |x: i32, z: i32| {
        let a = (x + GRID as i32 / 2) as usize;
        let b = (z + GRID as i32 / 2) as usize;
        if a < GRID && b < GRID {
            word(&grid[4 * (a + b * GRID)..])
        } else {
            0
        }
    };
    let mut output = Vec::new();
    let mut field = vec![[0.; 4]; STRIDE * STRIDE];
    let rays = rays();
    for mut p in pages {
        if !p.walls.iter().any(|&i| changed[i]) {
            continue;
        }
        let address = slot(p.x, p.z);
        p.scale = address >> 24;
        assert!(matches!(p.scale, 1 | 2 | 4 | 8));
        let first = address & 0xffffff;
        let mut scales = HashMap::new();
        for (x, z) in [
            (p.x - 1, p.z),
            (p.x + 1, p.z),
            (p.x, p.z - 1),
            (p.x, p.z + 1),
        ] {
            let scale = slot(x, z) >> 24;
            if scale != 0 {
                scales.insert((x, z), scale);
            }
        }
        p.bake(walls, &rays, &mut field);
        p.align_edges(&scales);
        p.rows(first % STRIP, STRIP / ROW, |offset, row| {
            output.extend_from_slice(&((first / STRIP) as u32).to_le_bytes());
            output.extend_from_slice(&(offset as u32).to_le_bytes());
            output.extend_from_slice(row);
        });
    }
    io::stdout().lock().write_all(&output)
}

pub fn compile() -> io::Result<()> {
    let args: Vec<_> = std::env::args_os().collect();
    let mut raw = Vec::new();
    io::stdin().read_to_end(&mut raw)?;
    let prefix = if args[2] == "repaint" {
        4 * (GRID * GRID + args[3].to_str().unwrap().parse::<usize>().unwrap())
    } else {
        0
    };
    assert_eq!((raw.len() - prefix) % 40, 0);
    let walls: Vec<Wall> = raw[prefix..]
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
                let page = pages.entry((j, k)).or_insert_with(|| Page {
                    x: k,
                    z: j,
                    scale: 1,
                    structures: 0,
                    walls: vec![],
                    data: vec![],
                    key: 0,
                });
                page.walls.push(i);
                // Count each solid once. A halo should cast shadows on an
                // adjacent page without refining that entire page.
                if tile(x) == k && tile(z) == j {
                    page.structures += 1;
                }
            }
        }
    }
    let mut pages: Vec<_> = pages.into_values().collect();
    if prefix > 0 {
        return repaint(pages, &walls, &raw[..prefix]);
    }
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
        // 16, 8, 4 or 2 m spacing based on architectural density. Fixed
        // thresholds keep a change local even in a distant settlement.
        page.scale = match page.structures {
            0..=95 => 1,
            96..=767 => 2,
            768..=1535 => 4,
            _ => 8,
        };
        let mut hash = source.clone();
        (page.x, page.z, page.scale).hash(&mut hash);
        for &id in &page.walls {
            hash.write(&raw[id * 40..id * 40 + 40]);
        }
        page.key = hash.finish();
        if let Some(data) = cached.get(&page.key) {
            page.data.extend_from_slice(data);
            reused += 1;
        }
    }
    drop(cached);
    drop(previous);
    drop(raw);
    let rays = rays();
    let workers = thread::available_parallelism()?.get().min(6);
    // Adjacent pages through the centre need up to 65² samples each,
    // against 9² in open country. Interleave misses in survey order.
    let mut batches: Vec<_> = (0..workers).map(|_| Vec::new()).collect();
    for (i, page) in pages.iter_mut().filter(|p| p.data.is_empty()).enumerate() {
        batches[i % workers].push(page);
    }
    thread::scope(|scope| {
        let walls = &walls;
        let rays = &rays;
        for batch in batches.into_iter().filter(|b| !b.is_empty()) {
            scope.spawn(move || {
                let mut field = vec![[0.; 4]; STRIDE * STRIDE];
                for p in batch {
                    p.bake(walls, rays, &mut field);
                }
            });
        }
    });
    let mut cache = io::BufWriter::new(fs::File::create(&args[3])?);
    let mut grid = vec![0u32; GRID * GRID];
    pages.sort_by_cached_key(atlas_order);
    // Keep all probes for a refined page in one fetch, leaving a short
    // tail unused where the next page would straddle a strip boundary.
    let root = GRID as i32 / 2;
    let index = |p: &Page| (p.z + root) as usize * GRID + (p.x + root) as usize;
    let mut slots: usize = 0;
    for p in &pages {
        let count = p.scale * p.scale;
        if slots % STRIP + count > STRIP {
            slots = slots.next_multiple_of(STRIP);
        }
        grid[index(p)] = (p.scale as u32) << 24 | slots as u32;
        slots += count;
    }
    let layers = slots.div_ceil(ROW * ROW) * LAYERS;
    assert!(slots > 0 && layers <= 256);
    let mut atlas = vec![0; layers * WIDTH * WIDTH * 4];
    let scales: HashMap<_, _> = pages.iter().map(|p| ((p.x, p.z), p.scale)).collect();
    for p in &mut pages {
        cache.write_all(&p.key.to_le_bytes())?;
        cache.write_all(&(p.data.len() as u32).to_le_bytes())?;
        cache.write_all(&p.data)?;
        p.align_edges(&scales);
        let slot = (grid[index(p)] & 0xffffff) as usize;
        p.rows(slot, ROW, |at, row| {
            atlas[at..at + row.len()].copy_from_slice(row)
        });
    }
    cache.flush()?;
    eprintln!(
        "Indirect light: {} solids, {} pages ({} reused), {} atlas bytes",
        walls.len(),
        pages.len(),
        reused,
        atlas.len()
    );
    let mut output = io::BufWriter::new(io::stdout().lock());
    for word in grid {
        output.write_all(&word.to_le_bytes())?;
    }
    output.write_all(&atlas)?;
    output.flush()
}
