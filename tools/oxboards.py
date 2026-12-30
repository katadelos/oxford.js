"""Cache rendered tiles separately from the layout and baselines shown on a board."""
import base64
from io import BytesIO
from pathlib import Path
from tempfile import NamedTemporaryFile

from oxsession import CACHE


def save_png(image, path):
    buf = BytesIO()
    image.save(buf, format="PNG", compress_level=1)
    atomic(path, buf.getvalue())


def atomic(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(dir=path.parent, delete=False) as temp:
        temp.write(data)
    Path(temp.name).replace(path)


def capture(tile, previous):
    """The renderer sends pixels only on a cache miss. History is scoped to a view."""
    folder = CACHE / "tiles"
    path = folder / (tile["key"] + ".png")
    pixels = tile.pop("png", None)
    if pixels:
        atomic(path, base64.b64decode(pixels, validate=True))
    if not path.is_file():
        raise ValueError("Missing inspection tile " + tile["name"])
    tile.update(file=str(path), reused=pixels is None)
    old = previous.get(tile["name"], {}).get("key")
    before = folder / (old + ".png") if old else None
    return path, before if before and before.is_file() else None, old != tile["key"]


def publish(prior, signature, compared, draw):
    # Dropping the previous column changes the board even when every tile is identical.
    reuse = (not compared and not prior.get("compared") and prior.get("signature") == signature
             and Path(prior["file"]).is_file())
    path = prior["file"] if reuse else str(draw())
    return dict(file=path, signature=signature, compared=compared), not reuse
