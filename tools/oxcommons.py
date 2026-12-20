"""Search Wikimedia Commons photographs and scans in one MediaWiki request."""
import html
import json
import re
import time
from urllib.parse import urlencode


def _text(value):
    # Commons date templates append hidden Wikidata statements with extra years.
    visible = re.sub(r'<(div|span)\b[^>]*display:\s*none[^>]*>.*?</\1>', '', value, flags=re.I | re.S)
    visible = re.sub(r"</?(?:br|p|div|li|tr|td)\b[^>]*>", " ", visible, flags=re.I)
    return " ".join(html.unescape(re.sub(r"<[^>]+>", "", visible)).split())


def search(query, limit, get, years=None):
    """Accept a Commons search expression or pageid:NUMBER for one known file."""
    params = dict(
        action="query", format="json", formatversion=2,
        prop="imageinfo", iiprop="url|extmetadata|mime|size", iiurlwidth=960,
        iiextmetadatafilter="ImageDescription|DateTimeOriginal|Artist|Attribution|Credit|LicenseShortName|LicenseUrl",
    )
    if query.startswith("pageid:"):
        page_id = query.removeprefix("pageid:")
        if not re.fullmatch(r"[1-9][0-9]*", page_id):
            raise ValueError("Use pageid:NUMBER for one Commons file")
        params.update(pageids=page_id)
    else:
        params.update(generator="search", gsrnamespace=6, gsrsearch=f"{query} filetype:bitmap",
                      gsrlimit=min(limit, 50))
    url = "https://commons.wikimedia.org/w/api.php?" + urlencode(params)
    data = json.loads(get(url))
    if data.get("error", {}).get("code") == "cirrussearch-too-busy-error":
        time.sleep(2)
        data = json.loads(get(url))
    if "error" in data:
        raise ValueError(data["error"]["info"])

    # The generator returns pages in page ID order, with relevance in index.
    pages = data.get("query", {}).get("pages", [])
    for page in sorted(pages, key=lambda p: p.get("index", 0)):
        if not page.get("imageinfo"):
            continue
        info = page["imageinfo"][0]
        if not info["mime"].startswith("image/") or not info.get("url"):
            continue
        fields = {k: _text(v["value"]) for k, v in (info.get("extmetadata") or {}).items()}
        rights = " ".join(fields[k] for k in ("LicenseShortName", "LicenseUrl") if fields.get(k))
        assets = {"image": info["url"].partition("?utm_")[0]}
        if info.get("thumburl"):
            assets["preview"] = info["thumburl"].partition("?utm_")[0]
        yield dict(
            id=str(page["pageid"]), title=page["title"].removeprefix("File:"),
            url=info["descriptionurl"], collection="Wikimedia Commons",
            description=fields.get("ImageDescription"), date=fields.get("DateTimeOriginal"),
            creator=fields.get("Artist"), rights=rights, attribution=fields.get("Attribution"),
            credit=fields.get("Credit"), width=info.get("width"), height=info.get("height"),
            bytes=info.get("size"), assets=assets,
        )
