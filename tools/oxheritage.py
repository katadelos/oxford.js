"""Public Oxfordshire Heritage Search, with private local copies for research."""
from concurrent.futures import ThreadPoolExecutor
from hashlib import blake2s
from http.client import HTTPException
import json
from pathlib import Path
import re
from tempfile import TemporaryDirectory
from urllib.error import HTTPError
from urllib.parse import parse_qs, quote, unquote, urlencode, urlsplit
from urllib.request import Request, urlopen

from oxarchive import LIBRARY, archive, contact_sheet, save_locator

SITE = "https://heritagesearch.oxfordshire.gov.uk"
API = SITE + "/api/catalogues/oxfordshire/"
CACHE = LIBRARY / "heritage"
# Search tab, public record path. The archive API calls records "descriptions".
TABS = dict(images="images", records="records", books="books", objects="objects",
            gisitems="gisItems", snippets="indexes", avrecords="avRecords")
MODES = ("all", "any", "phrase")
COLLECTION = "extended-collection_s"


def add_parsers(commands):
    p = commands.add_parser("heritage", help="search Oxfordshire Heritage Search and retrieve Picture Oxon previews",
                            description="Supply search words, a Heritage Search URL or one or more POX numbers / record URLs.")
    p.add_argument("terms", nargs="*", metavar="QUERY|POX|URL")
    p.add_argument("--kind", choices=TABS, help="catalogue tab, defaults to images")
    p.add_argument("--collection", help="exact catalogue label, e.g. Taunt or Minn")
    p.add_argument("--collections", action="store_true", help="show collection counts only, optionally for a query")
    p.add_argument("--years", type=int, nargs=2, metavar=("FIRST", "LAST"), help="catalogue date overlap, excludes undated records")
    p.add_argument("--digitised", action="store_true", help="require a digital asset")
    p.add_argument("--match", choices=MODES, help="match words or phrase, defaults to all words")
    p.add_argument("--offset", type=int, help="start at this zero-based result")
    p.add_argument("--limit", type=int, help="1–100 records, default 20 or linked page size")
    p.add_argument("--details", action="store_true", help="retrieve full catalogue fields and archive each returned record")
    image = p.add_mutually_exclusive_group()
    image.add_argument("--preview", action="store_true", help="save the larger public viewer image where offered")
    image.add_argument("--thumbnail", action="store_true", help="save the small public thumbnail")
    p.add_argument("--sheet", action="store_true", help="private contact sheet using best available previews or --thumbnail")
    access = p.add_mutually_exclusive_group()
    access.add_argument("--offline", action="store_true", help="read only previously retrieved pages and records")
    access.add_argument("--refresh", action="store_true", help="refetch selected pages and records")


RENDITIONS = ("thumbnail", "card", "poster", "full")


class UnavailableRendition(ValueError):
    pass


def _get(url, *, key=None, rendition=None):
    expected = "image/jpeg" if rendition else "application/json"
    request = Request(url, headers={"Accept": expected})
    if key:
        request.add_unredirected_header("X-Epexio-DelegateKey", key)
    try:
        with urlopen(request, timeout=25) as r:
            mime = r.headers.get_content_type()
            # Some public Epexio JPEG renditions use the generic binary MIME type.
            if r.status != 200 or (mime != expected and not (rendition and mime == "application/octet-stream")):
                raise ValueError(f"Heritage Search returned HTTP {r.status} {mime}, expected {expected}")
            data = r.read(16 * 1024 * 1024 + 1)
            if rendition and not data.startswith(b"\xff\xd8\xff"):
                raise UnavailableRendition(f"{rendition} has no JPEG header")
    except HTTPError as e:
        if rendition and e.code in (404, 500):
            raise UnavailableRendition(f"{rendition} HTTP {e.code}") from None
        raise ValueError(f"Heritage Search HTTP {e.code} for {urlsplit(url).path}") from None
    except HTTPException as e:
        raise ValueError(f"Incomplete response from Heritage Search ({type(e).__name__})") from None
    if len(data) > 16 * 1024 * 1024:
        raise ValueError("Heritage Search response exceeded 16 MiB")
    return data if rendition else json.loads(data)


def _search_url(url):
    parts = urlsplit(url)
    if parts.netloc != urlsplit(SITE).netloc or parts.query:
        raise ValueError("Expected a public Heritage Search results URL without extra parameters")
    path = parts.path.strip("/").split("/")
    if len(path) != 6 or path[0] != "search" or path[4] != "score_desc":
        raise ValueError("Use a Heritage Search results URL ordered by relevance")
    mode, _, kind = unquote(path[1]).partition(":")
    cursor = re.fullmatch(r"(\d+)_(\d+)(?:_list|_grid)?", path[2])
    if mode not in MODES or kind not in TABS or not cursor:
        raise ValueError("Unsupported Heritage Search tab, mode or page")
    options = dict(match=mode, kind=kind, offset=int(cursor[1]), limit=int(cursor[2]))
    for item in path[3].split("*") if path[3] != "all" else []:
        field, _, value = unquote(item).partition(":")
        if field == COLLECTION and "collection" not in options:
            options["collection"] = value
        elif field == "dateRange" and re.fullmatch(r"\d{4}-\d{4}", value):
            options["years"] = list(map(int, value.split("-")))
        elif field == "digitised" and value == "true":
            options["digitised"] = True
        else:
            raise ValueError(f"Unsupported Heritage Search filter {field}")
    return unquote(path[5]), options


def _summary(doc, kind, collection):
    ref = doc.get("publicRefNo") or doc.get("refNo")
    identifier = ref if kind == "images" and ref else doc["id"]
    path = f"{TABS[kind]}/{quote(identifier, safe='')}"
    if kind == "snippets":
        path = f"indexes/{doc['indexId']}?snippet={identifier}"
    rec = doc.get("record", {})
    return dict(id=identifier, reference=ref or None, url=f"{SITE}/{path}",
                title=doc.get("recordTitle") or doc.get("title") or "",
                collection=collection or doc.get("collectionTitle") or None,
                date=doc.get("date") or rec.get("snippet-year_raw") or None,
                digitised=bool(rec.get("digitised") or doc.get("dig")))


def _cache_path(section, label, suffix):
    key = blake2s(label.encode(), digest_size=8).hexdigest()
    return CACHE / section / (key + suffix)


def search(query, *, collection=None, limit=20, offset=0, years=None, offline=False, refresh=False,
           kind="images", match="all", digitised=False):
    """One page of compact results. No record requests or image downloads."""
    query = query.strip()
    if not query or kind not in TABS or match not in MODES:
        raise ValueError("Supply a query, valid catalogue and match mode")
    if offset < 0 or not 1 <= limit <= 100:
        raise ValueError("Choose a non-negative offset and a limit between 1 and 100")
    if offline and refresh:
        raise ValueError("Choose either offline or refresh")
    filters = []
    if collection:
        if kind != "images" or re.search(r'["*\\\r\n]', collection):
            raise ValueError("Use a single exact Picture Oxon collection name")
        filters.append((COLLECTION, collection, f'"{collection}"'))
    if years:
        first, last = map(int, years)
        if not 1000 <= first <= last <= 9999:
            raise ValueError("Supply two four-digit years in ascending order")
        filters.append(("dateRange", f"{first}-{last}", f"[{first} TO {last}]"))
    if digitised:
        filters.append(("digitised", "true", '"true"'))
    # Reuse a full catalogue page for smaller requests within it. For a range
    # crossing a page boundary ask the server for one page at that exact offset.
    skip = offset % 100
    if skip + limit > 100:
        skip = 0
    start = offset - skip
    params = [("q", query), ("limit", 100), ("sort", "score desc")]
    if start:
        params.append(("offset", start))
    for field, _, value in filters:
        name = "dateRange_dd" if field == "dateRange" else field
        params.append(("f", f"{name}:{value}"))
    url = f"{API}search/public/{kind},allFacets%5B{kind}%5D,typecounts/default/{match}?" + urlencode(params)
    path = _cache_path("queries", url, ".json")
    cached = path.is_file() and not refresh
    if cached:
        page = json.loads(path.read_text())
    elif offline:
        raise ValueError(f"No saved Heritage Search page for {query!r} at offset {offset}")
    else:
        data = _get(url)
        group = data.get(kind)
        if not group or not isinstance(group.get("docs"), list):
            raise ValueError("Heritage Search did not return the requested results page")
        fields = group.get("facet_counts", {}).get("fields", {})
        values = fields.get(COLLECTION, [])
        counts = {label: n for label, n in zip(values[::2], values[1::2]) if label}
        links = "*".join(quote(f"{k}:{v}", safe="") for k, v, _ in filters) or "all"
        page = dict(query=query, kind=kind, offset=start, total=group["numFound"],
                    url=f"{SITE}/search/{match}:{kind}/{start}_100/{links}/score_desc/{quote(query, safe='')}",
                    collections=counts, counts=data.get("typecounts", {}),
                    results=[_summary(row, kind, collection) for row in group["docs"]])
        # Only the normalised citation travels to disk. Delivery links expire.
        path.parent.mkdir(parents=True, exist_ok=True)
        save_locator(path, page)
    page.update(cached=cached, offset=offset)
    if skip:
        page["url"] = page["url"].replace(f"/{start}_100/", f"/{offset}_100/", 1)
    page["results"] = page["results"][skip:skip + limit]
    next_offset = offset + len(page["results"])
    page["next_offset"] = next_offset if page["results"] and next_offset < page["total"] else None
    return page


def _locator(identifier):
    """Validate links before constructing API requests. Only use the county's public endpoints."""
    if re.fullmatch(r"POX\d+", identifier, re.I):
        identifier = SITE + "/images/" + identifier.upper()
    parts = urlsplit(identifier)
    if parts.netloc != urlsplit(SITE).netloc or parts.scheme != "https":
        raise ValueError("Supply a POX number or an Oxfordshire Heritage Search record URL")
    kind, _, key = parts.path.strip("/").partition("/")
    if kind not in TABS.values() or not re.fullmatch(r"[\w.-]+", key) or key in (".", ".."):
        raise ValueError("Unsupported Heritage Search record URL")
    url = f"{SITE}/{kind}/{key}"
    if kind == "indexes":
        entry = parse_qs(parts.query).get("snippet", [""])[0]
        if not re.fullmatch(r"[\w-]+", entry):
            raise ValueError("Supply a link to an individual index entry")
        return url + "?snippet=" + entry, entry, f"public/indexes/{key}/entries/{entry}"
    if kind == "records":
        uri = f"http://data.epexio.com/oxfordshire/descriptions/{key}"
        return url, key, "public/descriptions?" + urlencode(dict(uri=uri))
    param = "refNo" if kind == "images" else "id"
    return url, key, f"public/{kind}?{param}={key}"


def _citation(data, url, key):
    if "snippets" in data:
        entries = data["snippets"]
        if not entries or entries[0]["id"] != key:
            raise ValueError("Missing index entry")
        values = entries[0]["values"]
        fields = {h["displayName"]: v for h, v in zip(data["headings"], values) if v}
        return dict(id="heritage:" + key, url=url, title=values[0], date=fields.get("Year"),
                    reference=fields.get("Source"), fields=fields, digitised=False)
    if not data.get("item") or data.get("public") is False:
        raise ValueError(f"Missing public record for {key}")
    fields = {}
    for field in data.get("fields", []):
        label = field.get("displayName") or field["fieldUri"].split("/")[-1]
        for val in field["values"]:
            text = val.get("text") if isinstance(val, dict) else val
            if text:
                fields.setdefault(label, []).append(str(text))
    fields = {k: " | ".join(v) for k, v in fields.items()}
    item = data["item"]
    return dict(id="heritage:" + key, title=data.get("title") or item.get("recordTitle"),
                reference=data.get("refNo") or item.get("publicRefNo") or None, url=url,
                collection=fields.get("Collection") or item.get("collectionTitle") or None,
                date=data.get("date") or item.get("date") or None,
                production_date=fields.get("Production date"), creator=fields.get("Creator"),
                digitised=bool(data.get("digitisation")), fields=fields)


def _preview(digitisation, rendition, saved, refresh):
    # Use only named JPEG renditions in the public manifest. The responsive
    # image list repeats the thumbnail and full links. Never store temporary URLs.
    if not digitisation or not digitisation.get("delegateKey"):
        return None, None, "No public viewer image"
    identifier = digitisation["uri"].rsplit("/", 1)[-1]
    manifest = _get(API + "delegated/digital/delivery/manifests/" + quote(identifier, safe=""),
                    key=digitisation["delegateKey"])
    if manifest.get("access") != "urn:x-epexio:accessLevel/public":
        return None, None, "No public viewer image"
    failures = []
    sizes = RENDITIONS[:RENDITIONS.index(rendition) + 1]
    for size in reversed(sizes):
        if size == saved and not refresh:
            break
        for obj in manifest.get("objects", {}).values():
            link = obj.get(size)
            if not link:
                continue
            target = urlsplit(link)
            if (target.scheme == "https" and target.netloc == "digital.epexio.com"
                    and target.path.startswith("/digital/oxfordshire/") and target.path.endswith(".jpg")):
                try:
                    return _get(link, rendition=size), size, ", ".join(failures)
                except UnavailableRendition as exc:
                    failures.append(str(exc))
        if size == saved:
            break
    return None, None, ", ".join(failures) or "Requested size unavailable"


def _saved(folder, info, key, cached):
    item = dict(info["catalogue"], id=key, directory=str(folder), file=str(folder / info["file"]),
                retrieved=info["retrieved"], cached=cached)
    if item["asset"] == "preview":
        item.update(width=info["width"], height=info["height"])
        item.setdefault("rendition", "full")
    return item


def record(identifier, *, preview=False, thumbnail=False, offline=False, refresh=False):
    """Retrieve a citation or upgrade it to a private watermarked preview."""
    url, key, route = _locator(identifier)
    rendition = "full" if preview else "thumbnail" if thumbnail else None
    if rendition and not url.startswith(SITE + "/images/"):
        raise ValueError("Previews are available for Picture Oxon images only")
    try:
        existing = archive(url, offline=True)
    except ValueError:
        existing = None
    size = None
    if existing:
        folder = Path(existing["directory"])
        info = json.loads((folder / "source.json").read_text())
        citation = info.get("catalogue", {})
        if citation.get("id") == "heritage:" + key:
            # Refreshing metadata or making another sheet must not downgrade a saved image.
            size = citation.get("rendition", "full") if citation["asset"] == "preview" else None
            available = (not rendition or not citation["digitised"] or
                         (size and (offline or RENDITIONS.index(size) >= RENDITIONS.index(rendition))))
            if not refresh and available:
                item = _saved(folder, info, key, True)
                if offline and rendition == "full" and size and size != "full":
                    item["warning"] = f"Offline. Using saved {size} ({item['width']}×{item['height']})."
                return item
            if size and rendition != "full":
                rendition = size
    if offline:
        raise ValueError(f"No saved Heritage Search {'preview' if rendition else 'record'} for {key}")
    data = _get(API + route)
    citation = _citation(data, url, key)
    image, actual, reason = None, None, ""
    if rendition and citation["digitised"]:
        image, actual, reason = _preview(data.get("digitisation"), rendition, size, refresh)
    if size and not image:
        item = _saved(folder, info, key, True)
        item["warning"] = f"{reason or 'No public image'}. Kept saved {size} ({item['width']}×{item['height']})."
        return item
    citation["asset"] = "preview" if image else "text"
    if image:
        citation["rendition"] = actual
    # The permanent record URL is the archive and dossier key, even for images.
    with TemporaryDirectory() as tmp:
        source = Path(tmp) / ("record.jpg" if image else "record.txt")
        if image:
            source.write_bytes(image)
        else:
            source.write_text("\n".join(f"{k}: {v}" for k, v in citation["fields"].items()) + "\n")
        saved = archive(url, source=source, expected=citation["asset"], citation=citation, refresh=True)
        folder = Path(saved["directory"])
    info = json.loads((folder / "source.json").read_text())
    item = _saved(folder, info, key, False)
    if rendition and citation["digitised"] and actual != rendition:
        detail = f"Saved {actual} ({item['width']}×{item['height']})." if image else "Saved catalogue only."
        item["warning"] = f"{reason or 'Requested size unavailable'}. {detail}"
    return item


def run(args):
    opts = {name: getattr(args, name) for name in ("collection", "years", "kind", "offset", "limit", "match")
            if getattr(args, name) is not None}
    if args.digitised:
        opts["digitised"] = True
    preview = args.preview or args.thumbnail or args.sheet
    if args.collections and (args.details or preview or args.collection):
        raise ValueError("List collections separately from selecting one or retrieving records")
    access = dict(offline=args.offline, refresh=args.refresh)
    terms = args.terms
    if not terms and not (args.collections or args.collection):
        raise ValueError("Supply search words, a catalogue URL or a POX number")
    direct = terms and (re.fullmatch(r"POX\d+", terms[0], re.I) or
                        ("://" in terms[0] and not urlsplit(terms[0]).path.startswith("/search/")))
    if direct:
        if opts or args.collections:
            raise ValueError("Search filters apply to searches only")
        identifiers = list(dict.fromkeys(_locator(term)[0] for term in terms))
        result = dict(total=len(identifiers))
    else:
        query = " ".join(terms) or "*"
        if "://" in query:
            if len(terms) != 1:
                raise ValueError("Supply one search URL")
            query, linked = _search_url(query)
            opts = {**linked, **opts}
        kind = opts.get("kind", "images")
        if (preview or args.collections) and kind != "images":
            raise ValueError("Use --details for other tabs. Previews and collection counts require images.")
        result = search(query, **opts, **access)
        if args.collections:
            return {k: v for k, v in result.items() if k not in ("results", "next_offset")}
        if not (args.details or preview):
            return result
        identifiers = [r["url"] for r in result["results"]]
    if preview and any(not url.startswith(SITE + "/images/") for url in identifiers):
        raise ValueError("Previews are available for Picture Oxon images only")
    results, errors = [], []
    # Preserve catalogue order and keep the load on the history centre bounded.
    # Several independent records may each need a citation, manifest and image.
    larger = args.preview or (args.sheet and not args.thumbnail)
    with ThreadPoolExecutor(max_workers=3) as pool:
        jobs = {url: pool.submit(record, url, preview=larger, thumbnail=args.thumbnail, **access)
                for url in dict.fromkeys(identifiers)}
    for url, job in jobs.items():
        try:
            item = job.result()
        except (ValueError, OSError) as exc:
            if len(identifiers) == 1:
                raise
            errors.append(dict(url=url, error=str(exc)))
            continue
        if not direct and not args.details:
            item.pop("fields", None)
        results.append(item)
    if errors and not results:
        raise ValueError(f"All {len(errors)} records failed. {errors[0]['error']}")
    previews = [item for item in results if item["asset"] == "preview"]
    if args.sheet and previews:
        path = _cache_path("sheets", "|".join(r["id"] for r in previews), ".jpg")
        result["sheet"] = contact_sheet(previews, path)
    if preview:
        result["without_preview"] = [item["id"] for item in results if item["asset"] != "preview"]
    return dict(result, results=results, errors=errors)
