// Preserve the ordering of survey samples, including palette ties. Only the
// local compiler protocol carries uncompressed runs. The hosted format is
// shared with the existing ground, road and planting readers.
use std::collections::HashMap;
use std::io::{self, Read, Write};
use std::thread;

const LIMIT: usize = u16::MAX as usize;

#[derive(Clone, Copy, PartialEq)]
enum Kind {
    Detail,
    Overview,
    Directory,
    Road,
    Mask,
}

fn pad(out: &mut Vec<u8>) {
    out.resize(out.len().next_multiple_of(4), 0);
}

// The lower nine bits hold growth. Distinguish seasonal field colours
// from equally high unmodified thatch on the directory page.
fn pack(runs: &[(u64, u8)], kind: Kind, length: usize) -> Vec<u8> {
    let mut lookup = HashMap::<u64, usize>::new();
    let mut entries = Vec::new();
    let mut counts = Vec::new();
    let mut ids = Vec::with_capacity(runs.len());
    for &(value, _) in runs {
        let id = *lookup.entry(value).or_insert_with(|| {
            entries.push(value);
            counts.push(0usize);
            entries.len() - 1
        });
        counts[id] += 1;
        ids.push(id);
    }
    let mut palette: Vec<_> = (0..entries.len()).collect();
    // Only frequency ties at the palette boundary affect selection.
    // The one-byte road mask keeps its entire frequency ordering.
    if palette.len() > LIMIT || kind == Kind::Mask {
        palette.sort_by_key(|&i| std::cmp::Reverse(counts[i]));
        palette.truncate(LIMIT);
    }
    if kind != Kind::Mask {
        palette.sort_unstable_by_key(|&i| (entries[i] & 511, entries[i]));
    }
    let mut codes = vec![u16::MAX; entries.len()];
    for (index, &id) in palette.iter().enumerate() {
        codes[id] = index as u16;
    }
    let mut out = Vec::with_capacity(12 + runs.len() * 3 + palette.len() * 6);
    out.extend((length as u32).to_le_bytes());
    out.extend((runs.len() as u32).to_le_bytes());
    out.extend([0; 4]);
    out.extend(runs.iter().map(|r| r.1));
    pad(&mut out);
    let first = out.len();
    if kind == Kind::Detail {
        out.resize(first + 2 * runs.len(), 0);
    }
    for (i, id) in ids.into_iter().enumerate() {
        let code = codes[id];
        if code == u16::MAX {
            palette.push(id);
        }
        match kind {
            // Give the slowly changing upper bytes their own deflate context.
            Kind::Detail => {
                out[first + i] = code as u8;
                out[first + runs.len() + i] = (code >> 8) as u8;
            }
            Kind::Mask => out.push(code as u8),
            _ => out.extend(code.to_le_bytes()),
        }
    }
    pad(&mut out);
    let n = palette.len();
    out[8..12].copy_from_slice(&(n as u32).to_le_bytes());
    if kind == Kind::Mask {
        out.extend(palette.iter().map(|&i| (entries[i] >> 9) as u8));
    } else {
        // Palette residues follow the preceding colour. Literal residues
        // use this pixel's green and alpha without any cross-channel carry.
        let start = out.len();
        out.resize(start + n * 4, 0);
        let mut previous = [0; 4];
        for (i, &id) in palette.iter().enumerate() {
            let rgba = ((entries[id] >> 9) as u32).to_le_bytes();
            let predictor = if i < LIMIT {
                previous
            } else {
                [rgba[1], rgba[3] >> 1, rgba[1] >> 1, 0]
            };
            for j in 0..4 {
                out[start + j * n + i] = rgba[j].wrapping_sub(predictor[j]);
            }
            previous = rgba;
        }
        if kind != Kind::Road {
            for id in palette {
                out.extend(((entries[id] & 511) as u16).to_le_bytes());
            }
        }
    }
    pad(&mut out);
    out
}

fn read_word(input: &mut impl Read) -> io::Result<usize> {
    let mut word = [0; 4];
    input.read_exact(&mut word)?;
    Ok(u32::from_le_bytes(word) as usize)
}

fn invalid() -> io::Error {
    io::Error::other("Invalid ground page dimensions")
}

struct Page {
    layers: Vec<usize>,
    runs: Vec<(u64, u8)>,
    length: usize,
}

impl Page {
    fn read(input: &mut impl Read, kind: Kind, side: usize) -> io::Result<Self> {
        let length = read_word(input)?;
        let count = read_word(input)?;
        let layers = read_word(input)?;
        if count > length
            || length > 16 * 1024 * 1024
            || layers > 64
            || kind == Kind::Detail && length != layers * side * side
        {
            return Err(invalid());
        }
        let layers = (0..layers)
            .map(|_| read_word(input))
            .collect::<io::Result<_>>()?;
        let mut bytes = vec![0; count * 6];
        input.read_exact(&mut bytes)?;
        let mut runs = Vec::with_capacity(count);
        let mut total = 0;
        for row in bytes.chunks_exact(6) {
            let rgba = u32::from_le_bytes(row[..4].try_into().unwrap());
            let mut tag = row[4] as u64;
            if kind == Kind::Detail && (192..255).contains(&tag) {
                tag += 256
            }
            runs.push((((rgba as u64) << 9) | tag, row[5]));
            total += row[5] as usize;
        }
        if total != length {
            return Err(invalid());
        }
        Ok(Self {
            layers,
            runs,
            length,
        })
    }

    // Only expand one 128 m layer at a time. Average the premultiplied
    // channels, keeping the crop at the centre sample of each 4x4 square.
    fn shrink(&self, side: usize) -> Vec<(usize, Vec<u64>)> {
        if self.layers.is_empty() {
            return Vec::new();
        }
        let mut samples = self
            .runs
            .iter()
            .flat_map(|&(value, run)| std::iter::repeat_n(value, run as usize));
        let mut image = vec![0u64; side * side];
        let mut planes = Vec::with_capacity(self.layers.len());
        for &layer in &self.layers {
            for p in &mut image {
                *p = samples.next().unwrap()
            }
            let mut small = Vec::with_capacity(side * side / 16);
            for y in (0..side).step_by(4) {
                for x in (0..side).step_by(4) {
                    let index = y * side + x;
                    let mut sum = [8u32; 4];
                    for row in 0..4 {
                        let start = index + row * side;
                        for &pixel in &image[start..start + 4] {
                            let rgba = ((pixel >> 9) as u32).to_le_bytes();
                            for c in 0..4 {
                                sum[c] += rgba[c] as u32
                            }
                        }
                    }
                    let tone = u32::from_le_bytes(sum.map(|v| (v >> 4) as u8));
                    small.push(((tone as u64) << 9) | (image[index + 2 * side + 2] & 511));
                }
            }
            planes.push((layer, small));
        }
        planes
    }
}

fn overview(band: &[u64]) -> Vec<u8> {
    let mut runs = Vec::new();
    let mut i = 0;
    while i < band.len() {
        let start = i;
        i += 1;
        while i < band.len() && i - start < 255 && band[i] == band[start] {
            i += 1
        }
        runs.push((band[start], (i - start) as u8));
    }
    pack(&runs, Kind::Overview, band.len())
}

pub fn compile() -> io::Result<()> {
    let mut input = io::BufReader::new(io::stdin().lock());
    let mut output = io::BufWriter::new(io::stdout().lock());
    let side = read_word(&mut input)?;
    let pages = read_word(&mut input)?;
    let bands = read_word(&mut input)?;
    let count = read_word(&mut input)?;
    if side > 512 || side % 4 != 0 || pages != 64 || bands > 1024 || count == 0 || count > 8192 {
        return Err(invalid());
    }
    let small = side / 4;
    let mut atlas = vec![vec![0u64; pages * small * small]; bands];
    let workers = thread::available_parallelism()?.get().min(4);
    // Keep at most one batch in memory. Write full-size pages in directory
    // order, then the overview bands and finally the directory itself.
    for first in (0..count - 1).step_by(workers) {
        thread::scope(|scope| -> io::Result<()> {
            let mut jobs = Vec::new();
            for _ in first..(first + workers).min(count - 1) {
                let kind = if side == 0 { Kind::Road } else { Kind::Detail };
                let page = Page::read(&mut input, kind, side)?;
                jobs.push(
                    scope.spawn(move || (pack(&page.runs, kind, page.length), page.shrink(side))),
                );
            }
            for job in jobs {
                let (bytes, reduced) = job.join().unwrap();
                output.write_all(&bytes)?;
                for (id, plane) in reduced {
                    let band = atlas.get_mut(id / pages).ok_or_else(invalid)?;
                    let cell = id % pages;
                    let at = cell / 4 * side * small + cell % 4 * small;
                    for (j, row) in plane.chunks_exact(small).enumerate() {
                        let start = at + j * side;
                        band[start..start + small].copy_from_slice(row);
                    }
                }
            }
            Ok(())
        })?;
    }
    let kind = if side == 0 {
        Kind::Mask
    } else {
        Kind::Directory
    };
    let header = Page::read(&mut input, kind, side)?;
    for band in atlas {
        output.write_all(&overview(&band))?;
    }
    output.write_all(&pack(&header.runs, kind, header.length))?;
    output.flush()
}
