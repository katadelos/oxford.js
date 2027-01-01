//! Contact under a wheel or hoof in survey millimetres. The survey owns
//! levels and clearances. Small displacements here excite the suspension.
use super::{City, SIDE, Space, UNIT, cells};
use crate::HZ;
use crate::city::roads::{Face, Pavement, Run};
use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Debug, Default, Serialize, Deserialize)]
pub(crate) struct RoadWeather {
    water: u32,
    cover: u32,
}

impl RoadWeather {
    // A film forms sooner than snow beds down. Saturation times and the
    // slower drying after a shower are estimates, in simulation ticks.
    const FILM: u32 = (192 * HZ) as u32;
    const SNOW: u32 = (480 * HZ) as u32;
    pub fn new(sky: &str) -> Self {
        Self {
            water: if sky == "Rain" { Self::FILM } else { 0 },
            cover: if sky == "Snow" { Self::SNOW } else { 0 },
        }
    }
    pub fn step(&mut self, sky: &str) {
        let rain = sky == "Rain";
        self.water = if rain || sky == "Clear" && self.cover > 0 {
            self.water
                .saturating_add(if rain { 8 } else { 1 })
                .min(Self::FILM)
        } else {
            self.water.saturating_sub(1)
        };
        self.cover = if sky == "Snow" {
            self.cover.saturating_add(6).min(Self::SNOW)
        } else {
            self.cover.saturating_sub(if rain { 4 } else { 1 })
        };
    }
    pub fn wet(self) -> f64 {
        self.water as f64 / Self::FILM as f64
    }
    pub fn snow(self) -> f64 {
        self.cover as f64 / Self::SNOW as f64
    }
}

impl Pavement {
    pub(super) fn index(&self, index: &mut Space) -> Result<(), String> {
        if self.courses.last() != Some(&4000)
            || self.courses[0] == 0
            || self.courses.windows(2).any(|w| w[0] >= w[1])
        {
            return Err("Invalid granite courses".into());
        }
        for (id, run) in self.runs.iter().enumerate() {
            let sides = run.left.into_iter().chain(run.right);
            let axis = run.axis.map(i64::from);
            if run.start.iter().any(|v| v.unsigned_abs() > 100_000_000)
                || (axis[0].pow(2).saturating_add(axis[1].pow(2)).isqrt() - i64::from(UNIT)).abs()
                    > 2
                || !(1..=50_000_000).contains(&run.length)
                || sides.clone().any(|r| !(1..=100_000).contains(&r))
            {
                return Err(format!("Invalid pavement run {id}"));
            }
            let width = sides.max().unwrap();
            let steps = run.length / (SIDE / 2) + 1;
            let reach = width + run.length / (2 * steps) + 2;
            for step in 0..=steps {
                let at = i64::from(run.length) * i64::from(step) / i64::from(steps);
                let [x, z] = [0, 1].map(|i| run.start[i] + (axis[i] * at / i64::from(UNIT)) as i32);
                for key in cells(x, z, reach) {
                    let runs = &mut index.streets.entry(key).or_default().pavement;
                    if runs.last() != Some(&(id as u32)) {
                        runs.push(id as u32);
                    }
                }
            }
        }
        Ok(())
    }
    fn granite(&self, station: f64) -> f64 {
        let d = station.rem_euclid(4000.);
        let i = self.courses.partition_point(|&end| f64::from(end) < d);
        let start = if i == 0 {
            0.
        } else {
            f64::from(self.courses[i - 1])
        };
        let end = f64::from(self.courses[i]);
        let t = (d - start) / (end - start);
        16. * t * (1. - t)
    }
}

#[derive(Clone, Copy, Debug, Default)]
pub(crate) struct RoadContact {
    pub surface: u8,
    /// Limiting friction and rolling resistance as fractions of normal load.
    pub grip: f64,
    pub drag: f64,
    /// Millimetres, including the compression of the contact patch.
    pub texture: f64,
    /// Downhill cross-slope of the rut, positive towards the driver's right.
    pub rut: f64,
}

fn ease(t: f64) -> f64 {
    let u = t.clamp(0., 1.);
    u * u * (3. - 2. * u)
}

impl Run {
    // See wheelProfile in landscape/wheelways.js. The steering force changes
    // sign at the trough and vanishes over the repaired section of road.
    fn wheelway(&self, along: f64, cross: f64, edge: f64) -> (f64, f64) {
        use Face::*;
        let axle = match self.face {
            Earth => 0.,
            Yard => 900.,
            Cart => f64::from(self.right[0]) * 0.52,
            Tram => 2150.,
            _ => 740.,
        };
        let inner = cross.abs() - axle;
        let outer = axle > 0. && inner > 750.;
        let offset = if outer { inner - 1500. } else { inner };
        let (half, depth, shoulder) = match self.face {
            Earth => (460., 22., 5.),
            Setts | Cobbles | Centre => (390., 4., 0.),
            Yard => (350., 9., 3.),
            _ => (350., 15., 3.),
        };
        if offset.abs() >= half + 130. {
            return (0., 0.);
        }
        let repair = if !outer && matches!(self.face, Metal | Tram) {
            let seed = 1000. * f64::from(self.seed);
            let d = f64::from(self.station) + along + seed + if cross < 0. { 19000. } else { 0. };
            let pos = d.rem_euclid(64000. + 0.68 * seed) - 7000.;
            ease((1150. - pos.abs()) / 520.) * ease((470. - offset.abs()) / 210.)
        } else {
            0.
        };
        let lip = (1. - (offset.abs() - half).abs() / 130.).max(0.);
        let groove = (1. - (offset / half).powi(2)).max(0.);
        let weight = ease((edge - 240.) / 530.) * (1. - repair);
        let cut = (lip * shoulder - depth * groove) * weight + 8. * repair;
        let slope = -cross.signum() * offset * 2. * depth / (half * half)
            * weight
            * ease((half - offset.abs()) / 110.);
        (cut, slope)
    }
}

// A short and a long spatial wavelength. Both axles revisit the same
// displaced grit irrespective of vehicle, speed, clock and direction.
fn grain(x: i32, z: i32) -> f64 {
    fn ripple(x: i64, pitch: i64) -> f64 {
        let t = x.rem_euclid(pitch) as f64 / pitch as f64;
        1. - 4. * (t - 0.5).abs()
    }
    let (x, z) = (i64::from(x), i64::from(z));
    ripple(2 * x + z, 437) + 0.65 * ripple(3 * z - x, 907) + 0.4 * ripple(x - 2 * z, 151)
}

impl City {
    pub(crate) fn road_contact(
        &self,
        x: i32,
        z: i32,
        dx: i32,
        dz: i32,
        weather: RoadWeather,
    ) -> RoadContact {
        use Face::*;
        let cell = self
            .space
            .streets
            .get(&(x.div_euclid(SIDE), z.div_euclid(SIDE)));
        let mut lane = None;
        let mut rank = (0, 0.);
        for &id in cell.into_iter().flat_map(|c| &c.pavement) {
            let r = &self.pavement.runs[id as usize];
            let [a, b] = r.axis.map(|v| f64::from(v) / f64::from(UNIT));
            let u = f64::from(x - r.start[0]);
            let v = f64::from(z - r.start[1]);
            let along = u * a + v * b;
            let cross = v * a - u * b;
            let length = f64::from(r.length);
            let d = along.clamp(0., length);
            let [start, end] = if cross < 0. { r.left } else { r.right };
            let width = f64::from(start) + f64::from(end - start) * d / length;
            let beyond = (d - along).abs();
            let edge = width - cross.abs();
            if edge < 0. || beyond > width || cross * cross + beyond * beyond > width * width {
                continue;
            }
            // Overlays have square ends. A round cap is only a candidate
            // where no through road supplies the surface at a junction.
            let priority = match r.face {
                Rail | Joint | Bridge if beyond > 1. => continue,
                Rail => 7,
                Joint => 6,
                Bridge => 5,
                _ if beyond > 1. => 1,
                Tram => 4,
                Centre => 3,
                _ => 2,
            };
            let score = (priority, edge - beyond);
            if score > rank {
                rank = score;
                lane = Some((r, d, cross, edge, a, b));
            }
        }
        let mut contact = RoadContact::default();
        let mut face = Earth;
        let mut roughness = grain(x, z);
        if let Some((r, d, cross, edge, a, b)) = lane {
            face = r.face;
            let width = edge + cross.abs();
            if face == Tram {
                face = if cross.abs() < 1210. { Setts } else { Metal }
            }
            if face == Centre {
                face = if cross.abs() < (width * 0.35).min(1780.) {
                    Setts
                } else {
                    Cobbles
                }
            }
            let alignment = (a * f64::from(dx) + b * f64::from(dz)) / f64::from(UNIT);
            match face {
                Rail => {
                    // The narrow running table unloads the tyre on each side.
                    contact.texture = 16. * ease(edge / 50.);
                    contact.rut = -0.08 * (cross / 65.) * ease(edge / 35.) * alignment;
                }
                Joint => {
                    contact.texture = -9. * ease(1. - (2. * d / f64::from(r.length) - 1.).abs())
                }
                Bridge => (),
                _ => {
                    let (cut, slope) = r.wheelway(d, cross, edge);
                    contact.texture = cut;
                    contact.rut = slope * alignment;
                    if face == Setts {
                        let [start, end] = r.skew.map(|n| f64::from(n) * 0.001);
                        let len = f64::from(r.length);
                        let course = (d - cross * start) * len
                            / (len - (start - end) * cross).max(0.55 * len);
                        contact.texture += self.pavement.granite(f64::from(r.station) + course);
                    }
                }
            }
        }
        // Estimated dry and saturated grip, rolling losses and grain (mm).
        let (surface, dry, wet, drag, soaked, amplitude) = match face {
            Metal => (0, 0.71, 0.48, 0.019, 0.027, 1.),
            Setts => (1, 0.72, 0.41, 0.016, 0.018, 0.65),
            Cobbles => (1, 0.65, 0.36, 0.024, 0.027, 2.8),
            Cart | Yard => (2, 0.58, 0.42, 0.035, 0.056, 2.3),
            Earth => (3, 0.51, 0.24, 0.052, 0.106, 3.6),
            Rail => (4, 0.48, 0.2, 0.014, 0.017, 0.),
            Bridge => (5, 0.70, 0.46, 0.019, 0.024, 0.78),
            Joint => (6, 0.64, 0.39, 0.02, 0.025, 0.4),
            Centre | Tram => unreachable!(),
        };
        let snow = weather.snow();
        let blend = |a: f64, b: f64| a + (b - a) * weather.wet();
        contact.surface = surface;
        contact.grip = blend(dry, wet) * (1. - snow) + 0.21 * snow;
        contact.drag = blend(drag, soaked) + 0.026 * snow;
        roughness *= amplitude * (1. - 0.45 * snow);
        contact.texture += roughness;
        contact
    }
}
