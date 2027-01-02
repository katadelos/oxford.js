//! Read-only spatial buckets. Order within a cell is always survey order.
use crate::{City, Terrain, UNIT, distance, touches};
use std::collections::{HashMap, HashSet};
mod road;
pub(crate) use road::RoadWeather;

const SIDE: i32 = 16_000;
const SOLID: i32 = 10_000;
const BRIDGE: i32 = 8_000;
const RUNOUT: i32 = 4;
const STAIR: i32 = 100;
fn cells(x: i32, z: i32, r: i32) -> impl Iterator<Item = (i32, i32)> {
    bins::<SIDE>(x, z, r, r)
}
fn bins<const PITCH: i32>(x: i32, z: i32, u: i32, v: i32) -> impl Iterator<Item = (i32, i32)> {
    ((x - u).div_euclid(PITCH)..=(x + u).div_euclid(PITCH)).flat_map(move |a| {
        ((z - v).div_euclid(PITCH)..=(z + v).div_euclid(PITCH)).map(move |b| (a, b))
    })
}
#[derive(Debug, Default)]
struct Cell {
    walk: Vec<u32>,
    road: Vec<u32>,
    edges: Vec<u32>,
    banks: Vec<u32>,
    pavement: Vec<u32>,
}
#[derive(Debug, Default)]
pub(crate) struct Space {
    streets: HashMap<(i32, i32), Cell>,
    ground: Surfaces,
    bridges: HashMap<(i32, i32), usize>,
    approaches: HashSet<(i32, i32)>,
    coarse: Vec<usize>,
    solids: Surfaces<SOLID>,
    roofs: Surfaces,
    deferred_roofs: bool,
    #[cfg(feature = "workshop")]
    edit: Option<Box<Edit>>,
}

// A rural tile can contain just one tree. Giving each such tile five
// growable lists costs much more than the survey itself. Keep a flat set
// of ranges over surface IDs. Bucket collisions add candidates only, since
// every result still goes through the rectangle or sheet bounds test.
#[derive(Debug, Default)]
struct Surfaces<const PITCH: i32 = SIDE> {
    starts: Vec<u32>,
    ids: Vec<u32>,
}
impl<const PITCH: i32> Surfaces<PITCH> {
    fn bucket((a, b): (i32, i32), mask: usize) -> usize {
        ((a as u32).wrapping_mul(73856093) ^ (b as u32).wrapping_mul(19349663)) as usize & mask
    }
    fn new<const N: usize>(rects: &[[i32; N]]) -> Result<Self, String> {
        let mut bounds = Vec::with_capacity(rects.len());
        for r in rects {
            let radius = distance(r[4], r[5]) + 2;
            if radius > 2_000_000 {
                return Err("Oversized physical surface".into());
            }
            // Long terrace walls should not occupy a square as wide as
            // their street. Invert the same scaled axes used by touches.
            // Accepted axes have length >= UNIT-10, so their squared
            // length divided by UNIT is always greater than UNIT-20.
            let (c, s) = (i64::from(r[2]).abs(), i64::from(r[3]).abs());
            let extent = |a: i32, b: i32| {
                let projection = c * i64::from(a) + s * i64::from(b);
                (projection / i64::from(UNIT - 20) + 2) as i32
            };
            bounds.push([extent(r[4], r[5]), extent(r[5], r[4])]);
        }
        Self::index(rects.len(), |i| {
            bins::<PITCH>(rects[i][0], rects[i][1], bounds[i][0], bounds[i][1])
        })
    }
    fn index<I: Iterator<Item = (i32, i32)>>(
        count: usize,
        keys: impl Fn(usize) -> I,
    ) -> Result<Self, String> {
        let bins = count.next_power_of_two();
        let mut starts = vec![0u32; bins + 1];
        let mut total = 0u64;
        for i in 0..count {
            for key in keys(i) {
                total += 1;
                if total > 32_000_000 {
                    return Err("Physical surface index too large".into());
                }
                starts[Self::bucket(key, bins - 1)] += 1;
            }
        }
        for i in 1..=bins {
            starts[i] += starts[i - 1];
        }
        // Fill from the end so the offsets turn into starts in place.
        let mut ids = vec![0; total as usize];
        for i in (0..count).rev() {
            for key in keys(i) {
                let end = &mut starts[Self::bucket(key, bins - 1)];
                *end -= 1;
                ids[*end as usize] = i as u32;
            }
        }
        Ok(Self { starts, ids })
    }
    fn nearby(&self, x: i32, z: i32, r: i32) -> impl Iterator<Item = &u32> {
        // An axis shortened by ten parts per million enlarges a query
        // by at most r / 99999. The entry bounds cover rounding.
        let r = r + r / 99_999;
        bins::<PITCH>(x, z, r, r).flat_map(move |key| {
            let k = Self::bucket(key, self.starts.len() - 2);
            &self.ids[self.starts[k] as usize..self.starts[k + 1] as usize]
        })
    }
}

#[cfg(feature = "workshop")]
#[derive(Debug)]
struct Edit {
    hidden: std::collections::HashSet<u32>,
    added: Vec<[i32; 6]>,
    solids: Surfaces<SOLID>,
    levels: HashMap<(i32, i32), i16>,
}

#[cfg(feature = "workshop")]
impl City {
    // Resolve removals against the actual compiled rectangles. Duplicate
    // rectangles from independent owners each consume one occurrence.
    pub fn preview(
        &mut self,
        remove: &[[i32; 6]],
        fittings: &[[i32; 6]],
        added: Vec<[i32; 6]>,
        levels: Vec<[i32; 3]>,
    ) -> Result<usize, String> {
        let mut hidden = std::collections::HashSet::new();
        // The global exposure mask can cull a local projection hidden
        // by a neighbouring plot. Authored barriers must always match.
        for (n, row) in remove.iter().chain(fittings).enumerate() {
            let id = self
                .space
                .solids
                .nearby(row[0], row[1], 0)
                .copied()
                .find(|i| self.obstacles[*i as usize] == *row && !hidden.contains(i));
            if let Some(id) = id {
                hidden.insert(id);
            } else if n < remove.len() {
                return Err(format!(
                    "No compiled obstacle matches {row:?}. Check the base and builder selection."
                ));
            }
        }
        let culled = remove.len() + fittings.len() - hidden.len();
        let solids = Surfaces::new(&added)?;
        self.space.edit = Some(Box::new(Edit {
            hidden,
            added,
            solids,
            levels: levels
                .into_iter()
                .map(|[x, z, h]| ((x, z), h as i16))
                .collect(),
        }));
        Ok(culled)
    }

    pub fn end_preview(&mut self) {
        self.space.edit = None;
    }
}

impl City {
    // The worker hands over its input allocation so index construction can
    // reuse that space. Native hosts lend their mapped city.
    fn indexed(
        bytes: impl AsRef<[u8]>,
        unpack: fn(&[u8]) -> Result<Self, String>,
    ) -> Result<Self, String> {
        let mut city = unpack(bytes.as_ref())?;
        drop(bytes);
        city.space = Space::new(&city)?;
        Ok(city)
    }
    pub fn decode(bytes: impl AsRef<[u8]>) -> Result<Self, String> {
        Self::indexed(bytes, Self::unpack)
    }
    pub fn decode_web(bytes: Box<[u8]>) -> Result<Self, String> {
        let mut city = Self::indexed(bytes, Self::unpack_web)?;
        city.space.deferred_roofs = true;
        Ok(city)
    }
    pub(crate) fn require_roofs(&self) -> Result<(), String> {
        if self.space.deferred_roofs {
            return Err("Load the roof survey first".into());
        }
        Ok(())
    }
    pub(crate) fn install_roofs(&mut self, bytes: Box<[u8]>) -> Result<(), String> {
        if !self.space.deferred_roofs {
            return Err("Roof survey already installed".into());
        }
        let roofs = self.unpack_roofs(&bytes)?;
        drop(bytes);
        self.space.roofs = Surfaces::new(&roofs)?;
        self.roofs = roofs;
        self.space.deferred_roofs = false;
        Ok(())
    }
}

impl Space {
    pub fn new(c: &City) -> Result<Self, String> {
        if c.terrain.iter().any(|t| {
            t.cols < 2
                || t.cols > 100000
                || t.sample_count() < t.cols as usize * 2
                || t.sample_count() / t.cols as usize > 100000
                || t.sample_count() % t.cols as usize != 0
                || !(100..=100_000).contains(&t.step)
                || t.x.unsigned_abs() > 100_000_000
                || t.z.unsigned_abs() > 100_000_000
        }) {
            return Err("Invalid terrain sheet".into());
        }
        let mut index = Self {
            streets: HashMap::new(),
            ground: Surfaces::default(),
            bridges: HashMap::new(),
            approaches: HashSet::new(),
            coarse: Vec::new(),
            solids: Surfaces::new(&c.obstacles)?,
            roofs: Surfaces::new(&c.roofs)?,
            deferred_roofs: false,
            #[cfg(feature = "workshop")]
            edit: None,
        };
        // Index local sheets in survey order, including small patches of
        // the valley grid at lanes and banks. Keep the regional grids
        // behind them without adding an entry for every 16 m square.
        let regional = |t: &Terrain| {
            t.step > 500 && i64::from(t.cols - 1) * i64::from(t.step) > i64::from(2 * SIDE)
        };
        for (i, t) in c.terrain.iter().enumerate() {
            if let Some(datum) = t.datum {
                let key = (t.x / BRIDGE, t.z / BRIDGE);
                if t.x % BRIDGE != 0
                    || t.z % BRIDGE != 0
                    || datum.unsigned_abs() > 100_000_000
                    || !matches!(t.step, STAIR | 250 | 500)
                    || (t.cols - 1) as i32 * t.step != BRIDGE
                    || t.sample_count() != (t.cols as usize).pow(2)
                    || index.bridges.insert(key, i).is_some()
                {
                    return Err("Invalid bridge tile".into());
                }
            } else if regional(t) {
                index.coarse.push(i);
            }
        }
        index.ground = Surfaces::index(c.terrain.len(), |i| {
            let t = &c.terrain[i];
            let local = (t.datum.is_none() && !regional(t)).then_some(t);
            local.into_iter().flat_map(|t| {
                let rows = t.sample_count() / t.cols as usize;
                let east = t.x + (t.cols as i32 - 1) * t.step;
                let south = t.z + (rows as i32 - 1) * t.step;
                let u = t.x.div_euclid(SIDE)..=(east - 1).div_euclid(SIDE);
                let v = t.z.div_euclid(SIDE)..=(south - 1).div_euclid(SIDE);
                u.flat_map(move |a| v.clone().map(move |b| (a, b)))
            })
        })?;
        // The native viewer samples both axles across the join between
        // the detailed bridge and the adjoining street.
        for &(a, b) in index.bridges.keys() {
            for x in -RUNOUT..=RUNOUT {
                for z in -RUNOUT..=RUNOUT {
                    let key = (a + x, b + z);
                    if !index.bridges.contains_key(&key) {
                        index.approaches.insert(key);
                    }
                }
            }
        }
        for (i, bank) in c.banks.iter().enumerate() {
            let [left, top, right, bottom] = bank.bounds;
            for a in left.div_euclid(SIDE)..=right.div_euclid(SIDE) {
                for b in top.div_euclid(SIDE)..=bottom.div_euclid(SIDE) {
                    index
                        .streets
                        .entry((a, b))
                        .or_default()
                        .banks
                        .push(i as u32);
                }
            }
        }
        for (i, p) in c.walk.nodes.iter().enumerate() {
            index
                .streets
                .entry((p.x.div_euclid(SIDE), p.z.div_euclid(SIDE)))
                .or_default()
                .walk
                .push(i as u32)
        }
        for (i, p) in c.road.nodes.iter().enumerate() {
            index
                .streets
                .entry((p.x.div_euclid(SIDE), p.z.div_euclid(SIDE)))
                .or_default()
                .road
                .push(i as u32)
        }
        // Only the short swept road segments enter a given bucket, even for
        // long diagonal roads. The final test projects onto the original edge.
        for (i, &[a, b, _]) in c.road.edges.iter().enumerate() {
            let a = &c.road.nodes[a as usize];
            let b = &c.road.nodes[b as usize];
            let steps = distance(b.x - a.x, b.z - a.z) / (SIDE / 2) + 1;
            let r = (a.width.max(b.width) / 2).min(32000) + SIDE / 4;
            for k in 0..=steps {
                let lerp = |x: i32, y: i32| x + ((y - x) as i64 * k as i64 / steps as i64) as i32;
                for key in cells(lerp(a.x, b.x), lerp(a.z, b.z), r) {
                    let cell = index.streets.entry(key).or_default();
                    if cell.edges.last() != Some(&(i as u32)) {
                        cell.edges.push(i as u32)
                    }
                }
            }
        }
        c.pavement.index(&mut index)?;
        Ok(index)
    }
}
// Projection onto one surveyed carriageway. Junctions, including tree
// islands, can have several sections under the same point.
struct RoadSection {
    gap: i32,
    level: i32,
    width: i32,
    dx: i64,
    dz: i64,
    x: i64,
    z: i64,
}

impl City {
    pub const PLAYER_RADIUS: i32 = 230;

    /// Static part of a player's step. At the start of a probe there is
    /// no previous floor, so snap to the landing nearest the given level.
    pub fn walking_level(
        &self,
        x: i32,
        z: i32,
        feet: i32,
        previous_deck: Option<bool>,
    ) -> Result<(i32, bool), &'static str> {
        if let Some(h) = self
            .deck(x, z, feet, previous_deck.is_none())
            .map_err(|_| "deck")?
        {
            return Ok((h, true));
        }
        if !self.clear(x, z, Self::PLAYER_RADIUS) {
            return Err("obstacle");
        }
        let ground = self.foot_level(x, z).ok_or("no-ground")?;
        // A fast walker crosses a 260 mm tread in under three ticks.
        // The normal terrain filter would leave their feet metres
        // below the landing. Follow the surveyed stairs directly.
        let stairs = feet.abs_diff(ground) > 35
            && self
                .bridge_tile(x, z)
                .is_some_and(|&i| self.terrain[i].step == STAIR);
        let h = match previous_deck {
            Some(deck) if (deck || stairs) && feet.abs_diff(ground) > 350 => return Err("level"),
            Some(_) if stairs => ground,
            Some(_) => feet + (ground - feet).clamp(-35, 35),
            None => ground,
        };
        Ok((h, false))
    }

    /// A point may be on a gallery, its stair or the ground floor. Use
    /// the level under the player's feet to choose the adjacent surface.
    pub(crate) fn deck(&self, x: i32, z: i32, feet: i32, snap: bool) -> Result<Option<i32>, ()> {
        let (x, z) = ((x + 50).div_euclid(100), (z + 50).div_euclid(100));
        let i = self.decks.partition_point(|row| row[1] < z);
        let mut wall = false;
        let mut best = None;
        for &[a, b, end, low, high, y] in &self.decks[i..] {
            if b != z || a > x {
                break;
            }
            if x >= end {
                continue;
            }
            if y == i32::MIN {
                wall = true;
                continue;
            }
            let delta = y.abs_diff(feet);
            if (low <= feet && feet <= high || snap && delta <= 780)
                && best.is_none_or(|(d, _)| delta < d)
            {
                best = Some((delta, y))
            }
        }
        match best {
            Some((_, y)) => Ok(Some(y)),
            None if wall => Err(()),
            None => Ok(None),
        }
    }
    fn nearby(&self, x: i32, z: i32, r: i32) -> impl Iterator<Item = &Cell> {
        cells(x, z, r).filter_map(move |k| self.space.streets.get(&k))
    }
    pub fn clear(&self, x: i32, z: i32, r: i32) -> bool {
        #[cfg(feature = "workshop")]
        if let Some(edit) = &self.space.edit {
            return !edit
                .solids
                .nearby(x, z, r)
                .any(|&i| touches(&edit.added[i as usize], x, z, r))
                && !self.space.solids.nearby(x, z, r).any(|&i| {
                    touches(&self.obstacles[i as usize], x, z, r) && !edit.hidden.contains(&i)
                });
        }
        !self
            .space
            .solids
            .nearby(x, z, r)
            .any(|&i| touches(&self.obstacles[i as usize], x, z, r))
    }
    pub fn roof(&self, x: i32, z: i32, r: i32) -> Option<i32> {
        self.space
            .roofs
            .nearby(x, z, r)
            .filter_map(|&i| {
                let rect = &self.roofs[i as usize];
                touches(rect, x, z, r).then_some(rect[6])
            })
            .max()
    }
    pub(crate) fn road_level(&self, x: i32, z: i32, r: i32) -> Option<i32> {
        let (_, y, _) = self.carriageway(x, z, r)?;
        self.bridge_contact(x, z).unwrap_or(Some(y))
    }
    // Clearance needs a strip wide enough here and a usable deck where
    // one is registered. Only the final placement needs the elevation.
    pub(crate) fn on_road(&self, x: i32, z: i32, r: i32) -> bool {
        self.sections(x, z, r).next().is_some() && !matches!(self.bridge_contact(x, z), Some(None))
    }
    pub(crate) fn road_width(&self, x: i32, z: i32) -> Option<i32> {
        self.carriageway(x, z, 0).map(|(_, _, width)| width)
    }
    // Several strips can share a bend or a confluence. A bank's upper
    // contact wins over adjacent returns and the coarse terrain sheet.
    pub fn bank_level(&self, x: i32, z: i32) -> Option<i32> {
        let cell = self
            .space
            .streets
            .get(&(x.div_euclid(SIDE), z.div_euclid(SIDE)))?;
        cell.banks
            .iter()
            .filter_map(|&i| {
                let bank = &self.banks[i as usize];
                let [left, top, right, bottom] = bank.bounds;
                if x < left || x > right || z < top || z > bottom {
                    return None;
                }
                let a = f64::from(x) / 1000. - bank.origin[0];
                let b = f64::from(z) / 1000. - bank.origin[1];
                let [c, s] = bank.axis;
                let h = crate::landscape::height(&bank.recipe, a * c - b * s, a * s + b * c)?;
                Some((h * 1000. + 0.5).floor() as i32)
            })
            .max()
    }
    fn sections(&self, x: i32, z: i32, r: i32) -> impl Iterator<Item = RoadSection> {
        let road = &self.road;
        self.space
            .streets
            .get(&(x.div_euclid(SIDE), z.div_euclid(SIDE)))
            .into_iter()
            .flat_map(|c| &c.edges)
            .filter_map(move |&id| {
                let [i, j, _] = road.edges[id as usize];
                let a = &road.nodes[i as usize];
                let b = &road.nodes[j as usize];
                let (dx, dz) = ((b.x - a.x) as i64, (b.z - a.z) as i64);
                let d = dx * dx + dz * dz;
                if d == 0 {
                    return None;
                }
                let u = ((x - a.x) as i64 * dx + (z - a.z) as i64 * dz).clamp(0, d);
                // Ordinary road segments fit in the hardware divider.
                // Keep the full product for exceptionally long spans.
                let lerp = |a: i32, b: i32| {
                    let delta = i64::from(b) - i64::from(a);
                    let scaled = if u < (1 << 40) && delta.abs() < (1 << 23) {
                        delta * u / d
                    } else {
                        (i128::from(delta) * i128::from(u) / i128::from(d)) as i64
                    };
                    a + scaled as i32
                };
                let x = x - lerp(a.x, b.x);
                let z = z - lerp(a.z, b.z);
                let gap = distance(x, z);
                let [w, h] = road
                    .widths
                    .get(id as usize)
                    .copied()
                    .unwrap_or([a.width, b.width]);
                let width = lerp(w, h);
                (gap + r <= width / 2).then(|| RoadSection {
                    gap,
                    level: lerp(a.y, b.y),
                    width,
                    dx,
                    dz,
                    x: x as i64,
                    z: z as i64,
                })
            })
    }
    fn carriageway(&self, x: i32, z: i32, r: i32) -> Option<(i32, i32, i32)> {
        self.sections(x, z, r)
            .map(|s| (s.gap, s.level, s.gap - s.width / 2, s.width))
            .min()
            .map(|(_, y, edge, width)| (edge, self.street_level(x, z, y), width))
    }
    /// Distances to the left and right edges, from this point, before
    /// allowing for the width of a team. A road crossing underneath
    /// cannot supply the stopping space for a team on another bearing.
    pub(crate) fn road_span(&self, x: i32, z: i32, dx: i32, dz: i32) -> Option<[i32; 2]> {
        self.sections(x, z, 0)
            .filter_map(|s| {
                let length = i64::from(distance(s.dx as i32, s.dz as i32));
                let dot = (s.dx * dx as i64 + s.dz * dz as i64) / length;
                if dot.abs() < i64::from(UNIT) * 7 / 10 {
                    return None;
                }
                let offset = ((s.x * s.dz - s.z * s.dx) * dot.signum() / length) as i32;
                let half = s.width / 2;
                let score = i64::from(s.gap) + (i64::from(UNIT) - dot.abs()) / 50;
                Some((score, [half - offset, half + offset]))
            })
            .min_by_key(|p| p.0)
            .map(|p| p.1)
    }
    // A route node can be across a wall or on a different landing. Only
    // surfaces under the foot can supply a level, including in open yards
    // and passages with no scheduled pedestrian traffic.
    pub(crate) fn foot_level(&self, x: i32, z: i32) -> Option<i32> {
        if let Some(hit) = self.bridge_contact(x, z) {
            return hit;
        }
        self.carriageway(x, z, 0)
            .map(|(_, y, _)| y)
            .or_else(|| self.bank_level(x, z))
            .or_else(|| self.terrain_level(x, z, i32::MAX))
    }
    fn bridge_tile(&self, x: i32, z: i32) -> Option<&usize> {
        let key = (x.div_euclid(BRIDGE), z.div_euclid(BRIDGE));
        self.space.bridges.get(&key)
    }
    // Route nodes can be a whole block apart. On South Parks Road the
    // chord misses a dip and the fall across the carriageway by over 1 m.
    // The street survey covers the full width down to individual tyres.
    // Exclude the 24 m valley grid, which cannot resolve a road.
    fn street_level(&self, x: i32, z: i32, chord: i32) -> i32 {
        self.terrain_level(x, z, 4000).unwrap_or(chord)
    }
    fn bridge_surface(&self, x: i32, z: i32, i: &usize) -> Option<i32> {
        let h = self.sheet_level(x, z, i32::MAX, std::iter::once(*i))?;
        // Match the two survey resolutions in the last metre of land
        // outside the deck. Never interpolate across a void.
        let t = &self.terrain[*i];
        let outside = |s: i32| if s < BRIDGE / 2 { -s - 1 } else { BRIDGE - s };
        let dx = outside(x - t.x);
        let dz = outside(z - t.z);
        let mut edge = (1000, 0, 0);
        for (a, b) in [(dx, 0), (0, dz), (dx, dz)] {
            let d = a.abs().max(b.abs());
            if d < edge.0 && self.bridge_tile(x + a, z + b).is_none() {
                edge = (d, a, b);
            }
        }
        // The neighbouring bank can itself be finer than the 4 m sheet
        // below this tile. Measure the discrepancy either side of the join.
        let (distance, a, b) = edge;
        if distance < 1000
            && let Some(ground) = self.terrain_level(x + a, z + b, 4000)
            && let Some(lip) = self.sheet_level(
                x + a - a.signum(),
                z + b - b.signum(),
                i32::MAX,
                std::iter::once(*i),
            )
        {
            return Some(h + (i64::from(ground - lip) * i64::from(1000 - distance) / 1000) as i32);
        }
        Some(h)
    }
    // A covered tile can contain a void. Don't extend a road chord across
    // the water beyond the kerb or take the riverbed for a walking surface.
    fn bridge_contact(&self, x: i32, z: i32) -> Option<Option<i32>> {
        let i = self.bridge_tile(x, z)?;
        Some(self.bridge_surface(x, z, i))
    }
    pub(crate) fn bridge_level(&self, x: i32, z: i32) -> Option<i32> {
        self.bridge_contact(x, z).flatten()
    }
    /// Native axle contacts on the span and the adjoining carriageway.
    /// A bank or canal under the approach is not a wheel contact.
    pub fn crossing_level(&self, x: i32, z: i32) -> Option<i32> {
        if let Some(hit) = self.bridge_contact(x, z) {
            return hit;
        }
        let key = (x.div_euclid(BRIDGE), z.div_euclid(BRIDGE));
        self.space.approaches.get(&key)?;
        self.sections(x, z, 0).next()?;
        self.terrain_level(x, z, 4000)
    }
    pub(crate) fn vehicle_level(&self, x: i32, z: i32, y: i32) -> i32 {
        self.bridge_level(x, z)
            .unwrap_or_else(|| self.street_level(x, z, y))
    }
    fn terrain_level(&self, x: i32, z: i32, max_pitch: i32) -> Option<i32> {
        let local = self.space.ground.nearby(x, z, 0).map(|&id| id as usize);
        self.sheet_level(
            x,
            z,
            max_pitch,
            local.chain(self.space.coarse.iter().copied()),
        )
    }
    fn sheet_level(
        &self,
        x: i32,
        z: i32,
        max_pitch: i32,
        sheets: impl Iterator<Item = usize>,
    ) -> Option<i32> {
        for i in sheets {
            let t = &self.terrain[i];
            if t.step > max_pitch {
                continue;
            }
            let (u, v) = (x - t.x, z - t.z);
            if u < 0 || v < 0 {
                continue;
            }
            let (i, j) = ((u / t.step) as usize, (v / t.step) as usize);
            let cols = t.cols as usize;
            if i + 1 >= cols || j + 1 >= t.sample_count() / cols {
                continue;
            }
            let k = j * cols + i;
            let (a, b, d) = ((u % t.step) as i64, (v % t.step) as i64, t.step as i64);
            let (mut weight, mut sum) = (0, 0);
            for (index, w) in [
                (k, (d - a) * (d - b)),
                (k + 1, a * (d - b)),
                (k + cols, (d - a) * b),
                (k + cols + 1, a * b),
            ] {
                let sample = (t.sample(index), t.datum);
                #[cfg(feature = "workshop")]
                let sample = self
                    .space
                    .edit
                    .as_ref()
                    .and_then(|e| {
                        if e.levels.is_empty() {
                            return None;
                        }
                        let p = (
                            t.x + (index % cols) as i32 * t.step,
                            t.z + (index / cols) as i32 * t.step,
                        );
                        e.levels.get(&p).map(|&h| (h, None))
                    })
                    .unwrap_or(sample);
                let (h, datum) = sample;
                if h == i16::MIN {
                    continue;
                }
                weight += w;
                sum += w * i64::from(datum.map_or(50 * i32::from(h), |y| y + i32::from(h)));
            }
            // A bank may adjoin a void. Do not use the sentinel as a
            // height and create a steep ramp down into the river.
            return (weight * 2 >= d * d).then(|| (sum / weight) as i32);
        }
        None
    }
    /// Vehicle tyres may cross the kerb. Use the surveyed flag levels on
    /// that side of the road, including the actual rise at each frontage.
    pub(crate) fn tyre_level(&self, x: i32, z: i32, feet: i32) -> Option<i32> {
        if let Some(h) = self.deck(x, z, feet, false).ok()? {
            return Some(h);
        }
        if let Some(i) = self.bridge_tile(x, z) {
            // A wheel moving a few centimetres per tick could otherwise
            // climb every interpolated riser. Look across several treads,
            // keeping the ordinary single kerb and the lane beside them.
            if self.terrain[*i].step == STAIR {
                for (a, b) in [(400, 0), (0, 400)] {
                    if let (Some(h), Some(k)) = (
                        self.bridge_level(x - a, z - b),
                        self.bridge_level(x + a, z + b),
                    ) && h.abs_diff(k) > 350
                    {
                        return None;
                    }
                }
            }
            return self.bridge_surface(x, z, i);
        }
        let road = self.carriageway(x, z, -3200);
        if let Some((..=0, h, _)) = road {
            return Some(h);
        }
        if let Some(h) = self.bank_level(x, z) {
            return Some(h);
        }
        // The fine sheet includes the kerb, pavement and verge. Keep
        // following it outside the lane, even with one axle still on it.
        if let Some(h) = self.terrain_level(x, z, 500) {
            return Some(h);
        }
        let terrain = self.terrain_level(x, z, i32::MAX);
        // A compact weight dies away at the search radius. Merely crossing
        // the bisector of two survey points cannot create another kerb.
        let mut sum = 0i64;
        let mut weight = 0i64;
        for &i in self.nearby(x, z, 8500).flat_map(|cell| &cell.walk) {
            let p = &self.walk.nodes[i as usize];
            let d = i64::from(p.x - x).pow(2) + i64::from(p.z - z).pow(2);
            if d < 8500 * 8500 {
                let w = (8500 * 8500 - d) * 10000 / (1000000 + d);
                sum += p.y as i64 * w;
                weight += w;
            }
        }
        let surface = if weight > 0 {
            let y = sum / weight;
            // The surveyed path is most reliable underfoot. Lose its
            // influence gradually as the car turns across open ground.
            let w = weight.min(40000);
            Some(terrain.map_or(y as i32, |h| {
                ((y * w + h as i64 * (40000 - w)) / 40000) as i32
            }))
        } else {
            terrain
        };
        match (road, surface) {
            (Some((gap, h, _)), Some(y)) => {
                // Resolve a true step at the edge, then the crossfall.
                // Keep steeper grades continuous beyond the lip.
                let lip = if weight > 0 {
                    (y - h).clamp(-125, 125)
                } else {
                    0
                };
                Some(h + lip + ((y - h - lip) as i64 * gap as i64 / 3200) as i32)
            }
            (Some(_), None) => None,
            (None, y) => y,
        }
    }
    pub fn ground(&self, x: i32, z: i32, range: i32, road: bool) -> Option<[i32; 3]> {
        // For a nearby route search only a precise floor can stand in
        // for the destination node. Walking itself uses foot_level.
        if !road && let Some(hit) = self.bridge_contact(x, z) {
            return hit.map(|y| [x, z, y]);
        }
        if !road
            && let Some(y) = self
                .bank_level(x, z)
                .or_else(|| self.terrain_level(x, z, 500))
        {
            return Some([x, z, self.road_level(x, z, 0).unwrap_or(y)]);
        }
        self.nearest_node(x, z, range, road)
    }
    pub(crate) fn nearest_node(&self, x: i32, z: i32, range: i32, road: bool) -> Option<[i32; 3]> {
        let graph = if road { &self.road } else { &self.walk };
        self.nearby(x, z, range)
            .flat_map(|c| if road { &c.road } else { &c.walk })
            .map(|&i| &graph.nodes[i as usize])
            .map(|n| {
                (
                    (n.x - x) as i64 * (n.x - x) as i64 + (n.z - z) as i64 * (n.z - z) as i64,
                    n,
                )
            })
            .filter(|&(d, _)| d <= i64::from(range).pow(2))
            .min_by_key(|p| p.0)
            .map(|(_, n)| [n.x, n.z, n.y])
    }
}
