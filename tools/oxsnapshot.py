"""Capture compiler inputs once, including uncommitted files, outside the checkout's outputs."""
import os
from pathlib import Path
import shutil
import tempfile

from oxscene import signature, snapshot_file
from oxsession import CACHE, ROOT, lock

CITY_LOCK = Path(tempfile.gettempdir()) / f"oxford-city-{os.getuid()}.lock"
BINARY = ".cache/oxford/cargo-target/"
RUNNER = BINARY + "release/oxford-run"
BAKER = BINARY + "release/oxford-bake"
WASM = BINARY + "wasm32-unknown-unknown/release/oxford_bridge.wasm"
MAC_APP = "dist/apple/build/Build/Products/Release/Oxford.app"
WORLD = ("dist/world", "dist/.world.json")
WEB = ("dist/pages", "dist/.viewer.json")
APPLE_WORLD = ("dist/apple/World", "dist/apple/projection.json")
FRAMEWORK = ("dist/apple/OxfordSimulation.xcframework", "dist/apple/bridge.inputs")
# Xcode keeps open windows, schemes and user state alongside the generated file.
PROJECT = "mac-native/Oxford.xcodeproj/project.pbxproj"


def inputs(root=ROOT):
    """Only source trees. In particular no git metadata, tool caches or derived data."""
    paths = {}
    for name in ("index.html", "Makefile", "package.json", "oxford"):
        paths[name] = signature(root / name)
    for name in ("src", "assets", "lib", "sim", "tools", "mac-native"):
        for directory, folders, files in os.walk(root / name):
            base = Path(directory)
            folders[:] = [d for d in folders if d not in ("__pycache__", "target", "node_modules")
                          and not d.endswith(".xcodeproj")]
            for entry in [*folders, *files]:
                path = base / entry
                if path.is_symlink():
                    raise ValueError(f"Compiler input is a symlink: {path}")
            for entry in files:
                if entry == ".DS_Store" or entry.endswith(".pyc"):
                    continue
                path = base / entry
                paths[path.relative_to(root).as_posix()] = signature(path)
    return paths


def dependencies(root, *, workshop=False):
    cache = root / ".cache/oxford"
    cache.mkdir(parents=True, exist_ok=True)
    items = ("rust", "node_modules", "recipes")
    for item in (*items, "browsers") if workshop else items:
        source = CACHE / item
        if source.is_dir() and not (cache / item).is_symlink():
            (cache / item).symlink_to(source, target_is_directory=True)


def capture(stage):
    """Sync a single reusable compiler directory. Retry cheap capture, never a long bake."""
    dependencies(stage)
    for _ in range(5):
        try:
            previous = inputs(stage) if all((stage / p).exists() for p in (
                "oxford", "Makefile", "package.json", "index.html")) else {}
            current = inputs()
            for key in previous.keys() - current.keys():
                (stage / key).unlink(missing_ok=True)
            for key, stamp in current.items():
                if stamp == previous.get(key):
                    continue
                path = stage / key
                path.parent.mkdir(parents=True, exist_ok=True)
                # Archives may share an inode with the compiler, never with live input files.
                path.unlink(missing_ok=True)
                snapshot_file(ROOT / key, path)
            if inputs(stage) == current and inputs() == current:
                return current
        except FileNotFoundError:
            continue
    raise ValueError("Source files kept changing during snapshot capture. Retry the request.")


def duplicate(source, dest):
    """Object names are immutable. Clone writable products and catalogues separately."""
    dest.parent.mkdir(parents=True, exist_ok=True)
    if source.is_dir():
        def copy_file(src, dst):
            if Path(src).parent.name == "objects":
                os.link(src, dst)
            else:
                snapshot_file(src, dst)
        shutil.copytree(source, dest, copy_function=copy_file, symlinks=True)
    else:
        snapshot_file(source, dest)


def seed(stage, products):
    """Warm private caches once from complete products under the old publisher lock."""
    want = []
    for paths in (WORLD, WEB, APPLE_WORLD, FRAMEWORK):
        if paths[0] in products and not (stage / paths[0]).exists():
            want.append(paths)
    if WORLD[0] in products and not (stage / ".cache/oxford/city").exists():
        want.append((".cache/oxford/city",))
        want.append((".cache/oxford/world-compiler", ".cache/oxford/world-compiler.version"))
    if not want:
        return
    with lock(CITY_LOCK):
        for group in want:
            if all((ROOT / key).exists() for key in group):
                for key in group:
                    if not (stage / key).exists():
                        duplicate(ROOT / key, stage / key)


def archive(stage, root, files, products):
    """Share only read-only sources. Generated landscape files get private inodes."""
    dependencies(root, workshop=True)
    for key in files:
        src, dst = stage / key, root / key
        dst.parent.mkdir(parents=True, exist_ok=True)
        if key.startswith("src/data/"):
            snapshot_file(src, dst)
        else:
            os.link(src, dst)
        dst.chmod(dst.stat().st_mode & ~0o222)
    for key in products:
        duplicate(stage / key, root / key)


def current(root, products):
    """Check published files, including missing and extra packets, before answering a cache hit."""
    from build import tree
    for key in products:
        src, dst = root / key, ROOT / key
        if not dst.exists() or not src.exists():
            return False
        if src.is_dir():
            if tree(dst) != tree(src, published_as=dst):
                return False
        elif signature(src) != signature(dst):
            return False
    return True


def publish(root, products):
    """Publish one complete set. Retain the frozen copies for generation-bound readers."""
    from build import publish as transaction
    with tempfile.TemporaryDirectory(dir=CACHE) as work:
        tmp = Path(work)
        changed = []
        for key in products:
            if current(root, (key,)):
                continue
            duplicate(root / key, tmp / key)
            changed.append(key)
        with lock(CITY_LOCK), transaction(tmp) as replace:
            for key in changed:
                dst = ROOT / key
                dst.parent.mkdir(parents=True, exist_ok=True)
                replace(tmp / key, dst)
