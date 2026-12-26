"""Match actual authored members before visibility culling, including duplicates."""

from collections import defaultdict
from math import inf, prod


def _members(data):
    for index, stamp, triangles, distance, *shape in data["rows"]:
        tag = data["tags"][index]
        identity = tuple(tag.get(k) for k in ("building", "elevation", "part", "assembly", "stack", "profile"))
        if not tag.get("building"):
            owner = tag.get("owner") or {}
            identity += (owner.get("source"), owner.get("function"))
        yield (identity, stamp, triangles, *shape[:6]), distance, tag, shape[6:]


def _similar(key, surface, other, candidate):
    """Same address and envelope alone cannot distinguish a pierced head from a blank one."""
    if not surface or not candidate or key[2] == other[2]:
        return False
    if max(abs(a - b) for a, b in zip(key[3:], other[3:])) > 2:
        return False
    area = max(surface[0], candidate[0])
    if not area or abs(surface[0] - candidate[0]) > .03 * area:
        return False
    if sum(abs(a - b) for a, b in zip(surface[1:4], candidate[1:4])) > .04 * area:
        return False
    return all(abs(a - b) <= max(3, .005 * span)
               for a, b, span in zip(surface[4:], candidate[4:], key[6:]))


def compare_detail(desktop, touch):
    remaining = defaultdict(list)
    surfaces = {}
    for key, distance, _, surface in _members(touch):
        remaining[key].append(distance)
        if surface:
            surfaces[key] = surface
    groups, changes = {}, {}
    n = defaultdict(int)

    def note(rows, reason, item, other, new_triangles):
        key, distance, tag, _ = item
        identity, _, triangles, x, y, z, *span = key
        group = identity, reason, distance, other
        if group not in rows:
            rows[group] = dict(tag, kind="detail", reason=reason, count=0, triangles=0, touchTriangles=0,
                               desktopRange_m=distance, touchRange_m=other)
        row = rows[group]
        row["count"] += 1
        row["triangles"] += triangles
        row["touchTriangles"] += new_triangles
        if "span_mm" not in row or prod(sorted(span)[1:]) > prod(sorted(row["span_mm"])[1:]):
            row.update(at=[x / 1000, z / 1000], level=y / 1000, span_mm=span)

    def pair(item, target):
        key, distance, _, _ = item
        copies = remaining[target]
        other = distance if distance in copies else max(copies, key=lambda d: d if d is not None else inf)
        copies.remove(other)
        n["matched"] += 1
        if target != key:
            simpler = target[2] < key[2]
            n["simplified" if simpler else "retessellated"] += 1
            note(changes, "Simplified on touch" if simpler else "Retessellated on touch", item, other, target[2])
        if other is not None and (distance is None or other < distance):
            distant = other >= 800
            n["distantRange" if distant else "shorterRange"] += 1
            note(changes if distant else groups, "Shorter touch range", item, other, target[2])

    # Consume exact geometry first, including equal-range duplicates. Never
    # trade a surviving exact match for its neighbour's approximate match.
    deferred, unmatched = [], []
    for item in _members(desktop):
        key, distance, tag, _ = item
        if tag.get("assembly"):
            n["retained"] += 1
        if distance in remaining.get(key, ()):
            pair(item, key)
        else:
            deferred.append(item)
    for item in deferred:
        if remaining.get(item[0]):
            pair(item, item[0])
        else:
            unmatched.append(item)

    # Index remaining custom surfaces by address and a small easting bin.
    # A long cloister may contain many identical vaults at different centres.
    candidates = defaultdict(list)
    for target in surfaces:
        if remaining[target]:
            candidates[target[0], target[3] // 10].append(target)
    for item in unmatched:
        key, _, tag, surface = item
        choices = []
        if surface:
            cell = key[3] // 10
            choices = [target for i in (cell-1, cell, cell+1)
                       for target in candidates.get((key[0], i), ())
                       if remaining[target] and _similar(key, surface, target, surfaces[target])]
        if len(choices) == 1:
            pair(item, choices[0])
            continue
        n["missing"] += 1
        if tag.get("assembly"):
            n["retainedMissing"] += 1
        note(groups, "No matching geometry on touch", item, None, 0)

    findings = sorted(groups.values(), key=lambda r: (
        not r.get("assembly"), r["reason"] == "Shorter touch range", -max(r["span_mm"]), -r["count"]
    ))
    summary = {k: n[k] for k in ("matched", "missing", "shorterRange", "distantRange",
                                  "simplified", "retessellated", "retained", "retainedMissing")}
    summary.update(desktop=len(desktop["rows"]), touch=len(touch["rows"]),
                   touchOnly=sum(map(len, remaining.values())),
                   unassigned=dict(desktop=desktop["unassigned"], touch=touch["unassigned"]))
    return dict(summary=summary, findings=findings, variations=list(changes.values()))
