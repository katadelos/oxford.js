use super::{Patch, Vertex};

// The sparse lattice samples 24 m at 1/3 m. The cell owner records
// which of the two halves survive at a quay, road or confluence.
const SIDE: usize = 73;
const EXPOSED: u8 = 1;
const FIRM: u8 = 2;
const LOWER: u8 = 4;
const UPPER: u8 = 8;
type Sample = [u8; 20];
type SectionPoint = [u8; 24];

fn scalar(raw: &[u8], offset: usize) -> f32 {
    f32::from_le_bytes(raw[offset..offset + 4].try_into().unwrap())
}

fn slot(p: &Sample) -> usize {
    u16::from_le_bytes([p[0], p[1]]) as usize
}

fn unit(v: u8) -> f64 {
    f64::from(v) / 255.
}

fn smooth(x: f64, a: f64, b: f64) -> f64 {
    let t = ((x - a) / (b - a)).clamp(0., 1.);
    t * t * (3. - 2. * t)
}

pub(super) fn colour(rgb: u32) -> [f64; 3] {
    [16, 8, 0].map(|shift| {
        let c = unit((rgb >> shift) as u8);
        if c < 0.04045 {
            c * 0.0773993808
        } else {
            (c * 0.9478672986 + 0.0521327014).powf(2.4)
        }
    })
}

fn mix(a: [f64; 3], b: [f64; 3], t: f64) -> [f64; 3] {
    std::array::from_fn(|i| a[i] + (b[i] - a[i]) * t)
}

struct Row<'a> {
    points: &'a [SectionPoint],
    side: i32,
    water: f32,
    station: f32,
}

impl<'a> Row<'a> {
    fn read(data: &mut &'a [u8]) -> Option<Self> {
        let signed = i32::from_le_bytes(data.split_off(..4)?.try_into().ok()?);
        if signed == 0 {
            return Some(Self {
                points: &[],
                side: 0,
                water: 0.,
                station: 0.,
            });
        }
        let width = signed.unsigned_abs() as usize;
        if width < 2 {
            return None;
        }
        let raw = data.split_off(..8)?;
        let water = scalar(raw, 0);
        let station = scalar(raw, 4);
        let points = data.split_off(..width.checked_mul(24)?)?.as_chunks().0;
        Some(Self {
            points,
            side: signed.signum(),
            water,
            station,
        })
    }

    fn triangles(&self, start: u32, mut emit: impl FnMut([u32; 3])) {
        let width = self.points.len() as u32;
        for j in 1..width {
            let r = start + j;
            let l = r - width;
            if self.side < 0 {
                emit([l - 1, l, r - 1]);
                emit([r - 1, l, r]);
            } else {
                emit([l - 1, r - 1, l]);
                emit([r - 1, r, l]);
            }
        }
    }
}

enum Body<'a> {
    Grid(&'a [Sample]),
    Sections(u32, &'a [u8]),
}

pub(super) struct Recipe<'a> {
    origin: [f64; 2],
    body: Body<'a>,
}

// Validate the immutable city once without allocating render buffers or
// evaluating any procedural details. Each run owns at least one face.
pub(crate) fn valid_sections(bytes: &[u8]) -> bool {
    let Some(Recipe {
        body: Body::Sections(count, mut data),
        ..
    }) = Recipe::read(bytes)
    else {
        return false;
    };
    let mut last = None;
    let mut length = 0;
    for _ in 0..count {
        let Some(row) = Row::read(&mut data) else {
            return false;
        };
        if row.points.is_empty() {
            if length < 2 {
                return false;
            }
            last = None;
            length = 0;
            continue;
        }
        let key = (row.side, row.points.len());
        if last.is_some_and(|prev| prev != key)
            || !row.water.is_finite()
            || !row.station.is_finite()
            || row.points.iter().any(|p| {
                [0, 4, 8, 12, 16, 20].iter().any(|&i| {
                    let v = scalar(p, i);
                    !v.is_finite() || v.abs() > 100_000.
                })
            })
        {
            return false;
        }
        last = Some(key);
        length += 1;
    }
    data.is_empty() && length >= 2
}

impl<'a> Recipe<'a> {
    pub(super) fn read(data: &'a [u8]) -> Option<Self> {
        let (header, body) = data.split_at_checked(24)?;
        let kind = u32::from_le_bytes(header[0..4].try_into().ok()?);
        let count = u32::from_le_bytes(header[4..8].try_into().ok()?);
        let x = f64::from_le_bytes(header[8..16].try_into().ok()?);
        let z = f64::from_le_bytes(header[16..24].try_into().ok()?);
        if count == 0 || !x.is_finite() || !z.is_finite() {
            return None;
        }
        let body = match kind {
            1 if count as usize <= SIDE * SIDE && body.len() == count as usize * 20 => {
                Body::Grid(body.as_chunks().0)
            }
            2 if count as usize <= body.len() / 4 => Body::Sections(count, body),
            _ => return None,
        };
        Some(Self {
            origin: [x, z],
            body,
        })
    }

    pub(super) fn profiled(&self) -> bool {
        matches!(self.body, Body::Sections(..))
    }

    pub(super) fn build<const DRAW: bool>(&self) -> Option<Patch> {
        let mut patch = Patch::default();
        match self.body {
            Body::Grid(samples) => self.grid::<DRAW>(&mut patch, samples)?,
            Body::Sections(n, raw) => self.sections::<DRAW>(&mut patch, n, raw)?,
        }
        (!patch.indices.is_empty()).then_some(patch)
    }

    fn grid<const DRAW: bool>(&self, patch: &mut Patch, samples: &[Sample]) -> Option<()> {
        let mut ids = [u16::MAX; SIDE * SIDE];
        let mut last = None;
        let [silt, loam, grit, sand, moss, track, verge, yard] = [
            0x67503a, 0x826343, 0x998467, 0xb19b75, 0x7c8046, 0xac9777, 0x8b904d, 0xb7a481,
        ]
        .map(colour);
        patch.vertices.reserve(samples.len());
        for (i, s) in samples.iter().enumerate() {
            let k = slot(s);
            if k >= ids.len() || last.is_some_and(|p| k <= p) {
                return None;
            }
            last = Some(k);
            ids[k] = i as u16;
            let x = (k % SIDE) as f64 / 3.;
            let z = (k / SIDE) as f64 / 3.;
            let h = scalar(s, 4);
            let rise = f64::from(scalar(s, 8));
            if !h.is_finite() || !rise.is_finite() {
                return None;
            }
            let [gravel, tread, turf, root, apron] = [s[12], s[13], s[14], s[15], s[16]].map(unit);
            let shingle = gravel * (1. - turf) * (1. - tread) - tread;
            let mut p = Vertex {
                position: [x as f32, h, z as f32],
                uv: [
                    rise.max(0.46 * root) as f32,
                    (shingle * (1. - root) + apron * 0.43) as f32,
                ],
                ..Vertex::default()
            };
            if DRAW {
                let u = self.origin[0] + x;
                let v = self.origin[1] + z;
                let seam = 0.58 * (u * 2.1 + v * 0.83).sin() + 0.42 * (u * 3.2 - v * 4.1).cos();
                let soil = mix(silt, loam, smooth(rise, 0.01, 0.23));
                let stone = mix(soil, if s[2] & FIRM != 0 { grit } else { sand }, gravel);
                let cover = mix(mix(stone, moss, turf), track, tread);
                let light = 0.90 + 0.11 * seam - 0.12 * tread;
                p.colour =
                    mix(mix(cover.map(|c| c * light), verge, root), yard, apron).map(|c| c as f32);
                p.normal = [s[17], s[18], s[19]].map(|n| (n as i8) as f32 / 127.);
            }
            patch.vertices.push(p);
        }
        for s in samples {
            let k = slot(s);
            for (flag, corners) in [
                (LOWER, [k, k + SIDE, k + 1]),
                (UPPER, [k + 1, k + SIDE, k + SIDE + 1]),
            ] {
                if s[2] & flag == 0 {
                    continue;
                }
                if k % SIDE == SIDE - 1 || k / SIDE == SIDE - 1 {
                    return None;
                }
                let tri = corners.map(|i| ids[i]);
                if tri.contains(&u16::MAX) {
                    return None;
                }
                let [a, b, c] = tri.map(|i| &samples[i as usize]);
                let pitch = if a[2] & b[2] & c[2] & EXPOSED == 0 {
                    None
                } else if a[2] & FIRM == 0 {
                    Some(0.)
                } else {
                    let pitch = (unit(a[3]) + unit(b[3]) + unit(c[3])) / 3.;
                    (pitch > 0.).then_some(pitch)
                };
                patch.triangle::<DRAW>(self.origin, tri.map(u32::from), pitch);
            }
        }
        Some(())
    }

    fn sections<const DRAW: bool>(
        &self,
        patch: &mut Patch,
        count: u32,
        mut bytes: &[u8],
    ) -> Option<()> {
        let [wet, loam, gravel, turf] = [0x654f39, 0x805d3d, 0xb5a482, 0x768143].map(colour);
        patch.vertices.reserve(bytes.len() / 24);
        let mut previous = None;
        for _ in 0..count {
            let row = Row::read(&mut bytes)?;
            if row.points.is_empty() {
                previous = None;
                continue;
            }
            let start = patch.vertices.len() as u32;
            let station = f64::from(row.station);
            if !station.is_finite() || !row.water.is_finite() {
                return None;
            }
            let light = 0.92 + 0.09 * (station * 3.2).sin() + 0.07 * (station * 0.56).sin();
            for raw in row.points {
                let fields = [0, 4, 8, 12, 16, 20].map(|k| scalar(raw, k));
                if !fields.into_iter().all(f32::is_finite) {
                    return None;
                }
                let [x, z, h, d, g, grass] = fields;
                let rise = h - row.water;
                let mut vertex = Vertex {
                    position: [x, h, z],
                    uv: [rise, g],
                    ..Vertex::default()
                };
                if DRAW {
                    let shade = if d < 0. { 0.73 * light } else { light };
                    let soil = mix(wet, loam, smooth(f64::from(rise), 0.012, 0.24));
                    let colour = mix(mix(soil, gravel, f64::from(g)), turf, f64::from(grass));
                    vertex.colour = colour.map(|c| (c * shade) as f32);
                }
                patch.vertices.push(vertex);
            }
            let key = (row.side, row.points.len());
            if let Some(prior) = previous {
                if key != prior {
                    return None;
                }
                row.triangles(start, |ids| {
                    patch.triangle::<DRAW>(self.origin, ids, Some(0.))
                });
            }
            previous = Some(key);
        }
        bytes.is_empty().then_some(())
    }

    pub(super) fn height(&self, x: f64, z: f64) -> Option<f64> {
        match self.body {
            Body::Grid(samples) => lattice_height(samples, x, z),
            Body::Sections(count, raw) => section_height(count, raw, x, z),
        }
    }
}

// Search only the cell owners touching the query, including on boundaries.
// A partial page can own either half of a square without its neighbour.
fn lattice_height(samples: &[Sample], x: f64, z: f64) -> Option<f64> {
    let (x, z) = (x * 3., z * 3.);
    let limit = (SIDE - 1) as f64;
    if x < 0. || z < 0. || x > limit || z > limit {
        return None;
    }
    let point = |k| {
        samples
            .binary_search_by_key(&k, slot)
            .ok()
            .map(|i| &samples[i])
    };
    let h = |k| point(k).map(|p| f64::from(scalar(p, 4)));
    for j in ((z.ceil() as usize).saturating_sub(1))..=(z as usize).min(SIDE - 2) {
        for i in ((x.ceil() as usize).saturating_sub(1))..=(x as usize).min(SIDE - 2) {
            let k = j * SIDE + i;
            let Some(p) = point(k) else {
                continue;
            };
            let u = x - i as f64;
            let v = z - j as f64;
            if u + v <= 1. && p[2] & LOWER != 0 {
                return Some((1. - u - v) * h(k)? + u * h(k + 1)? + v * h(k + SIDE)?);
            }
            if u + v >= 1. && p[2] & UPPER != 0 {
                return Some(
                    (u + v - 1.) * h(k + SIDE + 1)?
                        + (1. - v) * h(k + 1)?
                        + (1. - u) * h(k + SIDE)?,
                );
            }
        }
    }
    None
}

// A plumb line can cross both an undercut and the turf over it. Walking
// and planting select the highest face at that point on the actual strip.
fn section_height(count: u32, mut bytes: &[u8], x: f64, z: f64) -> Option<f64> {
    let mut previous: Option<Row> = None;
    let mut best = f64::NEG_INFINITY;
    for _ in 0..count {
        let row = Row::read(&mut bytes)?;
        if row.points.is_empty() {
            previous = None;
            continue;
        }
        if let Some(prev) = previous {
            let n = row.points.len();
            if n != prev.points.len() || row.side != prev.side {
                return None;
            }
            row.triangles(n as u32, |ids| {
                let [a, b, c] = ids.map(|id| {
                    let i = id as usize;
                    let p = if i < n {
                        &prev.points[i]
                    } else {
                        &row.points[i - n]
                    };
                    [0, 4, 8].map(|k| f64::from(scalar(p, k)))
                });
                let (u, v) = (b[0] - a[0], b[1] - a[1]);
                let (s, t) = (c[0] - a[0], c[1] - a[1]);
                let area = u * t - v * s;
                if area.abs() < 1e-8 {
                    return;
                }
                let r = ((x - a[0]) * t - (z - a[1]) * s) / area;
                let q = ((z - a[1]) * u - (x - a[0]) * v) / area;
                if r >= -1e-7 && q >= -1e-7 && r + q <= 1.0000001 {
                    best = best.max(a[2] + r * (b[2] - a[2]) + q * (c[2] - a[2]));
                }
            });
        }
        previous = Some(row);
    }
    (bytes.is_empty() && best.is_finite()).then_some(best)
}
