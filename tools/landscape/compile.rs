// Compile survey metres into a habitat field and stable, addressable plants.
// Environmental scores are suitability estimates, not sampled soil chemistry.
use std::io::{self, Read, Write};
use std::{cmp::Reverse, collections::BinaryHeap};

#[derive(Clone, Copy)]
struct Cell {
    land: u8,
    height: f32,
    bank: f32,
    level: f32,
    path: f32,
    ditch: f32,
    hedge: f32,
    managed: bool,
    moisture: f32,
    shade: f32,
    litter: f32,
    flow: f32,
    drainage: f32,
}
struct Tree {
    x: f32,
    z: f32,
    h: f32,
    kind: u8,
    seed: u32,
    light: f32,
}
fn noise(x: f32, z: f32) -> u32 {
    let mut k = ((x * 10.).round() as i32 as u32).wrapping_mul(73856093)
        ^ ((z * 10.).round() as i32 as u32).wrapping_mul(19349663);
    k = (k ^ (k >> 16)).wrapping_mul(0x7feb352d);
    k = (k ^ (k >> 15)).wrapping_mul(0x846ca68b);
    k ^ (k >> 16)
}
fn unit(x: f32) -> f32 {
    x.clamp(0., 1.)
}
fn main() {
    let mut bytes = Vec::new();
    io::stdin().read_to_end(&mut bytes).unwrap();
    let cut = bytes.windows(5).position(|p| p == b"\nend\n").unwrap();
    let mut lines = std::str::from_utf8(&bytes[..cut]).unwrap().lines();
    let parse = |s: &str| s.parse::<f32>().expect("survey number");
    let [left, top, cols, rows, step, recruit]: [f32; 6] = lines
        .next()
        .unwrap()
        .split_whitespace()
        .map(parse)
        .collect::<Vec<_>>()
        .try_into()
        .unwrap();
    let (w, h) = (cols as usize, rows as usize);
    let coord = |i: usize| {
        (
            left + (0.5 + (i % w) as f32) * step,
            top + (0.5 + (i / w) as f32) * step,
        )
    };
    let mut cells: Vec<_> = bytes[cut + 5..]
        .chunks_exact(2)
        .map(|p| Cell {
            land: 0,
            height: u16::from_le_bytes([p[0], p[1]]) as f32 / 16. - 24.,
            bank: 999.,
            level: 0.,
            path: 999.,
            ditch: 999.,
            hedge: 999.,
            managed: false,
            moisture: 0.,
            shade: 0.,
            litter: 0.,
            flow: step * step,
            drainage: 0.,
        })
        .collect();
    assert_eq!(cells.len(), w * h);
    let mut stems = Vec::new();
    let xcell = |x: f32| ((x - left) / step).floor().clamp(0., cols - 1.) as usize;
    let zcell = |z: f32| ((z - top) / step).floor().clamp(0., rows - 1.) as usize;
    for line in lines {
        let mut row = line.split_whitespace();
        let tag = row.next().unwrap();
        let v: Vec<_> = row.map(parse).collect();
        assert!(v.iter().all(|x| x.is_finite()), "bad input: {}", line);
        if tag == "tree" {
            stems.push(Tree {
                x: v[0],
                z: v[1],
                h: v[2],
                kind: v[3] as u8,
                seed: noise(v[0], v[1]),
                light: 1.,
            });
            continue;
        }
        if tag == "land" {
            let points = &v[1..];
            assert!(points.len() >= 6 && points.len() % 2 == 0);
            let bounds = points
                .chunks_exact(2)
                .fold([w, h, 0, 0], |[l, t, r, b], p| {
                    let (u, v) = (xcell(p[0]), zcell(p[1]));
                    [l.min(u), t.min(v), r.max(u), b.max(v)]
                });
            for j in bounds[1]..=bounds[3] {
                for k in bounds[0]..=bounds[2] {
                    let i = j * w + k;
                    let c = &mut cells[i];
                    let (x, z) = coord(i);
                    let mut inside = false;
                    let mut prev = &points[points.len() - 2..];
                    for p in points.chunks_exact(2) {
                        if (p[1] > z) != (prev[1] > z)
                            && x < p[0] + (z - p[1]) * (prev[0] - p[0]) / (prev[1] - p[1])
                        {
                            inside = !inside
                        }
                        prev = p;
                    }
                    if inside && c.land == 0 {
                        c.land = v[0] as u8
                    }
                }
            }
            continue;
        }
        let (x, z) = (v[0], v[1]);
        let (a, b) = (v[4], v[5]);
        let (dx, dz) = (a - x, b - z);
        let pad = if tag == "water" { 76. } else { 14. };
        for j in zcell(z.min(b) - pad)..=zcell(z.max(b) + pad) {
            for k in xcell(x.min(a) - pad)..=xcell(x.max(a) + pad) {
                let i = j * w + k;
                let (u, r) = coord(i);
                let t = unit(((u - x) * dx + (r - z) * dz) / (dx * dx + dz * dz).max(0.001));
                let mut d = (u - x - dx * t).hypot(r - z - dz * t) - v[2];
                let c = &mut cells[i];
                match tag {
                    "water" => {
                        d -= t * (v[6] - v[2]);
                        if d < c.bank {
                            c.bank = d;
                            c.level = v[3] + t * (v[7] - v[3])
                        }
                    }
                    "path" | "road" => c.path = c.path.min(d),
                    "ditch" => c.ditch = c.ditch.min(d),
                    "hedge" | "cut" if d < c.hedge => {
                        c.hedge = d;
                        c.managed = tag == "cut";
                    }
                    "hedge" | "cut" => {}
                    "fence" => {}
                    _ => panic!("unknown survey line: {}", tag),
                }
            }
        }
    }
    // Priority flood. A flat or enclosed depression drains via its lowest
    // saddle to a real outlet. The flood surface never changes the drawn DTM.
    let mut open = BinaryHeap::new();
    let mut parent = vec![usize::MAX; w * h];
    let mut order = Vec::with_capacity(w * h);
    let elev = |c: Cell| (c.height * 16.).round() as i32;
    for (i, &c) in cells.iter().enumerate() {
        if i % w == 0 || i % w == w - 1 || i < w || i >= w * (h - 1) || c.bank < 0. || c.ditch < 0.
        {
            parent[i] = i;
            open.push(Reverse((elev(c), i)));
        }
    }
    while let Some(Reverse((level, i))) = open.pop() {
        order.push(i);
        let (x, z) = (i % w, i / w);
        for j in z.saturating_sub(1)..=(z + 1).min(h - 1) {
            for k in x.saturating_sub(1)..=(x + 1).min(w - 1) {
                let n = j * w + k;
                if parent[n] != usize::MAX {
                    continue;
                }
                parent[n] = i;
                let h = elev(cells[n]);
                let depth = (level - h).max(0) as f32 / 16.;
                let grade = (h - level).max(0) as f32 / (16. * step);
                cells[n].drainage = unit(0.55 + grade * 2.5 - depth * 0.9);
                open.push(Reverse((h.max(level), n)));
            }
        }
    }
    for i in order.into_iter().rev() {
        if parent[i] != i {
            cells[parent[i]].flow += cells[i].flow;
        }
    }
    // Cell-stable candidates. New survey elsewhere never advances a shared RNG.
    let mut candidates = Vec::new();
    for (i, c) in cells.iter_mut().enumerate() {
        let (x, z) = coord(i);
        let seed = noise(x, z);
        let water = unit(1. - c.bank / 65.) * unit(1. - (c.height - c.level - 0.5) / 3.);
        c.moisture = unit(
            0.16 + water * 0.55
                + unit(1. - c.ditch / 7.) * 0.42
                + (c.flow / 4.).ln_1p() * 0.045
                + (0.55 - c.drainage) * 0.35,
        );
        if c.land == 3 {
            c.moisture = c.moisture.max(0.88)
        }
        if c.path <= 0. && c.land != 0 {
            c.land = 11
        }
        if recruit == 0.
            || c.land == 11
            || c.land == 0
            || c.bank < 2.8
            || c.path < 2.4
            || c.ditch < 1.4
        {
            continue;
        }
        let r = (seed >> 16) as f32 / 65536.;
        let v = (seed & 65535) as f32 / 65536.;
        // Cut stools belong to the laid section, including new growth.
        // Only an uncut boundary recruits independent shrub crowns.
        let (kind, height) = if c.land == 4 && r < 0.19 {
            ([0, 1, 5, 7][(seed % 4) as usize], 6. + 12. * v)
        } else if c.land == 7 {
            if (i % w) % 4 != 1 || (i / w) % 4 != 1 {
                continue;
            }
            (6, 4. + v * 1.9)
        } else if c.bank < 7. && r < 0.024 {
            (
                if v < 0.28 {
                    3
                } else if v < 0.66 {
                    11
                } else {
                    2
                },
                6. + 4. * v,
            )
        } else if c.hedge < 2.8 && r < 0.016 {
            ([0, 1, 9, 10][(seed % 4) as usize], 9. + 6. * v)
        } else if !c.managed && c.hedge < 1.6 && r < 0.06 {
            (
                if v < 0.48 {
                    7
                } else if v < 0.74 {
                    12
                } else {
                    8
                },
                2.1 + v * 2.,
            )
        } else {
            continue;
        };
        candidates.push(Tree {
            x,
            z,
            h: height,
            kind,
            seed,
            light: 1.,
        })
    }
    candidates.sort_by_key(|t| t.seed);
    for t in candidates {
        if stems
            .iter()
            .all(|s| (s.x - t.x).hypot(s.z - t.z) > 0.41 * (s.h + t.h))
        {
            stems.push(t)
        }
    }
    // Overlap reduces vigour. Project crowns and a downwind litter tail.
    let mut out = Vec::new();
    for i in 0..stems.len() {
        let t = &stems[i];
        let mut light = 1.;
        for s in &stems {
            if s.h > t.h {
                light -= 0.52 * unit(1. - (t.x - s.x).hypot(t.z - s.z) / (0.61 * s.h))
            }
        }
        stems[i].light = light.max(0.24);
    }
    for t in stems {
        let r = t.h * (0.33 + 0.12 * t.light);
        for j in zcell(t.z - 2. * r)..=zcell(t.z + 2. * r) {
            for k in xcell(t.x - 2. * r)..=xcell(t.x + 2. * r) {
                let i = j * w + k;
                let (x, z) = coord(i);
                let c = &mut cells[i];
                let d = (x - t.x).hypot(z - t.z);
                c.shade += unit(1. - d / (1.35 * r)) * 0.91;
                c.litter += unit(1. - (x - t.x - 0.34 * r).hypot(z - t.z) / (1.6 * r));
            }
        }
        out.extend_from_slice(&(((t.x - left) * 10.).round() as i16).to_le_bytes());
        out.extend_from_slice(&(((t.z - top) * 10.).round() as i16).to_le_bytes());
        out.extend_from_slice(&[(t.h * 10.).round() as u8, t.kind, (255. * t.light) as u8, 0]);
        out.extend_from_slice(&t.seed.to_le_bytes());
    }
    let mut stdout = io::BufWriter::new(io::stdout().lock());
    for c in cells {
        let q = |x: f32| (unit(x) * 7.).round() as u32;
        let edge = if c.bank < 0. {
            1
        } else if c.bank < 4. || c.ditch < 2. {
            2
        } else if c.hedge < 2.5 {
            3
        } else {
            0
        };
        // Management changes the topsoil. A dug bed and the compacted
        // gravel beside it can share grade, parent material and canopy.
        let wear = unit(1. - (c.path + 0.5) / 3.);
        let shelter = unit(1. - c.hedge / 6.);
        let dug = c.land == 10;
        let compaction = if dug {
            0.06
        } else {
            unit(
                wear * 0.82
                    + match c.land {
                        1 => 0.36,
                        8 => 0.27,
                        _ => 0.14,
                    },
            )
        };
        let organic = unit(
            if dug { 0.74 } else { 0.18 } + 0.41 * c.litter + 0.27 * c.moisture + 0.14 * shelter
                - 0.22 * compaction,
        );
        let drainage =
            unit(c.drainage + if dug { 0.23 } else { 0. } - 0.28 * compaction - 0.25 * c.moisture);
        let fertility = unit(
            0.17 + 0.73 * organic + if c.land == 5 || dug { 0.23 } else { 0. } - 0.32 * compaction,
        );
        let exposure = unit(1. - c.shade * 0.77 - shelter * 0.68);
        let word = c.land as u32
            | q(c.moisture) << 4
            | q(c.shade) << 7
            | q(c.litter) << 10
            | edge << 13
            | ((3. * wear).round() as u32) << 15
            | q(drainage) << 17
            | q(organic) << 20
            | q(fertility) << 23
            | q(compaction) << 26
            | q(exposure) << 29;
        stdout.write_all(&word.to_le_bytes()).unwrap()
    }
    stdout.write_all(&out).unwrap()
}
