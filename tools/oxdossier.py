"""Private building records, keyed by the same IDs as the measured elevations."""

import json
import math
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit

from oxarchive import LIBRARY, archive
from oxselection import check_schedule, directory, edit_selection, reference, selected
from oxquery import architecture, extent, overlaps
from oxsession import Session, lock
from paths import MAPS, ROOT


def add_parsers(commands):
    p = commands.add_parser("dossier", help="assemble local building evidence and measurements")
    p.add_argument("building", help="authored building ID")
    p.add_argument("--source", action="append", default=[], metavar="URL", help="associate a previously archived URL")
    p.add_argument("--note", action="append", default=[], help="save a dated observation or uncertainty")
    p.add_argument("--division", action="append", default=[], help="save a historical plot division and source")
    p.add_argument("--occupier", action="append", default=[], help="save an occupier, dates and source")
    p.add_argument("--measurement", action="append", nargs=4, default=[], metavar=("FEATURE", "METRES", "CONFIDENCE", "SOURCE"))
    p.add_argument("--camera", action="append", nargs=6, default=[], metavar=("NAME", "E", "S", "HEADING", "HEIGHT", "PITCH"))
    p.add_argument("--select", action="append", nargs=3, default=[], metavar=("NAME", "ROLE", "SOURCE"),
                   help="pin a POX ID, local:NAME, private image, archived URL, streetview JSON#view or building:name")
    p.add_argument("--crop", action="append", nargs=5, default=[], metavar=("NAME", "X", "Y", "W", "H"),
                   help="detail from a pinned image, in original pixels after EXIF orientation")
    p.add_argument("--feature", action="append", nargs=5, default=[],
                   metavar=("ELEVATION", "LEVEL", "FEATURE", "REFERENCE", "CONFIDENCE"))
    p.add_argument("--expect", action="append", nargs=5, default=[],
                   metavar=("ELEVATION", "LEVEL", "ID_GLOB", "COUNT", "REFERENCE"),
                   help="count matching opening and part IDs on matching elevations")
    p.add_argument("--selected", action="store_true", help="read the private selection and schedule only")
    p.add_argument("--sheet", action="store_true", help="compare selected references on one labelled sheet")
    p.add_argument("--check", action="store_true", help="check scheduled counts against last survey or --refresh")
    p.add_argument("--refresh", action="store_true", help="update the survey before reading the building")
    lidar = p.add_mutually_exclusive_group()
    lidar.add_argument("--lidar", action="store_true", help="also fetch missing EA tiles for this footprint")
    lidar.add_argument("--lidar-dir", type=Path, help="use an existing dtm.tif and dsm.tif")
    p = commands.add_parser("align", help="register a private photograph against a measured elevation")
    p.add_argument("building", help="authored building ID")
    p.add_argument("--name", default="front", help="saved registration name for this building")
    p.add_argument("--elevation", help="elevation ID, defaults to front or the first elevation")
    p.add_argument("--image", help="building:name, archived URL, streetview JSON#view or local photograph")
    p.add_argument("--point", action="append", nargs=4, type=float, default=[], metavar=("U", "V", "X", "Y"),
                   help="observed pixels and local elevation metres, repeat at least four times")
    p.add_argument("--anchor", action="append", nargs=4, default=[], metavar=("ID", "CORNER", "U", "V"),
                   help="part or opening ID, tl/tr/bl/br/centre and observed pixels, used once to establish metres")
    p.add_argument("--caption", help="photograph date, attribution and limitations")
    p.add_argument("--model", type=Path, help="use an existing front-on orthographic PNG with --span and --above or --part")
    p.add_argument("--part", help="centre --model on an opening or part in the last completed survey")
    p.add_argument("--span", type=float, help="horizontal metres covered by --model")
    p.add_argument("--above", type=float, help="height of --model centre above the elevation datum")
    p.add_argument("--offset", type=float, help="horizontal metres of --model centre from elevation centre")


def files(building):
    folder = directory(building)
    path = folder / "dossier.json"
    return {"dossier": str(path) if path.is_file() else None,
            "comparisons": [r["comparison"] for r in photographs(folder) if Path(r["comparison"]).is_file()]}


def save(path, value):
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(value, indent=2, ensure_ascii=False, allow_nan=False) + "\n")
    tmp.replace(path)


def survey(building, refresh=False, *, cached=False):
    session = Session()
    if cached and not session.snapshot.is_file():
        raise ValueError("No completed survey. Run ./oxford dossier " + building + " --refresh first")
    if refresh or not session.snapshot.is_file():
        data = session.survey()
    else:
        # Consult the last completed survey while another building is being edited.
        data = json.loads(session.snapshot.read_bytes())
    model = architecture(data, building)
    if not model:
        raise ValueError("Select an authored building ID from ./oxford inspect")
    return data, model


def candidate(building, url):
    # Oxford History page numbers include abbreviated ranges, e.g. 141_3.
    link = urlsplit(url)
    if link.hostname not in ("www.oxfordhistory.org.uk", "oxfordhistory.org.uk"):
        return False
    path = unquote(link.path)
    page = Path(path).stem
    if re.fullmatch(r"/broad/buildings/(north|south)/[^/]+\.html", path):
        numbers = re.match(r"broad-street/(\d+)(?:-(\d+))?(?:/|$)", building)
        if not numbers or not re.fullmatch(r"\d+(?:,\d+)*|\d+_\d+", page):
            return False
        low, high = numbers.groups()
        if "_" in page:
            start, end = page.split("_", 1)
            return int(start) <= int(high or low) and int(end) >= int(low)
        return any(int(low) <= int(no) <= int(high or low) for no in page.split(","))
    if not re.fullmatch(r"/high/tour/(north|south)/[^/]+\.html", path):
        return False
    numbers = re.match(r"high-street/(\d+)(?:-(\d+))?(?:/|$)", building)
    address = re.match(r"(\d+)(?:_(\d+))?", page)
    if numbers and address:
        low, high = numbers.groups()
        start, end = address.groups()
        first = str(int(start))
        last = first[:-len(end)] + end if end else first
        return int(first) <= int(high or low) and int(last) >= int(low)
    names = {"queens": "queens_college", "university-college": "university_college", "magdalen": "magdalen_college",
             "st-mary": "stmarys_church", "all-souls": "allsouls_college",
             "high-street/all-saints": "allsaints_church", "high-street/market": "market", "brasenose": "024_031"}
    return any((building == k or building.startswith(k + "/")) and page == v for k, v in names.items())


def period_entries(text):
    """Return a locator and text for each relevant row of a directory table."""
    rows = []
    active = None
    for line, content in enumerate(text.splitlines(), 1):
        dates = re.fullmatch(r"(\d{4})\s*[–-]\s*(\d{4})?|\d{4}", content)
        if dates:
            start = int(dates[1] or content)
            end = int(dates[2] or (9999 if dates[1] else start))
            active = None
            if start <= 1914 and end >= 1897:
                active = dict(line=line, years=content, entries=[])
                rows.append(active)
        elif active and len(active["entries"]) < 5:
            active["entries"].append(content)
    return rows


def sources(building, associated, source):
    associated = {archive(url, offline=True)["url"] for url in associated}
    cited = {"heritage:" + ref for ref in re.findall(r"\bPOX\d+\b", str(source))}
    catalog = {}
    for locator in sorted(LIBRARY.glob("*/*/source.json")):
        info = json.loads(locator.read_text())
        catalog[info["url"]] = info, locator.parent
    selected = {}
    for url, (info, parent) in catalog.items():
        referenced = info.get("catalogue", {}).get("id") in cited
        if not referenced and url not in associated and not candidate(building, url):
            continue
        item = dict(url=url, file=str(parent / info["file"]), selected=url in associated,
                    cited=referenced, retrieved=info["retrieved"])
        if "catalogue" in info:
            item["catalogue"] = info["catalogue"]
        if "images" in info:
            text = parent / "text.txt"
            item["text"] = str(text)
            item["period_entries"] = period_entries(text.read_text())
            item["images"] = [dict(url=image, file=str(catalog[image][1] / catalog[image][0]["file"]))
                              for image in info["images"] if image in catalog]
        selected[url] = item
    return list(selected.values())


def plate_crop(plates, model, folder):
    from PIL import Image, ImageDraw

    points = model["outline"]
    box = extent(points, 8)
    # As in the viewer, later sheets overprint earlier ones. Record the
    # actual crop bounds so photo and cadastral scales remain independent.
    for name, west, north, width, height in reversed(plates):
        if not (west <= box[0] < box[2] <= west + width and north <= box[1] < box[3] <= north + height):
            continue
        path = MAPS / (name + ".webp")
        with Image.open(path) as source:
            sx, sy = source.width / width, source.height / height
            left, top = math.floor((box[0] - west) * sx), math.floor((box[1] - north) * sy)
            crop = source.crop((left, top, math.ceil((box[2] - west) * sx), math.ceil((box[3] - north) * sy)))
        factor = min(8, max(1, round(640 / max(crop.size))))
        crop = crop.resize((crop.width * factor, crop.height * factor)).convert("RGB")
        crop.save(folder / "os.png")
        boundary = [(((x - west) * sx - left) * factor, ((z - north) * sy - top) * factor) for x, z in points]
        ImageDraw.Draw(crop).line(boundary + boundary[:1], fill="#ad2332", width=3)
        crop.save(folder / "plot.png")
        return dict(sheet=name, origin=[west + left / sx, north + top / sy], pixels_per_m=[sx * factor, sy * factor],
                    os=str(folder / "os.png"), plot=str(folder / "plot.png"))
    return None


def lidar_section(args, model, folder):
    from oxmeasure import measure

    try:
        result = measure(model["outline"], out=folder / "lidar", offline=not args.lidar, lidar_dir=args.lidar_dir)
        if args.lidar_dir:
            result["directory"] = str(args.lidar_dir.resolve())
        return result
    except FileNotFoundError as exc:
        if args.lidar or args.lidar_dir:
            raise
        return {"unavailable": str(exc), "hint": "Use --lidar to fetch missing EA tiles"}
    except ValueError as exc:
        if args.lidar_dir:
            raise
        return {"unavailable": str(exc)}


def context(args, folder, old):
    # A second lookup or a note edit needn't load the city's full JSON or
    # decode the OS sheet. New snapshots still invalidate the stored model.
    snapshot = Session().snapshot
    stamp = snapshot.stat().st_mtime if snapshot.exists() else None
    if (not args.refresh and stamp and stamp == old.get("survey_mtime") and
            (not old["map"] or all(Path(old["map"][k]).is_file() for k in ("os", "plot")))):
        record = old
    else:
        data, model = survey(args.building, args.refresh)
        box = extent(model["outline"])
        nearby = [dict(id=b["id"], period=b["period"], outline=b["outline"]) for b in data["architecture"]
                  if b["id"] != model["id"] and overlaps(box, extent(b["outline"]), 6)]
        record = dict(
            model=model, neighbours=nearby, survey=str(snapshot), survey_mtime=snapshot.stat().st_mtime,
            viewpoints=sorted(data["places"], key=lambda p: math.dist(p[1:3], model["origin"]))[:5],
            map=plate_crop(data["plates"], model, folder),
        )
    lidar = old.get("lidar", {})
    if (args.refresh or args.lidar or args.lidar_dir or not lidar.get("files") or
            not all(Path(p).is_file() for p in lidar["files"].values()) or
            record["model"]["outline"] != old["model"]["outline"]):
        if not args.lidar and not args.lidar_dir and lidar.get("directory"):
            args.lidar_dir = Path(lidar["directory"])
        lidar = lidar_section(args, record["model"], folder)
    record["lidar"] = lidar
    return record


def photographs(folder):
    return [json.loads(p.read_text()) for p in sorted(folder.glob("photos/*/registration.json"))]


def location(model):
    owner = model.get("owner")
    if not owner:
        return None
    # Survey traces point at the call in an assembly loop. An authored
    # literal in its module leads straight to the editable row.
    path = ROOT / owner["source"]
    result = dict(file=str(path), builder=owner["function"], call_line=owner["line"])
    if model.get("declaration"):
        spec = model["declaration"]
        return dict(result, spec_file=str(ROOT / spec["source"]), spec_line=spec["line"])
    if path.is_file():
        pattern = re.compile(r"""\bid\s*:\s*['"]""" + re.escape(model["id"]) + """['"]""")
        lines = [i for i, line in enumerate(path.read_text().splitlines(), 1) if pattern.search(line)]
        if len(lines) == 1:
            result["spec_line"] = lines[0]
    return result


def run(args):
    from oxinventory import check_inventory
    if args.command == "align":
        from oxphoto import align
        return align(args)
    folder = directory(args.building)
    selecting = args.select or args.crop or args.expect or args.feature or args.sheet
    views = edit_selection(args, folder) if selecting else selected(args.building)
    if (selecting or args.selected or args.check) and not any((
            args.source, args.note, args.division, args.occupier, args.measurement, args.camera,
            args.lidar, args.lidar_dir, args.refresh and not args.check)):
        if args.check:
            _, model = survey(args.building, args.refresh, cached=not args.refresh)
            views.update(inventory=check_inventory(model), checks=check_schedule(model, views["schedule"]),
                         survey_mtime=Session().snapshot.stat().st_mtime)
        return dict(id=args.building, **views)
    with lock(folder / ".lock"):
        path = folder / "dossier.json"
        old = json.loads(path.read_text()) if path.exists() else {}
        notes = old.get("research", {})
        for topic in ("source", "division", "occupier", "measurement", "note", "camera"):
            items = notes.setdefault(topic, [])
            for item in getattr(args, topic):
                if topic == "measurement":
                    label, value, confidence, source = item
                    item = dict(feature=label, metres=float(value), confidence=confidence, source=source)
                    if not math.isfinite(item["metres"]):
                        raise ValueError("Supply a finite measurement in metres")
                elif topic == "camera":
                    item = [item[0], *map(float, item[1:])]
                    if not all(map(math.isfinite, item[1:])):
                        raise ValueError("Supply finite camera coordinates, angles and height")
                if item not in items:
                    items.append(item)
        record = context(args, folder, old)
        model = record["model"]
        references = sources(args.building, notes["source"], model.get("source"))
        record.update(research=notes, photographs=photographs(folder), references=references, code=location(model))
        save(path, record)
        if args.check:
            views.update(inventory=check_inventory(model), checks=check_schedule(model, views["schedule"]))
        return dict(**files(args.building), **views, id=args.building, survey_mtime=record["survey_mtime"],
                    code=record["code"], period=model["period"], source=model["source"], inferred=model.get("inferred"),
                    research=notes, neighbours=[b["id"] for b in record["neighbours"]], viewpoints=record["viewpoints"],
                    references=record["references"], map=record["map"], lidar=record["lidar"])
