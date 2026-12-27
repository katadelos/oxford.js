"""Local plate, elevation and clearance review using existing survey geometry."""

from collections import defaultdict
from itertools import groupby
import math

import cv2
import numpy as np

from heatmap import discrepancies, rasterise
from oxfit import masks, xy
from oxquery import compact, counts, extent, overlaps, polygons, regressions


def prepare(args):
    for i, coords in enumerate(args.path):
        if len(coords) < 4 or len(coords) % 2 or not all(map(math.isfinite, coords)):
            raise ValueError("Each --path needs two or more finite EAST SOUTH pairs")
        points = [[x, y] for x, y in zip(coords[::2], coords[1::2])]
        if sum(math.dist(a, b) for a, b in zip(points, points[1:])) > 10000:
            raise ValueError("Keep each path within 10 km")
        args.path[i] = points
    if args.path and not any((args.bounds, args.at, args.building, args.module, args.place, args.district, args.changed)):
        args.bounds = extent([p for path in args.path for p in path], 3)
    if args.out and args.out.suffix.lower() != ".png":
        raise ValueError("Choose a PNG output")
    if bool(args.scan) != bool(args.scan_bounds):
        raise ValueError("Use --scan FILE with --scan-bounds WEST NORTH EAST SOUTH")
    if args.scan and args.out and args.out.resolve() == args.scan.resolve():
        raise ValueError("Keep the overlay separate from the reference scan")


def plate(path, bounds):
    """Register a private hatched crop on the same half-metre grid as the atlas."""
    from oxhatch import hatched_ink

    west, north, east, south = bounds
    if not (west < east and north < south and np.isfinite(bounds).all()):
        raise ValueError("Invalid --scan-bounds")
    raw = cv2.imread(str(path), cv2.IMREAD_GRAYSCALE)
    if raw is None:
        raise ValueError(f"Cannot read {path}")
    x, y = raw.shape[1] / (east - west), raw.shape[0] / (south - north)
    if abs(x / y - 1) > .03 or not 4 <= x <= 50:
        raise ValueError("Use a north-up hatched crop at 4–50 pixels/metre with square pixels")
    ink, unknown = hatched_ink(raw, x)
    layers = np.dstack((raw, ink, ~unknown, unknown)).astype("B")

    def transform(origin, ppm):
        # Pixel centres are half a source / destination pixel inside the edges.
        return np.array([[ppm / x, 0, ppm * (west - origin[0] + .5 / x) - .5],
                         [0, ppm / y, ppm * (north - origin[1] + .5 / y) - .5]])

    def sample(origin, shape):
        grid = cv2.warpAffine(layers, transform(origin, 2), shape[::-1], flags=cv2.INTER_NEAREST,
                              borderValue=(255, 0, 0, 0))
        return cv2.split(grid)

    # Keep the original linework for reading labels and narrow passages.
    sample.image = lambda o, size, ppm: cv2.warpAffine(raw, transform(o, ppm), size, borderValue=255)
    sample.reference = [str(path.resolve()), bounds, path.stat().st_mtime_ns]
    return sample


def apertures(face):
    yield from face["openings"]
    for item in face["parts"]:
        if item.get("leaf") or item.get("kind") in ("shopfront", "bay", "entrance", "vent", "passage", "louvres", "oriel", "rose"):
            yield item


def exposed(model, context, *, require_shell=False):
    """Review exposed runs of a V2 envelope. Match split faces by plane, not spelling."""
    points = np.array(model["outline"])
    if len(points) != 4 or not np.isfinite(points).all():
        return
    bounds = extent(points)
    near = [p for box, p in context if overlaps(box, bounds, .5)]

    def occupied(q):
        return any(cv2.pointPolygonTest(p, tuple(q), False) >= 0 for p in near)

    for side, a, b in zip(("front", "right", "rear", "left"), points, np.roll(points, -1, axis=0)):
        length = np.linalg.norm(b - a)
        reason = model.get("blindWalls", {}).get(side)
        if length < 3 or isinstance(reason, str) and reason.strip():
            continue
        tangent = (b - a) / length
        normal = np.array([-tangent[1], tangent[0]])
        spans, faces = [], []
        for face in model["elevations"]:
            direction = np.array([math.cos(face["yaw"]), -math.sin(face["yaw"])])
            offset = face["origin"] - a
            if direction @ tangent < .985 or abs(offset @ normal) > .45:
                continue
            centre = offset @ tangent
            if centre + face["width"] / 2 < 0 or centre - face["width"] / 2 > length:
                continue
            faces.append(face["id"])
            for item in apertures(face):
                x, half = centre + item.get("x", 0), item["width"] / 2
                spans.append((x - half, x + half))
        steps = math.ceil(length / .3)
        samples = a + .35 * normal + np.outer((np.arange(steps) + .5) / steps, b - a)
        # A stepped compound can have no masonry at part of the envelope.
        # Narrow buttresses mustn't split one pierced elevation into blank strips.
        visible = np.array([not occupied(q) and (not require_shell or occupied(q - .6 * normal))
                            for q in samples], "B")
        visible = cv2.morphologyEx(visible[:, None], cv2.MORPH_CLOSE, np.ones((5, 1), "B"),
                                   borderType=cv2.BORDER_CONSTANT, borderValue=0).ravel() | visible
        end = 0
        for clear, group in groupby(visible):
            start = end
            end += sum(1 for _ in group)
            lo, hi = start * length / steps, end * length / steps
            if not clear or hi - lo < 3 or any(l < hi and r > lo for l, r in spans):
                continue
            yield dict(building=model["id"], side=side, planes=faces, length_m=round(float(hi-lo), 2),
                       start=xy(a + lo * tangent), end=xy(a + hi * tangent),
                       owner=compact(model.get("declaration") or model.get("owner")))


def review(model, plates, neighbours, scan):
    """Single-builder cost pass. Never load the city to infer party walls."""
    outline = model["outline"]
    match = masks(dict(plates=plates, outlines=[outline]), extent(outline, 1), 3, scan=scan)[0]
    area = match["model_m2"]
    context = [(extent(p), np.asarray(p, "f")) for p in neighbours]
    return dict(scope="V2 envelope, workshop neighbours or last surveyed ranges for isolated plots",
                reference=scan.reference[0] if scan else "bundled OS (mixed revisions)",
                period=model.get("period"), os_coverage_pct=match["coverage_pct"],
                envelope_on_ink_pct=round(100 * match["overlap_m2"] / area, 1) if area else None,
                excess_m2=match["excess_m2"], check_walls=list(exposed(model, context)))


def repeated(models):
    groups = defaultdict(list)
    for model in models:
        # Match opening patterns across differently named plots and paint colours.
        face = [(f["yaw"] - model["yaw"], list(apertures(f))) for f in model["elevations"]]
        layout = sorted((o["kind"], round(o.get("x", 0), 1), round(o.get("y", 0), 1),
                         round(o["width"], 1), round(o["height"], 1))
                        for yaw, items in face if math.cos(yaw) > .985 for o in items)
        if layout:
            groups[tuple(layout)].append(model["id"])
    return sorted((ids for ids in groups.values() if len(ids) >= 3), key=len, reverse=True)


def patches(mask, origin, limit):
    _, _, stats, centres = cv2.connectedComponentsWithStats(mask)
    ranked = sorted(range(1, len(stats)), key=lambda i: -stats[i, 4])
    return [dict(m2=int(stats[i, 4]) / 4, at=xy(origin + (centres[i] + .5) / 2),
                 bounds=xy(np.tile(origin, 2) + np.r_[stats[i, :2], stats[i, :2] + stats[i, 2:4]] / 2))
            for i in ranked[:limit]]


def street_paths(data, box):
    """Clip in centimetres. Keep disjoint visits to the window separate."""
    a, b, A, B = (round(v * 100) for v in box)
    rect = (a, b, A - a + 1, B - b + 1)
    for i, street in enumerate(data["streets"]):
        if street is None:
            continue
        points = street[0]
        if not overlaps(box, extent(points)):
            continue
        line = []
        for p, q in zip(points, points[1:]):
            hit, start, end = cv2.clipLine(rect, tuple(round(v * 100) for v in p), tuple(round(v * 100) for v in q))
            if not hit or start == end:
                continue
            start, end = [[v / 100 for v in point] for point in (start, end)]
            if line and line[-1] != start:
                yield i, line
                line = []
            if not line:
                line.append(start)
            line.append(end)
        if line:
            yield i, line


def probe(args, live, data, box, **options):
    streets = list(street_paths(data, box)) if args.streets else []
    routes = args.path + [line for _, line in streets]
    if not routes:
        return [], streets, None
    reply = live.command("probe", paths=routes, **options)
    if len(reply["paths"]) != len(routes):
        raise ValueError("Incomplete route check. Repeat the audit.")
    return reply["paths"], streets, reply["timing"]


def overlay(path, origin, image, missing, excess, unknown, context, walls, routes, paths, scan):
    from PIL import Image, ImageDraw

    h, w = image.shape
    scale = min(8, 1800 / max(h, w))
    width, height = size = max(1, round(w * scale)), max(1, round(h * scale))
    grey = scan.image(origin, size, 2 * scale) if scan else cv2.resize(image, size, interpolation=cv2.INTER_NEAREST)
    pixels = cv2.cvtColor(grey, cv2.COLOR_GRAY2RGB)
    for mask, tint in [(unknown, (213, 209, 175)), (missing, (255, 150, 25)), (excess, (70, 145, 255))]:
        selected = cv2.resize(mask.astype("B"), size, interpolation=cv2.INTER_NEAREST) > 0
        pixels[selected] = (pixels[selected].astype(int) + np.array(tint) * 2) // 3
    canvas = Image.new("RGB", (max(640, width), height + 36), "white")
    canvas.paste(Image.fromarray(pixels), (0, 36))
    draw = ImageDraw.Draw(canvas)

    def point(p):
        return tuple((p - origin) * 2 * scale + [0, 36])

    for _, p in context:
        draw.line([point(q) for q in [*p, p[0]]], "#008680", 2)
    for wall in walls:
        draw.line([point(wall["start"]), point(wall["end"])], "#cf1927", 4)
    for route, path_result in zip(routes, paths, strict=True):
        draw.line(list(map(point, route)), "#1abb46", 3)
        for contact in path_result["contacts"]:
            x, y = point(contact["at"])
            draw.ellipse((x-5, y-5, x+5, y+5), "#c200ce")
    draw.text((6, 2), f"NW {origin.tolist()}    SE {xy(origin + [w / 2, h / 2])}    metres east and south", fill="#333333")
    for i, (title, colour) in enumerate([("footprint", "#008680"), ("missing", "#be6600"), ("excess", "#2466b6"),
                                         ("check wall", "#cf1927"), ("route", "#168433"), ("contact", "#c200ce")]):
        draw.text((6 + i * 99, 18), title, fill=colour)
    path.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(path)


def audit(args, data, box, rows, previous, old, paths, streets, model):
    scan = plate(args.scan, args.scan_bounds) if args.scan else None
    metrics, origin, image, ink, coverage, known, _ = masks(data, box, 3, scan=scan)
    missing, excess, _ = discrepancies((coverage > 0).astype("B"), ink, known)
    inner = np.s_[3:-3, 3:-3]
    origin += 1.5
    context = [(extent(p), np.asarray(p, "f")) for _, p, _ in polygons(data) if overlaps(box, extent(p), .5)]
    local = [m for m in data["architecture"] if overlaps(box, extent(m["outline"]))]
    models = [model] if model else local
    walls = sorted((r for m in models for r in exposed(m, context, require_shell=True)), key=lambda r: -r["length_m"])
    limit = args.limit
    ranked = sorted(rows, key=lambda r: (r.get("walker") in ("Centre", "Shoulder"), r.get("score", 50)), reverse=True)
    args._all_findings = ranked
    repeats = repeated(models)
    result = dict(reference=str(args.scan) if scan else "bundled OS (mixed revisions)", score=metrics,
                  missing=patches(missing[inner], origin, limit), excess=patches(excess[inner], origin, limit),
                  measured_ranges=len(models), wall_candidates=len(walls), check_walls=walls[:limit],
                  check_repeated_layouts=[dict(count=len(g), buildings=g[:limit]) for g in repeats[:limit]],
                  issues=counts(rows), findings=ranked[:limit], paths=paths[:len(args.path)])
    if not model:
        # Report the blind spot of an elevation audit in older districts.
        envelope = np.zeros_like(ink[inner])
        for m in local:
            rasterise(envelope, (np.array(m["outline"]) - origin) * 2)
        outside = (coverage[inner] > 0).astype("B") & (1 - envelope)
        result["outside_v2_m2"] = cv2.countNonZero(outside) / 4
        result["outside_v2"] = patches(outside, origin, limit)
    if args.streets:
        checks = paths[len(args.path):]
        hits = [dict(street=i, clipped=line, owner=compact(data["roadOwners"][i]), **p)
                for (i, line), p in zip(streets, checks, strict=True) if p["contacts"]]
        args._street_hits = hits
        result["streets"] = dict(segments=len(checks), with_contacts=len(hits), check=hits[:limit])
    if previous:
        result.update(baseline=args.compare, before=masks(previous, box, 3, scan=scan)[0], before_issues=counts(old))
        new = regressions(ranked, old)
        result.update(regressions=counts(new), new_findings=new[:limit])
    if args.out:
        overlay(args.out, origin, image[inner], missing[inner], excess[inner], ~known[inner].astype(bool),
                context, walls, args.path + [p for _, p in streets], paths, scan)
        result["overlay"] = str(args.out)
    return result
