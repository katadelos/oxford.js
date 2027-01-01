"""Stream a bounded walking delta to the team's single native city reader."""
from collections import Counter
import gzip
import json
import os
from pathlib import Path
import socket
import subprocess
import time

from oxboards import atomic
from oxsession import ROOT, lock
from oxselection import key
from oxworker import BASE, POOL, project, read

ADDRESS = POOL / "city.sock"
if os.environ.get("OXFORD_VERIFY_GENERATION"):
    ADDRESS = ADDRESS.relative_to(ROOT)


def stop():
    with lock(POOL / "native.lock"), socket.socket(socket.AF_UNIX) as client:
        try:
            client.connect(str(ADDRESS))
            client.sendall(b'"stop"\n')
            client.recv(1)
        except (FileNotFoundError, ConnectionRefusedError):
            pass
        ADDRESS.unlink(missing_ok=True)


def send(*, compiled=None, **params):
    data = json.dumps(params, separators=(",", ":"), allow_nan=False).encode() + b"\n"
    if len(data) >= 16 << 20:
        raise ValueError("Choose a smaller physical edit or integrate the city")
    with lock(POOL / "native.lock"), socket.socket(socket.AF_UNIX) as client:
        client.settimeout(300)
        try:
            client.connect(str(ADDRESS))
        except (FileNotFoundError, ConnectionRefusedError):
            ADDRESS.unlink(missing_ok=True)
            with (POOL / "native.log").open("w") as log:
                runner, world = compiled or (BASE / "oxford-run", BASE / "world.oxcity")
                proc = subprocess.Popen([runner, "--resident", ADDRESS, world],
                                        cwd=ROOT, start_new_session=True, stdin=subprocess.DEVNULL,
                                        stdout=log, stderr=log)
            for _ in range(300):
                if proc.poll() is not None:
                    raise RuntimeError((POOL/"native.log").read_text()[-1000:])
                if ADDRESS.exists():
                    client.connect(str(ADDRESS))
                    break
                time.sleep(.05)
            else:
                raise RuntimeError("City reader failed to start")
        client.sendall(data)
        line = client.makefile("rb").readline()
        if not line:
            raise RuntimeError("City reader exited. Check " + str(POOL / "native.log"))
        result = json.loads(line)
        if "error" in result:
            raise ValueError(result["error"])
        return result


def delta(before, after):
    def records(rows):
        return Counter(json.dumps(r, separators=(",", ":")) for r in rows)
    patch = {}
    for name, out, add in (("solids","remove","add"), ("fittings","fittings_out","add"), ("decks","decks_out","decks_in"),
                           ("doors","doors_out","doors_in")):
        a, b = records(before[name]), records(after[name])
        if a != b:
            patch[out] = list(map(json.loads,(a-b).elements()))
            patch.setdefault(add, []).extend(map(json.loads,(b-a).elements()))
    old, new = ({(x,z): (y,bare) for x,z,y,bare in view["levels"]} for view in (before,after))
    levels = []
    for point in sorted(old.keys() | new.keys()):
        a, b = old.get(point), new.get(point)
        if a != b:
            levels.append([*point, b[0] if b else a[1]])
    if levels:
        patch["levels"] = levels
    return patch


def pedestrian_bounds(request):
    return [round(v*1000) for v in request["bounds"]]


def queries_for(request):
    routes = [{"points": p} for p in request["paths"]] + request["floorPaths"]
    def mm(point):
        if abs(point)>100000:
            raise ValueError("Outside the city survey")
        return round(point*1000)
    return [dict(points=[[mm(x),mm(z)] for x,z in r["points"]],
                 feet=mm(r["feet"]) if "feet" in r else None) for r in routes]


def measure(session, request):
    job, slot = (Path(os.environ[k]) for k in ("OXFORD_WORKER_JOB", "OXFORD_PINNED"))
    revision = read(job/"revision.json")
    queries = queries_for(request)
    selection = request["selection"]
    units = selection["units"]
    coverage = selection["coverage"]
    if coverage.get("outsideBuilders"):
        raise ValueError("Include the affected builders in one walking check. Outside the selection: " +
                         ", ".join(coverage["outsideBuilders"]))
    stamp = key(revision, request["bounds"], units, selection.get("calls"), queries, request["touch"])
    path = job / "walking.json.gz"
    cached = json.loads(gzip.decompress(path.read_bytes())) if path.exists() else {}
    patch = {}
    hit = cached.get("stamp") == stamp
    if hit:
        patch = cached["patch"]
    else:
        links = send(bounds=pedestrian_bounds(request), geometry=True)["result"] if revision else []
        req = dict(request, action="streetPhysics", paths=request["paths"] + links)
        prior = [u for u in units if list(u) not in coverage.get("newBuilders", [])]
        if revision and (prior or selection.get("infill")):
            project(slot, job, {})
            try:
                before = session.command("dev", **dict(req, selection=dict(selection, units=prior)))
            finally:
                project(slot, job, revision)
        else:
            before = dict(solids=[], fittings=[], doors=[], decks=[], levels=[])
        after = session.command("dev", **req)
        if revision:
            patch = delta(before, after)
    reply = send(routes=queries, patch=patch, bounds=pedestrian_bounds(request))
    # Keep only the current compact edit for subsequent simulate and doorway
    # calls, including after the native host's idle timeout.
    if not hit:
        cached = dict(stamp=stamp, revision=revision, bounds=request["bounds"], builders=units, patch=patch,
                      finishes=after["finishes"])
        atomic(path, gzip.compress(json.dumps(cached,separators=(",",":")).encode(), compresslevel=1, mtime=0))
    return dict(reply["result"], reader=reply["pid"], delta={k:len(v) for k,v in patch.items()},
                bounds=request["bounds"], builders=units, cached=hit, finishes=cached["finishes"])


def run(job, cmd, *, compiled=None):
    revision = read(job/"revision.json") if job else None
    patch = {}
    context = {}
    if revision:
        path = job/"walking.json.gz"
        snapshot = json.loads(gzip.decompress(path.read_bytes())) if path.exists() else {}
        if snapshot.get("revision") != revision:
            raise ValueError("Run worker street --numeric with the affected builders and bounds for this revision first")
        context = dict(bounds=snapshot["bounds"], builders=snapshot["builders"])
        patch = snapshot["patch"]
    for i, key in enumerate(cmd):
        if key in ("--save","--load","--trace","--commands"):
            cmd[i+1] = str(Path(cmd[i+1]).resolve())
    reply = send(args=cmd[1:], patch=patch, compiled=compiled)
    result = reply["result"]
    for row in result if isinstance(result,list) else [result]:
        row["walking"] = dict(context, reader=reply["pid"], delta={k:len(v) for k,v in patch.items()})
    return result
