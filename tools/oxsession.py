"""Local scene session and immutable revision snapshots for the Oxford CLI."""

from contextlib import contextmanager
import fcntl
import json
import os
import re
from pathlib import Path
import shutil
import socket
import subprocess
import tarfile
import tempfile
import time

from paths import ROOT

CACHE = ROOT / ".cache/oxford"
TOOLS = ROOT / "tools"


def node_env():
    env = os.environ.copy()
    env["NODE_PATH"] = os.pathsep.join(filter(None, [env.get("NODE_PATH"), str(CACHE / "node_modules")]))
    return env


def browser_env():
    env = node_env()
    if (CACHE / "browsers").exists():
        env.setdefault("PLAYWRIGHT_BROWSERS_PATH", str(CACHE / "browsers"))
    return env


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT, text=True).strip()


@contextmanager
def lock(path):
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("a") as handle:
        fcntl.flock(handle, fcntl.LOCK_EX)
        yield


def changed(rev):
    files = git("diff", "--name-only", rev, "--", "src", "index.html", "assets").splitlines()
    return sorted(
        set(files + git("ls-files", "--others", "--exclude-standard", "--", "src", "assets").splitlines())
    )


def revision(ref):
    return git("rev-parse", "--verify", "--end-of-options", ref + "^{commit}")


def scene_inputs(root):
    for directory in ("src", "lib", "assets"):
        yield from (p for p in (root / directory).rglob("*") if p.is_file())
    yield root / "index.html"


def inputs(root):
    yield from scene_inputs(root)
    # A pin includes workshop and compiler sources as well as city code.
    # Do not invalidate its numeric survey on a tool-only edit. Include
    # unknown modules until their use has been checked.
    for path in (root / "tools").glob("*.js"):
        if path.stem not in {"aerial", "compile-city", "pack-city", "city-packets", "finishes", "instance-packing", "loader",
                             "compile-jobs", "compiled-forms", "street-cuts", "street-layout",
                             "cover-pages", "door-pages", "field-plan", "ground-archive", "habitat-pages",
                             "physical-pages", "pack-physical", "geometry-packing", "tree-archive", "construction-forms", "form-columns", "walk-archive",
                             "relief", "relief-worker", "surfaces", "transport", "visibility",
                             "glass", "glassChamber", "glassPaint", "walkInspector", "oxcost",
                             "oxviews", "oxdevelop", "oxgeometry", "oxjoints", "oxsolids",
                             "oxbuildingcost", "oxcomponents", "oxprofiles", "oxformcache", "oxsection",
                             "oxparameters", "oxphysical", "oxmembers", "oxstreet", "oxsurveyBoard", "oxsurveyMath",
                             "oxproduction", "oxstreetroute", "oxstreetcost"}:
            yield path
    for name in ("oxserver.cjs", "oxtrace.cjs", "oxhook.cjs", "oxregister.cjs"):
        yield TOOLS / name


def stamp(root):
    files = {}
    for path in inputs(root):
        info = path.stat()
        files[str(path)] = [info.st_size, info.st_mtime_ns]
    return files


def export(root, commit):
    # No worktree or branch changes. Compare historical model inputs through
    # the same analysis code, including for revisions before these tools.
    if not root.exists():
        with tempfile.TemporaryDirectory(dir=root.parent) as temp:
            path = Path(temp) / "scene"
            path.mkdir()
            with subprocess.Popen(
                ["git", "archive", commit, "src", "index.html", "assets", "lib"],
                cwd=ROOT,
                stdout=subprocess.PIPE,
            ) as archive:
                with tarfile.open(fileobj=archive.stdout, mode="r|") as files:
                    files.extractall(path, filter="data")
            if archive.returncode:
                raise ValueError(f"Could not read model inputs at {commit}")
            path.rename(root)
    (root / "tools").mkdir(exist_ok=True)
    for p in TOOLS.glob("*.js"):
        shutil.copy2(p, root / "tools" / p.name)


class Session:
    def __init__(self, commit=None, *, session=None):
        self.commit = commit
        self.cache = CACHE / (commit or "live")
        if session is not None:
            if not re.fullmatch(r"[A-Za-z0-9_-]{1,24}", session):
                raise ValueError("Use up to 24 letters, digits, underscores or hyphens for --session")
            self.cache = CACHE / "edit" / session
        self.root = self.cache / "scene" if commit else ROOT
        if not commit and (pinned := os.environ.get("OXFORD_PINNED")):
            self.root = Path(pinned) / "root"
            self.cache = Path(pinned) / self.cache.relative_to(CACHE)
        server = self.cache
        if not commit and (worker := os.environ.get("OXFORD_WORKER_JOB")):
            # Screens and comparisons belong to the author. The browser and
            # module registry belong to the leased slot, irrespective of session.
            server = Path(pinned) / "live"
            if session is not None:
                self.cache = Path(worker) / "views" / session
        self.lock = server / "lock"
        self.address = server / "scene.sock"
        if os.environ.get("OXFORD_VERIFY_GENERATION"):
            # The verifier and its children share the frozen root as cwd. A
            # deep checkout can exceed Darwin's limit even for a hashed name.
            self.address = self.address.relative_to(ROOT)
        if len(os.fsencode(self.address)) >= 103:
            from hashlib import blake2s
            self.address = CACHE / (blake2s(os.fsencode(server), digest_size=10).hexdigest() + ".sock")
        self.log = server / "server.log"
        self.snapshot = self.cache / "survey.json"
        self.state = self.cache / "inputs.json"

    def request(self, op, **params):
        with socket.socket(socket.AF_UNIX) as client:
            client.settimeout(300)
            try:
                client.connect(str(self.address))
            except (FileNotFoundError, ConnectionRefusedError):
                if op in ("status", "stop"):
                    return {"running": False}
                raise
            client.sendall(json.dumps({"op": op, **params}).encode() + b"\n")
            line = client.makefile("rb").readline()
            if not line:
                raise RuntimeError(f"Scene server exited. Check {self.log}")
            result = json.loads(line)
            if not result.pop("ok", False):
                raise ValueError(result.get("error", "Scene request failed"))
            return result

    def ensure(self):
        server = TOOLS / "oxserver.cjs"
        if self.commit:
            export(self.root, self.commit)
        status = self.request("status")
        if status.get("staleRestart"):
            self.request("stop")
            status = {"running": False}
        if status.get("running"):
            return status
        # Only the locked launcher may remove a dead server's socket.
        if self.address.is_socket():
            self.address.unlink()
        with self.log.open("w") as log:
            proc = subprocess.Popen(
                ["node", server, self.address],
                cwd=self.root,
                env=browser_env(),
                stdin=subprocess.DEVNULL,
                stdout=log,
                stderr=log,
                start_new_session=True,
            )
        for _ in range(300):
            if proc.poll() is not None:
                raise RuntimeError(self.log.read_text()[-1500:])
            if self.address.exists():
                status = self.request("status")
                if status.get("running"):
                    return status
            time.sleep(0.1)
        raise RuntimeError(f"Server did not start. Check {self.log}")

    def command(self, op, **params):
        # A live camera needs the checkout's current streets. Borrow the same
        # immutable world as the other inspectors for the entire contact sheet.
        if (op in ("render", "cost") and self.root == ROOT
                and not os.environ.get("OXFORD_VERIFY_GENERATION")):
            import oxbuild
            generation = oxbuild.request("physical", team="camera")["generation"]
            with oxbuild.lease(generation):
                return self._command(op, compiled=generation, **params)
        return self._command(op, **params)

    def _command(self, op, **params):
        start = time.perf_counter()
        with lock(self.lock):
            acquired = time.perf_counter()
            if op in ("status", "stop"):
                return self.request(op)
            self.ensure()
            try:
                ready = time.perf_counter()
                reply = self.request(op, **params)
                reply["timing"] = dict(lockMs=round(1000 * (acquired - start)),
                                       startupMs=round(1000 * (ready - acquired)),
                                       serverMs=reply.pop("elapsedMs"), queueMs=reply.pop("queueMs", 0),
                                       **reply.pop("phases", {}))
                return reply
            finally:
                if self.commit:
                    self.request("stop")

    def cost_baseline(self, poses, **settings):
        # A revision's scene is immutable. Keep only the group counts so
        # repeated comparisons don't need a second browser or a live GPU.
        if not self.commit:
            raise ValueError("A cost baseline needs a local revision")
        path = self.cache / "cost.json"
        version = [(TOOLS / name).stat().st_mtime_ns for name in ("oxcost.js", "oxhook.cjs", "oxserver.cjs")]
        keys = [json.dumps([settings, pose], sort_keys=True) for pose in poses]
        with lock(self.cache / "cost.lock"):
            saved = json.loads(path.read_text()) if path.exists() else {}
            groups = saved["groups"] if saved.get("version") == version else {}
            missing = {k: p for k, p in zip(keys, poses) if k not in groups}
            if missing:
                previous = self.command("cost", views=list(missing.values()), limit=0, **settings)
                for key, view in zip(missing, previous["views"], strict=True):
                    groups[key] = view["groups"]
                pending = path.with_suffix(".tmp")
                pending.write_text(json.dumps(dict(version=version, groups=groups)))
                pending.replace(path)
            return [groups[k] for k in keys]

    def survey(self, refresh=False, modules=None):
        # Existing survey readers need not wait for an unrelated render.
        # The writer swaps complete files and only then publishes the stamp.
        if not refresh and self.state.exists() and self.snapshot.exists() and self.root.exists():
            current = stamp(self.root)
            if json.loads(self.state.read_text()) == current:
                payload = self.snapshot.read_bytes()
                if json.loads(self.state.read_text()) == current:
                    return json.loads(payload)
        with lock(self.lock):
            if self.commit and not self.root.exists():
                export(self.root, self.commit)
            current = stamp(self.root)
            if refresh or not (
                self.snapshot.exists()
                and self.state.exists()
                and json.loads(self.state.read_text()) == current
            ):
                self.ensure()
                output = self.cache / "survey.tmp"
                try:
                    self.request("lint", format="survey", output=str(output), modules=modules or [])
                finally:
                    if self.commit:
                        self.request("stop")
                if stamp(self.root) != current:
                    raise ValueError(
                        "Inputs changed while surveying. Rerun to collect a consistent snapshot."
                    )
                pending = self.cache / "inputs.tmp"
                pending.write_text("null")
                pending.replace(self.state)
                output.replace(self.snapshot)
                pending.write_text(json.dumps(current))
                pending.replace(self.state)
            return json.loads(self.snapshot.read_bytes())
