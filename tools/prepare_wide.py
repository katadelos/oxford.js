"""Project the NLS 25-inch sheets onto British National Grid overview squares.

Run python3 prepare_wide.py CACHE with Pillow and PROJ's cs2cs installed.
"""

from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import subprocess
import sys
from urllib.request import urlretrieve

from PIL import Image

from paths import MAPS

SOURCE = "https://mapseries-tilesets.s3.amazonaws.com/25_inch"
GAPS = "25_inch_holes_england"
ZOOM = 16
SIZE = 4096
STEP = 256
# Grid origin SP 51000 06500, offsets a = -2200..2800, b = -2100..2900.
WEST, NORTH = 448800, 208600
SPAN = 5000


def control_points(west=WEST, north=NORTH, span=SPAN, size=SIZE, zoom=ZOOM):
    """Project a mesh so meridian convergence and Mercator scale vary over the sheet."""
    grid = [(x, y) for y in range(0, size + 1, STEP) for x in range(0, size + 1, STEP)]
    coords = ''.join(f'{west+x*span/size} {north-y*span/size}\n' for x, y in grid)
    result = subprocess.run(['cs2cs', '-f', '%.5f', 'EPSG:27700', 'EPSG:3857'],
                            input=coords, capture_output=True, text=True, check=True)
    pixels = {}
    scale = (1 << zoom) * 256
    for key, line in zip(grid, result.stdout.splitlines(), strict=True):
        e, n, _ = map(float, line.split())
        pixels[key] = (scale * (.5 + e/40075016.69), scale * (.5 - n/40075016.69))
    return pixels


# Inclusive tile ranges. At sheet joins both layers have antialiased edges.
# These are the NLS Oxford and England gap layers intersecting this square.
SHEETS = [
    (GAPS, 32537, 21714, 32543, 21715),
    (GAPS, 32532, 21716, 32545, 21721),
    (GAPS, 32543, 21722, 32545, 21727),
    (GAPS, 32532, 21725, 32537, 21727),
    ('oxford', 32532, 21714, 32537, 21716),
    ('oxford', 32543, 21714, 32545, 21716),
    ('oxford', 32532, 21721, 32543, 21725),
    ('oxford', 32537, 21726, 32543, 21727),
]


def tile(cache, x, y):
    image = Image.new('RGBA', (256, 256))
    for layer, left, top, right, bottom in SHEETS:
        if left <= x <= right and top <= y <= bottom:
            path = cache / f'{layer}-{ZOOM}-{x}-{y}.png'
            if not path.exists():
                urlretrieve(f'{SOURCE}/{layer}/{ZOOM}/{x}/{y}.png', path)
            with Image.open(path) as piece:
                image.alpha_composite(piece.convert('RGBA'))
    if not image.getchannel('A').getextrema()[0]:
        raise ValueError(f'Incomplete 25-inch coverage at {x}, {y}')
    return image


def project_sheet(pixels, size, mode, read_tile):
    xs, ys = zip(*pixels.values())
    x0, y0 = int(min(xs)) // 256, int(min(ys)) // 256
    x1, y1 = int(max(xs)) // 256, int(max(ys)) // 256
    source = Image.new(mode, (256*(x1-x0+1), 256*(y1-y0+1)))
    positions = [(x, y) for y in range(y0, y1+1) for x in range(x0, x1+1)]
    with ThreadPoolExecutor(6) as pool:
        images = pool.map(read_tile, positions)
        for (x, y), image in zip(positions, images):
            source.paste(image, (256*(x-x0), 256*(y-y0)))

    def local(x, y):
        u, v = pixels[x, y]
        return u - x0*256, v - y0*256

    mesh = []
    for y in range(0, size, STEP):
        for x in range(0, size, STEP):
            X, Y = x + STEP, y + STEP
            mesh.append(((x, y, X, Y), (*local(x, y), *local(x, Y), *local(X, Y), *local(X, y))))
    return source.transform((size, size), Image.Transform.MESH, mesh, Image.Resampling.BICUBIC)


def main(cache):
    cache.mkdir(parents=True, exist_ok=True)
    sheet = project_sheet(control_points(), SIZE, 'RGB', lambda xy: tile(cache, *xy))
    sheet.save(MAPS / 'wide.webp', quality=92, method=6)


def north_sheet(cache, name, west, north, span, zoom=ZOOM, layers=('oxford', GAPS, 'berkshire')):
    """Resolve the Oxford, Berkshire and England layers across County Series joins."""
    from urllib.error import HTTPError

    def read(pair):
        x, y = pair
        image = Image.new('RGBA', (256, 256))
        for layer in layers:
            path = cache / f'{layer}-{zoom}-{x}-{y}.png'
            if not path.exists():
                try:
                    urlretrieve(f'{SOURCE}/{layer}/{zoom}/{x}/{y}.png', path)
                except HTTPError as error:
                    if error.code == 404:
                        continue
                    raise
            with Image.open(path) as piece:
                image.alpha_composite(piece.convert('RGBA'))
            if image.getchannel('A').getextrema()[0]:
                break
        return image

    sheet = project_sheet(control_points(west, north, span, zoom=zoom), SIZE, 'RGBA', read)
    if name in ('wallingford', 'berkshire'):
        # Tiny pinholes at the county sheet seam. Keep the paper visible.
        paper = Image.new('RGB', sheet.size, (245, 243, 228))
        paper.paste(sheet, mask=sheet.getchannel('A'))
        sheet = paper
    elif sheet.getchannel('A').getextrema()[0] == 0:
        raise ValueError(f'Incomplete coverage of {name}')
    sheet.convert('RGB').save(MAPS / f'{name}.webp', quality=90)

def western_vale(cache):
    # Meet the Burford inset and carry the western edge of the Vale
    # across Tadpole Bridge to the meadows on the Berkshire side.
    north_sheet(cache, 'broadwell', 424300, 211050, 8950, layers=(GAPS, 'oxford', 'gloucestershire'))
    north_sheet(cache, 'tadpole', 429600, 202100, 5100, layers=(GAPS, 'berkshire', 'oxford'))


if __name__ == '__main__':
    cache = Path(sys.argv[1])
    main(cache)
    north_sheet(cache, 'wallingford', 460000, 190000, 1500, zoom=18)
    north_sheet(cache, 'woodstock', 443500, 218000, 5500)
    north_sheet(cache, 'kidlington', 446500, 213500, 5500)
    north_sheet(cache, 'vale', 430000, 208000, 12000, zoom=15)
    fields = cache / 'fields'
    fields.mkdir(exist_ok=True)
    north_sheet(fields, 'berkshire', 441300, 206500, 10500, layers=('berkshire', GAPS, 'oxford'))
    north_sheet(cache, 'windrush', 435000, 215000, 14000, zoom=15)
    western_vale(cache)
    # Overlap by 750 m along the north edge of the Windrush valley insets.
    for name, west in [('wychwood', 424300), ('leafield', 429250), ('ramsden', 434200)]:
        north_sheet(cache, name, west, 218000, 5700, layers=(GAPS, 'oxford'))
