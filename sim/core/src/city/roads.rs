//! Surveyed road surfaces and the specifications carried by road vehicles.
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq)]
pub(crate) enum Face {
    Metal,
    Setts,
    Cobbles,
    Centre,
    Tram,
    Cart,
    Yard,
    Earth,
    Rail,
    Bridge,
    Joint,
}

#[derive(Debug, Serialize, Deserialize)]
pub(crate) struct Run {
    pub(crate) face: Face,
    pub(crate) start: [i32; 2],
    pub(crate) axis: [i32; 2],
    pub(crate) length: i32,
    pub(crate) left: [i32; 2],
    pub(crate) right: [i32; 2],
    #[serde(default)]
    pub(crate) station: i32,
    #[serde(default)]
    pub(crate) skew: [i32; 2],
    #[serde(default)]
    pub(crate) seed: u8,
}

#[derive(Debug, Default, Serialize, Deserialize)]
pub struct Pavement {
    pub(crate) runs: Vec<Run>,
    pub(crate) courses: Vec<u16>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub(crate) struct Power {
    pub(crate) mass: f64,
    pub(crate) load: f64,
    pub(crate) torque: f64,
    pub(crate) brake: f64,
    pub(crate) inertia: f64,
    pub(crate) lock: f64,
    pub(crate) cooling: f64,
    pub(crate) radius: f64,
    pub(crate) width: f64,
    pub wheelbase: f64,
    pub track: f64,
    pub(crate) cylinders: u32,
    pub(crate) top: f64,
    pub(crate) gears: Vec<f64>,
    pub(crate) reverse: f64,
    pub(crate) ford: bool,
}
impl Power {
    pub fn valid(&self) -> bool {
        (1..=8).contains(&self.cylinders)
            && (1..=6).contains(&self.gears.len())
            && self.gears.windows(2).all(|g| g[0] > g[1])
            && self
                .gears
                .iter()
                .chain([&self.reverse])
                .all(|r| (1.0..=40.).contains(r))
            && (100.0..=5000.).contains(&self.mass)
            && (0.0..=1000.).contains(&self.load)
            && (0.1..=1.).contains(&self.radius)
            && (0.05..=2.).contains(&self.inertia)
            && (2.0..=65.).contains(&self.top)
            && (0.1..=0.9).contains(&self.lock)
            && (1.0..=900.).contains(&self.torque)
            && (0.1..=10.).contains(&self.brake)
            && (0.5..=3.).contains(&self.width)
            && (0.5..=3.).contains(&self.track)
            && (1.0..=6.).contains(&self.wheelbase)
            && (0.25..=2.).contains(&self.cooling)
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize)]
pub(crate) struct Draft {
    pub mass: i32,  // vehicle including driver, kg
    pub cargo: i32, // fare or full consignment, kg
    pub horse: i32, // kg per animal
    pub count: i32,
    pub brake: i32, // mechanical assistance, N
    pub rear: i32,  // stations from the drawing datum, mm
    pub pivot: i32, // zero for rigid shafts
}

impl Draft {
    pub(crate) fn valid(self) -> bool {
        (150..=2400).contains(&self.mass)
            && (0..=3000).contains(&self.cargo)
            && (300..=1100).contains(&self.horse)
            && (1..=2).contains(&self.count)
            && (0..=2500).contains(&self.brake)
            && (-2000..=0).contains(&self.rear)
            && (0..=2500).contains(&self.pivot)
            && (self.rear == 0) == (self.pivot == 0)
    }
}
