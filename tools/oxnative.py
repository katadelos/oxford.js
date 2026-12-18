"""Register the Paradise Square crop against the georeferenced college plate.

OS Oxfordshire XXXIX.3, 25-inch, revised 1898, published 1900.
Reproduced with the permission of the National Library of Scotland.
https://maps.nls.uk/view/106017510 (https://creativecommons.org/licenses/by/4.0/)
The supplied crop is greyscale and resampled into the local BNG frame.
"""

import argparse
import json
from urllib.request import urlopen

import cv2
import numpy as np

from paths import MAPS, ROOT


PATH = MAPS / 'paradise.png'
BOUNDS = (-70, 508, 100, 610)
PPM = 6
SOURCE = 'https://map-view.nls.uk/iiif/2/10601%2F106017510'
# Pixel corners in the corresponding 510 x 306 college crop at 3 px/m.
# Compare the same printed features between scans, never scene geometry.
CONTROLS = {
    'mill yard': (64, 91),
    'school north stair': (190, 112),
    'east terrace': (317, 165),
    'Penson’s north corner': (455, 117),
    'Abbey Place': (100, 242),
    'south court': (276, 253),
    'Penson’s south corner': (439, 262),
}
CHECKS = {
    'rectory': (216, 32),
    'school wing': (211, 168),
    'west terrace': (105, 184),
    'smithy': (417, 108),
    'south terrace': (147, 222),
    'rear lane': (379, 275),
}


def size():
    a, b, A, B = BOUNDS
    return (A-a)*PPM, (B-b)*PPM


def load():
    image = cv2.imread(str(PATH), cv2.IMREAD_GRAYSCALE)
    if image is None or image.shape[::-1] != size():
        raise ValueError(f'Expected {size()} reference at {PATH}')
    return image


def scan():
    cache = ROOT / '.cache/oxford/106017510'
    cache.mkdir(exist_ok=True, parents=True)

    def tile(x, y):
        path = cache / f'{x}-{y}.jpg'
        if not path.exists():
            with urlopen(f'{SOURCE}/{x},{y},512,512/512,/0/default.jpg', timeout=30) as response:
                data = response.read()
            part = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_GRAYSCALE)
            if part is None or part.shape != (512, 512):
                raise ValueError(f'Invalid NLS tile at {x}, {y}')
            path.write_bytes(data)
        return cv2.imread(str(path), cv2.IMREAD_GRAYSCALE)

    return np.block([[tile(x, y) for x in (2560, 3072, 3584)] for y in (512, 1024)])


def tie(plate, image, point, expected, scale):
    # Match an 11 m patch within 4 m of its expected position. Sampling
    # both images at the same scale keeps thick line edges centred.
    x, y = point
    patch = plate[y-16:y+17, x-16:x+17]
    radius = round(16 * scale)
    patch = cv2.resize(patch, (radius*2+1,)*2, interpolation=cv2.INTER_CUBIC)
    search = round(12 * scale)
    origin = np.rint(expected).astype(int) - radius - search
    i, j = origin
    length = (radius + search)*2 + 1
    roi = image[j:j+length, i:i+length]
    scores = cv2.matchTemplate(roi, patch, cv2.TM_CCOEFF_NORMED)
    _, peak, _, (u, v) = cv2.minMaxLoc(scores)
    if peak < .6 or min(u, v) == 0 or max(u, v) == 2*search:
        raise ValueError(f'Unreliable match at {point} ({peak:.2f})')

    def offset(a, b):
        return .5 * (a-b) / (a+b-2*peak) if a+b < 2*peak else 0

    return origin + radius + [
        u + offset(scores[v, u-1], scores[v, u+1]),
        v + offset(scores[v-1, u], scores[v+1, u]),
    ]


def prepare(plate):
    # At 400 dpi, 1:2500 is 6.299 px/m. The tile block starts at
    # scan (2560,512) and the sheet edge is about 42 pixels below it.
    raw = scan()
    target = np.array(list(CONTROLS.values()))
    scale = 400 / 25.4 / 2.5 / 3
    source = np.array([tie(plate, raw, p, [294, 42] + scale*p, scale) for p in target])
    # Fit once across the whole block, preserving straight walls.
    design = np.column_stack([source, np.ones(len(source))])
    transform = np.linalg.lstsq(design, (target+.5)*(PPM/3)-.5, rcond=None)[0].T
    return cv2.warpAffine(raw, transform, size(), flags=cv2.INTER_CUBIC)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--prepare', action='store_true', help='register the original NLS tiles and save the crop')
    args = parser.parse_args()
    a, b, A, B = BOUNDS
    plate = cv2.imread(str(MAPS / 'college.webp'), 0)[(b-300)*3:(B-300)*3, (a+200)*3:(A+200)*3]
    image = prepare(plate) if args.prepare else load()
    errors = {}
    for name, point in CHECKS.items():
        expected = (np.array(point)+.5)*(PPM/3)-.5
        observed = tie(plate, image, point, expected, PPM/3)
        errors[name] = float(np.linalg.norm(observed-expected) / PPM)
    peak = max(errors.values())
    rms = np.sqrt(np.mean(np.square(list(errors.values()))))
    print(json.dumps({
        'bounds': BOUNDS, 'ppm': PPM, 'reference': 'college',
        'holdout_m': {name: round(value, 3) for name, value in errors.items()},
        'max_m': round(peak, 3), 'rms_m': round(float(rms), 3),
    }))
    if peak > .5:
        raise SystemExit('Registration differs by more than one survey pixel (0.5 m)')
    if args.prepare and not cv2.imwrite(str(PATH), image):
        raise SystemExit(f'Could not write {PATH}')


if __name__ == '__main__':
    main()
