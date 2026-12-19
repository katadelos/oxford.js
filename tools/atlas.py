"""Prepare map-only atlas layers independently of the scene."""

import base64
from concurrent.futures import ThreadPoolExecutor
from hashlib import blake2b
import os
from pathlib import Path
from tempfile import NamedTemporaryFile

import cv2
import numpy as np

from paths import MAPS, ROOT
import oxhatch
import oxnative
import oxreference

CACHE = ROOT / ".cache/oxford/atlas"
WORKERS = min(4, os.cpu_count() or 1)
# Match the agent CLI. Overview mosaics are for navigation. In particular
# Windrush alone would contribute 784 million low-resolution samples.
OVERVIEWS = {"wide", "windrush", "vale", "woodstock", "kidlington"}


def prepare(plate):
    key, x, z, w, h = plate
    path = CACHE / (key + ".npz")
    # CI checkouts have fresh timestamps. Make each sheet portable across
    # builds without invalidating the others when an inset moves.
    files = [Path(__file__), Path(oxreference.__file__), Path(oxhatch.__file__), MAPS / (key + ".webp")]
    if key == "college":
        files += [Path(oxnative.__file__), oxnative.PATH]
    stamp = blake2b(str(plate).encode(), digest_size=16)
    for source in files:
        stamp.update(source.read_bytes())
    if path.exists():
        with np.load(path) as cache:
            if cache["stamp"] == stamp.hexdigest():
                return path, False

    image, mask, known, unsure = oxreference.plate_masks(*plate)
    webp = cv2.imencode(".webp", image, [cv2.IMWRITE_WEBP_QUALITY, 65])[1]
    # Two bits per half-metre sample, row-addressable for tile crops.
    # Low and high planes give outside=0, clear=1, building=2, unknown=3.
    low = np.packbits((known ^ mask) | unsure, axis=1)
    high = np.packbits(mask | unsure, axis=1)
    with NamedTemporaryFile(dir=CACHE, delete=False) as temp:
        np.savez_compressed(temp, stamp=stamp.hexdigest(), low=low, high=high, webp=webp)
    Path(temp.name).replace(path)
    return path, True


def references(plates):
    CACHE.mkdir(parents=True, exist_ok=True)
    plates = [p for p in plates if p[0] not in OVERVIEWS]
    # Parallelise across sheets, not also within each filter or component scan.
    cv2.setNumThreads(1)
    with ThreadPoolExecutor(WORKERS) as pool:
        sources = list(pool.map(prepare, plates))
    print(f"{len(plates)} OS sheets, {sum(changed for _, changed in sources)} rebuilt", flush=True)
    layers, images = [], []
    for (_, x, z, w, h), (path, _) in zip(plates, sources):
        with np.load(path) as cache:
            images.append([x, z, w, h, base64.b64encode(cache["webp"]).decode()])
            layers.append((2*x, 2*z, 2*w, 2*h, cache["low"], cache["high"]))
    return layers, images


def engine():
    import ctypes
    import subprocess
    from tempfile import TemporaryDirectory

    source = Path(__file__).with_suffix(".cpp")
    binary = CACHE.parent / "atlas.so"
    if not binary.exists() or binary.stat().st_mtime_ns < source.stat().st_mtime_ns:
        binary.parent.mkdir(parents=True, exist_ok=True)
        with TemporaryDirectory(dir=binary.parent) as tmp:
            out = Path(tmp) / "atlas.so"
            subprocess.run(["c++", "-std=c++17", "-O3", "-ffp-contract=off", "-fPIC", "-shared",
                            source, "-o", out], check=True)
            out.replace(binary)
    compare = ctypes.CDLL(str(binary)).compare
    image = np.ctypeslib.ndpointer(np.uint8, 2, flags="C_CONTIGUOUS")
    compare.argtypes = [ctypes.c_int, image, np.ctypeslib.ndpointer(np.float64, 2, flags="C_CONTIGUOUS"),
                        np.ctypeslib.ndpointer(np.int32, 1, flags="C_CONTIGUOUS"), ctypes.c_int,
                        np.ctypeslib.ndpointer(np.int32, 3, flags="C_CONTIGUOUS"), image, image]
    compare.restype = None
    return compare


# Work in whole 25 m cells. Both layers share the same transparent background
# and unresolved ink. Use indexed PNGs so the browser can still draw them
# directly, with the original colours and alpha.
SIDE = 1000
CELLS = SIDE // 50
OVERLAY = [0, 0, 0, 0, 0, 240, 250, 0, 0, 250, 150, 240, 245, 170, 0]
ERRORS = [0, 0, 0, 0, 139, 240, 238, 54, 0, 0, 0, 0, 245, 170, 0]


def png(indices, palette, alpha):
    from io import BytesIO
    from PIL import Image

    image = Image.fromarray(indices)
    image.putpalette(palette)
    out = BytesIO()
    image.save(out, format="PNG", bits=4, compress_level=1, transparency=bytes([0, alpha, alpha, alpha, 176]))
    return base64.b64encode(out.getbuffer()).decode()


def squares(left, top, right, bottom):
    for j in range(top // SIDE, (bottom-1) // SIDE + 1):
        for i in range(left // SIDE, (right-1) // SIDE + 1):
            yield i, j


def crop(layers, x, z):
    # Later plates overwrite earlier ones, even in clipped-out portions.
    # Read two extra pixels across every boundary for the full 1 m disc.
    field = np.zeros((SIDE+4, SIDE+4), "B")
    for a, b, w, h, low, high in layers:
        l, t = max(x, a), max(z, b)
        r, u = min(x+SIDE+4, a+w), min(z+SIDE+4, b+h)
        if r <= l or u <= t:
            continue
        src = np.s_[t-b:u-b, (l-a)//8:(r-a+7)//8]
        offset = (l-a) % 8
        dst = field[t-z:u-z, l-x:r-x]
        dst[:] = np.unpackbits(high[src], axis=1)[:, offset:offset+r-l]
        dst *= 2
        dst += np.unpackbits(low[src], axis=1)[:, offset:offset+r-l]
    return field


def compare_tiles(outlines, layers, pieces, creases):
    from collections import defaultdict
    import math

    compare = engine()
    plots = defaultdict(list)
    jobs = set()
    for a, b, w, h, *_ in layers:
        jobs.update(squares(a, b, a+w, b+h))
    for polygon in outlines:
        if len(polygon) < 3:
            continue
        points = np.asarray(polygon, dtype=float) * 2
        if not np.isfinite(points).all():
            continue
        x, z = points.min(axis=0)
        u, v = points.max(axis=0)
        for key in squares(math.floor(x)-2, math.floor(z)-2, math.ceil(u)+2, math.ceil(v)+2):
            plots[key].append(points)
    jobs.update(plots)

    def process(key):
        i, j = key
        x, z = i*SIDE-2, j*SIDE-2
        field = crop(layers, x, z)
        polygons = plots.get(key, ())
        points = np.concatenate(polygons) - [x, z] if polygons else np.empty((0, 2))
        ends = np.cumsum([0, *map(len, polygons)], dtype=np.int32)
        totals = np.zeros((CELLS, CELLS, 9), dtype=np.int32)
        overlay = np.empty((SIDE, SIDE), "B")
        errors = np.zeros_like(overlay)
        compare(SIDE, field, points, ends, len(polygons), totals, overlay, errors)
        rows = []
        for v, u in zip(*np.nonzero(totals[:, :, 0] | totals[:, :, 1] | totals[:, :, 4])):
            rows.append(((i*CELLS+int(u), j*CELLS+int(v)), totals[v, u].tolist()))
        tile = None
        if overlay.any():
            span = SIDE // 2
            tile = [i*span, j*span, span, span, png(overlay, OVERLAY, 190), png(errors, ERRORS, 235)]
        return rows, tile

    # Inventory also includes isolated mesh details well beyond the sheets.
    counts = dict.fromkeys(pieces.keys() | creases.keys(), (0,)*9)
    tiles = []
    with ThreadPoolExecutor(WORKERS) as pool:
        for rows, tile in pool.map(process, sorted(jobs)):
            counts.update(rows)
            if tile:
                tiles.append(tile)
    cells = []
    for x, z in sorted(counts, key=lambda key: (key[1], key[0])):
        m, s, o, covered, unknown, gaps, extra, complete, full = counts[x, z]
        n, k = pieces.get((x, z), (0, 0))
        detail = creases.get((x, z), 0)
        if not n and not detail and max(m, s) < 40 and not unknown:
            continue
        score = n + 3*k + round(detail/12)
        enough = covered + unknown == 2500 and covered >= 2000
        match = round(200*o/(m+s)) if enough and max(m, s) >= 40 else None
        comparable = match is not None and full == 2500 and complete > 0
        cells.append([x, z, score, match, n, k, m/4, s/4, o/4, detail,
                      gaps/4 if comparable else None, extra/4 if comparable else None])
        if unknown or (comparable and complete < 2500):
            cells[-1].extend([unknown/4, complete/4])
    return cells, tiles
