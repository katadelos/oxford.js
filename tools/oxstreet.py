"""Persistent street inspection. A name fixes the window, cameras and clearance paths."""
import json
import math
import os
from pathlib import Path
import re
from tempfile import mkdtemp
from time import perf_counter

from oxboards import atomic, capture, publish, save_png
from oxselection import key, reference
from oxsession import CACHE, TOOLS, Session, lock


TIMES = ("Morning", "Midday", "Afternoon", "Sunset", "Twilight", "Night")
WEATHERS = ("Clear", "Scattered", "Overcast", "Mist", "Rain", "Thunderstorm", "Snow")


def parser(commands):
    p = commands.add_parser("street", help="keep a bounded street, cameras and route checks warm")
    p.add_argument("name", help="local inspection name, repeat it to replay")
    area = p.add_mutually_exclusive_group()
    area.add_argument("--bounds", nargs=4, type=float, metavar=("W", "N", "E", "S"))
    area.add_argument("--building", help="centre the street on this building")
    p.add_argument("--builder", action="append", default=[], metavar="MODULE:EXPORT",
                   help="run a production builder inside --bounds, repeat for adjoining ranges")
    p.add_argument("--builder-args", action="append", type=json.loads, metavar="JSON",
                   help="JSON array of additional arguments, one array per --builder")
    p.add_argument("--frame", choices=["survey", "world", "ground", "none"],
                   help="override the inferred workshop frame for the listed exports")
    p.add_argument("--context", action="store_true", help="include nearby builders with --builder")
    p.add_argument("--session", help="workshop session, defaults to the inspection name")
    p.add_argument("--camera", action="append", default=[], help="saved city camera set, repeatable")
    p.add_argument("--eye", action="append", type=float, nargs=5, default=[],
                   metavar=("EAST", "SOUTH", "HEADING", "PITCH", "ABOVE"))
    p.add_argument("--floor-eye", action="append", type=float, nargs=6, default=[],
                   metavar=("EAST", "SOUTH", "HEADING", "PITCH", "DATUM", "ABOVE"),
                   help="set a standing surface in world metres and the eye height above it")
    p.add_argument("--time", choices=TIMES, help="override the saved time for all eyes")
    p.add_argument("--weather", choices=WEATHERS, help="override the saved weather for all eyes")
    p.add_argument("--floor-path", type=float, action="append", nargs="+", default=[], metavar="M",
                   help="starting feet in world metres, followed by east south pairs")
    p.add_argument("--match", action="append", default=[], help="photograph with a saved camera, repeatable")
    p.add_argument("--path", type=float, action="append", nargs="+", default=[])
    p.add_argument("--size", type=int, nargs=2, metavar=("W", "H"))
    profile = p.add_mutually_exclusive_group()
    profile.add_argument("--desktop", action="store_true")
    profile.add_argument("--paired", action="store_true", help="match touch and desktop views on one board")
    p.add_argument("--numeric", action="store_true", help="probe worker or published city paths without drawing")
    p.add_argument("--physical", action="store_true")
    p.add_argument("--detail-loss", action="store_true")
    p.add_argument("--compare", choices=["previous"])
    p.add_argument("-o", "--output", type=Path)
    p.add_argument("--full", action="store_true")


def preflight(args):
    if args.numeric and (not (args.worker or os.environ.get("OXFORD_VERIFY_GENERATION"))
                         or args.paired or args.output or args.compare or args.detail_loss or args.physical):
        raise ValueError("--numeric requires --worker or --generation and a single profile without rendering options")
    if not all(re.fullmatch(r"[a-zA-Z0-9_-]{1,24}", name) for name in (args.name,args.session or args.name)):
        raise ValueError("Street names take 1–24 letters, digits, underscores or hyphens")
    if args.output and args.output.suffix.lower() != ".png":
        raise ValueError("Street boards use a PNG output")
    if args.bounds:
        w,n,e,s = args.bounds
        if not (0 < e-w <= 500 and 0 < s-n <= 500 and all(map(math.isfinite, args.bounds))):
            raise ValueError("Use west north east south in survey metres, up to 500 m per side")
    if args.size and (min(args.size) < 96 or max(args.size) > 2048):
        raise ValueError("Use 96–2048 pixels per dimension")
    for coords in args.path:
        if len(coords) < 4 or len(coords) % 2 or not all(map(math.isfinite, coords)):
            raise ValueError("Each --path needs at least two finite east south pairs")
    for coords in args.floor_path:
        if len(coords) < 5 or len(coords) % 2 != 1 or not all(map(math.isfinite, coords)):
            raise ValueError("Each --floor-path needs a starting height and at least two east south pairs")
    if args.builder and not args.bounds:
        raise ValueError("Give --bounds with --builder")
    if (args.frame or args.builder_args or args.context) and not args.builder:
        raise ValueError("--frame, --builder-args and --context require --builder")
    if not (args.bounds or args.building) and (args.eye or args.camera or args.match or args.path or args.size or
                                               args.floor_eye or args.floor_path or args.time or args.weather):
        raise ValueError("Repeat --bounds or --building when defining a new set of views and routes")
    if any(not re.fullmatch(r"[a-zA-Z0-9_-]{1,48}", name) for name in args.camera):
        raise ValueError("Choose a saved camera name")
    if args.building and not re.fullmatch(r"[\w-]+(?:/[\w-][\w.-]*)*", args.building):
        raise ValueError("Choose a building ID")
    if args.bounds or args.building:
        args._config = setup(args)
        if args.bounds:
            validate_points(args._config)


def validate_points(cfg):
    w,n,e,s = cfg["bounds"]
    paths = cfg["paths"] + [row["points"] for row in cfg["floorPaths"]]
    for point in [p["at"] for p in cfg["poses"]] + [p for route in paths for p in route]:
        if not (w <= point[0] <= e and n <= point[1] <= s):
            raise ValueError(f"Camera or route point {point} is outside {cfg['bounds']}. Expand --bounds.")


def setup(args):
    size = args.size
    poses = []
    for name in args.camera:
        saved = json.loads((CACHE / "cameras" / (name + ".json")).read_bytes())
        size = size or saved["size"]
        poses.extend(saved["views"])
    for a,b,h,p,y in args.eye:
        poses.append(dict(at=[a,b], heading=h, pitch=p, above=y))
    for a,b,h,p,d,y in args.floor_eye:
        poses.append(dict(at=[a,b], heading=h, pitch=p, datum=d, above=y, floor=True))
    for spec in args.match:
        photo = reference(spec)
        if not photo.get("camera"):
            raise ValueError("Missing photographic camera for " + spec)
        poses.append(dict(photo["camera"], photo=spec))
    size = size or [480,320]
    if not poses and args.bounds:
        w,n,e,s = args.bounds
        poses = [dict(at=[(w+e)/2,(n+s)/2], heading=h, pitch=6, above=1.65)
                 for h in ([90,270] if e-w >= s-n else [0,180])]
    if min(size) < 96 or max(size) > 2048:
        raise ValueError("Use 96–2048 pixels per dimension")
    for pose in poses:
        if "at" not in pose or "heading" not in pose:
            raise ValueError("Choose a street camera with survey coordinates and a heading")
        if pose.get("mode", "street") != "street":
            raise ValueError("Street panels require perspective street cameras")
        for field,value in dict(time="Midday",weather="Clear",pitch=0,above=1.65,fov=68).items():
            pose.setdefault(field,value)
        if isinstance(pose["time"], (int,float)):
            hour = pose["time"]
            pose["time"] = ("Night" if hour < 5 or hour >= 21 else "Morning" if hour < 11 else
                            "Midday" if hour < 14 else "Afternoon" if hour < 18 else "Sunset" if hour < 20 else "Twilight")
        pose.update(time=args.time or pose["time"], weather=args.weather or pose["weather"])
        if pose["time"] not in TIMES or pose["weather"] not in WEATHERS:
            raise ValueError("Choose an Oxford lighting and weather preset")
        if not all(map(math.isfinite, [*pose["at"], pose["heading"], pose["pitch"], pose["above"],
                                       pose.get("datum", 0), pose["fov"]])) or not 0 < pose["fov"] < 180:
            raise ValueError("Invalid camera pose")
        if pose.get("photo"):
            w,h = pose["size"]
            pose["frameHeight"] = round(size[0] * h/w)
    if len(poses) > 20 or size[0] * sum(p.get("frameHeight", size[1]) for p in poses) > 16000000:
        raise ValueError("Keep the street within 20 views and 16 megapixels")
    paths = [list(map(list, zip(row[::2],row[1::2]))) for row in args.path]
    floors = [dict(feet=row[0], points=list(map(list, zip(row[1::2],row[2::2])))) for row in args.floor_path]
    return dict(bounds=args.bounds, building=args.building, poses=poses, paths=paths, size=size,
                floorPaths=floors, builders=args.builder, builderArgs=args.builder_args, frame=args.frame,
                context=args.context, time=args.time, weather=args.weather)


def panel(result, config, folder, args):
    from PIL import Image, ImageChops
    folder.mkdir(parents=True,exist_ok=True)
    history = folder / "board.json"
    last = json.loads(history.read_bytes()) if history.exists() else {}
    tiles = result.pop("tiles")
    changed, signatures, baselines = [], {}, []
    old = last.get("signature", {})
    for tile in tiles:
        name = tile["name"]
        _, before, different = capture(tile, old)
        baselines.append(before)
        photo = tile["camera"].get("photo")
        stamp = Path(reference(photo)["file"]).stat().st_mtime_ns if photo else None
        signatures[name] = dict(key=tile["key"], photo=stamp)
        if different or old[name]["photo"] != stamp:
            changed.append(name)
    compare = bool(args.compare and changed and all(baselines))
    result.update(views=tiles, changedViews=changed, compared=compare)
    if compare:
        changes = {}
        for tile, before_file in zip(tiles, baselines):
            tile["previous"] = str(before_file)
            if tile["name"] not in changed or tile["previous"] == tile["file"]:
                continue
            with Image.open(before_file) as before, Image.open(tile["file"]) as after:
                diff = ImageChops.difference(before.convert("RGB"),after.convert("RGB"))
                if box := diff.getbbox():
                    r,g,b = diff.split()
                    mask = ImageChops.lighter(ImageChops.lighter(r,g),b).point(lambda x: 255 if x else 0)
                    changes[tile["name"]] = dict(box=box, pixels=mask.histogram()[255])
        result["pixelChanges"] = changes
    result["reused"] = sum(t["reused"] for t in tiles)
    published, result["boardChanged"] = publish(last, signatures, compare, lambda: board(config, [result], folder))
    result["completed"] = published["file"]
    atomic(history, json.dumps(published).encode())


def board(config, results, folder):
    from PIL import Image, ImageDraw, ImageFont, ImageOps
    w,h = config["size"]
    rows = []
    for i,tile in enumerate(results[0]["views"]):
        row = []
        if spec := tile["camera"].get("photo"):
            ref = reference(spec)
            row.append((ref["file"], " · ".join(str(x) for x in [ref.get("copyright"),ref.get("date"),spec] if x)))
        for result in results:
            view = result["views"][i]
            profile = result["profile"].title()
            if "previous" in view:
                row.append((view["previous"], profile+" previous"))
            pose = view["camera"]
            row.append((view["file"], f"{profile} {i+1}   {pose['at'][0]:.2f}, {pose['at'][1]:.2f}   {pose['heading']:.1f}°"))
        rows.append((row,pose.get("frameHeight",h)))
    if all(len(row)==1 for row,_ in rows):
        rows = [([cell for row,_ in rows[i:i+2] for cell in row],h) for i in range(0,len(rows),2)]
    width = w*max(len(row) for row,_ in rows)
    board = Image.new("RGB",(width,sum(height+26 for _,height in rows)),"#142921")
    draw = ImageDraw.Draw(board)
    font = ImageFont.load_default(size=14)
    y = 0
    for row,height in rows:
        for j,(file,label) in enumerate(row):
            with Image.open(file) as image:
                frame = ImageOps.contain(ImageOps.exif_transpose(image),(w,height))
                board.paste(frame,(j*w+(w-frame.width)//2,y+(height-frame.height)//2))
            draw.text((j*w+8,y+height+4),label[:max(1,(w-18)//9)],font=font,fill="#faf6eb")
        y += height+26
    target = Path(mkdtemp(dir=folder,prefix="view-")) / "street.png"
    save_png(board,target)
    return target


def discover(session, cfg, name, touch):
    """Reuse owner choices only inside the scene reader lock. Never cache geometry here."""
    from oxregistry import production_units, street_units
    pin = os.environ.get("OXFORD_PINNED")
    if pin:
        from oxregister import signature
        city = Session()
        # Pins publish the manifest last. Numeric surveys and the unpinned
        # discovery/instrumentation tools can change independently.
        files = [Path(pin)/"inputs.json", city.snapshot, city.state]
        files.extend(TOOLS / file for file in (
            "oxstreet.py", "oxneighbours.py", "oxregistry.py", "oxregister.py", "oxregister.cjs",
            "oxdevelop.cjs", "oxhook.cjs", "oxtrace.cjs", "oxserver.cjs", "oxsession.py"))
        if job := os.environ.get("OXFORD_WORKER_JOB"):
            files.append(Path(job)/"revision.json")
        inputs = [signature(f) if f.exists() else None for f in files]
        stamp = key(inputs, *(cfg[k] for k in ("bounds","building","builders","builderArgs","frame","context")))
        path = session.cache / "streets" / name / ("touch.json" if touch else "desktop.json")
        if path.exists():
            cached = json.loads(path.read_bytes())
            if cached["stamp"] == stamp:
                return cached["selection"], True
    if cfg["builders"]:
        selection = production_units(cfg["builders"], cfg["bounds"], session=session.cache.name, touch=touch,
                                     context=cfg["context"], args=cfg["builderArgs"], frame=cfg["frame"])
    else:
        selection = street_units(cfg["bounds"], session=session.cache.name, gap=12, touch=touch)
    if pin:
        atomic(path,json.dumps(dict(stamp=stamp,selection=selection),allow_nan=False).encode())
    return selection, False


def inspect(session, cfg, args, touch):
    start = perf_counter()
    selection, cached = discover(session, cfg, args.name, touch)
    if cfg["building"] and cfg["building"] not in selection["ids"]:
        raise ValueError("Building outside the saved inspection. Check the ID and redefine the window.")
    building = cfg["building"] or (selection["ids"][0] if selection["ids"] else "workshop/street")
    req = dict(action="street", street=True, id=building, selection=selection, touch=touch,
               physical=args.physical, detailLoss=args.detail_loss, streets=True,
               **{k:cfg[k] for k in ("bounds","poses","paths","floorPaths","size","time","weather")})
    ready = perf_counter()
    walking = None
    if os.environ.get("OXFORD_WORKER_JOB") and (cfg["paths"] or cfg["floorPaths"] or args.numeric):
        from oxresident import measure
        walking = measure(session, req)
        if args.numeric:
            return dict(walking=walking, discoveryCached=cached, coverage=selection["coverage"])
    result = session.command("dev", **req)
    if walking:
        result["walking"] = walking
    if args.detail_loss and not args.paired:
        from oxdevelop import compare_profiles
        compare_profiles(session, req, result)
    if not cfg["poses"]:
        cfg["poses"] = [tile["camera"] for tile in result["tiles"]]
        validate_points(cfg)
    coverage = result["coverage"] = selection["coverage"]
    if coverage["survey"] == "isolated":
        coverage["neighbours"] = "Only the listed builders. Add --context to check surrounding plots."
    elif coverage["survey"] != "current" or coverage["unresolved"]:
        result["issues"].append(dict(kind="context", reason="Incomplete street coverage",
                                     survey=coverage["survey"], unresolved=coverage["unresolved"]))
    coverage.update(terrain="Cropped height field with market and North Oxford grading", pavingFlags=result["flags"])
    if not result["flags"] and any("street" in path for path in result["paths"]):
        coverage["paving"] = "No measured flags in bounds. Check the kerbs and any separate paving builder."
    models = result.pop("models")
    result.update(bounds=cfg["bounds"], session=session.cache.name, building=cfg["building"], discoveryCached=cached,
                  builders=selection.get("builders", []), profile="touch" if touch else "desktop",
                  registered=[m["id"] for m in models], discoveryMs=round((ready-start)*1000))
    from oxinventory import check_street
    result["issues"].extend(check_street(models,bounds=cfg["bounds"]))
    from oxselection import selected, check_schedule
    for m in models:
        for row in check_schedule(m,selected(m["id"])["schedule"]):
            if row["status"] != "match":
                result["issues"].append(dict(row,kind="schedule",building=m["id"],part=row["match"],reason=row["status"]))
    return result


def paired(results, cfg, folder):
    touch, desktop = results
    touch["paired"] = [dict(profile=r["profile"],completed=r["completed"],triangles=r["cost"]["triangles"],
                            changedViews=r["changedViews"],pixels={k:v["pixels"] for k,v in r.get("pixelChanges",{}).items()},
                            viewMs=r["viewMs"],buildMs=r["buildMs"],reused=r["reused"],issues=len(r["issues"]))
                       for r in results]
    signature = key([r["completed"] for r in results])
    folder.mkdir(parents=True,exist_ok=True)
    history = folder / "board.json"
    last = json.loads(history.read_bytes()) if history.exists() else {}
    published, touch["boardChanged"] = publish(last, signature, False, lambda: board(cfg, results, folder))
    if touch["boardChanged"]:
        atomic(history, json.dumps(published).encode())
    touch.update(completed=published["file"], desktop=desktop)


def run(args):
    from oxregistry import street_units
    start = perf_counter()
    session = Session(session=args.session or args.name)
    folder = session.cache / "streets" / args.name
    path = folder / "selection.json"
    with lock(folder / "inspection.lock"):
        cfg = getattr(args,"_config",None)
        if not cfg:
            if not path.exists():
                raise ValueError("First supply --bounds or --building, then replay by name")
            cfg = json.loads(path.read_bytes())
        if cfg["building"] and not cfg["bounds"]:
            centre = street_units(building=cfg["building"], session=session.cache.name, touch=not args.desktop)
            w,n,e,s = centre["bounds"]
            cfg["bounds"] = [w-32,n-32,e+32,s+32]
        validate_points(cfg)
        # A published city's routes use every compiled obstacle, even if the
        # requested illustration only includes a few production builders.
        walking = None
        if os.environ.get("OXFORD_VERIFY_GENERATION") and (args.numeric or cfg["paths"] or cfg["floorPaths"]):
            from oxrun import walking as probe
            walking = probe(cfg)
        if args.numeric and walking:
            result = dict(walking=walking, coverage=dict(survey="compiled"))
        else:
            result = inspect(session,cfg,args,not args.desktop)
            if walking:
                result["walking"] = walking
        if args.numeric:
            if getattr(args,"_config",None):
                atomic(path,json.dumps(cfg,allow_nan=False).encode())
            result["totalMs"] = round((perf_counter()-start)*1000)
            return result
        results = [result]
        if args.paired:
            desktop = inspect(session,cfg,args,False)
            if (result["pid"],result["generation"]) != (desktop["pid"],desktop["generation"]):
                raise ValueError("Workshop changed between device profiles. Repeat the command.")
            if args.detail_loss:
                from oxdetail import compare_detail
                result["detailLoss"] = compare_detail(desktop.pop("inventory"), result.pop("inventory"))
            results.append(desktop)
        args.selectionKey = key(cfg)
        drawn = perf_counter()
        for r in results:
            panel(r,cfg,folder / (args.selectionKey+"-"+r["profile"]),args)
        if args.paired:
            paired(results,cfg,folder / (args.selectionKey+"-paired"))
        if args.output:
            atomic(args.output,Path(result["completed"]).read_bytes())
            result["output"] = str(args.output.resolve())
        atomic(path,json.dumps(cfg,allow_nan=False).encode())
        result["outputMs"] = round((perf_counter()-drawn)*1000)
        result["totalMs"] = round((perf_counter()-start)*1000)
        return result
