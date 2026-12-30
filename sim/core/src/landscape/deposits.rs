use super::{Vertex, normals, surface::colour};

// A washed pebble has a high shoulder at one end. A split slab loses
// a corner to its bedding plane. Heights describe the arris, not the crown.
const PEBBLE: [[f64; 3]; 11] = [
    [-0.94, -0.34, 0.3],
    [-0.53, -0.88, 0.49],
    [0.02, -1., 0.52],
    [0.65, -0.68, 0.46],
    [0.91, -0.24, 0.39],
    [0.98, 0.22, 0.32],
    [0.65, 0.6, 0.36],
    [0.23, 0.81, 0.45],
    [-0.18, 0.94, 0.54],
    [-0.64, 0.79, 0.52],
    [-0.99, 0.31, 0.34],
];
const CLEFT: [[f64; 3]; 11] = [
    [-0.98, -0.39, 0.61],
    [-0.72, -0.79, 0.84],
    [0.27, -0.95, 0.89],
    [0.57, -0.9, 0.43],
    [0.99, -0.16, 0.52],
    [0.94, 0.43, 0.61],
    [0.32, 0.72, 0.8],
    [-0.07, 0.7, 0.56],
    [-0.35, 0.99, 0.74],
    [-0.89, 0.75, 0.69],
    [-1., 0.45, 0.7],
];
const PALETTE: [u32; 7] = [
    0x84715b, 0x6a5644, 0x9c8669, 0xa79778, 0xb7a78d, 0x887961, 0x605954,
];
const RING: u32 = PEBBLE.len() as u32;
pub(super) const VERTICES: u32 = RING * 3 + 1;
pub(super) const INDICES: u32 = RING * 15;
pub(super) const TOPOLOGY: [u32; INDICES as usize] = {
    let mut result = [0; INDICES as usize];
    let mut i = 0;
    while i < RING {
        let a = i;
        let b = (i + 1) % RING;
        let c = a + RING;
        let d = b + RING;
        let e = c + RING;
        let f = d + RING;
        let group = [a, c, b, b, c, d, c, e, d, d, e, f, e, 3 * RING, f];
        let mut j = 0;
        while j < 15 {
            result[i as usize * 15 + j] = group[j];
            j += 1;
        }
        i += 1;
    }
    result
};

struct Random(u32);
impl Random {
    // Match the landscape's per-position random stream. Reordering a
    // patch or visiting a different area first cannot change a stone.
    fn at(x: f64, z: f64) -> Self {
        let cell = |v: f64| (v * 40. + 0.5).floor() as i32 as u32;
        Self(cell(x).wrapping_mul(73856093) ^ cell(z).wrapping_mul(19349663))
    }
    fn next(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(1664525).wrapping_add(1013904223);
        f64::from(self.0) / 4294967296.
    }
}

pub(super) struct Stone {
    position: [f64; 3],
    rise: f64,
    dx: f64,
    dz: f64,
    long: f64,
    short: f64,
    thick: f64,
    angle: f64,
    tint: u32,
    tilt: f64,
    split: bool,
}

impl Stone {
    pub(super) fn vertices(&self, profiled: bool) -> [Vertex; VERTICES as usize] {
        let (s, c) = self.angle.sin_cos();
        let tint = colour(self.tint);
        let mut vertices = [Vertex::default(); VERTICES as usize];
        let (outline, top, shift) = if self.split {
            (&CLEFT, 0.83, 0.05)
        } else {
            (&PEBBLE, 0.59, -0.12)
        };
        let mut point = |i: usize, u: f64, v: f64, h: f64, light: f64, nx: f64, nz: f64| {
            let x = u * self.long * c - v * self.short * s;
            let z = u * self.long * s + v * self.short * c;
            let height = self.dx * x + self.dz * z + self.thick * (h + u * self.tilt);
            let [ox, y, oz] = self.position;
            let mut normal = [0.; 3];
            if !profiled {
                let a = c * nx - s * nz - self.dx;
                let b = s * nx + c * nz - self.dz;
                let inverse = 1. / (a * a + 1. + b * b).sqrt();
                normal = [a, 1., b].map(|n| (n * inverse) as f32);
            }
            vertices[i] = Vertex {
                position: [ox + x, y + height, oz + z].map(|p| p as f32),
                colour: tint.map(|k| (k * light) as f32),
                normal,
                uv: [(self.rise + height) as f32, 0.054],
            };
        };
        for (i, &[u, v, h]) in outline.iter().enumerate() {
            point(i, u * 0.87, v * 0.87, -1.12, 0.42, 2. * u, 3. * v);
            point(i + RING as usize, u, v, h, 0.76, 1.56 * u, 2.53 * v);
            point(
                i + (2 * RING) as usize,
                u * top + shift,
                v * top,
                0.71 + h * 0.26,
                0.96,
                u * 0.28,
                v * 0.43,
            );
        }
        point((3 * RING) as usize, shift, 0.08, 1., 1.02, 0., 0.);
        if profiled {
            normals(&mut vertices, &TOPOLOGY);
        }
        vertices
    }
}

// Resolve exposure and density in the actual contact triangle. Only
// arithmetic and square roots affect the stone count, even on a slope.
pub(super) fn wash(
    [a, b, c]: [Vertex; 3],
    origin: [f64; 2],
    pitch: f64,
    mut emit: impl FnMut(Stone),
) {
    let gravel = (f64::from(a.uv[1]) + f64::from(b.uv[1]) + f64::from(c.uv[1])) / 3.;
    let pitching = pitch > 0.;
    if gravel < 0.23 && !pitching {
        return;
    }
    let h = f64::from(a.uv[0]);
    let u = f64::from(b.uv[0]) - h;
    let v = f64::from(c.uv[0]) - h;
    let wet = h + (u + v) / 3.;
    if wet < -0.06 || wet > if pitching { 0.52 } else { 0.23 } {
        return;
    }
    let [x, y, z] = a.position.map(f64::from);
    let direction =
        |p: Vertex| std::array::from_fn(|i| f64::from(p.position[i]) - f64::from(a.position[i]));
    let [ex, ey, ez] = direction(b);
    let [fx, fy, fz] = direction(c);
    let area = ez * fx - ex * fz;
    if area < 0.009 {
        return;
    }
    let dx = (fy * ez - ey * fz) / area;
    let dz = (ey * fx - fy * ex) / area;
    if dx * dx + dz * dz > if pitching { 1.58 } else { 0.71 } {
        return;
    }
    let mut rand = Random::at(
        origin[0] + x + (ex + fx) / 3.,
        origin[1] + z + (ez + fz) / 3.,
    );
    let load = (gravel - 0.21).max(0.);
    let density = if pitching {
        pitch * 4.6 + load * load * 2.7
    } else {
        load * load * 8.
    };
    if rand.next() > area * density {
        return;
    }

    let slab = pitching && rand.next() < pitch;
    let scale = if slab {
        1.65
    } else if pitching {
        3.4
    } else {
        3.
    };
    let n = 1 + (rand.next() * scale) as usize;
    let axis = (-dx).atan2(dz);
    let mut last = None;
    for i in 0..n {
        let whole = slab && i == 0;
        let (p, q, radius, turn) = if pitching {
            let t = rand.next().sqrt();
            let q = 0.054 + 0.838 * t * rand.next();
            let p = 0.108 + 0.838 * t - q;
            let r = if whole {
                0.061 + 0.086 * rand.next()
            } else {
                0.018 + 0.049 * rand.next()
            };
            if let Some((s, t)) = last {
                let a = (p - s) * ex + (q - t) * fx;
                let b = (p - s) * ez + (q - t) * fz;
                if a * a + b * b < 0.105 * 0.105 {
                    continue;
                }
            }
            last = Some((p, q));
            (p, q, r, if whole { 1.35 } else { 314. / 100. })
        } else {
            let p = 0.12 + 0.37 * rand.next();
            let q = 0.12 + 0.41 * rand.next() * (1. - p);
            let r = (0.036 + 0.047 * rand.next()) / (1. + i as f64 * 0.62);
            (p, q, r, 2.97)
        };
        let angle = axis + (rand.next() - 0.5) * turn;
        let split = whole || rand.next() < 0.34;
        let short = radius * (0.42 + 0.39 * rand.next());
        let thick = radius
            * if split {
                0.23 + 0.16 * rand.next()
            } else {
                0.37 + 0.27 * rand.next()
            };
        let slot = if whole {
            2 + (rand.next() * 4.) as usize
        } else {
            (rand.next() * PALETTE.len() as f64) as usize
        };
        emit(Stone {
            position: [
                x + p * ex + q * fx,
                y + p * ey + q * fy,
                z + p * ez + q * fz,
            ],
            rise: h + p * u + q * v,
            dx,
            dz,
            long: radius,
            short,
            thick,
            angle,
            tint: PALETTE[slot],
            tilt: rand.next() * 0.21 - 0.105,
            split,
        });
    }
}
