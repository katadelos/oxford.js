"""Agent commands. One survey supplies all numeric queries, without rendering."""

import base64
from collections import Counter
import math
from pathlib import Path
import tempfile

from oxquery import (
    DISTRICTS,
    architecture,
    building,
    centre,
    compact,
    counts,
    findings,
    inventory,
    inside,
    matches,
    overlaps,
    place,
    regressions,
    scope,
    slug,
)
from oxsession import ROOT, Session, changed, revision
from oxwork import use_claim, work


def modules_for(args, commit):
    root = Session().root
    if args.module:
        suffix = args.module.removesuffix(".js") + ".js"
        options = [
            str(p.relative_to(root)) for p in (root / "src").rglob("*.js") if str(p).endswith("/" + suffix)
        ]
        if len(options) != 1:
            raise ValueError(f"Expected one source module for {suffix}. Matches: {options}")
        return options
    if args.changed:
        if root != ROOT:
            raise ValueError("Use explicit modules or bounds in a pinned scene")
        return changed(commit or "HEAD")
    return []


def references(args, data=None, bounds=None):
    from oxevidence import evidence

    query = getattr(args, "query", None)
    aliases = getattr(args, "alias", []).copy()
    if not query:
        if args.district or args.place:
            query = (args.district or args.place).replace("-", " ")
        else:
            nearby = sorted(data["places"], key=lambda p: math.dist(p[1:3], centre(bounds)))
            query = nearby[0][0]
            aliases.extend(p[0] for p in nearby[1:4] if math.dist(p[1:3], centre(bounds)) < args.radius)
    years = getattr(args, "years", None)
    n = min(args.limit, 2) if args.command == "survey" else args.limit
    result = evidence(
        query,
        roots=args.roots,
        sources=getattr(args, "source", ()),
        aliases=aliases,
        limit=n,
        years=years,
        ocr=getattr(args, "ocr", False),
        refresh=getattr(args, "refresh", False),
    )
    if years:
        result["excerpt_years"] = years
    return result


def split(items):
    return [v.strip() for item in items or [] for v in item.split(",")]


def facade_view(args, model, name):
    faces = {face["id"]: face for face in model["elevations"]}
    key = args.elevation or ("front" if "front" in faces else next(iter(faces), None))
    if key not in faces:
        raise ValueError("Choose an elevation from " + ", ".join(faces))
    face = faces[key]
    yaw = face["yaw"]
    heading = -math.degrees(yaw) % 360
    a, b = face["origin"]
    aspect = args.size[0] / max(1, args.size[1])
    top = face["top"]
    if not args.elevation or key == "front":
        top = max(top, model["eaves"] + model.get("roof", {}).get("rise", 0))
    width = face["width"]
    if name == "elevation":
        return dict(mode="top", at=[a, b], heading=heading, above=top / 2, pitch=0,
                    datum=face["datum"], span=args.span or max(width, aspect * top) * 1.12, distance=3)
    if name == "detail":
        items = {p["id"]: p for p in face["openings"] + face["parts"]}
        key = args.part or next(iter(items), None)
        if key not in items:
            raise ValueError("Choose a detail from " + ", ".join(items))
        item = items[key]
        x, y = item["x"], item["y"]
        span = args.span or max(item["width"], aspect * item["height"]) * 1.28
        return dict(mode="top", at=[a + x * math.cos(yaw), b - x * math.sin(yaw)],
                    datum=face["datum"], heading=heading, above=y, pitch=0, span=span, distance=2)
    distance = max(5, min(10, width * .74, top * 1.1))
    above = args.above if args.above is not None else 1.65
    pitch = math.degrees(math.atan2(min(4.5, top * .4, above + distance * .32) - above, distance))
    return dict(mode="street", at=[a + distance * math.sin(yaw), b + distance * math.cos(yaw)],
                heading=heading if args.heading is None else args.heading, above=above,
                pitch=pitch if args.pitch is None else args.pitch)


def scoped_views(args, data, box, polygon, model, out, images):
    at = centre(box)
    heading, pitch, above = 0, 0, 1.7
    if args.place:
        p = place(data, args.place)
        at = [round(v, 3) for v in p[1:3]]
        heading, above, pitch = p[3:6]
    span = args.span or max(box[2] - box[0], (box[3] - box[1]) * args.size[0] / max(1, args.size[1]))
    if args.heading is not None:
        heading = args.heading
    names = split(args.views) or (["elevation", "detail" if args.part else "street"] if model else
                                 ["street"] if args.place or args.at else ["plan"])
    if not model and (args.elevation or args.part or {"detail", "elevation"}.intersection(names)):
        raise ValueError("Select an authored --building ID for elevation or detail views")
    if args.overlay:
        names += split([args.overlay])
    if args.compare == "earth":
        if args.pitch is not None or args.above is not None or args.span is not None:
            raise ValueError(
                "Earth comparison uses the selected bounds, 30° oblique pitch and 4 m aim height"
            )
        # Earth reference panels are square. Keep the same vertical extent.
        args.size = [args.size[0]] * 2
        from oxmeasure import earth_reference
        import numpy as np

        reference = out.with_name(out.stem + "-earth.png")
        shot = earth_reference(
            np.array(polygon), ["0:90", f"{heading}:30"], args.level, reference, args.offline
        )
        images["earth"] = str(reference)
        at, span = shot["at"], shot["span_m"]
        names = ["plan", "oblique"]
    views = []
    for name in names:
        mode = {"plan": "top", "oblique": "top", "reverse": "street", "footprints": "plots"}.get(name, name)
        if mode not in ("street", "top", "plots", "os", "elevation", "detail"):
            raise ValueError(f"Unknown view {name}. Choose street, reverse, elevation, detail, oblique, plan, os or plots")
        view = dict(
            mode=mode,
            at=at,
            span=span,
            weather=args.weather,
            time=float(args.time) if args.time.isdigit() else args.time,
        )
        if model and name in ("elevation", "detail", "street"):
            view.update(facade_view(args, model, name))
        elif mode == "street":
            view.update(
                heading=(heading + (180 if name == "reverse" else 0)) % 360,
                above=args.above if args.above is not None else above,
                pitch=args.pitch if args.pitch is not None else pitch,
            )
        elif name == "oblique":
            view.update(
                heading=heading,
                pitch=args.pitch if args.pitch is not None else -30,
                above=args.above if args.above is not None else 4,
            )
        views.append(view)
    return views


def render(args, commit, data=None, box=None, polygon=None, model=None):
    out = args.out or Path(tempfile.mkdtemp(prefix="ox-render-")) / "sheet.png"
    out = out.resolve()
    if out.suffix.lower() not in (".jpg", ".jpeg", ".png", ".webp"):
        raise ValueError("Choose a PNG, JPEG or WebP output")
    out.parent.mkdir(exist_ok=True, parents=True)
    images = {}
    photos = []
    if args.camera or args.save_camera:
        import json, re
        from oxsession import CACHE, lock
        name = args.camera or args.save_camera
        if not re.fullmatch(r"[a-zA-Z0-9_-]{1,48}", name) or args.compare == "earth" or args.match:
            raise ValueError("Use a simple name and model cameras only")
        path = CACHE / "cameras" / (name + ".json")
    if args.court and (not args.at or args.views or args.overlay or args.compare == "earth"):
        raise ValueError("Choose --at with --court and omit --views and overlays")
    if args.camera:
        if args.save_camera or args.views or args.overlay or args.elevation or args.part or any(
                v is not None for v in (args.heading, args.above, args.pitch, args.span)):
            raise ValueError("Saved cameras already define the views and pose")
        saved = json.loads(path.read_bytes())
        views, args.size, args.columns = saved["views"], saved["size"], saved["columns"]
    elif args.match:
        from oxdossier import reference
        if args.views or args.elevation or args.part or args.overlay or args.compare == "earth" or any(
                v is not None for v in (args.above, args.heading, args.span, args.pitch)):
            raise ValueError("--match takes its views and pose from the selected photographs")
        views = []
        for spec in args.match:
            source = reference(spec)
            camera = source.get("camera")
            if not camera:
                raise ValueError(f"No saved camera for {spec}")
            width, height = camera["size"]
            frame_height = max(1, round(args.size[0] * height / width))
            views.append({**camera, "frameHeight": frame_height, "weather": args.weather,
                          "time": float(args.time) if args.time.isdigit() else args.time})
            photos.append(source)
        args.size[1] = max(v["frameHeight"] for v in views)
        args.columns = 1
    else:
        views = scoped_views(args, data, box, polygon, model, out, images)
        if args.court:
            first = views[0]
            views = [dict(first, heading=(first["heading"] + turn) % 360) for turn in (0, 90, 180, 270)]
    w, h = args.size
    if not 0 < args.columns <= 8 or not 0 < min(w, h) or w * h * len(views) > 32000000:
        raise ValueError("Choose 1–8 columns and a sheet up to 32 megapixels")
    stats = {}
    for label, session, path in [("current", Session(), out)] + (
        [("before", Session(commit), out.with_name(out.stem + "-before" + out.suffix))] if commit else []
    ):
        info = session.command("render", output=str(path), views=views, width=w, height=h,
                               columns=args.columns, touch=args.touch)
        stats[label] = {k: info[k] for k in ("cached", "update", "invalidated", "timing")}
        images[label] = str(path)
    result = dict(files=images, views=views, stages=stats)
    if args.save_camera:
        from oxdossier import save
        target = CACHE / "cameras" / (name + ".json")
        with lock(target.with_suffix(".lock")):
            save(target, dict(views=views, size=args.size, columns=args.columns))
    if args.camera or args.save_camera:
        result["camera"] = name
    if photos:
        from PIL import Image, ImageDraw, ImageFont
        from oxdevelop import save_png
        board = Image.new("RGB", (2 * w, sum(v["frameHeight"] + 26 for v in views)), "#152621")
        draw, font = ImageDraw.Draw(board), ImageFont.load_default(size=14)
        y = 0
        with Image.open(out) as image:
            for i, (view, source) in enumerate(zip(views, photos)):
                height = view["frameHeight"]
                with Image.open(source.get("original") or source["file"]) as original:
                    if list(original.size) != view["size"]:
                        raise ValueError("The saved photograph dimensions differ from its camera")
                    board.paste(original.resize((w, height), Image.Resampling.LANCZOS), (0, y))
                board.paste(image.crop((0, i * h, w, i * h + height)), (w, y))
                y += height
                caption = " · ".join(filter(None, (source.get("copyright"), source.get("date"),
                                                    source.get("role") or args.match[i])))
                draw.text((8, y + 4), caption, font=font, fill="#faf6eb")
                y += 26
        matched = out.with_name(out.stem + "-matched.png")
        save_png(board, matched)
        images["matched"] = str(matched)
    if args.cost:
        from argparse import Namespace
        result["cost"] = cost(Namespace(names=args.cost, places=[], compare=commit, size=args.size,
                                         limit=args.limit, touch=args.touch), Session())
        if result["cost"]["update"] != "cached":
            raise ValueError("Scene changed between render and cost. Repeat the command.")
    return result


def metrics(data, box, rows):
    from oxfit import score

    return {**score(data, box), "issues": counts(rows)}


def cost(args, live):
    names = split(args.names + args.places)
    if not names or not all(names):
        raise ValueError("Choose one or more cameras, e.g. ./oxford cost carfax market-parade")
    width, height = args.size
    if min(width, height) < 1:
        raise ValueError("Choose a positive viewport width and height")
    commit = revision(args.compare) if args.compare else None
    settings = dict(width=width, height=height, touch=args.touch)
    now = live.command("cost", views=names, limit=args.limit, **settings)
    views = now["views"]
    if commit:
        # Keep the same bearings and locations even for newly named viewpoints.
        old = Session(commit).cost_baseline([v["pose"] for v in views], **settings)

    fields = ("calls", "triangles", "instances", "single")

    def totals(groups):
        return {field: sum(g[field] for g in groups) for field in fields}

    def top(groups, field):
        return sorted(groups, key=lambda g: (-g[field], g["kind"]))[:args.limit]

    for i, view in enumerate(views):
        view.pop("pose")
        groups = view.pop("groups")
        view.update(totals(groups), topCalls=top(groups, "calls"), topTriangles=top(groups, "triangles"))
        if commit:
            before = old[i]
            view["before"] = totals(before)
            view["delta"] = {field: view[field] - view["before"][field] for field in fields}
            previous = {g["kind"]: g for g in before}
            growth = [dict(kind=g["kind"], **{
                key: g[key] - previous.get(g["kind"], {}).get(key, 0) for key in fields
            }) for g in groups]
            view["extraCalls"] = top([g for g in growth if g["calls"] > 0], "calls")
            view["extraTriangles"] = top([g for g in growth if g["triangles"] > 0], "triangles")
    return dict(**settings, update=now["update"], timing=now["timing"], invalidated=now["invalidated"], compare=commit, views=views,
                scope="Estimated static colour pass. Excludes animation, shadows, post-processing and GPU timing.")


def prepare_audit(args):
    import oxaudit
    if args.integrated and not args.replay:
        raise ValueError("--integrated requires --replay NAME")
    # Resolve the scan before checking its output path or inferring
    # narrower bounds from a walking line inside a larger claim.
    if args.claim:
        use_claim(args)
    oxaudit.prepare(args)
    args._prepared = True


def run(args):
    op = args.command
    if op == "audit":
        if not getattr(args, "_prepared", False):
            prepare_audit(args)
    elif getattr(args, "claim", None):
        use_claim(args)
    scan = None
    if op in ("iterate", "fit", "cost") and getattr(args, "scan", None):
        from oxaudit import plate

        scan = plate(args.scan, args.scan_bounds)
    if op in ("dossier", "align"):
        import oxdossier
        return oxdossier.run(args)
    if op == "heritage":
        import oxheritage
        return oxheritage.run(args)
    if op == "streetview":
        import oxstreetview
        return oxstreetview.run(args)
    if op == "work" and args.action == "open":
        from oxdevelop import open_work
        return open_work(args)
    if op in ("develop", "sheet", "component", "workshop") or (op == "cost" and args.building):
        import oxdevelop
        return oxdevelop.run(args, scan=scan)
    if op == "cost" and args.session:
        raise ValueError("--session applies to cost --building")
    if op in ("discover", "pull"):
        import oxdiscover
        return oxdiscover.run(args)
    if op == "archive":
        from oxarchive import archive

        return [archive(url, offline=args.offline, refresh=args.refresh) for url in args.urls]
    live = Session(session=getattr(args, "session", None))
    if op in ("status", "stop"):
        return live.command(op)
    if op in ("reload", "start"):
        sources = modules_for(args, None) if op == "reload" else []
        if op == "reload" and not sources:
            live.command("reload")
        data = live.survey(refresh=True, modules=sources)
        result = dict(**live.command("status"), coverage=data["city"]["coverage"])
        if op == "reload" and (args.module or args.changed):
            result.update(modules=sources, plots=sum(matches(o, sources) is True for o in data["owners"]))
        return result
    if op == "places":
        return [p[0] for p in live.survey()["places"] if slug(args.filter) in slug(p[0])]
    if args.limit < 1:
        raise ValueError("--limit must be positive")
    if op == "simulate":
        if not 0 < args.step <= .25 or not 0 < args.seconds < math.inf or not all(map(math.isfinite, args.at)):
            raise ValueError("Use finite coordinates, positive seconds and a step in (0, 0.25]")
        if args.plot and (args.traffic_only or args.open_roads or not 4 <= args.span <= 56 or args.plot.suffix.lower() != ".png"):
            raise ValueError("Use --plot FILE.png with walkers enabled and --span between 4 and 56 metres")
        result = live.command(op, at=args.at, seconds=args.seconds, step=args.step, limit=args.limit,
                              span=args.span if args.plot else None,
                              daypart=args.time, weather=args.weather,
                              walkers=not (args.traffic_only or args.open_roads), openRoads=args.open_roads)
        if args.plot:
            args.plot.parent.mkdir(parents=True, exist_ok=True)
            args.plot.write_bytes(base64.b64decode(result.pop("png"), validate=True))
            result["plot"] = str(args.plot.resolve())
        return result
    if op == "cost":
        return cost(args, live)
    if op == "work" and (args.action in ("list", "release") or args.action == "neighbours" and args.name):
        return work(args, None)
    if op == "evidence" and args.query:
        return references(args)
    if op == "iterate":
        from oxiterate import iterate

        source = modules_for(args, None)[0] if args.module else None
        if args.district and slug(args.district) not in DISTRICTS:
            raise ValueError("Select a district from " + ", ".join(DISTRICTS))
        box = None if source else scope(args, None)
        return iterate(live, box, source, args.limit, args.fit, scan=scan)
    if op == "audit":
        import oxaudit

        if getattr(args, "replay", None):
            import oxclearance
            return oxclearance.run(args, live)
    ref = getattr(args, "compare", None) or ("HEAD" if getattr(args, "regressions", False) else None)
    commit = revision(ref) if ref and not (op == "render" and ref == "earth") else None
    if op == "render" and (args.match or args.camera):
        return render(args, commit)
    modules = modules_for(args, commit)
    if args.changed and not modules:
        return dict(modules=[], message="No changed model inputs")
    needs_scene = (
        op not in ("work", "measure", "render", "evidence")
        or modules
        or args.building
        or args.place
        or op == "evidence"
        or args.district
        and slug(args.district) not in DISTRICTS
    )
    if op == "audit" and (args.path or args.streets):
        from oxsession import stamp

        inputs = stamp(live.root)
    data = live.survey() if needs_scene else None
    previous = Session(commit).survey() if commit and (op != "render" or args.changed) else None
    if args.changed and not previous:
        previous = Session(revision("HEAD")).survey()
    if op == "measure" and args.polygon:
        polygon = args.polygon
    else:
        box = scope(args, data, modules, previous)
        if op == "work":
            return work(args, box)
        if op == "evidence":
            return references(args, data, box)
        x, y, X, Y = box
        model = architecture(data, args.building) if args.building else None
        exact = building(data, args.building) if args.building and not model else None
        polygon = data["outlines"][exact] if exact is not None else [[x, y], [X, y], [X, Y], [x, Y]]
        if model:
            polygon = model["outline"]
    if op == "measure":
        from oxmeasure import measure

        return measure(
            polygon,
            out=args.out,
            earth=args.earth,
            level=args.level,
            views=split(args.views),
            lidar_dir=args.lidar_dir,
            offline=args.offline,
            refresh=args.refresh,
        )
    if op == "render":
        return render(args, commit, data, box, polygon, model)
    if op == "inspect":
        return model or inventory(data, box, args.limit, exact)
    if op == "fit":
        from oxfit import fit

        return fit(data, box, args.limit, scan=scan)
    rows = findings(data, box, modules)
    old = findings(previous, box, modules) if commit else []
    if model:
        rows = [r for r in rows if r.get("building", model["id"]) == model["id"]]
        old = [r for r in old if r.get("building", model["id"]) == model["id"]]
    if op == "audit":
        paths, streets, _ = oxaudit.probe(args, live, data, box)
        if paths and stamp(live.root) != inputs:
            raise ValueError("Inputs changed during the path check. Rerun for a consistent survey.")
        return oxaudit.audit(args, data, box, rows, previous if commit else None, old, paths, streets, model)
    if op == "lint":
        if args.regressions:
            rows = regressions(rows, old)
        if args.kind:
            rows = [r for r in rows if r["kind"] in args.kind]
        rows.sort(key=lambda r: -r.get("score", 100 if r["kind"] == "invalid" else 50))
        args._all_findings = rows
        return dict(
            bounds=box,
            counts=counts(rows),
            total=len(rows),
            findings=rows[: args.limit],
            baseline=commit,
            before=counts(old) if commit else None,
        )
    if op == "score":
        current = metrics(data, box, rows)
        if not commit:
            return current
        before = metrics(previous, box, old)
        delta = {
            k: round(v - before[k], 2)
            for k, v in current.items()
            if isinstance(v, (float, int)) and before[k] is not None
        }
        delta["issues"] = dict(Counter(current["issues"]))
        for key, n in before["issues"].items():
            delta["issues"][key] = delta["issues"].get(key, 0) - n
        return dict(baseline=commit, before=before, after=current, delta=delta)
    from oxfit import components, masks
    from oxmeasure import CACHE

    # Show candidate omissions separately from the aggregate match.
    current, origin, _, survey, model, _, _ = masks(data, box, 24)
    current["issues"] = counts(rows)
    _, stats, candidates = components(survey, model, 24)
    missing = []
    for gap, size, label, _ in candidates:
        if gap / size < 0.65:
            continue
        x, z, w, h = map(int, stats[label, :4])
        missing.append(
            dict(
                at=(origin + [(x + w / 2) / 2, (z + h / 2) / 2]).tolist(),
                os_m2=size / 4,
                uncovered_m2=gap / 4,
            )
        )
    sheets = [
        key for key, a, b, w, h in data["plates"] if key not in ("wide", "windrush", "vale", "woodstock", "kidlington") and overlaps(box, [a, b, a + w, b + h])
    ]
    lidar = []
    for tile in sorted((CACHE / "lidar").glob("*_*")):
        if (tile / "dsm.tif").exists() and (tile / "dtm.tif").exists():
            a, b = map(int, tile.name.split("_"))
            if overlaps(box, [a, b, a + 128, b + 128]):
                lidar.append(str(tile))
    earth = [
        str(image)
        for image in (CACHE / "earth").glob("*.png")
        if inside(box, list(map(int, image.stem.split("_")[:2])))
    ]
    return dict(
        **inventory(data, box, args.limit, exact),
        score=current,
        possible_omissions=missing[: args.limit],
        sheets=sheets,
        cached_lidar=lidar[: args.limit],
        cached_earth=earth[: args.limit],
        evidence=references(args, data, box),
    )
