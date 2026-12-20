"""Private reference library beside the checkout. Fetch only explicit URLs."""
from datetime import datetime, timezone
from hashlib import blake2s
from html.parser import HTMLParser
from io import BytesIO
import json
import mimetypes
from pathlib import Path
import re
from tempfile import TemporaryDirectory
from urllib.parse import urljoin, urlsplit, urldefrag
from urllib.request import urlopen

from paths import ROOT

LIBRARY = ROOT.parent / "oxford-reference"


class Page(HTMLParser):
    def __init__(self, url):
        super().__init__()
        self.url = url
        self.links, self.images, self.text = [], [], []
        self.ignore = False

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style"):
            self.ignore = True
        if tag in ("a", "area", "img"):
            attrs = dict(attrs)
            ref = attrs.get("src" if tag == "img" else "href")
            if ref and not ref.startswith("#"):
                url = urljoin(self.url, ref)
                if urlsplit(url).scheme in ("http", "https"):
                    (self.images if tag == "img" else self.links).append(url)
            if tag == "img" and attrs.get("alt"):
                self.text.append(attrs["alt"])
        if tag in ("p", "tr", "br", "li", "div", "h1", "h2", "h3", "h4", "title"):
            self.text.append("\n")

    def handle_endtag(self, tag):
        if tag in ("script", "style"):
            self.ignore = False

    def handle_data(self, data):
        if not self.ignore:
            self.text.append(" ".join(data.split()))


def check_media(expected, mime, data):
    """A catalogue may return an HTML access page with HTTP status 200."""
    if expected in ("preview", "image") and mime.startswith("image/"):
        from PIL import Image

        with Image.open(BytesIO(data)) as image:
            size = image.size
            image.verify()
        return dict(width=size[0], height=size[1])
    if expected == "pdf" and mime == "application/pdf" and data.startswith(b"%PDF-"):
        return {}
    if expected == "text" and mime == "text/plain" and b"\0" not in data[:8192]:
        return {}
    if expected == "record" and mime == "text/html":
        return {}
    raise ValueError(f"Expected {expected}, received invalid or mismatched {mime}")


def archive(url, *, offline=False, refresh=False, source=None, expected=None, citation=None, opener=urlopen):
    url = urldefrag(url).url
    u = urlsplit(url)
    if u.scheme not in ("http", "https") or not u.hostname or u.username is not None:
        raise ValueError("Provide a public HTTP(S) reference without credentials")
    # A short URL key distinguishes queries and repeated filenames across collections.
    key = blake2s(url.encode(), digest_size=8).hexdigest()
    stem = re.sub(r"[^\w.-]+", "-", Path(u.path).stem)[:64].strip(".") or "index"
    folder = LIBRARY / re.sub(r"[^\w.-]", "-", u.hostname).strip(".") / f"{stem}-{key}"
    locator = folder / "source.json"
    if locator.exists():
        info = json.loads(locator.read_text())
        if info["url"] != url:
            raise ValueError(f"Reference key already in use for {info['url']}")
        if not refresh and (folder / info["file"]).is_file():
            if expected and (not info.get("catalogue") or (citation and info["catalogue"] != citation)):
                path = folder / info["file"]
                info.update(check_media(expected, mimetypes.guess_type(path.name)[0] or "", path.read_bytes()))
                if citation and not offline:
                    info["catalogue"] = citation
                    save_locator(locator, info)
            return dict(url=url, directory=str(folder), cached=True)
        if citation is None and "catalogue" in info:
            citation = info["catalogue"]
            expected = citation["asset"]
    if offline:
        raise ValueError(f"Reference not archived: {url}")
    if source:
        data = source.read_bytes()
        mime = mimetypes.guess_type(source.name)[0]
        final, encoding = url, None
        stamp = source.stat().st_mtime
    else:
        with opener(url, timeout=30) as response:
            mime = response.headers.get_content_type()
            final, encoding = response.geturl(), response.headers.get_content_charset()
            if expected:
                maximum = 128 * 1024 * 1024
                if int(response.headers.get("Content-Length", 0)) > maximum:
                    raise ValueError("Selected asset exceeds 128 MiB")
                data = response.read(maximum + 1)
                if len(data) > maximum:
                    raise ValueError("Selected asset exceeds 128 MiB")
            else:
                data = response.read()
        stamp = datetime.now().timestamp()
    ext = mimetypes.guess_extension(mime or "")
    if not data or not ext or not (mime.startswith(("image/", "text/")) or mime == "application/pdf"):
        raise ValueError(f"Empty or unsupported reference: {url} ({mime})")
    info = dict(url=url, resolved=final, file="original" + ext,
                retrieved=datetime.fromtimestamp(stamp, timezone.utc).isoformat())
    if expected:
        info.update(check_media(expected, mime, data))
    if citation:
        info["catalogue"] = citation
    folder.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=folder, prefix=".import-") as tmp:
        stage = Path(tmp)
        (stage / info["file"]).write_bytes(data)
        if mime == "text/html":
            match = re.search(rb'charset\s*=\s*["\x27]?([\w.-]+)', data[:4096], re.I)
            charset = encoding or (match[1].decode() if match else "utf-8")
            page = Page(final)
            try:
                page.feed(data.decode(charset, errors="replace"))
            except LookupError:
                page.feed(data.decode(errors="replace"))
            page.close()
            lines = [" ".join(line.split()) for line in " ".join(page.text).splitlines()]
            (stage / "text.txt").write_text("\n".join(filter(None, lines)) + "\n")
            info.update(images=list(dict.fromkeys(page.images)), links=list(dict.fromkeys(page.links)))
        for item in stage.iterdir():
            item.replace(folder / item.name)
        save_locator(locator, info)
    return dict(url=url, directory=str(folder), cached=False)


def save_locator(locator, info):
    with TemporaryDirectory(dir=locator.parent, prefix=".metadata-") as tmp:
        path = Path(tmp) / locator.name
        path.write_text(json.dumps(info, ensure_ascii=False, indent=2) + "\n")
        path.replace(locator)


def contact_sheet(rows, path):
    """Keep the whole frame and watermarks. Put identifiers outside the picture."""
    from PIL import Image, ImageDraw, ImageFont

    if path.is_file() and all(Path(r["file"]).stat().st_mtime_ns <= path.stat().st_mtime_ns for r in rows):
        return str(path)
    width, height = 392, 334
    cols = min(3, len(rows))
    sheet = Image.new("RGB", (cols * width, ((len(rows) + cols - 1) // cols) * height), "#f7f4ee")
    draw = ImageDraw.Draw(sheet)
    label = ImageFont.load_default(size=16)
    small = ImageFont.load_default(size=14)
    for i, row in enumerate(rows):
        x, y = (i % cols) * width, (i // cols) * height
        with Image.open(row["file"]) as photo:
            photo.thumbnail((width - 16, 264), Image.Resampling.LANCZOS)
            sheet.paste(photo, (x + (width - photo.width) // 2, y + 8 + (264 - photo.height) // 2))
        date = row.get("date") or row.get("production_date") or "undated"
        size = row.get("rendition")
        extra = size if size and size != "full" else row.get("collection") or ""
        identifier = row["id"]
        if len(identifier) > 32 and row.get("reference"):
            identifier = row["reference"]
        if row.get("page"):
            identifier += f" p.{row['page']}"
        for dy, font, line in [(280, label, f"{identifier}   {date}   {extra}"),
                               (304, small, row["title"] or "")]:
            line = " ".join(line.split())[:96]
            if font.getlength(line) > width - 20:
                while line and font.getlength(line + "...") > width - 20:
                    line = line[:-1]
                line += "..."
            draw.text((x + 10, y + dy), line, fill="#25251e", font=font)
    path.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=path.parent) as tmp:
        image = Path(tmp) / path.name
        sheet.save(image, quality=93)
        image.replace(path)
    return str(path)
