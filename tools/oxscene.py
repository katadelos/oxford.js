"""Pinned modelling inputs. A fork shares only files already frozen in another scene."""
from contextlib import contextmanager
import ctypes
import errno
import sys
import fcntl
import json
import os
from pathlib import Path
import re
import shutil
import tempfile

from oxsession import CACHE, ROOT, Session, lock, scene_inputs, stamp

BASE = CACHE / "scenes"
_clone = ctypes.CDLL(None, use_errno=True).clonefile if sys.platform == "darwin" else None


def snapshot_file(src, dst):
    """A writable snapshot must never alias its source, even for one edit."""
    if _clone:
        if _clone(os.fsencode(src), os.fsencode(dst), 0) == 0:
            return
        error = ctypes.get_errno()
        if error not in (errno.ENOTSUP, errno.EXDEV):
            raise OSError(error, os.strerror(error), str(src))
    shutil.copy2(src, dst)


def folder(name):
    if not re.fullmatch(r"[a-zA-Z0-9_-]{1,24}", name):
        raise ValueError("Scene names take 1–24 letters, digits, underscores or hyphens")
    return BASE / name


def manifest(path):
    record = path / "inputs.json"
    if not record.is_file():
        raise ValueError("Create the scene first with ./oxford scene create " + path.name)
    return json.loads(record.read_bytes())


def files(root):
    yield from scene_inputs(root)
    for pattern in ("*.js", "oxcomponents.json", "oxdevelop.html", "oxregions.json"):
        yield from (root / "tools").glob(pattern)


def signature(file):
    stat = file.stat()
    return [stat.st_mtime_ns, stat.st_size]


def capture(root):
    return {str(file.relative_to(root)): signature(file) for file in files(root)}


def write(path, data):
    temp = path.with_suffix(".tmp")
    temp.write_text(json.dumps(data))
    temp.replace(path)


def source(name, root=ROOT):
    path = Path(name)
    if (path.is_absolute() or ".." in path.parts or not path.parts or
            (path.parts[0] not in ("src", "assets", "lib") and name != "index.html"
             and not re.fullmatch(r"tools/[\w-]+\.js|tools/oxdevelop\.html|tools/ox(?:components|regions)\.json", name))):
        raise ValueError("Choose a relative scene input file: " + name)
    file = root / path
    if file.resolve() != file or (file.exists() and not file.is_file()):
        raise ValueError("Expected a regular scene file: " + name)
    return str(path)


def finish(path):
    # A killed sync resumes under the same lock before the next inspection.
    pending = path / "pending.json"
    if not pending.exists():
        return
    data = json.loads(pending.read_bytes())
    for name in data["updated"]:
        file = path / "root" / name
        stage = path / "stage" / name
        if name not in data["inputs"]:
            file.unlink(missing_ok=True)
        elif stage.exists():
            file.parent.mkdir(parents=True, exist_ok=True)
            stage.replace(file)
    index = path / "stage/modules.json"
    if index.exists():
        index.replace(path / "live/registry/modules.json")
    write(path / "inputs.json", data)
    pending.unlink()


@contextmanager
def pinned(name, *, writing=False):
    path = folder(name)
    BASE.mkdir(parents=True, exist_ok=True)
    with path.with_suffix(".lock").open("a") as handle:
        # Readers only contend with publication. Recheck the journal after
        # promotion because flock may release the old lock while converting.
        fcntl.flock(handle, fcntl.LOCK_EX if writing else fcntl.LOCK_SH)
        if (path / "pending.json").exists():
            fcntl.flock(handle, fcntl.LOCK_EX)
            finish(path)
        data = manifest(path)
        os.environ["OXFORD_PINNED"] = str(path)
        try:
            yield data
        finally:
            del os.environ["OXFORD_PINNED"]


def inherit_survey(staging, destination):
    # Numeric snapshots are immutable after publication. A subsequent survey
    # atomically replaces the child's link. Browser processes stay independent.
    src = Session()
    if not src.state.exists() or not src.snapshot.exists():
        return False
    current = stamp(src.root)
    if current != json.loads(src.state.read_bytes()):
        return False
    cache = staging / "live"
    cache.mkdir(exist_ok=True)
    os.link(src.snapshot, cache / "survey.json")
    relocated = {k.replace(str(src.root) + "/", str(destination / "root") + "/", 1)
                 if k.startswith(str(src.root) + "/") else k: v for k, v in current.items()}
    write(cache / "inputs.json", relocated)
    return True


def preflight(path, routes, override=None, *, all_units=False):
    from oxregister import graph, dependencies, validate, source as module
    modules = graph(path / "root", path / "live/registry", override,
                    staged=path / "stage/modules.json" if override is not None else None)
    dependencies(modules, modules)
    for unit in routes["units"]:
        if all_units or not override or module(unit) in override:
            validate(modules, unit)


def create(name, parent):
    from oxregistry import routing
    path = folder(name)
    if parent == name:
        raise ValueError("Choose a different parent scene")
    BASE.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=BASE) as tmp:
        target = Path(tmp) / "root"
        def copy(root, inputs, link):
            for item in inputs:
                dst = target / item
                dst.parent.mkdir(parents=True, exist_ok=True)
                if (root / item).is_symlink():
                    raise ValueError("Symlink in scene: " + item)
                (os.link if link else snapshot_file)(root / item, dst)
        inherited = False
        if parent:
            with pinned(parent) as data:
                inputs = data["inputs"]
                routes = data["routing"] if "routing" in data else routing()
                copy(folder(parent) / "root", inputs, True)
                # These indexes publish by atomic replacement. A child inherits
                # their parsed source, then checks file and parser stamps itself.
                for index in ("registry/modules.json", "recipes.json"):
                    src = folder(parent) / "live" / index
                    if src.exists():
                        dst = Path(tmp) / "live" / index
                        dst.parent.mkdir(parents=True, exist_ok=True)
                        os.link(src, dst)
                inherited = inherit_survey(Path(tmp), path)
        else:
            routes = routing()
            inputs = capture(ROOT)
            copy(ROOT, inputs, False)
            if inputs != capture(ROOT):
                raise ValueError("Source changed during initial pin. Retry or fork a pinned scene.")
        preflight(Path(tmp), routes)
        private = target / ".cache/oxford"
        private.mkdir(parents=True)
        (private / "tiles").symlink_to(CACHE / "tiles", target_is_directory=True)
        with lock(path.with_suffix(".lock")):
            if path.exists():
                raise ValueError("Scene exists. Use scene sync or a fresh name.")
            write(Path(tmp) / "inputs.json", dict(inputs=inputs, generation=1, updated=[], parent=parent, routing=routes,
                                               synced=data.get("synced", []) if parent else []))
            Path(tmp).rename(path)
    return dict(scene=name, parent=parent, generation=1, files=len(inputs), inheritedSurvey=inherited)


def manage(args):
    name = args.name
    if args.action == "create":
        return create(name, args.parent)
    path = folder(name)
    with pinned(name, writing=args.action == "sync") as data:
        if args.action == "status":
            if args.limit < 1:
                raise ValueError("Choose a positive limit")
            live = capture(ROOT)
            changed = sorted(k for k in live.keys() | data["inputs"].keys() if live.get(k) != data["inputs"].get(k))
            status = dict(scene=name, generation=data["generation"], parent=data["parent"],
                          last=data["updated"], changed=changed)
            if not args.full and len(changed) > args.limit:
                status.update(changed=changed[:args.limit], changedCount=len(changed),
                              more=f"./oxford scene status {name} --full")
            return status
        overlay = getattr(args, "overlay", None)
        root = Path(overlay).expanduser().resolve() if overlay else ROOT
        if not root.is_dir():
            raise ValueError("Expected a local overlay directory")
        if not args.files and not args.tools:
            raise ValueError("Supply files to sync or use --tools for browser inspection modules")
        if args.tools and overlay:
            raise ValueError("Sync inspection tools from the checkout separately from an overlay")
        from oxregistry import routing
        routes = json.loads(json.dumps(routing())) if args.tools else data["routing"]
        reroute = routes != data["routing"]
        requested = {source(item, root) for item in args.files}
        if args.tools:
            # Keep model edits explicit. Pick up added and removed browser
            # modules together when their corresponding server hooks change.
            available = {"tools/" + p.name for p in (ROOT / "tools").iterdir()}
            for item in available | data["inputs"].keys():
                if re.fullmatch(r"tools/(?:ox\w+\.js|city\.js|complexity\.js|pavements\.js|oxdevelop\.html|ox(?:components|regions)\.json)", item):
                    requested.add(source(item))
        requested = sorted(requested)
        names = []
        (path / "stage").mkdir(exist_ok=True)
        for item in requested:
            src, dst = root / item, path / "stage" / item
            if not src.exists():
                if overlay:
                    raise ValueError("Missing overlay input " + item)
                if item not in data["inputs"]:
                    raise ValueError("Unknown scene input " + item)
                names.append(item)
                del data["inputs"][item]
                continue
            before = signature(src)
            if before == data["inputs"].get(item) and src.read_bytes() == (path / "root" / item).read_bytes():
                continue
            names.append(item)
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(src, dst)
            if signature(src) != before:
                raise ValueError("File changed while copying " + item)
            data["inputs"][item] = before
        for item in requested:
            src = root / item
            if (signature(src) if src.exists() else None) != data["inputs"].get(item):
                raise ValueError("Input changed during scene sync: " + item)
        if not names and not reroute:
            return dict(scene=name, generation=data["generation"], refreshed=[])
        data["routing"] = routes
        overrides = {item: path / "stage" / item if item in data["inputs"] else None for item in names}
        preflight(path, routes, overrides, all_units=reroute)
        data["synced"] = sorted(set(data.get("synced", [])) | set(names))
        data.update(updated=names, generation=data["generation"] + 1)
        write(path / "pending.json", data)
        finish(path)
        return dict(scene=name, generation=data["generation"], refreshed=names, routingChanged=reroute)
