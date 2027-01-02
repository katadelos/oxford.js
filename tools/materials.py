"""Prepare the shared browser textures from assets/materials with tools/requirements.txt."""
from io import BytesIO
import json
from pathlib import Path
import struct

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
LIBRARY = ROOT / 'assets/materials'
SIZE = 1024
EDGE = 16
HALF = SIZE // 2 - EDGE * 2


def read(path, channel, size=SIZE):
    with Image.open(f'{path}-{channel}.jpg') as image:
        image = image.convert('RGB' if channel in ('colour', 'normal') else 'L')
        # UV metres increase upwards. Tangent space normals already use +Y.
        return np.asarray(image.resize((size, size), Image.Resampling.LANCZOS),
                          np.float32)[::-1] / 255


def centre(data, gain=1):
    return gain * (data - data.mean((0, 1)))


def encode(x):
    return np.clip(x * 255 + 128, 0, 255).astype(np.uint8)


def trowel_marks(data):
    # Trowel marks should survive at arm's length, but a broad stain
    # repeated at metre intervals conflicts with runoff from the sills.
    patch = Image.fromarray(np.pad(encode(centre(data)), 96, 'wrap'))
    stain = np.asarray(patch.filter(ImageFilter.GaussianBlur(32)), np.float32)
    return data - .84 * centre(stain[96:-96, 96:-96]) / 255


def scan(path):
    # Preserve the local palette of each workshop. Apply linear variations
    # around that mean, separating the fine value from lower frequency hue.
    srgb = read(path, 'colour')
    rgb = np.where(srgb <= .04045, srgb / 12.92, ((srgb + .055) / 1.055)**2.4)
    rgb /= np.maximum(rgb.mean((0, 1)), .025)
    value = rgb @ np.array([.213, .715, .072], np.float32)
    chroma = rgb - value[:, :, None]
    hue = [np.asarray(Image.fromarray(c).resize((HALF, HALF), Image.Resampling.LANCZOS))
           for c in chroma.transpose(2, 0, 1)]
    rough = read(path, 'rough', HALF)
    height = read(path, 'height')
    # Height files differ in how much of the available range they use.
    # Preserve the order and location of voids, excluding isolated extremes.
    span = max(.085, float(np.percentile(height, 99.5) - np.percentile(height, .5)))
    height = centre(height, .83 / span)
    if path.name == 'Plaster':
        value, height = trowel_marks(value), trowel_marks(height)
    normal = read(path, 'normal') * 2 - 1
    du, dv = (-normal[:, :, :2] / np.maximum(normal[:, :, 2:], .4)).transpose(2, 0, 1)
    # Each channel occupies a separate grey panel. Chroma subsampling
    # must never mix a slope with the neighbouring elevation or pigment.
    image = np.vstack((
        np.hstack((encode(centre(value)), encode(height))),
        np.hstack((encode(centre(du, .5)), encode(centre(dv, .5)))),
        np.hstack([np.pad(encode(centre(c)), EDGE, 'wrap') for c in [*hue, rough]])
    ))
    buf = BytesIO()
    Image.fromarray(image).save(buf, 'WEBP', quality=82, method=5)
    return buf.getvalue()


def main():
    entries = {}
    data = bytearray()
    for directory in ('mineral', 'substrates', 'plants', 'finishes'):
        folder = LIBRARY / directory
        for name, credit in sorted(json.loads((folder / 'credits.json').read_text()).items()):
            if name in entries:
                raise ValueError(name)
            image = scan(folder / name)
            entries[name] = dict(credit, bytes=len(image))
            data.extend(image)
            print(f'{name:12} {str(credit["metres"]):18} {len(image)/1024:.0f} KiB')
    header = json.dumps({'licence': (LIBRARY / 'LICENSE-CC0.txt').read_text(), 'scans': entries},
                        separators=(',', ':')).encode()
    (LIBRARY / 'scans.bin').write_bytes(struct.pack('<I', len(header)) + header + data)
    # Both shaders compile before any materials are decoded. Layer order and
    # physical extent must come from the same catalogue as the packed images.
    layers = ',\n'.join(f'  {name}:{info["metres"]}' for name, info in entries.items())
    (ROOT / 'src/lighting/surfaceCuts.js').write_text(
        '// Physical repeats in metres. Generated with scans.bin by tools/materials.py.\n'
        'export const repeats={\n' + layers + '\n}\n')


if __name__ == '__main__':
    main()
