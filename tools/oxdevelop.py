"""Local architecture workshop. Camera history is private to an edit session."""

import base64
import json
from pathlib import Path
import re
from tempfile import NamedTemporaryFile
from urllib.parse import quote

from oxsession import CACHE, Session, lock

VIEWS = "elevation,street,left,right,entrance,roof,night,context"


def session_option(p):
    p.add_argument("--session", help="isolate this agent's editor, cameras and previous-pass history")


def add_parsers(commands):
    for name, help_text in (("develop", "open a live local building workshop"),
                            ("sheet", "render matched inspection views of an authored building")):
        p = commands.add_parser(name, help=help_text)
        p.add_argument("building", nargs="?" if name == "develop" else None, help="e.g. high-street/22")
        session_option(p)
        p.add_argument("--touch", action="store_true", help="use mobile geometry")
        p.add_argument("--elevation", help="elevation ID (front, or first by default)")
        if name == "develop":
            p.add_argument("--stop", action="store_true", help="close just this development session")
        else:
            p.add_argument("--size", type=int, nargs=2, default=(480, 390), metavar=("W", "H"))
            p.add_argument("--views", default=VIEWS, help="comma-separated subset of " + VIEWS)
            p.add_argument("--part", help="centre the entrance view on a named part or opening")
            p.add_argument("--compare", choices=["previous"], help="include the last sheet's cameras")
            p.add_argument("-o", "--output", type=Path, required=True, help="output PNG")


def atomic(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(dir=path.parent, delete=False) as temp:
        temp.write(data)
    Path(temp.name).replace(path)


def surroundings():
    """Read V2 neighbours from the last area survey without starting a city build."""
    snapshot = Session().snapshot
    if not snapshot.exists():
        return {}
    cache = snapshot.with_name("envelopes.json")
    version = snapshot.stat().st_mtime_ns
    if cache.exists():
        record = json.loads(cache.read_bytes())
        if record["version"] == version:
            return record["outlines"]
    plots = {m["id"]: m["outline"] for m in json.loads(snapshot.read_bytes())["architecture"]}
    atomic(cache, json.dumps(dict(version=version, outlines=plots)).encode())
    return plots


def elevation_image(building, elevation, path, size):
    result = Session(session="photos").command("dev", action="sheet", id=building, touch=False,
                                             elevation=elevation, views=["elevation"], size=size, raw=True)
    tile = result["tiles"][0]
    atomic(path, base64.b64decode(tile["png"]))
    return dict(model=result["model"], span=tile["span"], above=tile["above"])


def sheet(args, result, folder):
    from PIL import Image, ImageDraw, ImageFont

    width, height = args.size
    cache = CACHE / "tiles"
    images, tiles = [], result.pop("tiles")
    columns = min(4, len(tiles))
    for tile in tiles:
        name = tile["name"]
        target = cache / (tile["key"] + ".png")
        pixels = tile.pop("png", None)
        if pixels:
            atomic(target, base64.b64decode(pixels))
        record = folder / (name + ".json")
        previous = json.loads(record.read_text()) if record.exists() else {}
        old = cache / (previous.get("key", "") + ".png")
        tile["reused"] = pixels is None
        images.append((tile, target, old if old.exists() else None, record))
    compare = args.compare and any(img[2] for img in images)
    n = 2 if compare else 1
    rows = (len(tiles) + columns - 1) // columns
    out = Image.new("RGB", (columns * width, n * rows * (height + 29) + 38), "#152621")
    draw = ImageDraw.Draw(out)
    font = ImageFont.load_default(size=15)
    draw.text((10, 9), args.building + "   /   " + result["elevation"] +
              ("   /   touch" if args.touch else ""), font=font, fill="#f7eed9")
    for i, (tile, target, old, record) in enumerate(images):
        x, y = i % columns * width, 38 + (i // columns) * n * (height + 29)
        for path, label in ([(old, "Previous"), (target, "Current")] if compare else [(target, "")]):
            if path:
                with Image.open(path) as image:
                    out.paste(image, (x, y))
            draw.text((x + 10, y + height + 5), tile["name"].title() + "    " + (label if path else "No previous view"),
                      fill="#dfc79e", font=font)
            y += height + 29
    args.output.parent.mkdir(parents=True, exist_ok=True)
    out.save(args.output, format="PNG", compress_level=2)
    for tile, _, _, record in images:
        atomic(record, json.dumps(tile).encode())
        tile.pop("camera")
    result.update(output=str(args.output.resolve()), views=tiles, compared=bool(compare))


def run(args, *, scan=None):
    from oxdossier import files

    action = args.command
    session = Session(session=args.session or "default")
    if action == "develop" and args.stop:
        return session.command("stop")
    building = args.building
    if not building or not re.fullmatch(r"[\w-]+(?:/[\w-][\w.-]*)*", building):
        raise ValueError("Supply an authored building ID, e.g. high-street/22")
    params = dict(action=action, id=building, touch=args.touch, elevation=getattr(args, "elevation", None))
    if action == "develop":
        return dict(**session.command("dev", **params), **files(building), session=session.cache.name)
    root = session.cache / "buildings" / building / ("touch" if args.touch else "desktop")
    if action == "cost":
        if args.size != [1152, 700]:
            raise ValueError("--size applies to named cameras. Building cost counts the full model.")
        if args.names or args.places or args.compare not in (None, "previous") or args.limit < 1:
            raise ValueError("Use cost --building ID [--compare previous] [--limit N], or cost PLACE --compare REV")
        params.update(limit=args.limit)
    else:
        views = args.views.split(",")
        if not views or len(set(views)) != len(views) or set(views) - set(VIEWS.split(",")):
            raise ValueError("Choose distinct views from " + VIEWS)
        if args.part and "entrance" not in views:
            raise ValueError("Include entrance in --views to frame --part")
        if min(args.size) < 96 or max(args.size) > 2048 or args.output.suffix.lower() != ".png":
            raise ValueError("Use a PNG path and dimensions between 96 and 2048")
        params.update(size=args.size, views=views, part=args.part)
    with lock(root / "history.lock"):
        if action == "sheet":
            key = json.dumps([args.elevation, args.part, args.size])
            root = root / quote(key, safe="")
            if args.compare:
                params["cameras"] = {}
                for name in args.views.split(","):
                    record = root / (name + ".json")
                    if record.exists():
                        params["cameras"][name] = json.loads(record.read_text()).get("camera")
        history = root / (action + ".json")
        if history.exists():
            params["previous"] = json.loads(history.read_text())
        result = session.command("dev", **params)
        model = result.pop("model")
        result.update(session=session.cache.name, building=building, owner=model["owner"], **files(building))
        if model.get("declaration"):
            result["declaration"] = model["declaration"]
        if action == "sheet":
            sheet(args, result, root)
        atomic(history, json.dumps(result["cost"]).encode())
        if action == "cost":
            from oxaudit import review

            nearby = result.pop("neighbours")
            if len(nearby) == 1:
                nearby = surroundings() | nearby
            nearby.pop(model["id"])
            result["review"] = review(model, result.pop("plates"), nearby.values(), scan)
            result["cost"]["components"] = result["cost"]["components"][:args.limit]
        return result
