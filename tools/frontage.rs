//! Transfer the finish of the original bevels to a distant frontage.
//! Work in authored face order, including within each 10 cm cell.
use crate::{node::Column, triples, xyz};
use std::collections::HashMap;

type Point = [f64; 3];
fn sub(a: Point, b: Point) -> Point {
    std::array::from_fn(|i| a[i] - b[i])
}
fn dot(a: Point, b: Point) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

#[derive(Default)]
struct Sample {
    axis: Point,
    tint: Point,
    centre: Point,
    normal: Point,
    colour: Point,
    area: f64,
}

impl Sample {
    fn accepts(&self, axis: Point, tint: Point) -> bool {
        let d = sub(self.tint, tint);
        dot(self.axis, axis) > 0.92 && dot(d, d) < 0.012
    }

    fn add(&mut self, point: Point, axis: Point, tint: Point, area: f64) {
        self.area += area;
        for i in 0..3 {
            self.centre[i] += point[i] * area;
            self.normal[i] += axis[i] * area;
            self.colour[i] += tint[i] * area;
        }
    }

    fn finish(&mut self) {
        let length = dot(self.normal, self.normal).sqrt();
        let scale = if length > 0. { 1. / length } else { 1. };
        let weight = 1. / self.area;
        for i in 0..3 {
            self.centre[i] *= weight;
            self.normal[i] *= scale;
            self.colour[i] *= weight;
        }
    }

    fn coverage(&self, t: &Self) -> f64 {
        let d = sub(t.centre, self.centre);
        let square = dot(d, d);
        if !(1e-8..=0.01).contains(&square) {
            return 0.;
        }
        let facing = dot(d, self.normal).max(0.) * (-dot(d, t.normal)).max(0.) / square;
        // Cross products give twice the area, shared by three corners.
        facing * t.area / (t.area + 6. * std::f64::consts::PI * square)
    }
}

pub fn bake(args: &[Column; 6]) -> Result<Option<Vec<u32>>, &'static str> {
    let p = triples(args[0].floats()?)?;
    let n = triples(args[1].floats()?)?;
    let c = triples(args[2].floats()?)?;
    let uv = args[3].floats()?;
    let faces = triples(args[4].words()?)?;
    let remap = args[5].words()?;
    if p.len() != n.len()
        || p.len() != c.len()
        || (!uv.is_empty() && uv.len() != 2 * p.len())
        || remap.len() > p.len()
    {
        return Err("Invalid frontage columns");
    }
    let mut cells = HashMap::<[i32; 3], Vec<usize>>::new();
    let mut samples = Vec::<Sample>::new();
    let mut owners = vec![usize::MAX; p.len()];
    for face in faces {
        let [a, b, d] = face.map(|i| xyz(p[i as usize]));
        let [x, y, z] = sub(b, a);
        let [u, v, w] = sub(d, a);
        let cross = [y * w - z * v, z * u - x * w, x * v - y * u];
        let area = dot(cross, cross).sqrt();
        if area == 0. {
            continue;
        }
        for &index in face {
            let i = index as usize;
            let point = xyz(p[i]);
            let axis = xyz(n[i]);
            let tint = xyz(c[i]);
            if owners[i] == usize::MAX {
                let key = point.map(|x| (x * 10.).floor() as i32);
                let bucket = cells.entry(key).or_default();
                owners[i] = bucket
                    .iter()
                    .copied()
                    .find(|&k| samples[k].accepts(axis, tint))
                    .unwrap_or_else(|| {
                        let k = samples.len();
                        samples.push(Sample {
                            axis,
                            tint,
                            ..Sample::default()
                        });
                        bucket.push(k);
                        k
                    });
            }
            samples[owners[i]].add(point, axis, tint, area);
        }
    }
    for s in &mut samples {
        s.finish()
    }
    for bucket in cells.values() {
        for &i in bucket {
            let mut covered = 0.;
            for &j in bucket {
                if i != j {
                    covered += samples[i].coverage(&samples[j])
                }
            }
            let weight = 1. - 0.08 * covered.min(1.);
            for v in &mut samples[i].colour {
                *v *= weight
            }
        }
    }

    // Meshoptimizer leaves unused vertices at UINT_MAX. Emit compact,
    // consecutive attribute columns in the requested vertex order.
    let count = remap.iter().filter(|&&id| id != u32::MAX).count();
    let mut out = vec![0; count * if uv.is_empty() { 9 } else { 11 }];
    for (i, &id) in remap.iter().enumerate() {
        if id == u32::MAX {
            continue;
        }
        let k = id as usize;
        if k >= count {
            return Err("Invalid frontage remap");
        }
        let bits = |x: f64| (x as f32).to_bits();
        let (normal, colour) = match samples.get(owners[i]) {
            Some(s) => (s.normal.map(bits), s.colour.map(bits)),
            None => (n[i], c[i]),
        };
        for (j, attr) in [p[i], normal, colour].iter().enumerate() {
            let at = 3 * (j * count + k);
            out[at..at + 3].copy_from_slice(attr);
        }
        if !uv.is_empty() {
            let at = 9 * count + k * 2;
            out[at..at + 2].copy_from_slice(&uv[2 * i..2 * i + 2]);
        }
    }
    Ok(Some(out))
}
