"""Share large, identical mesh columns between independently tiled layouts."""
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from gzip import compress, decompress
import json
import re
from pathlib import Path
import struct
import zlib


def pages(packet):
    start = 0
    while start < len(packet):
        size, length = struct.unpack_from('<II', packet, start)
        data = start + 8
        start = data + size + length
        yield data, size, packet[data + size:start]


def columns(file):
    packet = decompress(file.read_bytes())
    for data, size, record in pages(packet):
        for shape in json.loads(record).get('shapes', ()):
            if not shape.get('attributes'):
                continue
            # compile-city stores consecutive attributes, LOD and base
            # indices padded to eight bytes. Their offsets are page-local.
            attributes = list(shape['attributes'].values())
            attributes.extend(level['index'] for level in shape.get('levels', ()))
            if shape.get('index'):
                attributes.append(shape['index'])
            first = attributes[0][0][1]
            kind, offset, count = attributes[-1][0]
            end = offset + count * int(re.search(r'\d+', kind)[0]) // 8
            if end > size:
                raise ValueError(f'Invalid shape in {file}')
            if end - first >= 2048:
                block = memoryview(packet)[data + first:data + end]
                yield (len(block), zlib.crc32(block)), (data, first)


def split(packet, spans):
    # Leave offsets intact. Empty spans compress to almost nothing and
    # the decoder can transfer each page without reassembling a tile.
    result = bytearray()
    for data, size, record in pages(packet):
        if data in spans:
            for offset, source, length in spans[data]:
                start = data + offset
                packet[start:start + length] = bytes(length)
            extra = json.dumps(spans[data], separators=(',', ':')).encode()
            record = record[:-1] + b',"columns":' + extra + b'}'
        result.extend(struct.pack('<II', size, len(record)))
        result.extend(memoryview(packet)[data:data + size])
        result.extend(record)
    return compress(result, compresslevel=6, mtime=0)


def replace(file, data):
    # Staged files can be hard links into the compiler cache.
    temp = file.with_suffix('.part')
    temp.write_bytes(data)
    temp.replace(file)


def share_columns(root, cache, manifest, published):
    # The city compiler already fingerprints the compressed packets. Index
    # the spans by those bytes, not by the unstable tile number. Pairing
    # is cheap and must run again if even one neighbour changes.
    old = {}
    recipe = [zlib.crc32(Path(__file__).read_bytes()), zlib.ZLIB_RUNTIME_VERSION]
    checksums = json.loads(manifest.read_bytes())['checksums']
    try:
        previous = json.loads(manifest.with_suffix(".columns.json").read_bytes())
        if previous.get('recipe') == recipe:
            old = previous
    except (FileNotFoundError, json.JSONDecodeError):
        pass
    index, outputs, names, packets = {}, {}, {}, {}
    prior = old.get('names', {})
    for file, key in checksums.items():
        if not file.startswith('pages/src/data/') or not file.endswith('.bin'):
            continue
        slot = file.removeprefix('pages/src/data/')
        packets[slot] = cache / 'city/objects' / key
        if key in prior:
            names[slot] = prior[key]

    def slot(file):
        return file.relative_to(root).as_posix()

    def identity(file):
        return checksums.get('pages/src/data/' + slot(file))

    def source(file):
        return packets[slot(file)]

    def scan(file):
        key = identity(file)
        if not key:
            yield from columns(file)
            return
        spans = old.get('spans', {}).get(key)
        if spans is None:
            spans = list(columns(source(file)))
        index[key] = spans
        for code, position in spans:
            yield tuple(code), position

    desktop, mobile = root / 'desktop', root / 'mobile'
    layouts = {d: json.loads((d / 'tiles.json').read_bytes()) for d in (desktop, mobile)}
    sources, fields = {}, {}
    pairs = defaultdict(list)
    savings = 0
    for directory, tiles in layouts.items():
        for i, tile in enumerate(tiles):
            file = directory / f'{i}.bin'
            if tile.get('kind') == 'field':
                # Identical planting packets need no second download.
                key = identity(file)
                if directory == desktop:
                    fields[key] = i
                elif key in fields:
                    tile['desktop'] = fields[key]
                    savings += source(file).stat().st_size
                    del packets[slot(file)]
                continue
            if tile['bytes'] < 128 * 1024:
                continue
            for key, location in scan(file):
                if directory == desktop:
                    sources[key] = i, location
                elif key in sources:
                    other, left = sources[key]
                    pairs[other, i].append((key[0], left, location))

    # Pair each tile at most once. Bound network fan-out and temporary
    # worker memory even where the spatial subdivisions differ greatly.
    used = set()
    matches = []
    for (a, b), spans in sorted(pairs.items(), key=lambda p: -sum(s[0] for s in p[1])):
        if sum(s[0] for s in spans) < 128 * 1024:
            break
        if (desktop, a) not in used and (mobile, b) not in used:
            matches.append((a, b, spans))
            used.update(((desktop, a), (mobile, b)))

    def pack(match):
        a, b, spans = match
        files = desktop / f'{a}.bin', mobile / f'{b}.bin'
        shared = root / 'columns' / f'{a}.bin'
        # The same inputs can match different subsets after a nearby
        # edit. Include the selected offsets as well as the packet pair.
        key = ':'.join([*map(identity, files), json.dumps(spans, separators=(',', ':'))])
        pair = old.get('pairs', {}).get(key)
        if pair is not None:
            saved, previous_names = pair
            if not saved:
                outputs[key] = pair
                return 0
            sources = [published / name for name in previous_names] if published else []
            if published and all(file.is_file() for file in sources):
                for src, dest in zip(sources, (*files, shared)):
                    names[slot(dest)] = src.name
                    packets[slot(dest)] = src
                layouts[desktop][a]['columns'] = layouts[mobile][b]['columns'] = a
                outputs[key] = (saved, a, b)
                return saved
        left, right = (bytearray(decompress(source(f).read_bytes())) for f in files)
        first, second = defaultdict(list), defaultdict(list)
        payload = bytearray()
        for length, (page, p), (other, q) in spans:
            start = page + p
            body = memoryview(left)[start:start + length]
            if body != memoryview(right)[other + q:other + q + length]:
                continue
            first[page].append((p, len(payload), length))
            second[other].append((q, len(payload), length))
            payload.extend(body)
        common = compress(payload, compresslevel=6, mtime=0)
        parts = split(left, first), split(right, second)
        saved = sum(source(f).stat().st_size for f in files) - len(common) - sum(map(len, parts))
        if saved < 16 * 1024:
            outputs[key] = (0, [])
            return 0
        outputs[key] = (saved, a, b)
        for file, data in zip((*files, shared), (*parts, common)):
            replace(file, data)
            packets[slot(file)] = file
            names.pop(slot(file), None)
        layouts[desktop][a]['columns'] = layouts[mobile][b]['columns'] = a
        return saved

    if matches:
        (root / 'columns').mkdir()
        with ThreadPoolExecutor(max_workers=4) as pool:
            savings += sum(pool.map(pack, matches))
    for directory, tiles in layouts.items():
        replace(directory / 'tiles.json', json.dumps(tiles, separators=(',', ':')).encode())
    print(f'Shared geometry saved {savings / 2**20:.1f} MiB')
    return dict(destination=manifest.with_suffix(".columns.json"), recipe=recipe, spans=index, pairs=outputs, known=names, checksums=checksums, packets=packets)


def save_columns(index, files):
    destination = index.pop("destination")
    raw = index.pop('checksums')
    index.pop('known')
    index.pop('packets')
    split = set()
    for key, pair in index['pairs'].items():
        if pair[0]:
            saved, a, b = pair
            paths = [f'desktop/{a}.bin', f'mobile/{b}.bin', f'columns/{a}.bin']
            index['pairs'][key] = (saved, [files[p] for p in paths])
            split.update(paths)
    index['names'] = {raw['pages/src/data/' + file]: name for file, name in files.items()
                      if file not in split}
    temp = destination.with_suffix('.part')
    temp.write_text(json.dumps(index, separators=(',', ':')))
    temp.replace(destination)
