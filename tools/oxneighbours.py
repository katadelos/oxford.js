"""Resolve spatial context using actual city calls and independently measured obstacles."""

from collections import defaultdict
from contextlib import closing
import json
import os
import sqlite3

from oxquery import extent, overlaps
from oxsession import lock


def survey_owners(registry, window):
    """A previous survey locates candidate builders. Never reuse its geometry."""
    snapshot = registry.city.snapshot
    if not snapshot.exists():
        return {}, set(), []
    path = registry.cache / "neighbours.sqlite"
    with lock(path.with_suffix(".lock")), snapshot.open("rb") as stream, closing(sqlite3.connect(path)) as db:
        version = os.fstat(stream.fileno()).st_mtime_ns
        db.execute("CREATE TABLE IF NOT EXISTS version (stamp)")
        if db.execute("SELECT stamp FROM version").fetchone() != (version,):
            data = json.load(stream)
            with db:
                db.execute("DROP TABLE IF EXISTS owners")
                db.execute("CREATE TABLE owners (west, north, east, south, name, frames)")
                def rows():
                    for outline, owner in zip(data["outlines"], data["owners"], strict=True):
                        if not outline:
                            continue
                        owner = owner or {}
                        frames = list(dict.fromkeys(f["source"] for f in owner.get("frames", [])))
                        yield (*extent(outline), owner.get("source", "unknown"), " ".join(frames))
                db.executemany("INSERT INTO owners VALUES (?,?,?,?,?,?)", rows())
                db.execute("DELETE FROM version")
                db.execute("INSERT INTO version VALUES (?)", (version,))
        sql = ("SELECT name, frames, count(*) FROM owners WHERE east>=? AND south>=? "
               "AND west<=? AND north<=? GROUP BY name, frames")
        local = {(n, tuple(f.split())): count for n, f, count in db.execute(sql, window)}
        known = {name for name, in db.execute("SELECT DISTINCT name FROM owners")}
        centres = db.execute("SELECT (west+east)/2, (north+south)/2 FROM owners "
                             "WHERE east>=? AND south>=? AND west<=? AND north<=? "
                             "AND name='src/survey/plotscape.js' ORDER BY west,north", window)
        return local, known, [[round(x, 2), round(z, 2)] for x, z in centres]


def plot_sources(registry, name):
    """Cover a call split across files, without claiming shared architecture code."""
    seen = set()
    pending = [name]
    for path in pending:
        if path in seen:
            continue
        seen.add(path)
        for dep, _, _ in registry.modules.get(path, {}).get("imports", []):
            if dep not in registry.units and dep.startswith(("src/districts/", "src/colleges/", "src/university/", "src/rail/")):
                pending.append(dep)
    return seen


def street_context(registry, window, current):
    owners, known, infill = survey_owners(registry, window)
    candidates = registry.candidates(window)
    # The Schools and Camera are set out from a shared survey. Their
    # builders contain local dimensions only. Ordinary anchor searches
    # also miss the unlabelled paved court and railings between them.
    radcliffe = "districts/radcliffe/radcliffe"
    approaches = []
    if overlaps([488, 40, 626, 212], window):
        from oxregistry import SCHOOLS, CAMERA
        if overlaps([495, 50, 598, 125], window):
            candidates.append(SCHOOLS)
            approaches.append((radcliffe, "schoolsCourt", "world"))
        if overlaps([570, 133, 610, 176], window):
            camera = registry.units.setdefault("src/"+CAMERA[0]+".js", [(*CAMERA, "world")])
            candidates.extend(camera)
        if overlaps([480, 112, 620, 201], window):
            approaches.append((radcliffe, "enclosure"))
        approaches.append((radcliffe, "walks", "world"))
    roots = defaultdict(set)
    for name, rows in registry.units.items():
        for path in plot_sources(registry, name):
            roots[path].update(rows)

    # Only actual city entry points. A district can have both unregistered
    # houses and measured children (Wellington Square and Clarendon Street).
    # The registry collapses imported children with identical outlines.
    entries = {}
    for item in registry.modules.values():
        for name, fn, mode in item.get("builders", []):
            module = registry.modules.get(name, {})
            if fn not in module.get("functions", {}):
                continue
            if name in roots:
                registered = {u[1] for u in roots[name]}
                if fn in registered or not registered.intersection(module["children"].get(fn, [])):
                    continue
            paths = plot_sources(registry, name)
            unit = (name[4:-3], fn, "world") if mode == "world" else (name[4:-3], fn)
            entries[unit] = paths
    for unit, paths in entries.items():
        for name in paths:
            roots[name].add(unit)

    # Prefer the closest registered builder. Its outer caller may own
    # only the grounds when individual ranges are replayable on their own.
    located = {}
    for owner in owners:
        name, frames = owner
        options = next((roots[f] for f in frames if f in roots), roots.get(name, set()))
        located[owner] = options
        candidates.extend(options)

    # Source-only scenes have no owner records. Edited neighbours can move
    # into the window, and a wall need not have a footprint in any survey.
    snapshot = registry.city.snapshot
    stamp = snapshot.stat().st_mtime_ns if snapshot.exists() else 0
    for unit, paths in entries.items():
        if unit in candidates:
            continue
        for path in paths:
            module = registry.modules.get(path, {})
            if path in known and (current or module["stamp"][0] <= stamp) and path not in registry.moved:
                continue
            if any(overlaps((x, z, x, z), window, 35) for x, z in module.get("points", ())):
                candidates.append(unit)
                break

    registry.record(candidates)
    hits = registry.find(window)
    units = set(hits.values())
    units.update(u for u, areas in registry.sites.items() if any(overlaps(area, window) for area in areas))
    # A caller may have asked for a paving or enclosure builder itself.
    # Do not emit that same surface a second time through its parent.
    children = {"walks":"schoolWalks", "schoolsCourt":"schoolApproaches", "enclosure":"cameraEnclosure"}
    names = {u[1] for u in registry.models}
    approaches = [u for u in approaches if children[u[1]] not in names]
    selected = registry.selection(sorted(units) + approaches)
    unresolved = defaultdict(int)
    for owner, count in owners.items():
        if owner[0] != "src/survey/plotscape.js" and not units.intersection(located[owner]):
            unresolved[owner[0]] += count
    coverage = dict(survey="current" if current else "stale" if snapshot.exists() else "absent",
                    builders=[u[1] for u in sorted(selected) if u in entries or u in approaches],
                    unresolved=dict(unresolved), infill=len(infill), outlines=sum(owners.values()))
    return selected, hits, coverage, infill
