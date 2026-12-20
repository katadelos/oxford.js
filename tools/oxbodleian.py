"""Digital Bodleian search with selection by IIIF canvas, in scan order."""

import html
import json
import re
from urllib.parse import urlencode


def plain(text):
    return " ".join(html.unescape(re.sub(r"<[^>]+>", " ", text)).split())


def search(query, limit, get, years=None):
    params = {"q": query, "rows": 20 if limit <= 20 else 40 if limit <= 40 else 100}
    if years:
        params["fq"] = f"date:[{years[0]} TO {years[1]}]"
    page = json.loads(get("https://digital.bodleian.ox.ac.uk/search/?" + urlencode(params)))
    if page["totalItems"] == 0:
        return
    for item in page["member"][:limit]:
        fields = {k: plain(" | ".join(v)) for k, v in item["displayFields"].items() if isinstance(v, list)}
        assets = {}
        if item.get("thumbnail"):
            assets["preview"] = item["thumbnail"][0]["id"]
        yield dict(
            id=item["id"].rstrip("/").split("/")[-1], title=fields.get("title") or item["shelfmark"],
            url=item["id"], reference=item["shelfmark"], date=fields.get("dateStatement"),
            description=fields.get("snippet"), people=fields.get("people"), pages=item.get("surfaceCount"),
            manifest=item.get("manifest", {}).get("id"), assets=assets,
        )


def scan(record, page, get):
    if not record.get("manifest"):
        raise ValueError("No IIIF manifest for this object")
    manifest = json.loads(get(record["manifest"]))
    canvases = manifest["sequences"][0]["canvases"]
    if not 1 <= page <= len(canvases):
        raise ValueError(f"Choose a scan between 1 and {len(canvases)}")
    canvas = canvases[page - 1]
    resource = canvas["images"][0]["resource"]
    service = resource["service"]["@id"]
    # Use the full frame within the service's 4000-pixel limit on both axes.
    size = min(4000, max(resource["width"], resource["height"]))
    return dict(record, page=page, label=canvas.get("label"), canvas=canvas["@id"],
                rights=plain(manifest.get("attribution", "")),
                assets={"image": f"{service}/full/!{size},{size}/0/default.jpg"})
