"""Search local Oxford source notes and historical documents, retaining their locators."""

import html
import json
import os
import re
import shutil
import sqlite3
import subprocess
import tempfile
import zipfile
from contextlib import closing
from pathlib import Path

from oxarchive import LIBRARY
from paths import ROOT

INDEX = ROOT / ".cache" / "evidence.sqlite"
TEXT = {".js", ".md", ".txt", ".csv", ".tsv", ".htm", ".html", ".json", ".xml"}
IMAGES = {".jpg", ".jpeg", ".png", ".tif", ".tiff", ".webp"}
SKIP = {"node_modules", "dist", "__pycache__"}


def _files(roots, ocr, sources):
    suffixes = TEXT | {".zip", ".pdf"} | (IMAGES if ocr else set())
    if isinstance(roots, (str, Path)):
        roots = [roots]
    if LIBRARY.is_dir():
        for locator in LIBRARY.glob("*/*/source.json"):
            folder = locator.parent
            info = json.loads(locator.read_text())
            key = info.get("catalogue", {}).get("id", "")
            if sources and key not in sources and key.partition(":")[0] not in sources:
                continue
            if info.get("catalogue"):
                yield locator
            source = folder / info["file"]
            if source.suffix == ".html":
                source = folder / "text.txt"
            if source.is_file() and source.suffix in suffixes:
                yield source
    if sources:
        return
    for root in [ROOT / "src", ROOT / "research_material", *roots]:
        root = Path(root).expanduser().resolve(strict=True)
        if root.is_file():
            if root.suffix.lower() not in suffixes:
                raise ValueError(f"Unsupported evidence file {root}. Enable OCR for images.")
            yield root
            continue
        for folder, folders, names in os.walk(root):
            directory = Path(folder)
            folders[:] = [
                name
                for name in folders
                if not name.startswith(".") and name not in SKIP and directory / name != ROOT / "src/data"
            ]
            for name in names:
                path = directory / name
                if not name.startswith(".") and path.suffix.lower() in suffixes and not path.is_symlink():
                    yield path


def _run(args, data=None):
    proc = subprocess.run(args, input=data, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if proc.returncode:
        raise ValueError(proc.stderr.decode(errors="replace").strip()[:240] or f"{args[0]} failed")
    return proc.stdout


def _scan(image):
    return _run(["tesseract", "stdin", "stdout"], image).decode(errors="replace")


def _pages(path, ocr):
    """One row per PDF page or line-addressable block of a source file."""
    kind = path.suffix.lower()
    if path.name == "source.json" and path.is_relative_to(LIBRARY):
        # Keep the catalogue caption distinct from lettering read in the image.
        record = json.loads(path.read_text()).get("catalogue", {})
        fields = ("id", "reference", "title", "date", "creator", "people", "collection", "label",
                  "description", "credit", "attribution")
        if record:
            parts = [str(record[k]) for k in fields if record.get(k)]
            parts.extend(str(v) for v in record.get("fields", {}).values() if v)
            yield None, None, "catalogue", " | ".join(dict.fromkeys(parts))
    elif kind == ".pdf":
        text = _run(["pdftotext", "-layout", path, "-"]).decode(errors="replace")
        for page, body in enumerate(text.removesuffix("\f").split("\f"), 1):
            source = "pdf"
            if ocr and len(re.findall(r"\w+", body)) < 12:
                image = _run(["pdftoppm", "-f", str(page), "-singlefile", "-scale-to", "2400", "-png", path])
                body, source = body + "\n" + _scan(image), "ocr"
            yield page, None, source, body
    elif kind in IMAGES and ocr:
        yield None, None, "ocr", _scan(path.read_bytes())
    elif kind in TEXT:
        text = path.read_text(encoding="utf-8-sig", errors="replace")
        if kind in (".htm", ".html", ".xml"):
            text = html.unescape(re.sub(r"<[^>]+>", " ", text))
        lines = text.splitlines()
        # Keep source comments together, so the address and the reference
        # following it share a locator even across a code-block boundary.
        i = 0
        while i < len(lines):
            j = i + 1
            if kind == ".js":
                comment = lines[i].lstrip().startswith("//")
                while (
                    j < len(lines)
                    and j - i < (60 if comment else 16)
                    and lines[j].lstrip().startswith("//") == comment
                ):
                    j += 1
                source = "note" if comment else "code"
            else:
                j, source = min(len(lines), i + 16), "text"
            yield None, f"{i+1}-{j}", source, "\n".join(lines[i:j])
            i = j


def _documents(path, ocr):
    if path.suffix.lower() != ".zip":
        for row in _pages(path, ocr):
            yield None, *row
        return
    # Use anonymous local names. Archive paths remain citation metadata only.
    with zipfile.ZipFile(path) as archive, tempfile.TemporaryDirectory() as tmp:
        for item in archive.infolist():
            suffix = Path(item.filename).suffix.lower()
            if suffix not in TEXT and suffix != ".pdf" and not (ocr and suffix in IMAGES):
                continue
            if item.is_dir() or item.filename.startswith("__MACOSX/"):
                continue
            target = Path(tmp) / ("source" + suffix)
            with archive.open(item) as src, target.open("wb") as out:
                shutil.copyfileobj(src, out)
            for row in _pages(target, ocr):
                yield item.filename, *row


def _index(db, files, ocr, refresh):
    db.executescript(
        """
        CREATE TABLE IF NOT EXISTS files(path TEXT PRIMARY KEY, mtime INTEGER, size INTEGER, ocr INTEGER);
        CREATE VIRTUAL TABLE IF NOT EXISTS passages USING fts5(
            path UNINDEXED, member UNINDEXED, page UNINDEXED, lines UNINDEXED,
            source UNINDEXED, title, body, tokenize='unicode61 remove_diacritics 2');
        CREATE TEMP TABLE active(path TEXT PRIMARY KEY);
    """
    )
    errors = []
    stamps = {p: (t, s, flag) for p, t, s, flag in db.execute("SELECT * FROM files")}
    for path in files:
        name = str(path)
        stat = path.stat()
        flag = int(ocr and path.suffix.lower() in ({".pdf", ".zip"} | IMAGES))
        stamp = stat.st_mtime_ns, stat.st_size, flag
        if refresh or stamps.get(name) != stamp:
            try:
                # Extract outside the writer transaction. Other agents can
                # still read the index during a long OCR pass.
                rows = [
                    (
                        name,
                        member,
                        page,
                        lines,
                        source,
                        (
                            Path(member or name).stem
                            if page in (None, 1) and (not lines or lines.startswith("1-"))
                            else ""
                        ),
                        re.sub(r"\s+", " ", body).strip(),
                    )
                    for member, page, lines, source, body in _documents(path, ocr)
                ]
            except (OSError, ValueError, RuntimeError, zipfile.BadZipFile) as error:
                errors.append({"path": name, "error": str(error)})
                continue
            with db:
                new = db.execute("INSERT OR IGNORE INTO files VALUES (?,?,?,?)", (name, *stamp))
                if not new.rowcount:
                    db.execute("DELETE FROM passages WHERE path=?", (name,))
                    db.execute("UPDATE files SET mtime=?,size=?,ocr=? WHERE path=?", (*stamp, name))
                db.executemany("INSERT INTO passages VALUES (?,?,?,?,?,?,?)", rows)
        db.execute("INSERT INTO active VALUES (?)", (name,))
    return errors


def evidence(query, *, roots=(), sources=(), aliases=(), limit=10, years=None, ocr=False, refresh=False):
    """Return matching passages in the current scope, using one-based PDF page numbers."""
    if isinstance(aliases, str):
        aliases = [aliases]
    phrases = list(dict.fromkeys(s.strip() for s in (query, *aliases) if re.search(r"\w", s)))
    if not phrases or limit < 1:
        raise ValueError("Supply a search phrase and a positive limit")
    # Treat archive IDs and street names literally, including FTS operators.
    match = " OR ".join('"' + p.replace('"', '""') + '"' for p in phrases)
    files = sorted(set(_files(roots, ocr, sources)))
    INDEX.parent.mkdir(parents=True, exist_ok=True)
    with closing(sqlite3.connect(INDEX, timeout=30)) as db:
        errors = _index(db, files, ocr, refresh)
        db.row_factory = sqlite3.Row
        hits = db.execute(
            """
            SELECT path, member, page, lines, source,
                   snippet(passages,6,'','',' … ',48) AS excerpt
              FROM passages WHERE passages MATCH ? AND path IN active
              ORDER BY bm25(passages,0,0,0,0,0,0.1,1) *
                       CASE source WHEN 'code' THEN .45 WHEN 'pdf' THEN 1.6 ELSE 1 END,
                       path, page LIMIT ?
        """,
            (match, -1 if years else limit),
        )
        results = []
        for row in hits:
            hit = {k: v for k, v in dict(row).items() if v is not None}
            hit["excerpt"] = hit["excerpt"][:540]
            if years and not any(
                years[0] <= int(y) <= years[1] for y in re.findall(r"\b[12]\d{3}\b", hit["excerpt"])
            ):
                continue
            path = Path(hit["path"])
            if path.is_relative_to(LIBRARY) and (path.parent / "source.json").exists():
                info = json.loads((path.parent / "source.json").read_text())
                hit["url"] = info["url"]
                if "catalogue" in info:
                    hit["catalogue"] = info["catalogue"]
                    hit["original"] = str(path.parent / info["file"])
            results.append(hit)
            if len(results) == limit:
                break
    return {"query": phrases, "files": len(files) - len(errors), "results": results, "errors": errors}
