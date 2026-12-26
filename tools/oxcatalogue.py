"""Offline search across deposited sources, catalogue leads and surveyed associations."""
import json
import math
import os
from pathlib import Path
import re

from oxarchive import LIBRARY, contact_sheet, save_locator
from oxinventory import records, valid_bounds
from oxquery import extent, overlaps
from oxselection import directory, key, pin
from oxsession import CACHE, Session, lock

BASE = CACHE / "review"
SHARED = LIBRARY / "locations"


def parser(commands):
    p = commands.add_parser("library", help="search shared local plates, catalogue leads, selections and directories")
    p.add_argument("terms", nargs="*")
    p.add_argument("--alias", action="append", default=[], help="alternative to the combined search terms")
    p.add_argument("--street", help="street name or directory heading")
    location = p.add_mutually_exclusive_group()
    location.add_argument("--bounds", nargs=4, type=float, metavar=("W", "N", "E", "S"))
    location.add_argument("--at", nargs=2, type=float, metavar=("E", "S"))
    location.add_argument("--building", help="centre on a surveyed building and its cited sources")
    p.add_argument("--radius", type=float, default=35, help="half-width or building margin in metres")
    p.add_argument("--years", nargs=2, type=int, metavar=("FIRST", "LAST"))
    p.add_argument("--limit", type=int, default=5)
    p.add_argument("--offset", type=int, default=0)
    p.add_argument("--sheet", action="store_true")
    p.add_argument("--full", action="store_true")
    p.add_argument("--add", action="append", nargs=3, default=[], metavar=("NAME", "ROLE", "SOURCE"),
                   help="associate a POX ID, selection, capture or image with these bounds")
    p.add_argument("--directory", action="append", nargs=2, default=[], metavar=("PAGE_JSON", "PRINTED_PAGE"),
                   help="index a saved Leicester p16445coll4 item with OCR")


def normal(text):
    text = re.sub(r"['’]", "", text.casefold()).replace("_", " ")
    forms = {"saint": "st", "street": "st", "rd": "road", "ln": "lane"}
    return " ".join(forms.get(word, word) for word in re.findall(r"\w+", text))


def grid(text):
    # Keep the whole cell. For example SP 510 064 lies anywhere in a 100 m square.
    match = re.fullmatch(r"(SP|SU)\s*(\d{3,5})\s*(\d{3,5})", text.strip().upper())
    if not match:
        return
    square, e, n = match.groups()
    if len(e) != len(n):
        return
    step = 10 ** (5-len(e))
    x = int(e)*step - 51000
    y = 6500 - int(n)*step + (100000 if square == "SU" else 0)
    return [x, y-step, x+step, y]


def survey_index():
    """Index just footprints, IDs and citations once per completed survey."""
    session = Session()
    path = session.cache / "evidence-places.json"
    if not session.snapshot.exists():
        return {}
    with lock(path.with_suffix(".lock")):
        stamp = session.snapshot.stat().st_mtime_ns
        if path.is_file():
            saved = json.loads(path.read_bytes())
            if saved["surveyNs"] == stamp:
                return saved
        with session.snapshot.open("rb") as handle:
            stamp = os.fstat(handle.fileno()).st_mtime_ns
            data = json.load(handle)
        models = {}
        for m in data["architecture"]:
            if m.get("outline"):
                models[m["id"]] = [extent(m["outline"]), re.findall(r"POX\d+", str(m.get("source", "")))]
        saved = dict(surveyNs=stamp, models=models, places=[p[:3] for p in data["places"]])
        save_locator(path, saved)
        return saved


def inputs():
    yield from (LIBRARY / "heritage/queries").glob("*.json")
    yield from (LIBRARY / "heritagesearch.oxfordshire.gov.uk").glob("*/source.json")
    yield from (LIBRARY / "dossiers").rglob("selection.json")
    yield from SHARED.glob("*.json")


def read_rows(path):
    data = json.loads(path.read_bytes())
    if path.name == "source.json":
        item = data.get("catalogue", {})
        if item.get("id", "").startswith("heritage:POX"):
            yield dict(item, id=item["id"][9:], file=str(path.parent / data["file"]))
    elif path.name == "selection.json":
        building = path.parent.relative_to(LIBRARY / "dossiers").as_posix()
        for name, item in data["selection"].items():
            yield dict(item, id=building + ":" + name, building=building, asset="selection",
                       title=item["role"], url=item["source"])
    elif path.parent == SHARED:
        yield data
    else:
        for item in data.get("results", []):
            if str(item.get("id", "")).startswith("POX"):
                yield dict(item, asset="lead")


def catalogue():
    path = BASE / "sources.json"
    with lock(path.with_suffix(".lock")):
        old = json.loads(path.read_bytes()) if path.is_file() else {}
        current = {}
        for item in sorted(inputs()):
            stamp = item.stat().st_mtime_ns
            name = str(item)
            if name in old and old[name][0] == stamp:
                current[name] = old[name]
            else:
                current[name] = [stamp, list(read_rows(item))]
        if current != old:
            save_locator(path, current)
    # A single plate can occur in several cached searches. Prefer the deposited original.
    results = {}
    priority = {"lead": 0, "record": 1, "thumbnail": 2, "preview": 3}
    for _, rows in current.values():
        for row in rows:
            first = results.get(row["id"])
            if not first or priority.get(row.get("asset"), 0) > priority.get(first.get("asset"), 0):
                results[row["id"]] = row
    return results


def additions(args, bounds, rows):
    for name, role, source in args.add:
        if not bounds or not re.fullmatch(r"[\w-][\w.-]*", name) or not role.strip():
            raise ValueError("Use --add NAME ROLE SOURCE with a single name and --at, --building or --bounds")
        if source.startswith("POX") and source not in rows:
            raise ValueError("Unknown catalogue ID " + source)
        if source in rows and source.startswith("POX"):
            yield dict(id="link:"+name, asset="link", target=source, title=role)
        else:
            image = pin(source, role)
            yield dict(image, id="local:"+name, asset="selection", title=role, url=image["source"])
    for page, label in args.directory:
        data = json.loads(Path(page).read_bytes())
        if (not isinstance(data, dict) or not str(data.get("dmrecord", "")).isdigit()
                or not data.get("fulla") or not data.get("title") or not label.strip()):
            raise ValueError("Provide a Leicester Historical Directories item with dmrecord, title, fulla and printed page")
        number = data["dmrecord"]
        yield dict(id=f"p16445coll4/{number}", asset="directory", title=data["title"], date=data.get("date"),
                   url=f"https://specialcollections.le.ac.uk/digital/collection/p16445coll4/id/{number}",
                   page=label, text=data["fulla"], rights=data.get("rights"))


def locations(rows, survey, bounds):
    """Keep camera, subject, address inference and survey evidence distinct."""
    models = survey.get("models", {})
    names, nearby = set(), {}
    def link(row, box, reason):
        if box is not None and overlaps(bounds, box):
            nearby.setdefault(row, []).append(dict(via=reason, bounds=box))
    for name, (box, citations) in models.items():
        if overlaps(bounds, box):
            for plate in citations:
                link(plate, box, name)
            street = normal(name.split("/")[0])
            if street.endswith((" road", " lane", " st")):
                names.add(street)
    for place, x, y in survey.get("places", []):
        if overlaps(bounds, [x, y, x, y]):
            for phrase in re.split(r" and | from | to ", normal(place)):
                if phrase.endswith((" road", " lane", " st")):
                    names.add(phrase)
    for group in records(bounds=bounds):
        names.add(normal(group["street"]))
        for row in group["rows"]:
            for citation in re.findall(r"POX\d+", row["source"]):
                link(citation, group["bounds"], row["label"])
    for row in rows.values():
        item = row["id"]
        if row.get("building") in models:
            link(item, models[row["building"]][0], row["building"])
        if point := (row.get("camera") or {}).get("at"):
            link(item, point+point, "camera")
        fields = row.get("fields", {})
        for k in ("Grid reference", "OS map reference"):
            if fields.get(k):
                link(item, grid(fields[k]), k)
        if box := row.get("bounds"):
            link(row.get("target", item), box, row["title"])
            if overlaps(bounds, box) and row.get("street"):
                names.add(normal(row["street"]))
    return nearby, names


def library(args):
    if not 1 <= args.limit <= 40 or args.offset < 0 or not math.isfinite(args.radius) or args.radius < 0:
        raise ValueError("Use limit 1–40, non-negative offset and finite non-negative radius")
    if args.years and args.years[0] > args.years[1]:
        raise ValueError("Supply the earlier year first")
    if not any((args.terms, args.street, args.alias, args.bounds, args.at, args.building, args.directory)):
        raise ValueError("Supply a place, search terms or a directory page")
    survey = survey_index() if args.bounds or args.at or args.building else {}
    bounds = args.bounds
    if args.building or args.at:
        if args.building:
            directory(args.building)
            if args.building not in survey.get("models", {}):
                raise ValueError("Building absent from completed survey. Supply --bounds or refresh the survey")
            box = survey["models"][args.building][0]
        else:
            box = args.at*2
        bounds = [v+(-args.radius if i < 2 else args.radius) for i,v in enumerate(box)]
    if bounds:
        valid_bounds(bounds)
    rows = catalogue()
    added = []
    for item in list(additions(args, bounds, rows)):
        item.update(bounds=bounds, street=args.street)
        path = SHARED / (key(item["id"]) + ".json")
        with lock(path.with_suffix(".lock")):
            save_locator(path, item)
        rows[item["id"]] = item
        added.append(item["id"])
    nearby, names = locations(rows, survey, bounds) if bounds else ({}, set())
    # Cross-references keep the plate's own caption, credit, date and locator.
    for link in rows.values():
        if link["asset"] == "link" and link["target"] in rows:
            rows[link["target"]].setdefault("links", []).append(link)
    hits = []
    terms = [normal(x) for x in args.terms]
    if args.street:
        terms.append(normal(args.street))
    aliases = [normal(x) for x in args.alias]
    for ident, row in rows.items():
        if row["asset"] == "link":
            continue
        text = normal(" ".join(str(row.get(k) or "") for k in (
            "id", "title", "street", "date", "fields", "collection", "creator", "links", "text")))
        fields = row.get("fields", {})
        subject = normal(" ".join(str(t or "") for t in (row.get("title"), row.get("street"), row.get("text"),
                         fields.get("Place"), fields.get("Further information"), row.get("links"))))
        def matches(value):
            return bool(terms and all(t in value for t in terms)) or any(t in value for t in aliases)
        if (terms or aliases) and not matches(subject if args.street else text):
            continue
        reasons = nearby.get(ident, [])
        if bounds and not reasons:
            reasons = [dict(via="nearby name", name=n) for n in sorted(names) if n in subject]
            if not reasons:
                continue
        years = [int(y) for y in re.findall(r"\b(?:1[5-9]|20)\d\d\b", str(row.get("date")))]
        if args.years and (not years or min(years)>args.years[1] or max(years)<args.years[0]):
            continue
        if reasons:
            row["location"] = reasons
        if row.get("text"):
            lines = row["text"].splitlines()
            for j, line in enumerate(lines):
                if any(t in normal(line) for t in (terms + aliases or sorted(names))):
                    row["excerpt"] = "\n".join(lines[j:j+7])
                    break
        period = years and min(years) <= 1914 and max(years) >= 1897
        rank = (ident not in nearby, not matches(subject), row["asset"] == "lead", not period,
                row["asset"] != "directory", row["asset"] != "preview", ident)
        hits.append((rank, row))
    found = [row for _,row in sorted(hits)]
    selected = found[args.offset:args.offset+args.limit]
    summary = []
    for row in selected:
        brief = {k:row[k] for k in ("id", "title", "date", "asset", "page", "excerpt", "location") if row.get(k)}
        if (caption := row.get("fields", {}).get("Further information")) and caption != row.get("title"):
            brief["caption"] = caption
        if row.get("links"):
            brief["links"] = [link["title"] for link in row["links"]]
        if len(brief.get("location", [])) > 2:
            brief["locations"] = len(brief["location"])
            brief["location"] = brief["location"][:2]
        brief["preview"] = row["asset"] in ("preview", "selection")
        summary.append(brief)
    result = dict(total=len(found), records=selected if args.full else summary)
    if added:
        result["added"] = added
    if bounds:
        result.update(bounds=bounds, surveyNs=survey.get("surveyNs"), nearbyNames=sorted(names))
    previews = [r for r in selected if r["asset"] in ("preview", "selection", "thumbnail") and Path(r["file"]).is_file()]
    if args.sheet and previews:
        path = BASE / (key(previews) + ".jpg")
        with lock(path.with_suffix(".lock")):
            result["sheet"] = contact_sheet(previews, path)
    return result
