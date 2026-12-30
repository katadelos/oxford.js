//! A patch carries either a sparse 1/3 m contact lattice or successive
//! sections of one river bank. Both hosts reconstruct the same triangles
//! and scatter gravel only when a patch comes into view.
mod deposits;
mod surface;
use deposits::Stone;
use surface::Recipe;
pub(crate) use surface::valid_sections;

#[derive(Default, Clone, Copy)]
struct Vertex {
    position: [f32; 3],
    normal: [f32; 3],
    colour: [f32; 3],
    uv: [f32; 2],
}

// Area weighting and Float32 accumulation follow src/core/normalField.js.
// This preserves the sharp returns of an undercut and the bedding course
// of a stone. Lattice patches already have normals from a one-cell apron.
fn normals(vertices: &mut [Vertex], indices: &[u32]) {
    for tri in indices.chunks_exact(3) {
        let [a, b, c] =
            [tri[0], tri[1], tri[2]].map(|i| vertices[i as usize].position.map(f64::from));
        let [x, y, z] = [c[0] - b[0], c[1] - b[1], c[2] - b[2]];
        let [u, v, w] = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
        let n = [y * w - z * v, z * u - x * w, x * v - y * u];
        for &i in tri {
            for (sum, delta) in vertices[i as usize].normal.iter_mut().zip(n) {
                *sum = (*sum as f64 + delta) as f32;
            }
        }
    }
    for vertex in vertices {
        let [x, y, z] = vertex.normal.map(f64::from);
        let length = (x * x + y * y + z * z).sqrt();
        if length > 0. {
            vertex.normal = [x, y, z].map(|n| (n / length) as f32);
        }
    }
}

// Three's toHalfFloat truncates the mantissa, including for subnormals.
fn half(value: f32) -> u16 {
    let bits = value.clamp(-65504., 65504.).to_bits();
    let sign = ((bits >> 16) & 0x8000) as u16;
    let exponent = ((bits >> 23) & 255) as i32 - 127;
    let fraction = bits & 0x7fffff;
    sign | match exponent {
        ..-24 => 0,
        -24..-14 => ((fraction | (1 << 23)) >> (-exponent - 1)) as u16,
        _ => (((exponent + 15) as u16) << 10) | (fraction >> 13) as u16,
    }
}

impl Vertex {
    fn write(self, dst: &mut [u8]) {
        for (chunk, v) in dst.chunks_exact_mut(4).zip(self.position) {
            chunk.copy_from_slice(&v.to_le_bytes());
        }
        if dst.len() == 24 {
            // Metal VertexRecord (mac-native/Shaders.metal).
            dst[12..15].copy_from_slice(
                &self
                    .normal
                    .map(|n| ((n as f64 * 127. + 0.5).floor() as i8) as u8),
            );
            dst[15] = 0;
            dst[16..19]
                .copy_from_slice(&self.colour.map(|n| ((n as f64).sqrt() * 255. + 0.5) as u8));
            dst[19] = 0;
            dst[20..22].copy_from_slice(&half(self.uv[0]).to_le_bytes());
            dst[22..24].copy_from_slice(&half(self.uv[1]).to_le_bytes());
        } else {
            let fields = self.normal.into_iter().chain(self.colour).chain(self.uv);
            for (chunk, v) in dst[12..].chunks_exact_mut(4).zip(fields) {
                chunk.copy_from_slice(&v.to_le_bytes());
            }
        }
    }
}

#[derive(Default)]
struct Patch {
    vertices: Vec<Vertex>,
    indices: Vec<u32>,
    stones: Vec<Stone>,
    count: usize,
}

impl Patch {
    fn dimensions(&self) -> Option<(u32, u32)> {
        let stones = u32::try_from(self.count).ok()?;
        let vertices = u32::try_from(self.vertices.len()).ok()?;
        let indices = u32::try_from(self.indices.len()).ok()?;
        Some((
            vertices.checked_add(stones.checked_mul(deposits::VERTICES)?)?,
            indices.checked_add(stones.checked_mul(deposits::INDICES)?)?,
        ))
    }

    fn triangle<const DRAW: bool>(&mut self, origin: [f64; 2], ids: [u32; 3], pitch: Option<f64>) {
        self.indices.extend_from_slice(&ids);
        if let Some(pitch) = pitch {
            let triangle = ids.map(|id| self.vertices[id as usize]);
            deposits::wash(triangle, origin, pitch, |stone| {
                self.count += 1;
                if DRAW {
                    self.stones.push(stone);
                }
            });
        }
    }

    fn write(&mut self, out: &mut [u8], stride: usize, profiled: bool) -> Option<usize> {
        let (n, m) = self.dimensions()?;
        let split = (n as usize).checked_mul(stride)?;
        let len = split.checked_add((m as usize).checked_mul(4)?)?;
        let (dst, faces) = out.get_mut(..len)?.split_at_mut(split);
        if profiled {
            normals(&mut self.vertices, &self.indices);
        }
        let mut points = dst.chunks_exact_mut(stride);
        let mut triangles = faces.chunks_exact_mut(4);
        for (&p, slot) in self.vertices.iter().zip(&mut points) {
            p.write(slot);
        }
        for (&i, slot) in self.indices.iter().zip(&mut triangles) {
            slot.copy_from_slice(&i.to_le_bytes());
        }
        let mut base = self.vertices.len() as u32;
        for stone in &self.stones {
            for (p, slot) in stone.vertices(profiled).into_iter().zip(&mut points) {
                p.write(slot);
            }
            for (i, slot) in deposits::TOPOLOGY.into_iter().zip(&mut triangles) {
                slot.copy_from_slice(&(base + i).to_le_bytes());
            }
            base += deposits::VERTICES;
        }
        Some(len)
    }
}

/// Return vertex and index counts without expanding the procedural stones.
pub fn size(recipe: &[u8]) -> Option<(u32, u32)> {
    Recipe::read(recipe)?.build::<false>()?.dimensions()
}

/// Expand a patch into either the interleaved web or packed Metal layout.
pub fn mesh(input: &[u8], output: &mut [u8], stride: usize) -> Option<usize> {
    if !matches!(stride, 24 | 44) {
        return None;
    }
    let recipe = Recipe::read(input)?;
    recipe
        .build::<true>()?
        .write(output, stride, recipe.profiled())
}

/// Query the physical surface before any decorative vegetation or stones.
/// Neither the current eye nor a graphics device is required.
pub fn height(recipe: &[u8], local_x: f64, local_z: f64) -> Option<f64> {
    if !local_x.is_finite() || !local_z.is_finite() {
        return None;
    }
    Recipe::read(recipe)?.height(local_x, local_z)
}
