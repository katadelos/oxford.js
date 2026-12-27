"""Small, read-only authoring queries and selection of focused checks."""
import json
import subprocess

from oxsession import CACHE, TOOLS, Session, lock


def parsers(commands):
    p = commands.add_parser("recipe", help="look up production definitions, callers and dependent modules")
    p.add_argument("terms", nargs="*")
    p.add_argument("--example", help="src/path.js:line:column returned by recipe")
    p.add_argument("--limit", type=int, default=3)
    p = commands.add_parser("packet", help="compact ownership, evidence and next check")
    p.add_argument("name")
    p.set_defaults(session=None, gap=25, baseline=False)
    p = commands.add_parser("check", help="choose a focused component, assembly or route check")
    p.add_argument("building")
    p.add_argument("--part")
    p.add_argument("--elevation")
    p.add_argument("--context", action="store_true")
    p.add_argument("--session")
    p.add_argument("--desktop", action="store_true")
    p.add_argument("--path", nargs="+", action="append")
    p.add_argument("--full", action="store_true")


def recipe(args):
    if not 1 <= args.limit <= 30 or not (args.terms or args.example):
        raise ValueError("Give a symbol or --example and a limit from 1 to 30")
    if not (CACHE / "recipes/node_modules/acorn").exists():
        raise ValueError("Install Acorn with npm install --prefix .cache/oxford/recipes --no-package-lock --no-save --ignore-scripts acorn@8.15.0")
    session = Session()
    with lock(session.cache / "recipes.lock"):
        request = dict(cache=str(session.cache), terms=args.terms, limit=args.limit, example=args.example)
        proc = subprocess.run(["node", TOOLS / "oxrecipes.cjs"], cwd=session.root, text=True,
                              input=json.dumps(request), capture_output=True)
        if proc.returncode:
            raise ValueError(proc.stderr[:750])
        return json.loads(proc.stdout)


def current_survey():
    from oxsession import stamp
    session = Session()
    return (session.snapshot.exists() and session.state.exists()
            and json.loads(session.state.read_bytes()) == stamp(session.root))


def packet(args):
    from oxdevelop import open_work
    from oxbrief import keep
    from oxselection import directory
    data = open_work(args)
    out = keep(data, "building units period source inferred bounds surveyNs schedule checks referenceSheet unsupported")
    out["surveyCurrent"] = current_survey()
    out["owner"] = keep(data.get("owner") or {}, "source line function")
    out["near"] = data["neighbours"][:12]
    out["claims"] = list(data["claims"]) if data["bounds"] else None
    out["faces"] = {f["elevation"]: [f["openings"], f["parts"]] for f in data["elevations"]}
    out["references"] = list(data["references"])
    out["photos"] = sorted(p.parent.name for p in (directory(args.name) / "photos").glob("*/registration.json"))
    from oxreview import observations
    out["observations"] = {}
    for photo in out["photos"]:
        reg = json.loads((directory(args.name) / "photos" / photo / "registration.json").read_bytes())
        record = observations(reg)
        if record.exists():
            out["observations"][photo] = list(json.loads(record.read_bytes()))
    out["components"] = [c["id"] for c in data["components"]]
    command = "check " if data["units"] else "render --building "
    out["next"] = "./oxford " + ("--scene " + args.scene + " " if args.scene else "") + command + args.name
    return out


def check(args, parser):
    from oxdevelop import catalog
    from oxregistry import snapshot_index, model_for
    from re import sub
    name = args.building
    options = []
    if args.path:
        if args.part or args.context or args.elevation:
            raise ValueError("Use --path separately from workshop controls")
        cmd = ["audit", "--building", name, "--streets"]
        for path in args.path:
            cmd.extend(["--path", *path])
    else:
        options = ["--session", args.session or sub("[^a-zA-Z0-9_-]", "-", name)[-24:]]
        if not args.desktop:
            options.append("--touch")
        if args.elevation:
            options.extend(["--elevation", args.elevation])
        kinds = catalog()
        if any(c["id"] == name for c in kinds) and not args.part and not args.context:
            cmd = ["component", name]
        else:
            cmd = ["sheet", name]
            if args.part:
                options.extend(["--part", args.part])
                registered = any(addr["part"] == args.part and (not args.elevation or addr["elevation"] == args.elevation)
                                 for c in kinds if c["building"] == name for v in c["variants"]
                                 for addr in [v, *v.get("also", [])])
                stock = False
                if not args.context and not registered:
                    # Only a current survey can select a stock cut automatically.
                    with snapshot_index() as (db, _):
                        model = model_for(db, name) if db is not None else None
                    hits = [o for f in (model or {}).get("elevations", [])
                            if not args.elevation or f["id"] == args.elevation
                            for o in f["openings"] if o["id"] == args.part]
                    stock = len(hits) == 1 and hits[0].get("leaf")
                if not args.context and (registered or stock):
                    cmd = ["component", "--building", name]
                else:
                    options.extend(["--views", "front,oblique"])
            elif not args.context:
                options.extend(["--views", "elevation,left"])
            if args.context:
                options.append("--context")
                if not args.part:
                    options.extend(["--views", "elevation,left,right"])
    return parser.parse_args((["--scene", args.scene] if args.scene else []) + cmd + options +
                             (["--full"] if args.full else []))
