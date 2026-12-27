"""Compare a fixed survey window and its walking lines across builder edits."""

from collections import Counter, defaultdict
import json
from pathlib import Path
import re
from time import perf_counter

import oxaudit
from oxquery import DISTRICTS, findings, scope, slug
from oxreference import reference_stamp
from oxselection import key
from oxsession import lock, stamp


def selection(args, previous):
    if args.compare or args.module or args.changed or args.building or args.place or (
        args.district and slug(args.district) not in DISTRICTS
    ):
        raise ValueError("Use --replay with fixed --bounds, --at, a known district or --path. "
                         "Use a separate audit for dynamic selectors or --compare.")
    if args.bounds or args.at or args.district:
        return dict(bounds=scope(args, None), paths=[[list(p) for p in path] for path in args.path], streets=args.streets,
                    scan=str(args.scan.resolve()) if args.scan else None, scan_bounds=args.scan_bounds)
    if not previous:
        raise ValueError("Define this replay first with --bounds, --at, a known district or --path")
    if args.scan or args.streets:
        raise ValueError("Repeat the window and paths to redefine the scan or street checks")
    saved = previous["selection"]
    args.path, args.streets = saved["paths"], saved["streets"]
    if saved["scan"]:
        args.scan, args.scan_bounds = Path(saved["scan"]), saved["scan_bounds"]
        if args.out and args.out.resolve() == args.scan.resolve():
            raise ValueError("Keep the overlay separate from the reference scan")
    return saved


def clearance(paths, radius):
    kinds = Counter(c["kind"] for p in paths for c in p["contacts"])
    return dict(routes=len(paths), samples=sum(p["samples"] for p in paths),
                contacts=sum(kinds.values()), blocked=kinds["blocked"], centre=kinds["centre"],
                shoulder=kinds["shoulder"], radius_m=radius,
                min_gap_m=min((p["min_gap_m"] for p in paths), default=None),
                max_step_m=max((p["max_step_m"] for p in paths), default=None))


def measurements(state):
    # A street index can change on rebuild. Compare the actual clipped lines,
    # including separate visits to the window and paths without any contacts.
    rows = defaultdict(list)
    for f in state["findings"]:
        site = (f["kind"], f.get("reason"), tuple(f.get("at") or ()), f.get("building"), f.get("side"))
        rows["findings"].append((site, f))
    n = len(state["selection"]["paths"])
    for i, path in enumerate(state["paths"]):
        if i < n:
            key, label = i, dict(route=i+1)
        else:
            index, line = state["streets"][i-n]
            key, label = tuple(map(tuple, line)), dict(street=index, start=line[0], end=line[-1])
        rows["steps"].append((key, dict(label, max_step_m=path["max_step_m"], step_at=path.get("step_at"))))
        rows["gaps"].append((key, dict(label, min_gap_m=path["min_gap_m"])))
        for hit in path["contacts"]:
            rows["contacts"].append(((key, tuple(hit["at"])), dict(label, **hit)))
    return rows


def physical(row):
    # Preserve the original identifiers for inspection, but never flag an
    # insertion elsewhere in the city or an owner's changed source line.
    indices = {"shell", "shells", "outline", "outlines", "street", "streetIndex",
               "other", "index", "reaches", "owners", "owner"}
    return {k: v for k, v in row.items() if k not in indices}


def difference(before, now, limit):
    # Cancel equal readings first. A path can visit the same post twice.
    remaining = defaultdict(list)
    for key, row in before:
        remaining[key].append((physical(row), row))
    pending = []
    for key, row in now:
        old = remaining[key]
        value = physical(row)
        same = next((i for i, (prior, _) in enumerate(old) if prior == value), None)
        if same is None:
            pending.append((key, row))
        else:
            old.pop(same)
    added = changed = 0
    examples = []
    for key, row in pending:
        item = dict(after=row)
        if remaining[key]:
            item["before"] = remaining[key].pop()[1]
            changed += 1
        else:
            added += 1
        if len(examples) < limit:
            examples.append(item)
    removed = sum(map(len, remaining.values()))
    for old in remaining.values():
        for _, row in old:
            if len(examples) < limit:
                examples.append(dict(before=row))
    return dict(added=added, removed=removed, changed=changed, examples=examples)


def compare(before, now, limit):
    old, new = measurements(before), measurements(now)
    result = {kind: difference(old[kind], new[kind], limit)
              for kind in ("findings", "contacts", "steps", "gaps")}
    result["issues"] = {k: now["issues"].get(k, 0) - before["issues"].get(k, 0)
                        for k in sorted(now["issues"].keys() | before["issues"].keys())}
    result["score"] = None
    if before["reference"] == now["reference"]:
        result["score"] = {k: round(v - before["score"][k], 2) for k, v in now["score"].items()
                           if isinstance(v, (float, int)) and before["score"].get(k) is not None}
    for k in ("min_gap_m", "max_step_m"):
        a, b = before["clearance"][k], now["clearance"][k]
        result[k] = round(b-a, 2) if a is not None and b is not None else None
    return result


def changed_owners(changed, previous, extents, stamps):
    # Another request may have consumed an edit, or a full rebuild may have
    # replaced the page. Use this named run's old extent in both cases.
    if not previous:
        return changed
    before = previous["extents"]
    sources = {c["path"] for c in changed}
    sources.update(k for k in before.keys() | extents.keys()
                   if before.get(k) != extents.get(k) or previous["owners"].get(k) != stamps.get(k))
    return [dict(path=k, before=before.get(k), after=extents.get(k)) for k in sorted(sources)]


def run(args, live):
    started = perf_counter()
    if not re.fullmatch(r"[a-zA-Z0-9_-]{1,24}", args.replay):
        raise ValueError("Replay names take 1–24 letters, digits, underscores or hyphens")
    path = live.cache / "audits" / (args.replay + ".json")
    with lock(path.with_suffix(".lock")):
        previous = json.loads(path.read_bytes()) if path.exists() else None
        config = selection(args, previous)
        args.selectionKey = key(config)
        if previous and previous["selection"] != config:
            previous = None
        box = config["bounds"]
        inputs = stamp(live.root)
        reply = live.command("audit", bounds=box, integrated=args.integrated)
        if args.integrated and reply["update"] != "full":
            raise ValueError("Integrated audit requires a fresh city build")
        data = reply["data"]
        # Only the local polygons travel with a window. Shells and their
        # footprints retain city indices, including adjoining owners.
        data["city"]["shells"] = {int(i): s for i, s in data["city"]["shells"].items()}
        owners = {int(i): o for i, o in data["shellOwners"].items()}
        rows = findings(dict(data, owners=owners), box)
        paths, streets, timing = oxaudit.probe(args, live, data, box, generation=reply["generation"])
        if stamp(live.root) != inputs:
            raise ValueError("Inputs changed during the audit. Repeat for a consistent measurement.")
        result = oxaudit.audit(args, data, box, rows, None, [], paths, streets, None)
        result["clearance"] = clearance(paths, data["pavements"]["radius"])
        reference = (args.scan.stat().st_mtime_ns if args.scan else
                     list(map(list, reference_stamp(data["plates"]))))
        sources = {str(Path(file).relative_to(live.root)): value for file, value in inputs.items()
                   if Path(file).is_relative_to(live.root)}
        owners = {k: sources.get(k) for k in data["extents"]}
        for owner, files in reply["dependencies"].items():
            owners[owner] = key([(file, sources.get(file)) for file in files])
        state = dict(selection=config, owners=owners, reference=reference, score=result["score"], issues=result["issues"],
                     findings=args._all_findings, paths=paths, streets=streets, clearance=result["clearance"],
                     extents=data["extents"])
        result["changes"] = compare(previous, state, args.limit) if previous else None
        result["replay"] = dict(name=args.replay, integrated=args.integrated, update=reply["update"],
                                generation=reply["generation"], invalidated=reply["invalidated"],
                                coverage=data["city"]["coverage"],
                                changed=changed_owners(reply["changed"], previous, state["extents"], owners),
                                timing=dict(audit=reply["timing"], probe=timing))
        if reply.get("rebuild"):
            result["replay"]["rebuild"] = reply["rebuild"]
        pending = path.with_suffix(".tmp")
        pending.write_text(json.dumps(state, allow_nan=False, separators=(",", ":")))
        pending.replace(path)
        result["replay"]["timing"]["totalMs"] = round(1000 * (perf_counter() - started))
        return result
