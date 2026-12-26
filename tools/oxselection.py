"""Private reference choices and observations. No browser, survey or network required."""

from fnmatch import fnmatchcase
from hashlib import blake2s
import json
from pathlib import Path
import re
from shutil import copyfile
from tempfile import TemporaryDirectory

from oxarchive import LIBRARY, archive, contact_sheet, save_locator
from oxsession import lock


def directory(building):
    if any(not re.fullmatch(r"[\w-][\w.-]*", part) for part in building.split("/")):
        raise ValueError("Expected a building ID such as high-street/22")
    return LIBRARY / "dossiers" / building


def selected(building):
    path = directory(building) / "selection.json"
    return json.loads(path.read_text()) if path.exists() else dict(selection={}, schedule=[], sheet=None)


def reference(spec):
    """Resolve a selected image without refreshing the original source."""
    if spec.startswith("local:") or re.fullmatch(r"POX\d+", spec):
        from oxcatalogue import catalogue
        row = catalogue().get(spec)
        if not row or row["asset"] not in ("preview", "selection"):
            raise ValueError(f"No archived image for {spec}. Use library or heritage {spec} --preview first")
        if row["asset"] == "selection":
            return row
        return dict(file=row["file"], source=row["url"], date=row.get("date"), catalogue=row)
    if spec.startswith(("https://", "http://")):
        base = Path(archive(spec, offline=True)["directory"])
        info = json.loads((base / "source.json").read_text())
        record = info.get("catalogue", {})
        return dict(file=str(base / info["file"]), source=info["url"], catalogue=record,
                    date=record.get("date") or record.get("production_date"))
    if ":" in spec:
        building, name = spec.rsplit(":", 1)
        images = selected(building)["selection"]
        if name not in images:
            raise ValueError(f"No selected reference {spec}. Choices: {', '.join(images)}")
        return images[name]
    source, _, name = spec.partition("#")
    path = Path(source).expanduser().resolve(strict=True)
    if path.suffix.lower() != ".json":
        if name:
            raise ValueError("Use #name with a saved Street View JSON batch")
        return dict(file=str(path), source=str(path))
    data = json.loads(path.read_text())
    if isinstance(data, dict) and "views" in data:
        views = {v["name"]: v for v in data["views"]}
        if name not in views:
            raise ValueError("Append #name to select a view from " + ", ".join(views))
        data = views[name]
    elif name:
        raise ValueError("Remove #name for a single saved photograph")
    if not isinstance(data, dict) or "pano" not in data or not data.get("image", {}).get("path"):
        raise ValueError(f"Expected a completed Street View capture in {source}")
    image = data["image"]
    if "mtime_ns" in image and image["mtime_ns"] != Path(image["path"]).stat().st_mtime_ns:
        raise ValueError(f"The image saved alongside {source} has changed. Select a completed capture.")
    item = {k: data[k] for k in ("pano", "copyright", "date", "view", "camera", "latlon", "height_note") if k in data}
    if "view" in item and "camera" not in item:
        from oxstreetview import camera, position
        item["camera"] = camera(data, image["size"], 2.5, position(data))
        item["height_note"] = "Estimated 2.5 m above ground."
    return dict(**item, file=image["path"], size=image["size"], source=data["url"], zoom=image["zoom"])


def key(*parts):
    return blake2s(json.dumps(parts, sort_keys=True).encode(), digest_size=10).hexdigest()


def pin(spec, role):
    from PIL import Image

    item = reference(spec)
    if not role.strip():
        raise ValueError("Describe how the image can be used")
    path = Path(item.get("original", item["file"]))
    if not path.is_file():
        raise ValueError(f"Missing reference image {path}")
    # Preserve a selected local capture when disposable output paths are reused.
    # An archived original or another dossier's selection already has a private home.
    if not path.is_relative_to(LIBRARY):
        stat = path.stat()
        target = LIBRARY / "selections" / (key(str(path), stat.st_size, stat.st_mtime_ns) + path.suffix)
        target.parent.mkdir(exist_ok=True, parents=True)
        if not target.is_file():
            with TemporaryDirectory(dir=target.parent) as tmp:
                copy = Path(tmp) / target.name
                copyfile(path, copy)
                with Image.open(copy) as image:
                    image.verify()
                copy.replace(target)
        path = target
    with Image.open(path) as image:
        if "size" in item and list(image.size) != item["size"]:
            raise ValueError(f"Different image dimensions than recorded for {spec}")
        item["size"] = list(image.size)
    item.update(role=role, original=str(path))
    if "crop" not in item:
        item["file"] = str(path)
    return item


def detail(item, x, y, w, h):
    from PIL import Image, ImageOps

    path = Path(item["original"])
    box = [x, y, w, h]
    target = LIBRARY / "selections" / (key(str(path), path.stat().st_mtime_ns, box) + ".png")
    if not target.is_file():
        with Image.open(path) as image:
            image = ImageOps.exif_transpose(image)
            if not (0 <= x < x+w <= image.width and 0 <= y < y+h <= image.height):
                raise ValueError(f"Crop {box} outside {image.width} × {image.height}")
            target.parent.mkdir(exist_ok=True, parents=True)
            with TemporaryDirectory(dir=target.parent) as tmp:
                crop = Path(tmp) / target.name
                image.crop((x, y, x+w, y+h)).save(crop)
                crop.replace(target)
    item.update(file=str(target), crop=box)


def check_schedule(model, schedule):
    """Use declared IDs. A matching count says nothing about design or position."""
    checks = []
    for row in schedule:
        if "expected" not in row:
            continue
        faces = [f for f in model["elevations"] if fnmatchcase(f["id"], row["elevation"])]
        count = sum(fnmatchcase(p["id"], row["match"]) for f in faces
                    for p in f["openings"] + f["parts"] if p.get("id"))
        status = "missing elevation" if not faces else "match" if count == row["expected"] else "mismatch"
        checks.append(dict(**row, actual=count, status=status))
    return checks


def edit_selection(args, folder):
    with lock(folder / ".lock"):
        record = selected(args.building)
        images, schedule = record["selection"], record["schedule"]
        for name, role, spec in args.select:
            if not re.fullmatch(r"[\w-][\w.-]*", name):
                raise ValueError("Choose a single name for each selection")
            images[name] = pin(spec, role)
        for name, *coords in args.crop:
            if name not in images:
                raise ValueError(f"Select a reference before cropping {name}")
            detail(images[name], *map(int, coords))
        for elevation, level, feature, ref, confidence in args.feature:
            row = dict(elevation=elevation, level=level, feature=feature, reference=ref, confidence=confidence)
            if row not in schedule:
                schedule.append(row)
        for elevation, level, pattern, count, ref in args.expect:
            if int(count) < 0:
                raise ValueError("Expected counts may not be negative")
            fields = dict(elevation=elevation, level=level, match=pattern)
            schedule[:] = [r for r in schedule if any(r.get(k) != v for k, v in fields.items())]
            schedule.append(dict(**fields, expected=int(count), reference=ref))
        for row in schedule:
            if row["reference"] not in images:
                raise ValueError("Select a named reference for " + row["reference"])
        if args.select or args.crop:
            record["sheet"] = None
        if args.sheet:
            if not images:
                raise ValueError("Select at least one image for a sheet")
            rows = [dict(id=name, file=v["file"], date=v.get("date"), title=v["role"],
                         collection=v.get("copyright") or v.get("catalogue", {}).get("reference"))
                    for name, v in images.items()]
            record["sheet"] = contact_sheet(rows, folder / ("references-" + key(rows) + ".jpg"))
        save_locator(folder / "selection.json", record)
        return record
