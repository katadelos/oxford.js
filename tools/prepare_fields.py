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
        # Cull parcels entirely outside the rotated terrain mesh.
        east, south = metres.T - [[336], [326]]
        angle = np.arctan2(0.235, 0.972)
        x = east * np.cos(angle) - south * np.sin(angle) - 83
        z = east * np.sin(angle) + south * np.cos(angle) + 58
        if x.max() < -6200 or x.min() > 5800 or z.max() < -5600 or z.min() > 6400:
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
    return atlas
