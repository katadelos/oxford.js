"""Private catalogue, planar observations and source-first inspection crops."""
import json
import re
from pathlib import Path
from tempfile import TemporaryDirectory

from oxcatalogue import library, parser as library_parser
from oxinventory import inventory, parser as inventory_parser
from oxselection import directory, key, reference
from oxsession import CACHE, lock

BASE = CACHE / "review"


def parsers(commands):
    library_parser(commands)
    inventory_parser(commands)
    p = commands.add_parser("review", help="compare a registered plane or measure points in the original")
    p.add_argument("building")
    p.add_argument("--name", required=True)
    p.add_argument("--live", action="store_true", help="draw a fresh production elevation")
    p.add_argument("--limit", type=int, default=3)
    p.add_argument("--observe", metavar="LABEL")
    p.add_argument("--pixels", type=float, nargs="+", metavar="UV")
    p.add_argument("--confidence", choices=("observed", "deduced", "chosen"), default="observed")
    p.add_argument("--check", nargs=4, type=float, metavar=("U", "V", "X", "Y"), action="append", default=[])


def observations(reg):
    return BASE / (key(reg["building"], reg["name"], reg["elevation"], reg.get("image_stamp"),
                       reg["metres_to_pixels"]) + ".json")


def project(points, matrix):
    import numpy as np
    xyz = np.c_[points, np.ones(len(points))] @ matrix.T
    if np.any(np.abs(xyz[:, 2]) < 1e-9) or not np.isfinite(xyz).all():
        raise ValueError("Point outside the usable registration")
    return xyz[:, :2] / xyz[:, 2:]


def review(args):
    import cv2
    import numpy as np
    from PIL import Image, ImageOps
    from oxdossier import save
    from oxphoto import frame
    if not re.fullmatch(r"[\w-][\w.-]*", args.name) or not 1 <= args.limit <= 12:
        raise ValueError("Supply a registration name and limit from 1 to 12")
    folder = directory(args.building) / "photos" / args.name
    reg = json.loads((folder / "registration.json").read_bytes())
    path = Path(reference(reg["source"])["file"])
    if reg["building"] != args.building or [str(path), path.stat().st_mtime_ns] != reg.get("image_stamp"):
        raise ValueError("Refresh the registration with align before review")
    inverse = np.linalg.inv(reg["metres_to_pixels"])
    data = dict(building=args.building, name=args.name, elevation=reg["elevation"], size=reg["size"])
    def metres(uv):
        if not np.isfinite(uv).all() or (uv < 0).any() or (uv >= reg["size"]).any():
            raise ValueError("Points must lie in the original photograph")
        return project(uv, inverse)
    if args.check:
        pts = np.array(args.check)
        data["residual_m"] = np.linalg.norm(metres(pts[:, :2]) - pts[:, 2:], axis=1).round(4).tolist()
    record = observations(reg)
    with lock(record.with_suffix(".lock")):
        notes = json.loads(record.read_bytes()) if record.exists() else {}
        if args.observe or args.pixels:
            if not args.observe or not args.pixels or len(args.pixels) % 2:
                raise ValueError("Give --observe LABEL --pixels U V [U V ...]")
            uv = np.array(args.pixels).reshape(-1, 2)
            notes[args.observe] = dict(uv=uv.tolist(), xy=metres(uv).round(4).tolist(), confidence=args.confidence)
            save(record, notes)
        data["observations"] = notes
    if (args.observe or args.check) and not args.live:
        return data
    with TemporaryDirectory(dir=BASE) as temp:
        view = reg["view"]
        model = folder / "model.png"
        if args.live:
            from oxdevelop import elevation_image
            model = Path(temp) / "model.png"
            tile = elevation_image(args.building, reg["elevation"], model, view["size"], plane=view)
            if abs(tile["span"] - view["span"]) > .0001 or abs(tile["above"] - view["above"]) > .0001:
                raise ValueError("Elevation camera differs from registration. Refresh tools/oxviews.js in the scene.")
        with Image.open(path) as raw:
            photo = np.asarray(ImageOps.exif_transpose(raw).convert("RGB"))
        transform = frame(view)
        warp = transform @ inverse
        size = tuple(view["size"])
        mask = cv2.warpPerspective(np.full(photo.shape[:2], 255, np.uint8), warp, size, flags=cv2.INTER_NEAREST)
        registered = cv2.warpPerspective(photo, warp, size)
        rendered = np.asarray(Image.open(model).convert("RGB"))
        if rendered.shape != registered.shape:
            raise ValueError("Model frame changed. Re-run align.")
        data.update(model="live elevation" if args.live else "saved alignment",
                    candidates=crops(registered, rendered, mask, transform, args.limit))
        return data


def crops(photo, model, mask, transform, limit):
    import cv2
    import numpy as np
    from PIL import Image
    from oxphoto import edge_map
    from uuid import uuid4
    overlay, edges, kernel = edge_map(photo, model, mask, transform)
    scale = transform[0, 0]
    gap = max(2, round(.09 * scale))
    join = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * gap + 1,) * 2)
    ranked = []
    for i, side in enumerate(("photo", "model")):
        unmatched = (edges[i] > 0) & (cv2.dilate(edges[1-i], kernel) == 0)
        count, labels, stats, _ = cv2.connectedComponentsWithStats(cv2.dilate(unmatched.astype("uint8"), join))
        weights = np.bincount(labels[unmatched], minlength=count)
        for j in range(1, count):
            x, y, w, h, _ = map(int, stats[j])
            if weights[j] < max(8, .14 * scale):
                continue
            # Reward sustained lines over scattered texture. Limit the crop even on long runs.
            density = weights[j] / (w + h)
            score = min(density, 1.5) * min(max(w, h), 3 * scale)
            ys, xs = np.where(unmatched[y:y+h, x:x+w] & (labels[y:y+h, x:x+w] == j))
            k = np.argmin((xs-w/2)**2 + (ys-h/2)**2)
            ranked.append((score, side, x+int(xs[k]), y+int(ys[k])))
    out, centres = [], []
    radius = min(160, max(60, round(scale * 1.05)))
    for _, side, u, v in sorted(ranked, reverse=True):
        if any(abs(u-x) < radius and abs(v-y) < radius for x, y in centres):
            continue
        centres.append((u, v))
        region = np.s_[max(0, v-radius):v+radius, max(0, u-radius):u+radius]
        strip = np.concatenate([image[region] for image in (photo, model, overlay)], axis=1)
        output = BASE / (uuid4().hex + ".png")
        Image.fromarray(strip).save(output)
        xy = project([[u, v]], np.linalg.inv(transform))[0].round(3).tolist()
        out.append(dict(edge=side, xy=xy, crop=str(output)))
        if len(out) == limit:
            break
    return out
