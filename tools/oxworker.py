"""Private model edits over one frozen city and a bounded pool of warm workshops."""
from contextlib import contextmanager, ExitStack
import ctypes
import fcntl
import filecmp
import json
import os
from pathlib import Path
import re
import shutil
import stat
import subprocess
import sys
import tempfile
import time

import oxscene
import oxwork
from oxboards import atomic
from oxsession import CACHE, ROOT, Session, lock
from oxsnapshot import CITY_LOCK

POOL = CACHE / "workers"
BASE = POOL / "base"
JOBS = POOL / "jobs"
SLOTS = [POOL / "a", POOL / "b"]


def parser(commands):
    p = commands.add_parser("worker", help="private edits and pooled checks against one compiled city")
    actions = p.add_subparsers(dest="action", required=True)
    for action, help_text in (
        ("open", "open or extend an author's private edit directory"),
        ("submit", "validate and queue a local revision for integration"),
        ("status", "show jobs, changed paths and available workshop capacity"),
        ("integrate", "apply ready files and request a build, or retry applied files"),
        ("verify", "sign off your checks on a built worker revision"),
        ("close", "remove a finished job and its inspection cache"),
        ("stop", "release idle browsers and city reader while keeping edits"),
    ):
        arg = actions.add_parser(action, help=help_text)
        if action in ("open", "submit", "close", "verify"):
            arg.add_argument("name")
            arg.add_argument("--thread", help="author thread (defaults to CODEX_THREAD_ID)")
        if action == "verify":
            arg.add_argument("--generation", type=int, required=True, metavar="N")
        if action == "open":
            arg.add_argument("files", nargs="*", help="inputs to edit, relative to the checkout")
            arg.add_argument("--note", help="describe what you are changing for other authors")
        if action == "integrate":
            arg.add_argument("--apply-only", action="store_true", help="leave applied files awaiting a build")
            arg.add_argument("--target", choices=("physical", "world", "build"), default="build")
        if action == "close":
            arg.add_argument("--discard", action="store_true", help="discard this worker's unpublished edits")


def job_for(name):
    if not re.fullmatch(r"[a-zA-Z0-9_-]{1,24}", name):
        raise ValueError("Choose a worker name with 1–24 letters, digits, underscores or hyphens")
    return JOBS / name


def read(path, default=None):
    return json.loads(path.read_bytes()) if path.is_file() else default


def save(path, value):
    atomic(path, json.dumps(value, separators=(",", ":"), allow_nan=False).encode())


def same(a, b):
    return a.is_file() and b.is_file() and filecmp.cmp(a, b, shallow=False)


def edits(job):
    folder = job / "edit"
    if not folder.is_dir():
        raise ValueError("Open the worker first with ./oxford worker open " + job.name)
    result = {}
    for p in folder.rglob("*"):
        if p.is_symlink():
            raise ValueError("Symlink in worker edit directory")
        if p.is_file() and p.name != ".DS_Store":
            name = oxscene.source(str(p.relative_to(folder)), folder)
            if not same(p, BASE / "root" / name):
                result[name] = oxscene.signature(p)
    return result


def freeze_file(src, dst):
    oxscene.snapshot_file(src, dst)
    # The slot roots share inodes with the base. A mistaken in-place
    # edit through either pathname would otherwise affect every author.
    dst.chmod(stat.S_IMODE(dst.stat().st_mode) & ~0o222)


def freeze():
    # The source, city and matching reader belong to the same generation.
    import oxbuild
    from oxregister import graph
    from oxregistry import routing
    generation = oxbuild.request("world", team="worker-base")["generation"]
    with oxbuild.lease(generation) as root, tempfile.TemporaryDirectory(dir=POOL) as tmp:
        path = Path(tmp)
        inputs = oxscene.capture(root)
        for name in inputs:
            src, dst = root / name, path / "root" / name
            dst.parent.mkdir(parents=True, exist_ok=True)
            if src.is_symlink():
                raise ValueError("Symlink in scene " + name)
            freeze_file(src, dst)
        for src in (root / "dist/world/world.oxcity", root / ".cache/oxford/cargo-target/release/oxford-run"):
            freeze_file(src, path / src.name)
        world = root / "dist/world"
        packet = read(world / "manifest.json")["files"]["outlines.bin"]
        freeze_file(world / packet, path / "outlines.bin")
        routes = routing()
        # Index everything, validate the dependency graph of each edit below.
        # Unrelated work in progress can have imports awaiting integration.
        graph(path / "root", path / "live/registry")
        save(path / "inputs.json", dict(inputs=inputs, routing=routes, generation=generation))
        path.rename(BASE)


def prepare_slot(slot):
    if slot.exists():
        return
    with tempfile.TemporaryDirectory(dir=POOL) as tmp:
        target = Path(tmp)
        for name in read(BASE / "inputs.json")["inputs"]:
            dst = target / "root" / name
            dst.parent.mkdir(parents=True, exist_ok=True)
            os.link(BASE / "root" / name, dst)
        (target / "live/registry").mkdir(parents=True)
        for name in ("inputs.json", "live/registry/modules.json"):
            os.link(BASE / name, target / name)
        private = target / "root/.cache/oxford"
        private.mkdir(parents=True)
        (private / "tiles").symlink_to(POOL / "tiles", target_is_directory=True)
        target.rename(slot)


def project(slot, job, revision):
    """Replace only the previous and next deltas. Journal before replacing links."""
    state = slot / "active.json"
    previous = read(state, {})
    wanted = {name: [job.name, *stamp] for name, stamp in revision.items()}
    if previous == wanted:
        return
    save(state, dict.fromkeys(previous.keys() | wanted.keys()))
    for name in previous.keys() | wanted.keys():
        if name in wanted and previous.get(name) == wanted[name]:
            continue
        dst, tmp = slot / "root" / name, slot / "pending"
        tmp.unlink(missing_ok=True)
        dst.parent.mkdir(parents=True, exist_ok=True)
        if name in wanted:
            shutil.copyfile(job / "edit" / name, tmp)
        elif (BASE / "root" / name).is_file():
            os.link(BASE / "root" / name, tmp)
        else:
            dst.unlink(missing_ok=True)
            continue
        tmp.replace(dst)
    save(state, wanted)


def capacity():
    if sys.platform == "darwin":
        pressure = ctypes.c_int()
        length = ctypes.c_size_t(ctypes.sizeof(pressure))
        if ctypes.CDLL(None).sysctlbyname(b"kern.memorystatus_vm_pressure_level",
                                          ctypes.byref(pressure), ctypes.byref(length), None, 0):
            return 1
        return 0 if pressure.value >= 4 else 1 if pressure.value > 1 else 2
    if Path("/proc/meminfo").exists():
        free = int(re.search(r"MemAvailable:\s*(\d+)", Path("/proc/meminfo").read_text())[1])
        return 0 if free < 1024**2 else 1 if free < 6*1024**2 else 2
    return 1


@contextmanager
def lease():
    start = time.monotonic()
    while True:
        limit = capacity()
        # Under pressure retire idle excess capacity before taking slot A.
        for i in [*range(limit, len(SLOTS)), *range(limit)]:
            slot = SLOTS[i]
            with slot.with_suffix(".lock").open("a") as handle:
                try:
                    fcntl.flock(handle, fcntl.LOCK_EX | fcntl.LOCK_NB)
                except BlockingIOError:
                    continue
                if i >= limit:
                    stop_slot(slot)
                    continue
                prepare_slot(slot)
                os.environ["OXFORD_PINNED"] = str(slot)
                try:
                    yield slot, round((time.monotonic()-start)*1000)
                finally:
                    del os.environ["OXFORD_PINNED"]
                    if capacity() <= i:
                        stop_slot(slot)
                return
        if not limit and time.monotonic()-start > 30:
            raise ValueError("Memory pressure remains critical. Paused workshop launches.")
        time.sleep(.2 if not limit else .08)


def stop_slot(slot):
    if slot.exists():
        os.environ["OXFORD_PINNED"] = str(slot)
        try:
            Session().command("stop")
        finally:
            del os.environ["OXFORD_PINNED"]


def stop():
    import oxresident
    for slot in SLOTS:
        with lock(slot.with_suffix(".lock")):
            stop_slot(slot)
    oxresident.stop()


def trim_views():
    # Only prune at a quiet point between leases. A cache miss may redraw
    # a tile but must never race another worker between capture and publish.
    marker = POOL / "trim"
    if marker.exists() and time.time() - marker.stat().st_mtime < 60:
        return
    with ExitStack() as locks:
        for path in [POOL / "roster.lock", *(slot.with_suffix(".lock") for slot in SLOTS)]:
            handle = locks.enter_context(path.open("a"))
            try:
                fcntl.flock(handle, fcntl.LOCK_EX | fcntl.LOCK_NB)
            except BlockingIOError:
                return
        marker.touch()
        def trim(files, limit):
            rows = [(p.stat(), p) for p in files if p.is_file()]
            used = 0
            for stat, p in sorted(rows, key=lambda row: -row[0].st_mtime_ns):
                used += stat.st_size
                if used > limit and time.time() - stat.st_mtime > 60:
                    p.unlink(missing_ok=True)
        trim((POOL / "tiles").glob("*"), 256 << 20)
        for views in JOBS.glob("*/views"):
            trim(views.rglob("view-*/*.png"), 64 << 20)


def execute(args, command):
    if args.scene or args.queue:
        raise ValueError("Workers already share a frozen scene and a bounded queue")
    if args.command in ("guide", "explain", "library", "inventory") or (
            args.command == "work" and args.action != "open"):
        return command(args)
    job = job_for(args.worker)
    with lock(job.with_suffix(".lock")):
        revision = edits(job)
        if read(job / "revision.json") != revision:
            save(job / "revision.json", revision)
        info = dict(name=job.name, changed=sorted(revision))
        if args.command == "simulate" or args.command == "lint" and "doorway" in (args.kind or []):
            args.worker_job = job
            result = command(args)
        else:
            terrain = args.command == "lint" and args.kind == ["finish"]
            supported = args.command in ("street", "sheet", "component", "check", "workshop", "work", "packet", "recipe")
            if not (terrain or supported) or (args.command == "check" and args.path):
                raise ValueError("Use worker street NAME --numeric with bounds for pedestrian links. Run integrated commands outside the worker.")
            with lease() as (slot, waited):
                info.update(slot=slot.name, waitMs=waited)
                project(slot, job, revision)
                os.environ["OXFORD_WORKER_JOB"] = str(job)
                try:
                    result = command(args)
                finally:
                    del os.environ["OXFORD_WORKER_JOB"]
            if not getattr(args, "numeric", False):
                trim_views()
        if edits(job) != revision:
            raise ValueError("Private edits changed during inspection. Repeat the worker command.")
        for row in result if isinstance(result,list) else [result]:
            if isinstance(row,dict):
                row["worker"] = info
        return result


def validate(root, cache, files):
    from oxregister import graph, dependencies
    modules = graph(root, cache, files)
    changed = modules.keys() & files.keys()
    dependencies(modules, changed)
    # Catch removed exports at existing call sites without following another
    # team's unrelated imports through the whole application.
    for caller, module in modules.items():
        for dep, line, symbols in module.get("imports", ()):
            if dep in changed and (missing := set(symbols) - set(modules[dep]["symbols"])):
                raise ValueError(f"{caller}:{line} needs {', '.join(sorted(missing))} from {dep}.")
    for name, path in files.items():
        if name.startswith("tools/") and name.endswith(".js"):
            subprocess.run(["node", "--check", path], check=True)


def apply_ready():
    """Publish files, application receipt and queue transition in one rollback scope."""
    from build import publish

    with lock(POOL / "roster.lock"), ExitStack() as locks:
        jobs, owners, prior = {}, {}, {}
        for ready in sorted(JOBS.glob("*/ready.json")):
            job = ready.parent
            locks.enter_context(lock(job.with_suffix(".lock")))
            revision = read(ready)
            if revision != edits(job):
                raise ValueError("Changed after submit. Resubmit " + job.name)
            if previous := read(job / "applied.json"):
                receipt = read(POOL / "receipts" / previous)
                prior.update({k: v for k, v in receipt["required"].items() if receipt["owners"][k] == job.name})
            for name in revision:
                if name in owners:
                    raise ValueError(f"Overlapping edits to {name} from {owners[name]} and {job.name}")
                owners[name] = job.name
            jobs[job.name] = revision
        if not jobs:
            return None

        def check_checkout(name):
            dst = ROOT / oxscene.source(name, ROOT)
            base = BASE / "root" / name
            if not dst.exists() and not base.exists() and name not in prior:
                return
            if name in prior:
                if dst.is_file() and oxscene.signature(dst) == prior[name]:
                    return
            elif same(base, dst):
                return
            raise ValueError(f"Checkout also changed {name}. Resolve the conflict before integrating.")

        with lock(CITY_LOCK), tempfile.TemporaryDirectory(dir=POOL) as tmp:
            stage = Path(tmp)
            pending = {}
            for name, owner in owners.items():
                src = job_for(owner) / "edit" / name
                if same(src, ROOT / oxscene.source(name, ROOT)):
                    continue
                check_checkout(name)
                path = stage / name
                path.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(src, path)
                pending[name] = path
            validate(ROOT, CACHE / "live/registry", pending)
            if any(edits(job_for(k)) != v for k, v in jobs.items()):
                raise ValueError("Worker edits changed during integration")
            key = f"{time.time_ns()}-{stage.name}.json"
            receipt = POOL / "receipts" / key
            queue = POOL / "build-queue" / key
            for parent in (receipt.parent, queue.parent):
                parent.mkdir(exist_ok=True)
            with publish(stage) as replace:
                for name, path in pending.items():
                    check_checkout(name)
                    dst = ROOT / name
                    dst.parent.mkdir(parents=True, exist_ok=True)
                    replace(path, dst)
                required = {}
                for name, owner in owners.items():
                    dst = ROOT / oxscene.source(name, ROOT)
                    stamp = oxscene.signature(dst)
                    if not same(job_for(owner) / "edit" / name, dst) or oxscene.signature(dst) != stamp:
                        raise ValueError("Checkout changed during integration at " + name)
                    required[name] = stamp
                record = dict(receipt=str(receipt), jobs=list(jobs), files=sorted(required))
                save(stage / "receipt", dict(record, required=required, owners=owners, revisions=jobs,
                                             threads={j: read(job_for(j) / "owner.json", {}).get("thread") for j in jobs}))
                (stage / "receipt").chmod(0o400)
                replace(stage / "receipt", receipt)
                save(stage / "queue", dict(record, status="applied"))
                replace(stage / "queue", queue)
                for name in jobs:
                    save(stage / "last", key)
                    replace(stage / "last", job_for(name) / "applied.json")
                    replace(job_for(name) / "ready.json", stage / ("ready-" + name))
            return record


def build_queue(locks, target, single=None):
    """A live scheduler owns its receipt until the request returns. Death releases it for retry."""
    batch = {}
    busy = []
    blocked = []
    queue = POOL / "build-queue"
    requests = [queue / Path(single.name).name] if single else sorted(queue.glob("*.json"))
    for path in requests:
        receipt = single or locks.enter_context((POOL / "receipts" / path.name).open("rb"))
        if not single:
            try:
                fcntl.flock(receipt, fcntl.LOCK_EX | fcntl.LOCK_NB)
            except BlockingIOError:
                busy.append(str(receipt.name))
                continue
        data = json.load(receipt)
        state = dict(receipt=data["receipt"], jobs=data["jobs"], files=data["files"], target=target)
        for name, stamp in data["required"].items():
            file = ROOT / name
            if not file.is_file() or file.resolve() != file or oxscene.signature(file) != stamp:
                error = f"Checkout changed after apply at {name}. This receipt cannot certify the current file."
                blocked.append(dict(state, status="blocked", error=error))
                if path.exists():
                    save(path, blocked[-1])
                break
        else:
            batch[path] = (state, data["required"])
    for path, (state, _) in batch.items():
        save(path, dict(state, status="scheduled"))
    return batch, busy, blocked


def integrate(apply_only=False, target="build"):
    with ExitStack() as locks:
        with lock(POOL / "integrate.lock"):
            record = apply_ready()
            result = dict(integrated=record["jobs"] if record else [], built=False,
                          files=record["files"] if record else [])
            if record:
                result["receipt"] = record["receipt"]
            if apply_only:
                return dict(result, status="applied" if record else "idle")
            batch, busy, blocked = build_queue(locks, target)
        if blocked:
            result["blocked"] = blocked
        if busy:
            result["scheduled"] = busy
        if not batch:
            if blocked:
                raise ValueError(blocked[0]["error"] + " See ./oxford worker status.")
            return dict(result, status="scheduled" if busy else "idle")
        result.update(request_batch(batch, target))
        return result


def applied_receipt(worker):
    """Find the worker's last application under the roster lock, even after close."""
    job = job_for(worker)
    key = read(job / "applied.json")
    if not job.exists():
        key = next((p.name for p in sorted((POOL / "receipts").glob("*.json"), reverse=True)
                    if worker in read(p)["jobs"]), None)
    receipt = read(POOL / "receipts" / key) if key else None
    if not receipt or worker not in receipt["jobs"]:
        raise ValueError(f"No receipt for {worker}. Submit and apply the worker first.")
    if job.exists() and edits(job) != receipt["revisions"][worker]:
        raise ValueError(f"Private edits in {worker} have changed since its last apply.")
    return receipt


def verify(worker, generation, caller):
    """Record the author's decision for one revision, without running or inferring checks."""
    import oxbuild
    receipt = applied_receipt(worker)
    oxwork.check_thread(worker, dict(thread=receipt["threads"][worker]), caller)
    path = POOL / "built" / Path(receipt["receipt"]).name
    state = read(path, {})
    if (state.get("generation") != generation or state.get("receipt") != receipt["receipt"]
            or (POOL / "build-queue" / path.name).exists()):
        raise ValueError(f"{worker} has no completed build for generation {generation}. See ./oxford worker status.")
    with oxbuild.lease(generation) as root:
        inputs = read(root.parent / "inputs.json", {})
        if any(inputs.get(k) != v for k, v in receipt["required"].items()):
            raise ValueError(f"Generation {generation} does not match the applied receipt.")
        signed = state.setdefault("verified", {})
        signed.setdefault(worker, dict(thread=caller, generation=generation, at=time.time()))
        if signed.keys() >= set(receipt["jobs"]):
            state["status"] = "verified"
        save(path, state)
    return dict(state, name=worker, remaining=sorted(set(receipt["jobs"]) - signed.keys()))


def request_applied(worker, target, team=None):
    """Build only the last batch applied for this worker. Never drain other submissions."""
    from oxbuild import PRODUCTS
    if "dist/world" not in PRODUCTS[target]:
        raise ValueError("A model worker needs a target that includes the physical world.")
    with lock(POOL / "roster.lock"):
        path = Path(applied_receipt(worker)["receipt"])
    # Wait for an earlier request for this receipt without blocking its completion.
    with path.open("rb") as receipt:
        fcntl.flock(receipt, fcntl.LOCK_EX)
        with lock(POOL / "integrate.lock"):
            batch, _, blocked = build_queue(None, target, receipt)
        if blocked:
            raise ValueError(blocked[0]["error"])
        return request_batch(batch, target, team)


def request_batch(batch, target, team=None):
    # No city, job, roster or integration lock spans a build. New submissions
    # remain independent, even if the author closes this worker in the meantime.
    required = {k: v for _, files in batch.values() for k, v in files.items()}
    jobs = sorted({j for state, _ in batch.values() for j in state["jobs"]})
    try:
        import oxbuild
        built = oxbuild.request(target, team=team or "workers", required=required, jobs=jobs)
        generation = built["generation"]
    except BaseException as exc:
        with lock(POOL / "integrate.lock"):
            for path, (state, _) in batch.items():
                save(path, dict(state, status="blocked", error=str(exc) or type(exc).__name__))
        if not isinstance(exc, Exception):
            raise
        retry = f"build request --worker {jobs[0]}" if len(batch) == 1 else "worker integrate"
        raise RuntimeError(f"Files applied. Build blocked: {exc}. Retry ./oxford {retry} --target {target}") from exc
    with lock(POOL / "integrate.lock"):
        done = POOL / "built"
        done.mkdir(exist_ok=True)
        for path, (state, _) in batch.items():
            previous = read(done / path.name, {})
            state.update(status="built", generation=generation)
            if previous.get("generation") == generation:
                state.update(verified=previous.get("verified", {}), status=previous["status"])
            save(path, state)
            path.replace(done / path.name)
    return dict(built, jobs=jobs, receipts=[state["receipt"] for state, _ in batch.values()], built=True)


def manage(args):
    POOL.mkdir(mode=0o700, parents=True, exist_ok=True)
    if args.action == "integrate":
        return integrate(args.apply_only, args.target)
    with ExitStack() as locks:
        if args.action in ("open", "close"):
            # Only the first open and last close can change the shared base.
            locks.enter_context(lock(POOL / "base.lock"))
            if args.action == "open" and not BASE.exists():
                job = job_for(args.name)
                files = [oxscene.source(item, job / "edit") for item in args.files]
                with lock(POOL / "roster.lock"):
                    oxwork.check_files(job.name, oxwork.thread(args), files)
                freeze()
        if args.action in ("status", "verify"):
            locks.enter_context(lock(POOL / "integrate.lock"))
        locks.enter_context(lock(POOL / "roster.lock"))
        if args.action == "status":
            jobs = []
            owners = oxwork.worker_owners()
            for p in sorted(JOBS.glob("*")):
                if p.is_dir():
                    revision = edits(p)
                    ready = read(p / "ready.json")
                    status = "submitted" if ready == revision else "stale" if ready else "editing"
                    row = dict(name=p.name, changed=sorted(revision), ready=ready == revision, status=status,
                               stale=ready is not None and ready != revision, owner=owners.get(p.name))
                    if not ready and (key := read(p / "applied.json")):
                        state = read(POOL / "build-queue" / key) or read(POOL / "built" / key)
                        if state and read(POOL / "receipts" / key)["revisions"][p.name] == revision:
                            row.update(status="verified" if p.name in state.get("verified", {}) else state["status"],
                                       generation=state.get("generation"), receipt=state["receipt"])
                    jobs.append(row)
            pending = sorted((POOL / "build-queue").glob("*.json"))
            queued = {path.name for path in pending}
            built = sorted(p for p in (POOL / "built").glob("*.json") if p.name not in queued)[-5:]
            return dict(base=BASE.exists(), baseGeneration=read(BASE / "inputs.json", {}).get("generation"),
                        capacity=capacity(), jobs=jobs,
                        integrations=[state for path in pending + built if (state := read(path))])
        if args.action == "stop":
            stop()
            return dict(stopped=True)
        job = job_for(args.name)
        caller = oxwork.thread(args)
        with lock(job.with_suffix(".lock")):
            owner = read(job / "owner.json", {})
            oxwork.check_thread(job.name, owner, caller)
            if args.action == "verify":
                return verify(job.name, args.generation, caller)
            if args.action == "open":
                folder = job / "edit"
                files = [oxscene.source(item, folder) for item in args.files]
                additions = [name for name in files if not (folder / name).exists()]
                oxwork.check_files(job.name, caller, additions)
                folder.mkdir(parents=True, exist_ok=True)
                for name in files:
                    dst, src = folder / name, BASE / "root" / name
                    dst.parent.mkdir(parents=True, exist_ok=True)
                    if not dst.exists() and src.exists():
                        oxscene.snapshot_file(src, dst)
                        dst.chmod(stat.S_IMODE(dst.stat().st_mode) | stat.S_IWUSR)
                owner.update(thread=caller, note=args.note or owner.get("note", ""),
                             files=sorted(set(owner.get("files", [])).union(additions)))
                save(job / "owner.json", owner)
                return dict(name=job.name, edit=str(folder), base=str(BASE / "root"), capacity=capacity(),
                            owner=owner)
            revision = edits(job)
            if args.action == "submit":
                if not revision:
                    raise ValueError("No private changes to submit")
                oxwork.check_files(job.name, caller, revision, submitting=True)
                for ready in JOBS.glob("*/ready.json"):
                    overlap = read(ready).keys() & revision.keys()
                    if ready.parent != job and overlap:
                        raise ValueError(f"Already submitted by {ready.parent.name}: {', '.join(sorted(overlap))}")
                validate(BASE / "root", BASE / "live/registry", {k: job / "edit" / k for k in revision})
                if edits(job) != revision:
                    raise ValueError("Worker edits changed during preflight")
                save(job / "ready.json",revision)
                return dict(ready=job.name, files=sorted(revision), status="submitted")
            if not args.discard and any(not same(job/"edit"/k, ROOT/k) for k in revision):
                raise ValueError("Unintegrated edits. Submit and integrate, or explicitly close with --discard.")
            shutil.rmtree(job)
            if not any(p.is_dir() for p in JOBS.iterdir()):
                stop()
                for folder in [*SLOTS, BASE, POOL / "tiles"]:
                    if folder.exists():
                        shutil.rmtree(folder)
            return dict(closed=job.name)
