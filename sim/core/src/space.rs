//! Read-only spatial buckets. Order within a cell is always survey order.
use crate::{City, UNIT, distance};
use std::collections::HashMap;

const SIDE: i32 = 16_000;
fn cells(x: i32, z: i32, r: i32) -> impl Iterator<Item = (i32, i32)> {
    ((x - r).div_euclid(SIDE)..=(x + r).div_euclid(SIDE)).flat_map(move |a| {
        ((z - r).div_euclid(SIDE)..=(z + r).div_euclid(SIDE)).map(move |b| (a, b))
    })
}
#[derive(Debug, Default)]
struct Cell {
    walk: Vec<u32>,
    road: Vec<u32>,
    edges: Vec<u32>,
    banks: Vec<u32>,
}
#[derive(Debug, Default)]
pub(crate) struct Space {
    streets: HashMap<(i32, i32), Cell>,
    ground: HashMap<(i32, i32), Vec<usize>>,
    coarse: Vec<usize>,
    solids: Surfaces,
    roofs: Surfaces,
}

// A rural tile can contain just one tree. Giving each such tile five
// growable lists costs much more than the survey itself. Keep a flat set
// of ranges over surface IDs. Bucket collisions add candidates only, since
// every result still goes through the oriented rectangle test.
#[derive(Debug, Default)]
struct Surfaces {
    starts: Vec<u32>,
    ids: Vec<u32>,
}
impl Surfaces {
    fn bucket((a, b): (i32, i32), mask: usize) -> usize {
        ((a as u32).wrapping_mul(73856093) ^ (b as u32).wrapping_mul(19349663)) as usize & mask
    }
    fn new<const N: usize>(rects: &[[i32; N]]) -> Result<Self, String> {
        let bins = rects.len().next_power_of_two();
        let mut starts = vec![0u32; bins + 1];
        let mut total = 0u64;
        let mut radii = Vec::with_capacity(rects.len());
        for r in rects {
            let radius = distance(r[4], r[5]) + 2;
            if radius > 2_000_000 {
                return Err("Oversized physical surface".into());
            }
            radii.push(radius);
            for key in cells(r[0], r[1], radius) {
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
        for (i, (r, radius)) in rects.iter().zip(radii).enumerate().rev() {
            for key in cells(r[0], r[1], radius) {
                let end = &mut starts[Self::bucket(key, bins - 1)];
                *end -= 1;
                ids[*end as usize] = i as u32;
            }
        }
        Ok(Self { starts, ids })
    }
    fn nearby(&self, x: i32, z: i32, r: i32) -> impl Iterator<Item = &u32> {
        cells(x, z, r).flat_map(move |key| {
            let k = Self::bucket(key, self.starts.len() - 2);
            &self.ids[self.starts[k] as usize..self.starts[k + 1] as usize]
        })
    }
}

fn touches(r: &[i32], x: i32, z: i32, radius: i32) -> bool {
    let (a, b) = ((x - r[0]) as i64, (z - r[1]) as i64);
    let (u, v) = (r[2] as i64, r[3] as i64);
    let dx = ((a * u + b * v).abs() / UNIT as i64 - r[4] as i64).max(0);
    let dz = ((b * u - a * v).abs() / UNIT as i64 - r[5] as i64).max(0);
    dx * dx + dz * dz <= i64::from(radius).pow(2)
}
impl Space {
    pub fn new(c: &City) -> Result<Self, String> {
        if c.terrain.iter().any(|t| {
            t.cols < 2
                || t.cols > 100000
                || t.data.len() < t.cols as usize * 2
                || t.data.len() / t.cols as usize > 100000
                || t.data.len() % t.cols as usize != 0
                || !(100..=100_000).contains(&t.step)
                || t.x.unsigned_abs() > 100_000_000
                || t.z.unsigned_abs() > 100_000_000
        }) {
            return Err("Invalid terrain sheet".into());
        }
        let mut index = Self {
            streets: HashMap::new(),
            ground: HashMap::new(),
            coarse: Vec::new(),
            solids: Surfaces::new(&c.obstacles)?,
            roofs: Surfaces::new(&c.roofs)?,
        };
        // Fine sheets are local to a room or street. Preserve survey
        // precedence where sheets overlap, without scanning every room
        // for every wheel and footstep. Large valley sheets are sparse.
        for (i, t) in c.terrain.iter().enumerate() {
            if t.step > 500 {
                index.coarse.push(i);
                continue;
            }
            let rows = t.data.len() / t.cols as usize;
            let east = t.x + (t.cols as i32 - 1) * t.step;
            let south = t.z + (rows as i32 - 1) * t.step;
            for a in t.x.div_euclid(SIDE)..=(east - 1).div_euclid(SIDE) {
                for b in t.z.div_euclid(SIDE)..=(south - 1).div_euclid(SIDE) {
                    index.ground.entry((a, b)).or_default().push(i);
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
        let ground = self
            .road_level(x, z, 0)
            .or_else(|| self.ground(x, z, 12_000, false).map(|p| p[2]))
            .ok_or("no-ground")?;
        let h = match previous_deck {
            Some(true) if feet.abs_diff(ground) > 350 => return Err("level"),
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
        self.carriageway(x, z, r).map(|(_, y, _)| y)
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
                let lerp = |a: i32, b: i32| a + ((b - a) as i128 * u as i128 / d as i128) as i32;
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
            .map(|(_, y, edge, width)| (edge, y, width))
    }
    /// Distances to the left and right edges, from this point, before
    /// allowing for the width of a team. A road crossing underneath
    /// cannot supply the stopping space for a team on another bearing.
    pub(crate) fn road_span(&self, x: i32, z: i32, dx: i32, dz: i32) -> Option<[i32; 2]> {
        self.sections(x, z, 0)
            .filter_map(|s| {
                let length = (s.dx * s.dx + s.dz * s.dz).isqrt();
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
    fn terrain_level(&self, x: i32, z: i32, max_pitch: i32) -> Option<i32> {
        let key = (x.div_euclid(SIDE), z.div_euclid(SIDE));
        let local = self.space.ground.get(&key).into_iter().flatten();
        for &i in local.chain(&self.space.coarse) {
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
            if i + 1 >= cols || j + 1 >= t.data.len() / cols {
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
                let sample = t.data[index];
                if sample == i16::MIN {
                    continue;
                }
                weight += w;
                sum += w * sample as i64;
            }
            // A bank may adjoin a void. Do not use the sentinel as a
            // height and create a steep ramp down into the river.
            return (weight * 2 >= d * d).then(|| (50 * sum / weight) as i32);
        }
        None
    }
    /// Vehicle tyres may cross the kerb. Use the surveyed flag levels on
    /// that side of the road, including the actual rise at each frontage.
    pub(crate) fn tyre_level(&self, x: i32, z: i32, feet: i32) -> Option<i32> {
        if let Some(h) = self.deck(x, z, feet, false).ok()? {
            return Some(h);
        }
        let road = self.carriageway(x, z, -3200);
        if let Some((..=0, h, _)) = road {
            return Some(h);
        }
        if let Some(h) = self.bank_level(x, z) {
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
        // Only use terrain sampled at footstep spacing for a pedestrian.
        // A coarse valley sheet would blend across walls and landings.
        if !road
            && let Some(y) = self
                .bank_level(x, z)
                .or_else(|| self.terrain_level(x, z, 500))
        {
            return Some([x, z, self.road_level(x, z, 0).unwrap_or(y)]);
        }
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
