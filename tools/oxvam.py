"""V&A illustrated collection records with links for private study."""

import html
import json
import re
from urllib.parse import urlencode


def _text(value):
    return " ".join(html.unescape(re.sub(r"<[^>]+>", "", value or "")).split())


def search(query, limit, get, years=None):
    # The full profile includes a brief description even for untitled drawings.
    words = set(re.findall(r"\w+", query.casefold()))
    params = dict(q=query, images_exist="true", page_size=min(limit, 100), cluster_size=1, data_profile="full")
    if years:
        params.update(year_made_from=years[0], year_made_to=years[1])
    data = json.loads(get("https://api.vam.ac.uk/v2/objects/search?" + urlencode(params)))
    for item in data["records"]:
        key = item["systemNumber"]
        base = item["_images"]["_iiif_image_base_url"]
        description = _text(item["briefDescription"] or item["physicalDescription"])
        title = _text(item["_primaryTitle"]) or description[:200] or item["objectType"]
        creator = (item["_primaryMaker"] or {}).get("name")
        # Exclude matches found only in provenance, e.g. a shop that sold a dress.
        fields = [title, description, creator, item["accessionNumber"], item["objectType"]]
        fields.extend(place["text"] for place in item["contentPlaces"])
        if not words.issubset(re.findall(r"\w+", " ".join(filter(None, fields)).casefold())):
            continue
        yield dict(
            id=key, title=title, url=f"https://collections.vam.ac.uk/item/{key}/",
            reference=item["accessionNumber"], collection="Victoria and Albert Museum",
            creator=creator, date=item["_primaryDate"],
            description=description[:500] if description != title else "",
            preview=base + "full/!768,768/0/default.jpg" if base else None,
            rights="https://www.vam.ac.uk/info/va-websites-terms-conditions/",
        )
