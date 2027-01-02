//! Flight clearance uses the unsimplified survey. Only fold distant roofs
//! after choosing the landing sites and the height of each flock.
use crate::city::{City, ROTOR, UNIT};
use std::collections::{HashMap, HashSet};

type Roof = [i32; 7];
type Cell = (i32, i32);
const CELL: i32 = 4000;
const SCALE: f64 = UNIT as f64;

fn cell(x: i32, z: i32, size: i32) -> Cell {
    (x.div_euclid(size), z.div_euclid(size))
}

fn extent([_, _, c, s, w, d, _]: Roof) -> (f64, f64) {
    let (c, s) = (f64::from(c).abs(), f64::from(s).abs());
    let (w, d) = (f64::from(w), f64::from(d));
    ((c * w + s * d) / SCALE, (s * w + c * d) / SCALE)
}

// Containment must hold both at the point and at rotor clearance. Keep
// floating projections until the last comparison (including touching edges).
fn contains(outer: Roof, inner: Roof) -> bool {
    if inner[6] > outer[6] {
        return false;
    }
    let [x, z, c, s, w, d, _] = outer.map(f64::from);
    let [a, b, u, v, h, k, _] = inner.map(f64::from);
    let along = (c * u + s * v).abs() / (SCALE * SCALE);
    let across = (c * v - s * u).abs() / (SCALE * SCALE);
    let pad = ROTOR as f64 * (along + across - 1.).max(0.);
    (c * (a - x) + s * (b - z)).abs() / SCALE + h * along + k * across + pad <= w
        && (c * (b - z) - s * (a - x)).abs() / SCALE + h * across + k * along + pad <= d
}

pub fn survey(bytes: Vec<u8>) -> Result<Vec<Roof>, String> {
    if bytes.is_empty() || bytes.len() % 28 != 0 {
        return Err("Incomplete roof survey".into());
    }
    let mut covers: HashMap<Cell, Vec<usize>> = HashMap::new();
    let mut roofs = Vec::new();
    for row in bytes.chunks_exact(28) {
        let roof: Roof =
            std::array::from_fn(|i| i32::from_le_bytes(row[i * 4..i * 4 + 4].try_into().unwrap()));
        let [x, z, _, _, w, d, _] = roof;
        if covers
            .get(&cell(x, z, CELL))
            .is_some_and(|ids| ids.iter().any(|&i| contains(roofs[i], roof)))
        {
            continue;
        }
        let id = roofs.len();
        roofs.push(roof);
        if i64::from(w) * i64::from(d) < 250000 {
            continue;
        }
        let (u, v) = extent(roof);
        let edge = |p: i32, r: f64| ((f64::from(p) + r) / CELL as f64).floor() as i32;
        for i in edge(x, -u)..=edge(x, u) {
            for j in edge(z, -v)..=edge(z, v) {
                covers.entry((i, j)).or_default().push(id);
            }
        }
    }
    Ok(roofs)
}

// Index the sparse queries instead of copying millions of roofs into
// every neighbouring cell. Keep the 12 m broad phase of the flight survey.
fn clearances(city: &mut City, roofs: &[Roof], levels: &[f64]) -> Result<(), String> {
    let mut queries: HashMap<Cell, Vec<[i32; 3]>> = HashMap::new();
    let mut add = |[x, z, _]: [i32; 3]| {
        queries
            .entry(cell(x, z, 12000))
            .or_default()
            .push([x, z, i32::MIN])
    };
    for &p in &city.landings {
        add(p);
    }
    for route in city.routes.iter().filter(|r| r.kind == "bird") {
        for &p in &route.points {
            add(p);
        }
    }
    for &roof in roofs {
        let [x, z, c, s, w, d, top] = roof;
        let (u, v) = extent(roof);
        let edge = |p: i32, r: f64| ((f64::from(p) + r) / 12000.).floor() as i32;
        for i in edge(x, -(u + 4100.))..=edge(x, u + 4100.) {
            for j in edge(z, -(v + 4100.))..=edge(z, v + 4100.) {
                let Some(bucket) = queries.get_mut(&(i, j)) else {
                    continue;
                };
                for [a, b, y] in bucket {
                    let dx = i64::from(*a) - i64::from(x);
                    let dz = i64::from(*b) - i64::from(z);
                    if top > *y
                        && (i64::from(c) * dx + i64::from(s) * dz).abs()
                            < i64::from(w + ROTOR) * i64::from(UNIT)
                        && (i64::from(c) * dz - i64::from(s) * dx).abs()
                            < i64::from(d + ROTOR) * i64::from(UNIT)
                    {
                        *y = top;
                    }
                }
            }
        }
    }
    let height = |[x, z, _]: [i32; 3]| {
        let hit = queries[&cell(x, z, 12000)]
            .iter()
            .find(|p| p[0] == x && p[1] == z)
            .unwrap();
        f64::from(hit[2]) / 1000.
    };
    let mut values = levels.iter().copied();
    let mut next = || {
        values
            .next()
            .filter(|v| v.is_finite())
            .ok_or("Missing flight height")
    };
    let mut landings = Vec::new();
    for (i, &p) in city.landings.iter().enumerate() {
        if height(p) <= next()? + 0.4 {
            landings.push(p);
        } else if i == 0 {
            return Err("No clear landing in Merton Front Quad".into());
        }
    }
    city.landings = landings;
    for route in city.routes.iter_mut().filter(|r| r.kind == "bird") {
        let clear = route
            .points
            .iter()
            .fold(next()?, |y, &p| y.max(height(p) + 5.));
        for p in &mut route.points {
            p[2] = crate::round((next()? + clear) * 1000.) as i32;
        }
    }
    if values.next().is_some() {
        return Err("Unexpected flight heights".into());
    }
    Ok(())
}

#[derive(Default)]
struct Corridors {
    occupied: HashSet<Cell>,
    landings: HashMap<Cell, i32>,
}

impl Corridors {
    fn new(city: &City) -> Result<Self, String> {
        let mut paths = Self::default();
        for graph in [&city.walk, &city.road] {
            for &[i, j, _] in &graph.edges {
                let node = |i: u32| {
                    graph
                        .nodes
                        .get(i as usize)
                        .ok_or("Invalid corridor endpoint")
                };
                let (a, b) = (node(i)?, node(j)?);
                let (dx, dz) = (b.x - a.x, b.z - a.z);
                let n = (dx.abs().max(dz.abs()) + CELL / 2 - 1) / (CELL / 2);
                for k in 0..n {
                    let at = |p: i32, d: i32| {
                        ((f64::from(p) + f64::from(d) * f64::from(k) / f64::from(n)) / CELL as f64)
                            .floor() as i32
                    };
                    paths.occupied.insert((at(a.x, dx), at(a.z, dz)));
                }
            }
        }
        for &[x, z, y] in &city.landings {
            for i in (x - 3000).div_euclid(CELL)..=(x + 3000).div_euclid(CELL) {
                for j in (z - 3000).div_euclid(CELL)..=(z + 3000).div_euclid(CELL) {
                    let h = paths.landings.entry((i, j)).or_insert(y + 400);
                    *h = (*h).min(y + 400);
                }
            }
        }
        Ok(paths)
    }

    fn fold(&self, rows: Vec<Roof>, side: i32, out: &mut Vec<Roof>) {
        if rows.len() <= 1 {
            out.extend(rows);
            return;
        }
        let (mut l, mut r, mut t, mut b, mut high) =
            (i32::MAX, i32::MIN, i32::MAX, i32::MIN, i32::MIN);
        for &row in &rows {
            let [x, z, _, _, _, _, y] = row;
            let (u, v) = extent(row);
            l = l.min(x - u.ceil() as i32);
            r = r.max(x + u.ceil() as i32);
            t = t.min(z - v.ceil() as i32);
            b = b.max(z + v.ceil() as i32);
            high = high.max(y);
        }
        for i in l.div_euclid(CELL)..=r.div_euclid(CELL) {
            for j in t.div_euclid(CELL)..=b.div_euclid(CELL) {
                if self.occupied.contains(&(i, j))
                    || self.landings.get(&(i, j)).is_some_and(|&h| high > h)
                {
                    if side <= CELL {
                        out.extend(rows);
                        return;
                    }
                    let mut parts: [Vec<Roof>; 4] = Default::default();
                    for row in rows {
                        let (a, b) = cell(row[0], row[1], side / 2);
                        parts[((a & 1) + 2 * (b & 1)) as usize].push(row);
                    }
                    for part in parts {
                        self.fold(part, side / 2, out);
                    }
                    return;
                }
            }
        }
        out.push([
            (l + r + 1).div_euclid(2),
            (t + b + 1).div_euclid(2),
            UNIT,
            0,
            (r - l + 1) / 2,
            (b - t + 1) / 2,
            high,
        ]);
    }
}

pub fn install(city: &mut City, roofs: Vec<Roof>, levels: &[f64]) -> Result<(), String> {
    clearances(city, &roofs, levels)?;
    let paths = Corridors::new(city)?;
    // First occurrence determines group order. Hash table order must
    // never change the city bytes or the ordering of tied roofs.
    let mut groups: Vec<Vec<Roof>> = Vec::new();
    let mut ids = HashMap::new();
    for row in roofs {
        let (u, v) = extent(row);
        let [x, z, ..] = row;
        if u > 24000. || v > 24000. || paths.occupied.contains(&cell(x, z, CELL)) {
            city.roofs.push(row);
        } else {
            let id = *ids.entry(cell(x, z, 32000)).or_insert_with(|| {
                groups.push(Vec::new());
                groups.len() - 1
            });
            groups[id].push(row);
        }
    }
    for rows in groups {
        paths.fold(rows, 32000, &mut city.roofs);
    }
    Ok(())
}
