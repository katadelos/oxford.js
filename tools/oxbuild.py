"""One local compiler, short capture and publication locks, leased verification roots."""
from collections import deque
from contextlib import contextmanager
import fcntl
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
import uuid

import oxsnapshot as snap
from oxsession import CACHE, lock
from oxregister import atomic

POOL = CACHE / "builds"
STAGE = POOL / "compiler"
QUEUE = POOL / "requests"
NATIVE = (snap.RUNNER, snap.BAKER)
PHYSICAL = (*snap.WORLD, *NATIVE)
APPLE = (*PHYSICAL, snap.WASM, *snap.APPLE_WORLD)
PROJECT = (*snap.FRAMEWORK, snap.PROJECT)
PRODUCTS = {
    "simulation": NATIVE, "presentation": (snap.WASM,),
    "survey": ("dist/heatmap.html", "dist/oxford-city.json", "dist/.survey.json"),
    "world": PHYSICAL, "physical": PHYSICAL,
    "build": (*PHYSICAL, *snap.WEB, snap.WASM),
    "apple-world": APPLE, "apple-sim": snap.FRAMEWORK, "apple-project": PROJECT,
    "tvos": (*APPLE, *PROJECT), "mac": (*APPLE, *PROJECT, snap.MAC_APP),
}
TARGETS = {"simulation": "sim-native", "presentation": "sim-wasm",
           "physical": "world", "mac": "macos"}


@contextmanager
def compiler():
    """The child inherits the lock if a waiting terminal kills its coordinator."""
    POOL.mkdir(parents=True, exist_ok=True)
    with (POOL / "compiler.lock").open("a") as handle:
        fcntl.flock(handle, fcntl.LOCK_EX)
        yield handle.fileno()


def read(path, default=None):
    try:
        return json.loads(path.read_bytes())
    except FileNotFoundError:
        return default


def folder(number):
    if not isinstance(number, int) or number < 1:
        raise ValueError("Expected a positive generation number")
    return POOL / f"g{number}"


@contextmanager
def lease(number):
    """Never retire a generation in use by a verifier."""
    path = folder(number)
    try:
        handle = (path / "lease").open("rb")
    except FileNotFoundError:
        raise ValueError(f"Generation {number} is unavailable. See ./oxford build status") from None
    with handle:
        fcntl.flock(handle, fcntl.LOCK_SH)
        if not (path / "result.json").exists():
            raise ValueError(f"Generation {number} is incomplete or has expired")
        yield path / "root"


def generations():
    return sorted((int(d.name[1:]) for d in POOL.glob("g[0-9]*")
                   if d.name[1:].isdigit() and (d / "result.json").is_file()), reverse=True)


def retained(path):
    return read(path / "keepers.json", [])


def retire():
    # Keep recent integrations even if several stand-alone Wasm builds intervene.
    keep = set()
    pending = {item["result"]["generation"] for item in queued()
               if "result" in item and alive(item["pid"])}
    seen = set()
    for number in generations():
        path = folder(number)
        result = read(path / "result.json")
        products = set(result["products"])
        latest = products - seen
        seen.update(products)
        category = "city" if snap.RUNNER in result["products"] and "dist/world" in result["products"] else "library"
        if sum(1 for _, k in keep if k == category) < 3:
            keep.add((number, category))
            continue
        if latest or number in pending:
            continue
        with (path / "lease").open("rb") as handle:
            try:
                fcntl.flock(handle, fcntl.LOCK_EX | fcntl.LOCK_NB)
            except BlockingIOError:
                continue
            if retained(path):
                continue
            shutil.rmtree(path)


def changes(before, after):
    return sorted(k for k in before.keys() | after.keys() if before.get(k) != after.get(k))


def environment():
    env = os.environ.copy()
    for name in ("SCENE", "MAKEFLAGS", "MFLAGS", "MAKELEVEL", "OXFORD_WORKER",
                 "OXFORD_PINNED", "OXFORD_VERIFY_GENERATION", "CARGO_TARGET_DIR"):
        env.pop(name, None)
    env.update(OXFORD_FROZEN_BUILD="1", PYTHON=sys.executable, PYTHONDONTWRITEBYTECODE="1")
    return env


def context():
    from build import compiler_inputs
    return dict(compiler=compiler_inputs(STAGE), options=options(),
                packages={p: snap.signature(CACHE / p) for p in (
                    "node_modules/esbuild/package.json", "node_modules/playwright/package.json",
                    "node_modules/meshoptimizer/package.json") if (CACHE / p).is_file()})


def options():
    return {k: os.environ[k] for k in ("APPLE_ALL", "RUSTFLAGS", "CHROME", "RUSTUP_TOOLCHAIN",
                                      "CARGO_ENCODED_RUSTFLAGS", "DEVELOPER_DIR") if k in os.environ}


def queued():
    return [item for path in sorted(QUEUE.glob("*.json")) if (item := read(path))]


def alive(pid):
    try:
        os.kill(pid, 0)
    except ProcessLookupError:
        return False
    except PermissionError:
        # Sandboxed readers may not signal a compiler started outside their sandbox.
        pass
    return True


def affected(files, history):
    """Direct inputs changed since each product's last publication."""
    result = {}
    paths = {"geometry": "dist/world", "physical": "dist/world", "simulation": snap.RUNNER,
             "presentation": snap.WASM, "web": "dist/pages", "mac": snap.MAC_APP}
    for info in history:
        pending = [k for k, product in paths.items() if k not in result and product in info["products"]]
        if not pending:
            continue
        base = folder(info["generation"])
        old = read(base / "inputs.json")
        if not old:
            continue
        delta = changes(old, files)
        if "geometry" in pending:
            world = read(base / "root/dist/.world.json", {})
            geometry = set(world.get("dependencies", ())) | set(world.get("units", {}).get("sources", ()))
            physical = set(world.get("simulation", {}).get("inputs", ()))
            result["geometry"] = [k for k in delta if k in geometry or k in (
                "tools/build_assets.py", "tools/landscape/compile.mjs", "tools/landscape/compile.rs")]
            result["physical"] = [k for k in delta if k in physical or k.startswith((
                "sim/bake/", "sim/core/src/city.", "sim/core/src/city/", "sim/core/src/protocol."))]
        if "web" in pending:
            from build import build_inputs
            viewer = read(base / "root/dist/.viewer.json", {})
            result["web"] = sorted(build_inputs(dict.fromkeys(delta), viewer, "viewer").keys()
                                   - {k for k in delta if k.startswith("mac-native/")})
        for key in ("simulation", "presentation", "mac"):
            if key in pending:
                result[key] = sorted(relevant(dict.fromkeys(delta), key))
    return {k: v for k, v in result.items() if v}


def status():
    active = read(POOL / "active.json")
    if active and not alive(active["pid"]):
        active["status"] = "interrupted"
    pending = [i for i in queued() if "result" not in i and alive(i["pid"])
               and (not active or i["id"] not in active["tickets"])]
    history = []
    for n in generations():
        path = folder(n)
        info = read(path / "result.json")
        if info:
            keepers = retained(path)
            history.append(dict(info, pinned=bool(keepers), keepers=keepers))
    base = active or next((h for h in history if "dist/world" in h["products"]), history[0] if history else None)
    changed = []
    files_now = snap.inputs()
    if base and (files := read(folder(base["generation"]) / "inputs.json")):
        changed = changes(files, files_now)
    return dict(active=active, queued=pending, generations=history, changed=changed,
                comparedTo=base["generation"] if base else None, changedInputs=affected(files_now, history),
                lastFailure=read(POOL / "failure.json"))


def relevant(files, target):
    # Retain the whole authored scene for checks, even when it has no physical effect.
    # A standalone library has no scene consumers.
    if target in ("simulation", "presentation", "apple-sim"):
        files = {k: v for k, v in files.items() if k.startswith("sim/") or k in (
            "tools/sim-cargo", "tools/sim-protocol.py", "src/engine/simulation/protocol.js",
            "Makefile", "mac-native/apple.mk")}
    if target in ("physical", "world", "simulation"):
        return {k: v for k, v in files.items() if not k.startswith(("mac-native/", "sim/bridge/"))
                or k in ("sim/bridge/src/layout.rs", "sim/bridge/include/OxfordProtocol.h",
                         "mac-native/apple.mk")}
    if target == "survey":
        return {k: v for k, v in files.items() if not k.startswith(("mac-native/", "sim/"))}
    if target == "build":
        return {k: v for k, v in files.items() if not k.startswith("mac-native/") or k == "mac-native/apple.mk"}
    if target in ("presentation", "apple-sim"):
        return {k: v for k, v in files.items() if not k.startswith(("sim/bake/", "sim/cli/"))}
    return files


def reusable(target, files, config, required):
    products = PRODUCTS[target]
    # Only the current publication of every requested product can satisfy a new request.
    for n in generations():
        path = folder(n)
        info = read(path / "result.json")
        built = set(info["products"])
        if not set(products) <= built:
            continue
        old = read(path / "inputs.json")
        if (config == read(path / "context.json")
                and all(old.get(k) == v for k, v in required.items())
                and relevant(files, target) == relevant(old, target)
                and snap.current(path / "root", products)):
            return info


def check_private_imports(products, files):
    """Only run the viewer's linker early when a referenced file is still private."""
    if "dist/pages" not in products and "dist/apple/World" not in products:
        return
    from oxwork import worker_owners
    pending = {}
    for name, owner in worker_owners().items():
        for key in owner["files"]:
            if key.endswith(".js") and key not in files:
                pending.setdefault(key, []).append(name)
    if not pending:
        return
    # A reference in an unused module is harmless. Let the requested viewer's
    # own bundler decide what is reachable, with its normal aliases and plugins.
    names = {os.path.basename(key).encode() for key in pending}
    if not any(any(n in source for n in names) for source in (
            (STAGE / key).read_bytes() for key in files if key.endswith(".js")
            and key.startswith(("src/", "mac-native/tools/")))):
        return
    from oxsession import browser_env
    from build import BUNDLES
    with tempfile.TemporaryDirectory(dir=POOL) as tmp:
        if "dist/pages" in products:
            site = os.path.join(tmp, "pages")
            os.mkdir(site)
            cmd = ["node", "tools/build-city.cjs", site,
                   *("--skip=" + name for name in BUNDLES if name not in ("viewer.bin", "webgpu.bin"))]
        else:
            cmd = ["node", "-e", "require('./mac-native/tools/navigation.cjs').converter("
                   "require('esbuild'),require('node:path').resolve('.cache/oxford/node_modules'))"]
        proc = subprocess.run(cmd, cwd=STAGE, env=browser_env(), capture_output=True, text=True)
        if proc.returncode:
            owners = [f"{k} ({', '.join(v)})" for k, v in pending.items()
                      if os.path.basename(k) in proc.stderr]
            if owners:
                raise ValueError("Viewer needs private worker files: " + ", ".join(owners)
                                 + "\n" + proc.stderr[:1200])


def compile_target(target, descriptor):
    # Keep a short actionable diagnostic for callers that didn't run Make.
    tail = deque(maxlen=18)
    with subprocess.Popen(["make", TARGETS.get(target, target)], cwd=STAGE, env=environment(),
                          stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
                          errors="replace", pass_fds=(descriptor,)) as proc:
        for line in proc.stdout:
            sys.stderr.write(line)
            tail.append(line[:500])
    if proc.returncode:
        raise ValueError(f"{target} failed ({proc.returncode})\n" + "".join(tail).strip())


def run_build(target, batch, descriptor):
    products = PRODUCTS[target]
    with lock(snap.CITY_LOCK):
        files = snap.capture(STAGE)
    stale = [k for k, stamp in batch[0]["required"].items() if files.get(k) != stamp]
    if stale:
        raise ValueError("Applied files changed before capture: " + ", ".join(stale))
    batch[:] = [item for item in batch
                if all(files.get(k) == v for k, v in item["required"].items())]
    config = context()
    required = {k: v for i in batch for k, v in i["required"].items()}
    if info := reusable(target, files, config, required):
        return dict(info, reused=True)
    number = read(POOL / "counter.json", 0) + 1
    atomic(POOL / "counter.json", number)
    path = folder(number)
    path.mkdir()
    (path / "lease").touch()
    atomic(path / "inputs.json", files)
    atomic(path / "context.json", config)
    info = dict(generation=number, target=target, products=list(products),
                teams=sorted({item["team"] for item in batch}),
                workers=sorted({name for item in batch for name in item["jobs"]}))
    start = time.monotonic()
    atomic(POOL / "active.json", dict(info, pid=os.getpid(), tickets=[i["id"] for i in batch],
                                    status="building", started=time.time()))
    try:
        check_private_imports(products, files)
        snap.seed(STAGE, products)
        print(f"Oxford generation {number}: {target} ({', '.join(info['teams'])})", file=sys.stderr)
        compile_target(target, descriptor)
        actual = snap.inputs(STAGE)
        modified = [k for k in changes(files, actual) if k not in (
            "src/data/botanicHabitat.js", "src/data/crawleyHabitat.js")]
        if modified:
            raise ValueError("Compiler modified frozen sources: " + ", ".join(modified))
        snap.archive(STAGE, path / "root", actual, products)
        info.update(status="built", root=str(path / "root"), reused=False,
                    seconds=round(time.monotonic() - start, 2))
        snap.publish(path / "root", products)
        atomic(path / "result.json", info)
    except BaseException as exc:
        atomic(POOL / "failure.json", dict(info, status="blocked", error=str(exc)))
        shutil.rmtree(path)
        raise
    finally:
        (POOL / "active.json").unlink(missing_ok=True)
    retire()
    return info


def request(target="build", team=None, required=None, jobs=None):
    """Callers are their own queue runners. No daemon or abandoned build subprocess."""
    if target not in PRODUCTS:
        raise ValueError(f"Unknown build target {target}")
    QUEUE.mkdir(mode=0o700, parents=True, exist_ok=True)
    ticket = QUEUE / f"{os.getpid()}-{uuid.uuid4().hex}.json"
    name = team or os.environ.get("CODEX_THREAD_ID") or "checkout"
    item = dict(id=ticket.name, pid=os.getpid(), team=name, target=target,
                required=required or {}, jobs=jobs or [], requested=time.time(), options=options())
    atomic(ticket, item)
    try:
        with compiler() as descriptor:
            if abandoned := read(POOL / "active.json"):
                # Only the holder of compiler.lock can have a live generation.
                path = folder(abandoned["generation"])
                if path.exists() and not (path / "result.json").exists():
                    atomic(POOL / "failure.json", dict(abandoned, status="interrupted"))
                    shutil.rmtree(path)
                (POOL / "active.json").unlink(missing_ok=True)
            pending = read(ticket)
            if "error" in pending:
                raise ValueError(pending["error"])
            if not (result := pending.get("result")):
                # Every caller waits for its own revision. A compatible queued subset
                # can use this generation without starting another compiler.
                group = [item]
                for other in queued():
                    if not alive(other["pid"]):
                        (QUEUE / other["id"]).unlink(missing_ok=True)
                        continue
                    if other["id"] == item["id"] or "result" in other or "error" in other:
                        continue
                    if (other.get("options") == item["options"]
                            and set(PRODUCTS[other["target"]]) <= set(PRODUCTS[target])):
                        group.append(other)
                try:
                    result = run_build(target, group, descriptor)
                except (ValueError, OSError) as exc:
                    # A failed viewer may still have a perfectly good physical
                    # city. Only fail identical requests for the same capture.
                    for waiting in group[1:]:
                        dst = QUEUE / waiting["id"]
                        if (waiting["target"] == target and waiting["required"] == item["required"]
                                and dst.exists()):
                            atomic(dst, dict(waiting, error=str(exc)))
                    raise
                for waiting in group[1:]:
                    dst = QUEUE / waiting["id"]
                    if dst.exists():
                        atomic(dst, dict(waiting, result=dict(result, reused=True)))
            return dict(result, team=name)
    finally:
        ticket.unlink(missing_ok=True)


def parser(commands):
    cmd = commands.add_parser("build", help="request a shared frozen build or inspect the queue")
    actions = cmd.add_subparsers(dest="action", required=True)
    p = actions.add_parser("request", help="wait for matching compiled products")
    p.add_argument("--target", choices=tuple(PRODUCTS), default="build")
    p.add_argument("--team")
    p.add_argument("--worker", dest="requested_worker")
    actions.add_parser("status", help="show queued work, generations and subsequent edits")
    for action in ("keep", "release"):
        p = actions.add_parser(action, help="retain or release a generation across commands")
        p.add_argument("generation", type=int)
        p.add_argument("--team", help="retention owner, defaults to CODEX_THREAD_ID")


def manage(args):
    if args.action == "status":
        return status()
    if args.action in ("keep", "release"):
        with lease(args.generation) as root, lock(root.parent / "keepers.lock"):
            teams = set(retained(root.parent))
            name = args.team or os.environ.get("CODEX_THREAD_ID") or "checkout"
            if args.action == "keep":
                teams.add(name)
            else:
                teams.discard(name)
            atomic(root.parent / "keepers.json", sorted(teams))
            return dict(generation=args.generation, pinned=bool(teams), keepers=sorted(teams))
    worker = args.requested_worker or args.worker
    if worker:
        import oxworker
        return oxworker.request_applied(worker, args.target, args.team)
    return request(args.target, args.team)


if __name__ == "__main__":
    try:
        print(json.dumps(request(sys.argv[1])))
    except (ValueError, OSError, subprocess.SubprocessError) as exc:
        sys.exit(f"oxford build: {exc}")
