"""Spatial assignments and exclusive file claims in the shared checkout."""

import json
import os
from datetime import datetime, timezone
from pathlib import Path

from oxboards import atomic
from oxquery import overlaps
from oxsession import CACHE, ROOT, lock


def local(args):
    """Claims on checkout files need neither a city survey nor a model window."""
    if args.extra_files and args.action != "owners":
        raise ValueError("Only work owners accepts additional paths. Use work claim NAME --files FILE...")
    if args.files and args.action != "claim":
        raise ValueError("--files applies to work claim. Use work owners FILE... to look up owners.")
    if args.action in ("list", "status", "owners", "release") or args.action == "neighbours" and args.name:
        return True
    return args.action == "claim" and not any(
        (args.at, args.place, args.district, args.bounds, args.building, args.module, args.changed))


def thread(args):
    return getattr(args, "thread", None) or os.environ.get("CODEX_THREAD_ID")


def check_thread(name, owner, caller):
    if owner.get("thread") and owner["thread"] != caller:
        raise ValueError(f"{name} belongs to thread {owner['thread']}. Coordinate with that owner first.")


def checkout_file(value):
    path = Path(value)
    if (not path.parts or path.is_absolute() or ".." in path.parts or
            path.parts[0] in (".git", ".cache") or (ROOT / path).resolve() != ROOT / path or
            ((ROOT / path).exists() and not (ROOT / path).is_file())):
        raise ValueError("Choose a regular file relative to the checkout: " + value)
    return str(path)


def assignments():
    path = CACHE / "work.json"
    return json.loads(path.read_bytes()) if path.exists() else {}


def worker_owners(*, reservations_only=False):
    """Include requested new files and any additional files in the private edit tree."""
    result = {}
    for folder in sorted((CACHE / "workers/jobs").glob("*/edit")):
        job = folder.parent
        record = job / "owner.json"
        owner = json.loads(record.read_bytes()) if record.is_file() else {}
        files = set(owner.get("files", []))
        if not reservations_only:
            files.update(str(p.relative_to(folder)) for p in folder.rglob("*")
                         if p.is_file() and p.name != ".DS_Store")
        result[job.name] = dict(owner, files=sorted(files), submitted=(job / "ready.json").exists())
    return result


def owners(files, claims, workers):
    result = {file: [] for file in files}
    for kind, records in (("claim", claims), ("worker", workers)):
        for name, item in records.items():
            for file in item.get("files", []):
                if file in result:
                    result[file].append(dict(kind=kind, name=name, thread=item.get("thread"),
                                             note=item.get("note", "")))
    return result


def check_files(name, caller, files, *, claims=None, submitting=False):
    """Called under the roster lock. A claim and its own worker may coincide."""
    if not files:
        return
    if claims is None:
        claims = assignments()
    # Private copies can include a neighbour's work. Reserve before opening
    # another copy. On submission check explicit reservations and ready files.
    workers = worker_owners(reservations_only=submitting)
    for file, entries in owners(files, claims, workers).items():
        for owner in entries:
            if owner["name"] != name or (owner["thread"] and owner["thread"] != caller):
                who = owner["kind"] + " " + owner["name"]
                if owner["thread"]:
                    who += " (thread " + owner["thread"] + ")"
                raise ValueError(f"{file} is owned by {who}. Coordinate before claiming the file.")


def use_claim(args):
    """Share the interpretation and registration without copying a private scan."""
    tasks = assignments()
    if args.claim not in tasks:
        raise ValueError(f"Unknown assignment {args.claim}")
    task = tasks[args.claim]
    if getattr(args, "scan", None) or getattr(args, "scan_bounds", None):
        raise ValueError("Use the claimed reference or specify a separate scan")
    if "scan" in task:
        args.scan, args.scan_bounds = Path(task["scan"]), task["scan_bounds"]
    if args.command == "cost":
        if not args.building:
            raise ValueError("--claim applies to cost --building")
    elif not any((args.at, args.place, args.district, args.bounds, args.building, args.module, args.changed)):
        if not task.get("bounds"):
            raise ValueError(f"{args.claim} has no survey bounds. Supply an explicit area.")
        args.bounds = task["bounds"]


def work(args, bounds):
    if args.scan or args.scan_bounds:
        if args.action != "claim" or not args.scan or not args.scan_bounds:
            raise ValueError("Use work claim NAME with both --scan and --scan-bounds")
        from oxaudit import plate

        plate(args.scan, args.scan_bounds)
        if not bounds or not overlaps(bounds, args.scan_bounds):
            raise ValueError("Scan does not overlap the assignment")
    path = CACHE / "work.json"
    with lock(CACHE / "workers/roster.lock"), lock(CACHE / "work.lock"):
        tasks = assignments()
        name = args.name
        caller = thread(args)
        if args.action == "owners":
            if not name:
                raise ValueError("Use work owners FILE...")
            files = [checkout_file(f) for f in (name, *args.extra_files)]
            return dict(owners=owners(files, tasks, worker_owners()))
        if args.action == "status":
            workers = worker_owners()
            if name and name not in tasks and name not in workers:
                raise ValueError(f"Unknown assignment or worker {name}")
            return dict(claims={k: v for k, v in tasks.items() if not name or k == name},
                        workers={k: v for k, v in workers.items() if not name or k == name})
        if args.action in ("claim", "release") and not name:
            raise ValueError("Specify the assignment name, e.g. work claim west-houses --district new-botley")
        if args.action in ("claim", "release") and name in tasks:
            check_thread(name, tasks[name], caller)
        if args.action == "release":
            if name not in tasks:
                raise ValueError(f"Unknown assignment {name}")
            del tasks[name]
        if args.action == "claim":
            if name in tasks and not args.update:
                raise ValueError(f"{name} already claimed. Use --update to revise your assignment.")
            prior = tasks.get(name, {})
            files = prior.get("files", [])
            if args.files:
                files = sorted({checkout_file(f) for f in args.files})
            if not files and not (bounds or prior.get("bounds")):
                raise ValueError("Specify --files or a survey area such as --district or --bounds")
            check_files(name, caller, files, claims=tasks)
            tasks[name] = dict(
                prior, bounds=bounds or prior.get("bounds"),
                modules=args.modules or prior.get("modules", []),
                note=args.note or prior.get("note", ""),
                thread=caller, files=files,
                since=prior.get("since") or datetime.now(timezone.utc).isoformat(timespec="seconds"),
            )
            if args.scan:
                tasks[name].update(scan=str(args.scan.resolve()), scan_bounds=args.scan_bounds)
        if args.action in ("claim", "release"):
            atomic(path, json.dumps(tasks, indent=2).encode())
        if args.action in ("list", "release"):
            return tasks
        if name and name not in tasks:
            raise ValueError(f"Unknown assignment {name}")
        subject = tasks[name] if name else dict(bounds=bounds, modules=args.modules or [])
        neighbours = {}
        for key, task in tasks.items():
            if key == name:
                continue
            common = sorted(set(subject["modules"]) & set(task["modules"]))
            spatial = bool(subject.get("bounds") and task.get("bounds"))
            if common or spatial and overlaps(subject["bounds"], task["bounds"], args.gap):
                neighbours[key] = dict(
                    **task, overlap=spatial and overlaps(subject["bounds"], task["bounds"]), shared=common
                )
        return dict(name=name, **subject, neighbours=neighbours)
