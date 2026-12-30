"""Bake the physical survey from a named scene without modifying its pin."""
from pathlib import Path
import os
import shutil
import subprocess
import sys
import tempfile

from oxscene import folder, pinned
from oxsession import CACHE, ROOT


def bake(name):
    scene = folder(name)
    with pinned(name) as manifest, tempfile.TemporaryDirectory(dir=scene) as temporary:
        generation = manifest["generation"]
        stage = Path(temporary)
        # Keep only the toolchain live. The JavaScript compiler inputs, artwork
        # and terrain all belong to the pin. Landscape generation writes files
        # in src/data so a hard link would break the frozen scene.
        for file in ("tools/sim-world.js", "tools/sim-terrain.js", "tools/sim-roofs.js"):
            if file not in manifest["inputs"]:
                raise ValueError(f"Pin {name} lacks {file}. Use a scene created with the simulation compiler.")
        for relative in manifest["inputs"]:
            dst = stage / relative
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(scene / "root" / relative, dst)
        shutil.copytree(ROOT / "tools", stage / "tools", dirs_exist_ok=True,
                        ignore=shutil.ignore_patterns("*.js", "__pycache__"))
        shutil.copy2(ROOT / "Makefile", stage / "Makefile")
        (stage / "sim").symlink_to(ROOT / "sim", target_is_directory=True)
        # The protocol belongs to the live Rust toolchain, like the bridge.
        bindings = Path("src/engine/simulation/protocol.js")
        (stage / bindings).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(ROOT / bindings, stage / bindings)
        cache = stage / ".cache/oxford"
        cache.mkdir(parents=True)
        for entry in ("browsers", "node_modules", "tiles", "rust"):
            if (CACHE / entry).exists():
                (cache / entry).symlink_to(CACHE / entry, target_is_directory=True)
        env = os.environ.copy()
        env["PYTHON"] = sys.executable
        for var in ("SCENE", "MAKEFLAGS", "MFLAGS", "OXFORD_PINNED"):
            env.pop(var, None)
        env["CARGO_TARGET_DIR"] = str(Path(env.get("CARGO_TARGET_DIR", CACHE / "cargo-target")).resolve())
        subprocess.run([sys.executable, "tools/build.py", "--world"], cwd=stage, env=env, check=True)
        output = scene / "sim" / str(generation) / "world.oxcity"
        output.parent.mkdir(parents=True, exist_ok=True)
        (stage / "dist/world/world.oxcity").replace(output)
        print(f"Baked {name} generation {generation} at {output}")


if __name__ == "__main__":
    try:
        bake(sys.argv[1])
    except (ValueError, OSError, subprocess.CalledProcessError) as exc:
        sys.exit(f"sim-pinned: {exc}")
