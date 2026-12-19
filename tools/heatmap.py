"""Build an offline Oxford modelling and OS footprint viewer."""

import argparse
import base64
import json
from pathlib import Path
import subprocess

import cv2
import numpy as np

from oxsession import browser_env
from paths import ROOT
from oxreference import plate_masks, native_crop
import oxnative


def encode(image, ext, options=()):
    return base64.b64encode(cv2.imencode(ext, image, options)[1]).decode()


def rasterise(model, polygon, *, accumulate=False):
    # Even–odd scanlines through half-metre pixel centres. Filling rounded
    # polygon vertices inclusively adds an extra row to many narrow ranges.
    # Keep a centre exactly on an edge on the same side in a local crop.
    x, y = np.round(polygon.T - 0.5, 9)
    X, Y = np.roll([x, y], 1, axis=1)
    rows = np.arange(max(0, np.ceil(y.min())), min(len(model), np.ceil(y.max())), dtype=int)
    j, i = np.nonzero((rows[:, None] >= y) != (rows[:, None] >= Y))
    cuts = x[i] + (rows[j] - y[i]) * (X[i] - x[i]) / (Y[i] - y[i])
    spans = np.ceil(cuts[np.lexsort((cuts, j))].round(9)).astype(int).reshape(-1, 2)
    for row, (left, right) in zip(rows[j[::2]], spans):
        span = model[row, max(left, 0):max(right, 0)]
        if accumulate:
            span += 1
        else:
            span[:] = 1


# Pixel centres within one metre on the shared 0.5 m grid.
_y, _x = np.ogrid[-2:3, -2:3]
DISC = (_x*_x + _y*_y <= 4).astype("uint8")


def interior_mask(known):
    return cv2.erode(known, DISC, borderValue=0)


def discrepancies(model, survey, known):
    interior = interior_mask(known)
    missing = survey & interior & (1 - cv2.dilate(model, DISC))
    excess = model & interior & (1 - cv2.dilate(survey, DISC))
    return missing, excess, interior


def floats(rows, columns):
    if isinstance(rows, str):
        return np.frombuffer(base64.b64decode(rows), dtype="<f4").reshape(-1, columns)
    return np.asarray(rows, dtype="<f4").reshape(-1, columns)


def build(data):
    import atlas

    layers, images = atlas.references(data["plates"])
    if any(p[0] == "college" for p in data["plates"]):
        a, b, A, B = native_crop()
        k = oxnative.PPM
        crop = oxnative.load()[k:-k, k:-k]
        images.append([a, b, A-a, B-b, encode(crop, ".webp", [cv2.IMWRITE_WEBP_QUALITY, 95])])

    pieces = {(x, z): (n, k) for x, z, n, k in data["cells"]}
    edges = floats(data["edges"], 6)
    midpoints = np.floor((edges[:, :2] + edges[:, 3:5]) / 50).astype(int)
    indices, counts = np.unique(midpoints, axis=0, return_counts=True)
    creases = {(int(x), int(z)): int(n) for (x, z), n in zip(indices, counts)}
    cells, tiles = atlas.compare_tiles(data["outlines"], layers, pieces, creases)
    print(len(cells), "cells,", sum(c[3] is not None for c in cells), "shape scores,",
          sum(c[4] for c in cells), "pieces")
    # Largest faces first, so a distant view can skip fine detail.
    wire = floats(data["wire"], 13)
    lengths = np.linalg.norm(wire[:, 4:].reshape(-1, 3, 3), axis=2)
    sizes = np.sort(lengths, axis=1)[:, 1:].prod(axis=1)
    packed = np.column_stack([sizes, wire])[np.argsort(-sizes)]
    print(len(wire), "wireframe elements")
    return dict(cells=cells, images=images, tiles=tiles, places=data["places"],
                edges=base64.b64encode(edges.tobytes()).decode(),
                wire=base64.b64encode(packed.tobytes()).decode())


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument("--geometry", type=Path)
    modes.add_argument("--city-output", type=Path)
    parser.add_argument("-o", "--output", type=Path, default=ROOT / "dist/heatmap.html")
    args = parser.parse_args()
    if args.geometry:
        result = build(json.loads(args.geometry.read_bytes()))
    else:
        command = ["node", "tools/lint-pavements.cjs", "--atlas"]
        if args.city_output:
            args.city_output.parent.mkdir(parents=True, exist_ok=True)
            command.extend(["--city-output", args.city_output.resolve()])
        # The first record is available before the city checks finish.
        with subprocess.Popen(command, stdout=subprocess.PIPE, cwd=ROOT, env=browser_env()) as export:
            record = export.stdout.readline()
            if not record:
                raise SystemExit("Scene export produced no geometry")
            data = json.loads(record)
            del record
            result = build(data)
        if export.returncode:
            raise SystemExit("City survey failed")

    before, after = Path(__file__).with_name("heatmap.html").read_text().split("/*DATA*/")
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with args.output.open("w", encoding="utf-8") as dest:
        dest.write(before)
        dest.write(json.dumps(result, separators=(",", ":")).replace("</", "<\\/"))
        dest.write(after)
    if not args.city_output:
        print(args.output.resolve())
