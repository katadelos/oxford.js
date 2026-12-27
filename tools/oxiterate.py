"""Short feedback loop for changes to the surveyed plan."""

from collections import Counter
import json
import numpy as np

from heatmap import rasterise
from oxfit import fit, masks
from oxreference import reference_stamp
from oxsession import lock, stamp


def changes(rows, other, limit):
    """Cancel identical shapes even if an insertion renumbered the outlines."""
    left = Counter(item["shape"] for item in other)
    result = []
    for item in rows:
        key = item["shape"]
        if left[key]:
            left[key] -= 1
        else:
            result.append({k: v for k, v in item.items() if k != "shape"})
    return dict(count=len(result), plots=result[:limit])


def iterate(session, bounds, source, limit, suggestions, *, scan=None):
    # Each checkout and window has its own last successful measurement.
    # A preview must never validate or overwrite the full lint snapshot.
    key = source.replace("/", "_") if source else "_".join(map(str, bounds))
    state = session.cache / "iterations" / (key + ".json")
    with lock(state.with_suffix(".lock")):
        inputs = stamp(session.root)
        plan = session.command("plan", bounds=bounds, source=source, streets=suggestions)
        if stamp(session.root) != inputs:
            raise ValueError("Scene changed during preview. Repeat the command.")
        box = plan["bounds"]
        score, origin, _, survey, _, known, _ = masks(plan, box, 2, scan=scan)
        rows = []
        for i, points in enumerate(plan["outlines"]):
            p = (np.array(points) - origin) * 2
            a, b = np.maximum(2, np.floor(p.min(0)).astype(int))
            A, B = np.minimum(np.array(survey.shape[::-1]) - 2, np.ceil(p.max(0)).astype(int))
            if A <= a or B <= b:
                continue
            shape = np.zeros((B - b, A - a), "B")
            rasterise(shape, p - [a, b])
            area = int((known[b:B, a:A] & shape).sum())
            hit = int((survey[b:B, a:A] & shape).sum())
            rows.append(
                dict(
                    shape=json.dumps(np.round(p, 6).tolist()),
                    outline=plan["indices"][i],
                    owner=plan["owners"][i],
                    at=np.mean(points, axis=0).round(2).tolist(),
                    comparable_m2=area / 4,
                    covered_pct=round(hit * 100 / area, 2) if area else None,
                )
            )
        result = dict(update=plan["update"], generation=plan["generation"], timing=plan["timing"],
                      invalidated=plan["invalidated"], changed=plan["changed"],
                      checks="footprints", score=score, delta=None)
        if plan.get("rebuild"):
            result["rebuild"] = plan["rebuild"]
        if suggestions:
            candidates = fit(plan, box, limit, scan=scan)
            result.update({k: v for k, v in candidates.items() if k != "score"})
        reference = scan.reference if scan else list(map(list, reference_stamp(plan["plates"])))
        if state.exists():
            old = json.loads(state.read_text())
            if old["score"]["bounds"] == box and old.get("reference") == reference:
                result.update(
                    delta={
                        k: round(v - old["score"][k], 2)
                        for k, v in score.items()
                        if isinstance(v, (float, int)) and old["score"].get(k) is not None
                    },
                    removed=changes(old["rows"], rows, limit),
                    added=changes(rows, old["rows"], limit),
                )
        pending = state.with_suffix(".tmp")
        pending.write_text(json.dumps(dict(score=score, rows=rows, reference=reference)))
        pending.replace(state)
        return result
