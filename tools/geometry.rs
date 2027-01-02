//! Street geometry kernels. All inputs borrow the original Node columns.
//! Return compact arrays without exposing Rust allocations to the JS heap.
mod aerial;
mod frontage;
#[path = "geometry-node.rs"]
mod node;

use node::Column;

fn triples(words: &[u32]) -> Result<&[[u32; 3]], &'static str> {
    let (rows, tail) = words.as_chunks::<3>();
    if !tail.is_empty() {
        return Err("Incomplete vertex");
    }
    Ok(rows)
}

fn xyz(p: [u32; 3]) -> [f64; 3] {
    p.map(|v| f64::from(f32::from_bits(v)))
}

// Match normalField in the reader. Evaluate cross products in doubles,
// rounding each addition into the Float32 accumulator including on seams.
fn normals(args: &[Column; 3]) -> Result<Option<Vec<u32>>, &'static str> {
    let p = triples(args[0].floats()?)?;
    let actual = args[1].floats()?;
    let indices = &args[2];
    if actual.len() != p.len() * 3 || !indices.len().is_multiple_of(3) {
        return Err("Invalid normal field");
    }
    let mut field = vec![[0f32; 3]; p.len()];
    for i in (0..indices.len()).step_by(3) {
        let ids = [indices.id(i), indices.id(i + 1), indices.id(i + 2)];
        let [a, b, c] = ids.map(|id| xyz(p[id]));
        let [ux, uy, uz] = [c[0] - b[0], c[1] - b[1], c[2] - b[2]];
        let [vx, vy, vz] = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
        let normal = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
        for id in ids {
            for (slot, add) in field[id].iter_mut().zip(normal) {
                *slot = (f64::from(*slot) + add) as f32;
            }
        }
    }
    let mut edits = Vec::new();
    for (i, n) in field.iter().enumerate() {
        let [x, y, z] = n.map(f64::from);
        let length = (x * x + y * y + z * z).sqrt();
        let scale = if length > 0. { 1. / length } else { 1. };
        for (j, component) in [x, y, z].into_iter().enumerate() {
            let k = i * 3 + j;
            let word = ((component * scale) as f32).to_bits();
            if word != actual[k] {
                edits.extend([k as u32, actual[k].wrapping_sub(word)]);
                if edits.len() >= actual.len() {
                    return Ok(None);
                }
            }
        }
    }
    Ok(Some(edits))
}

// The first vertex with a given position, colour and normal owns the
// welded slot. Compare bit patterns, including signed zero. Triangle
// duplicates are meaningful across a building boundary or reversed winding.
fn weld(args: &[Column; 5]) -> Result<Option<Vec<u32>>, &'static str> {
    let p = triples(args[0].floats()?)?;
    let c = triples(args[1].floats()?)?;
    let n = triples(args[2].floats()?)?;
    let indices = &args[3];
    let parts = args[4].words()?;
    if p.len() != c.len() || p.len() != n.len() || !indices.len().is_multiple_of(3) {
        return Err("Invalid relief columns");
    }
    let mut table = vec![u32::MAX; (2 * p.len()).next_power_of_two()];
    let mask = table.len() - 1;
    let mut ids = Vec::with_capacity(p.len());
    let mut originals = Vec::with_capacity(p.len());
    for (i, &[x, y, z]) in p.iter().enumerate() {
        let key = x
            .wrapping_mul(31)
            .wrapping_add(y)
            .wrapping_mul(31)
            .wrapping_add(z);
        let mut slot = (key ^ (key >> 16)).wrapping_mul(0x9e3779b1) as usize & mask;
        loop {
            if table[slot] == u32::MAX {
                table[slot] = originals.len() as u32;
                originals.push(i);
                break;
            }
            let j = originals[table[slot] as usize];
            if p[i] == p[j] && n[i] == n[j] && c[i] == c[j] {
                break;
            }
            slot = (slot + 1) & mask;
        }
        ids.push(table[slot]);
    }
    let count = originals.len();
    if count == p.len() {
        return Ok(None);
    }
    // Bounded by the source index count. A fresh table per interval
    // prevents a coincident face in one building erasing its neighbour.
    let mut out = Vec::with_capacity(2 + parts.len() + 9 * count + indices.len());
    out.resize(2 + parts.len(), 0);
    out[0] = count as u32;
    for source in [p, c, n] {
        for &id in &originals {
            out.extend_from_slice(&source[id]);
        }
    }
    let base = out.len();
    let mut first = 0;
    for (part, &size) in parts.iter().enumerate() {
        let end = first + size as usize;
        if end > indices.len() || !size.is_multiple_of(3) {
            return Err("Invalid relief boundary");
        }
        let start = out.len();
        let slots = (size as usize).next_power_of_two();
        table.resize(slots, 0);
        table.fill(u32::MAX);
        'faces: for i in (first..end).step_by(3) {
            let face = [
                ids[indices.id(i)],
                ids[indices.id(i + 1)],
                ids[indices.id(i + 2)],
            ];
            let [a, b, c] = face;
            if a == b || a == c || b == c {
                continue;
            }
            let key =
                a.wrapping_mul(73856093) ^ b.wrapping_mul(19349663) ^ c.wrapping_mul(83492791);
            let mut slot = key as usize & (slots - 1);
            while table[slot] != u32::MAX {
                let at = table[slot] as usize;
                if out[at..at + 3] == face {
                    continue 'faces;
                }
                slot = (slot + 1) & (slots - 1);
            }
            table[slot] = out.len() as u32;
            out.extend(face);
        }
        out[part + 2] = (out.len() - start) as u32;
        first = end;
    }
    if first != indices.len() {
        return Err("Incomplete relief ranges");
    }
    out[1] = (out.len() - base) as u32;
    Ok(Some(out))
}
