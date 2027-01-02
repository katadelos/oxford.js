"""Scene-local source graph and measured workshop index."""
import json
from pathlib import Path
import os
import re
import subprocess
import tempfile

from oxquery import extent, overlaps
from oxsession import CACHE, TOOLS, Session, lock


def atomic(path, data):
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as out:
        out.write(json.dumps(data, separators=(",", ":")).encode())
    Path(out.name).replace(path)


def signature(file):
    st = file.stat()
    return [st.st_mtime_ns, st.st_size]


def graph(root, cache, override=None, *, staged=None):
    """Index each changed module once. A staged deletion shadows its old file."""
    suffixes = (".js", ".wgsl")
    files = {str(p.relative_to(root)): p for folder in ("src", "lib")
             for p in (root / folder).rglob("*") if p.suffix in suffixes}
    for name, replacement in (override or {}).items():
        if name.startswith(("src/", "lib/")) and name.endswith(suffixes):
            if replacement:
                files[name] = replacement
            else:
                files.pop(name, None)
    parser = TOOLS / "oxregister.cjs"
    with lock(cache / "modules.lock"):
        path = cache / "modules.json"
        data = json.loads(path.read_bytes()) if path.exists() else {}
        prior = data.get("modules", {}) if data.get("parser") == signature(parser) else {}
        stamps = {k: signature(v) for k, v in files.items()}
        changed = [[k, str(p)] for k, p in files.items() if prior.get(k, {}).get("stamp") != stamps[k]]
        modules = {k: prior[k] for k in files if k in prior}
        if changed:
            if not (CACHE / "recipes/node_modules/acorn").is_dir():
                raise ValueError("Install Acorn with npm install --prefix .cache/oxford/recipes --no-package-lock --no-save --ignore-scripts acorn@8.15.0")
            result = subprocess.run(["node", parser], text=True, input=json.dumps(dict(files=changed)), capture_output=True)
            if result.returncode:
                raise ValueError(result.stderr[:700])
            for k, item in json.loads(result.stdout).items():
                if signature(files[k]) != stamps[k]:
                    raise ValueError("Source changed while indexing " + k)
                modules[k] = dict(item, stamp=stamps[k])
                if os.environ.get("OXFORD_WORKER_JOB"):
                    modules[k]["baseSymbols"] = prior.get(k, {}).get("symbols", [])
        if staged:
            # Only a validated sync can publish this index with its files.
            # A failed attempt may have left a different index in staging.
            staged.unlink(missing_ok=True)
        if (changed or modules.keys() != prior.keys()) and (not override or staged) and not os.environ.get("OXFORD_WORKER_JOB"):
            atomic(staged or path, dict(parser=signature(parser), modules=modules))
    return modules


def dependencies(modules, roots):
    pending = list(roots)
    seen = {}
    for name in pending:
        if name in seen:
            continue
        item = modules.get(name)
        if not item:
            raise ValueError("Missing workshop module " + name)
        if "error" in item:
            raise ValueError(name + ": " + item["error"])
        seen[name] = item["stamp"]
        for dep, line, imports in item["imports"]:
            if dep not in modules:
                raise ValueError(f"{name}:{line} imports missing {dep}. Include both files in the same edit.")
            if "error" not in modules[dep]:
                missing = set(imports) - set(modules[dep]["symbols"])
                if missing:
                    raise ValueError(f"{name}:{line} needs {', '.join(sorted(missing))} from {dep}. Check the export and include both files.")
            pending.append(dep)
    return seen


def source(unit):
    return "src/" + unit[0] + ".js"


def validate(modules, unit):
    name = source(unit)
    deps = dependencies(modules, [name])
    symbols = modules[name]["symbols"]
    for symbol in unit[1:3]:
        if symbol not in ("ground", "world") and symbol not in symbols:
            raise ValueError(f"{name} has no workshop export {symbol}. Check the registration and source.")
    return deps


def scene_routes():
    from oxregistry import routing
    pin = os.environ.get("OXFORD_PINNED")
    data = json.loads((Path(pin) / "inputs.json").read_bytes()) if pin else {}
    if job := os.environ.get("OXFORD_WORKER_JOB"):
        data["synced"] = list(json.loads((Path(job) / "revision.json").read_bytes()))
    return data["routing"] if "routing" in data else routing(), set(data.get("synced", []))


def record_path(cache, unit):
    return cache / (unit[0].replace("/", ".") + "." + unit[1] + ".json")


def record_inputs(root, unit, touch, deps):
    return dict(unit=list(unit), deps=deps, touch=touch,
                renderer=signature(root / "tools/oxdevelop.js"),
                production=signature(root / "tools/oxproduction.js"),
                instrument=signature(TOOLS / "oxdevelop.cjs"),
                trace=signature(TOOLS / "oxtrace.cjs"),
                parser=signature(TOOLS / "oxregister.cjs"),
                terrain=signature(root / "src/data/terrain.bin"))


def recorded_plot(key, touch):
    """An explicit owner takes precedence in locate(). Reuse that decision
    only while every file in its measured import closure is unchanged.
    An edit adding an import changes the importing file's stamp.
    """
    routes, _ = scene_routes()
    if key not in routes["plots"]:
        return
    unit = tuple(routes["plots"][key])
    city = Session()
    try:
        record = json.loads(record_path(city.cache / "registry", unit).read_bytes())
        inputs = record["inputs"]
        deps = inputs["deps"]
        if source(unit) not in deps or inputs != record_inputs(city.root, unit, touch, deps):
            return
        if any(signature(city.root / path) != stamp for path, stamp in deps.items()):
            return
    except FileNotFoundError:
        return
    for model in record["models"]:
        if model["id"] == key:
            return unit, model


class Registry:
    def __init__(self, session="registry", touch=True):
        self.city = Session()
        self.browser = Session(session=session)
        self.cache = self.city.cache / "registry"
        self.touch = touch
        self.modules = graph(self.city.root, self.cache)
        routes, self.moved = scene_routes()
        self.plots = {key: tuple(unit) for key, unit in routes["plots"].items()}
        self.near = routes["neighbours"]
        self.groups = [(re.compile(pattern), [tuple(u) for u in units]) for pattern, units in routes["groups"]]
        self.builders = {(path, fn): mode for module in self.modules.values()
                         for path, fn, mode in module.get("builders", [])}
        areas = self.city.root / "tools/oxregions.json"
        self.areas = json.loads(areas.read_bytes()) if areas.exists() else {}
        self.units = {}
        for row in routes["units"]:
            unit = tuple(row)
            if source(unit) in self.modules:
                self.units.setdefault(source(unit), []).append(unit)
        children = {dep for name in self.units for dep, _, _ in self.modules[name].get("imports", [])}
        # Standalone street builders can be introduced with the source alone.
        # Never call a helper taking application-specific arguments.
        for name, item in self.modules.items():
            if not name.startswith("src/districts/") or name in children or not item.get("ids"):
                continue
            registered = {unit[1] for unit in self.units.get(name, [])}
            for fn, (start, end, arg) in item["functions"].items():
                if fn in registered or fn in item["calls"] or arg not in (None, "s", "ground"):
                    continue
                if not any(start <= line <= end for _, line in item["ids"]):
                    continue
                unit = (name[4:-3], fn, "ground") if arg == "ground" else (name[4:-3], fn)
                self.units.setdefault(name, []).append(unit)
        # An imported plot table or private helper can own the literal
        # while its caller owns the replayable workshop.
        self.addresses = {}
        for name, units in self.units.items():
            for path in self.plot_sources(name):
                for key, _ in self.modules.get(path, {}).get("ids", []):
                    self.addresses.setdefault(key, set()).update(units)
        for key, unit in self.plots.items():
            self.addresses.setdefault(key, set()).add(unit)
        self.by_call = {(name, u[1]): u for name, units in self.units.items() for u in units}
        self.by_name = {u[1]: u for u in self.by_call.values()}
        self.sites = {}
        self.models = {}
        self.imports = {}
        self.owners = {}
        self.contains = {}

    def plot_sources(self, name):
        """Cover a call split across files, without claiming shared architecture code."""
        seen = set()
        pending = [name]
        for path in pending:
            if path in seen:
                continue
            seen.add(path)
            for dep, _, _ in self.modules.get(path, {}).get("imports", []):
                if dep not in self.units and dep.startswith(("src/districts/", "src/colleges/", "src/university/",
                                                              "src/rail/", "src/union/", "src/water/")):
                    pending.append(dep)
        return seen

    def candidates(self, bounds):
        result = []
        for name, units in self.units.items():
            # A sync can move a complete plot away from its scheduling area.
            # Include all modified owners as well as the old spatial candidates.
            area = self.areas.get(name)
            near = area and overlaps(area, bounds)
            if not near and self.moved:
                near = bool(self.moved.intersection(dependencies(self.modules, [name])))
            if not near:
                # Only absolute run/site locations are useful for a registered
                # range. Local joinery and room coordinates can be near (0,0).
                field = "anchors" if area else "points"
                near = any(overlaps([x, y, x, y], bounds, 25) for x, y in self.modules[name].get(field, []))
            if near:
                result.extend(units)
        return result

    def survey_owner(self, key, frames):
        # A city measurement records the actual call chain. Exact plot
        # registrations can split a larger city call into smaller workshops.
        if key in self.plots:
            return self.plots[key]
        for frame in frames:
            owner = self.by_call.get((frame["source"], frame["function"]))
            if owner:
                return owner

    def search(self, query):
        """Find units worth measuring without a current city inventory."""
        for address, units in self.addresses.items():
            if query in address.lower() or address.endswith("/") and query.startswith(address.lower()):
                yield from sorted(units)
        for name, units in self.units.items():
            if query in name.lower():
                yield from units
        for pattern, units in self.groups:
            if pattern.match(query):
                yield from units

    def measure(self, keys):
        """Use a prefix only to schedule a build. Only emitted IDs establish ownership."""
        keys = [k for k in keys if k not in self.owners]
        if not keys:
            return
        self.record(self.plots[k] for k in keys if k in self.plots)
        self.record(u for k in keys if k not in self.owners for u in sorted(self.addresses.get(k, ())))
        prefixes = {k.partition("/")[0] for k in keys if k not in self.owners}
        if prefixes:
            self.record(u for key, units in self.addresses.items()
                        if key.partition("/")[0] in prefixes for u in sorted(units))
        missing = [k for k in keys if k not in self.owners]
        if missing:
            self.record(u for pattern, units in self.groups if any(map(pattern.match, missing)) for u in units)

    def locate(self, key):
        self.measure([key])
        if key not in self.owners:
            raise ValueError(f"No workshop emitted {key}. Check the ID, module export and scene imports.")
        unit = self.owners[key]
        return next(m for m in self.models[unit] if m["id"] == key)

    def neighbours(self, key, bounds):
        unit = self.owners[key]
        self.record(self.candidates(bounds) + [self.by_name[n] for n in self.near.get(unit[1], [])])
        return [k for k in self.find(bounds) if k != key]

    def record(self, units):
        stamps, paths, dirty = {}, {}, []
        for unit in dict.fromkeys(units):
            if unit in self.models:
                continue
            path = record_path(self.cache, unit)
            paths[unit] = path
            deps = validate(self.modules, unit)
            stamps[unit] = record_inputs(self.city.root, unit, self.touch, deps)
            if path.exists():
                data = json.loads(path.read_bytes())
                if data["inputs"] == stamps[unit] and "sites" in data:
                    self.sites[unit] = data["sites"]
                    self.add(unit, data["models"])
                    continue
            dirty.append(unit)
        if not dirty:
            return
        if "action==='register'" not in (self.city.root / "tools/oxdevelop.js").read_text():
            raise ValueError("Sync tools/oxdevelop.js and tools/oxregions.json into this scene to register workshops")
        result = self.browser.command("dev", action="register", touch=self.touch, id="workshop/registry",
                                      selection=dict(context=True, units=dirty))
        if "sites" not in result:
            raise ValueError("Sync tools/oxdevelop.js into this scene to measure workshop obstacles")
        for unit, models, sites in zip(dirty, result["registration"], result["sites"], strict=True):
            self.sites[unit] = sites
            self.add(unit, models)
            atomic(paths[unit], dict(inputs=stamps[unit], models=models, sites=sites))

    def add(self, unit, models):
        self.models[unit] = models
        def outlines(u):
            return {m["id"]: m["outline"] for m in self.models[u]}
        for model in models:
            key = model["id"]
            owner = model.get("owner")
            if owner and owner["function"] == "<module>" and owner["source"] == source(unit):
                owner["function"] = unit[1]
            other = self.owners.get(key)
            if not other:
                self.owners[key] = unit
                continue
            # A district can reach a registered range through another
            # builder (highSouth -> blueBoar -> blueBoarYards). Retain
            # the complete outline check even for these nested calls.
            for parent, child in ((unit, other), (other, unit)):
                name = source(parent)
                if name not in self.imports:
                    self.imports[name] = dependencies(self.modules, [name]).keys() - {name}
                direct = source(child) == name and child[1] in self.modules[name]["children"].get(parent[1], [])
                if direct or source(child) in self.imports[name]:
                    if child in self.contains.get(parent, set()) or outlines(child).items() <= outlines(parent).items():
                        self.contains.setdefault(parent, set()).add(child)
                        self.owners[key] = child
                        break
            else:
                raise ValueError(f"Duplicate workshop ID {key} in {other[1]} and {unit[1]}")

    def selection(self, units):
        units = list(dict.fromkeys(units))
        covered = {child for u in units for child in self.contains.get(u, ())}
        return [u for u in units if u not in covered]

    def find(self, bounds):
        return {m["id"]: unit for unit, models in self.models.items() for m in models
                if overlaps(extent(m["outline"]), bounds)}


def regions():
    """Coarse scheduling envelopes. Retain unchecked regions on a partial pass."""
    import math
    from oxregistry import PLOTS, workshop_units
    city = Session()
    dest = TOOLS / 'oxregions.json'
    areas = json.loads(dest.read_text()) if dest.exists() else {}
    points = {}
    sources = {source(unit) for unit in workshop_units()}
    for m in json.loads(city.snapshot.read_bytes())["architecture"] if city.snapshot.exists() else []:
        name = source(PLOTS[m["id"]]) if m["id"] in PLOTS else next(
            (frame["source"] for frame in (m.get("owner") or {}).get("frames", []) if frame["source"] in sources), None)
        if name:
            points.setdefault(name, []).extend(m["outline"])
    for path in (city.cache / "registry").glob("*.json"):
        if path.stem == "modules":
            continue
        item = json.loads(path.read_bytes())
        if all((city.root / k).exists() and signature(city.root / k) == v for k, v in item["inputs"]["deps"].items()):
            for m in item["models"]:
                points.setdefault(source(item["inputs"]["unit"]), []).extend(m["outline"])
    for name, outline in points.items():
        areas[name] = [50 * (math.floor if i < 2 else math.ceil)(x/50) for i, x in enumerate(extent(outline, 10))]
    dest.write_text('{\n' + ',\n'.join(f'  "{k}": {v}' for k, v in sorted(areas.items())) + '\n}\n')


if __name__ == "__main__":
    regions()
