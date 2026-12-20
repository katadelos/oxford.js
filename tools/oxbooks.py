"""Search Internet Archive books and resolve public scans on selection."""

import html
import json
import re
from urllib.parse import quote, urlencode

BASE = "https://archive.org"
FIELDS = (
    "identifier", "title", "creator", "year", "description", "contributor",
    "rights", "licenseurl", "possible-copyright-status", "access-restricted-item",
)


def _text(value):
    if isinstance(value, list):
        return "; ".join(map(_text, value))
    return " ".join(html.unescape(re.sub(r"<[^>]+>", " ", str(value or ""))).split())


def _restricted(item):
    return str(item.get("access-restricted-item", "")).lower() in ("true", "1")


def _record(item):
    key = item["identifier"]
    rights = _text(item.get("rights") or item.get("licenseurl"))
    if not rights and item.get("possible-copyright-status"):
        rights = "Possible copyright status: " + _text(item["possible-copyright-status"])
    return dict(
        id=key, url=f"{BASE}/details/{quote(key, safe='')}", title=_text(item.get("title")) or key,
        description=_text(item.get("description"))[:500], date=_text(item.get("year") or item.get("date")),
        creator=_text(item.get("creator")), collection=_text(item.get("contributor")), rights=rights,
    )


def search(query, limit, get, years=None):
    # Descriptions often name Oxford as the library that supplied an unrelated scan.
    words = re.findall(r"\w+(?:'\w+)*", query.lower().replace("’", "'"))
    if not words:
        return []
    # Keep place names together. "New Botley" otherwise matches new products
    # sold by Schmidt & Botley. Allow "Oxford guide" to find "Guide to Oxford".
    phrase = " ".join(words)
    terms = f'"{phrase}"'
    if "oxford" in words or "oxfordshire" in words:
        terms = " AND ".join(f'"{word}"' for word in words)
    fields = " OR ".join(f"{name}:({terms})" for name in ("title", "subject", "creator"))
    q = f"mediatype:texts AND NOT access-restricted-item:true AND ({fields})"
    if years:
        q += f" AND year:[{years[0]} TO {years[1]}]"
    params = urlencode({"q": q, "fl[]": FIELDS, "rows": max(20, limit), "output": "json"}, doseq=True)
    data = json.loads(get(f"{BASE}/advancedsearch.php?{params}"))
    if "response" not in data:
        raise ValueError(data.get("error", "Invalid Internet Archive search response"))
    records = [_record(item) for item in data["response"]["docs"] if not _restricted(item)]
    # Keep exact title phrases ahead of scattered matches in long subtitles.
    records.sort(key=lambda row: phrase not in row["title"].lower().replace("’", "'"))
    return records[:limit]


def resolve(record, get, page=None):
    """Use the actual file list. OCR filenames and PDF variants vary by edition."""
    key = quote(record["id"], safe="")
    data = json.loads(get(f"{BASE}/metadata/{key}"))
    if data.get("is_dark") or _restricted(data.get("metadata", {})):
        raise ValueError(f"Restricted Internet Archive item: {key}")
    if data.get("metadata", {}).get("identifier") != record["id"]:
        raise ValueError(f"No Internet Archive metadata for {key}")
    if page:
        # The public page service uses a zero-based reader index, not the printed number.
        image = f"{BASE}/download/{key}/page/n{page - 1}.jpg?scale=1"
        return dict(_record(data["metadata"]), page=page, assets={"image": image})
    assets = {}
    formats = {"DjVuTXT": "text", "Text PDF": "pdf", "PDF": "pdf", "Item Tile": "preview"}
    for file in data.get("files", []):
        purpose = formats.get(file.get("format"))
        name = file["name"]
        if not purpose or file.get("private") or "/" in name or name in ("", ".", ".."):
            continue
        url = f"{BASE}/download/{key}/{quote(name)}"
        if purpose not in assets or name in (f"{key}.pdf", f"{key}_djvu.txt"):
            assets[purpose] = url
    return {**_record(data["metadata"]), **record, "assets": assets}
