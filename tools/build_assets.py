"""Pin all files reached by a viewer to a single release, with per-file cache keys."""
from gzip import compress, decompress
from hashlib import blake2b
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
    # spatial index independent of those addresses, including shared columns.
    profiles = {}
    kinds = []
    names = bytearray()
    columns = []
    for i, tile in enumerate(tiles):
        profile = (tile.get('kind'), tile['western'], tile.get('reach'))
        kinds.append(profiles.setdefault(profile, len(profiles)))
        names.extend(bytes.fromhex(tile['packet'].removesuffix('.bin')))
        if 'columns' in tile:
            columns.append(i)
            names.extend(bytes.fromhex(tile['columns'].removesuffix('.bin')))
    if len(names) != 12 * (len(tiles) + len(columns)):
        raise ValueError('Invalid street packet address')
    # The bounds of an opening can have fractional metres. Keep all four
    # coordinates exactly as supplied, even along a shared street edge.
    index = dict(profiles=list(profiles), kinds=kinds, columns=columns,
                 bounds=list(zip(*(t['bounds'] for t in tiles))),
                 sizes=[t['bytes'] for t in tiles], nodes=[t['nodes'] for t in tiles],
                 libraries=[t.get('libraries') for t in tiles])
    return {'tiles': compact(index).encode(), 'packets': names}


def publish_world(data, folder, columns, existing=None, retained=None):
    # Logical slots can move without touching their stored or public bytes.
    # Stage only new content. Reuse the published directory at handover.
    folder.mkdir()
    files = {}
    known = columns['known']
    staged = set()
    for slot, source in columns['packets'].items():
        name = files[slot] = known.get(slot) or asset_name(source, '.bin')
        if existing and name in existing:
            retained.add(name)
        elif name not in staged:
            (folder / name).hardlink_to(source)
            staged.add(name)
    from build_columns import save_columns
    save_columns(columns, files)
    doors = json.loads((data / 'mobile/doors.json').read_bytes())
    for i, tile in enumerate(doors):
        tile['packet'] = files.pop(f'mobile/doors-{i}.bin')
    offsets = {}
    for layout in ('mobile', 'desktop'):
        file = data / layout / 'tiles.json'
        tiles = json.loads(file.read_bytes())
        for i, tile in enumerate(tiles):
            path = f"desktop/{tile.pop('desktop')}" if 'desktop' in tile else f'{layout}/{i}'
            tile['packet'] = files[path + '.bin']
            if 'columns' in tile:
                tile['columns'] = files[f"columns/{tile['columns']}.bin"]
        # Independent meshes and doors have no shared columns. Place them
        # last so their packet addresses stay contiguous in both layouts.
        units = json.loads(file.with_name('units.json').read_bytes())
        for i, tile in enumerate(units):
            tile['packet'] = files.pop(f'{layout}/unit-{i}.bin')
        offsets[layout] = [len(tiles), len(tiles) + len(units)]
        for name, payload in street_directory(tiles + units + doors).items():
            manifest = file.with_name(name + '.bin')
            manifest.write_bytes(compress(payload, compresslevel=6, mtime=0))
            files[f'{layout}/{name}.bin'] = publish_asset(manifest, folder)
    # Inline only the bootstrap, terrain and named libraries. Per-street
    # objects travel with their selected layout, never both directories.
    return {k: 'world/' + v for k, v in files.items() if not Path(k).stem.isdecimal()}, offsets


def update_world(temp, target, folder, last, packets, existing, retained):
    """Replace independent street and lighting records without repacking the city."""
    archives = last['archives'].copy()
    folder.mkdir()

    def stage(path):
        name = asset_name(path, '.bin')
        if name not in existing and not (folder / name).exists():
            (folder / name).hardlink_to(path)
        return name

    updates = {'mobile': {}, 'desktop': {}}
    for slot, change in packets.items():
        name = stage(temp / change['file'])
        if slot in archives:
            archives[slot] = 'world/' + name
            continue
        layout, part = slot.removesuffix('.bin').split('/')
        kind, number = part.split('-')
        layouts = updates if kind == 'doors' else [layout]
        for dest in layouts:
            units, doors = last['units']['offsets'][dest]
            i = (doors if kind == 'doors' else units) + int(number)
            if kind not in ('unit', 'doors') or (kind == 'unit' and i >= doors):
                raise ValueError(f'Unknown independent street slot {slot}')
            updates[dest][i] = name, change.get('tile', {})

    for layout, changes in updates.items():
        directory, addresses = f'{layout}/tiles.bin', f'{layout}/packets.bin'
        names = bytearray(decompress((target / archives[addresses]).read_bytes()))
        if changes:
            old = decompress((target / archives[directory]).read_bytes())
            index = json.loads(old)
            for i, (name, tile) in changes.items():
                offset = (i + len(index['columns'])) * 12
                names[offset:offset + 12] = bytes.fromhex(name[:-4])
                for field, key in [('bytes', 'sizes'), ('nodes', 'nodes'), ('libraries', 'libraries')]:
                    if field in tile:
                        index[key][i] = tile[field]
                if 'bounds' in tile:
                    for axis, value in zip(index['bounds'], tile['bounds'], strict=True):
                        axis[i] = value
                kind, western, reach = index['profiles'][index['kinds'][i]]
                profile = [tile.get('kind', kind), tile.get('western', western), tile.get('reach', reach)]
                if profile not in index['profiles']:
                    index['profiles'].append(profile)
                index['kinds'][i] = index['profiles'].index(profile)
            for key, data in [(directory, compact(index).encode()), (addresses, names)]:
                if key == directory and data == old:
                    continue
                file = temp / key.replace('/', '-')
                file.write_bytes(compress(data, compresslevel=6, mtime=0))
                archives[key] = 'world/' + stage(file)
        # A packet can be shared by several units or by both layouts.
        # Retire its old file only after the last reference has gone.
        retained.update(names[i:i+12].hex() + '.bin' for i in range(0, len(names), 12))
    retained.update(path.removeprefix('world/') for path in archives.values())
    retained.intersection_update(existing)
    return archives
