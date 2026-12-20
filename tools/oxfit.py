"""Compare local survey footprints in metres east and south, on heatmap's 0.5 m grid."""

import math

from oxquery import compact

import cv2
import numpy as np

from heatmap import discrepancies, plate_masks, rasterise
from lint_alignment import detect, windows


def xy(p):
    return np.asarray(p, float).round(2).tolist()


def masks(data, bounds, padding, *, scan=None):
    west, north, east, south = bounds
    if not (west < east and north < south and np.isfinite(bounds).all()):
        raise ValueError("Expected west < east and north < south in survey metres")
    if east - west > 8000 or south - north > 8000:
        raise ValueError("Choose a local window under 8 km across")
    # Include half-metre pixel centres inside the request. The halo preserves
    # comparisons across the boundary and allows room for local translations.
    start = np.ceil(np.array(bounds[:2]) * 2 - 0.5).astype(int)
    stop = np.ceil(np.array(bounds[2:]) * 2 - 0.5).astype(int)
    if np.any(start == stop):
        raise ValueError("Bounds contain no half-metre grid centres")
    a, b = start - padding
    A, B = stop + padding
    if int(B - b) * int(A - a) > 32_000_000:
        raise ValueError("Choose a local window under 8 square kilometres")
    origin = np.array([a, b]) / 2
    survey = np.zeros((B - b, A - a), "B")
    known = np.zeros_like(survey)
    unresolved = np.zeros_like(survey)
    image = np.full_like(survey, 255)
    if scan is not None:
        image, survey, known, unresolved = scan(origin, image.shape)
    for key, x, y, w, h in (() if scan is not None else data["plates"]):
        left, top = max(a, 2 * x), max(b, 2 * y)
        right, bottom = min(A, 2 * (x + w)), min(B, 2 * (y + h))
        if key in ("wide", "windrush", "vale", "woodstock", "kidlington") or right <= left or bottom <= top:
            continue
        src = np.s_[top - 2 * y : bottom - 2 * y, left - 2 * x : right - 2 * x]
        dst = np.s_[top - b : bottom - b, left - a : right - a]
        pixels, mask, valid, unsure = plate_masks(key, x, y, w, h)
        image[dst], survey[dst] = pixels[src], mask[src]
        known[dst], unresolved[dst] = valid[src], unsure[src]

    # Counts retain shared walls when considering the removal of one range.
    counts = np.zeros_like(survey, dtype=np.uint16)
    outlines = {}
    for index, polygon in enumerate(data["outlines"]):
        if len(polygon) < 3:
            continue
        p = np.asarray(polygon, float)
        if not np.isfinite(p).all():
            continue
        lo, hi = p.min(axis=0), p.max(axis=0)
        if hi[0] * 2 <= a or hi[1] * 2 <= b or lo[0] * 2 >= A or lo[1] * 2 >= B:
            continue
        rasterise(counts, (p - origin) * 2, accumulate=True)
        if west <= lo[0] and hi[0] <= east and north <= lo[1] and hi[1] <= south:
            outlines[index] = p
    model = (counts > 0).astype("B")
    missing, excess, interior = discrepancies(model, survey, known)
    region = np.s_[padding:-padding, padding:-padding]

    def area(mask):
        return cv2.countNonZero(mask[region]) / 4

    m, s, o = area(model & known), area(survey), area(model & survey)
    complete = area(interior)
    result = dict(
        bounds=xy(bounds),
        coverage_pct=round(400 * area(known) / known[region].size, 2),
        model_m2=m,
        os_m2=s,
        overlap_m2=o,
        dice_pct=round(200 * o / (m + s), 2) if m + s else None,
        comparable_m2=complete,
        missing_m2=area(missing) if complete else None,
        excess_m2=area(excess) if complete else None,
    )
    if area(unresolved):
        result["unresolved_m2"] = area(unresolved)
    if scan is not None:
        result.update(scan=scan.reference[0], scan_bounds=scan.reference[1])
    return result, origin, image, survey, counts, known, outlines


def score(data, bounds):
    return masks(data, bounds, 2)[0]


def axis(points):
    _, (length, depth), angle = cv2.minAreaRect(points.astype("f"))
    if length < depth:
        angle -= 90
    return (angle + 90) % 180 - 90


def components(survey, counts, pad):
    n, labels, stats, _ = cv2.connectedComponentsWithStats(survey)
    features = []
    for label in range(1, n):
        x, z, w, h, size = map(int, stats[label])
        if size < 40 or min(x + w, z + h, survey.shape[1] - x, survey.shape[0] - z) <= pad:
            continue
        crop = labels[
            max(pad, z) : min(z + h, len(labels) - pad), max(pad, x) : min(x + w, labels.shape[1] - pad)
        ]
        inside = np.count_nonzero(crop == label)
        if not inside:
            continue
        region = np.s_[z : z + h, x : x + w]
        mask = labels[region] == label
        overlap = np.count_nonzero(mask & (counts[region] > 0))
        features.append((size - overlap, size, label, inside))
    # Show both substantial matched ranges and significant omissions.
    features.sort(key=lambda r: r[3] * (r[0] / r[1] + 0.15), reverse=True)
    return labels, stats, features


def sample(image, origin, points):
    x, z = np.moveaxis(((points - origin) * 2 - 0.5).astype("f"), -1, 0)
    return cv2.remap(image, x, z, cv2.INTER_LINEAR, borderValue=255)


def frontage(points, image, survey, origin, roads):
    # Orient the range with positive local depth towards the nearest
    # parallel street. A courtyard or a joined block need not have one.
    radians = np.radians(axis(points))
    u = np.array([np.cos(radians), np.sin(radians)])
    v = np.array([-u[1], u[0]])
    local = points @ np.stack([u, v]).T
    length, depth = np.ptp(local, axis=0)
    if length < 8 or depth > 30 or depth > length * 0.9 or not roads:
        return None
    centre = (points.min(0) + points.max(0)) / 2
    near = []
    for index, mid, along in roads:
        if abs(along @ u) > 0.97:
            near.append((np.linalg.norm(mid - centre), index, (mid - centre) @ v))
    if not near:
        return None
    distance, index, across = min(near)
    if distance > depth / 2 + 21 or abs(across) < depth / 3:
        return None
    if across < 0:
        u, v, local = -u, -v, -local
    left, right = local[:, 0].min(), local[:, 0].max()
    edge = local[:, 1].max()
    # Seek a persistent dark wall near the OS fill. Smooth out the
    # transverse lines separating houses before measuring rear returns.
    a = np.arange(left, right, 0.25)
    b = np.arange(-depth - 1, min(10, abs(across) - depth / 2) + 1, 0.25)
    grid = a[None, :, None] * u + (edge + b[:, None, None]) * v
    strip = sample(image, origin, grid)
    fill = sample(survey, origin, grid)
    density = (strip < 137).mean(axis=1)
    zone = np.flatnonzero((b >= -4) & (b <= 1) & (b >= b[0] + 2))
    if not len(zone):
        return None
    # A garden wall can be darker than the building line. Prefer ink
    # backed by stipple, and trim projecting rear wings at skew ends.
    support = density[zone] * fill[zone - 8].mean(axis=1)
    line = zone[support.argmax()]
    if support.max() < 0.28:
        return None
    solid = fill[max(0, line - 16) : line - 3].mean(axis=0) > 0.7
    span = np.flatnonzero(solid)
    if len(span) < 24:
        return None
    crop = slice(span[0], span[-1] + 1)
    a, strip = a[crop], strip[:, crop]
    length = a[-1] - a[0] + 0.25
    start = a[0] * u + (edge + b[line]) * v
    # Endpoints, divisions and extensions are in frontage order. Distances
    # along a run avoid implying a house number or a legal plot boundary.
    result = dict(
        street=index,
        endpoints=xy([start, start + length * u]),
        length_m=round(float(length), 2),
        bearing_deg=round(float(np.degrees(np.arctan2(*u)) % 360), 2),
        support=round(float(support.max()), 2),
    )
    outside = np.flatnonzero((b > b[line] + 1) & (b < b[line] + 7) & (density > 0.45))
    if len(outside):
        result["possible_garden_m"] = round(float(b[outside[density[outside].argmax()]] - b[line]), 2)
    if length < 12 or line < 22:
        return result
    body = strip[:line][::-1]
    signal = (body[4:21] < 137).mean(0)
    maxima = cv2.dilate(signal[None], np.ones((1, 17), "B"))[0]
    peaks = np.flatnonzero((signal == maxima) & (signal > 0.58))
    cuts = []
    for i in peaks:
        offset = i / 4
        if offset - (cuts[-1] if cuts else 0) >= 2.5 and length - offset >= 2.5:
            cuts.append(offset)
    if len(cuts) >= 2:
        result["divisions_m"] = cuts
    # First strong line beyond 4 m. Ignore party lines and require returns
    # to persist for at least a metre, to suppress broken stipple and lettering.
    walls = body[16:] < 135
    valid = (signal < 0.35) & walls.any(0)
    if valid.sum() >= len(a) * 0.35:
        distances = 4.25 + walls.argmax(0) / 4
        profile = np.interp(a, a[valid], distances[valid])
        base = np.percentile(profile, 25)
        result["depth_m"] = round(float(base), 2)
        intervals = np.flatnonzero(np.diff(np.r_[False, profile >= base + 1.5, False]))
        result["returns_m"] = [
            [
                int(i) / 4,
                round(min(int(j) / 4, float(length)), 2),
                round(float(np.median(profile[i:j]) - base), 2),
            ]
            for i, j in intervals.reshape(-1, 2)
            if j - i >= 4
        ]
    return result


def boundaries(image, survey, origin, centre, along, normal, width):
    # Solid lines enclosing the road also include footways. A second
    # parallel rule against stipple suggests a wall-to-house setback.
    offsets = np.arange(-width / 2 - 10, width / 2 + 10, 0.25)
    points = centre + along * np.arange(-8, 8, 0.25)[None, :, None] + normal * offsets[:, None, None]
    strip = sample(image, origin, points)
    support = (strip < 154).mean(1)
    density = np.maximum(190 - strip.astype("f"), 0).mean(1)
    peaks = np.flatnonzero((support > 0.63) & (density == cv2.dilate(density[None], np.ones((1, 9), "B"))[0]))
    pair, gardens = [], {}
    for side, sign in [("left", -1), ("right", 1)]:
        distances = sign * offsets
        candidates = peaks[distances[peaks] > max(1.75, 0.36 * width)]
        if not len(candidates):
            return {}
        first = candidates[distances[candidates].argmin()]
        if distances[first] > width / 2 + 5:
            return {}
        pair.append(offsets[first])
        for other in candidates[np.argsort(distances[candidates])]:
            separation = distances[other] - distances[first]
            if 1.25 <= separation <= 6:
                wall = sample(survey, origin, points[other : other + 1] + sign * normal)
                if wall.mean() >= 0.6:
                    gardens[side + "_setback_m"] = round(float(separation), 2)
                    break
    return dict(
        boundaries=xy(centre + np.asarray(pair)[:, None] * normal),
        corridor_m=round(float(pair[1] - pair[0]), 2),
        **gardens,
    )


def street_traces(streets, image, survey, origin, bounds, limit):
    west, north, east, south = bounds
    roads, samples = [], []
    for index, at, centre, along, width in windows(streets):
        x, z = centre
        if west - 20 <= x <= east + 20 and north - 20 <= z <= south + 20:
            roads.append((index, centre, along))
        if not (west <= x < east and north <= z < south):
            continue
        normal = np.array([-along[1], along[0]])
        row = boundaries(image, survey, origin, centre, along, normal, width)
        pair = detect(image, (centre - origin) * 2 - 0.5, along * 2, width)
        if pair:
            _, strength, offsets, *_ = pair
            edges = centre + offsets[:, None] * normal
            row.update(
                kerbs=xy(edges),
                centre=xy(edges.mean(0)),
                width_m=round(float(np.ptp(offsets)), 2),
                dash_strength=round(float(strength), 1),
            )
        if row:
            row.update(
                street=index,
                at_m=float(at),
                model_centre=xy(centre),
                model_width_m=round(float(width), 2),
                uncertainty="high",
            )
            samples.append(row)
    # A run of consistent pairs is stronger evidence than a lone response.
    for i, row in enumerate(samples[1:-1], 1):
        field = "width_m" if "kerbs" in row else "corridor_m"
        if all(
            r["street"] == row["street"]
            and abs(r["at_m"] - row["at_m"]) == 8
            and field in r
            and abs(r[field] - row[field]) <= 1.5
            for r in (samples[i - 1], samples[i + 1])
        ):
            row["uncertainty"] = "moderate"
    # Sample each street before adding a second window from the same one.
    groups = {}
    for r in sorted(samples, key=lambda r: (r["uncertainty"] == "high", "kerbs" not in r)):
        groups.setdefault(r["street"], []).append(r)
    ordered = [item for group in groups.values() for item in enumerate(group)]
    ordered.sort(key=lambda x: (x[0], x[1]["uncertainty"] == "high", "kerbs" not in x[1]))
    return roads, [r for _, r in ordered[:limit]]


def features(survey, image, origin, roads, labels, stats, selected):
    result = []
    for deficit, size, label, inside in selected:
        x, z, w, h, _ = map(int, stats[label])
        mask = (labels[z : z + h, x : x + w] == label).astype("B")
        contours, hierarchy = cv2.findContours(mask, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
        outer = contours[0]
        points = origin + (outer[:, 0] + [x + 0.5, z + 0.5]) / 2

        def ring(contour):
            simplified = cv2.approxPolyDP(contour, 1.9, True)[:, 0]
            return xy(origin + (simplified + [x + 0.5, z + 0.5]) / 2)

        holes = [
            ring(c) for c, info in zip(contours, hierarchy[0]) if info[3] == 0 and cv2.contourArea(c) >= 40
        ]
        truncated = x == 0 or z == 0 or x + w == survey.shape[1] or z + h == survey.shape[0]
        face = frontage(points, image, survey, origin, roads)
        row = dict(
            id=label,
            polygon=ring(outer),
            inside_m2=inside / 4,
            area_m2=size / 4,
            uncovered_m2=deficit / 4,
            angle_deg=round(axis(points), 2),
            truncated=truncated,
            uncertainty="high" if truncated or not face or face["support"] < 0.6 else "moderate",
        )
        if holes:
            row["holes"] = holes
        if face:
            row["frontage"] = face
        result.append(row)
    return result


def suggestion(index, polygon, origin, survey, counts, known, labels, axes):
    # Score the *union* after moving this outline alone. A neighbouring
    # footprint covering the same cells must remain in place. Suppress
    # proposals that hide a disagreement by stacking two buildings.
    p = (polygon - origin) * 2
    lo = np.floor(p.min(0)).astype(int)
    hi = np.ceil(p.max(0)).astype(int)
    if min(hi - lo) < 5:
        return None
    original = np.zeros(tuple((hi - lo)[::-1]), "B")
    rasterise(original, p - lo)
    area = cv2.countNonZero(original)
    if area < 48:
        return None
    base = np.s_[lo[1] : hi[1], lo[0] : hi[0]]
    if np.any(original > known[base]):
        return None
    covered = cv2.countNonZero(original & survey[base])
    if area - covered < max(12, area * 0.04):
        return None
    pivot = (np.round(polygon.mean(axis=0), 2) - origin) * 2
    # Resample the polygon itself at each angle. Rotating the raster twice
    # would fatten thin roofs and penalise the starting orientation.
    radius = 12
    dz, dx = np.ogrid[-radius : radius + 1, -radius : radius + 1]
    movement = np.hypot(dx, dz)
    best = None
    turns = [0, -2, 2, -5, 5]
    touched = labels[base][original != 0]
    if covered:
        target = np.bincount(touched)[1:].argmax() + 1
        if target in axes:
            delta = round((axes[target] - axis(polygon) + 90) % 180 - 90, 2)
            if 0.15 <= abs(delta) <= 10 and delta not in turns:
                turns.append(delta)
    for turn in turns:
        angle = np.radians(turn)
        matrix = np.array([[np.cos(angle), np.sin(angle)], [-np.sin(angle), np.cos(angle)]])
        rotated = (p - pivot) @ matrix + pivot if turn else p
        a = np.floor(rotated.min(0)).astype(int)
        b = np.ceil(rotated.max(0)).astype(int)
        start, end = a - radius, b + radius
        if np.any(start < 0) or np.any(end > survey.shape[::-1]):
            continue
        window = np.s_[start[1] : end[1], start[0] : end[0]]
        old = np.zeros(tuple((end - start)[::-1]), "B")
        rasterise(old, p - start)
        others = counts[window] > old
        weight = (2 * survey[window].astype("f") - 1) * (~others)
        if cv2.countNonZero(old) != area:
            continue
        before = np.sum(weight * old)
        template = np.zeros(tuple((b - a)[::-1]), "B")
        rasterise(template, rotated - a)
        if not template.any():
            continue

        kernel = template.astype("f")

        def correlation(field):
            return np.rint(cv2.matchTemplate(field.astype("f", copy=False), kernel, cv2.TM_CCORR))

        gain = correlation(weight) - before
        conflicts = correlation(others) - np.sum(others & old)
        unavailable = correlation(1 - known[window])
        rank = gain - 0.7 * movement - abs(turn) - 2 * np.maximum(conflicts, 0)
        # Keep an attached return on its range. Loss of its shared edge is
        # not an improvement even if another roof happens to be nearby.
        adjacent = cv2.dilate(others.astype("B"), np.ones((3, 3), "B"))
        contact = np.sum(adjacent & old)
        if contact >= 4:
            rank[correlation(adjacent) < contact * 0.5] = -np.inf
        rank[(movement > radius) | (unavailable > 0) | (conflicts > 2)] = -np.inf
        j, i = np.unravel_index(rank.argmax(), rank.shape)
        value = rank[j, i]
        if value <= max(8, area * 0.025) or (best and value <= best[0]):
            continue
        matched = np.s_[a[1] + j - radius : b[1] + j - radius, a[0] + i - radius : b[0] + i - radius]
        cells = labels[matched][template != 0]
        ids, hits = np.unique(cells[cells != 0], return_counts=True)
        if not len(ids):
            continue
        feature = int(ids[hits.argmax()])
        after = hits.sum() / len(cells)
        if feature not in axes or after < 0.4 or after <= covered / area:
            continue
        best = value, dict(
            outline=index,
            feature=feature,
            pivot=xy(origin + pivot / 2),
            rotation_deg=turn,
            translation=xy([(i - radius) / 2, (j - radius) / 2]),
            gain_m2=float(gain[j, i]) / 4,
            before_pct=round(100 * covered / area, 1),
            after_pct=round(float(100 * after), 1),
            uncertainty="moderate" if hits.max() > 0.75 * area and movement[j, i] < 10 else "high",
        )
    return best[1] if best else None


def fit(data, bounds, limit=20, *, scan=None):
    """Return independent candidate edits. Rotate clockwise around pivot then translate."""
    if limit < 0:
        raise ValueError("limit must be nonnegative")
    if limit == 0:
        return dict(score=masks(data, bounds, 2, scan=scan)[0], features=[], fits=[], streets=[])
    pad = 48
    metrics, origin, image, survey, counts, known, outlines = masks(data, bounds, pad, scan=scan)
    roads, traces = street_traces(data["streets"], image, survey, origin, bounds, limit)
    labels, stats, selected = components(survey, counts, pad)
    allowed = np.zeros_like(known)
    region = np.s_[pad:-pad, pad:-pad]
    allowed[region] = known[region]
    axes = {}
    for _, _, label, _ in selected:
        x, z, w, h, _ = stats[label]
        points = np.argwhere(labels[z : z + h, x : x + w] == label)[:, ::-1]
        axes[label] = axis(points)
    edits = []
    for index, polygon in outlines.items():
        edit = suggestion(index, polygon, origin, survey, counts, allowed, labels, axes)
        if edit:
            edits.append(edit)
    edits.sort(key=lambda edit: edit["gain_m2"], reverse=True)
    edits = edits[:limit]
    # Include the OS geometry a fit refers to, then fill remaining slots
    # with the largest unsupported footprints.
    matched = {edit["feature"] for edit in edits}
    selected.sort(key=lambda item: item[2] not in matched)
    shapes = features(survey, image, origin, roads, labels, stats, selected[:limit])
    result = dict(score=metrics, features=shapes, fits=edits, streets=traces)
    for row in result["fits"]:
        i = row["outline"]
        if "indices" in data:
            row["outline"] = data["indices"][i]
        row["owner"] = compact(data["owners"][i])
        theta = math.radians(row["rotation_deg"])
        c, s = math.cos(theta), math.sin(theta)
        a, b = row["pivot"]
        dx, dz = row["translation"]
        row["suggested_polygon"] = [
            [round(a + dx + c * (x - a) - s * (z - b), 2), round(b + dz + s * (x - a) + c * (z - b), 2)]
            for x, z in data["outlines"][i]
        ]
    return result
