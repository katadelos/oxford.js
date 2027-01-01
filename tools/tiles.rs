// The scene traversal supplies a page prefix (attributes, layout and
// bounds), optional spatial runs and raw instances. Only the native
// worker knows the final offsets of the variable-length columns.
use crate::{attributes, instances, repaint};
use std::io::{self, Write};

fn invalid() -> io::Error {
    io::Error::new(io::ErrorKind::InvalidData, "Invalid street page")
}

fn take<'a>(input: &mut &'a [u8], n: usize) -> io::Result<&'a [u8]> {
    let (head, rest) = input.split_at_checked(n).ok_or_else(invalid)?;
    *input = rest;
    Ok(head)
}

fn word(input: &mut &[u8]) -> io::Result<u32> {
    Ok(u32::from_le_bytes(take(input, 4)?.try_into().unwrap()))
}

fn encode(prefix: &mut [u8], commands: &[u8], json: &mut [u8]) -> io::Result<()> {
    for mut cmd in commands.chunks_exact(12) {
        let kind = word(&mut cmd)?;
        let start = word(&mut cmd)? as usize;
        let bytes = word(&mut cmd)? as usize;
        let data = prefix.get_mut(start..start + bytes).ok_or_else(invalid)?;
        match kind {
            1 => {
                for i in (1..bytes).rev() {
                    data[i] = data[i].wrapping_sub(data[i - 1]);
                }
            }
            2 | 4 if bytes % kind as usize == 0 => {
                // Neighbouring triangles tend to step just a few vertices
                // either way. Fold the sign in the original index width
                // and group corresponding bytes so the high planes are
                // mostly zero. Preserve winding, draw ranges and LOD order.
                let stride = kind as usize;
                let count = bytes / stride;
                let mut planes = vec![0; bytes];
                let mut previous = 0u32;
                for (i, chunk) in data.chunks_exact(stride).enumerate() {
                    let mut v = [0; 4];
                    v[..stride].copy_from_slice(chunk);
                    let x = u32::from_le_bytes(v);
                    let delta = x.wrapping_sub(previous);
                    let sign = (delta >> (stride * 8 - 1)) & 1;
                    let code = (delta << 1) ^ sign.wrapping_neg();
                    for byte in 0..stride {
                        planes[byte * count + i] = (code >> (8 * byte)) as u8;
                    }
                    previous = x;
                }
                data.copy_from_slice(&planes);
            }
            5 if bytes % 12 == 0 => {
                if !attributes::positions(data) {
                    // An incompressible attribute keeps the exact same span.
                    let tag = format!(r#"["Float32Delta",{start},"#);
                    let pos = std::str::from_utf8(json)
                        .map_err(|_| invalid())?
                        .find(&tag)
                        .ok_or_else(invalid)?;
                    json[pos + 2..pos + 14].copy_from_slice(b"Float32Array");
                }
            }
            _ => return Err(invalid()),
        }
    }
    Ok(())
}

// JSON contains string data authored by modellers. Only rewrite the
// generated packed block, after the node and material arrays. The runs
// suffix is deliberately not charged to decoded GPU storage.
fn offsets(
    json: &[u8],
    words: usize,
    positions: usize,
    runs: usize,
    out: &mut Vec<u8>,
) -> io::Result<u32> {
    let text = std::str::from_utf8(json).map_err(|_| invalid())?;
    let marker = r#","words":0,"positions":0"#;
    let start = text.rfind(marker).ok_or_else(invalid)?;
    out.extend_from_slice(&json[..start]);
    let before = out.len();
    write!(out, r#","words":{words},"positions":{positions}"#)?;
    let adjustment = (out.len() - before - marker.len()) as u32;
    let rest = &text[start + marker.len()..];
    if let Some((size, tail)) = rest.split_once(r#","runs":0}"#) {
        write!(out, r#"{size},"runs":{runs}}}{tail}"#)?;
    } else {
        out.extend_from_slice(rest.as_bytes());
    }
    Ok(adjustment)
}

// A published page already has encoded attributes and a spatial index.
// Copy both verbatim around the new instance columns. The index starts
// at a different byte, but its offsets within the decoded page are fixed.
fn repaint_page<'a>(
    raw: &mut &'a [u8],
    output: &mut Vec<u8>,
) -> io::Result<([usize; 3], &'a [u8])> {
    let size = word(raw)? as usize;
    let start = word(raw)? as usize;
    let length = word(raw)? as usize;
    let offset = word(raw)? as usize;
    let words = word(raw)? as usize;
    let positions = word(raw)? as usize;
    let end = word(raw)? as usize;
    let count = word(raw)? as usize;
    let (page, runs) = take(raw, size)?.split_at_checked(end).ok_or_else(invalid)?;
    let prefix = page.get(..offset).ok_or_else(invalid)?;
    let layout = prefix.get(start..start + length).ok_or_else(invalid)?;
    let edits = take(raw, count * 20)?;
    output.extend_from_slice(prefix);
    let offsets = repaint::repaint(page, layout, offset, words, positions, edits, output)?;
    Ok((offsets, runs))
}

pub fn pack(mut raw: &[u8], output: &mut Vec<u8>) -> io::Result<u32> {
    let mut adjustment = 0;
    while !raw.is_empty() {
        let size = word(&mut raw)?;
        let json_size = word(&mut raw)? as usize;
        if size & 0x8000_0000 == 0 {
            // The shared dictionary also contains course and shader pages.
            output.extend_from_slice(&size.to_le_bytes());
            output.extend_from_slice(&(json_size as u32).to_le_bytes());
            output.extend_from_slice(take(&mut raw, size as usize + json_size)?);
            continue;
        }
        let header = output.len();
        output.extend_from_slice(&[0; 8]);
        let base = output.len();
        let (offsets, runs, commands, start) = if size == u32::MAX {
            let (offsets, runs) = repaint_page(&mut raw, output)?;
            (Some(offsets), runs, &[][..], 0)
        } else {
            let size = (size & 0x7fff_ffff) as usize;
            let n = word(&mut raw)? as usize;
            let columns = word(&mut raw)? as usize;
            let start = word(&mut raw)? as usize;
            let commands = take(&mut raw, n * 12)?;
            let (prefix, runs) = take(&mut raw, size)?
                .split_at_checked(start)
                .ok_or_else(invalid)?;
            let instances = take(&mut raw, columns)?;
            output.extend_from_slice(prefix);
            let offsets = if instances.is_empty() {
                None
            } else {
                Some(instances::pack(instances, output)?)
            };
            (offsets, runs, commands, start)
        };
        let json = take(&mut raw, json_size)?;
        let end = output.len() - base;
        output.extend_from_slice(runs);
        let meta = output.len();
        if let Some([_, words, positions]) = offsets {
            adjustment += self::offsets(json, words - base, positions - base, end, output)?;
        } else {
            output.extend_from_slice(json);
        }
        let length = u32::try_from(meta - base).map_err(|_| invalid())?;
        let text = u32::try_from(output.len() - meta).map_err(|_| invalid())?;
        output[header..base - 4].copy_from_slice(&length.to_le_bytes());
        output[base - 4..base].copy_from_slice(&text.to_le_bytes());
        let (data, json) = output[base..].split_at_mut(meta - base);
        encode(&mut data[..start], commands, json)?;
    }
    Ok(adjustment)
}
