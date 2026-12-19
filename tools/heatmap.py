"""Build an offline Oxford modelling and OS footprint viewer."""

import argparse
import base64
import json
from pathlib import Path

import cv2
import numpy as np

import subprocess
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


def build(data):
    # Match streets and sheet joins in the same BNG frame, half-metre pixels.
    pieces = {(x, z): (n, k) for x, z, n, k in data["cells"]}
    polygons = [np.array(p) for p in data["outlines"] if all(None not in xy for xy in p)]
    points = np.vstack(polygons)
    plates = [p for p in data["plates"] if p[0] not in ("wide", "vale", "woodstock", "kidlington")]
    bounds = [(x, z, x + w, z + h) for _, x, z, w, h in plates]
    bounds.extend((x * 25, z * 25, x * 25 + 25, z * 25 + 25) for x, z in pieces)
    bounds.append((*points.min(0), *points.max(0)))
    origin = np.floor(np.min(bounds, 0)[:2] / 25).astype(int) * 25
    size = np.ceil((np.max(bounds, 0)[2:] - origin) / 25).astype(int) * 25
    model = np.zeros(tuple(size[::-1] * 2), "uint8")
    for p in polygons:
        rasterise(model, (p - origin) * 2)
    survey = np.zeros_like(model)
    known = np.zeros_like(model)
    unresolved = np.zeros_like(model)
    images = []
    for key, x, z, w, h in plates:
        image, mask, valid, unsure = plate_masks(key, x, z, w, h)
        i, j = 2 * ([x, z] - origin)
        survey[j : j + 2 * h, i : i + 2 * w] = mask
        known[j : j + 2 * h, i : i + 2 * w] = valid
        unresolved[j : j + 2 * h, i : i + 2 * w] = unsure
        images.append([x, z, w, h, encode(image, ".webp", [cv2.IMWRITE_WEBP_QUALITY, 65])])
        if key == "college":
            a, b, A, B = native_crop()
            k = oxnative.PPM
            crop = oxnative.load()[k:-k, k:-k]
            images.append([a, b, A-a, B-b, encode(crop, ".webp", [cv2.IMWRITE_WEBP_QUALITY, 95])])

    def totals(arr):
        return arr.reshape(size[1] // 25, 50, size[0] // 25, 50).sum((1, 3), dtype=np.int32)

    # Keep the full model inventory in cells beyond the mapped extent.
    # Only cells entirely on the map can receive a match score.
    area, reference, overlap, covered = map(totals, [model & ~unresolved, survey, model & survey, known])
    excluded = totals(unresolved)
    # Compare across cell boundaries. A pixel counts as a definite discrepancy
    # only if the other mask is absent throughout its 1 m disc. Avoid scoring
    # margins where that search would extend outside the survey.
    missing, excess, interior = discrepancies(model, survey, known)
    gaps, extra, complete = map(totals, (missing, excess, interior))
    # Exclusion for weak ink is local. Still reject incomplete sheet edges.
    full = totals(interior_mask(known | unresolved))
    cells = []
    # A box has twelve edges. Use retained custom creases as fractional
    # pieces so a bespoke dome contributes even without instanced boxes.
    edges = np.asarray(data["edges"], dtype="<f4").reshape(-1, 6)
    midpoints = np.floor((edges[:, :2] + edges[:, 3:5]) / 50).astype(int)
    indices, counts = np.unique(midpoints, axis=0, return_counts=True)
    creases = dict(zip(map(tuple, indices), map(int, counts)))
    for j, i in np.ndindex(area.shape):
        x, z = map(int, origin // 25 + [i, j])
        n, k = pieces.get((x, z), (0, 0))
        m, s, o = map(int, (area[j, i], reference[j, i], overlap[j, i]))
        detail = creases.get((x, z), 0)
        if not n and not detail and max(m, s) < 40 and not excluded[j, i]:
            continue
        score = n + 3 * k + round(detail / 12)
        unknown = int(excluded[j, i])
        enough = covered[j, i] + unknown == 2500 and covered[j, i] >= 2000
        match = round(200 * o / (m + s)) if enough and max(m, s) >= 40 else None
        comparable = match is not None and full[j, i] == 2500 and complete[j, i] > 0
        cells.append([x, z, score, match, n, k, m / 4, s / 4, o / 4, detail,
                      gaps[j, i] / 4 if comparable else None,
                      extra[j, i] / 4 if comparable else None])
        if unknown or (comparable and complete[j, i] < 2500):
            cells[-1].extend([unknown / 4, int(complete[j, i]) / 4])
    print(
        len(cells),
        "cells,",
        sum(c[3] is not None for c in cells),
        "shape scores,",
        sum(c[4] for c in cells),
        "pieces",
    )
    # Embed compact lossless mask tiles for visual verification of both sides.
    tiles = []
    for j in range(0, len(model), 1024):
        for i in range(0, model.shape[1], 1024):
            a = model[j : j + 1024, i : i + 1024]
            b = survey[j : j + 1024, i : i + 1024]
            uncertain = unresolved[j : j + 1024, i : i + 1024] != 0
            if not (a.any() or b.any() or uncertain.any()):
                continue
            region = np.s_[j : j + 1024, i : i + 1024]
            gap, over = missing[region], excess[region]
            rgba = np.dstack([a * 240, (a & b) * 150, b * 250, (a | b) * known[region] * 190])
            errors = np.dstack([over * 240, over * 139 + gap * 54, gap * 238, (gap | over) * 235])
            # PNG encoder uses BGRA. Amber means neither building nor clear ground.
            rgba[uncertain] = errors[uncertain] = [0, 170, 245, 176]
            tiles.append(
                [
                    int(origin[0] + i // 2),
                    int(origin[1] + j // 2),
                    a.shape[1] / 2,
                    a.shape[0] / 2,
                    encode(rgba, ".png"),
                    encode(errors, ".png"),
                ]
            )
    # Keep the standalone atlas compact. Largest faces come first so a
    # distant view can stop before projecting small architectural details.
    wire = np.asarray(data["wire"], dtype="<f4").reshape(-1, 13)
    lengths = np.linalg.norm(wire[:, 4:].reshape(-1, 3, 3), axis=2)
    sizes = np.sort(lengths, axis=1)[:, 1:].prod(axis=1)
    packed = np.column_stack([sizes, wire])[np.argsort(-sizes)]
    print(len(wire), "wireframe elements")
    return dict(cells=cells, images=images, tiles=tiles, places=data["places"],
                edges=base64.b64encode(edges.tobytes()).decode(),
                wire=base64.b64encode(packed.tobytes()).decode())


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--geometry", type=Path)
    parser.add_argument("-o", "--output", type=Path, default=ROOT / "dist/heatmap.html")
    args = parser.parse_args()
    source = (
        args.geometry.read_text()
        if args.geometry
        else subprocess.check_output(["node", "tools/lint-pavements.cjs", "--complexity"], cwd=ROOT)
    )
    result = build(json.loads(source))
    html = Path(__file__).with_name("heatmap.html").read_text()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(
        html.replace("/*DATA*/", json.dumps(result, separators=(",", ":")).replace("</", "<\\/"))
    )
    print(args.output.resolve())
