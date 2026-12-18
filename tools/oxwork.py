"""Advisory spatial coordination in the shared checkout."""

import json
from datetime import datetime, timezone

from oxquery import overlaps
from oxsession import CACHE, lock


def work(args, bounds):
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
