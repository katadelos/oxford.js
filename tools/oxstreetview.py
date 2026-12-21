"""Present-day references from the Street View service used by Google Earth Pro."""
from concurrent.futures import ThreadPoolExecutor
from http.client import HTTPException
from io import BytesIO
import json
import math
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory, mkdtemp
from urllib.parse import urlencode
from urllib.request import Request, urlopen

from oxarchive import contact_sheet, save_locator


def add_parsers(commands):
    p = commands.add_parser("streetview", help="locate a Google Street View panorama and optionally render it",
                            description="Print panorama metadata and a Maps link. Add -o to fetch imagery.")
    location = p.add_mutually_exclusive_group(required=True)
    location.add_argument("--at", type=float, nargs=2, metavar=("EAST", "SOUTH"), help="Oxford survey metres")
    location.add_argument("--place", help="viewpoint name or fragment from ./oxford places")
    location.add_argument("--latlon", type=float, nargs=2, metavar=("LAT", "LON"), help="WGS84 degrees")
    location.add_argument("--pano", help="look up a specific Google panorama ID")
    location.add_argument("--building", help="aim at a measured elevation from several survey positions")
    location.add_argument("--batch", nargs="+", type=Path, metavar="JSON",
                          help="JSON views with at/latlon/pano, or saved streetview results")
    p.add_argument("--view", nargs=4, action="append", metavar=("NAME", "HEADING", "PITCH", "HFOV"),
                   help="repeat for different projections of the same panorama")
    p.add_argument("--elevation", help="elevation ID for --building")
    p.add_argument("--part", help="opening or detail ID for the detail view")
    p.add_argument("--views", help="building views, e.g. frontage,left,right,upper,roof,detail")
    p.add_argument("--above", type=float, help="estimated camera height in metres above ground (default 2.5)")
    p.add_argument("--plan", action="store_true", help="report required tiles without downloading images")
    p.add_argument("--full", action="store_true", help="include full camera metadata in batch output")
    p.add_argument("--radius", type=float, default=50, help="search radius in metres (default 50)")
    p.add_argument("--heading", type=float, help="degrees clockwise from north, defaults to viewpoint or towards target")
    p.add_argument("--pitch", type=float, help="degrees up from horizontal, defaults to viewpoint or 0")
    p.add_argument("--fov", type=float, help="horizontal field of view in degrees (default 80)")
    p.add_argument("--size", type=int, nargs=2, metavar=("W", "H"), help="perspective pixels (default 1024 640)")
    p.add_argument("--zoom", type=int, help="source tile level, see sizes in metadata (default 3)")
    p.add_argument("--panorama", action="store_true", help="save the complete equirectangular image at this level")
    p.add_argument("-o", "--out", type=Path, help="JPEG or PNG, a contact sheet for batches. Metadata goes to IMAGE.json")


def fetch(url):
    request = Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; Oxford.js Street View reference tool)",
                                    "Accept-Language": "en-GB,en;q=0.9"})
    try:
        with urlopen(request, timeout=20) as response:
            return response.read()
    except (OSError, HTTPException) as exc:
        raise RuntimeError(f"Street View {url.split('?')[0]}: {exc}") from exc


def lookup(point, radius, pano):
    # Earth Pro 7.3.7 GeoPhotoService. Use the URL protobuf and JSON form of
    # SingleImageSearch / MetadataRequest. Request tiled Google panoramas (2),
    # render info, description, attribution and global camera position.
    base = "https://www.google.com/maps/photometa/"
    context = "!1m1!1searth"
    locale = "!2m2!1sen!2sGB"
    capabilities = "!1m3!1e2!2b1!3e2"
    fields = "!1e1!1e2!1e3!1e4!2m1!1e1"
    if pano:
        query = f"v1?pb={context}{locale}!3m3!1m2!1e2!2s{pano}!4m11{fields}!9m4{capabilities}"
    else:
        centre = f"!2m4!1m2!3d{point[0]:.8f}!4d{point[1]:.8f}!2d{radius}"
        query = f"si/v1?pb={context}{centre}!3m10{locale}!9m1!1e2!11m4{capabilities}!4m6{fields}"
    raw = fetch(base + query)
    try:
        status, result, *_ = json.loads(raw.removeprefix(b")]}'\n"))
        if status == [5]:
            raise RuntimeError(f"No Street View panorama within {radius:g} m")
        if status and status[0]:
            raise RuntimeError(f"Street View search failed (status {status[0]})")
        photo = result[0] if pano else result
        if photo[0][0] == 2:
            raise RuntimeError(f"Street View panorama unavailable: {pano}")
        if photo[0][0] not in (1, 3) or photo[1][0] != 2:
            raise RuntimeError("Street View returned no usable Google panorama")
        levels, tile = photo[2][3][:2]
        coords, altitude, rotation = photo[5][0][1][:3]
        address = photo[3][2] if photo[3] and len(photo[3]) > 2 else None
        date = photo[6][7] if photo[6] and len(photo[6]) > 7 else None
        return dict(pano=photo[1][1], latlon=coords[2:4], elevation_m=altitude[0] if altitude else None,
                    orientation=rotation[:3], sizes=[level[0][::-1] for level in levels], tile_size=tile[::-1],
                    date="-".join(f"{n:02}" for n in date) if date else None,
                    address=", ".join(s[0] for s in address) if address else None,
                    copyright=photo[4][0][0][0][0])
    except (ValueError, TypeError, IndexError, KeyError) as exc:
        raise RuntimeError("Unexpected Street View metadata format") from exc


def projection(photo, size, heading, pitch, fov, width, height):
    """Map output pixel centres into the panorama's tilted camera frame."""
    import numpy as np

    yaw, tilt, roll = photo["orientation"]
    h, p, t, r = map(math.radians, (heading - yaw, pitch, tilt - 90, roll))
    cols, rows = size
    scale = 2 * math.tan(math.radians(fov / 2)) / cols
    x = (np.arange(cols, dtype="f") + .5 - cols / 2) * scale
    y = (rows / 2 - .5 - np.arange(rows, dtype="f")[:, None]) * scale

    # Right, up, forward. Pitch the view, turn to its relative bearing,
    # then undo the panorama's pitch and roll.
    def rotate(a, b, angle):
        c, s = math.cos(angle), math.sin(angle)
        return a * c + b * s, b * c - a * s

    y, z = rotate(y, 1, p)
    x, z = rotate(x, z, h)
    y, z = rotate(y, z, -t)
    x, y = rotate(x, y, -r)
    u = (.5 + np.arctan2(x, z) / (2 * math.pi)) * width - .5
    v = (.5 - np.arctan2(y, np.hypot(x, z)) / math.pi) * height - .5
    return u, v.clip(0, height - 1)


def position(photo):
    """Survey coordinates and true north's grid bearing at the camera."""
    lat, lon = photo["latlon"]
    points = subprocess.check_output(
        ["cs2cs", "EPSG:4326", "EPSG:27700", "-f", "%.6f"],
        input=f"{lat} {lon}\n{lat + .001} {lon}\n", text=True)
    (e, n, _), (north_e, north_n, _) = [map(float, row.split()) for row in points.splitlines()]
    return [round(e - 451000, 4), round(206500 - n, 4)], math.degrees(math.atan2(north_e - e, north_n - n))


def camera(photo, size, above, location):
    # Street View uses horizontal FOV. Three.js expects the vertical angle.
    view = photo["view"]
    at, convergence = location
    half = math.tan(math.radians(view["fov"]) / 2)
    return dict(mode="street", at=at, above=above, heading=(view["heading"] + convergence) % 360,
                pitch=view["pitch"], fov=math.degrees(2 * math.atan(half * size[1] / size[0])), size=size)


def elevations(args):
    from oxdossier import survey

    model = survey(args.building, cached=True)[1]
    faces = {f["id"]: f for f in model["elevations"]}
    key = args.elevation or ("front" if "front" in faces else next(iter(faces), None))
    if key not in faces:
        raise ValueError("Choose an elevation from " + ", ".join(faces))
    face = faces[key]
    parts = {p["id"]: p for p in face["openings"] + face["parts"] if "x" in p and "y" in p}
    default = "frontage,left,right,upper,roof" + (",detail" if args.part else "")
    names = (args.views or default).split(",")
    if args.part and "detail" not in names:
        raise ValueError("Include detail in --views to frame --part")
    width, top = face["width"], face["top"]
    a, b = face["origin"]
    c, s = math.cos(face["yaw"]), math.sin(face["yaw"])
    distance = min(14, max(6, width * .7))
    for name in names:
        if name not in ("frontage", "left", "right", "upper", "roof", "detail"):
            raise ValueError("Choose frontage,left,right,upper,roof,detail for --views")
        w, h = args.size or (1024, 640)
        x, y, span = 0, top * .44, max(width + 3, top * w / h) * 1.12
        if name == "detail":
            if args.part not in parts:
                raise ValueError("Choose --part from " + ", ".join(parts))
            part = parts[args.part]
            x, y = part["x"], part["y"]
            # Allow for uncertainty in the panorama and historic plan registration.
            span = max(part.get("width", 2) + 3, (part.get("height", 2) + 1.6) * w / h) * 1.08
        elif name == "upper":
            y = top * .8
            span = width
        elif name == "roof":
            y = top + (model.get("roof") or {}).get("rise", 0) / 2
            span = width
        offset = {"left": -1, "right": 1}.get(name, 0) * max(8, width * .65)
        target = [a + c*x, b - s*x]
        at = [target[0] + c*offset + s*distance, target[1] - s*offset + c*distance]
        yield dict(name=name, at=at, aim=target, level=y, span=span)


def jobs(args):
    if args.building:
        return list(elevations(args))
    if args.batch:
        rows = []
        for path in args.batch:
            data = json.loads(path.read_text())
            items = data if isinstance(data, list) else data.get("views", [data])
            for item in items:
                if not isinstance(item, dict):
                    raise ValueError("Supply a list of named Street View cameras")
                if "reference" in item and "file" in item:
                    raise ValueError("Use the full IMAGE.json metadata for --batch")
                row = dict(item)
                if "pano" in row and "view" in row:
                    # A saved result pins the panorama even if the nearest one changes.
                    saved = row.get("image", {})
                    camera = row.get("camera", {})
                    name = path.stem if len(items) == 1 and row.get("name") == "view" else row.get("name", path.stem)
                    row = dict(name=name, pano=row["pano"], size=saved.get("size", camera.get("size", [1024, 640])),
                               zoom=saved.get("zoom", 3), above=camera.get("above", 2.5), **row["view"])
                    if args.plan:
                        if "sizes" not in item:
                            raise ValueError("Use the complete IMAGE.json metadata for --plan")
                        fields = ("pano", "latlon", "elevation_m", "orientation", "sizes",
                                  "tile_size", "date", "address", "copyright")
                        row["metadata"] = {k: item[k] for k in fields}
                rows.append(row)
        return rows
    if args.view:
        return [dict(name=n, heading=float(h), pitch=float(p), fov=float(f)) for n, h, p, f in args.view]
    return [dict(name="view", heading=args.heading, pitch=args.pitch, fov=args.fov)]


def resolve(args, rows):
    from earth import latlon

    photos, positions, points = {}, {}, {}
    if args.place is not None:
        from oxquery import place
        from oxsession import Session

        _, a, b, bearing, _, pitch = place(Session().survey(), args.place)
        at_default = (a, b)
    else:
        at_default = args.at
    for row in rows:
        at, point, pano = row.get("at", at_default), row.get("latlon", args.latlon), row.get("pano", args.pano)
        if sum(x is not None for x in (at, point, pano)) != 1:
            raise ValueError("Supply one at, latlon or pano for each camera")
        if pano is not None and not re.fullmatch(r"[A-Za-z0-9_-]+", pano):
            raise ValueError("Invalid Google panorama ID")
        if at is not None:
            if len(at) != 2 or not all(map(math.isfinite, at)):
                raise ValueError("Invalid survey coordinates")
            if tuple(at) not in points:
                points[tuple(at)] = latlon(*at)
            point = points[tuple(at)]
        if point is not None and not (len(point) == 2 and -90 <= point[0] <= 90 and -180 <= point[1] <= 180):
            raise ValueError("Use WGS84 latitude -90 to 90 and longitude -180 to 180")
        key = tuple(point) if point is not None else pano
        if key not in photos:
            photo = (args.plan and row.get("metadata")) or lookup(point, args.radius, pano)
            photos[key] = photos[photo["pano"]] = photo
        photo = dict(photos[key])
        if photo["pano"] not in positions:
            positions[photo["pano"]] = position(photo)
        location = positions[photo["pano"]]
        (a, b), north = location
        h, p, f = (row.get(k) for k in ("heading", "pitch", "fov"))
        above = args.above if args.above is not None else row.get("above", 2.5)
        if point is not None:
            lat, lon = photo["latlon"]
            east = math.remainder(point[1] - lon, 360) * math.cos(math.radians(lat))
            delta = point[0] - lat
            photo.update(target=point, distance_m=round(math.hypot(east, delta) * 111195, 2))
            if args.place is not None:
                if h is None:
                    h = bearing - north
                if p is None:
                    p = pitch
            if h is None and photo["distance_m"]:
                h = math.degrees(math.atan2(east, delta))
        if args.building:
            x, z = row["aim"]
            d = math.hypot(x - a, b - z)
            if d < .5:
                raise ValueError("Street View camera on the target. Select --at instead")
            h = math.degrees(math.atan2(x - a, b - z)) - north
            p = math.degrees(math.atan2(row["level"] - above, d))
            f = max(12, min(120, math.degrees(2 * math.atan2(row["span"] / 2, d))))
            photo.update(aim=row["aim"], requested_at=row["at"])
        size = args.size or row.get("size", [1024, 640])
        zoom = args.zoom if args.zoom is not None else row.get("zoom", 3)
        if len(size) != 2 or not all(isinstance(n, int) and 128 <= n <= 4096 for n in size):
            raise ValueError("Use 128–4096 pixels per dimension")
        if not isinstance(zoom, int) or not 0 <= zoom < len(photo["sizes"]):
            raise ValueError(f"Choose --zoom 0 to {len(photo['sizes']) - 1} for this panorama")
        h = (photo["orientation"][0] if h is None else h) % 360
        p, f = 0 if p is None else p, 80 if f is None else f
        if not math.isfinite(h) or not -90 <= p <= 90 or not 0 < f < 180 or not math.isfinite(above):
            raise ValueError("Use finite angles and height, pitch -90 to 90, field of view between 0 and 180")
        link = dict(api=1, map_action="pano", pano=photo["pano"])
        if not args.panorama:
            photo["view"] = dict(heading=round(h, 3), pitch=p, fov=f)
            photo["camera"] = camera(photo, size, above, location)
            photo["height_note"] = "Estimated above local ground. Adjust --above against fixed features."
            link.update(photo["view"])
        photo["url"] = "https://www.google.com/maps/@?" + urlencode(link)
        photo["name"] = row["name"]
        photo["image"] = dict(size=photo["sizes"][zoom] if args.panorama else size, zoom=zoom)
        yield photo


def render_group(photos, stage, suffix, panorama):
    """One panorama level per group. Share tiles only for this request."""
    import numpy as np

    photo = photos[0]
    zoom = photo["image"]["zoom"]
    width, height = photo["sizes"][zoom]
    tw, th = photo["tile_size"]
    needed = np.full((math.ceil(height / th), math.ceil(width / tw)), panorama)
    projections = []
    for item in photos:
        if not panorama:
            u, v = projection(item, item["image"]["size"], width=width, height=height, **item["view"])
            projections.append((u, v))
            # Include both sides of tile boundaries and the seam for bilinear sampling.
            x, y = np.floor(u).astype("i"), np.floor(v).astype("i")
            mask = np.zeros_like(needed)
            for row in (y // th, (y + 1).clip(max=height - 1) // th):
                for col in (x % width // tw, (x + 1) % width // tw):
                    mask[row, col] = True
            needed |= mask
        item["image"]["tiles"] = int((needed if panorama else mask).sum())
    count = int(needed.sum())
    if not stage:
        return count
    import cv2
    from PIL import Image, ImageDraw, ImageFont

    pixels = np.zeros((height, width, 3), dtype="uint8")

    def load(index):
        row, col = index
        params = dict(panoid=photo["pano"], zoom=zoom, x=col, y=row, cb_client="earth", v=4)
        data = fetch("https://streetviewpixels-pa.googleapis.com/v1/tile?" + urlencode(params))
        with Image.open(BytesIO(data)) as tile:
            block = pixels[row*th:(row+1)*th, col*tw:(col+1)*tw]
            h, w = block.shape[:2]
            if tile.width < w or tile.height < h:
                raise RuntimeError(f"Incomplete Street View tile {col},{row}")
            block[:] = np.asarray(tile.convert("RGB"))[:h, :w]

    with ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(load, np.argwhere(needed)))
    for i, item in enumerate(photos):
        data = pixels if panorama else cv2.remap(pixels, *projections[i], cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
        image = Image.fromarray(data)
        separator = "\n" if image.width < 320 else "  "
        label = "Google Maps" + separator + item["copyright"]
        if item["date"]:
            label += separator + item["date"]
        ImageDraw.Draw(image).text((8, image.height - 8), label, font=ImageFont.load_default(size=15),
                                   anchor="ld", fill="white", stroke_width=2, stroke_fill="black")
        path = stage / (item["name"] + suffix)
        image.save(path, quality=94)
        item["image"].update(path=str(path), mtime_ns=path.stat().st_mtime_ns)
    return count


def capture(photos, stage=None, suffix=None, panorama=False):
    groups = {}
    for photo in photos:
        groups.setdefault((photo["pano"], photo["image"]["zoom"]), []).append(photo)
    tiles = sum(render_group(group, stage, suffix, panorama) for group in groups.values())
    total = sum(p["image"]["tiles"] for p in photos)
    aliases = {}
    for p in photos:
        aliases.setdefault(p["pano"], []).append(p["name"])
    return dict(panoramas=len(aliases), projections=len(photos), tiles=tiles, separate_tiles=total,
                shared_positions=[v for v in aliases.values() if len(v) > 1])


def run(args):
    batch = bool(args.batch or args.building or args.view)
    if not args.building and (args.views or args.elevation or args.part):
        raise ValueError("Use --views, --elevation and --part with --building")
    if not 0 < args.radius < math.inf:
        raise ValueError("Use a positive radius")
    if args.size and not all(128 <= n <= 4096 for n in args.size):
        raise ValueError("Use 128–4096 pixels per dimension")
    if args.above is not None and not math.isfinite(args.above):
        raise ValueError("Use a finite camera height")
    if args.fov is not None and not 0 < args.fov < 180:
        raise ValueError("Use a field of view between 0 and 180 degrees")
    if args.pitch is not None and not -90 <= args.pitch <= 90:
        raise ValueError("Use pitch between -90 and 90 degrees")
    if args.heading is not None and not math.isfinite(args.heading):
        raise ValueError("Use a finite heading")
    if args.out and args.out.suffix.lower() not in (".png", ".jpg", ".jpeg"):
        raise ValueError("Choose a .jpg or .png output")
    if args.plan and args.out:
        raise ValueError("--plan only reports tile counts. Omit -o")
    if args.view and (args.batch or args.building):
        raise ValueError("--view requires a single location")
    if (args.panorama or batch) and any(v is not None for v in (args.heading, args.pitch, args.fov)):
        raise ValueError("Choose a single perspective or a batch of named views")
    if args.panorama and (not args.out or args.size or batch):
        raise ValueError("Use --panorama with -o and no perspective camera options")
    try:
        rows = jobs(args)
        names = [row.get("name") for row in rows]
        if not names or any(not name or not re.fullmatch(r"[\w-][\w.-]*", name) for name in names):
            raise ValueError("Give each view a name made of letters, numbers, underscores, dots or hyphens")
        if len(set(n.casefold() for n in names)) != len(rows):
            raise ValueError("Use distinct view names")
        photos = list(resolve(args, rows))
    except (TypeError, KeyError, AttributeError) as exc:
        raise ValueError(f"Invalid Street View camera data ({exc})") from exc
    if sum(math.prod(p["image"]["size"]) for p in photos) > 32_000_000 and batch:
        raise ValueError("Limit batches to 32 megapixels")
    result = dict(views=photos) if batch else photos[0]
    if not args.out:
        if args.plan:
            result["plan"] = capture(photos)
            if batch and not args.full:
                result["views"] = [dict(name=p["name"], pano=p["pano"], tiles=p["image"]["tiles"]) for p in photos]
        else:
            for photo in photos:
                photo.pop("image")
        return result
    out = args.out.expanduser().resolve()
    out.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=out.parent) as temp:
        stage = Path(temp) / "views"
        stage.mkdir()
        stats = capture(photos, stage, out.suffix, args.panorama)
        if batch:
            rows = [dict(id=p["name"], file=p["image"]["path"], date=p["date"],
                         title="Google Maps " + p["copyright"]) for p in photos]
            sheet = Path(temp) / ("sheet" + out.suffix)
            contact_sheet(rows, sheet)
            folder = Path(mkdtemp(prefix=out.stem + "-", dir=out.parent))
            stage.replace(folder)
            for photo in photos:
                photo["image"]["path"] = str(folder / Path(photo["image"]["path"]).name)
            result.update(sheet=str(out), **stats)
        else:
            sheet = Path(result["image"]["path"])
            result["image"]["path"] = str(out)
        sheet.replace(out)
        result["metadata"] = str(out) + ".json"
        save_locator(Path(result["metadata"]), result)
        if batch and not args.full:
            result["views"] = [dict(name=p["name"], date=p["date"], at=p["camera"]["at"],
                                    file=p["image"]["path"], reference=result["metadata"] + "#" + p["name"])
                               for p in photos]
    return result
