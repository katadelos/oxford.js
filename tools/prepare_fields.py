"""Recover rural enclosures from NLS OS 25-inch county sheets in the valley grid."""

import json
from urllib.error import HTTPError
from urllib.request import urlopen

import cv2
import numpy as np
from PIL import Image

from paths import DATA
from prepare_wide import control_points, SOURCE, GAPS, project_sheet, ZOOM

SIZE = 10240
SPAN = 16000


def mosaic(cache):
    pixels = control_points(443250, 214000, SPAN, SIZE)

    def tile(xy):
        x, y = xy
        image = Image.new('RGBA', (256, 256))
        for layer in (GAPS, 'oxford', 'berkshire'):
            path = cache / f'{layer}-{ZOOM}-{x}-{y}.png'
            if not path.exists():
                try:
                    with urlopen(f'{SOURCE}/{layer}/{ZOOM}/{x}/{y}.png', timeout=20) as response:
                        path.write_bytes(response.read())
                except HTTPError as error:
                    if error.code == 404:
                        continue
                    raise
            with Image.open(path) as part:
                image.alpha_composite(part.convert('RGBA'))
            if image.getchannel('A').getextrema()[0] == 255:
                break
        if not image.getchannel('A').getextrema()[0]:
            raise ValueError(f'Incomplete field map at {x}, {y}')
        return image.convert('L')

    return project_sheet(pixels, SIZE, 'L', tile)


def in_oxford_crop(metres):
    """The central field survey ends on a rotated terrain cut."""
    east, south = metres.T - [[336], [326]]
    angle = np.arctan2(0.235, 0.972)
    x = east * np.cos(angle) - south * np.sin(angle) - 83
    z = east * np.sin(angle) + south * np.cos(angle) + 58
    return x.max() >= -6200 and x.min() <= 9200 and z.max() >= -5600 and z.min() <= 6400


def field_map(sheet, heights):
    # Isolate fine dark lines against varying paper and scan exposures.
    # Remove detached lettering, bridge small gaps and retract from roads.
    paper = cv2.GaussianBlur(sheet, (21, 21), 5)
    ink = cv2.threshold(cv2.subtract(paper, sheet), 12, 255, cv2.THRESH_BINARY)[1]
    ink = cv2.morphologyEx(ink, cv2.MORPH_CLOSE, np.ones((3, 3), "uint8"))
    _, labels, stats, _ = cv2.connectedComponentsWithStats(ink)
    keep = np.maximum(stats[:, 2], stats[:, 3]) > 19
    keep[0] = False
    open_land = np.where(keep[labels], 0, 255).astype('uint8')
    del labels, ink, paper
    core = cv2.erode(open_land, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    # Discard thin incursions into gardens at open gates.
    core = cv2.morphologyEx(
        core, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13))
    )
    contours, _ = cv2.findContours(core, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    # R is a continuous pasture to stubble to tilth scale, G the furrow
    # bearing and B the field mask. Leave narrow and densely drawn land alone.
    parcels = np.zeros((SIZE, SIZE), 'uint16')
    palette = [(0, 0, 0)]
    boxes = []
    for contour in contours:
        area = -cv2.contourArea(contour, oriented=True)
        if area < 1400 or area > 260000:
            continue
        (x, y), (w, h), angle = cv2.minAreaRect(contour)
        if min(w, h) < 24 or area < w * h * 0.38:
            continue
        a, b = x * SPAN / SIZE - 7750, y * SPAN / SIZE - 7500
        # Oxford, college grounds, the Parks and the northern suburb.
        if (-820 < a < 1490 and -1680 < b < 1320) or (1250 < a < 2280 and -430 < b < 1260):
            continue
        if -500 < a < 750 and -3450 < b < -1600:
            continue
        # A plausible late summer rotation. Favour hay and grazing in the
        # Thames and Cherwell bottoms. OS numbers don't identify crops.
        elevation = heights[int(y * 3200 / SIZE), int(x * 3200 / SIZE)]
        seed = (round(x) * 73856093 ^ round(y) * 19349663) & 0xFFFFFFFF
        chance = min(0.68, max(0, (elevation - 59) * 0.085))
        if any(
            abs(a - east) < 110 and abs(b - south) < 120
            for east, south in [(1550, -1930), (-1530, -608), (-1220, 1870), (1250, 1450)]
        ):
            chance = 0
        if seed % 1000 < chance * 1000:
            colour = 130 + (seed // 1000) % 126
        else:
            colour = 12 + (seed // 1000) % 96
        bearing = round(((angle + (90 if w > h else 0)) % 180) * 255 / 180)
        # Undo the erosion up to the first ink line. A double line still
        # leaves a lane or stream between fields. Close the last half-line
        # on each bank so one shared boundary doesn't become two verges.
        left, top, width, depth = cv2.boundingRect(contour)
        u, v = max(0, left - 7), max(0, top - 7)
        box = np.s_[v : top + depth + 7, u : left + width + 7]
        mask = np.zeros_like(open_land[box])
        cv2.drawContours(mask, [contour], 0, 255, -1, offset=(-u, -v))
        for _ in range(5):
            mask = cv2.dilate(mask, None) & open_land[box]
        mask = cv2.dilate(mask, None)
        parcels[box][mask > 0] = len(palette)
        boxes.append((u, v, box))
        palette.append((colour, bearing, 255))

    # Trace the same restored edges for the geometry and ground texture.
    # Do this per parcel to avoid building full-resolution colour planes.
    edges, crops = [], []
    for index, (u, v, box) in enumerate(boxes, 1):
        outlines, _ = cv2.findContours(
            (parcels[box] == index).astype('uint8'),
            cv2.RETR_EXTERNAL,
            cv2.CHAIN_APPROX_SIMPLE,
            offset=(u, v),
        )
        outline = max(outlines, key=cv2.contourArea)
        points = cv2.approxPolyDP(outline, 2.2, True)[:, 0]
        metres = np.rint((points + 0.5) * SPAN / SIZE - [7750, 7500]).astype(int)
        if not in_oxford_crop(metres):
            continue
        colour, bearing, _ = palette[index]
        if 130 <= colour < 201:
            crops.append([colour, bearing, *metres.flatten().tolist()])
        # A single owner for shared edges. Probe across the surveyed
        # line, retaining both sides where a road lies between them.
        run = []
        for i, (x, y) in enumerate(points):
            a, b = points[i - 1]
            dx, dy = x - a, y - b
            length = np.hypot(dx, dy)
            mx, my = round((x + a) / 2 - dy * 3 / length), round((y + b) / 2 + dx * 3 / length)
            other = int(parcels[my, mx]) if 0 <= mx < SIZE and 0 <= my < SIZE else 0
            if not 0 < other < index and length >= 3:
                if not run:
                    run = metres[i - 1].tolist()
                    edges.append(run)
                run.extend(metres[i].tolist())
            else:
                run = []
    with (DATA / 'fields.js').open('w') as out:
        out.write('// NLS OS 25-inch enclosures. Generated by tools/prepare_fields.py.\n')
        for name, rows in [('boundaries', edges), ('cereals', crops)]:
            out.write(f'export const {name}=[\n')
            for row in rows:
                out.write(json.dumps(row, separators=(',', ':')) + ',\n')
            out.write(']\n')
    # A one-pixel hedge foot (1.56 m) prevents interpolated values
    # between pasture and tilth from reading as a strip of ripe corn.
    near = cv2.erode(parcels, cv2.getStructuringElement(cv2.MORPH_CROSS, (3, 3)))
    fields = np.asarray(palette, 'uint8')[parcels]
    fields[(near > 0) & (near != parcels)] = 0
    return cv2.resize(fields, (3072, 3072), interpolation=cv2.INTER_AREA)


def land_cover(cache, cover, heights):
    cache = cache / 'fields'
    cache.mkdir(exist_ok=True, parents=True)
    sheet = cache / 'valley.png'
    if not sheet.exists():
        mosaic(cache).save(sheet)
    # One sampler shared with town and tree cover to fit WebGL 2 budgets.
    atlas = np.zeros((4096, 3072, 3), 'uint8')
    atlas[:1024, :1024] = cv2.resize(cover, (1024, 1024), interpolation=cv2.INTER_AREA)
    atlas[1024:] = field_map(cv2.imread(str(sheet), 0), heights)[:, :, ::-1]
    # Keep the Windrush crop texture at full resolution. Further south
    # use the field boundaries only, with the terrain's default meadow.
    western_fields('windrush', 14000, (-16000, -8500), (-14500, -5000, 6750, 5000), atlas[:1024, 1024:])
    western_fields('vale', 12000, (-21000, -1500), (-21000, 0, 12000, 10000))
    western_fields('berkshire', 10500, (-9700, 0), (-9700, 0, 7800, 10500))
    return atlas


def western_fields(name, span, origin, bounds, layer=None):
    """Trace rural enclosures within the survey bounds on a square OS mosaic."""
    from paths import MAPS

    sheet = cv2.imread(str(MAPS / f'{name}.webp'), cv2.IMREAD_GRAYSCALE)
    scale = sheet.shape[1] / span
    west, north, width, height = bounds
    paper = cv2.GaussianBlur(sheet, (15, 15), 3)
    ink = cv2.threshold(cv2.subtract(paper, sheet), 7, 255, cv2.THRESH_BINARY)[1]
    ink = cv2.morphologyEx(ink, cv2.MORPH_CLOSE, np.ones((3, 3), 'uint8'))
    _, labels, stats, _ = cv2.connectedComponentsWithStats(ink)
    keep = np.maximum(stats[:, 2], stats[:, 3]) > 15
    keep[0] = False
    land = np.where(keep[labels], 0, 255).astype('uint8')
    core = cv2.erode(land, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    contours, _ = cv2.findContours(core, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    if layer is not None:
        layer.fill(0)
    edges = []
    for contour in contours:
        area = -cv2.contourArea(contour, oriented=True)
        if not 480 < area < 47000:
            continue
        (x, y), (w, h), angle = cv2.minAreaRect(contour)
        if min(w, h) < 13 or area < w * h * .37:
            continue
        # Open up to the original ink without joining across lanes.
        a, b, u, v = cv2.boundingRect(contour)
        if a < 4 or b < 4:
            continue
        box = np.s_[b-4:b+v+4, a-4:a+u+4]
        mask = np.zeros_like(land[box])
        cv2.drawContours(mask, [contour], 0, 255, -1, offset=(4-a, 4-b))
        for _ in range(2):
            mask = cv2.dilate(mask, None) & land[box]
        outlines, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE,
                                      offset=(a-4, b-4))
        points = cv2.approxPolyDP(max(outlines, key=cv2.contourArea), 1.6, True)[:, 0]
        metres = np.rint((points + .5) / scale + origin).astype('int32')
        uv = (metres - [west, north]) / [width, height]
        if uv.min() < 0 or uv.max() > 1:
            continue
        if name == 'vale':
            # Keep standards away from the individually plotted gardens.
            u, v = metres.mean(axis=0)
            if not (1750 < v < 4550 or -15000 < u < -11600 and v < 1750 or
                    -12700 < u < -9100 and v > 4550):
                continue
        if name == 'berkshire':
            # Meet the Vale sheet at the Kingston road. The Oxford crop
            # already owns lines inside its rotated terrain cut (field_map).
            u, v = metres.mean(axis=0)
            if u < (-9000 if 1750 < v < 4550 else -9100) or v < 350 or (v > 7900 and u > -2800):
                continue
            # A contour following the edge of the paper is not a hedge.
            if metres[:, 1].max() >= 10497:
                continue
            if u > -7750 and v < 8500 and in_oxford_crop(metres):
                continue
        if layer is not None:
            # OS does not identify the crop or distinguish every fence from a hedge.
            seed = round(x) * 73856093 ^ round(y) * 19349663
            colour = 20 + seed % 213
            bearing = round(((angle + (90 if w > h else 0)) % 180) * 255 / 180)
            poly = np.rint(uv * [2047, 1023]).astype('int32')
            cv2.fillPoly(layer, [poly], (255, bearing, colour))
            cv2.polylines(layer, [poly], True, (0, 0, 0), 1)
        edges.append(np.vstack([metres, metres[0]]).flatten().tolist())
    with (DATA / f'{name}Boundaries.js').open('w') as out:
        out.write(f'// NLS OS 25-inch {name.title()} mosaic. Inferred hedges from prepare_fields.py.\n')
        out.write(f'export const {name}Boundaries=[\n')
        for edge in edges:
            out.write(json.dumps(edge, separators=(',', ':')) + ',\n')
        out.write(']\n')
