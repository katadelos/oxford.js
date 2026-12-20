"""Spatial selections over one static model survey. All distances in BNG metres."""

from collections import Counter
import math
import re

DISTRICTS = {
    "gloucester-green": [-47, 23, 109, 163],
    "new-botley": [-1200, 80, -875, 525],
    "bulstake": [-1450, 150, -1200, 400],
    "osney": [-885, 225, -550, 690],
}


def slug(text):
    return re.sub("[^a-z0-9]+", "-", text.lower()).strip("-")


def extent(points, margin=0):
    xs, zs = zip(*[p[:2] for p in points])
    return [min(xs) - margin, min(zs) - margin, max(xs) + margin, max(zs) + margin]


def overlaps(a, b, gap=0):
    return all(a[i] <= b[i + 2] + gap and b[i] <= a[i + 2] + gap for i in (0, 1))


def inside(bounds, p):
    return p and bounds[0] <= p[0] <= bounds[2] and bounds[1] <= p[1] <= bounds[3]


def centre(box):
    return [(box[i] + box[i + 2]) / 2 for i in (0, 1)]


def compact(owner):
    return {k: v for k, v in owner.items() if k != "frames"} if owner else None


def matches(owner, modules):
    return owner and any(frame["source"] in modules for frame in owner.get("frames", [owner]))


def place(data, name):
    found = [p for p in data["places"] if slug(p[0]) == slug(name)]
    if not found:
        raise ValueError(f"Unknown place {name!r}. Use ./oxford places")
    return found[0]


def valid(p):
    return len(p) >= 3 and all(x is not None and z is not None for x, z in p)


def polygons(data):
    for idx, (p, owner) in enumerate(zip(data["outlines"], data["owners"], strict=True)):
        if valid(p):
            yield idx, p, owner


def architecture(data, key):
    matches = [b for b in data["architecture"] if b["id"] == key]
    if len(matches) > 1:
        raise ValueError(f"Duplicate building ID {key}")
    if not matches and "/" in str(key):
        raise ValueError(f"No building with ID {key}. Use inspect --at or --place to list nearby IDs.")
    return matches[0] if matches else None


def building(data, key):
    if str(key).isdigit():
        index = int(key)
        if index < len(data["outlines"]) and valid(data["outlines"][index]):
            return index
        raise ValueError("No valid outline with that index")
    _, a, b = place(data, key)[:3]
    # Viewpoints stand in the street, sometimes closer to a neighbour.
    # Prefer the construction function whose name matches the landmark.
    name = slug(key).replace("-", "")

    def rank(item):
        idx, points, owner = item
        box = extent(points)
        d = math.dist(centre(box), [a, b])
        fn = slug((owner or {}).get("function", "")).replace("-", "")
        area = (box[2] - box[0]) * (box[3] - box[1])
        return (d > 65 or fn != name, area < 12, d)

    return min(polygons(data), key=rank)[0]


def changed_points(current, previous):
    """Compare model coordinates, ignoring renumbered outlines and source lines."""

    def shapes(model):
        heights = {s["footprint"]: (s["base"], s["top"]) for s in model["city"]["shells"] if "footprint" in s}
        for i, points, _ in polygons(model):
            yield ("plot", tuple(map(tuple, points)), heights.get(i)), points
        for street in model["streets"]:
            yield ("street", repr(street)), street[0]
        for reach in model["water"]:
            yield ("water", tuple(map(tuple, reach))), reach

    pending = {}
    for key, points in shapes(previous):
        pending.setdefault(key, []).append(points)
    for key, points in shapes(current):
        if pending.get(key):
            pending[key].pop()
        else:
            yield from points
    for items in pending.values():
        for points in items:
            yield from points


def scope(args, data, modules=None, previous=None):
    if args.bounds:
        bounds = args.bounds
    elif args.building:
        model = architecture(data, args.building)
        outline = model["outline"] if model else data["outlines"][building(data, args.building)]
        bounds = extent(outline, 4)
    elif args.district and slug(args.district) in DISTRICTS:
        bounds = DISTRICTS[slug(args.district)]
    elif args.at or args.place or args.district:
        p = args.at or place(data, args.place or args.district)[1:3]
        bounds = extent([p], args.radius)
    elif modules:
        pts = list(changed_points(data, previous)) if args.changed and previous else []
        # Material-only edits can leave every recorded shape unchanged.
        for model in () if pts else (data, previous):
            if not model:
                continue
            for _, p, owner in polygons(model):
                if matches(owner, modules):
                    pts.extend(p)
            for owner, street in zip(model["roadOwners"], model["streets"]):
                if matches(owner, modules):
                    pts.extend(street[0])
        if not pts:
            raise ValueError("No traced geometry for those files. Supply --at or --bounds.")
        bounds = extent(pts, 6)
    else:
        raise ValueError("Specify --district, --place, --at, --bounds, --building, --module or --changed")
    if not all(math.isfinite(x) for x in bounds) or any(bounds[i + 2] <= bounds[i] for i in (0, 1)):
        raise ValueError("Expected west < east and north < south in survey metres")
    return [round(x, 2) for x in bounds]


def inventory(data, bounds, limit, exact=None):
    focus = centre(bounds)
    shells = {s["footprint"]: s for s in data["city"]["shells"] if "footprint" in s}
    plots = []
    for idx, p, owner in polygons(data):
        box = extent(p)
        if not overlaps(bounds, box) or exact is not None and idx != exact:
            continue
        at = centre(box)
        row = dict(
            outline=idx,
            at=[round(v, 2) for v in at],
            owner=compact(owner),
            polygon=[[round(x, 2), round(z, 2)] for x, z in p],
        )
        if idx in shells:
            shell = shells[idx]
            row.update(base=shell["base"], wall_top=shell["top"])
        if exact is not None:
            row["owner"] = owner
        plots.append(row)
    plots.sort(key=lambda r: math.dist(focus, r["at"]))
    roads = []
    for index, (street, heights) in enumerate(zip(data["streets"], data["ground"])):
        line, width = street[:2]
        sections = street[3] if len(street) > 3 else None
        samples = []
        for i, p in enumerate(line):
            if not any(
                overlaps(bounds, extent([p, line[j]], width / 2))
                for j in (i - 1, i + 1)
                if 0 <= j < len(line)
            ):
                continue
            s = sections[i] if sections else {}
            samples.append([*p, heights[i], s.get("width", width), s.get("left"), s.get("right")])
        if samples:
            roads.append(dict(street=index, owner=compact(data["roadOwners"][index]), samples=samples))
    water = []
    for i, line in enumerate(data["water"]):
        points = [
            p
            for j, p in enumerate(line)
            if any(
                overlaps(bounds, extent([p, line[k]], p[2] / 2)) for k in (j - 1, j + 1) if 0 <= k < len(line)
            )
        ]
        if points:
            water.append(dict(reach=i, samples=points))
    nearby = sorted(data["places"], key=lambda p: math.dist(focus, p[1:3]))
    models = [m for m in data["architecture"] if valid(m["outline"]) and overlaps(bounds, extent(m["outline"]))]
    models.sort(key=lambda m: math.dist(focus, m["origin"]))
    return dict(
        bounds=bounds,
        buildings=[m["id"] for m in models[:limit]],
        places=[p[0] for p in nearby[:5]],
        plot_count=len(plots),
        plots=plots[:limit],
        road_count=len(roads),
        road_fields=["east", "south", "ground", "width", "left", "right"],
        roads=roads[:limit],
        water_fields=["east", "south", "width", "surface", "bed"],
        water=water[:limit],
        crossings=[r for r in data["crossings"] if inside(bounds, r["at"])][:limit],
    )


def findings(data, bounds, modules=()):
    city = data["city"]
    groups = {**city["findings"], "pavement": data["pavements"]["issues"], "geometry": data["issues"]}
    rows = []
    for group, sites in groups.items():
        for site in sites:
            if not inside(bounds, site.get("at")) and not (
                site.get("at") is None and matches(site.get("owner"), modules)
            ):
                continue
            ids = site.get("shells", [site["shell"]] if "shell" in site else [])
            outlines = [city["shells"][i].get("footprint") for i in ids]
            owners = [compact(data["owners"][i]) for i in outlines if i is not None]
            street = site.get("streetIndex", site.get("street"))
            if site.get("source") in ("Crossfall", "Street"):
                street = site["index"]
            if street is not None and 0 <= street < len(data["roadOwners"]):
                owners.append(compact(data["roadOwners"][street]))
            row = {
                k: v
                for k, v in site.items()
                if k
                not in (
                    "points",
                    "hits",
                    "distance",
                    "near",
                    "levels",
                    "polygon",
                    "routeIndex",
                    "along",
                    "review",
                    "widthFraction",
                    "from",
                    "to",
                    "affectedLength",
                )
            }
            row["kind"] = site.get("kind", group)
            if site.get("owner"):
                row["owner"] = compact(site["owner"])
            if any(owners):
                row["owners"] = [o for o in owners if o]
            if outlines:
                row["outlines"] = outlines
            rows.append(row)
    return rows


def counts(rows):
    result = Counter(r["kind"] for r in rows)
    result["walker_contacts"] = sum(r.get("walker") in ("Centre", "Shoulder") for r in rows)
    return dict(result)


def regressions(rows, before):
    # Shell and street indices change when geometry is inserted. Match by
    # location and diagnosis, consuming each previous finding at most once.
    remaining = list(before)
    result = []
    for row in rows:
        candidates = [
            (math.dist(row["at"], old["at"]) if row.get("at") and old.get("at") else math.inf, i)
            for i, old in enumerate(remaining)
            if row["kind"] == old["kind"] and row["reason"] == old["reason"]
        ]
        distance, i = min(candidates, default=(math.inf, None))
        if distance > 2:
            result.append(row)
        else:
            old = remaining.pop(i)
            if row.get("score", 0) > old.get("score", 0) or row.get("drop", 0) > old.get("drop", 0):
                result.append({**row, "previous_score": old.get("score")})
    return result
