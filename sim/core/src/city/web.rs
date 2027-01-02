//! Lossless transport for the physical city. The small service records use
//! the native codec. Borrow the large survey columns from the inflated
//! packet and expand them straight into the vectors used by the solver.
use super::{City, Terrain, UNIT, decode, encode, roads};
use serde::{Deserialize, Serialize};
use std::{convert::identity, mem::take};

const TAG: &[u8; 8] = b"OXWEB002";
const ROOF_TAG: &[u8; 8] = b"OXROOF01";
const INVALID: &str = "Invalid physical city columns";

#[derive(Serialize, Deserialize)]
struct Packet<'a> {
    // Saves and replay commands refer to the identity of the original bake.
    identity: u64,
    city: City,
    finishes: Vec<(roads::Face, u8)>,
    route_sizes: Vec<u32>,
    columns: &'a [u8],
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
        let width = (32 - bits.leading_zeros()).div_ceil(8).max(1);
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
    if n > input.len() / N || n > (256 << 20) / (4 * N) {
        return Err(INVALID.into());
    }
    let mut output = vec![[0i32; N]; n];
    for j in 0..N {
        let width = *input.split_off_first().ok_or(INVALID)?;
        if !(1..=4).contains(&width) {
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

fn obstacle([x, z, ..]: [i32; 6]) -> [i32; 6] {
    [x, z, 0, 0, 0, 0]
}
fn roof([x, z, _, _, _, _, y]: [i32; 7]) -> [i32; 7] {
    [x, z, 0, 0, 0, 0, y]
}

// Predict from the row above, carrying the current row's change in
// level across the sheet. All operations wrap, including the void marker.
fn slope(data: &[i16], i: usize, width: usize) -> i16 {
    let left = data[i - 1];
    if i < width {
        left
    } else if i == width {
        data[0]
    } else {
        left.wrapping_add(data[i - width])
            .wrapping_sub(data[i - width - 1])
    }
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
        let mut skyline = Vec::new();
        columns(&mut skyline, roofs, roof);
        let sky = encode(ROOF_TAG, &(self.identity, skyline.as_slice()))?;
        drop(skyline);
        let mut fields = Vec::new();
        columns(&mut fields, take(&mut self.obstacles), obstacle);
        columns(&mut fields, take(&mut self.decks), identity);
        let edges = take(&mut self.walk.edges)
            .into_iter()
            .map(|p| p.map(|v| v as i32))
            .collect();
        columns::<3>(&mut fields, edges, identity);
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
        let mut heights = Vec::new();
        let mut exceptions = Vec::new();
        let mut sheets = Vec::with_capacity(self.terrain.len());
        for t in take(&mut self.terrain) {
            if t.cols < 2 {
                return Err(INVALID.into());
            }
            for (i, &value) in t.data.iter().enumerate() {
                let predicted = if i == 0 {
                    0
                } else {
                    slope(&t.data, i, t.cols as usize)
                };
                let d = value.wrapping_sub(predicted);
                let code = ((d << 1) ^ (d >> 15)) as u16;
                if code >= 255 {
                    exceptions.extend(code.to_le_bytes());
                }
                heights.push(code.min(255) as u8);
            }
            sheets.push([
                t.x,
                t.z,
                t.step,
                t.cols as i32,
                t.data.len() as i32,
                t.datum.unwrap_or(0),
                t.datum.is_some() as i32,
            ]);
        }
        columns(&mut fields, sheets, identity);
        let packet = encode(
            TAG,
            &Packet {
                identity: self.identity,
                city: self,
                finishes,
                route_sizes,
                columns: &fields,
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
                finishes,
                route_sizes,
                mut columns,
                mut heights,
                mut exceptions,
            },
        ) = decode(TAG, bytes)?;
        city.identity = key;
        city.obstacles = rows(&mut columns, obstacle)?;
        city.decks = rows(&mut columns, identity)?;
        city.walk.edges = rows::<3>(&mut columns, identity)?
            .into_iter()
            .map(|p| p.map(|v| v as u32))
            .collect();
        let mut points = rows::<4>(&mut columns, identity)?.into_iter();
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
        let sheets = rows::<7>(&mut columns, identity)?;
        city.terrain.reserve_exact(sheets.len());
        for [x, z, step, cols, length, base, present] in sheets {
            if cols < 2 || length < 0 || !(0..=1).contains(&present) {
                return Err(INVALID.into());
            }
            let codes = heights.split_off(..length as usize).ok_or(INVALID)?;
            let mut data = Vec::with_capacity(codes.len());
            for (i, &b) in codes.iter().enumerate() {
                let code = if b == 255 {
                    let (value, rest) = exceptions.split_first_chunk().ok_or(INVALID)?;
                    exceptions = rest;
                    u16::from_le_bytes(*value)
                } else {
                    u16::from(b)
                };
                let d = (code >> 1) as i16 ^ -(code as i16 & 1);
                let p = if i == 0 {
                    0
                } else {
                    slope(&data, i, cols as usize)
                };
                data.push(p.wrapping_add(d));
            }
            city.terrain.push(Terrain {
                x,
                z,
                step,
                cols: cols as u32,
                data,
                datum: (present == 1).then_some(base),
            });
        }
        if !columns.is_empty() || !heights.is_empty() || !exceptions.is_empty() {
            return Err(INVALID.into());
        }
        city.validate()?;
        Ok(city)
    }
}
