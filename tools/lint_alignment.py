"""Compare model cross sections with paired dashed kerbs on the local OS sheets."""

import argparse
import json
from pathlib import Path
import subprocess

import cv2
import numpy as np

from paths import ROOT, MAPS


def geometry(source):
    if source:
        return json.loads(source.read_text())
    return json.loads(
        subprocess.check_output(["node", "tools/lint-pavements.cjs", "--geometry"], cwd=ROOT)
    )


def windows(streets):
    for index, street in enumerate(streets):
        line, width = street[:2]
        if width < 3:
            continue
        p = np.array(line)
        length = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
        if length[-1] < 16:
            continue
        sections = street[3] if len(street) > 3 else None
        widths = [s["width"] for s in sections] if sections else [width] * len(p)
        for at in np.arange(8, length[-1] - 7, 8):
            start, centre, end = np.array([np.interp([at - 8, at, at + 8], length, q) for q in p.T]).T
            direction = end - start
            if np.linalg.norm(direction) < 15.5:
                continue
            direction /= np.linalg.norm(direction)
            yield index, at, centre, direction, np.interp(at, length, widths)


def sheet(plates, x, z):
    for key, a, b, w, d in reversed(plates):
        if key == "cherwell" and not (
            1050 <= x and -1600 <= z <= 150 or x <= 1450 and z <= -150 or 1450 <= x <= 2100 and z >= 50
        ):
            continue
        if a <= x < a + w and b <= z < b + d:
            return key


# 20 m windows overlap by 12 m. Sample every quarter metre so both ink
# and gaps survive interpolation, allowing for skew relative to the road.
U = np.arange(-10, 10, 0.25, dtype="f")
SLOPES = np.array([-0.1, -0.05, 0, 0.05, 0.1], dtype="f")
WAVE = np.exp(2j * np.pi * np.arange(6, 10)[:, None] * U / 20).astype("complex64")


def detect(image, centre, tangent, width):
    normal = np.array([-tangent[1], tangent[0]])
    radius = max(16, width / 2 + 10)
    offsets = np.arange(-radius, radius, 0.25, dtype="f")
    v = offsets[None, :, None] + SLOPES[:, None, None] * U
    x, y = [
        np.asarray(a + b * U + c * v, "f").reshape(-1, len(U))
        for a, b, c in zip(centre, tangent, normal)
    ]
    ink = (
        235
        - cv2.remap(
            image, x, y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=235
        ).astype("f")
    ).clip(0, 130)
    # Reject continuous rules, dense hatching and isolated lettering.
    wave = np.abs(ink @ WAVE.T).max(axis=1) / len(U)
    mean = ink.mean(axis=1).reshape(len(SLOPES), -1)
    flank = (np.roll(mean, 4, 1) + np.roll(mean, -4, 1)) / 2
    quality = wave.reshape(mean.shape) * np.clip((mean - flank) / 30, 0, 1)
    quality[:, :4] = quality[:, -4:] = 0
    quality[mean > 98] = 0
    best = quality.max(axis=0)
    peaks = np.flatnonzero((best >= 10) & (best == cv2.dilate(best[None], np.ones((1, 9), "B"))[0]))
    pair = None
    for i in peaks:
        for j in peaks:
            span = offsets[j] - offsets[i]
            shift = (offsets[j] + offsets[i]) / 2
            if not 3 <= span <= max(15, width * 1.65) or abs(shift) > max(7, width * 0.65):
                continue
            a, b = quality[:, i].argmax(), quality[:, j].argmax()
            confidence = np.sqrt(best[i] * best[j]) / (1 + 0.08 * abs(int(a) - int(b)))
            rank = confidence / (1 + 0.025 * abs(shift) + 0.025 * abs(span - width))
            if pair is None or rank > pair[0]:
                pair = rank, confidence, offsets[[i, j]], SLOPES[[a, b]], mean[[a, b]]
    return (*pair, offsets) if pair else None


def occupancy(data):
    # Index polygons locally instead of rasterising all Oxford at flag scale.
    cells = {}

    def add(poly, kind):
        p = np.array(poly, float)
        if len(p) < 3 or not np.isfinite(p).all():
            return
        i, j = np.floor(p.min(0) / 32).astype(int)
        k, l = np.floor(p.max(0) / 32).astype(int)
        for x in range(i, k + 1):
            for y in range(j, l + 1):
                cells.setdefault((x, y), []).append((p, kind))

    for poly in data["outlines"]:
        add(poly, 2)
    for x, z, yaw, length, width, _ in data["flags"]:
        c, s = np.cos(yaw), np.sin(yaw)
        add(
            [
                [x + c * u + s * v, z - s * u + c * v]
                for u, v in [
                    (-length / 2, -width / 2),
                    (length / 2, -width / 2),
                    (length / 2, width / 2),
                    (-length / 2, width / 2),
                ]
            ],
            1,
        )
    return cells


def margins(cells, centre, direction, edges, slopes, means, offsets, width):
    # Test a metre-spaced comb across each detected footway. Require a
    # persistent solid OS boundary before inferring a missing strip.
    normal = np.array([-direction[1], direction[0]])
    flags = np.zeros((321, 81), "B")
    plots = np.zeros_like(flags)
    i, j = np.floor(centre / 32).astype(int)
    transform = np.stack([direction, normal], axis=1) * 4
    for x in range(i - 1, i + 2):
        for y in range(j - 1, j + 2):
            for poly, kind in cells.get((x, y), ()):
                points = np.rint((poly - centre) @ transform + [40, 160]).astype("i")
                cv2.fillPoly(flags if kind == 1 else plots, [points], 1)
    result = []
    for sign, edge, slope, mean in zip((-1, 1), edges, slopes, means):
        distance = (offsets - edge) * sign
        walls = np.flatnonzero((distance >= 1.25) & (distance <= 8) & (mean > 77))
        wall = min(distance[walls], default=None)
        u = np.arange(-7, 8)
        v = np.arange(0.25, 10, 0.25)
        rows = np.rint(160 + 4 * (edge + slope * u[:, None] + sign * v)).astype(int).clip(0, 320)
        cols = 40 + 4 * u[:, None]
        coverage = flags[rows, cols]
        front = plots[rows, cols]
        built = front.any(axis=1)
        model = np.median(v[front.argmax(axis=1)[built]]) if built.sum() >= 9 else None
        limit = wall if wall is not None else 2
        paved = np.median(coverage[:, v <= limit].sum(axis=1)) * 0.25
        rows = np.rint(160 + 4 * sign * (width / 2 + v)).astype(int).clip(0, 320)
        laid = np.median(flags[rows, cols][:, v <= 4].sum(axis=1)) * 0.25
        result.append(dict(wall=wall, frontage=model, paving=paved, modelPaving=laid))
    return result


def sites(samples, data, coverage):
    # Confirm both traces in neighbouring windows, rather than accepting
    # a single response from lettering or a dashed line in a garden.
    groups = []
    for r in samples:
        if groups:
            prev = groups[-1][-1]
            if (
                r["street"] == prev["street"]
                and r["at"] - prev["at"] == 8
                and max(abs(r["edges"] - prev["edges"])) <= 2
            ):
                groups[-1].append(r)
                continue
        groups.append([r])
    cells = occupancy(data)
    results = []
    for group in groups:
        if len(group) < 3:
            continue
        stats = coverage[group[0]["street"]]
        stats["confirmed"] += len(group)
        stats.setdefault("offsets", []).extend(float(np.mean(r["edges"])) for r in group)
        for r in group:
            r["sides"] = margins(
                cells,
                r["centre"],
                r["direction"],
                r["edges"],
                r["slopes"],
                r["means"],
                r["offsets"],
                r["width"],
            )
        shifts = np.array([np.mean(r["edges"]) for r in group])
        widths = np.array([np.ptp(r["edges"]) for r in group])
        model = np.array([r["width"] for r in group])
        shift = np.percentile(abs(shifts), 70)
        delta = np.percentile(abs(widths - model), 70)
        follows = np.mean([min(abs(r["edges"])) <= 1.25 for r in group])
        reasons = []
        if follows >= 0.25:
            reasons.append("Centre on kerb")
        if shift >= 1.25:
            reasons.append("Displaced centre")
        if delta >= 1.75:
            reasons.append("Width")
        loss = 0
        for side, name in enumerate(("left", "right")):
            sides = [r["sides"][side] for r in group]
            evidence = [s for s in sides if s["wall"] is not None]
            if len(evidence) < max(2, len(group) * 0.45):
                continue
            gap = np.median([s["wall"] - s["paving"] for s in evidence])
            drift = [abs(s["frontage"] - s["wall"]) for s in evidence if s["frontage"] is not None]
            if len(drift) >= max(2, len(group) * 0.4) and np.median(drift) > 1.75:
                reasons.append("Check frontage " + name)
                loss = max(loss, 0.6)
            if np.median([s["paving"] for s in evidence]) < 0.25:
                laid = np.median([s["modelPaving"] for s in evidence])
                reasons.append(("Misplaced paving " if laid >= 0.5 else "Missing paving ") + name)
                loss = 1
            elif gap >= 1.5:
                reasons.append("Narrow paving " + name)
                loss = max(loss, 0.7)
        if not reasons:
            continue
        length = len(group) * 8
        confidence = min(1, np.median([r["confidence"] for r in group]) / 20)
        severity = max(min(1, shift / 4), min(1, delta / 5), loss)
        score = round(
            float(45 * severity + 20 * confidence + 20 * min(1, length / 96) + 15 * min(1, follows * 2))
        )
        mid = group[len(group) // 2]
        near = min(data["places"], key=lambda p: np.linalg.norm(mid["centre"] - p[1:]))[0]
        trace = []
        for r in group:
            x, z = r["centre"]
            dx, dz = r["direction"]
            trace.append([[x - dz * d, z + dx * d] for d in [*r["edges"], np.mean(r["edges"])]])
        results.append(
            dict(
                score=score,
                near=near,
                street=mid["street"],
                at=mid["centre"].tolist(),
                sheet=mid["key"],
                length=length,
                confidence=confidence,
                reasons=reasons,
                shift=np.median(shifts),
                shiftRange=[min(shifts), max(shifts)],
                kerbFraction=follows,
                width=np.median(widths),
                modelWidth=np.median(model),
                trace=trace,
                sections=[r["sides"] for r in group],
            )
        )
    return sorted(results, key=lambda r: (-r["score"], -r["length"]))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--geometry", type=Path)
    parser.add_argument("--only", type=int, nargs="+")
    parser.add_argument("-o", "--output", type=Path, required=True)
    args = parser.parse_args()
    data = geometry(args.geometry)
    plates = data["plates"]
    images = {}
    samples = []
    coverage = {}
    skipped = 0
    for index, at, centre, direction, width in windows(data["streets"]):
        if args.only and index not in args.only:
            continue
        key = sheet(plates, *centre)
        if not key or key == "wide":
            skipped += 1
            continue
        if key not in images:
            _, x, z, w, d = next(p for p in plates if p[0] == key)
            image = cv2.imread(str(MAPS / (key + ".webp")), 0)
            images[key] = image, np.array([x, z]), np.array(image.shape[::-1]) / [w, d]
        image, origin, scale = images[key]
        stats = coverage.setdefault(int(index), dict(windows=0, pairs=0, confirmed=0))
        stats["windows"] += 1
        pair = detect(image, (centre - origin) * scale - 0.5, direction * scale, width)
        if pair:
            stats["pairs"] += 1
            _, conf, edges, slopes, means, offsets = pair
            samples.append(
                dict(
                    street=index,
                    at=at,
                    centre=centre,
                    direction=direction,
                    width=width,
                    key=key,
                    confidence=conf,
                    edges=edges,
                    slopes=slopes,
                    means=means,
                    offsets=offsets,
                )
            )
    issues = sites(samples, data, coverage)
    tested = sum(s["windows"] for s in coverage.values())
    print(
        len(coverage),
        "streets sampled of",
        len(data["streets"]),
        "records,",
        skipped,
        "windows outside detail sheets",
    )
    print(tested, "windows,", len(samples), "pairs,", len(issues), "review sites")
    report = dict(
        records=len(data["streets"]),
        coverage=coverage,
        skipped=skipped,
        windows=tested,
        pairs=len(samples),
        issues=issues,
    )
    args.output.write_text(json.dumps(report, default=float, allow_nan=False))
    for r in issues[:12]:
        print(
            f"{r['score']:3} {r['street']:3} {r['near']} {r['at'][0]:.0f},{r['at'][1]:.0f} {r['length']}m {r['shift']:.1f}m",
            ", ".join(r["reasons"]),
        )


if __name__ == "__main__":
    main()
