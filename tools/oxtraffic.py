"""Edit and replay traffic rules on the last baked physical city."""
import argparse
import json
import os
from pathlib import Path
import re
import shutil
import socket
import subprocess
import tempfile
import time

from oxsession import CACHE, ROOT, lock

LAB = CACHE / "traffic"
SOCKET = LAB / "runner.sock"
CASES = LAB / "cases"
RUNNER = CACHE / "cargo-target/traffic/oxford-run"
RULES = ROOT / "sim/core/src/traffic/rules.json"


def name(value):
    if not re.fullmatch("[A-Za-z0-9_-]{1,48}", value):
        raise argparse.ArgumentTypeError("Use 1–48 letters, numbers, _ or -")
    return value


def add_parser(commands):
    p = commands.add_parser("traffic", help="record and replay traffic on a warm city")
    actions = p.add_subparsers(dest="op", required=True)
    for op, help_text in {
        "record": "replace a named recording, retaining the start and the last 30 seconds",
        "inspect": "explain a decision, queue and nearby street at the cursor",
        "status": "show checkpoints, counts and incident histories",
        "rewind": "move the cursor within a recording",
        "replay": "run current rules from the cursor without changing it",
        "branch": "copy a recording with an independent cursor",
        "explore": "rank frequent incidents over successive seeds",
        "street": "inspect turn and passing room at survey coordinates",
        "close": "discard a local recording",
        "stop": "release the warm city and keep recordings",
    }.items():
        a = actions.add_parser(op, help=help_text)
        if op == "stop":
            continue
        if op not in ("explore", "street"):
            a.add_argument("--session", default="default", type=name)
        if op == "branch":
            a.add_argument("destination", type=name)
        if op in ("branch", "close"):
            continue
        a.add_argument("--world", type=Path, help="city to record, defaults to the latest bake")
        if op == "inspect":
            a.add_argument("target", type=int, nargs="?", default=0)
        if op in ("record", "status", "replay", "rewind"):
            a.add_argument("--target", type=int, default=0)
        if op in ("record", "explore", "replay"):
            a.add_argument("--seconds", type=int, default=15 if op == "replay" else 90)
            a.add_argument("--set", action="append", default=[], metavar="KEY=VALUE",
                           help="override a rules.json value for this run")
        if op in ("record", "explore"):
            for field in ("start", "seed", "count"):
                a.add_argument("--" + field, type=int)
            a.add_argument("--weather", choices=["Clear", "Rain", "Snow"])
            a.add_argument("--scenario", choices=["day", "morning-rush", "crossing"])
            a.add_argument("--commands", type=Path, help="simulation commands in JSONL")
        if op == "record":
            a.add_argument("--until", help="stop on incident, no_progress, held, deadlock or another event")
            a.add_argument("--load", type=Path, help="start from a matching gameplay session")
            a.add_argument("--from-tick", type=int, help="seek within --load, retaining later inputs")
        if op == "explore":
            a.add_argument("--seeds", type=int, choices=range(1,65), default=3, metavar="1..64")
        if op in ("inspect", "replay", "street"):
            a.add_argument("--at", nargs=2, type=float, required=op == "street", metavar=("EAST", "SOUTH"),
                           help="survey metres, restrict replay to live decisions near this street")
            if op != "street":
                a.add_argument("--radius", type=int, default=50, help="metres")
        if op in ("rewind", "inspect", "replay"):
            group = a.add_mutually_exclusive_group(required=op == "rewind")
            group.add_argument("--tick", type=int)
            if op == "rewind":
                group.add_argument("--before-conflict", type=int, metavar="SECONDS")
        if op == "replay":
            a.add_argument("--watch", action="store_true", help="print a new comparison when a rule or Rust source changes")
            a.add_argument("--compare", action="store_true", help="also run the recorded rules on this solver")


def request(args):
    q = {k: v for k, v in vars(args).items() if v is not None and k in (
        "op", "target", "until", "tick", "seconds", "seeds", "compare", "from_tick")}
    q["session"] = getattr(args, "session", "default")
    config = {k: v for k,v in vars(args).items() if v is not None and k in (
        "seed", "start", "scenario", "weather", "count")}
    if config.get("scenario") == "crossing":
        config.setdefault("start", 0)
        config.setdefault("count", 0)
    elif config.get("scenario") == "morning-rush":
        config.setdefault("count", 100000)
    q["config"] = config
    if getattr(args, "load", None):
        if config:
            raise ValueError("A gameplay recording supplies its own configuration")
        q["load"] = str(args.load.resolve(strict=True))
    elif "from_tick" in q:
        raise ValueError("--from-tick needs --load")
    if getattr(args, "commands", None):
        q["commands"] = [json.loads(s) for s in args.commands.read_text().splitlines() if s.strip()]
    if getattr(args, "before_conflict", None) is not None:
        q["before"] = args.before_conflict
    if getattr(args, "at", None):
        radius = getattr(args, "radius", 50)
        if not 1 <= radius <= 1000 or not all(abs(x) <= 100000 for x in args.at):
            raise ValueError("Use survey coordinates and a radius of 1 to 1000 metres")
        q["at"] = [round(x * 1000) for x in args.at]
        q["radius"] = radius * 1000
    rules = json.loads(RULES.read_text())
    for item in getattr(args, "set", []):
        key, sep, value = item.partition("=")
        if not sep or key not in rules:
            raise ValueError(f"Expected a rules.json key and integer value, got {item}")
        rules[key] = int(value)
    q["rules"] = rules
    return q


def stamp(path):
    st = path.stat()
    return [str(path), st.st_size, st.st_mtime_ns]


def sources():
    sim = ROOT / "sim"
    files = [sim / "Cargo.toml", sim / "Cargo.lock", sim / "core/build.rs", sim / "protocol.json",
             ROOT / "tools/sim-protocol.py", ROOT / "tools/sim-cargo"]
    for crate in ("cli", "core"):
        files.append(sim / crate / "Cargo.toml")
        files.extend(sorted((sim / crate / "src").rglob("*.rs")))
    return [stamp(p) for p in files]


def connect():
    s = socket.socket(socket.AF_UNIX)
    try:
        s.connect(str(SOCKET))
        return s
    except (FileNotFoundError, ConnectionRefusedError):
        s.close()
        return None


def exchange(s, data):
    with s:
        s.sendall(data + b"\n")
        with s.makefile("rb") as stream:
            line = stream.readline()
        if not line:
            raise RuntimeError(f"Traffic host disconnected. See {LAB / 'runner.log'}")
        response = json.loads(line)
        if "error" in response:
            raise ValueError(response["error"])
        result = response.pop("result")
        return {**response, **result}


def stop():
    s = connect()
    result = exchange(s, b"stop") if s else {"stopped": False}
    SOCKET.unlink(missing_ok=True)
    return result


def world_path(args):
    if args.world:
        return args.world.resolve(strict=True)
    if args.op in ("record", "explore", "street"):
        return ROOT / "dist/world/world.oxcity"
    city = CASES / args.session / "world.oxcity"
    if not city.is_file():
        raise ValueError(f"Record a traffic session named {args.session} first")
    return city


def world_stamp(world):
    st = world.stat()
    return [st.st_dev, st.st_ino, st.st_size, st.st_mtime_ns]


def host(world, importing):
    revision = LAB / "revision.json"
    old = json.loads(revision.read_text()) if revision.exists() else {}
    current = {"world": world_stamp(world), "sources": sources()}
    compiled = 0
    # A gameplay import requires the exact production fingerprint. For an
    # ordinary experiment the daemon reads the current rules on every request.
    if (not RUNNER.exists() or old.get("sources") != current["sources"]
            or old.get("binary") != stamp(RUNNER) or importing and old.get("rules") != stamp(RULES)):
        began = time.monotonic()
        build = subprocess.run([ROOT / "tools/sim-cargo", "build", "--offline", "--locked",
                                "-p", "oxford-run", "--profile", "traffic"], cwd=ROOT,
                               capture_output=True, text=True)
        if build.returncode:
            raise RuntimeError(build.stderr.strip())
        compiled = round((time.monotonic() - began)*1000)
        current["rules"] = stamp(RULES)
    else:
        current["rules"] = old["rules"]
    current["binary"] = stamp(RUNNER)
    if old == current:
        s = connect()
        if s:
            return s, compiled
    stop()
    log = LAB / "runner.log"
    with log.open("wb") as out:
        proc = subprocess.Popen([RUNNER, "--traffic", SOCKET, world, CASES], cwd=ROOT,
                                stdin=subprocess.DEVNULL, stdout=out, stderr=out, start_new_session=True)
    deadline = time.monotonic() + 45
    while time.monotonic() < deadline:
        s = connect()
        if s:
            revision.write_text(json.dumps(current))
            return s, compiled
        if proc.poll() is not None:
            raise RuntimeError(f"Traffic host failed. {log.read_text()[-1200:]}")
        time.sleep(.02)
    raise RuntimeError(f"Timed out loading {world}. See {log}")


def run(args):
    if not getattr(args, "watch", False):
        return once(args)
    # Keep the first reference in the watcher, including across a Rust
    # rebuild. A restored recording or a moved cursor starts a new pair.
    last = reference = None
    manifest = CASES / args.session / "case.json"
    try:
        while True:
            try:
                token = [world_stamp(world_path(args)), stamp(manifest)]
                revision = [token, stamp(RULES), sources()]
                if revision != last:
                    if last is None or token != last[0]:
                        reference = None
                    last = revision
                    args.compare = reference is None
                    data = once(args)
                    if reference is None:
                        reference = (data["before"], data["recordedRules"])
                    before, rules = reference
                    after = data["after"]
                    changed = next((dict(before=a, after=b)
                                    for a,b in zip(before["timeline"], after["timeline"]) if a != b), None)
                    print(json.dumps(dict(
                        elapsedMs=data["elapsedMs"], compileMs=data["compileMs"], target=data["target"],
                        changed={k: v for k, v in data["rules"].items() if v != rules[k]},
                        firstChangedSample=changed, before=before["counts"],
                        after=after["counts"], cause=after["decision"].get("cause"),
                        root=after["decision"].get("root"))), flush=True)
            except (ValueError, RuntimeError, OSError) as error:
                if last is None:
                    raise
                print(json.dumps({"error": str(error)}), flush=True)
            time.sleep(.15)
    except KeyboardInterrupt:
        return {"stoppedWatching": args.session}


def once(args):
    start = time.monotonic()
    LAB.mkdir(parents=True, exist_ok=True, mode=0o700)
    with lock(LAB / "host.lock"):
        if args.op == "stop":
            return stop()
        CASES.mkdir(exist_ok=True)
        path = CASES / getattr(args, "session", "default")
        if args.op in ("branch", "close"):
            if not (path / "case.json").is_file():
                raise ValueError(f"No recording named {args.session}")
            if args.op == "close":
                shutil.rmtree(path)
                return {"closed": args.session}
            # The native writer replaces the manifest atomically. Checkpoints
            # are immutable, so each branch only costs a directory and links.
            target = CASES / args.destination
            if target.exists():
                raise ValueError(f"Recording {args.destination} already exists")
            shutil.copytree(path, target, copy_function=os.link)
            return {"session": args.destination, "source": args.session}
        q = request(args)
        world = world_path(args)
        if args.op == "record":
            # Keep the previous recording intact if a simulation fails.
            with tempfile.TemporaryDirectory(prefix="rec_", dir=CASES) as folder:
                temporary = Path(folder)
                # A shared build may publish a new world during the
                # recording. Keep a link to this immutable city until the
                # final branch closes, independent of generation rotation.
                city = temporary / "world.oxcity"
                if world.stat().st_dev == temporary.stat().st_dev:
                    os.link(world, city)
                else:
                    shutil.copyfile(world, city)
                s, compiled = host(city, "load" in q)
                q["session"] = temporary.name
                result = exchange(s, json.dumps(q).encode())
                if path.exists():
                    path.rename(temporary.with_name(temporary.name + "_old"))
                temporary.rename(path)
                previous = temporary.with_name(temporary.name + "_old")
                if previous.exists():
                    shutil.rmtree(previous)
        else:
            s, compiled = host(world, False)
            result = exchange(s, json.dumps(q).encode())
        return {**result, "session": getattr(args, "session", None), "compileMs": compiled,
                "elapsedMs": round((time.monotonic() - start)*1000)}
