// The sparse lattice samples 24 m at 1/3 m. The cell owner records
// which of the two halves survive at a quay, road or confluence.
pub(crate) const SIDE: usize = 73;
pub(crate) type Sample = [u8; 20];
type SectionPoint = [u8; 24];

pub(crate) fn scalar(raw: &[u8], offset: usize) -> f32 {
    f32::from_le_bytes(raw[offset..offset + 4].try_into().unwrap())
}

pub(crate) struct Row<'a> {
    pub(crate) points: &'a [SectionPoint],
    pub(crate) side: i32,
    pub(crate) water: f32,
    pub(crate) station: f32,
}

impl<'a> Row<'a> {
    pub(crate) fn read(data: &mut &'a [u8]) -> Option<Self> {
        let signed = i32::from_le_bytes(data.split_off(..4)?.try_into().ok()?);
        if signed == 0 {
            return Some(Self {
                points: &[],
                side: 0,
                water: 0.,
                station: 0.,
            });
        }
        let width = signed.unsigned_abs() as usize;
        if width < 2 {
            return None;
        }
        let raw = data.split_off(..8)?;
        let water = scalar(raw, 0);
        let station = scalar(raw, 4);
        let points = data.split_off(..width.checked_mul(24)?)?.as_chunks().0;
        Some(Self {
            points,
            side: signed.signum(),
            water,
            station,
        })
    }
}

pub(crate) enum Body<'a> {
    Grid(&'a [Sample]),
    Sections(u32, &'a [u8]),
}

pub(crate) struct Recipe<'a> {
    pub(crate) origin: [f64; 2],
    pub(crate) body: Body<'a>,
}

// Validate the immutable city once without allocating render buffers or
// evaluating any procedural details. Each run owns at least one face.
pub(crate) fn valid_sections(bytes: &[u8]) -> bool {
    let Some(Recipe {
        body: Body::Sections(count, mut data),
        ..
    }) = Recipe::read(bytes)
    else {
        return false;
    };
    let mut last = None;
    let mut length = 0;
    for _ in 0..count {
        let Some(row) = Row::read(&mut data) else {
            return false;
        };
        if row.points.is_empty() {
            if length < 2 {
                return false;
            }
            last = None;
            length = 0;
            continue;
        }
        let key = (row.side, row.points.len());
        if last.is_some_and(|prev| prev != key)
            || !row.water.is_finite()
            || !row.station.is_finite()
            || row.points.iter().any(|p| {
                [0, 4, 8, 12, 16, 20].iter().any(|&i| {
                    let v = scalar(p, i);
                    !v.is_finite() || v.abs() > 100_000.
                })
            })
        {
            return false;
        }
        last = Some(key);
        length += 1;
    }
    data.is_empty() && length >= 2
}

impl<'a> Recipe<'a> {
    pub(crate) fn read(data: &'a [u8]) -> Option<Self> {
        let (header, body) = data.split_at_checked(24)?;
        let kind = u32::from_le_bytes(header[0..4].try_into().ok()?);
        let count = u32::from_le_bytes(header[4..8].try_into().ok()?);
        let x = f64::from_le_bytes(header[8..16].try_into().ok()?);
        let z = f64::from_le_bytes(header[16..24].try_into().ok()?);
        if count == 0 || !x.is_finite() || !z.is_finite() {
            return None;
        }
        let body = match kind {
            1 if count as usize <= SIDE * SIDE && body.len() == count as usize * 20 => {
                Body::Grid(body.as_chunks().0)
            }
            2 if count as usize <= body.len() / 4 => Body::Sections(count, body),
            _ => return None,
        };
        Some(Self {
            origin: [x, z],
            body,
        })
    }
}
