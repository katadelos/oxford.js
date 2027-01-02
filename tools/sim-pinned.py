"""Bake a named scene once with a frozen compiler and its matching native runner."""
import filecmp
import os
from pathlib import Path
import subprocess
import sys
import tempfile

import oxbuild
import oxsnapshot as snap
from oxrun import compiled_city, scene_pair
from oxscene import capture, folder, pinned, signature, snapshot_file
from oxsession import lock


# The generated binding is checked alongside the Rust and C versions by build.rs.
BINDING = "src/engine/simulation/protocol.js"


def overlay(name, inputs, stage):
    """Keep the captured toolchain. Replace only the scene's model and workshop inputs."""
    source = folder(name) / "root"
    for file in ("tools/sim-world.js", "tools/sim-terrain.js", "tools/sim-survey.js"):
        if file not in inputs:
            raise ValueError(f"Pin {name} lacks {file}. Use a scene created with the simulation compiler.")
    staged = capture(stage)
    for key in staged.keys() - inputs.keys() - {BINDING}:
        (stage / key).unlink()
    with tempfile.TemporaryDirectory(dir=stage) as temp:
        pending = Path(temp) / "input"
        for key in inputs.keys() - {BINDING}:
            src, dst = source / key, stage / key
            same_stamp = signature(src) == staged.get(key)
            if same_stamp and filecmp.cmp(src, dst, shallow=False):
                continue
            # An earlier publication can share the old inode. Never edit it or
            # the pin, including terrain files rewritten by the landscape build.
            snapshot_file(src, pending)
            if same_stamp:
                # The next checkout capture must restore a same-sized edit
                # even when the author preserved the original modification time.
                os.utime(pending)
            dst.parent.mkdir(parents=True, exist_ok=True)
            pending.replace(dst)


def bake(name):
    stage = oxbuild.STAGE
    with oxbuild.compiler() as descriptor:
        with pinned(name) as manifest:
            generation = manifest["generation"]
            pair = scene_pair(name, generation)
            if pair.exists():
                if not (pair / "world.oxcity").is_file() or not os.access(pair / "oxford-run", os.X_OK):
                    raise ValueError(f"Incomplete compiled scene at {pair}")
                print(f"Reused {name} generation {generation} at {pair}")
                return
            with lock(snap.CITY_LOCK):
                snap.capture(stage)
            overlay(name, manifest["inputs"], stage)

        # Keep the compiler and packet cache warm. The scene can be synced
        # while this independent copy bakes. No live products are published.
        snap.seed(stage, oxbuild.PHYSICAL)
        subprocess.run([sys.executable, "tools/build.py", "--world"], cwd=stage,
                       env=oxbuild.environment(), check=True, pass_fds=(descriptor,))
        pair.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=pair.parent) as temp:
            ready = Path(temp) / "compiled"
            ready.mkdir()
            for src in compiled_city(stage):
                dst = ready / src.name
                snapshot_file(src, dst)
                dst.chmod(dst.stat().st_mode & ~0o222)
            ready.rename(pair)
        print(f"Baked {name} generation {generation} at {pair}")


if __name__ == "__main__":
    try:
        bake(sys.argv[1])
    except (ValueError, OSError, subprocess.CalledProcessError) as exc:
        sys.exit(f"sim-pinned: {exc}")
