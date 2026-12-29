"""Pin all files reached by a viewer to a single release, with per-file cache keys."""
from gzip import compress, decompress
from hashlib import blake2b, sha256
import json
from pathlib import Path


def compact(value):
    return json.dumps(value, separators=(',', ':'))


def asset_name(source, suffix):
    key = blake2b(digest_size=12)
    with source.open('rb') as stream:
        while chunk := stream.read(1024 * 1024):
            key.update(chunk)
    return key.hexdigest() + suffix


def publish_asset(source, folder):
    name = asset_name(source, source.suffix)
    source.replace(folder / name)
    return name


def street_directory(tiles):
    # Changing the paint on a shop changes its packet address. Keep the
    # spatial index independent of those addresses.
    profiles = {}
    kinds = []
    names = bytearray()
    for tile in tiles:
        profile = (tile.get('kind'), tile['western'], tile.get('reach'))
        kinds.append(profiles.setdefault(profile, len(profiles)))
        names.extend(bytes.fromhex(tile['packet'].removesuffix('.bin')))
    if len(names) != 12 * len(tiles):
        raise ValueError('Invalid street packet address')
    # The bounds of an opening can have fractional metres. Keep all four
    # coordinates exactly as supplied, even along a shared street edge.
    index = dict(profiles=list(profiles), kinds=kinds,
                 bounds=list(zip(*(t['bounds'] for t in tiles))),
                 sizes=[t['bytes'] for t in tiles], nodes=[t['nodes'] for t in tiles],
                 compactSavings=[t.get('compactSaving', 0) for t in tiles],
                 libraries=[t.get('libraries') for t in tiles])
    return {'tiles': compact(index).encode(), 'packets': names}


def publish_world(data, folder, manifest, existing, retained):
    # The compiler has already addressed each compressed object by its
    # contents. Use the first twelve bytes directly in the street index.
    folder.mkdir()
    files = {}
    staged = set()
    for path, key in json.loads(manifest.read_bytes())['checksums'].items():
        if not path.startswith('pages/src/data/') or not path.endswith('.bin'):
            continue
        slot = path.removeprefix('pages/src/data/')
        name = files[slot] = key[:24] + '.bin'
        if name in existing:
            retained.add(name)
        elif name not in staged:
            (folder / name).hardlink_to(manifest.parent / 'objects' / key)
            staged.add(name)

    def read(index, prefix):
        tiles = json.loads((data / index).read_bytes())
        for i, tile in enumerate(tiles):
            tile['packet'] = files.pop(f'{prefix}{i}.bin')
        return tiles

    streets = read('desktop/tiles.json', 'desktop/')
    units = read('desktop/units.json', 'desktop/unit-')
    doors = read('mobile/doors.json', 'mobile/doors-')
    offsets = [len(streets), len(streets) + len(units)]
    for name, payload in street_directory(streets + units + doors).items():
        file = data / (name + '.bin')
        file.write_bytes(compress(payload, compresslevel=6, mtime=0))
        files['desktop/' + file.name] = publish_asset(file, folder)

    # Both device catalogues resolve to the same directory, dictionary
    # and lazy libraries. Ground and evening lighting remain independent.
    for key, name in list(files.items()):
        if key in ('desktop/tiles.bin', 'desktop/packets.bin', 'desktop/shared.bin') or key.startswith('desktop/shapes-'):
            files['mobile/' + Path(key).name] = name
    return {k: 'world/' + v for k, v in files.items()}, offsets


def update_world(temp, target, folder, last, packets, existing, retained):
    """Replace independent street and lighting records without repacking the city."""
    archives = last['archives'].copy()
    folder.mkdir()

    def stage(path, name):
        if name not in existing and not (folder / name).exists():
            (folder / name).hardlink_to(path)
        return name

    units, doors = last['units']['offsets']
    names = bytearray(decompress((target / archives['desktop/packets.bin']).read_bytes()))
    old = decompress((target / archives['desktop/tiles.bin']).read_bytes())
    index = json.loads(old)
    for slot, change in packets.items():
        path = temp / change['file']
        name = stage(path, sha256(path.read_bytes()).hexdigest()[:24] + '.bin')
        if slot in archives:
            archives[slot] = 'world/' + name
            continue
        kind, number = slot.removesuffix('.bin').split('-')
        if kind == 'desktop/street':
            i, limit = int(number), units
        elif kind == 'desktop/unit':
            i, limit = units + int(number), doors
        elif kind == 'mobile/doors':
            i, limit = doors + int(number), len(index['kinds'])
        else:
            raise ValueError(f'Unknown independent street slot {slot}')
        if i >= limit:
            raise ValueError(f'Invalid independent street slot {slot}')
        names[i * 12:i * 12 + 12] = bytes.fromhex(name[:-4])
        if kind == 'desktop/street':
            index['sizes'][i] = change['bytes']
            continue
        tile = change['tile']
        for field, key in [('bytes', 'sizes'), ('compactSaving', 'compactSavings'), ('nodes', 'nodes')]:
            if field in tile:
                index[key][i] = tile[field]
        for axis, value in zip(index['bounds'], tile['bounds'], strict=True):
            axis[i] = value
        profile = [tile.get('kind'), tile['western'], tile.get('reach')]
        if profile not in index['profiles']:
            index['profiles'].append(profile)
        index['kinds'][i] = index['profiles'].index(profile)

    for key, data in [('tiles.bin', compact(index).encode()), ('packets.bin', names)]:
        if key == 'tiles.bin' and data == old:
            continue
        file = temp / key
        file.write_bytes(compress(data, compresslevel=6, mtime=0))
        name = stage(file, asset_name(file, '.bin'))
        archives['desktop/' + key] = archives['mobile/' + key] = 'world/' + name
    retained.update(names[i:i+12].hex() + '.bin' for i in range(0, len(names), 12))
    retained.update(path.removeprefix('world/') for path in archives.values())
    retained.intersection_update(existing)
    return archives
