"""Pin all files reached by a viewer to a single release, with per-file cache keys."""
from gzip import compress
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
    for layout in ('mobile', 'desktop'):
        file = data / layout / 'tiles.json'
        tiles = json.loads(file.read_bytes())
        for i, tile in enumerate(tiles):
            path = f"desktop/{tile.pop('desktop')}" if 'desktop' in tile else f'{layout}/{i}'
            tile['packet'] = files[path + '.bin']
            if 'columns' in tile:
                tile['columns'] = files[f"columns/{tile['columns']}.bin"]
        # The input may share an inode with the compiler cache.
        manifest = file.with_suffix('.bin')
        manifest.write_bytes(compress(compact(tiles + doors).encode(), compresslevel=6, mtime=0))
        files[f'{layout}/tiles.bin'] = publish_asset(manifest, folder)
    # Inline only the bootstrap, terrain and named libraries. Per-street
    # objects travel with their selected layout, never both directories.
    return {k: 'world/' + v for k, v in files.items() if not Path(k).stem.isdecimal()}
