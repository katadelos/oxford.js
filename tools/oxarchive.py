"""Private reference library beside the checkout. Fetch only explicit URLs."""
from datetime import datetime, timezone
from hashlib import blake2s
from html.parser import HTMLParser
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


def archive(url, *, offline=False, refresh=False, source=None):
    url = urldefrag(url).url
    u = urlsplit(url)
    if u.scheme not in ("http", "https") or not u.hostname or u.username is not None:
        raise ValueError("Provide a public HTTP(S) reference without credentials")
    # A short URL key distinguishes queries and repeated filenames across collections.
    key = blake2s(url.encode(), digest_size=8).hexdigest()
    stem = re.sub(r"[^\w.-]+", "-", Path(u.path).stem)[:64].strip(".") or "index"
    folder = LIBRARY / re.sub(r"[^\w.-]", "-", u.hostname).strip(".") / f"{stem}-{key}"
    locator = folder / "source.json"
    if locator.exists() and not refresh:
        info = json.loads(locator.read_text())
        if info["url"] == url and (folder / info["file"]).is_file():
            return dict(url=url, directory=str(folder), cached=True)
    if offline:
        raise ValueError(f"Reference not archived: {url}")
    if source:
        data = source.read_bytes()
        mime = mimetypes.guess_type(source.name)[0]
        final, encoding = url, None
        stamp = source.stat().st_mtime
    else:
        with urlopen(url, timeout=30) as response:
            mime = response.headers.get_content_type()
            final, encoding = response.geturl(), response.headers.get_content_charset()
            data = response.read()
        stamp = datetime.now().timestamp()
    ext = mimetypes.guess_extension(mime or "")
    if not data or not ext or not (mime.startswith(("image/", "text/")) or mime == "application/pdf"):
        raise ValueError(f"Empty or unsupported reference: {url} ({mime})")
    info = dict(url=url, resolved=final, file="original" + ext,
                retrieved=datetime.fromtimestamp(stamp, timezone.utc).isoformat())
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
        (stage / locator.name).write_text(json.dumps(info, ensure_ascii=False, indent=2) + "\n")
        (stage / locator.name).replace(locator)
    return dict(url=url, directory=str(folder), cached=False)
