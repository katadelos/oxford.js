// Near-field transfer on architectural boxes. City-scale indirect light
// remains in the terrain-relative probe field. These samples resolve the
// ledges, mouldings and reveals that disappear in a metre-wide raster.
use std::collections::{BTreeMap, HashMap};
use std::hash::{DefaultHasher, Hash, Hasher};
use std::io::{self, Read, Write};
use std::{fs, thread};

const PAGE: f32 = 16.;
const REACH: f32 = 4.;
type Point = [f32; 3];
type Bounds = [Point; 2];
const EMPTY: Bounds = [[f32::INFINITY; 3], [f32::NEG_INFINITY; 3]];

fn offset(p: Point, d: Point, step: f32) -> Point {
    [p[0] + step * d[0], p[1] + step * d[1], p[2] + step * d[2]]
}

fn include(b: &mut Bounds, a: Bounds) {
    for i in 0..3 {
        b[0][i] = b[0][i].min(a[0][i]);
        b[1][i] = b[1][i].max(a[1][i]);
    }
}

#[derive(Copy, Clone)]
struct Solid {
    p: Point,
    u: f32,
    v: f32,
    half: Point,
}

// Keep one copy of the survey. The same 32-byte records feed the page
// hashes and the ray tracer, including on a fully cached build.
#[derive(Clone, Copy)]
struct Solids<'a>(&'a [u8]);

impl Solids<'_> {
    fn record(&self, id: u32) -> &[u8] {
        let start = id as usize * 32;
        &self.0[start..start + 32]
    }

    #[inline]
    fn get(&self, id: u32) -> Solid {
        let record = self.record(id);
        let [x, y, z, u, v, w, h, d] = std::array::from_fn(|k| {
            f32::from_le_bytes(record[4 * k..4 * k + 4].try_into().unwrap())
        });
        Solid {
            p: [x, y, z],
            u,
            v,
            half: [w, h, d],
        }
    }
}

impl Solid {
    fn bounds(self) -> Bounds {
        let [w, h, d] = self.half;
        let extent = [
            self.u.abs() * w + self.v.abs() * d,
            h,
            self.v.abs() * w + self.u.abs() * d,
        ];
        [offset(self.p, extent, -1.), offset(self.p, extent, 1.)]
    }
    fn local(self, d: Point) -> Point {
        [
            self.u * d[0] + self.v * d[2],
            d[1],
            self.u * d[2] - self.v * d[0],
        ]
    }
    fn basis(self) -> [(Point, f32); 3] {
        let [w, h, d] = self.half;
        let x = ([self.u, 0., self.v], w);
        let y = ([0., 1., 0.], h);
        let z = ([-self.v, 0., self.u], d);
        if h < w.min(d) {
            [x, z, y]
        } else if w < d {
            [z, y, x]
        } else {
            [x, y, z]
        }
    }
}

#[inline]
fn reciprocal(d: Point) -> Point {
    d.map(|x| if x.abs() < 1e-8 { 1e8 } else { 1. / x })
}

// Clip the ray to three slabs. Limit traversal by the closest surface so
// far, including the common case of a trim piece embedded in its backing.
#[inline]
fn hit(b: Bounds, p: Point, inv: Point, max: f32) -> f32 {
    let mut near = 0f32;
    let mut far = max;
    for k in 0..3 {
        let a = (b[0][k] - p[k]) * inv[k];
        let c = (b[1][k] - p[k]) * inv[k];
        near = near.max(a.min(c));
        far = far.min(a.max(c));
    }
    if far >= near {
        near
    } else {
        max
    }
}

// Flat pre-order tree. Misses skip a whole subtree without a ray stack.
struct Node {
    bounds: Bounds,
    skip: usize,
    leaf: std::ops::Range<usize>,
}

fn build(tree: &mut Vec<Node>, items: &mut [u32], solids: Solids, start: usize) {
    let mut bounds = EMPTY;
    for &id in items.iter() {
        include(&mut bounds, solids.get(id).bounds());
    }
    let index = tree.len();
    tree.push(Node {
        bounds,
        skip: 0,
        leaf: 0..0,
    });
    if items.len() <= 5 {
        tree[index].leaf = start..start + items.len();
    } else {
        let delta = offset(bounds[1], bounds[0], -1.);
        let k = if delta[1] > delta[0].max(delta[2]) {
            1
        } else {
            usize::from(delta[2] > delta[0])
        };
        let mid = items.len() / 2;
        items.select_nth_unstable_by(mid, |&a, &b| {
            solids.get(a).p[k].total_cmp(&solids.get(b).p[k])
        });
        let (left, right) = items.split_at_mut(mid);
        build(tree, left, solids, start);
        build(tree, right, solids, start + mid);
    }
    tree[index].skip = tree.len();
}

struct Scene<'a> {
    tree: &'a [Node],
    items: &'a [u32],
    solids: Solids<'a>,
}

impl Scene<'_> {
    fn ray(&self, id: u32, p: Point, d: Point, mut best: f32) -> f32 {
        let inv = reciprocal(d);
        let mut i = 0;
        while i < self.tree.len() {
            let node = &self.tree[i];
            if hit(node.bounds, p, inv, best) >= best {
                i = node.skip;
                continue;
            }
            for &other in &self.items[node.leaf.clone()] {
                if other == id {
                    continue;
                }
                let s = self.solids.get(other);
                let local = s.local(offset(p, s.p, -1.));
                best = hit(
                    [s.half.map(|v| -v), s.half],
                    local,
                    reciprocal(s.local(d)),
                    best,
                );
                if best == 0. {
                    return 0.;
                }
            }
            i += 1;
        }
        best
    }

    // Sample the drip line just outside the wall. A narrow projection
    // delivers runoff to the face. A deep roof shields it instead. Near
    // the bottom of an opening, a rain-exposed sill also throws splash
    // onto the reveal. Keep these rays inside the existing page halo.
    fn drainage(&self, id: u32, p: Point, n: Point, rain: f32) -> bool {
        let out = offset(p, n, 0.135);
        if rain < 2.4 && rain > 0. {
            let outside = self.ray(id, out, [0., 1., 0.], REACH);
            // Allow for a second course higher up the facade.
            return outside > rain + 0.35;
        }
        if rain >= 2.4 {
            let sill = self.ray(id, out, [0., -1., 0.], 0.36);
            return sill > 0. && sill < 0.36 && self.ray(id, out, [0., 1., 0.], 2.4) >= 2.4;
        }
        false
    }

    fn bake(&self, id: u32) -> u8 {
        let s = self.solids.get(id);
        let [(u, w), (v, h), (mut n, r)] = s.basis();
        // Either long face may face the street. Prefer the one without
        // close backing. Horizontal plates sample the exposed upper face.
        let mut p = offset(s.p, n, r + 0.006);
        if n[1] == 0. {
            let a = self.ray(id, p, n, 1.5);
            if a < 1.5 {
                let reverse = n.map(|x| -x);
                let q = offset(s.p, reverse, r + 0.006);
                if self.ray(id, q, reverse, 1.5) > a {
                    n = reverse;
                    p = q;
                }
            }
        }
        // Pairs mirrored across the facade normal. Sample a cosine-weighted
        // upper hemisphere on vertical walls and a full disk on flat tops.
        // Integrate the tangential moment only. The normal component
        // would bias the result on east and west facing walls, even
        // under a symmetric lintel. Choose a canonical tangent whose
        // dominant component is positive on both faces of a wall.
        let mut blocked = 0.;
        let mut moment = 0.;
        let mut shelter = 0.;
        for (a, b, c) in [
            (0.31, 0.18, 0.933),
            (0.81, 0.26, 0.526),
            (0.49, 0.63, 0.602),
            (0.15, 0.9, 0.409),
        ] {
            for sign in [-1., 1.] {
                let up = if n[1] != 0. && (a > 0.7 || b > 0.8) {
                    -b
                } else {
                    b
                };
                let d = offset(offset(n.map(|x| x * c), u, sign * a), v, up);
                let distance = self.ray(id, p, d, REACH);
                let weight = (1. - distance / REACH).min(1.);
                blocked += weight;
                moment -= weight * sign * a;
                if d[1] > 0.8 {
                    shelter += weight;
                }
            }
        }
        // A vertical ray distinguishes an eave from a nearby facing wall.
        let rain = self.ray(id, p, [0., 1., 0.], REACH);
        shelter += 1. - rain / REACH;
        let mut runoff = false;
        if n[1] == 0. {
            runoff = self.drainage(id, p, n, rain);
            // A long backing wall can span many independent openings.
            // Weight the centre twice and include both outer quarters.
            // A lone isolated sill should not stain the entire terrace.
            if w > 1.2 {
                let mut wet = u8::from(runoff);
                let mut side_cover = 0.;
                for side in [-0.625, 0.625] {
                    let q = offset(p, u, side * w);
                    let height = self.ray(id, q, [0., 1., 0.], REACH);
                    side_cover += 1. - height / REACH;
                    wet += u8::from(self.drainage(id, q, n, height));
                }
                shelter += 0.25 * (side_cover - 2. * (1. - rain / REACH));
                runoff = wet >= 2;
            }
        }
        // Test actual edge continuations rather than highlighting joints
        // between adjacent coplanar blocks as if they were free corners.
        let mut open = 0;
        'edges: for (axis, len) in [(u, w), (v, h)] {
            for sign in [-1., 1.] {
                let q = offset(p, axis, sign * (len + 0.003));
                open += i32::from(self.ray(id, q, n.map(|x| -x), 0.012) >= 0.012);
                if open >= 2 {
                    break 'edges;
                }
            }
        }
        let ao = (blocked * (7. / 8.) + 0.5) as u8;
        let cover = (shelter + 0.5) as u8;
        let axis = if u[0].abs() >= u[2].abs() { u[0] } else { u[2] };
        // Bit 5 is immaterial at zero occlusion. Set it there so that
        // zero remains reserved for instances without a surface sample.
        let positive = u8::from(ao == 0 || moment * axis > 0.);
        let edge = u8::from(open >= 2);
        ao | (cover << 3) | (positive << 5) | (u8::from(runoff) << 6) | (edge << 7)
    }
}

struct Page {
    targets: Vec<u32>,
    bounds: Bounds,
    items: Vec<u32>,
    key: u64,
    values: Vec<u8>,
}

fn cells(b: Bounds) -> impl Iterator<Item = (i32, i32)> {
    let cell = |x: f32| (x / PAGE).floor() as i32;
    (cell(b[0][0])..=cell(b[1][0]))
        .flat_map(move |x| (cell(b[0][2])..=cell(b[1][2])).map(move |z| (x, z)))
}

pub fn compile() -> io::Result<()> {
    let args: Vec<_> = std::env::args_os().collect();
    let mut raw = Vec::new();
    io::stdin().read_to_end(&mut raw)?;
    assert_eq!(raw.len() % 32, 0);
    let count = u32::try_from(raw.len() / 32).unwrap();
    let solids = Solids(&raw);
    let mut pages = BTreeMap::new();
    for id in 0..count {
        let s = solids.get(id);
        let [x, _, z] = s.p;
        assert!(
            s.p.iter().all(|v| v.is_finite())
                && (s.u * s.u + s.v * s.v - 1.).abs() < 0.01
                && s.half.iter().all(|&v| (0.0..=65.).contains(&v))
        );
        let key = ((x / PAGE).floor() as i32, (z / PAGE).floor() as i32);
        let page = pages.entry(key).or_insert_with(|| Page {
            targets: vec![],
            bounds: EMPTY,
            items: vec![],
            key: 0,
            values: vec![],
        });
        include(&mut page.bounds, s.bounds());
        page.targets.push(id);
    }
    // Reverse map from grid cells to every page whose rays can enter them.
    // Include the whole receiver bounds so a projecting cornice can cast
    // across a seam even when its building centre is in another page.
    let mut pages: Vec<_> = pages.into_values().collect();
    let mut index = HashMap::new();
    for (i, p) in pages.iter_mut().enumerate() {
        p.bounds[0] = p.bounds[0].map(|v| v - REACH - 0.02);
        p.bounds[1] = p.bounds[1].map(|v| v + REACH + 0.02);
        for cell in cells(p.bounds) {
            index.entry(cell).or_insert_with(Vec::new).push(i);
        }
    }
    for i in 0..count {
        let s = solids.get(i);
        let [w, h, d] = s.half;
        if w.max(d).max(h) < 0.09 || (w * h).max(w * d).max(h * d) < 0.008 {
            continue;
        }
        let bounds = s.bounds();
        for cell in cells(bounds) {
            let Some(list) = index.get(&cell) else {
                continue;
            };
            for &j in list {
                let p = &mut pages[j];
                if p.items.last() != Some(&i)
                    && (0..3)
                        .all(|k| p.bounds[1][k] >= bounds[0][k] && p.bounds[0][k] <= bounds[1][k])
                {
                    p.items.push(i);
                }
            }
        }
    }
    drop(index);
    let previous = fs::read(&args[2]).unwrap_or_default();
    let mut cursor = previous.as_slice();
    let mut cached = HashMap::new();
    while cursor.len() >= 12 {
        let key = u64::from_le_bytes(cursor[..8].try_into().unwrap());
        let n = u32::from_le_bytes(cursor[8..12].try_into().unwrap()) as usize;
        if n > cursor.len() - 12 {
            break;
        }
        cached.insert(key, &cursor[12..12 + n]);
        cursor = &cursor[12 + n..];
    }
    let mut source = DefaultHasher::new();
    include_str!("surfaces.rs").hash(&mut source);
    let mut reused = 0;
    for p in &mut pages {
        let mut key = source.clone();
        for list in [&p.targets, &p.items] {
            list.len().hash(&mut key);
            for &id in list {
                key.write(solids.record(id));
            }
        }
        p.key = key.finish();
        if let Some(&data) = cached.get(&p.key).filter(|d| d.len() == p.targets.len()) {
            p.values.extend_from_slice(data);
            reused += 1;
        }
    }
    drop(cached);
    drop(previous);
    let workers = thread::available_parallelism()?.get().min(6);
    // A central street can contain more receivers than a whole suburb.
    // Balance only uncached pages, keeping the original order for output.
    let mut batches = vec![];
    let mut load = vec![0; workers];
    batches.resize_with(workers, Vec::new);
    let mut pending: Vec<_> = pages.iter_mut().filter(|p| p.values.is_empty()).collect();
    pending.sort_unstable_by_key(|p| std::cmp::Reverse(p.targets.len()));
    for p in pending {
        let worker = (0..workers).min_by_key(|&i| load[i]).unwrap();
        load[worker] += p.targets.len() * 12 + p.items.len();
        batches[worker].push(p);
    }
    thread::scope(|scope| {
        for batch in batches.into_iter().filter(|b| !b.is_empty()) {
            scope.spawn(move || {
                let mut tree = Vec::new();
                for p in batch {
                    tree.clear();
                    build(&mut tree, &mut p.items, solids, 0);
                    let scene = Scene {
                        tree: &tree,
                        items: &p.items,
                        solids,
                    };
                    p.values.extend(p.targets.iter().map(|&id| scene.bake(id)));
                }
            });
        }
    });
    drop(raw);
    let mut result = vec![0; count as usize];
    let mut cache = io::BufWriter::new(fs::File::create(&args[3])?);
    for p in &pages {
        cache.write_all(&p.key.to_le_bytes())?;
        cache.write_all(&(p.values.len() as u32).to_le_bytes())?;
        cache.write_all(&p.values)?;
        for (&id, &value) in p.targets.iter().zip(&p.values) {
            result[id as usize] = value
        }
    }
    cache.flush()?;
    eprintln!(
        "Architectural surfaces: {} boxes, {} pages ({} reused)",
        count,
        pages.len(),
        reused
    );
    io::stdout().lock().write_all(&result)
}
