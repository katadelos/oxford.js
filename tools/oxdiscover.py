"""Search independent catalogues, then archive only the records and media selected by ID."""

from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
from datetime import datetime, timezone
from hashlib import blake2s
from http.client import HTTPException
from itertools import zip_longest
import json
from pathlib import Path
import re
import sqlite3
import time
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

from oxarchive import LIBRARY, archive, contact_sheet
from oxsession import CACHE, lock
import oxbodleian
import oxbooks
import oxcommons
import oxheritage
import oxnational
import oxvam
import oxwellcome


# None marks a live catalogue lead. Neither its metadata nor its images are stored.
DEFAULT_ASSET = {
    "heritage": "preview", "commons": "image", "wellcome": "image", "bodleian": "image",
    "books": "text", "national": None, "vam": None,
}
CATALOGUES = dict(commons=oxcommons, wellcome=oxwellcome, bodleian=oxbodleian, books=oxbooks,
                  national=oxnational, vam=oxvam)
HOSTS = ("wikimedia.org", "bodleian.ox.ac.uk", "archive.org", "wellcomecollection.org",
         "nationalarchives.gov.uk", "vam.ac.uk")
INDEX = CACHE / "discover.sqlite"
ERRORS = (ValueError, KeyError, IndexError, TypeError, OSError, HTTPException, RuntimeError, sqlite3.Error)


def add_parsers(commands):
    search = commands.add_parser("discover", help="search public archive catalogues for dated references")
    search.add_argument("query")
    search.add_argument("--alias", action="append", default=[], help="also search another name, repeatable")
    search.add_argument("--source", choices=list(DEFAULT_ASSET), action="append", help="restrict catalogues, repeatable")
    search.add_argument("--years", type=int, nargs=2, metavar=("FIRST", "LAST"), help="overlap catalogue dates")
    search.add_argument("--limit", type=int, default=3, help="results per catalogue (1–50)")
    pull = commands.add_parser("pull", help="save selected discover results to ../oxford-reference")
    pull.add_argument("ids", metavar="SOURCE:ID", nargs="+")
    pull.add_argument("--asset", choices=["image", "preview", "thumbnail", "text", "pdf", "record"],
                      help="default to an image, a Heritage preview or book OCR")
    pull.add_argument("--page", type=int, help="Bodleian or Internet Archive scan number, starting at 1")
    pull.add_argument("--sheet", action="store_true", help="compare the selected images on a private contact sheet")
    for p in (search, pull):
        mode = p.add_mutually_exclusive_group()
        mode.add_argument("--offline", action="store_true", help="read only previously saved results")
        mode.add_argument("--refresh", action="store_true", help="renew the selected search or download")


def check_url(url):
    u = urlsplit(url)
    if (u.scheme != "https" or u.username is not None or u.port not in (None, 443) or
            not any(u.hostname == h or (u.hostname or "").endswith("." + h) for h in HOSTS)):
        raise ValueError(f"Unexpected catalogue URL: {url}")


class CatalogueRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        check_url(newurl)
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def open_url(url, timeout):
    check_url(url)
    headers = {"User-Agent": "OxfordJS/1.0 (https://github.com/katadelos/oxford.js)"}
    if urlsplit(url).hostname == "digital.bodleian.ox.ac.uk" and "/search/" in url:
        headers["Accept"] = "application/ld+json"
    return build_opener(CatalogueRedirect).open(Request(url, headers=headers), timeout=timeout)


def get(url):
    with open_url(url, timeout=12) as response:
        data = response.read(16 * 1024 * 1024 + 1)
        if len(data) > 16 * 1024 * 1024:
            raise ValueError("Catalogue metadata exceeds 16 MiB")
        if response.headers.get_content_type() == "text/html":
            raise ValueError("Catalogue returned HTML instead of data")
        return data


def overlap(date, years):
    # Treat 'between 1890 and 1900' and '1900–1910' as intervals, not two isolated years.
    dates = [int(y) for y in re.findall(r"(?<!\d)[12]\d{3}(?!\d)", str(date))]
    dates.extend(int(y) + 9 for y in re.findall(r"\b([12]\d{2}0)s\b", str(date)))
    return bool(dates and min(dates) <= years[1] and max(dates) >= years[0])


def query_source(source, phrase, years, args):
    # The county CLI owns its private query cache and temporary image URLs.
    if source == "heritage":
        result = oxheritage.search(phrase, limit=100, years=years, offline=args.offline, refresh=args.refresh)
        return result["results"], dict(cached=result["cached"], total=result["total"], url=result["url"])
    # Reuse a full page when changing the display limit.
    count = max(20, args.limit)
    key = json.dumps([source, phrase, None if source == "commons" else years, count])
    live = DEFAULT_ASSET[source] is None
    if not live and not args.refresh and INDEX.is_file():
        with closing(sqlite3.connect(INDEX)) as db:
            row = db.execute("SELECT data, retrieved FROM searches WHERE query=?", (key,)).fetchone()
        if row:
            return json.loads(row[0]), dict(cached=True, retrieved=row[1])
    if args.offline:
        if live:
            return [], dict(skipped="Live catalogue only")
        raise ValueError("Search is not cached")
    provider = CATALOGUES[source]
    if live:
        # Both services request at most one call per second, including concurrent CLI runs.
        marker = CACHE / f"{source}.lock"
        with lock(marker):
            if marker.stat().st_size:
                time.sleep(max(0, 1 - (time.time() - marker.stat().st_mtime)))
            marker.write_text("1")
            records = list(provider.search(phrase, count, get, years))
    else:
        records = list(provider.search(phrase, count, get, years))
    stamp = datetime.now(timezone.utc).isoformat(timespec="seconds")
    for record in records:
        if not all(record.get(k) for k in ("id", "title", "url")):
            raise ValueError("Incomplete catalogue result")
    if not live:
        with closing(sqlite3.connect(INDEX)) as db, db:
            db.execute("INSERT OR REPLACE INTO searches VALUES (?,?,?)", (key, json.dumps(records), stamp))
            db.executemany("INSERT OR REPLACE INTO records VALUES (?,?)",
                           [(f"{source}:{r['id']}", json.dumps(r)) for r in records])
    return records, dict(cached=False, retrieved=stamp)


def discover(args):
    phrases = list(dict.fromkeys(" ".join(q.split()) for q in (args.query, *args.alias)))
    if not all(phrases) or not 1 <= args.limit <= 50:
        raise ValueError("Supply non-empty phrases and a limit of 1–50")
    if args.years and not 1000 <= args.years[0] <= args.years[1] <= 9999:
        raise ValueError("Expected years FIRST LAST in chronological order")
    sources = list(dict.fromkeys(args.source or DEFAULT_ASSET))
    if not args.offline:
        CACHE.mkdir(parents=True, exist_ok=True)
        with closing(sqlite3.connect(INDEX)) as db:
            db.executescript("""
                CREATE TABLE IF NOT EXISTS searches(query TEXT PRIMARY KEY, data TEXT, retrieved TEXT);
                CREATE TABLE IF NOT EXISTS records(id TEXT PRIMARY KEY, data TEXT);
            """)

    def collect(source):
        status, pages, errors = [], [], []
        for phrase in phrases:
            try:
                records, info = query_source(source, phrase, args.years, args)
                if args.years and source in ("commons", "vam"):
                    records = [r for r in records if overlap(r.get("date"), args.years)]
                status.append(dict(query=phrase, matches=len(records), **info))
                pages.append([dict(r, query=phrase) for r in records])
            except ERRORS as exc:
                errors.append(dict(source=source, query=phrase, error=str(exc)))
        # Interleave names so the first street name doesn't crowd out the neighbours.
        selected = {}
        for row in zip_longest(*pages):
            for r in row:
                if r is None:
                    continue
                key = f"{source}:{r['id']}"
                if key not in selected:
                    hit = {k: v for k, v in r.items() if v not in (None, "", {}) and k != "query"}
                    asset = "record" if source == "heritage" and not r.get("digitised") else DEFAULT_ASSET[source]
                    hit.update(id=key, matched=[], default_asset=asset)
                    selected[key] = hit
                selected[key]["matched"].append(r["query"])
        return status, list(selected.values())[:args.limit], errors

    report = dict(query=phrases, years=args.years, sources={}, results=[], errors=[])
    with ThreadPoolExecutor(max_workers=len(sources)) as pool:
        for source, (status, hits, failures) in zip(sources, pool.map(collect, sources)):
            report["sources"][source] = status
            report["results"].extend(hits)
            report["errors"].extend(failures)
    return report


def saved(folder, cached):
    info = json.loads((folder / "source.json").read_text())
    path = folder / info["file"]
    result = dict(catalogue=info["catalogue"], url=info["url"], file=str(path), bytes=path.stat().st_size,
                  retrieved=info["retrieved"], cached=cached)
    if "width" in info:
        result.update(width=info["width"], height=info["height"])
    return result


def saved_assets(keys):
    assets = {}
    for path in LIBRARY.glob("*/*/source.json"):
        info = json.loads(path.read_text())
        c = info.get("catalogue", {})
        if c.get("id") in keys and (path.parent / info["file"]).is_file():
            assets[c["id"], c["asset"], c.get("page")] = path.parent
    return assets


def pull(key, args, existing):
    source, _, native = key.partition(":")
    if source not in DEFAULT_ASSET or not native:
        raise ValueError("Choose a SOURCE:ID returned by discover")
    if not DEFAULT_ASSET[source]:
        raise ValueError("Live catalogue only. Consult the record URL from discover.")
    asset = args.asset or ("image" if args.page is not None else DEFAULT_ASSET[source])
    if args.page is not None and (source not in ("bodleian", "books") or asset != "image" or args.page < 1):
        raise ValueError("--page selects a Bodleian or Internet Archive image, starting at 1")
    if source == "books" and asset == "image" and not args.page:
        raise ValueError("Choose a scan with --page NUMBER")
    if source == "heritage":
        if asset not in ("record", "preview", "thumbnail"):
            raise ValueError("Choose record, preview or thumbnail for Heritage Search")
        record = oxheritage.record(native, preview=asset == "preview", thumbnail=asset == "thumbnail",
                                   offline=args.offline, refresh=args.refresh)
        item = saved(Path(record["directory"]), record["cached"])
        if "warning" in record:
            item["warning"] = record["warning"]
        return item
    page = args.page or (1 if source == "bodleian" and asset == "image" else None)
    # A saved reference is reusable even after the search index has been cleared.
    if (key, asset, page) in existing:
        return saved(existing[key, asset, page], True)
    if args.offline:
        raise ValueError(f"No saved {asset} for {key}")
    row = None
    if INDEX.exists():
        with closing(sqlite3.connect(INDEX)) as db:
            row = db.execute("SELECT data FROM records WHERE id=?", (key,)).fetchone()
    if row:
        record = json.loads(row[0])
    elif source == "books" and re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_.-]*", native):
        record = {"id": native}
    elif source == "commons" and native.isdecimal():
        record = next(oxcommons.search("pageid:" + native, 1, get), None)
        if not record:
            raise ValueError(f"No image for {key}")
    else:
        raise ValueError(f"Run discover first to select {key}")
    if source == "books":
        record = oxbooks.resolve(record, get, page)
    elif page:
        record = oxbodleian.scan(record, page, get)
    assets = {"record": record["url"], **record.get("assets", {})}
    if asset not in assets:
        raise ValueError(f"No {asset} for {key}. Available: {', '.join(assets)}")
    citation = {k: v for k, v in record.items() if v and k not in ("assets", "width", "height", "bytes")}
    citation.update(id=key, asset=asset)
    output = archive(assets[asset], expected=asset, citation=citation, refresh=args.refresh, opener=open_url)
    return saved(Path(output["directory"]), output["cached"])


def run(args):
    if args.command == "discover":
        return discover(args)
    results, errors = [], []
    keys = dict.fromkeys(args.ids)
    existing = {} if args.refresh else saved_assets(keys)
    for key in keys:
        try:
            results.append(pull(key, args, existing))
        except ERRORS as exc:
            errors.append(dict(id=key, error=str(exc)))
    if errors and not results:
        raise ValueError(f"Pull failed for {len(errors)} item(s). {errors[0]['id']}: {errors[0]['error']}")
    report = dict(results=results, errors=errors)
    if args.sheet:
        rows = [dict(item["catalogue"], file=item["file"]) for item in results if "width" in item]
        if rows:
            paths = "|".join(r["file"] for r in rows)
            name = blake2s(paths.encode(), digest_size=8).hexdigest() + ".jpg"
            report["sheet"] = contact_sheet(rows, LIBRARY / "sheets" / name)
        elif not errors:
            errors.append(dict(error="No images in this selection"))
    return report
