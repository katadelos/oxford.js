"""Source-side records. Nothing here seeds expectations from emitted geometry."""
from fnmatch import fnmatchcase
import json
import math
import os
from pathlib import Path

from oxarchive import LIBRARY, save_locator
from oxquery import overlaps, slug
from oxsession import Session, lock

STORE = LIBRARY / "inventories"


def parser(commands):
    p = commands.add_parser("inventory", help="compare a sourced street inventory to authored buildings")
    p.add_argument("building", nargs="?", help="limit checks to an exact building ID")
    p.add_argument("--street", help="private inventory name, e.g. Oxford Bridge Street east")
    p.add_argument("--file", type=Path, help="read a private JSON inventory instead of the saved street")
    p.add_argument("--bounds", type=float, nargs=4, metavar=("W", "N", "E", "S"))
    p.add_argument("--source", help="plate ID, page or retrievable locator for the new rows")
    p.add_argument("--confidence", choices=("observed", "deduced", "chosen"), default="observed")
    p.add_argument("--plot", action="append", nargs=2, default=[], metavar=("ID", "LABEL"))
    p.add_argument("--houses", action="append", nargs=3, default=[], metavar=("ID", "COUNT", "LABEL"))
    p.add_argument("--expect", action="append", nargs=5, default=[],
                   metavar=("ID", "ELEVATION", "PART_GLOB", "COUNT", "LABEL"),
                   help="use @building for model-level parts, @street for whole-building ID counts")
    p.add_argument("--save", action="store_true", help="merge by label into the private street inventory")
    p.add_argument("--list", action="store_true", help="read source records without loading a survey")
    p.add_argument("--full", action="store_true", help="include matching rows and declarations")


def valid_bounds(values):
    if (not isinstance(values, (tuple, list)) or len(values) != 4
            or not all(isinstance(v, (float, int)) and math.isfinite(v) for v in values)
            or values[0] > values[2] or values[1] > values[3]):
        raise ValueError("Supply finite bounds in W N E S order")
    return values


def checked(record):
    if not isinstance(record, dict) or not isinstance(record.get("street"), str) or not slug(record["street"]):
        raise ValueError("Name the inventory with --street")
    if record.get("bounds") is not None:
        valid_bounds(record["bounds"])
    if not isinstance(record.get("rows"), list) or not record["rows"]:
        raise ValueError("Supply source rows with --plot, --houses or --expect")
    labels = set()
    for row in record["rows"]:
        if not isinstance(row, dict):
            raise ValueError("Each inventory row must be an object")
        for name in ("label", "source", "building"):
            if not isinstance(row.get(name), str) or not row[name].strip():
                raise ValueError(f"Inventory rows require {name}")
        if row["label"] in labels:
            raise ValueError("Use unique inventory labels, repeated " + row["label"])
        labels.add(row["label"])
        if row.get("confidence", "observed") not in ("observed", "deduced", "chosen"):
            raise ValueError("Invalid observation confidence")
        if type(row.get("expected")) is not int or row["expected"] < 0:
            raise ValueError("Expected counts must be non-negative integers")
        if row.get("kind") not in ("plot", "houses", "item"):
            raise ValueError("Choose row kind plot, houses or item")
        if row["kind"] == "item" and not all(isinstance(row.get(k), str) and row[k].strip()
                                              for k in ("match", "elevation")):
            raise ValueError("Specify an elevation and item pattern")
        if row["kind"] == "plot" and row["expected"] != 1:
            raise ValueError("Use an @street item row to count several buildings")
        if row["kind"] != "item" and ("elevation" in row or "match" in row):
            raise ValueError("Only item rows take elevation and match")
        street = row.get("elevation") == "@street"
        if street != (row["building"] == "*") or (not street and any(c in row["building"] for c in "*?[")):
            raise ValueError("Supply an exact building ID, or '*' for an @street row")
    return record


def records(street=None, bounds=None):
    if bounds is not None:
        valid_bounds(bounds)
    files = [STORE / (slug(street) + ".json")] if street else sorted(STORE.glob("*.json"))
    for path in files:
        if path.is_file():
            record = checked(json.loads(path.read_bytes()))
            if bounds is None or (record.get("bounds") and overlaps(record["bounds"], bounds)):
                yield record


def count(model, row):
    kind = row["kind"]
    if kind == "plot":
        return 1
    if kind == "houses":
        # A building can carry both the total and one part per house.
        houses = sum(p.get("kind") == "house" for p in model.get("parts", []))
        return houses or model.get("houses")
    if row["elevation"] == "@building":
        faces = [model]
    else:
        faces = [f for f in model.get("elevations", []) if fnmatchcase(f["id"], row["elevation"])]
    if not faces:
        return None
    return sum(fnmatchcase(p["id"], row["match"]) for f in faces for key in ("parts", "openings")
               for p in f.get(key, []) if p.get("id"))


def compare(models, inventories, building=None, window=None):
    by_id = {}
    for model in models:
        by_id.setdefault(model["id"], []).append(model)
    for group in inventories:
        # A workshop may have rendered just the eastern end of a long terrace.
        # Missing IDs and aggregate counts need the whole source group in view.
        box = group.get("bounds")
        complete = window is None or (box and all(window[i] <= box[i] and box[i+2] <= window[i+2] for i in (0, 1)))
        for row in group["rows"]:
            name = row["building"]
            if (building and name != building) or (not complete and name not in by_id):
                continue
            hits = by_id.get(name, [])
            reason = None
            if row.get("elevation") == "@street":
                actual = sum(fnmatchcase(key, row["match"]) for key in by_id)
            elif len(hits) != 1:
                reason = "missing building" if not hits else "duplicate building ID"
                actual = len(hits) if row["kind"] == "plot" else None
            else:
                actual = count(hits[0], row)
                if actual is None:
                    reason = "undeclared houses" if row["kind"] == "houses" else "missing elevation"
            if reason is None and actual != row["expected"]:
                reason = "short count" if actual < row["expected"] else "excess count"
            yield dict(kind="inventory", street=group["street"], building=name, reason=reason,
                       part=row.get("match", row["label"]), label=row["label"], source=row["source"],
                       expected=row["expected"], actual=actual,
                       confidence=row.get("confidence", "observed"),
                       **{k: row[k] for k in ("match", "elevation") if k in row})


def check_inventory(model):
    """Local workshop check. Aggregate street counts require a full survey."""
    return [r for r in compare([model], records(), model["id"]) if r["reason"]]


def check_street(models, street=None, bounds=None):
    """Check a workshop window, or all inventory rows for a complete survey."""
    return [r for r in compare(models, records(street, bounds), window=bounds) if r["reason"]]


def inventory(args):
    additions = []

    def append(name, kind, n, label, **fields):
        additions.append(dict(building=name, kind=kind, expected=int(n), source=args.source,
                              label=label, confidence=args.confidence, **fields))

    for name, label in args.plot:
        append(name, "plot", 1, label)
    for name, n, label in args.houses:
        append(name, "houses", n, label)
    for name, face, pattern, n, label in args.expect:
        append(name, "item", n, label, elevation=face, match=pattern)
    if args.source and not additions:
        raise ValueError("Supply at least one source row")
    if args.file:
        incoming = checked(json.loads(args.file.read_bytes()))
        if args.street and slug(incoming["street"]) != slug(args.street):
            raise ValueError("Inventory file and street name disagree")
        args.street = incoming["street"]
        additions = incoming["rows"] + additions
        if not args.bounds:
            args.bounds = incoming.get("bounds")
    if additions:
        new = checked(dict(street=args.street, bounds=args.bounds, rows=additions))
        path = STORE / (slug(args.street) + ".json")

        def merged():
            old = next(records(args.street), {})
            rows = {r["label"]: r for r in old.get("rows", [])}
            rows.update((r["label"], r) for r in additions)
            return dict(new, bounds=args.bounds or old.get("bounds"), rows=list(rows.values()))

        if args.save:
            with lock(path.with_suffix(".lock")):
                group = merged()
                save_locator(path, group)
        else:
            group = new if args.file else merged()
        groups = [group]
    elif args.save:
        raise ValueError("Supply rows to save")
    else:
        groups = list(records(args.street, args.bounds))
    if args.list:
        if args.building:
            groups = [dict(g, rows=rows) for g in groups
                      if (rows := [r for r in g["rows"] if r["building"] == args.building])]
        return dict(inventories=groups, saved=args.save)
    if not groups:
        return dict(checked=0, issues=[], status="no inventory")
    snapshot = Session().snapshot
    if not snapshot.is_file():
        raise ValueError("No completed survey. Use --list for observations alone or run ./oxford survey first")
    with snapshot.open("rb") as handle:
        stamp = os.fstat(handle.fileno()).st_mtime_ns
        models = json.load(handle)["architecture"]
    checks = list(compare(models, groups, args.building))
    issues = [r for r in checks if r["reason"]]
    result = dict(checked=len(checks), surveyNs=stamp, saved=args.save, issues=issues,
                  status="no rows" if not checks else "review" if issues else "counts match")
    if args.full:
        result.update(checks=checks, inventories=groups)
    return result
