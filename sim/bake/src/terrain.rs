//! Resample the graded Oxford and Wallingford grids in survey coordinates.
//! Ordered surface decisions come from the same floor rules as walking.
use crate::{city::Terrain, doubles, frame, round};
use std::io::Read;

struct Grid {
    west: f64,
    north: f64,
    step: f64,
    cols: usize,
    rows: usize,
    data: Vec<u8>,
}

impl Grid {
    fn read(input: &mut impl Read, spec: &[f64]) -> Result<Self, String> {
        let cols = spec[3] as usize;
        let rows = spec.last().copied().unwrap() as usize;
        let data = frame(input)?;
        if cols < 2
            || rows < 2
            || spec[2] <= 0.
            || cols.checked_mul(rows) != Some(data.len() / 2)
            || data.len() % 2 != 0
        {
            return Err("Invalid physical height grid".into());
        }
        Ok(Self {
            west: spec[0],
            north: spec[1],
            step: spec[2],
            cols,
            rows,
            data,
        })
    }

    fn at(&self, i: usize, j: usize) -> f64 {
        let k = 2 * (i + j * self.cols);
        u16::from_le_bytes([self.data[k], self.data[k + 1]]) as f64
    }

    // Follow the same NE–SW triangle split and arithmetic order as heightAt.
    fn height(&self, x: f64, z: f64) -> Option<f64> {
        let (a, b) = ((x - self.west) / self.step, (z - self.north) / self.step);
        if a < 0. || b < 0. || a > (self.cols - 1) as f64 || b > (self.rows - 1) as f64 {
            return None;
        }
        let (i, j) = (
            (a as usize).min(self.cols - 2),
            (b as usize).min(self.rows - 2),
        );
        let (u, v) = (a - i as f64, b - j as f64);
        let h = |x, z| self.at(x, z) / 256. - 32.;
        Some(if u + v <= 1. {
            (1. - u - v) * h(i, j) + u * h(i + 1, j) + v * h(i, j + 1)
        } else {
            (u + v - 1.) * h(i + 1, j + 1) + (1. - v) * h(i + 1, j) + (1. - u) * h(i, j + 1)
        })
    }

    // The coarser horizon extends beyond the tiled field and uses centimetres.
    fn relief(&self, x: f64, z: f64) -> f64 {
        let u = ((x - self.west) / self.step).clamp(0., self.cols as f64 - 1.00001);
        let v = ((z - self.north) / self.step).clamp(0., self.rows as f64 - 1.00001);
        let (i, j) = (u as usize, v as usize);
        let (f, g) = (u.fract(), v.fract());
        let row = |j| self.at(i, j) * (1. - f) + self.at(i + 1, j) * f;
        (row(j) * (1. - g) + row(j + 1) * g) / 100. - 24.
    }
}

#[derive(serde::Deserialize, PartialEq)]
#[serde(rename_all = "lowercase")]
enum Kind {
    Ground,
    Bridge,
    Shore,
    Patch,
}

#[derive(serde::Deserialize)]
struct Sheet {
    tile: Terrain,
    rows: u32,
    kind: Kind,
}

pub fn sample(input: &mut impl Read) -> Result<Vec<Terrain>, String> {
    let spec = doubles(input)?;
    if spec.len() != 16 || spec.iter().any(|x| !x.is_finite()) {
        return Err("Invalid survey extents".into());
    }
    let (c, s) = (spec[0], spec[1]);
    let field = Grid::read(input, &spec[2..7])?;
    let town = Grid::read(input, &spec[7..11])?;
    let valley = Grid::read(input, &spec[11..])?;
    let sheets: Vec<Sheet> = serde_json::from_slice(&frame(input)?).map_err(|e| e.to_string())?;
    if sheets.is_empty() {
        return Err("No physical sheets".into());
    }
    let mut out = Vec::new();
    let mut batch = Vec::new().into_iter();
    for Sheet {
        mut tile,
        rows,
        kind,
    } in sheets
    {
        let Terrain {
            x, z, step, cols, ..
        } = tile;
        if cols == 0 || rows == 0 || step <= 0 || !tile.data.is_empty() || tile.datum.is_some() {
            return Err("Invalid physical sheet".into());
        }
        let pitch = f64::from(step) / 1000.;
        let west = f64::from(x) / 1000.;
        let north = f64::from(z) / 1000.;
        let mut data = Vec::with_capacity(cols as usize * rows as usize);
        let mut datum = None;
        let mut dry = false;
        let mut void = false;
        for j in 0..rows {
            let b = north + f64::from(j) * pitch;
            for i in 0..cols {
                if batch.len() == 0 {
                    batch = doubles(input)?.into_iter();
                }
                let mut h = batch.next().ok_or("Missing surface decisions")?;
                if h == f64::NEG_INFINITY {
                    void = true;
                    data.push(i16::MIN);
                    continue;
                }
                dry = true;
                let a = west + f64::from(i) * pitch;
                if h.is_nan() {
                    let u = -83. + c * (a - 336.) - s * (b - 326.);
                    let v = 58. + s * (a - 336.) + c * (b - 326.);
                    h = town
                        .height(u, v)
                        .or_else(|| field.height(u, v))
                        .unwrap_or_else(|| valley.relief(u, v));
                }
                // Only bridges have a local datum, taken at the first solid
                // point. Reserve the minimum signed word for water and voids.
                let level = round(h * if kind == Kind::Bridge { 1000. } else { 20. });
                if kind == Kind::Bridge && datum.is_none() {
                    if !(i32::MIN as f64..=i32::MAX as f64).contains(&level) {
                        return Err(format!("Invalid bridge datum at {a}, {b}: {level}"));
                    }
                    datum = Some(level as i32);
                }
                let offset = level - f64::from(datum.unwrap_or(0));
                if !(-32767.0..=32767.0).contains(&offset) {
                    return Err(format!(
                        "Invalid ground sample at ({a}, {b}) m: {h} m, tile ({west}, {north}) pitch {pitch}, datum {datum:?}, encoded {offset}"
                    ));
                }
                data.push(offset as i16);
            }
        }
        if kind != Kind::Ground && (!dry || kind == Kind::Shore && !void) {
            continue;
        }
        tile.datum = datum;
        tile.data = data;
        out.push(tile);
    }
    if batch.len() != 0 {
        return Err("Unexpected surface decisions".into());
    }
    Ok(out)
}
