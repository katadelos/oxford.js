"""Advisory spatial coordination in the shared checkout."""

import json
from datetime import datetime, timezone
from pathlib import Path

from oxquery import overlaps
from oxsession import CACHE, lock


def use_claim(args):
    """Share the interpretation and registration without copying a private scan."""
    path = CACHE / "work.json"
    tasks = json.loads(path.read_text()) if path.exists() else {}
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
        args.bounds = task["bounds"]


def work(args, bounds):
    if args.scan or args.scan_bounds:
        if args.action != "claim" or not args.scan or not args.scan_bounds:
            raise ValueError("Use work claim NAME with both --scan and --scan-bounds")
        from oxaudit import plate

        plate(args.scan, args.scan_bounds)
        if not overlaps(bounds, args.scan_bounds):
            raise ValueError("Scan does not overlap the assignment")
    path = CACHE / "work.json"
    with lock(CACHE / "work.lock"):
        tasks = json.loads(path.read_text()) if path.exists() else {}
        name = args.name
        if args.action in ("claim", "release") and not name:
            raise ValueError("Specify the assignment name, e.g. work claim west-houses --district new-botley")
        if args.action == "release":
            if name not in tasks:
                raise ValueError(f"Unknown assignment {name}")
            del tasks[name]
        if args.action == "claim":
            if name in tasks and not args.update:
                raise ValueError(f"{name} already claimed. Use --update to revise your assignment.")
            tasks[name] = dict(
                bounds=bounds,
                modules=args.modules or [],
                note=args.note,
                since=datetime.now(timezone.utc).isoformat(timespec="seconds"),
            )
            if args.scan:
                tasks[name].update(scan=str(args.scan.resolve()), scan_bounds=args.scan_bounds)
        if args.action in ("claim", "release"):
            tmp = path.with_suffix(".tmp")
            tmp.write_text(json.dumps(tasks, indent=2))
            tmp.replace(path)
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
            if common or overlaps(subject["bounds"], task["bounds"], args.gap):
                neighbours[key] = dict(
                    **task, overlap=overlaps(subject["bounds"], task["bounds"]), shared=common
                )
        return dict(name=name, **subject, neighbours=neighbours)
