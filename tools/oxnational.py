"""Live catalogue search across UK repositories in The National Archives' Discovery."""

import json
import re
from urllib.parse import quote, urlencode

BASE = "https://discovery.nationalarchives.gov.uk"


def search(query, limit, get, years=None):
    # Quoting a street keeps e.g. Gloucester Green out of unrelated railway timetables.
    phrase = query if '"' in query else f'"{query}"'
    city_first = re.fullmatch(r'oxford,?\s+([^"]+)', query, re.I)
    if city_first:
        # Notices commonly give addresses in street, town order.
        phrase += f' OR "{city_first[1]} Oxford"'
    # Discovery often ranks wills and deeds ahead of photographs and plans.
    # One larger page reaches the measured Magdalen elevations at rank 30.
    params = {"sps.searchQuery": phrase, "sps.resultsPageSize": max(100, limit)}
    if years:
        params["sps.dateFrom"] = f"{years[0]:04d}-01-01"
        params["sps.dateTo"] = f"{years[1]:04d}-12-31"
    data = json.loads(get(f"{BASE}/API/search/v1/records?" + urlencode(params)))

    def priority(item):
        historic = "Historic England Archive" in (item["heldBy"] or [])
        # Names such as Botley Road also occur outside Oxfordshire.
        location = " ".join(item[k] or "" for k in ("title", "description", "context"))
        local = bool(re.search(r"\boxford(?:shire)?\b", location, re.I))
        # A Taunt negative may have only the dates of the whole collection.
        start = (item["numStartDate"] or 0) // 10000
        end = (item["numEndDate"] or 0) // 10000
        specific = years and years[0] <= start <= end <= years[1]
        return not historic, not local, not specific

    for item in sorted(data["records"], key=priority)[:limit]:
        key = item["id"]
        title = item["title"] or item["reference"] or key
        description = item["description"] or ""
        yield dict(
            id=key, title=title, url=f"{BASE}/details/r/{quote(key, safe='')}",
            reference=item["reference"], date=item["coveringDates"],
            collection="; ".join(item["heldBy"] or []), context=item["context"],
            description=description[:500] if description != title else "",
        )
