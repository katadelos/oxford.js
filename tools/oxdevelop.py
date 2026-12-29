"""Local architecture workshop. Camera history is private to an edit session."""

import base64
from io import BytesIO
from time import perf_counter
import json
from pathlib import Path
import re
from tempfile import NamedTemporaryFile
from urllib.parse import quote

from oxregistry import surveyed, surroundings
from oxsession import CACHE, TOOLS, Session, lock

COMPONENT_VIEWS = "front,oblique,below,night,path,section,profile,vertical,rear,plan,soffit,soffit-raking,neutral,raking,silhouette,distant,construction,reflected,radial"
VIEWS = "elevation,street,left,right,entrance,roof,night,context,distant"
INSPECTION = "approach,assembly,reveal,underside,joint"
SHEET_VIEWS = VIEWS + "," + INSPECTION + ",front,detail,oblique,below,section,vertical,transverse"
PLANES = {"y": "section", "x": "vertical", "z": "transverse"}


def session_option(p):
    p.add_argument("--session", help="isolate this agent's editor, cameras and previous-pass history")


def add_parsers(commands):
    p = commands.add_parser("workshop", help="find supported targets locally, without starting the city")
    p.add_argument("action", choices=("list", "coverage"))
    p.add_argument("query", nargs="?")
    p.add_argument("--district")
    p.add_argument("--components", action="store_true")
    for name, help_text in (("develop", "open a live local building workshop"),
                            ("sheet", "render matched inspection views of an authored building"),
                            ("component", "inspect an isolated production detail and its host")):
        p = commands.add_parser(name, help=help_text)
        if name == "component":
            target = p.add_mutually_exclusive_group(required=True)
            target.add_argument("component", nargs="?", help="e.g. exeter/chamber-window")
            target.add_argument("--building", help="resolve by --elevation and --part instead")
            variants = p.add_mutually_exclusive_group()
            variants.add_argument("--variant")
            variants.add_argument("--variants", action="store_true", help="compare all variants together")
            p.add_argument("--assembled-cost", action="store_true", help="also measure the full registered host building")
            p.add_argument("--cut-y", type=float, help="horizontal section height in metres above the building datum")
            p.add_argument("--cut-x", type=float, help="vertical section offset in metres from the component centre")
            p.add_argument("--registered", metavar="NAME", help="reproject a private align registration onto this front or path")
            p.add_argument("--live", action="store_true", help="interactive loopback workshop")
        else:
            p.add_argument("building", nargs="?" if name == "develop" else None, help="e.g. high-street/22")
            p.add_argument("--context", action="store_true", help="include registered neighbours and join checks")
        if name == "sheet":
            p.add_argument("--cut-y", type=float, help="horizontal section height above elevation datum (m)")
            p.add_argument("--cut-x", type=float, help="vertical section offset from part or elevation centre (m)")
            p.add_argument("--cut-z", type=float, help="transverse section from elevation plane, positive outwards (m)")
        session_option(p)
        p.add_argument("--touch", action="store_true", help="use the touch workshop profile")
        p.add_argument("--elevation", help="elevation ID (front, or first by default)")
        if name == "develop":
            p.add_argument("--survey", action="store_true", help="open the metric survey overlay")
            p.add_argument("--photo", action="append", default=[], help="survey photo, pin or Street View JSON#view (repeatable)")
            p.add_argument("--registered", action="append", default=[], metavar="NAME", help="saved align photo for this plane (repeatable)")
            p.add_argument("--earth", action="store_true", help="fetch level and plan Google Earth survey layers")
            p.add_argument("--foreground", type=float, help="clip Earth in metres towards camera from target")
            p.add_argument("--lidar", action="store_true", help="load EA 1 m ground and roof section data for the survey")
            p.add_argument("--stop", action="store_true", help="close just this development session")
        else:
            p.add_argument("--size", type=int, nargs=2, default=(400, 392) if name == "component" else (480, 390), metavar=("W", "H"))
            p.add_argument("--views", help="comma-separated views. " + (
                COMPONENT_VIEWS if name == "component" else SHEET_VIEWS))
            p.add_argument("--part", help="named part or opening for detail views")
            p.add_argument("--reference", help="photo, building:selection or batch.json#view to include beside the model")
            p.add_argument("--compare", choices=["previous"], help="reuse the last sheet's cameras")
            p.add_argument("--physical", action="store_true", help="inspect support, attachment and clearances")
            p.add_argument("--detail-loss", action="store_true", help="compare desktop and touch geometry")
            p.add_argument("--full", action="store_true", help="include full attribution and camera data")
            p.add_argument("-o", "--output", type=Path, help="also export the completed inspection PNG")


def catalog():
    return json.loads((Session().root / "tools/oxcomponents.json").read_bytes())


def cases(args):
    """Resolve the authored address before starting a browser."""
    if args.live and args.assembled_cost:
        raise ValueError("Use --assembled-cost on a component sheet")
    if args.live and (args.cut_y is not None or args.cut_x is not None):
        raise ValueError("Use the section slider in the live editor")
    if args.live and any((args.views, args.output, args.compare, args.reference)):
        raise ValueError("Live views are selected in the editor. Use --registered for a tracing underlay.")
    if args.registered and (args.variants or args.reference):
        raise ValueError("Choose one component and one reference for --registered")
    if args.component:
        if args.part or args.elevation:
            raise ValueError("Select a named component variant or use --building with --part")
        rows = [(item, v, v) for item in catalog() if item["id"] == args.component
                for v in item["variants"] if not args.variant or v["id"] == args.variant]
        if not args.variants:
            rows = rows[:1]
    else:
        if args.variants or args.variant or not args.part:
            raise ValueError("Use --building ID --elevation FACE --part ID")
        rows = [(item, v, addr) for item in catalog() if item["building"] == args.building
                for v in item["variants"] for addr in [v, *v.get("also", [])]
                if addr["part"] == args.part and (not args.elevation or addr["elevation"] == args.elevation)]
        if len(rows) > 1:
            raise ValueError("Choose an elevation from " + ", ".join(addr["elevation"] for _, _, addr in rows))
    if not rows and args.building:
        return stock(args)
    if not rows:
        raise ValueError("No isolated recipe for that address. See workshop list --components or use a building sheet")
    if args.live and args.variants:
        raise ValueError("Choose a single live --variant")
    args.building = rows[0][0]["building"]
    return [dict(component=item["id"], variant=v["id"], part=a["part"], elevation=a["elevation"])
            for item, v, a in rows]


def save_png(image, path):
    buf = BytesIO()
    image.save(buf, format="PNG", compress_level=1)
    atomic(path, buf.getvalue())


def atomic(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(dir=path.parent, delete=False) as temp:
        temp.write(data)
    Path(temp.name).replace(path)


def elevation_image(building, elevation, path, size, plane=None):
    from oxregistry import resolve
    result = Session(session="photos").command("dev", action="sheet", id=building, touch=False, selection=resolve(building),
                                             elevation=elevation, views=["elevation"], size=size, raw=True, plane=plane)
    tile = result["tiles"][0]
    atomic(path, base64.b64decode(tile["png"]))
    return dict(model=result["model"], span=tile["span"], above=tile["above"])


def sheet(args, results, previous, folder, title):
    """Publish one board only after every variant has returned complete pixels."""
    tiles = CACHE / "tiles"
    rows, changed = [], []
    for result in results:
        variant = result.get("variant", "")
        history = previous.get(variant, {}).get("tiles", {})
        row = []
        for tile in result.pop("tiles"):
            name = tile["name"]
            target = tiles / (tile["key"] + ".png")
            pixels = tile.pop("png", None)
            if name in ("path", "construction", "reflected", "radial"):
                trace = tile.pop("trace", None)
                for ext, key in ((".svg", "svg"), (".json", "paths"), ("-overlay.png", "overlay")):
                    dest = tiles / (tile["key"] + ext)
                    if trace:
                        data = trace[key]
                        atomic(dest, base64.b64decode(data) if key == "overlay" else
                               (json.dumps(data) if key == "paths" else data).encode())
                    if not dest.is_file():
                        raise ValueError(f"Missing {key} for front path")
                    tile[key] = str(dest)
            if pixels:
                atomic(target, base64.b64decode(pixels, validate=True))
            if not target.is_file():
                raise ValueError(f"Missing inspection tile {name}. Repeat the command.")
            old = history.get(name, {}).get("key")
            before = tiles / (old + ".png") if args.compare and old else None
            if old != tile["key"]:
                changed.append("/".join(filter(None, [variant, name])))
            tile.update(reused=pixels is None, file=str(target))
            row.append((tile, target, before if before and before.exists() else None))
        result["views"] = [tile for tile, _, _ in row]
        rows.append((variant, row))
    compare = bool(changed and any(old for _, row in rows for _, _, old in row))
    photo, caption = None, None
    if getattr(args, "registered", None):
        from oxphoto import registered
        row = results[0]
        detail = row["detail"]
        front = next(t for t in row["views"] if t["name"] in ("front", "path"))
        source = registered(args.building, args.registered, row["elevation"], detail["x"],
                            detail["y"], front["span"], args.size)
        photo = Path(source["file"])
        row["registration"] = source
    elif args.reference:
        from oxdossier import reference
        source = reference(args.reference)
        photo = Path(source["file"])
    if photo:
        caption = " · ".join(filter(None, [source.get("copyright"), source.get("date"),
                                            source.get("role") or "Reference"]))
    signature = [title, [[t["key"], t.get("caption")] for _, row in rows for t, _, _ in row],
                 [str(photo), photo.stat().st_mtime_ns, caption] if photo else None]
    prior = previous.get("board", {})
    last = Path(prior.get("file", ""))
    if not changed and signature == prior.get("signature") and last.is_file() and not prior.get("compared"):
        path = last
    else:
        from PIL import Image, ImageDraw, ImageFont, ImageOps
        from textwrap import shorten
        width, height = args.size
        if len(rows) > 1 and len(rows[0][1]) == 1:
            rows = [("", [(dict(row[0][0], label=variant), *row[0][1:]) for variant, row in rows])]
        columns = 3 if len(rows[0][1]) == 6 else min(4, len(rows[0][1]))
        levels = 2 if compare else 1
        lines = (len(rows[0][1]) + columns - 1) // columns
        board = Image.new("RGB", ((columns + bool(photo)) * width,
                                  len(rows) * lines * levels * (height + 26) + 36), "#152621")
        draw = ImageDraw.Draw(board)
        font = ImageFont.load_default(size=15)
        draw.text((10, 8), title, font=font, fill="#faf6eb")
        if photo:
            with Image.open(photo) as original:
                ref = ImageOps.contain(ImageOps.exif_transpose(original), (width, height))
                board.paste(ref, ((width - ref.width) // 2, 36 + (height - ref.height) // 2),
                            ref if ref.mode == "RGBA" else None)
            caption = shorten(caption, width=width // 9, placeholder="…")
            draw.text((10, height + 40), caption, font=font, fill="#dfc79e")
        for j, (variant, row) in enumerate(rows):
            for i, (tile, target, old) in enumerate(row):
                x = (i % columns + bool(photo)) * width
                y = 36 + (j * lines + i // columns) * levels * (height + 26)
                for image, label in ([(old, "Previous"), (target, "Current")] if compare else [(target, "")]):
                    if image:
                        if tile["name"] == "path" and getattr(args, "registered", None):
                            board.paste(ref, (x, y), ref)
                            with Image.open(image.with_name(image.stem + "-overlay.png")) as lines_image:
                                board.paste(lines_image, (x, y), lines_image)
                        else:
                            with Image.open(image) as frame:
                                board.paste(frame, (x, y))
                    text = " · ".join(filter(None, [tile.get("label", variant), tile.get("caption", tile["name"].title()), label if image else "No baseline"]))
                    if draw.textlength(text, font=font) > width - 16:
                        text = shorten(text, width=width // 10, placeholder="…")
                    draw.text((x + 10, y + height + 4), text, font=font, fill="#dfc79e")
                    y += height + 26
        # An exported filename may be reused by a caller. Keep the internal
        # result immutable, so a stale path cannot silently change meaning.
        from tempfile import mkdtemp
        folder.mkdir(parents=True, exist_ok=True)
        path = Path(mkdtemp(prefix="view-", dir=folder)) / "sheet.png"
        save_png(board, path)
    if args.output:
        atomic(args.output, path.read_bytes())
    return dict(file=str(path), signature=signature, compared=compare), changed


def inventory(args):
    from oxregistry import inventory as buildings
    key = args.query or args.district
    out = {} if args.components else buildings(key)
    out["components"] = [
        dict(id=item["id"], building=item["building"], variants=[v["id"] for v in item["variants"]],
             assembly=item.get("assembly", False))
        for item in catalog() if not key or key.lower() in (item["id"] + " " + item["building"]).lower()
    ]
    if args.action == "coverage" and not args.components:
        out["unsupportedCount"] = len(out["unsupported"])
        out["total"] = out["count"] + out["unsupportedCount"]
        out.pop("buildings")
        out["unsupported"] = out["unsupported"][:10]
    return out


def compare_profiles(session, request, result):
    from oxdetail import compare_detail
    other = session.command("dev", **(request | dict(action="streetInventory" if request.get("street") else "cost", touch=not request["touch"], physical=False)))
    if (other["pid"], other["generation"]) != (result["pid"], result["generation"]):
        raise ValueError("Workshop changed between device profiles. Repeat the command.")
    touch, desktop = (result, other) if request["touch"] else (other, result)
    result["detailLoss"] = compare_detail(desktop.pop("inventory"), touch.pop("inventory"))


def preflight(args):
    """Reject invalid combinations before waiting for a scene, session or browser."""
    op = args.command
    if op in ("sheet", "component"):
        if op == "component" and args.live and (args.physical or args.detail_loss):
            raise ValueError("Use --physical and --detail-loss on a sheet")
        if op == "sheet":
            from math import isfinite
            cuts = {view: getattr(args, "cut_" + axis) for axis, view in PLANES.items()}
            chosen = [view for view, value in cuts.items() if value is not None]
            if not all(isfinite(cuts[view]) for view in chosen):
                raise ValueError("Section positions must be finite")
            if chosen and not args.views:
                args.views = ",".join(chosen)
            if chosen and set(chosen) - set(args.views.split(",")):
                raise ValueError("Include the corresponding views " + ",".join(chosen))
        names = (args.views or "").split(",") if args.views else []
        choices = COMPONENT_VIEWS if op == "component" else SHEET_VIEWS
        if len(set(names)) != len(names) or set(names) - set(choices.split(",")):
            raise ValueError("Choose distinct views from " + choices)
        if op == "sheet" and set(names) & {"front", "detail", "oblique", "below"} and not args.part:
            raise ValueError("These views require --part ID. Use --views " + INSPECTION + " for automatic close views.")
        if min(args.size) < 96 or max(args.size) > 2048 or (args.output and args.output.suffix.lower() != ".png"):
            raise ValueError("Use a PNG path and dimensions between 96 and 2048")
        if op == "component":
            from math import isfinite
            if not all(isfinite(x) for x in (args.cut_x, args.cut_y) if x is not None):
                raise ValueError("Section positions must be finite")
            if args.live and (args.cut_x is not None or args.cut_y is not None or args.assembled_cost):
                raise ValueError("Use section positions and assembled costs on a component sheet")
            if args.component and (args.part or args.elevation):
                raise ValueError("Select a variant or use --building ID --part ID")
            if args.building and not args.part:
                raise ValueError("Supply --part ID with --building")
            if args.live and (args.views or args.output or args.compare or args.reference or args.variants):
                raise ValueError("Choose a single live component and select views in the editor")
            if args.registered and (args.variants or args.reference or names and not {"front","path"}.intersection(names)):
                raise ValueError("Use one registered component with front or path")
    if op == "render" and args.match and (args.save_camera or args.views or args.elevation or args.part
            or args.overlay or args.compare == "earth" or args.court or any(
                v is not None for v in (args.above, args.heading, args.span, args.pitch))):
        raise ValueError("--match uses saved photo cameras. Omit other framing and camera options.")


def run(args, *, scan=None):
    from oxdossier import files
    from oxregistry import resolve

    if args.command == "workshop":
        return inventory(args)
    start = perf_counter()
    session = Session(session=args.session or "default")
    if args.command == "develop" and args.stop:
        return session.command("stop")
    component = args.command == "component"
    targets = cases(args) if component else [{}]
    building = args.building
    if not building or not re.fullmatch(r"[\w-]+(?:/[\w-][\w.-]*)*", building):
        raise ValueError("Supply an authored building ID, e.g. high-street/22")
    action = "develop" if getattr(args, "live", False) else "sheet" if component else args.command
    params = dict(action=action, id=building, touch=args.touch, elevation=getattr(args, "elevation", None))
    if action == "sheet":
        params.update(physical=getattr(args, "physical", False), detailLoss=getattr(args, "detail_loss", False))
    if component and args.assembled_cost:
        if building.startswith("workshop/"):
            raise ValueError("Select a site component for --assembled-cost. Construction specimens have no city host.")
        assembled = resolve(building, session=session.cache.name, touch=args.touch)
    if not component:
        params["selection"] = resolve(building, context=args.context, session=session.cache.name, touch=args.touch)
    if action == "develop":
        if not component and (args.survey or args.photo or args.registered or args.earth or args.lidar or args.foreground is not None):
            from oxsurveyPack import pack
            model = session.command("dev", **(params | {"action": "measure"}))["model"]
            params["survey"], params["elevation"] = pack(args, model)
        if component and args.registered:
            from oxphoto import registered
            measure = session.command("dev", **(params | targets[0] | {"action": "measure"}))
            d = measure["detail"]
            span = 1.34 * max(d["width"], d["height"])
            record = registered(building, args.registered, d["elevation"], d["x"], d["y"], span, (1000, 1000))
            params["underlay"] = dict(key=Path(record["file"]).stem, span=span, x=d["x"], y=d["y"],
                                      attribution=record.get("copyright") or "")
        return dict(**session.command("dev", **(params | targets[0])), **files(building), session=session.cache.name)
    root = session.cache / "buildings" / building / ("touch" if args.touch else "desktop")
    if action == "cost":
        if args.size != [1152, 700]:
            raise ValueError("--size applies to named cameras. Building cost counts the full model.")
        if args.names or args.places or args.compare not in (None, "previous") or args.limit < 1:
            raise ValueError("Use cost --building ID [--compare previous] [--limit N], or cost PLACE --compare REV")
        params.update(limit=args.limit)
    else:
        choices = COMPONENT_VIEWS if component else SHEET_VIEWS
        if component:
            defaults = "front" if args.variants else "front,path,oblique,section"
            if args.registered and args.views and not {"front", "path"}.intersection(args.views.split(",")):
                raise ValueError("Include front or path for a registered comparison")
        elif args.part:
            defaults = "front,oblique,joint"
        else:
            defaults = ("elevation,left,right," if args.context else "elevation,") + INSPECTION
        views = (args.views or defaults).split(",")
        if len(set(views)) != len(views) or set(views) - set(choices.split(",")):
            raise ValueError("Choose distinct views from " + choices)
        if not component and set(views) & {"front", "detail", "oblique", "below"} and not args.part:
            raise ValueError("Supply --part for detail views")
        if min(args.size) < 96 or max(args.size) > 2048 or (args.output and args.output.suffix.lower() != ".png"):
            raise ValueError("Use a PNG path and dimensions between 96 and 2048")
        photo = args.reference or getattr(args, "registered", None)
        if args.size[0] * args.size[1] * len(targets) * (len(views) + bool(photo)) * (2 if args.compare else 1) > 32000000:
            raise ValueError("Choose views and sizes up to 32 megapixels per comparison")
        params.update(size=args.size, views=views, part=args.part)
        if not component:
            params.update({"cut" + a.upper(): getattr(args, "cut_" + a, None) for a in PLANES})
        if len(targets) > 1:
            params["family"] = targets
    if component:
        if args.cut_y is not None or args.cut_x is not None:
            from math import isfinite
            if not all(isfinite(x) for x in (args.cut_x, args.cut_y) if x is not None):
                raise ValueError("Section positions must be finite")
            params.update(cutX=args.cut_x, cutY=args.cut_y)
        root = root / "components" / targets[0]["component"]
    elif args.context:
        root = root / "context"
    if action == "sheet":
        key = [args.elevation, args.part, args.size, len(targets)]
        root = root / quote(json.dumps(key, separators=(",", ":")), safe="")
    with lock(root / "history.lock"):
        history = root / (action + "-history.json")
        previous = json.loads(history.read_bytes()) if history.exists() else {}
        results = []
        for target in targets:
            variant = target.get("variant", "")
            before = previous.get(variant, {})
            request = {**params, **target, "previous": before.get("cost")}
            if args.compare and action == "sheet":
                request["cameras"] = {k: t["camera"] for k, t in before.get("tiles", {}).items() if t.get("camera")}
                if component:
                    for name in ("front", "path"):
                        if tile := before.get("tiles", {}).get(name):
                            request["commonSpan"] = tile["span"]
                            break
            result = session.command("dev", **request)
            if results and (result["pid"], result["generation"]) != (results[0]["pid"], results[0]["generation"]):
                raise ValueError("Workshop changed between variants. Repeat the command.")
            if request.get("detailLoss"):
                compare_profiles(session, request, result)
            model = result.pop("model")
            result.update(session=session.cache.name, building=building, owner=model.get("owner"), **files(building))
            if model.get("declaration"):
                result["declaration"] = model["declaration"]
            if component:
                result.update(variant=variant, component=target["component"])
                if "specimen" in target:
                    result.update(surveyNs=target["specimen"]["surveyNs"],
                                  scope="Stock opening from last survey. Excludes applied decoration. Refresh after layout edits.")
                else:
                    entry = next(item for item in catalog() if item["id"] == target["component"])
                    result["owner"] = dict(source="src/" + entry["module"] + ".js", function=entry["recipe"])
            else:
                from oxdossier import selected, check_schedule
                from oxinventory import check_inventory
                result["issues"].extend(check_inventory(model))
                schedule = selected(building)["schedule"]
                if schedule:
                    result["schedule"] = check_schedule(model, schedule)
            results.append(result)
        if component and args.assembled_cost:
            host = session.command("dev", id=building, touch=args.touch, selection=assembled, action="cost", limit=3)
            if host["generation"] != results[0]["generation"]:
                raise ValueError("Workshop changed while measuring the assembled host")
            cost = host["cost"]
            for variant in results:
                variant["assembledCost"] = {key: cost[key] for key in
                    ("triangles", "instances", "calls", "sharedCalls", "workshop")}
                variant["assembledIssues"] = host["issues"]
        if action == "cost":
            from oxaudit import review
            nearby = result.pop("neighbours")
            if len(nearby) == 1:
                nearby = surroundings() | nearby
            nearby.pop(model["id"])
            result["review"] = review(model, result.pop("plates"), nearby.values(), scan)
            # Limit the display only. The next delta needs every geometry kind.
            cost = result["cost"]
            reply = dict(result, cost=dict(cost, components=cost["components"][:args.limit]))
        else:
            title = targets[0].get("component") or building
            if not component and result["elevation"] != building:
                title += "  /  " + result["elevation"]
            board, changed = sheet(args, results, previous, root, title + ("  ·  touch" if args.touch else ""))
            board_changed = previous.get("board", {}).get("signature") != board["signature"]
            previous["board"] = board
            reply = result if len(results) == 1 else dict(variants=results, building=building, session=session.cache.name)
            reply.update(output=str(args.output.resolve()) if args.output else board["file"],
                         completed=board["file"], boardChanged=board_changed, changedViews=changed, compared=board["compared"])
        for row in results:
            item = previous.setdefault(row.get("variant", ""), {})
            item["cost"] = row["cost"]
            item.setdefault("tiles", {}).update({v["name"]: v for v in row.get("views", [])})
        atomic(history, json.dumps(previous, allow_nan=False).encode())
    reply["totalMs"] = round((perf_counter() - start) * 1000)
    return reply


def stock(args):
    survey = surveyed(args.building, with_neighbours=False)
    model = survey.get("model", {})
    matches = [(face, opening) for face in model.get("elevations", [])
               if not args.elevation or args.elevation == face["id"]
               for opening in face["openings"] if opening["id"] == args.part and opening.get("leaf")]
    if len(matches) > 1:
        raise ValueError("Choose --elevation from " + ", ".join(f["id"] for f, _ in matches))
    if not matches:
        raise ValueError("No isolated recipe or surveyed stock cut. Check work open, refresh the survey if needed, or use sheet --part")
    face, opening = matches[0]
    specimen = {key: face[key] for key in ("origin", "datum", "yaw", "width", "base", "top", "wall")}
    specimen.update(id=model["id"], period=model["period"], source=model["source"], opening=opening,
                    surveyNs=survey["version"])
    return [dict(component="stock/" + opening["kind"], variant="survey", specimen=specimen,
                 part=args.part, elevation=face["id"])]


def open_work(args):
    from argparse import Namespace
    from oxdossier import files, selected, check_schedule
    from oxregistry import resolve
    from oxquery import overlaps
    building = args.name or args.building
    data = surveyed(building)
    model = data.get("model", {})
    try:
        units = resolve(building)["units"]
    except ValueError as exc:
        if not model:
            raise
        units = []
        data["unsupported"] = str(exc)
    evidence = selected(building)
    claims = CACHE / "work.json"
    tasks = json.loads(claims.read_bytes()) if claims.exists() else {}
    session = args.session or re.sub("[^a-zA-Z0-9_-]", "-", building)[-24:]
    rows = [dict(elevation=f["id"], openings=len(f["openings"]), parts=len(f["parts"]),
                 stock=[o["id"] for o in f["openings"] if o.get("leaf")])
            for f in model.get("elevations", [])]
    output = dict(building=building, session=session, units=units, surveyNs=data.get("version"),
                  source=model.get("source"), period=model.get("period"), inferred=model.get("inferred"),
                  owner=model.get("declaration") or model.get("owner") or data.get("owner"), bounds=data.get("bounds"),
                  neighbours=data.get("neighbours", []), elevations=rows,
                  components=[item for item in catalog() if item["building"] == building],
                  claims={k: t for k, t in tasks.items() if data.get("bounds") and overlaps(t["bounds"], data["bounds"], args.gap)},
                  references={name: {k: item[k] for k in ("role", "source", "date", "file") if k in item}
                              for name, item in evidence["selection"].items()},
                  referenceSheet=evidence["sheet"], schedule=evidence["schedule"],
                  checks=check_schedule(model, evidence["schedule"]) if model else [],
                  guides=["docs/inspect-model.md#diagnose-the-visible-fault", "docs/workshop.md#building-workshop"],
                  **files(building))
    if not units:
        output["unsupported"] = data["unsupported"]
    if args.baseline:
        output["baseline"] = run(Namespace(command="sheet", building=building, session=session, touch=True,
                                           context=False, elevation=None, views=None, part=None,
                                           size=(480, 390), output=None, compare=None, full=False, reference=None))
    return output
