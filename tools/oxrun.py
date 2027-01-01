"""Observe or branch an offline run of the shared Oxford simulation."""
from decimal import Decimal, DecimalException
import json
import math
import os
from pathlib import Path
import subprocess
import tempfile

from oxsession import ROOT
from oxsnapshot import RUNNER as RUNNER_PATH

RUNNER = ROOT / RUNNER_PATH
WORLD_PATH = "dist/world/world.oxcity"
HZ = 60


def add_parser(commands):
    p = commands.add_parser("simulate", help="run a full city offline, inspect or branch a session")
    p.add_argument("--world", type=Path, help="compiled .oxcity file (default from make sim-world)")
    p.add_argument("--scenario", choices=("day", "morning-rush", "crossing"))
    p.add_argument("--weather", choices=("Clear", "Rain", "Snow"))
    p.add_argument("--start", type=int, metavar="TICK", help="absolute city tick, 60 per second")
    p.add_argument("--jump-minute", type=int, metavar="MINUTE", help="start a new timeline at a minute of day (0–1439), earlier times mean tomorrow")
    p.add_argument("--count", type=int, help="resident count")
    p.add_argument("--seed", type=int)
    p.add_argument("--seeds", type=int, help="run consecutive seeds in parallel")
    d = p.add_mutually_exclusive_group()
    d.add_argument("--ticks", type=int, help="duration in whole ticks (default 180 seconds)")
    d.add_argument("--seconds", help="duration in city seconds")
    d.add_argument("--hours", help="duration in city hours")
    d.add_argument("--inspect", action="store_true", help="observe without advancing and check pedestrian links within --at")
    p.add_argument("--until", metavar="EVENT", help="stop at this event or the duration limit")
    p.add_argument("--target", type=int, metavar="ID", help="only match this event subject")
    p.add_argument("--commands", type=Path, help="JSON Lines of commands with absolute ticks")
    p.add_argument("--save", type=Path, help="write a portable .oxsession")
    p.add_argument("--load", type=Path, help="read a portable .oxsession")
    branch = p.add_mutually_exclusive_group()
    branch.add_argument("--fork-tick", type=int, help="start a new branch at this saved tick")
    branch.add_argument("--seek-tick", type=int, help="inspect this saved tick without advancing")
    p.add_argument("--person", type=int, metavar="ID", help="inspect a resident and filter the trace")
    p.add_argument("--at", type=float, nargs=2, metavar=("EAST", "SOUTH"), help="observe a square in survey metres")
    p.add_argument("--span", type=float, help="width of the observation area in metres (default 32)")
    p.add_argument("--measure", action="store_true", help="sample progress, holds, contacts and stride across the run")
    p.add_argument("--trace", type=Path, help="write samples to a new JSON Lines file, filtered by --at or --person")
    p.add_argument("--plot", type=Path, help="north-up PNG of movements around --at, includes --measure")
    p.add_argument("--sample-every", type=int, metavar="TICKS", help="trace or measurement spacing (default 6 ticks)")
    p.add_argument("--profile", action="store_true", help="include tick time percentiles")
    p.add_argument("--limit", type=int, help="max events, poses and holds per report (default 20)")


def duration(args):
    if args.seconds is None and args.hours is None:
        return args.ticks
    try:
        ticks = Decimal(args.seconds if args.hours is None else args.hours) * (HZ if args.hours is None else HZ * 3600)
        if ticks.is_finite() and 0 <= ticks < 2**64 and ticks == int(ticks):
            return int(ticks)
    except DecimalException:
        pass
    raise ValueError("Duration must be a nonnegative whole number of 60 Hz ticks")


def compiled_city(root=ROOT):
    world, runner = root / WORLD_PATH, root / RUNNER_PATH
    if not world.is_file():
        raise ValueError("Missing compiled city dist/world/world.oxcity")
    if not runner.is_file() or not os.access(runner, os.X_OK):
        raise ValueError("Missing executable oxford-run for the compiled city")
    return runner, world


def scene_pair(name, generation):
    from oxscene import folder
    return folder(name) / "sim" / str(generation) / "compiled"


def ground_finishes(args):
    if (args.kind != ["finish"] or args.district or args.building or args.place or args.module
            or args.changed or args.compare or args.regressions):
        raise ValueError("Use lint --kind finish alone, optionally with --at or --bounds")
    bounds = args.bounds
    if args.at:
        x, z = args.at
        r = args.radius
        bounds = [x-r, z-r, x+r, z+r]
    if bounds and (not all(map(math.isfinite,bounds)) or bounds[2]<bounds[0] or bounds[3]<bounds[1]):
        raise ValueError("Choose ordered finite bounds or a nonnegative radius")
    pinned = os.environ.get("OXFORD_PINNED")
    root = Path(pinned)/"root" if pinned else ROOT
    if os.environ.get("OXFORD_WORKER_JOB"):
        from oxworker import BASE
        outlines = BASE / "outlines.bin"
    else:
        world = root / "dist/world"
        manifest = world / "manifest.json"
        outlines = world / json.loads(manifest.read_bytes())["files"]["outlines.bin"] if manifest.is_file() else None
    request = json.dumps(dict(bounds=bounds, at=args.at, outlines=str(outlines) if outlines else None), allow_nan=False)
    result = json.loads(subprocess.check_output(["node", ROOT/"tools/oxground.mjs", request], cwd=root))
    result["count"] = len(result["issues"])
    result["gapCount"] = len(result["gaps"])
    if not args.full:
        result["issues"] = result["issues"][:args.limit]
        result["gaps"] = result["gaps"][:args.limit]
    return result


def walking(config):
    from oxresident import pedestrian_bounds, queries_for, send
    queries = queries_for(config)
    reply = send(compiled=compiled_city(), routes=queries, patch={}, bounds=pedestrian_bounds(config))
    return dict(reply["result"], reader=reply["pid"], bounds=config["bounds"], delta={})


def world_for(args):
    world = getattr(args, "world", None)
    if os.environ.get("OXFORD_VERIFY_GENERATION"):
        return *compiled_city(), None
    if getattr(args,"worker_job",None):
        from oxworker import BASE
        if world:
            raise ValueError("Workers use their team's compiled world")
        return BASE / "oxford-run", BASE / "world.oxcity", None
    if args.scene:
        if world:
            raise ValueError("Choose either --scene or --world")
        import oxscene
        with oxscene.pinned(args.scene) as scene:
            generation = scene["generation"]
            pair = scene_pair(args.scene, generation)
            runner, world = pair / "oxford-run", pair / "world.oxcity"
            if not world.is_file() or not runner.is_file() or not os.access(runner, os.X_OK):
                raise ValueError(f"Bake scene generation {generation} with make sim-world SCENE={args.scene}")
            return runner, world, generation
    return RUNNER, world or ROOT / WORLD_PATH, None


def invoke(args, cmd):
    if getattr(args,"worker_job",None):
        from oxresident import run
        return run(args.worker_job,cmd)
    if os.environ.get("OXFORD_VERIFY_GENERATION") and "--inspect" in cmd and "--at" in cmd:
        from oxresident import run
        return run(None, cmd, compiled=compiled_city())
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode:
        raise RuntimeError(proc.stderr.strip() or f"oxford-run exited with status {proc.returncode}")
    return json.loads(proc.stdout)


def doorways(args):
    if args.kind != ["doorway"] or any((args.place, args.district, args.module, args.changed,
                                        args.compare, args.regressions, args.queue)):
        raise ValueError("Use --kind doorway with --building, --at or --bounds on the compiled city")
    if args.limit < 0 or args.radius < 0:
        raise ValueError("Radius and limit must be nonnegative")
    bounds = args.bounds
    if args.at:
        x, z = args.at
        r = args.radius
        bounds = [x-r, z-r, x+r, z+r]
    if bounds and (not all(map(math.isfinite, bounds)) or bounds[0] > bounds[2] or bounds[1] > bounds[3]):
        raise ValueError("Use finite bounds in west, north, east, south order")
    runner, world, generation = world_for(args)
    if not runner.is_file():
        raise ValueError("Build the native runner with make sim-native")
    report = invoke(args,[str(runner), "--world", str(world), "--doorways"])
    if generation is not None:
        report.update(scene=args.scene, sceneGeneration=generation)
    groups = {"blocked": [], "offsetOnly": [], "missingGround": [], "passed": []}
    for row in report["results"]:
        x, z = row["at"]
        if bounds and not (bounds[0] <= x <= bounds[2] and bounds[1] <= z <= bounds[3]):
            continue
        if args.building and row["kind"] != args.building and not row["kind"].startswith(args.building + "/"):
            continue
        if not args.full and "paths" in row:
            row["centre"] = row.pop("paths")[0]
        groups[row["status"]].append(row)
    issues = groups["blocked"] + groups["offsetOnly"] + groups["missingGround"]
    report.update({group: len(rows) for group, rows in groups.items()})
    report.update(tested=len(issues)+report["passed"], issues=len(issues),
                  results=(issues + (groups["passed"] if args.full else []))[:args.limit])
    return report


def simulate(args):
    runner, world, generation = world_for(args)
    if not runner.is_file():
        raise ValueError("Build the native runner with make sim-world")
    if args.target is not None and not args.until:
        raise ValueError("--target requires --until")
    if args.span is not None and not args.at:
        raise ValueError("--span requires --at")
    if args.plot and (not args.at or args.plot.suffix.lower() != ".png"):
        raise ValueError("Use --at EAST SOUTH and --plot FILE.png")
    if args.seek_tick is not None and duration(args) is not None:
        raise ValueError("Use --fork-tick to advance from a saved tick")
    if args.measure or args.plot:
        if not (args.person or args.at):
            raise ValueError("Choose --at or --person for measurements")
        if args.plot:
            import PIL.Image  # fail before running or writing the session
            args.plot.parent.mkdir(parents=True, exist_ok=True)
    paths = [p.resolve() for p in (world, args.commands, args.load) if p]
    for path in (args.trace, args.save, args.plot):
        if path:
            if any(path.resolve() == p or path.exists() and p.exists() and path.samefile(p) for p in paths):
                raise ValueError(f"Input and output paths conflict at {path}")
            paths.append(path.resolve())
    cmd = [str(runner), "--world", str(world)]
    for name in ("scenario", "weather", "start", "count", "seed", "seeds", "until", "target", "commands",
                 "save", "load", "fork_tick", "seek_tick", "jump_minute", "person", "span", "sample_every", "limit"):
        value = getattr(args, name)
        if value is not None:
            cmd.extend(["--" + name.replace("_", "-"), str(value)])
    if args.at:
        cmd.extend(["--at", *map(str, args.at)])
    if args.profile:
        cmd.append("--profile")
    if args.inspect:
        cmd.append("--inspect")
    ticks = duration(args)
    if ticks is not None:
        cmd.extend(["--ticks", str(ticks)])

    with tempfile.TemporaryDirectory(prefix="oxford-run-") as scratch:
        trace = args.trace
        if args.measure or args.plot:
            trace = trace or Path(scratch) / "samples.jsonl"
        if trace:
            cmd.extend(["--trace", str(trace)])
        result = invoke(args,cmd)
        for row in result if isinstance(result, list) else [result]:
            area = row.pop("area", {})
            if generation is not None:
                row.update(scene=args.scene, sceneGeneration=generation)
            if args.trace:
                row["trace"] = str(args.trace)
            if args.save:
                row["save"] = str(args.save)
            if args.measure or args.plot:
                row["measurements"] = measure(trace, args, area)
                if args.plot:
                    row["plot"] = str(args.plot)
        return result


class PathPlot:
    """Draw one segment at a time so plot memory is independent of run length."""

    def __init__(self, at, span, area):
        from PIL import Image, ImageDraw, ImageFont

        self.at = at
        self.scale = 960 / (span * 1000)
        self.image = Image.new("RGB", (960, 1008), "#f9f5ec")
        self.draw = ImageDraw.Draw(self.image, "RGBA")
        self.font = ImageFont.load_default(size=14)
        for name, colour in (("road", "#d5d7cd"), ("walk", "#e8e2d4")):
            for x, z, u, v, w in area.get(name, ()):
                width = max(1, round(w * self.scale))
                a, b = self.xy(x, z), self.xy(u, v)
                self.draw.line((a, b), colour, width)
                for pt in (a, b):
                    self.dot(pt, width / 2, colour)
        for x, z in area.get("doors", ()):
            self.dot(self.xy(x, z), 3, "#58564e")
        self.lamps = area.get("lamps", ())
        self.legend = f"North up   {span:g} m across   E {at[0]:g}   S {at[1]:g}"

    def xy(self, x, z):
        return (480 + (x - 1000 * self.at[0]) * self.scale,
                480 + (z - 1000 * self.at[1]) * self.scale)

    def dot(self, point, radius, fill, outline=None):
        x, y = point
        self.draw.ellipse((x - radius, y - radius, x + radius, y + radius), fill, outline)

    def segment(self, start, end, person):
        if start != end:
            self.draw.line((self.xy(*start), self.xy(*end)),
                           "#036e73ab" if person else "#8b514581", 2 if person else 3)

    def save(self, path, holds):
        for x, z, radius in self.lamps:
            self.dot(self.xy(x, z), max(4, round(radius * self.scale)), "#ffd165", "#784d0d")
        for _, x, z in holds:
            self.dot(self.xy(x, z), 5, "#be352f", "#ffffff")
        self.draw.rectangle((0, 960, 960, 1008), fill="#fbfaf7")
        self.draw.text((16, 976), self.legend, fill="#353e3d", font=self.font)
        for i, (what, colour) in enumerate((("Walkers", "#036e73"), ("Traffic", "#8b5145"),
                                            ("Held 15s", "#be352f"), ("Doors", "#58564e"), ("Lamps", "#cf9122"))):
            x = 478 + i * 97
            self.dot((x, 983), 4, colour)
            self.draw.text((x + 9, 976), what, fill="#353e3d", font=self.font)
        self.image.save(path)


def measure(trace, args, area):
    # A hold lasts until the traveller gets a metre away. Tiny back-and-forth
    # movements must not hide a queue, nor should leaving the window count.
    plot = PathPlot(args.at, args.span or 32, area) if args.plot else None
    seen = {"pedestrians": set(), "traffic": set()}
    moved = set()
    worst = {}
    peak = dict.fromkeys(seen, 0)
    prior = {}
    ticks = count = waiting = close = sideways = abrupt = stride = 0
    last = None
    with trace.open() as lines:
        for line in lines:
            frame = json.loads(line)
            now = frame["tick"]
            dt = now - last if last is not None else 0
            last = now
            count += 1
            current, cells = {}, {}
            held = dict.fromkeys(seen, 0)
            for p in frame["poses"]:
                if p["kind"] not in (1, 2, 3):
                    continue
                person = p["kind"] == 1
                kind = "pedestrians" if person else "traffic"
                key = (kind, p["id"])
                seen[kind].add(key)
                x, z = p["x"], p["z"]
                old, origin, since = prior.get(key, (None, (x, z), now))
                if old is not None:
                    if plot:
                        plot.segment((old["x"], old["z"]), (x, z), person)
                    if (x - origin[0])**2 + (z - origin[1])**2 >= 1_000_000:
                        moved.add(key)
                        origin, since = (x, z), now
                    elif now - since >= 15 * HZ:
                        held[kind] += 1
                        if key not in worst or now - since > worst[key][0]:
                            worst[key] = (now - since, x, z)
                    if person:
                        ticks += dt
                        if old["flags"] & 1:
                            waiting += dt
                        if old["speed"] >= 500:
                            stride += dt
                            u, v = old["dx"], old["dz"]
                            if abs((x - old["x"]) * v - (z - old["z"]) * u) * HZ > dt * 450 * 1_000_000:
                                sideways += dt
                            if dt * 2.8 < math.pi * HZ and (u * p["dx"] + v * p["dz"]) < 1e12 * math.cos(2.8 * dt / HZ):
                                abrupt += dt
                if person:
                    i, j = x // 560, z // 560
                    for col in range(i - 1, i + 2):
                        for row in range(j - 1, j + 2):
                            for q in cells.get((col, row), ()):
                                if abs(p["y"] - q["y"]) < 600 and (x - q["x"])**2 + (z - q["z"])**2 < 560**2:
                                    close += 1
                    cells.setdefault((i, j), []).append(p)
                current[key] = (p, origin, since)
            prior = current
            for kind, value in held.items():
                peak[kind] = max(peak[kind], value)
    if plot:
        plot.save(args.plot, worst.values())
    report = {"samples": count}
    for kind, keys in seen.items():
        holds = sorted((key for key in keys if key in worst), key=lambda k: (-worst[k][0], k))
        longest = [{"id": key[1], "seconds": round(worst[key][0] / HZ, 3),
                    "at": [p / 1000 for p in worst[key][1:]]}
                   for key in holds[:args.limit if args.limit is not None else 20]]
        report[kind] = dict(seen=len(keys), moving=len(keys & moved), held=len(holds), peakHeld=peak[kind], longest=longest)
    report["pedestrians"].update(observedSeconds=round(ticks / HZ, 3), waitingSeconds=round(waiting / HZ, 3),
                                 closePairSamples=close, movingSeconds=round(stride / HZ, 3),
                                 sidewaysSeconds=round(sideways / HZ, 3), abruptTurnSeconds=round(abrupt / HZ, 3))
    return report
