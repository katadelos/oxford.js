"""Wellcome Collection pictures with open IIIF images and their rights statements."""

import json
import re
from urllib.parse import urlencode


def _image(work):
    for item in work["items"]:
        for location in item["locations"]:
            if location["locationType"]["id"] != "iiif-image":
                continue
            if any(c["status"]["id"] == "open" for c in location["accessConditions"]):
                return location


def search(query, limit, get, years=None):
    # Catalogue format k = Pictures. Work records carry production dates and
    # shelfmarks which are absent from the separate image search endpoint.
    words = set(re.findall(r"\w+", query.casefold()))
    params = dict(query=query, workType="k", availabilities="online", include="contributors,production,items,subjects",
                  pageSize=min(limit, 100))
    if years:
        params["production.dates.from"] = f"{years[0]:04d}-01-01"
        params["production.dates.to"] = f"{years[1]:04d}-12-31"
    data = json.loads(get("https://api.wellcomecollection.org/catalogue/v2/works?" + urlencode(params)))
    for work in data["results"]:
        image = _image(work)
        if not image:
            continue
        # A contributor's college affiliation needn't be the subject of a picture.
        creator = "; ".join(c["agent"]["label"] for c in work["contributors"])
        fields = [work["title"], creator, work.get("referenceNumber"), work.get("physicalDescription")]
        fields.extend(s["label"] for s in work["subjects"])
        if not words.issubset(re.findall(r"\w+", " ".join(filter(None, fields)).casefold())):
            continue
        base = image["url"].removesuffix("info.json")
        licence = image.get("license", {})
        dates = [d["label"] for event in work["production"] for d in event["dates"]]
        key = work["id"]
        yield dict(
            id=key, title=work["title"], url=f"https://wellcomecollection.org/works/{key}",
            reference=work.get("referenceNumber"), collection="Wellcome Collection",
            creator=creator, date=", ".join(dates),
            description=work.get("physicalDescription"), credit=image.get("credit"),
            rights=" ".join(licence[k] for k in ("label", "url") if licence.get(k)),
            assets={"preview": base + "full/!768,768/0/default.jpg", "image": base + "full/max/0/default.jpg"},
        )
