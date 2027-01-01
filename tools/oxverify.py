"""Run a check with the source, tools and compiled city from one published build."""
import argparse
import json
import os
from pathlib import Path
import subprocess
import sys


def add_options(commands):
    for name in ("simulate", "street", "lint", "world", "check", "sheet", "component",
                 "audit", "inspect", "render", "explain", "status", "stop"):
        commands.choices[name].add_argument(
            "--generation", dest="verify_generation", type=int, metavar="N",
            default=argparse.SUPPRESS, help="use published build N and its own inspection cache")


def arguments(args, argv, root):
    # The child runs in the frozen root. Files explicitly supplied by the caller
    # still belong to the caller's directory, including --save and -o.
    parser = argparse.ArgumentParser(add_help=False)
    parser.add_argument("--generation", type=int, action="append")
    for name, value in vars(args).items():
        if isinstance(value, Path):
            flags = ["--" + name.replace("_", "-")]
            if name in ("output", "out"):
                flags.append("-o")
            parser.add_argument(*flags, type=Path)
    for name in ("match", "reference"):
        if getattr(args, name, None):
            parser.add_argument("--" + name, action="append")
    options, rest = parser.parse_known_args(argv)
    if options.generation != [args.verify_generation]:
        raise ValueError("Specify --generation N once")
    for name, value in vars(options).items():
        if name == "generation":
            continue
        if isinstance(value, Path):
            if name in ("save", "plot", "trace", "output", "out") and value.resolve().is_relative_to(root):
                raise ValueError("Choose an output path outside the frozen build")
            rest.extend(["--" + name.replace("_", "-"), str(value.absolute())])
        else:
            for spec in value:
                path, sep, view = spec.partition("#")
                if ":" not in spec and Path(path).expanduser().is_file():
                    spec = str(Path(path).expanduser().absolute()) + sep + view
                rest.extend(["--" + name, spec])
    return rest


def run(args, argv):
    import oxbuild
    from oxsnapshot import WASM
    if args.worker or args.scene or getattr(args, "world", None):
        raise ValueError("Use --generation without --worker, OXFORD_WORKER, --scene or --world")
    if (any(getattr(args, name, False) for name in ("changed", "claim", "regressions", "live"))
            or getattr(args, "compare", None) and not (
                args.command in ("street", "sheet", "component") and args.compare == "previous")):
        raise ValueError("Use a fixed inspection scope and no checkout revision with --generation")
    number = args.verify_generation
    with oxbuild.lease(number) as root:
        if not (root / "oxford").is_file():
            raise ValueError(f"Build generation {number} has no frozen oxford command")
        drawing = (args.command in ("render", "sheet", "component")
                   or args.command == "check" and not args.path
                   or args.command == "street" and not args.numeric)
        if drawing and not (root / WASM).is_file():
            raise ValueError(f"Build generation {number} has no landscape WebAssembly. "
                             "Use a build or mac generation to draw, or street --numeric for compiled paths.")
        cmd = [sys.executable, "-B", root / "oxford", *arguments(args, argv, root)]
        env = dict(os.environ, OXFORD_VERIFY_GENERATION=str(number), PWD=str(root))
        for key in ("OXFORD_WORKER", "OXFORD_WORKER_JOB", "OXFORD_PINNED", "PYTHONPATH"):
            env.pop(key, None)
        proc = subprocess.run(cmd, cwd=root, env=env, capture_output=True, text=True)
        if proc.returncode:
            error = proc.stderr.strip().removeprefix("oxford: ") or f"exit {proc.returncode}"
            raise RuntimeError(f"Build generation {number}: {error}")
        if proc.stderr:
            sys.stderr.write(proc.stderr)
        result = json.loads(proc.stdout)
    # Explain returns arbitrary fields or a map keyed solely by finding IDs.
    if args.command != "explain":
        for row in result if isinstance(result, list) else [result]:
            if isinstance(row, dict):
                row["buildGeneration"] = number
    return result
