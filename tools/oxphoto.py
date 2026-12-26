"""Register one photographed wall in metres, keeping its control points fixed across edits."""

import json
import math
from pathlib import Path
import re
from tempfile import TemporaryDirectory

from PIL import Image, ImageDraw, ImageFont, ImageOps

from oxdossier import directory, files, photographs, reference, save, survey
from oxselection import key
from oxsession import CACHE, lock


def reference_points(args, face, saved):
    import numpy as np

    points = list(args.point)
    items = {item["id"]: item for item in face["openings"] + face["parts"]
             if all(k in item for k in ("id", "x", "y", "width", "height"))}
    corners = {"tl": (-.5, .5), "tr": (.5, .5), "br": (.5, -.5), "bl": (-.5, -.5), "centre": (0, 0)}
    for key, corner, u, v in args.anchor:
        if key not in items or corner not in corners:
            raise ValueError(f"Choose a part from {', '.join(items)} and a corner from {', '.join(corners)}")
        item = items[key]
        a, b = corners[corner]
        points.append([float(u), float(v), item["x"] + item["width"] * a, item["y"] + item["height"] * b])
    if not points:
        if saved and face["id"] != saved["elevation"]:
            raise ValueError("Supply new controls when changing the elevation")
        points = saved.get("points", [])
    if len(points) < 4 or not np.isfinite(points).all():
        raise ValueError("Supply at least four finite --point or --anchor controls spread over the elevation")
    return points


def calibration(points, image_size):
    import cv2
    import numpy as np

    observed, metres = np.split(np.asarray(points, dtype=float), 2, axis=1)
    if (observed < 0).any() or (observed >= image_size).any():
        raise ValueError(f"Control points lie outside the {image_size[0]} × {image_size[1]} photograph")
    for pts in (observed, metres):
        if len(np.unique(pts, axis=0)) < 4 or np.linalg.matrix_rank(pts - pts.mean(axis=0)) != 2:
            raise ValueError("Choose distinct, non-collinear points on the same wall")
    matrix, _ = cv2.findHomography(metres, observed, 0)
    if matrix is None or not np.isfinite(matrix).all() or np.linalg.matrix_rank(matrix) != 3:
        raise ValueError("Degenerate registration. Distribute points over both axes of the facade.")
    depth = metres @ matrix[2, :2] + matrix[2, 2]
    if depth.min() <= 0 <= depth.max():
        raise ValueError("The control points cross. Check that each corner corresponds to the same corner on the wall.")
    predicted = cv2.perspectiveTransform(metres[:, None], matrix)[:, 0]
    rmse = np.sqrt(np.mean(np.sum((predicted - observed)**2, axis=1)))
    return matrix, round(float(rmse), 2)


def frame(view):
    import numpy as np

    width, height = view["size"]
    scale = width / view["span"]
    return np.array([[scale, 0., width / 2 - scale * view.get("offset", 0)],
                     [0., -scale, height / 2 + scale * view["above"]], [0., 0., 1.]])


def registered(building, name, elevation, centre_x, above, span, size):
    """Project a saved registration straight from the original to a workshop tile."""
    if not re.fullmatch(r"[\w-][\w.-]*", name):
        raise ValueError("Choose a single registration name")
    record = directory(building) / "photos" / name / "registration.json"
    if not record.is_file():
        raise ValueError(f"Use ./oxford align {building} --name {name} to register this photograph first")
    saved = json.loads(record.read_text())
    if saved["building"] != building or saved["elevation"] != (elevation or "front"):
        raise ValueError(f"{name} is registered to {saved['building']} on {saved['elevation']}")
    item = reference(saved["source"])
    path = Path(item["file"])
    if [str(path), path.stat().st_mtime_ns] != saved.get("image_stamp"):
        raise ValueError("Re-register the current photograph with align before using --registered")
    view = dict(offset=centre_x, above=above, span=span, size=size)
    token = key(saved["image_stamp"], saved["metres_to_pixels"], view)
    output = CACHE / "registrations" / (token + ".png")
    reused = output.is_file()
    if not reused:
        import cv2
        import numpy as np
        from oxdevelop import save_png

        with Image.open(path) as photo:
            source = ImageOps.exif_transpose(photo).convert("RGBA")
        transform = frame(view) @ np.linalg.inv(saved["metres_to_pixels"])
        projected = cv2.warpPerspective(np.asarray(source), transform, tuple(size))
        if not projected[:, :, 3].any():
            raise ValueError(f"Registration {name} does not overlap this view")
        save_png(Image.fromarray(projected), output)
    return dict(file=str(output), role=saved.get("caption") or name, source=item["source"],
                copyright=item.get("copyright"), date=item.get("date"), reused=reused,
                reprojection_rmse_px=saved["reprojection_rmse_px"])


def guides(photo, face, model, transform):
    image = Image.fromarray(photo)
    draw = ImageDraw.Draw(image, "RGBA")

    def point(x, y):
        u, v, _ = transform @ [x, y, 1]
        return round(u), round(v)

    half = face["width"] * .5
    levels = {0, face["top"]}
    if face["id"] == "front":
        levels.add(model["eaves"])
    for item in face["openings"] + face["parts"]:
        if "width" not in item or "height" not in item:
            continue
        x, y, a, b = item["x"], item["y"], item["width"] / 2, item["height"] / 2
        draw.rectangle([point(x - a, y + b), point(x + a, y - b)], outline="#00e6d5", width=2)
        levels.update([y - b, y + b])
    for y in levels:
        draw.line([point(-half, y), point(half, y)], (255, 212, 92, 180), width=1)
    draw.rectangle([point(-half, face["top"]), point(half, 0)], outline="#ffd45e", width=2)
    return image


def edge_map(photo, rendered, mask, transform):
    import cv2
    import numpy as np

    scale = transform[0, 0]
    valid = cv2.erode(mask, np.ones((9, 9), np.uint8)).astype(bool)
    result = np.full_like(photo, (23, 30, 38))
    result[~valid] = (52, 56, 62)
    colours = [(255, 143, 75), (65, 212, 249)]
    radius = max(2, round(scale * .05))
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * radius + 1,) * 2)
    edges = []
    for image in (photo, rendered):
        gray = cv2.cvtColor(image, cv2.COLOR_RGB2GRAY)
        lines = cv2.Canny(cv2.GaussianBlur(gray, (5, 5), 1.3), 32, 85)
        lines[~valid] = 0
        edges.append(lines)
    for i, edge in enumerate(edges):
        result[edge > 0] = colours[i]
        result[(edge > 0) & (cv2.dilate(edges[1 - i], kernel) > 0)] = (212, 223, 224)

    return result, edges, kernel


def differences(photo, rendered, mask, face, transform):
    """Visualise unmatched edges. The topmost edge is a cue, not an inferred historical roof height."""
    import numpy as np

    w = mask.shape[1]
    scale = transform[0, 0]
    result, edges, _ = edge_map(photo, rendered, mask, transform)
    # Exclude adjacent ranges. Compare only columns with two observed edges above the upper storey.
    x = np.where(np.abs(np.arange(w) - transform[0, 2]) < face["width"] * .48 * scale)[0]
    below = int(transform[1, 2] - (face["top"] - 1.5) * scale)
    if not x.size or below < 2:
        return Image.fromarray(result), 0
    candidates = np.stack([edge[:below, x] for edge in edges]) > 0
    ok = candidates.any(axis=1).all(axis=0)
    y = candidates.argmax(axis=1)[:, ok]
    for i, columns in enumerate(y):
        for u, v in zip(x[ok], columns):
            cv2.circle(result, (int(u), int(v)), 2, colours[i], -1)
    return Image.fromarray(result), int(ok.sum())


def sheet(path, panels):
    width, height = panels[0][1].size
    columns = 2 if len(panels) == 4 else len(panels)
    image = Image.new("RGB", (columns * width, math.ceil(len(panels) / columns) * (height + 40)), "#1a222c")
    draw = ImageDraw.Draw(image)
    font = ImageFont.load_default(size=max(12, min(18, width // 35)))
    for i, (caption, panel) in enumerate(panels):
        u, v = i % columns * width, i // columns * (height + 40)
        draw.text((u + 14, v + 9), caption, font=font, fill="#faf6eb")
        image.paste(panel, (u, v + 40))
    image.save(path, compress_level=1)


def render(args, elevation, out):
    if args.model:
        if args.part and (args.above is not None or args.offset is not None):
            raise ValueError("Choose either --part or a centre with --above and optional --offset")
        if (not args.span or args.span <= 0 or (args.above is None and not args.part) or
                not math.isfinite(args.span + (args.above or 0) + (args.offset or 0))):
            raise ValueError("Supply --span and either --above or --part with --model")
        model = survey(args.building, cached=True)[1]
        with Image.open(args.model) as source:
            source.convert("RGB").save(out)
        return model, args.span, args.above
    if args.span is not None or args.above is not None or args.offset is not None or args.part:
        raise ValueError("--span, --above, --part and --offset describe an explicit --model")
    from oxdevelop import elevation_image
    output = elevation_image(args.building, elevation, out, (768, 960))
    return output["model"], output["span"], output["above"]


def align(args):
    import cv2
    import numpy as np

    if not re.fullmatch(r"[\w-][\w.-]*", args.name):
        raise ValueError("Choose a single name for this registration")
    dossier = directory(args.building)
    folder = dossier / "photos" / args.name
    record = folder / "registration.json"
    with lock(dossier / ".lock"):
        saved = json.loads(record.read_text()) if record.exists() else {}
        source = args.image or saved.get("source")
        if not source:
            raise ValueError("Supply --image with the first registration")
        item = reference(source)
        path = Path(item["file"])
        if ":" not in source:
            file, divider, name = source.partition("#")
            source = str(Path(file).expanduser().resolve()) + divider + name
        stamp = [str(path), path.stat().st_mtime_ns]
        with Image.open(path) as original:
            photo = ImageOps.exif_transpose(original).convert("RGB")
        if not (args.point or args.anchor) and saved:
            if source != saved["source"] or list(photo.size) != saved["size"] or stamp != saved.get("image_stamp", stamp):
                raise ValueError("Supply new controls when changing the photograph, selection or size")
        elif len(args.point) + len(args.anchor) < 4:
            raise ValueError("Supply at least four --point or --anchor controls spread over the elevation")
        folder.mkdir(parents=True, exist_ok=True)
        with TemporaryDirectory(dir=folder) as tmp:
            stage = Path(tmp)
            elevation = args.elevation or saved.get("elevation")
            model, span, above = render(args, elevation, stage / "model.png")
            faces = {face["id"]: face for face in model["elevations"]}
            elevation = elevation or ("front" if "front" in faces else next(iter(faces), None))
            if elevation not in faces:
                raise ValueError("Choose an elevation from " + ", ".join(faces))
            face = faces[elevation]
            offset = args.offset or 0
            if args.part:
                items = {p["id"]: p for p in face["openings"] + face["parts"] if "x" in p and "y" in p}
                if args.part not in items:
                    raise ValueError("Choose --part from " + ", ".join(items))
                offset, above = items[args.part]["x"], items[args.part]["y"]
            points = reference_points(args, face, saved)
            projection, rmse = calibration(points, photo.size)
            model_image = Image.open(stage / "model.png").convert("RGB")
            size = model_image.size
            view = dict(span=span, above=above, offset=offset, size=list(size))
            transform = frame(view)
            warp = transform @ np.linalg.inv(projection)
            raw = np.asarray(photo)
            mask = cv2.warpPerspective(np.full(raw.shape[:2], 255, np.uint8), warp, size, flags=cv2.INTER_NEAREST)
            warped = cv2.warpPerspective(raw, warp, size, borderValue=(40, 48, 55))
            registered = Image.fromarray(warped)
            registered.save(stage / "registered.png", compress_level=1)
            overlay = Image.blend(model_image, registered, .5)
            overlay.paste(model_image, mask=Image.fromarray(255 - mask))
            overlay.save(stage / "overlay.png", compress_level=1)
            draw = guides(warped, face, model, transform)
            draw.save(stage / "guides.png", compress_level=1)
            edges, samples = differences(warped, np.asarray(model_image), mask, face, transform)
            edges.save(stage / "edges.png")
            sheet(stage / "comparison.png", [
                ("Registered photograph", registered), ("Current elevation", model_image),
                ("Openings, levels and eaves", draw), ("Edges    Orange photograph    Blue model    White shared", edges),
            ])
            if saved and saved["elevation"] == elevation and (folder / "model.png").exists():
                previous = np.asarray(Image.open(folder / "model.png").convert("RGB"))
                before = cv2.warpPerspective(previous, transform @ np.linalg.inv(frame(saved["view"])), size)
                if not np.array_equal(before, model_image):
                    sheet(stage / "history.png", [("Previous elevation", Image.fromarray(before)), ("Current elevation", model_image)])
            outputs = {p.stem: str(folder / p.name) for p in stage.iterdir()}
            info = dict(building=args.building, elevation=elevation, name=args.name, source=source,
                        image_stamp=stamp, original=item["source"],
                        caption=args.caption or item.get("role") or (saved.get("caption") if source == saved.get("source") else None),
                        size=list(photo.size), points=points,
                        reprojection_rmse_px=rmse, metres_to_pixels=projection.tolist(), view=view,
                        roof_edge_columns=samples, comparison=str(folder / "comparison.png"),
                        note="Planar registration. Four controls determine a fit without independent error checks. "
                             "Depth, camera distortion, occlusion and later work affect the edges and roofline.")
            for output in stage.iterdir():
                output.replace(folder / output.name)
            if "history" not in outputs:
                (folder / "history.png").unlink(missing_ok=True)
            save(record, info)
            path = dossier / "dossier.json"
            if path.exists():
                data = json.loads(path.read_text())
                data["photographs"] = photographs(dossier)
                save(path, data)
        return dict(**info, registration=str(record), **files(args.building), images=outputs)
