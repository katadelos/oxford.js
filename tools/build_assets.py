"""The compiled Oxford directory. Street records have the same shape in every consumer."""
from concurrent.futures import ThreadPoolExecutor
from hashlib import blake2b, sha256
import json
from pathlib import Path

from paths import ROOT

WORLD = ROOT / 'dist/world'
CACHE = ROOT / '.cache/oxford/city'
VERSION = 1


def compact(value):
    return json.dumps(value, separators=(',', ':'), allow_nan=False)


def publish_asset(source, folder):
    name = blake2b(source.read_bytes(), digest_size=12).hexdigest() + source.suffix
    source.replace(folder / name)
    return name


def open_world(directory=WORLD):
    manifest = json.loads((directory / 'manifest.json').read_bytes())
    if manifest['version'] != VERSION:
        raise ValueError('Unsupported Oxford world. Run make world.')
    return manifest


def compile_directory(packets, survey=None):
    """Bind the compiler's temporary slot numbers to permanent immutable objects."""
    checksums = survey if survey is not None else json.loads((CACHE / 'city.json').read_bytes())['checksums']
    objects, files = {}, {}
    for path, key in checksums.items():
        if path.startswith('packets/') and path.endswith('.bin'):
            slot = path.removeprefix('packets/')
            if survey is not None and not (physical_layer(slot) or slot.startswith('doors-')):
                continue
            name = key[:24] + '.bin'
            objects[name] = CACHE / 'objects' / key
            files[slot] = 'objects/' + name

    def layer(table, prefix):
        tiles = json.loads((packets / table).read_bytes())
        for i, tile in enumerate(tiles):
            tile['packet'] = Path(files.pop(f'{prefix}{i}.bin')).name
        return tiles

    streets = {} if survey is not None else dict(street=layer('tiles.json', ''), unit=layer('units.json', 'unit-'))
    streets['doors'] = layer('doors.json', 'doors-')
    return dict(version=VERSION, files=dict(sorted(files.items())), streets=streets), objects


def revise_directory(temp, packets):
    """A local edit replaces a named resource or a row within its own layer."""
    manifest = open_world()
    files, streets = manifest['files'], manifest['streets']
    objects = {}
    for slot, change in packets.items():
        path = temp / change['file']
        name = sha256(path.read_bytes()).hexdigest()[:24] + '.bin'
        objects[name] = path
        if slot in files:
            files[slot] = 'objects/' + name
            continue
        layer, number = slot.removesuffix('.bin').split('-')
        tile = streets[layer][int(number)]
        if layer == 'street':
            tile['bytes'] = change['bytes']
        else:
            streets[layer][int(number)] = tile = change['tile']
        tile['packet'] = name
    return manifest, objects


def object_names(manifest):
    names = {Path(path).name for path in manifest['files'].values()}
    for tiles in manifest['streets'].values():
        names.update(tile['packet'] for tile in tiles)
    return names


class PacketChanges:
    """Stage only new immutable names. Keep the validated directory across publications."""

    def __init__(self, target, outputs):
        self.prefix = (target / 'objects').relative_to(ROOT).as_posix() + '/'
        self.retired = {key for key in outputs if key.startswith(self.prefix)}
        self.kept = {}
        self.outputs = outputs
        self.staged = set()

    def stage(self, directory, manifest, source):
        folder = directory / 'objects'
        folder.mkdir(exist_ok=True)
        names = object_names(manifest)
        additions = []
        for name in names - self.staged:
            key = self.prefix + name
            if key in self.retired:
                self.kept[key] = self.outputs[key]
                self.retired.remove(key)
            else:
                additions.append(name)

        # Keep several metadata operations in flight. Larger pools contend
        # on the same destination directory. Each name has a single writer.
        def link(batch):
            for name in batch:
                (folder / name).hardlink_to(source(name))

        if additions:
            with ThreadPoolExecutor(max_workers=4) as pool:
                list(pool.map(link, (additions[i::4] for i in range(4))))
        self.staged.update(names)


def write_world(directory, manifest, objects, changes):
    changes.stage(directory, manifest, objects.__getitem__)
    (directory / 'manifest.json').write_text(compact(manifest))


def physical_layer(name):
    terrain = ('horizon.bin', 'wallingford.bin', 'western.bin', 'oxford.bin', 'full/atlas.bin', 'skyline.bin')
    return name in terrain or name.startswith(('terrain/', 'physics-'))


def physical_inputs(manifest):
    # Paint, materials, shape libraries and mesh encodings are independent
    # of the physical survey. Door order determines the order of tied hinges.
    files = manifest['files']
    return ({k: v for k, v in files.items() if physical_layer(k)},
            [tile['packet'] for tile in manifest['streets']['doors']])
