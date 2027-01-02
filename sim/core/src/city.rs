//! Physical data is immutable. All distances are survey millimetres, all times ticks.
use crate::protocol::unit;
use bincode::Options;
use serde::{Deserialize, Serialize};

#[path = "city/banks.rs"]
pub(crate) mod banks;
#[path = "city/roads.rs"]
pub(crate) mod roads;
#[path = "city/services.rs"]
mod services;
#[path = "city/web.rs"]
mod web;
use roads::{Draft, Pavement, Power};

pub const HZ: u64 = unit::HZ as u64;
pub const DAY: u64 = 86400 * HZ;
pub const UNIT: i32 = unit::DIRECTION as i32;
pub(crate) const CASK_TICKS: u64 = unit::CASK_SECONDS as u64 * HZ;

#[derive(Clone, Debug, Serialize, Deserialize, Default)]
#[serde(default)]
pub struct Node {
    pub x: i32,
    pub z: i32,
    pub y: i32,
    pub width: i32,
    pub kind: String,
    pub demand: u32,
}
#[derive(Clone, Debug, Serialize, Deserialize, Default)]
#[serde(default)]
pub struct Graph {
    pub nodes: Vec<Node>,
    /// Undirected links in survey order. The third value is exposure.
    pub edges: Vec<[u32; 3]>,
    pub widths: Vec<[i32; 2]>,
}
#[derive(Clone, Debug, Serialize, Deserialize, Default)]
#[serde(default)]
pub struct Door {
    pub x: i32,
    pub z: i32,
    pub y: i32,
    pub node: u32,
    pub kind: String,
    pub width: i32,
    pub height: i32,
    pub dx: i32,
    pub dz: i32,
    pub through: bool,
}
#[derive(Clone, Debug, Serialize, Deserialize, Default)]
#[serde(default)]
pub struct Threshold {
    pub x: i32,
    pub z: i32,
    pub y: i32,
    pub node: i32,
    pub kind: String,
    pub width: i32,
    pub height: i32,
    pub dx: i32,
    pub dz: i32,
    pub through: bool,
}
#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct GateEvent {
    pub enter: u64,
    pub span: u64,
    pub period: u64,
    pub destination: String,
    #[serde(default)]
    pub route: u32,
}
#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct Gate {
    pub name: String,
    pub x: i32,
    pub z: i32,
    pub reach: i32,
    pub width: i32,
    pub dx: i32,
    pub dz: i32,
    pub warning: u64,
    pub events: Vec<GateEvent>,
    pub foot: bool,
    pub head: i32,
    pub deck: i32,
}
#[derive(Clone, Debug, Serialize, Deserialize, Default)]
#[serde(default)]
pub struct Station {
    pub name: String,
    pub at: i32,
    pub wait: u64,
    pub arrive: u64,
    pub depart: u64,
    pub direction: i32,
    pub side: i32,
}
#[derive(Clone, Debug, Serialize, Deserialize, Default)]
#[serde(default)]
pub struct BoatSeed {
    pub at: i32,
    pub direction: i32,
    pub speed: i32,
}
#[derive(Clone, Debug, Serialize, Deserialize, Default)]
#[serde(default)]
pub struct Lock {
    pub name: String,
    pub x: i32,
    pub z: i32,
    pub dx: i32,
    pub dz: i32,
    pub width: i32,
    pub length: i32,
    pub high: i32,
    pub low: i32,
    pub route: u32,
    pub at: i32,
    pub boat: i32,
}
#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct Vehicle {
    pub id: u32,
    pub vehicle: String,
    pub discs: Vec<[i32; 2]>,
    pub service: RoadService,
    pub(crate) draft: Option<Draft>,
    pub(crate) power: Option<Power>,
}
#[derive(Clone, Copy, Debug, Serialize, Deserialize)]
pub struct Stand {
    pub point: [i32; 2],
    pub axis: [i32; 2],
}
#[derive(Clone, Copy, Debug, Serialize, Deserialize)]
pub struct StationDuty {
    pub route: u32,
    pub clear: i32,
    pub front: i32,
    pub destination: i32,
}
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum RoadService {
    Hire(Stand),
    Work(i32), // Normal pace in mm/s. Dispatch supplies both ends of every leg.
    Yard(StationDuty),
    Motor(u32),
    Drive(DrivingSpec),
    Wharf(u32),
}
impl Vehicle {
    pub fn driving(&self) -> Option<&DrivingSpec> {
        match &self.service {
            RoadService::Drive(spec) => Some(spec),
            _ => None,
        }
    }
    pub fn stand(&self) -> Option<Stand> {
        match self.service {
            RoadService::Hire(stand) => Some(stand),
            _ => None,
        }
    }
}
#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct DrivingSpec {
    pub wheelbase: i32,
    pub track: i32,
    pub width: i32,
    pub length: i32,
    pub radius: i32,
    pub top: i32,
    /// Road speed at rated revs in each gear, in mm/s.
    pub gears: Vec<i32>,
    pub reverse: i32,
    pub centre: i32,
    pub team: bool,
    /// Forward, height, right from the traffic datum.
    pub eye: [i32; 3],
}
#[derive(Debug, Serialize, Deserialize)]
pub struct Terrain {
    pub x: i32,
    pub z: i32,
    pub step: i32,
    pub cols: u32,
    pub data: Vec<i16>,
    /// Bridge tiles carry millimetre offsets from a local datum. General
    /// terrain uses 50 mm contours measured from Oxford's common zero.
    #[serde(default)]
    pub datum: Option<i32>,
    #[serde(skip)]
    bits: u16,
    #[serde(skip)]
    base: i16,
    #[serde(skip)]
    count: u32,
}

impl Terrain {
    pub(crate) fn sample_count(&self) -> usize {
        if self.bits == 0 {
            self.data.len()
        } else {
            self.count as usize
        }
    }
    pub(crate) fn sample(&self, i: usize) -> i16 {
        if self.bits == 0 {
            return self.data[i];
        }
        // One guard word makes a cross-word read identical to a local one.
        let at = i * usize::from(self.bits);
        let pair = &self.data[at / 16..][..2];
        let word = u32::from(pair[0] as u16) | ((pair[1] as u32) << 16);
        let code = (word >> (at & 15)) & ((1 << self.bits) - 1);
        if code == 0 {
            i16::MIN
        } else {
            self.base.wrapping_add(code as i16)
        }
    }
}
#[derive(Debug, Serialize, Deserialize)]
pub struct Bank {
    /// Survey millimetres for spatial selection. Keep the exact survey
    /// origin in metres so a joint between two pages has no rounding step.
    pub bounds: [i32; 4],
    pub origin: [f64; 2],
    pub axis: [f64; 2],
    pub recipe: Vec<u8>,
}
#[derive(Clone, Debug, Serialize, Deserialize, Default)]
#[serde(default)]
pub struct Seat {
    pub kind: String,
    pub seat: [i32; 3],
    pub driver: [i32; 3],
    pub axle: i32,
    pub pair: bool,
}
#[derive(Clone, Debug, Serialize, Deserialize, Default)]
#[serde(default)]
pub struct Route {
    pub name: String,
    pub kind: String,
    pub speed: i32,
    pub points: Vec<[i32; 3]>,
    pub stops: Vec<Station>,
    pub period: u64,
    pub phase: u64,
    pub profile: Vec<[i32; 2]>,
    pub vehicle: String,
    pub start: i32,
    pub driver: u32,
    pub boats: Vec<BoatSeed>,
    pub count: u32,
    pub widths: Vec<i32>,
    pub lengths: Vec<i32>,
    #[serde(rename = "coachLength")]
    pub coach_length: i32,
    pub floor: i32,
    pub entry: i32,
    pub ends: Vec<[i32; 2]>,
}
impl Route {
    pub(crate) fn aisle(&self) -> [i32; 3] {
        [
            self.entry,
            self.floor,
            if self.vehicle == "motor" { 0 } else { 810 },
        ]
    }
}
#[derive(Debug, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct Activity {
    pub kind: String,
    pub name: String,
    pub x: i32,
    pub z: i32,
    pub y: i32,
    pub dx: i32,
    pub dz: i32,
    pub pitch: i32,
}

#[derive(Debug, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct City {
    pub walk: Graph,
    pub road: Graph,
    pub doors: Vec<Door>,
    pub ranks: Vec<[i32; 2]>,
    pub gates: Vec<Gate>,
    pub routes: Vec<Route>,
    pub locks: Vec<Lock>,
    pub thresholds: Vec<Threshold>,
    pub vehicles: Vec<Vehicle>,
    pub seats: Vec<Seat>,
    pub lamps: Vec<[i32; 3]>,
    pub obstacles: Vec<[i32; 6]>,
    pub landings: Vec<[i32; 3]>,
    pub roofs: Vec<[i32; 7]>,
    pub activities: Vec<Activity>,
    pub terrain: Vec<Terrain>,
    pub pavement: Pavement,
    pub banks: Vec<Bank>,
    /// East, south, exclusive east end (10 cm grid), entry range and floor (mm).
    pub decks: Vec<[i32; 6]>,
    #[serde(skip)]
    pub identity: u64,
    #[serde(skip)]
    pub(crate) space: super::Space,
}

pub(crate) const ROTOR: i32 = 2850;

pub(crate) fn touches(r: &[i32], x: i32, z: i32, radius: i32) -> bool {
    let (a, b) = ((x - r[0]) as i64, (z - r[1]) as i64);
    let (u, v) = (r[2] as i64, r[3] as i64);
    // Keep the projection at full precision. Truncating each component
    // to millimetres can close a gap that clears the shoulder by a fraction.
    let scale = i64::from(UNIT);
    let reach = i64::from(radius) * scale;
    let dx = (a * u + b * v).abs() - i64::from(r[4]) * scale;
    let dz = (b * u - a * v).abs() - i64::from(r[5]) * scale;
    dx <= reach
        && dz <= reach
        && (dx <= 0
            || dz <= 0
            || i128::from(dx).pow(2) + i128::from(dz).pow(2) <= i128::from(reach).pow(2))
}

pub(crate) fn distance(x: i32, z: i32) -> i32 {
    // WASM has a hardware square root. For a sum of two i32 squares
    // its error is well below one millimetre. Rounding can reach the
    // next integer at a square boundary, so check it in integer space.
    let square = i64::from(x).pow(2) as u64 + i64::from(z).pow(2) as u64;
    let root = (square as f64).sqrt() as u32;
    (root - u32::from(u64::from(root).pow(2) > square)) as i32
}
pub(crate) fn direction(x: i32, z: i32) -> (i32, i32) {
    let len = distance(x, z).max(1) as i64;
    (
        (x as i64 * UNIT as i64 / len) as i32,
        (z as i64 * UNIT as i64 / len) as i32,
    )
}
impl Gate {
    pub fn point(&self, along: i32, across: i32) -> (i32, i32) {
        let u = self.dx as i64;
        let v = self.dz as i64;
        let a = along as i64;
        let b = across as i64;
        (
            self.x + ((u * a - v * b) / UNIT as i64) as i32,
            self.z + ((v * a + u * b) / UNIT as i64) as i32,
        )
    }
    pub fn local(&self, x: i32, z: i32) -> (i32, i32) {
        let a = (x - self.x) as i64;
        let b = (z - self.z) as i64;
        let u = self.dx as i64;
        let v = self.dz as i64;
        (
            ((a * u + b * v) / UNIT as i64) as i32,
            ((b * u - a * v) / UNIT as i64) as i32,
        )
    }
}

fn codec() -> impl Options {
    bincode::DefaultOptions::new()
        .with_fixint_encoding()
        .with_little_endian()
        .with_limit(256 * 1024 * 1024)
        .reject_trailing_bytes()
}
// A pack key detects use of another bake and accidental damage in transit.
fn pack_key(bytes: &[u8]) -> u64 {
    bytes.iter().fold(0xcbf29ce484222325u64, |h, b| {
        (h ^ *b as u64).wrapping_mul(0x100000001b3)
    })
}
pub(crate) fn encode<T: Serialize>(tag: &[u8; 8], value: &T) -> Result<Vec<u8>, String> {
    let mut bytes = Vec::from(*tag);
    bytes.extend_from_slice(&[0; 8]);
    codec()
        .serialize_into(&mut bytes, value)
        .map_err(|e| e.to_string())?;
    let key = pack_key(&bytes[16..]);
    bytes[8..16].copy_from_slice(&key.to_le_bytes());
    Ok(bytes)
}
pub(crate) fn decode<'a, T: Deserialize<'a>>(
    tag: &[u8; 8],
    bytes: &'a [u8],
) -> Result<(u64, T), String> {
    if bytes.len() < 16 || &bytes[..8] != tag {
        return Err("Unrecognised Oxford format or version".into());
    }
    let key = u64::from_le_bytes(bytes[8..16].try_into().unwrap());
    if pack_key(&bytes[16..]) != key {
        return Err("Damaged Oxford data".into());
    }
    let value = codec()
        .deserialize(&bytes[16..])
        .map_err(|e| e.to_string())?;
    Ok((key, value))
}
const WORLD: &[u8; 8] = b"OXWORLD8";
fn valid(n: i32) -> bool {
    n.unsigned_abs() <= 100_000_000
}
impl City {
    // The display can assemble these fittings before the solver has opened.
    // Keep them identical to the META inspection of a running session.
    pub fn metadata(&self) -> serde_json::Value {
        use serde_json::json;
        json!({
            "vehicles":self.vehicles.iter().map(|v|&v.vehicle).collect::<Vec<_>>(),
            "garage":self.vehicles.iter().filter(|v|v.driving().is_some()).map(|v|v.id).collect::<Vec<_>>(),
            "mounts":self.vehicles.iter().map(|v|v.driving().map(|d|json!({
                "centre":d.centre,"length":d.length,"eye":d.eye,"top":d.top,"reverse":d.reverse,"gears":d.gears.len()
            }))).collect::<Vec<_>>(),
            "cabEyes":self.seats.iter().map(|s|(&s.kind, s.seat)).collect::<std::collections::BTreeMap<_,_>>(),
            "aisles":self.routes.iter().map(|r|(r.kind=="train").then(||r.aisle())).collect::<Vec<_>>(),
            "seats":self.seats.iter().map(|s|&s.kind).collect::<Vec<_>>(),
            "gates":self.gates.iter().map(|g|&g.name).collect::<Vec<_>>(),
            "locks":self.locks.iter().map(|l|&l.name).collect::<Vec<_>>(),
            "trains":self.routes.iter().enumerate().filter_map(|(i,r)|(r.kind=="train").then_some(i)).collect::<Vec<_>>(),
            "routes":self.routes.iter().map(|r|json!({"kind":r.kind,"name":r.name})).collect::<Vec<_>>()
        })
    }

    fn validate(&self) -> Result<(), String> {
        for bank in &self.banks {
            let [left, top, right, bottom] = bank.bounds;
            let [c, s] = bank.axis;
            if !bank.bounds.into_iter().all(valid)
                || !(1..=2_000_000).contains(&(right - left))
                || !(1..=2_000_000).contains(&(bottom - top))
                || !bank.origin.iter().all(|x| x.abs() <= 100_000.)
                || !((c * c + s * s - 1.).abs() < 1e-10)
                || !banks::valid_sections(&bank.recipe)
            {
                return Err("Invalid river bank survey".into());
            }
        }
        for g in [&self.walk, &self.road] {
            if g.nodes.iter().any(|p| {
                !valid(p.x) || !valid(p.z) || !valid(p.y) || p.width < 0 || !valid(p.width)
            }) || g
                .edges
                .iter()
                .any(|&[a, b, _]| a as usize >= g.nodes.len() || b as usize >= g.nodes.len())
            {
                return Err("Invalid survey graph".into());
            }
        }
        if self.doors.iter().any(|p| {
            p.node as usize >= self.walk.nodes.len() || !valid(p.x) || !valid(p.z) || !valid(p.y)
        }) {
            return Err("Invalid door access".into());
        }
        if self.gates.iter().any(|g| {
            !valid(g.x)
                || !valid(g.z)
                || !(1..=1_000_000).contains(&g.reach)
                || !(1..=1_000_000).contains(&g.width)
                || !valid(g.dx)
                || !valid(g.dz)
                || (distance(g.dx, g.dz) - UNIT).abs() > 2
                || g.warning > 3600 * HZ
                || g.events.iter().any(|e| {
                    e.period == 0
                        || e.period <= g.warning
                        || e.period > 86400 * HZ * 7
                        || e.span >= e.period
                        || e.enter > 86400 * HZ * 7
                })
        }) {
            return Err("Invalid crossing geometry or service".into());
        }
        if self.routes.iter().any(|r| {
            r.points.iter().flatten().any(|&v| !valid(v)) || r.speed < 0 || r.speed > 100_000
        }) {
            return Err("Invalid route".into());
        }
        services::validate_city(self)?;
        let scheduled = |route: u32, kind: &str| {
            self.routes
                .get(route as usize)
                .filter(|r| r.kind == kind && (0..=*r.lengths.last().unwrap()).contains(&r.start))
        };
        for (id, v) in self.vehicles.iter().enumerate() {
            if id != v.id as usize
                || v.draft.is_some_and(|d| !d.valid())
                || v.power.as_ref().is_some_and(|e| !e.valid())
                || v.draft.is_some() == v.power.is_some()
                || v.power.is_some()
                    != (matches!(v.service, RoadService::Motor(_))
                        || v.driving().is_some_and(|s| !s.team))
                || v.discs.is_empty()
                || v.discs
                    .iter()
                    .any(|&[s, r]| s.unsigned_abs() > 10000 || !(100..=3000).contains(&r))
                || id > u16::MAX as usize
                || match &v.service {
                    RoadService::Hire(s) => {
                        !s.point.into_iter().all(valid)
                            || s.axis.iter().any(|n| n.unsigned_abs() > UNIT as u32)
                            || !self.seats.iter().any(|seat| seat.kind == v.vehicle)
                    }
                    RoadService::Work(pace) => !(1..=9000).contains(pace),
                    RoadService::Motor(route) => scheduled(*route, "motor").is_none(),
                    RoadService::Wharf(route) => scheduled(*route, "wharf").is_none_or(|r| {
                        r.speed <= 0
                            || r.start != 0
                            || r.points.first() != r.points.last()
                            || r.stops.is_empty()
                            || r.stops[0].at != 0
                            || r.stops.windows(2).any(|s| s[0].at >= s[1].at)
                            || r.stops.iter().any(|s| {
                                !(1..=3600 * HZ).contains(&s.wait)
                                    || !(-1..=1).contains(&s.direction)
                                    || s.at >= *r.lengths.last().unwrap()
                            })
                    }),
                    RoadService::Yard(d) => scheduled(d.route, "yard").is_none_or(|r| {
                        d.clear <= 0
                            || d.clear >= d.front
                            || d.front >= d.destination
                            || d.destination >= *r.lengths.last().unwrap()
                    }),
                    RoadService::Drive(m) => {
                        !(500..=8000).contains(&m.wheelbase)
                            || !(500..=3500).contains(&m.track)
                            || !(500..=3500).contains(&m.width)
                            || !(1000..=12000).contains(&m.length)
                            || !(0..=4000).contains(&m.centre)
                            || !(100..=1500).contains(&m.radius)
                            || !(1000..=100_000).contains(&m.top)
                            || !(1..=m.top).contains(&m.reverse)
                            || m.gears.is_empty() != m.team
                            || m.gears.last().is_some_and(|&v| v != m.top)
                            || m.gears.iter().any(|&v| v <= 0)
                            || m.gears.windows(2).any(|g| g[0] >= g[1])
                            || m.eye.iter().any(|v| v.unsigned_abs() > 6000)
                    }
                }
            {
                return Err(format!("Invalid road vehicle {id}"));
            }
        }
        Self::validate_volumes(&self.obstacles)?;
        Self::validate_volumes(&self.roofs)
    }
    fn validate_volumes<const N: usize>(volumes: &[[i32; N]]) -> Result<(), String> {
        for rect in volumes {
            if rect.iter().any(|&v| !valid(v))
                || rect[4] < 0
                || rect[5] < 0
                || (distance(rect[2], rect[3]) - UNIT).abs() > 10
            {
                return Err("Invalid building volume".into());
            }
        }
        Ok(())
    }
    pub fn bake(&self) -> Result<Vec<u8>, String> {
        self.validate()?;
        encode(WORLD, self)
    }
    pub(crate) fn unpack(bytes: &[u8]) -> Result<Self, String> {
        let (key, mut city) = decode::<Self>(WORLD, bytes)?;
        city.identity = key;
        city.validate()?;
        Ok(city)
    }
}
