"""Prepare metric reference layers for the loopback building workshop."""
import base64
from io import BytesIO
import json
import math
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

from PIL import Image, ImageOps

from oxselection import key, reference
from oxsession import CACHE, TOOLS


def layer(photo, name, credit, mode="elevation", rect=None):
    buf = BytesIO()
    photo.save(buf, format="PNG")
    return dict(src="data:image/png;base64," + base64.b64encode(buf.getvalue()).decode(),
                name=name, credit=credit, mode=mode, rect=rect)


def earth_pair(face, depth, span, height, foreground):
    """Use true rather than grid north. X increases to the right on both projections."""
    from earth import target, latlon

    yaw = face["yaw"]
    c, s = math.cos(yaw), math.sin(yaw)
    a, b = face["origin"]
    a, b = a - s * depth / 2, b - c * depth / 2
    lat, lon, ground = target(a, b)
    other_lat, other_lon = latlon(a + 100 * c, b - 100 * s)
    az = math.degrees(math.atan2(lat - other_lat, (other_lon - lon) * math.cos(math.radians(lat))))
    above = height / 2 + face["datum"] + 64 - ground
    w, h = 1480, 1100
    clipped = foreground if foreground is not None else max(depth / 2 + 5, height / 2 + 7)
    if not math.isfinite(clipped):
        raise ValueError("Specify a finite foreground distance")
    with TemporaryDirectory(prefix="ox-survey-") as temp:
        out = Path(temp) / "pair.png"
        level = min(21, max(17, 20 + math.floor(math.log2(180/span))))
        cmd = [sys.executable, TOOLS / "earth.py", "--at", a, b, "--above", above,
               "--level", level, "--span", span, "--size", w, h, "--foreground", clipped,
               "--views", f"{az}:0", f"{az}:90", "-o", out]
        job = subprocess.run(list(map(str, cmd)), capture_output=True, text=True)
        if job.returncode:
            raise ValueError(job.stderr.strip() or "Earth projection failed")
        with Image.open(out) as sheet:
            for i, (mode, y) in enumerate((("elevation", height / 2), ("plan", depth / 2))):
                image = sheet.crop((0, i*h, w, (i+1)*h))
                yield layer(image, "Earth · " + mode, f"Google Earth © Google · L{level} · {az:.2f}° · {span:.2f} m",
                            mode, [0, y, span, span*h/w])


def lidar_samples(face, depth):
    """Convert absolute heights to the building datum, preserving changes of grade."""
    from oxmeasure import _surfaces
    import numpy as np

    c, s = math.cos(face["yaw"]), math.sin(face["yaw"])
    a, b = face["origin"]
    w = face["width"] / 2
    corners = [(a + c*x - s*d, b - s*x - c*d) for x in (-w, w) for d in (0, depth)]
    l, n = np.floor(np.min(corners, axis=0)).astype(int)
    r, t = np.ceil(np.max(corners, axis=0)).astype(int)
    ground, roof = _surfaces(tuple(map(int, (l, n, r, t))), None, False, False)
    z, u = np.mgrid[n:t, l:r] + .5
    x = c*(u-a) - s*(z-b)
    d = -s*(u-a) - c*(z-b)
    valid = (np.abs(x) <= w) & (d >= 0) & (d <= depth) & (ground > -100) & (roof > -100)
    if not valid.any():
        raise ValueError("No valid EA cells on this footprint")
    return np.column_stack([x[valid], d[valid], roof[valid]-64-face["datum"],
                            ground[valid]-64-face["datum"]]).round(3).tolist()


def pack(args, model):
    from oxdevelop import atomic
    from oxphoto import registered

    faces = model["elevations"]
    name = args.elevation or next((f["id"] for f in faces if f["id"] == "front"), faces[0]["id"])
    face = next((f for f in faces if f["id"] == name), None)
    if not face:
        raise ValueError("Select a measured elevation")
    a, b = face["origin"]
    c, s = math.cos(face["yaw"]), math.sin(face["yaw"])
    depth = max((s*(a-u) + c*(b-v) for u, v in model["outline"]), default=model["depth"])
    if depth <= 0:
        raise ValueError("Elevation points away from the measured footprint")
    height = max(face["top"], model["eaves"] + (model.get("roof") or {}).get("rise", 0),
                 *(p.get("y", 0) + p.get("height", 0)/2 for p in face["parts"]))
    span = max(face["width"]+5, (max(height, depth)+4)*1480/1100)
    if span > 500:
        raise ValueError("Select one range spanning less than 500 m")
    refs = []
    for spec in args.photo:
        item = reference(spec)
        credit = " · ".join(filter(None, [item.get("copyright"), item.get("date"), item["source"]]))
        with Image.open(item["file"]) as image:
            image = ImageOps.exif_transpose(image).convert("RGB")
            image.thumbnail((3200, 3200))
            refs.append(dict(layer(image, Path(spec).name, credit),
                             pano=item.get("pano"), latlon=item.get("latlon")))
    for reg in args.registered:
        rec = registered(args.building, reg, name, 0, height/2, span, (1600, 1200))
        credit = " · ".join(filter(None, [rec.get("copyright"), rec.get("date"), rec["source"]]))
        with Image.open(rec["file"]) as image:
            refs.append(layer(image, f"{reg} · fit {rec['reprojection_rmse_px']} px", credit,
                              rect=[0, height/2, span, span*.75]))
    if args.earth:
        refs.extend(earth_pair(face, depth, span, height, args.foreground))
    if args.foreground is not None and not args.earth:
        raise ValueError("--foreground requires --earth")
    frame = {k: face[k] for k in ("origin", "datum", "yaw")}
    data = dict(building=args.building, elevation=name, frame=frame, refs=refs,
                cells=lidar_samples(face, depth) if args.lidar else [])
    token = key(data)
    atomic(CACHE / "registrations" / (token + ".survey.json"), json.dumps(data).encode())
    return token, name
