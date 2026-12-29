// Float32Delta keeps one code per coordinate, followed by the literal
// stream. Leave the source untouched if the literals exceed its footprint.
pub fn positions(bytes: &mut [u8]) -> bool {
    let n = bytes.len() / 4;
    if n < 192 || bytes.len() % 4 != 0 {
        return false;
    }
    // A literal always writes a full word. Its unused high bytes are zero
    // and the next literal overwrites them. Reserve room at the final word.
    let mut packed = vec![0u8; bytes.len() + 3];
    let mut code = 0;
    let mut pos = n;
    let mut recent = [0u32; 256];
    for axis in 0..3 {
        let mut slots = [0u32; 2048];
        let mut next = 1u32;
        let mut previous = 0;
        for word in bytes[4 * axis..].chunks_exact(4).step_by(3) {
            let x = u32::from_le_bytes(word.try_into().unwrap());
            let key = (x.wrapping_mul(0x9e37_79b1) >> 21) as usize;
            let last = slots[key];
            if last != 0 && next - last <= 252 && recent[last as usize & 255] == x {
                packed[code] = (next - last - 1) as u8;
            } else {
                recent[next as usize & 255] = x;
                slots[key] = next;
                next += 1;
                // Zigzag the wrapping difference of the bit patterns, not
                // a floating point subtraction. Only literals advance it.
                let delta = x.wrapping_sub(previous) as i32;
                previous = x;
                let value = ((delta << 1) ^ (delta >> 31)) as u32;
                let size = (4 - value.leading_zeros() / 8).max(1);
                if pos + size as usize > bytes.len() {
                    return false;
                }
                packed[code] = 251 + size as u8;
                packed[pos..pos + 4].copy_from_slice(&value.to_le_bytes());
                pos += size as usize;
            }
            code += 1;
        }
    }
    bytes.copy_from_slice(&packed[..bytes.len()]);
    true
}

// Float32Bytes separates the four byte planes without interpreting the
// floats, preserving sign bits and payloads exactly.
pub fn normals(bytes: &mut [u8]) {
    let mut planes = Vec::with_capacity(bytes.len());
    for lane in 0..4 {
        planes.extend(bytes.chunks_exact(4).map(|word| word[lane]));
    }
    bytes.copy_from_slice(&planes);
}
