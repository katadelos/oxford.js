//! Lossless transport for the physical city. The small service records use
//! the native codec. Borrow the large survey columns from the inflated
//! packet and expand them straight into the vectors used by the solver.
use super::{Bank, City, Graph, Node, Terrain, UNIT, banks, decode, encode, roads};
use serde::{Deserialize, Serialize};
use std::{collections::HashMap, convert::identity, mem::take};

#[path = "web/terrain.rs"]
mod terrain;

const TAG: &[u8; 8] = b"OXWEB004";
const ROOF_TAG: &[u8; 8] = b"OXROOF01";
const INVALID: &str = "Invalid physical city columns";

#[derive(Serialize, Deserialize)]
struct Packet<'a> {
    // Saves and replay commands refer to the identity of the original bake.
    identity: u64,
    city: City,
    kinds: Vec<String>,
    finishes: Vec<(roads::Face, u8)>,
    route_sizes: Vec<u32>,
    columns: &'a [u8],
    masks: &'a [u8],
    heights: &'a [u8],
    exceptions: &'a [u8],
}

// Keep the byte planes of each field together for gzip. Width is chosen
// from the largest residual, so a six-digit survey coordinate never
// truncates a small displacement or forces every other field to 32 bits.
fn columns<const N: usize>(
    out: &mut Vec<u8>,
    mut rows: Vec<[i32; N]>,
    predict: impl Fn([i32; N]) -> [i32; N],
) {
    out.extend((rows.len() as u32).to_le_bytes());
    let mut predicted = [0; N];
    let mut used = [0u32; N];
    for row in &mut rows {
        let next = predict(*row);
        for j in 0..N {
            let d = row[j].wrapping_sub(predicted[j]);
            row[j] = (d << 1) ^ (d >> 31);
            used[j] |= row[j] as u32;
        }
        predicted = next;
    }
    for (j, bits) in used.into_iter().enumerate() {
        let width = (32 - bits.leading_zeros())
            .div_ceil(8)
            .max(u32::from(j == 0));
        out.push(width as u8);
        for plane in 0..width {
            out.extend(rows.iter().map(|row| (row[j] >> (8 * plane)) as u8));
        }
    }
}

fn rows<const N: usize>(
    input: &mut &[u8],
    predict: impl Fn([i32; N]) -> [i32; N],
) -> Result<Vec<[i32; N]>, String> {
    let (size, rest) = input.split_first_chunk().ok_or(INVALID)?;
    let n = u32::from_le_bytes(*size) as usize;
    *input = rest;
    if n > input.len() || n > (256 << 20) / (4 * N) {
        return Err(INVALID.into());
    }
    let mut output = vec![[0i32; N]; n];
    for j in 0..N {
        let width = *input.split_off_first().ok_or(INVALID)?;
        if width > 4 || (width == 0 && j == 0) {
            return Err(INVALID.into());
        }
        for plane in 0..width {
            let bytes = input.split_off(..n).ok_or(INVALID)?;
            for (row, &b) in output.iter_mut().zip(bytes) {
                row[j] |= i32::from(b) << (8 * plane);
            }
        }
    }
    let mut predicted = [0i32; N];
    for row in &mut output {
        for j in 0..N {
            let delta = ((row[j] as u32 >> 1) as i32) ^ -(row[j] & 1);
            row[j] = predicted[j].wrapping_add(delta);
        }
        predicted = predict(*row);
    }
    Ok(output)
}

// A run usually starts at the preceding end, including its station,
// widths and mirrored skew. The residual keeps every surveyed exception.
fn continuation([x, z, dx, dz, len, _, l, _, r, at, _, skew]: [i32; 12]) -> [i32; 12] {
    let advance = |axis: i32| (i64::from(axis) * i64::from(len) / i64::from(UNIT)) as i32;
    [
        x.wrapping_add(advance(dx)),
        z.wrapping_add(advance(dz)),
        dx,
        dz,
        0,
        l,
        l,
        r,
        r,
        at.wrapping_add(len),
        skew.wrapping_neg(),
        0,
    ]
}

// A node kind is one station in a small dictionary shared by both graphs.
// Preserve the node indices: links and destinations refer to survey order.
fn graph_columns(fields: &mut Vec<u8>, graph: &mut Graph, kinds: &mut Vec<String>) {
    let nodes = take(&mut graph.nodes)
        .into_iter()
        .map(|p| {
            let kind = kinds.iter().position(|k| k == &p.kind).unwrap_or_else(|| {
                kinds.push(p.kind);
                kinds.len() - 1
            });
            [p.x, p.z, p.y, p.width, kind as i32, p.demand as i32]
        })
        .collect();
    columns(fields, nodes, identity);
    columns(
        fields,
        take(&mut graph.edges)
            .into_iter()
            .map(|p| p.map(|v| v as i32))
            .collect(),
        identity,
    );
    columns(fields, take(&mut graph.widths), identity);
}
fn restore_graph(fields: &mut &[u8], graph: &mut Graph, kinds: &[String]) -> Result<(), String> {
    let nodes = rows::<6>(fields, identity)?;
    graph.nodes = Vec::with_capacity(nodes.len());
    for [x, z, y, width, kind, demand] in nodes {
        graph.nodes.push(Node {
            x,
            z,
            y,
            width,
            kind: kinds.get(kind as usize).ok_or(INVALID)?.clone(),
            demand: demand as u32,
        });
    }
    graph.edges = rows::<3>(fields, identity)?
        .into_iter()
        .map(|p| p.map(|v| v as u32))
        .collect();
    graph.widths = rows(fields, identity)?;
    Ok(())
}

fn chord_residual(points: &mut [[i32; 4]], sign: i32) {
    let mut last = [0, 0];
    let mut station = 0i32;
    for [x, z, _, s] in points {
        let length = super::distance(x.wrapping_sub(last[0]), z.wrapping_sub(last[1]));
        station = station.wrapping_add(length);
        *s = s.wrapping_add(station.wrapping_mul(sign));
        last = [*x, *z];
    }
}

fn obstacle([x, z, ..]: [i32; 6]) -> [i32; 6] {
    [x, z, 0, 0, 0, 0]
}
fn roof([x, z, _, _, _, _, y]: [i32; 7]) -> [i32; 7] {
    [x, z, 0, 0, 0, 0, y]
}

// Only position participates in section_height. The viewer receives the
// three decorative fields with the actual river mesh on its own stream.
fn bank_columns(fields: &mut Vec<u8>, banks: &mut [Bank]) -> Result<(), String> {
    let mut points = Vec::new();
    for bank in banks {
        let recipe = take(&mut bank.recipe);
        let (header, mut data) = recipe.split_at_checked(24).ok_or(INVALID)?;
        bank.recipe.extend((recipe.len() as u32).to_le_bytes());
        bank.recipe.extend_from_slice(header);
        while !data.is_empty() {
            let start = data;
            let row = banks::Row::read(&mut data).ok_or(INVALID)?;
            bank.recipe
                .extend_from_slice(&start[..if row.points.is_empty() { 4 } else { 12 }]);
            for point in row.points {
                points.push(std::array::from_fn(|i| {
                    i32::from_le_bytes(point.as_chunks::<4>().0[i])
                }));
            }
        }
    }
    columns::<3>(fields, points, identity);
    Ok(())
}

fn restore_banks(fields: &mut &[u8], banks: &mut [Bank]) -> Result<(), String> {
    let points = rows::<3>(fields, identity)?;
    let mut points = points.iter();
    for bank in banks {
        let headers = take(&mut bank.recipe);
        let (length, headers) = headers.split_first_chunk().ok_or(INVALID)?;
        let len = u32::from_le_bytes(*length) as usize;
        if len > headers.len() + points.len() * 24 {
            return Err(INVALID.into());
        }
        bank.recipe.reserve_exact(len);
        let (header, mut data) = headers.split_at_checked(24).ok_or(INVALID)?;
        bank.recipe.extend_from_slice(header);
        while !data.is_empty() {
            let (width, rest) = data.split_first_chunk().ok_or(INVALID)?;
            data = rest;
            bank.recipe.extend_from_slice(width);
            let n = i32::from_le_bytes(*width).unsigned_abs() as usize;
            if n == 0 {
                continue;
            }
            if n > points.len() {
                return Err(INVALID.into());
            }
            bank.recipe
                .extend_from_slice(data.split_off(..8).ok_or(INVALID)?);
            for point in points.by_ref().take(n) {
                for word in point {
                    bank.recipe.extend(word.to_le_bytes());
                }
                bank.recipe.extend_from_slice(&[0; 12]);
            }
        }
    }
    if points.len() != 0 {
        return Err(INVALID.into());
    }
    Ok(())
}

impl City {
    pub fn web_packet(mut self) -> Result<(Vec<u8>, Vec<u8>), String> {
        // Aircraft::new checks the rotor clearance at the first landing.
        // The rest of the skyline is needed only for flight and chauffeuring.
        let roofs = take(&mut self.roofs);
        if let Some(&[x, z, _]) = self.landings.first() {
            self.roofs.extend(
                roofs
                    .iter()
                    .copied()
                    .filter(|r| super::touches(r, x, z, super::ROTOR)),
            );
        }
        // Only the native survey CLI inspects lint thresholds and lamp coordinates.
        // Doors and the resident graph are separate physical records.
        self.thresholds = Vec::new();
        self.lamps = Vec::new();
        let mut skyline = Vec::new();
        columns(&mut skyline, roofs, roof);
        let sky = encode(ROOF_TAG, &(self.identity, skyline.as_slice()))?;
        drop(skyline);
        let mut fields = Vec::new();
        bank_columns(&mut fields, &mut self.banks)?;
        // Thousands of volumes share the exact survey bearing of their host.
        let mut axes = Vec::new();
        let mut bearings = HashMap::new();
        let mut obstacles = take(&mut self.obstacles);
        // Keep the sixth lane for in-place expansion on the device.
        for [_, _, c, s, _, _] in &mut obstacles {
            let bearing = [*c, *s];
            *c = *bearings.entry(bearing).or_insert_with(|| {
                axes.push(bearing);
                (axes.len() - 1) as i32
            });
            *s = 0;
        }
        columns(&mut fields, axes, identity);
        columns(&mut fields, obstacles, obstacle);
        columns(&mut fields, take(&mut self.decks), identity);
        let mut kinds = Vec::new();
        graph_columns(&mut fields, &mut self.walk, &mut kinds);
        graph_columns(&mut fields, &mut self.road, &mut kinds);
        columns(&mut fields, take(&mut self.landings), identity);
        // A route's accumulated mileage has exactly one entry per point.
        let mut points = Vec::new();
        let mut route_sizes = Vec::new();
        for r in &mut self.routes {
            if r.points.len() != r.lengths.len() {
                return Err(INVALID.into());
            }
            route_sizes.push(r.points.len() as u32);
            for ([x, z, y], s) in take(&mut r.points).into_iter().zip(take(&mut r.lengths)) {
                points.push([x, z, y, s]);
            }
        }
        // Mileage was surveyed in plan. Keep only the rounding difference
        // from the measured chord, including explicit station changes.
        chord_residual(&mut points, -1);
        columns(&mut fields, points, identity);
        let mut finishes = Vec::new();
        let runs = take(&mut self.pavement.runs)
            .into_iter()
            .map(|p| {
                finishes.push((p.face, p.seed));
                let [x, z] = p.start;
                let [dx, dz] = p.axis;
                let [l, end_l] = p.left;
                let [r, end_r] = p.right;
                [
                    x, z, dx, dz, p.length, l, end_l, r, end_r, p.station, p.skew[0], p.skew[1],
                ]
            })
            .collect();
        columns(&mut fields, runs, continuation);
        let (masks, heights, exceptions) = terrain::pack(&take(&mut self.terrain), &mut fields)?;
        let packet = encode(
            TAG,
            &Packet {
                identity: self.identity,
                city: self,
                kinds,
                finishes,
                route_sizes,
                columns: &fields,
                masks: &masks,
                heights: &heights,
                exceptions: &exceptions,
            },
        )?;
        Ok((packet, sky))
    }

    pub(crate) fn unpack_roofs(&self, bytes: &[u8]) -> Result<Vec<[i32; 7]>, String> {
        let (_, (identity, mut fields)) = decode::<(u64, &[u8])>(ROOF_TAG, bytes)?;
        if identity != self.identity {
            return Err("Roof survey belongs to a different physical city".into());
        }
        let roofs = rows(&mut fields, roof)?;
        if !fields.is_empty() {
            return Err(INVALID.into());
        }
        Self::validate_volumes(&roofs)?;
        Ok(roofs)
    }

    pub(crate) fn unpack_web(bytes: &[u8]) -> Result<Self, String> {
        let (
            _,
            Packet {
                identity: key,
                mut city,
                kinds,
                finishes,
                route_sizes,
                mut columns,
                masks,
                heights,
                exceptions,
            },
        ) = decode(TAG, bytes)?;
        city.identity = key;
        restore_banks(&mut columns, &mut city.banks)?;
        let axes = rows::<2>(&mut columns, identity)?;
        city.obstacles = rows(&mut columns, obstacle)?;
        for [_, _, c, s, _, _] in &mut city.obstacles {
            [*c, *s] = *axes.get(*c as usize).ok_or(INVALID)?;
        }
        drop(axes);
        city.decks = rows(&mut columns, identity)?;
        restore_graph(&mut columns, &mut city.walk, &kinds)?;
        restore_graph(&mut columns, &mut city.road, &kinds)?;
        city.landings = rows(&mut columns, identity)?;
        let mut points = rows::<4>(&mut columns, identity)?;
        chord_residual(&mut points, 1);
        let mut points = points.into_iter();
        if route_sizes.len() != city.routes.len() {
            return Err(INVALID.into());
        }
        for (n, r) in route_sizes.into_iter().zip(&mut city.routes) {
            if points.len() < n as usize {
                return Err(INVALID.into());
            }
            (r.points, r.lengths) = points
                .by_ref()
                .take(n as usize)
                .map(|[x, z, y, s]| ([x, z, y], s))
                .unzip();
        }
        if points.len() != 0 {
            return Err(INVALID.into());
        }
        drop(points);
        let runs = rows(&mut columns, continuation)?;
        if runs.len() != finishes.len() {
            return Err(INVALID.into());
        }
        city.pavement.runs = runs
            .into_iter()
            .zip(finishes)
            .map(|(p, (face, seed))| {
                let [x, z, dx, dz, length, l, end_l, r, end_r, station, a, b] = p;
                roads::Run {
                    face,
                    start: [x, z],
                    axis: [dx, dz],
                    length,
                    left: [l, end_l],
                    right: [r, end_r],
                    station,
                    skew: [a, b],
                    seed,
                }
            })
            .collect();
        city.terrain = terrain::unpack(&mut columns, masks, heights, exceptions)?;
        if !columns.is_empty() {
            return Err(INVALID.into());
        }
        city.validate()?;
        Ok(city)
    }
}
