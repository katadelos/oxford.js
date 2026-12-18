"""Measure a surviving roof in survey metres east and south. All levels are m AOD."""

import math
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from earth import angles
from lidar import lidar
from paths import ROOT

CACHE = ROOT / ".cache" / "measure"


def _surfaces(box, folder, offline, refresh):
    """Read an existing pair by its GeoTIFF transform, or fetch shared 128 m tiles."""
    a, b, A, B = box
    if folder:
        layers = []
        for name in ("dtm", "dsm"):
            path = Path(folder) / f"{name}.tif"
            with Image.open(path) as im:
                m = im.tag_v2.get(34264)
                if not m or (m[0], m[1], m[4], m[5]) != (1, 0, 0, -1):
                    raise ValueError(f"Expected a north-up EA 1 m raster in {path}")
                west, top = m[3] - 451000, 206500 - m[7]
                if not (west <= a and top <= b and A <= west + im.width and B <= top + im.height):
                    raise ValueError(f"{path} does not cover survey extent {box} including the margin")
                layers.append(np.asarray(im.crop((a - west, b - top, A - west, B - top))))
        return layers

    size = 128
    layers = np.empty((2, B - b, A - a), dtype=np.float32)
    for x in range(a // size * size, A, size):
        for y in range(b // size * size, B, size):
            tile = CACHE / "lidar" / f"{x}_{y}"
            tile.mkdir(parents=True, exist_ok=True)
            for layer, name in zip(layers, ("dtm", "dsm")):
                path = tile / f"{name}.tif"
                if refresh or not path.exists():
                    if offline:
                        raise FileNotFoundError(f"No cached EA tile at {path}")
                    with tempfile.TemporaryDirectory(dir=tile) as tmp:
                        data = lidar(Path(tmp), name, 451000 + x, 206500 - y, size, size)
                        (Path(tmp) / path.name).replace(path)
                else:
                    data = lidar(tile, name, 451000 + x, 206500 - y, size, size)
                l, t, r, v = max(a, x), max(b, y), min(A, x + size), min(B, y + size)
                layer[t - b : v - b, l - a : r - a] = data[t - y : v - y, l - x : r - x]
    return layers


def earth_reference(polygon, views, level, output, offline=False, refresh=False):
    """Save a labelled reference sheet covering the supplied survey polygon."""
    points = np.asarray(polygon, dtype=float)
    output = Path(output)
    output.parent.mkdir(parents=True, exist_ok=True)
    # Snap the camera and span, so nearby edits can reuse the labelled sheet.
    if points.ndim != 2 or points.shape[1] != 2 or not len(points) or not np.isfinite(points).all():
        raise ValueError("Expected a list of finite [east, south] points")
    a, b = np.rint((points.min(axis=0) + points.max(axis=0)) / 10).astype(int) * 5
    span = 10 * math.ceil((2 * np.max(np.linalg.norm(points - [a, b], axis=1)) + 12) / 10)
    if span > 500 or level not in range(17, 23):
        raise ValueError("Earth requires a span up to 500 m and level 17–22")
    labels = []
    for view in views or ("0:90", "90:30", "270:30"):
        az, el = angles(view) if isinstance(view, str) else angles("%s:%s" % tuple(view))
        labels.append(f"{az:g}:{el:g}")
    if len(labels) > 8:
        raise ValueError("At most eight Earth views")
    key = "_".join(labels).replace(":", "-")
    cache = CACHE / "earth" / f"{a}_{b}_{span}_{level}_{key}.png"
    if refresh or not cache.exists():
        if offline:
            raise FileNotFoundError(f"No cached Earth view at {cache}")
        cache.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=cache.parent) as tmp:
            target = Path(tmp) / "earth.png"
            subprocess.run(
                [
                    sys.executable,
                    Path(__file__).with_name("earth.py"),
                    "--at",
                    str(a),
                    str(b),
                    "--span",
                    str(span),
                    "--size",
                    "960",
                    "960",
                    "--level",
                    str(level),
                    "--views",
                    *labels,
                    "-o",
                    target,
                ],
                stdout=subprocess.DEVNULL,
                check=True,
            )
            target.replace(cache)
    shutil.copyfile(cache, output)
    return {"at": [int(a), int(b)], "span_m": span, "views": labels, "level": level}


def _profile(coords, heights, axis):
    """Pool parallel 1 m sections. Isolated chimney pots rarely dominate a median."""
    across = np.array([-axis[1], axis[0]])
    offsets = coords @ across
    low = offsets.min()
    bins = np.rint(offsets - low).astype(int)
    order = np.argsort(bins)
    indices, starts = np.unique(bins[order], return_index=True)
    distance = low + indices
    z = np.array([float(np.median(group)) for group in np.split(heights[order], starts[1:])])
    peak = np.argmax(z)
    # Prefer a section with two rising flanks to one along the ridge.
    relief = min(z[peak] - z[0], z[peak] - z[-1]) if len(z) >= 4 else 0
    return relief, axis, across, distance, z


def _roof(centre, across, distance, z, coords, heights):
    """Identify pitched sections with a measurable fall on both flanks."""

    def location(t):
        return [round(float(v), 2) for v in centre + t * across]

    peaks = []
    for i in range(1, len(z) - 1):
        if not (z[i - 1] < z[i] >= z[i + 1] and z[i] > 3):
            continue
        if min(z[i] - min(z[:i]), z[i] - min(z[i + 1 :])) < 0.7:
            continue
        if peaks and (i - peaks[-1] < 3 or min(z[peaks[-1]], z[i]) - min(z[peaks[-1] : i]) < 0.7):
            if z[i] > z[peaks[-1]]:
                peaks[-1] = i
        else:
            peaks.append(i)

    valleys = [0] + [a + int(np.argmin(z[a:b])) for a, b in zip(peaks, peaks[1:])] + [len(z) - 1]
    planes = []
    for i, peak in enumerate(peaks):
        for start, end in ((valleys[i], peak), (peak, valleys[i + 1])):
            x, y = distance[start : end + 1], z[start : end + 1]
            # Drop a clipped eave cell that includes open ground.
            if len(y) > 3 and abs(y[1] - y[0]) > 1.55:
                x, y = x[1:], y[1:]
            if len(y) > 3 and abs(y[-2] - y[-1]) > 1.55:
                x, y = x[:-1], y[:-1]
            if len(y) < 3 or min(y) < 2 or np.max(np.diff(x)) > 1.5:
                continue
            slope, intercept = np.polyfit(x, y, 1)
            residual = np.sqrt(np.mean((slope * x + intercept - y) ** 2))
            if residual > 0.32 or not 0.14 <= abs(slope) <= 2:
                continue
            fall = -np.sign(slope) * across
            planes.append(
                {
                    "from": location(x[0]),
                    "to": location(x[-1]),
                    "downhill_deg": round(math.degrees(math.atan2(fall[0], -fall[1])) % 360, 1),
                    "pitch_deg": round(math.degrees(math.atan(abs(slope))), 1),
                    "rise_m": round(float(slope * (x[-1] - x[0])), 2),
                    "fit_rmse_m": round(float(residual), 2),
                }
            )
    # Small isolated peaks above the local profile are worth inspecting
    # in Earth. Larger contiguous crowns or roof masses are excluded.
    excess = heights - np.interp((coords - centre) @ across, distance, z)
    candidates = np.flatnonzero((excess >= 1.45) & (heights >= max(4, z.max() + 0.5)))
    spikes = []
    for i in candidates[np.argsort(-heights[candidates])[:80]]:
        delta = np.max(abs(coords[candidates] - coords[i]), axis=1)
        if (delta <= 1).sum() > 4 or (delta <= 2).sum() > 6:
            continue
        if any(np.linalg.norm(coords[i] - s["at"]) < 2.5 for s in spikes):
            continue
        spikes.append(
            {
                "at": coords[i].tolist(),
                "height_m": round(float(heights[i]), 2),
                "above_profile_m": round(float(excess[i]), 2),
            }
        )
        if len(spikes) == 12:
            break
    return {
        "ridge_count": len(peaks),
        "ridge_candidates": [{"at": location(distance[i]), "height_m": round(float(z[i]), 2)} for i in peaks],
        "roof_planes": planes,
        "pitch_deg": round(float(np.median([p["pitch_deg"] for p in planes])), 1) if planes else None,
        "possible_chimneys": spikes,
        "interpretation": (
            "Section peaks and slopes assume parallel ridges. A zero count means no "
            "resolved peak. Isolated high cells can also be trees, dormers or noise."
        ),
    }


def _draw(out, points, box, heights, centre, across, distance, profile, roof):
    a, b, A, B = box
    font = ImageFont.load_default(size=16)
    scale = min(32, 980 / max(A - a, B - b))
    w, h = round((A - a) * scale), round((B - b) * scale)
    cap = max(5, math.ceil(np.nanpercentile(heights, 98)))
    gray = (np.clip(np.nan_to_num(heights) / cap, 0, 1) * 215 + 18).astype("uint8")
    plan = Image.new("RGB", (max(w, 450), h + 91), "#1a252b")
    plan.paste(Image.fromarray(gray).resize((w, h), Image.Resampling.NEAREST), (0, 33))
    d = ImageDraw.Draw(plan)

    def xy(p):
        return (p[0] - a) * scale, 33 + (p[1] - b) * scale

    d.line([xy(p) for p in points] + [xy(points[0])], "#ff9944", 3)
    ends = [xy(centre + t * across) for t in (distance[0], distance[-1])]
    d.line(ends, "#31f1fc", 2)
    for pos, label in zip(ends, "AB"):
        d.text(pos, label, font=font, fill="#31f1fc", stroke_width=2, stroke_fill="black")
    d.text((8, 8), f"North up    ({a}, {b})    {A-a} x {B-b} m", font=font)
    d.text((8, h + 41), f"EA DSM - DTM   0-{cap} m    1 m cells    ({A}, {B})", font=font)
    d.text((8, h + 65), "Outline", font=font, fill="#ff9944")
    d.text((89, h + 65), "Section", font=font, fill="#31f1fc")
    d.text((178, h + 65), "High cells", font=font, fill="#f45fa2")
    for spike in roof["possible_chimneys"]:
        x, y = xy(spike["at"])
        d.ellipse((x - 6, y - 6, x + 6, y + 6), outline="#f45fa2", width=2)
    plan.save(out / "plan.png")

    span = distance[-1] - distance[0]
    high = max(3, math.ceil(profile.max()) + 1)
    scale = min(52, 920 / max(span, 1), 535 / high)
    base = 42 + round(high * scale)
    section = Image.new("RGB", (max(550, round(span * scale) + 110), base + 55), "#1a252b")
    d = ImageDraw.Draw(section)
    d.text((12, 9), "A-B    Median height above ground by 1 m band    Equal scales", font=font)
    for z in range(0, high, max(1, math.ceil(23 / scale))):
        y = base - z * scale
        d.line((53, y, section.width - 12, y), "#596067")
        d.text((8, y - 9), f"{z} m", font=font)
    line = [(55 + (x - distance[0]) * scale, base - z * scale) for x, z in zip(distance, profile)]
    if len(line) > 1:
        d.line(line, "#31f1fc", 3)
    for x, y in line:
        d.ellipse((x - 3, y - 3, x + 3, y + 3), "#fff")
    for ridge in roof["ridge_candidates"]:
        x = (np.array(ridge["at"]) - centre) @ across
        y = ridge["height_m"]
        d.text(
            (55 + (x - distance[0]) * scale, base - y * scale - 17),
            f"{y:g} m",
            anchor="mm",
            fill="#ff9944",
            font=font,
            stroke_width=2,
            stroke_fill="#1a252b",
        )
    d.text((54, base + 12), f"A to B    {span:.1f} m between end samples", font=font)
    section.save(out / "section.png")


def measure(
    polygon, *, out=None, earth=False, level=20, views=None, lidar_dir=None, offline=False, refresh=False
):
    """Estimate roof shape within a single unclosed or closed survey polygon."""
    p = np.asarray(polygon, dtype=float)
    if p.ndim != 2 or p.shape[1] != 2 or len(p) < 3 or not np.isfinite(p).all():
        raise ValueError("Supply at least three finite [east, south] survey points")
    if offline and refresh:
        raise ValueError("Choose either offline or refresh")
    if np.max(np.abs(p)) > 20000 or np.max(np.ptp(p, axis=0)) > 500:
        raise ValueError("Use Oxford survey offsets for one footprint up to 500 m across")
    ends = np.roll(p, -1, axis=0)
    area = abs(np.sum(p[:, 0] * ends[:, 1] - p[:, 1] * ends[:, 0])) / 2
    if area < 0.5:
        raise ValueError("Footprint too small for a 1 m surface model")
    pad = 0 if lidar_dir else 4
    a, b = map(math.floor, p.min(axis=0) - pad)
    A, B = map(math.ceil, p.max(axis=0) + pad)
    box = a, b, A, B
    y, x = np.mgrid[b:B, a:A] + 0.5
    inside = np.zeros(x.shape, dtype=bool)
    for (u, v), (U, V) in zip(p, ends):
        if v != V:
            inside ^= ((y > v) != (y > V)) & (x < u + (y - v) * (U - u) / (V - v))
    dtm, dsm = _surfaces(box, lidar_dir, offline, refresh)
    valid = np.isfinite(dtm) & np.isfinite(dsm) & (dtm > -100) & (dsm > -100)
    h = np.where(valid, dsm - dtm, np.nan)
    use = inside & valid
    if not use.any():
        raise ValueError("No valid 1 m raster centres inside the footprint")
    coords = np.column_stack((x[use], y[use]))
    centre = coords.mean(axis=0)
    edges = ends - p
    lengths = np.linalg.norm(edges, axis=1)
    axis = edges[np.argmax(lengths)] / lengths.max()
    candidates = [_profile(coords - centre, h[use], v) for v in (axis, np.array([-axis[1], axis[0]]))]

    # Long narrow strips usually follow a range. A section along the row
    # would mistake the change of level between houses for the roof pitch.
    def score(candidate):
        rise, _, _, offsets, _ = candidate
        return rise / max(1, np.ptp(offsets))

    relief, axis, across, distance, z = (
        candidates[0] if lengths.max() ** 2 > 2.5 * area else max(candidates, key=score)
    )
    warnings = []
    if relief < 0.65:
        warnings.append("No clear pitched roof across either axis. Ridge direction uncertain.")
    if abs(z[0] - z[-1]) > 1.8 or min(z[0], z[-1]) < 2:
        warnings.append("Check the outer bands for ground, lower wings or clipped eaves.")
    if len(coords) < 16 or len(coords) < 0.85 * inside.sum():
        warnings.append("Sparse valid coverage. Check the plan before using dimensions.")
    if np.mean(h[use] < 2) > 0.15:
        warnings.append("More than 15% of samples below 2 m. Check alignment and unbuilt areas.")
    if h[use].max() - z.max() > 3:
        warnings.append("Tall outliers. Check trees, stacks or overlapping roofs.")
    out = Path(out or tempfile.mkdtemp(prefix="ox-measure-")).resolve()
    out.mkdir(parents=True, exist_ok=True)
    roof = _roof(centre, across, distance, z, coords, h[use])
    _draw(out, p, box, h, centre, across, distance, z, roof)

    def metres(n):
        return round(float(n), 2)

    result = {
        "source": "EA composite 1 m DSM minus DTM, modern surface",
        "area_m2": metres(area),
        "edge_lengths_m": [metres(n) for n in lengths if n],
        "cells": len(coords),
        "missing_cells": int(inside.sum() - len(coords)),
        "ground_m_aod": metres(np.median(dtm[use])),
        "height_percentiles_m": {f"p{i}": metres(np.percentile(h[use], i)) for i in (10, 50, 90, 99)},
        "ridge_m": metres(z.max()),
        "eaves_m": [metres(z[0]), metres(z[-1])],
        "ridge_bearing_deg": metres(math.degrees(math.atan2(axis[0], -axis[1])) % 180),
        "section_ab": [[metres(v) for v in centre + t * across] for t in (distance[0], distance[-1])],
        "method": "Peak and outer medians across parallel 1 m bands. Heights above terrain. Bearing clockwise from grid north.",
        **roof,
        "warnings": warnings,
        "files": {k: str(out / f"{k}.png") for k in ("plan", "section")},
    }
    if earth:
        result["earth"] = earth_reference(p, views, level, out / "earth.png", offline, refresh)
        result["files"]["earth"] = str(out / "earth.png")
    return result
