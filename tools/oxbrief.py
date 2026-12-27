"""Keep machine results local. Compare like scopes, never two unrelated cameras or paths."""
import json
import re
import secrets

from oxselection import key
from oxsession import CACHE, lock

REPORTS = CACHE / "results"
COMMANDS = ("street", "audit", "lint", "sheet", "component", "survey", "inspect", "heritage", "align", "render")


def keep(data, names):
    return {k: data[k] for k in names.split() if k in data and data[k] is not None}


def brief(item):
    row = keep(item, "kind reason building nearBuilding elevation part inferredPart at route street gap variant shape x z cut")
    if not row.get("reason") and item.get("shape"):
        row["reason"] = "Non-finite transform"
    if isinstance(owner := item.get("owner"), dict):
        row.update(keep(owner, "source line function"))
    return row


def extract(value, pointer, offset, limit):
    if not pointer.startswith("/") or re.search("~(?![01])", pointer):
        raise ValueError("Use a JSON Pointer such as /views/0/file")
    for token in pointer[1:].split("/"):
        token = token.replace("~1", "/").replace("~0", "~")
        if isinstance(value, dict) and token in value:
            value = value[token]
        elif isinstance(value, list) and re.fullmatch("0|[1-9][0-9]*", token) and int(token) < len(value):
            value = value[int(token)]
        else:
            raise ValueError(f"No field {pointer} at {token!r}")
    if isinstance(value, list) and (limit or offset):
        return value[offset:offset + limit if limit else None]
    return value


def explain(args):
    if not re.fullmatch("[a-f0-9]{16}", args.run):
        raise ValueError("Use the result ID printed by the command")
    path = REPORTS / (args.run + ".json")
    if not path.is_file():
        raise ValueError("No cached result " + args.run)
    saved = json.loads(path.read_bytes())
    if (args.limit is not None and args.limit < 1) or args.offset < 0:
        raise ValueError("Choose a positive limit and non-negative offset")
    change = "added" if args.new else "updated" if args.updated else "removed" if args.removed else None
    if args.finding != "list" and (args.owner or args.kind or change):
        raise ValueError("Use finding filters with explain RUN list")
    if args.finding == "list":
        if args.field:
            raise ValueError("Use --field with a result or a single finding")
        if change and change not in saved:
            raise ValueError("No matching previous pass")
        refs = set(saved[change]) if change else None
        if args.removed:
            saved = json.loads((REPORTS / (saved["previous"] + ".json")).read_bytes())
        rows = {}
        skip = args.offset
        for ref, item in saved["items"].items():
            if refs is not None and ref not in refs:
                continue
            if args.kind and item.get("kind") != args.kind:
                continue
            fields = keep(item, "building nearBuilding owner owners source function")
            if args.owner and args.owner.casefold() not in json.dumps(list(fields.values())).casefold():
                continue
            if skip:
                skip -= 1
                continue
            rows[ref] = brief(item)
            if len(rows) == args.limit:
                break
        return rows
    if args.finding and args.finding not in saved["items"]:
        raise ValueError("Unknown finding. Use explain RUN list")
    value = saved["items"][args.finding] if args.finding else saved["result"]
    if args.field:
        return {p: extract(value, p, args.offset, args.limit) for p in args.field}
    if args.limit or args.offset:
        raise ValueError("Use --limit or --offset with list or --field")
    return value


def summary(args, result, generation=None):
    op = args.command
    if op not in COMMANDS or args.full or not isinstance(result, dict) or "url" in result or "message" in result:
        return result
    run = secrets.token_hex(8)
    out = {"run": run}
    out.update(keep(result, "cityQueue"))
    items = {}
    if op in ("audit", "lint"):
        out.update(keep(result, "bounds counts issues total baseline before before_issues regressions overlay wall_candidates outside_v2_m2 clearance"))
        if result.get("changes"):
            out["changes"] = {k: keep(v, "added removed changed") if isinstance(v, dict) and "examples" in v else v
                              for k, v in result["changes"].items()}
        if "replay" in result:
            replay = out["replay"] = result["replay"].copy()
            for field in ("update", "invalidated", "changed"):
                if isinstance(replay.get(field), list) and len(replay[field]) > 3:
                    replay[field + "Count"] = len(replay[field])
                    replay[field] = replay[field][:3]
        if score := result.get("score"):
            out.update(keep(score, "bounds dice_pct missing_m2 excess_m2"))
        top = []
        for item in getattr(args, "_all_findings", result.get("findings", [])):
            ref = add(items, item)
            if len(top) < min(3, args.limit):
                top.append(dict(ref=ref, **brief(item)))
        out["top"] = top
        if "streets" in result:
            out["streets"] = keep(result["streets"], "segments with_contacts")
            street_refs = []
            for street in getattr(args, "_street_hits", []):
                for contact in street["contacts"]:
                    ref = add(items, dict(contact, street=street["street"], owner=street["owner"],
                                          clipped=street["clipped"]))
                    if len(street_refs) < min(3, args.limit):
                        street_refs.append(dict(ref=ref, street=street["street"], **keep(contact, "kind at gap")))
            if street_refs:
                out["streets"]["hits"] = street_refs
        paths = result.get("paths", [])
        if paths:
            hits = []
            for index, path in enumerate(paths, 1):
                for contact in path["contacts"]:
                    ref = add(items, dict(contact, route=index))
                    hits.append(dict(ref=ref, route=index, **keep(contact, "kind at gap")))
            out.update(routes=len(paths), samples=sum(p["samples"] for p in paths),
                       max_step_m=max(p["max_step_m"] for p in paths), contacts=len(hits))
            if hits:
                out["hits"] = hits[:5]
    elif op in ("sheet", "component", "street"):
        out.update(keep(result, "coverage building session completed boardChanged changedViews compared totalMs built scope surveyNs component variant"))
        if args.output:
            out["output"] = result["output"]
        if "joins" in result:
            out["joins"] = len(result["joins"])
        if "schedule" in result:
            out["schedule"] = len(result["schedule"])
            for row in result["schedule"]:
                if row["status"] != "match":
                    add(items, dict(row, kind="schedule", reason=row["status"], part=row["match"]))
        rows = result.get("variants", [result])
        if op == "street" and result.get("paired"):
            rows = [dict(r, variant=r["profile"]) for r in (result, result["desktop"])]
        for name in ("physical", "detailLoss"):
            reports = [r[name] for r in rows if r.get(name)]
            if reports:
                out[name] = dict(groups=sum(len(r["findings"]) for r in reports))
                for report in reports:
                    for field, n in report["summary"].items():
                        if isinstance(n, int):
                            out[name][field] = out[name].get(field, 0) + n
        for row in rows:
            for name in ("physical", "detailLoss"):
                for issue in (row.get(name) or {}).get("findings", []):
                    add(items, dict(issue, variant=row.get("variant")))
            for issue in row.get("issues", []):
                add(items, dict(issue, variant=row.get("variant")))
        out["issues"] = len(items)
        if items:
            out["first"] = {k: brief(v) for k, v in list(items.items())[:3]}
        if op == "street":
            out.update(keep(result, "bounds flags checksCached reused buildMs checkMs viewMs update discoveryMs profile timing"))
            if result.get("cost"):
                out["cost"] = keep(result["cost"], "meshes triangles instances bufferBytes")
            if result.get("paired"):
                out["paired"] = [keep(row, "profile triangles changedViews pixels viewMs buildMs reused issues")
                                 for row in result["paired"]]
            if "coverage" in result:
                coverage = out["coverage"] = result["coverage"].copy()
                for field in ("builders", "unresolved"):
                    entries = coverage.get(field)
                    if isinstance(entries, (list, dict)) and len(entries) > 6:
                        coverage[field + "Count"] = len(entries)
                        coverage[field] = entries[:6] if isinstance(entries, list) else dict(list(entries.items())[:6])
            for field in ("built","update"):
                if isinstance(out.get(field),list) and len(out[field]) > 5:
                    out[field] = len(out[field])
            if "pixelChanges" in result:
                out["pixels"] = {k:v["pixels"] for k,v in result["pixelChanges"].items()}
            out.update(models=len(result["registered"]),paths=len(result["paths"]),
                       contacts=sum(len(r["contacts"]) for r in result["paths"]))
            # Keep the author's walking lines visible even when a neighbourhood
            # contributes hundreds of automatic pavement probes.
            routes = [r for r in result["paths"] if "route" in r]
            if routes:
                out["routes"] = len(routes)
                out["approaches"] = [
                    dict(keep(r, "route start_feet_m end_feet_m min_gap_m min_headroom_m max_step_m"),
                         contacts=len(r["contacts"])) for r in routes[:3]]
        else:
            out["budget"] = sorted({v["metric"] for r in rows for v in r["cost"]["budget"]["exceeded"]})
            if out["budget"]:
                out["over"] = sorted((dict(v,variant=r.get("variant")) for r in rows
                                      for v in r["cost"]["budget"]["exceeded"]),
                                     key=lambda v: v["value"]/v["limit"],reverse=True)[:3]
            if "variants" not in result:
                out.update(keep(result, "buildMs viewMs update"))
                planes = {v["name"]: v["plane"] for v in result["views"] if "plane" in v}
                if planes:
                    out["sections"] = planes
                out["tiles"] = {v["name"]: v["file"] for v in result["views"] if "/".join(filter(None, [result.get("variant"), v["name"]])) in result["changedViews"]}
            else:
                out["variants"] = len(rows)
    elif op == "heritage" and "results" in result:
        out.update(keep(result, "total sheet next_offset without_preview errors"))
        out["records"] = [keep(v, "id date title" + (" file" if "sheet" not in result else "")) for v in result["results"]]
    elif op == "align":
        out.update(keep(result, "building name elevation reprojection_rmse_px comparison registration note review"))
    elif op == "render":
        out.update(keep(result, "files stages camera"))
    elif op in ("survey", "inspect"):
        out.update(keep(result, "id bounds plot_count road_count buildings counts issues period source possible_omissions sheets"))
        if result.get("owner"):
            out["owner"] = keep(result["owner"], "source line function")
        if "score" in result:
            out["score"] = result["score"]
        if "elevations" in result:
            out["elevations"] = {v["id"]: len(v["openings"]) for v in result["elevations"]}
        if "plots" in result:
            out["plots"] = [keep(v, "outline at owner") for v in result["plots"][:3]]
    else:
        return result
    scope = {k: v for k, v in vars(args).items() if k not in ("out", "output", "full", "queue") and not k.startswith("_")}
    if op == "street":
        scope = keep(scope, "command name scene desktop physical detail_loss selectionKey session paired")
    if op == "audit" and args.replay:
        scope = keep(scope, "command scene session replay selectionKey")
    previous = REPORTS / (key(json.dumps(scope, sort_keys=True, default=str)) + ".last")
    if hasattr(args, "_all_findings"):
        result["findings"] = args._all_findings
    if hasattr(args, "_street_hits"):
        result["streets"]["check"] = args._street_hits
    with lock(previous.with_suffix(".lock")):
        if generation is not None:
            result.update(scene=args.scene, sceneGeneration=generation)
        saved = dict(result=result, items=items)
        if op in ("audit", "lint", "sheet", "component", "street"):
            if op == "audit" and args.replay:
                from oxclearance import physical
                values = {k:key(physical(v)) for k,v in items.items()}
            else:
                values = {k:key(v) for k,v in items.items()}
            if previous.exists():
                last = json.loads(previous.read_bytes())
                added = sorted(items.keys() - set(last["ids"]))
                gone = sorted(set(last["ids"]) - items.keys())
                saved["added"] = added
                changed = [ref for ref, value in values.items() if ref in last.get("values", {})
                           and last["values"][ref] != value]
                saved.update(updated=changed, removed=gone, previous=last["run"])
                out["delta"] = dict(previous=last["run"], added=len(added), removed=len(gone),
                                    changed=len(changed), updated=changed[:5],
                                    new=added[:5], absent=gone[:5])
            tmp = previous.with_suffix(".tmp")
            tmp.write_text(json.dumps(dict(run=run, ids=list(items), values=values)))
        (REPORTS / (run + ".json")).write_text(json.dumps(saved, ensure_ascii=False, allow_nan=False))
        if op in ("audit", "lint", "sheet", "component", "street"):
            tmp.replace(previous)
    return out


def add(items, item):
    identity = keep(item, "kind reason building part elevation at route street variant side")
    if "clipped" in item:
        identity.pop("street", None)
        identity["clipped"] = item["clipped"]
    base = key(json.dumps(identity or item, sort_keys=True))[:10]
    ref, i = base, 1
    while ref in items:
        i += 1
        ref = f"{base}-{i}"
    items[ref] = item
    return ref
