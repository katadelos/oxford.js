"""Build the Oxford world archive, web viewer and city analysis."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from gzip import compress
from hashlib import blake2b, file_digest
from build_assets import (CACHE, WORLD, VERSION, PacketChanges, compact, compile_directory, object_names, open_world,
                          physical_inputs, publish_asset, revise_directory, write_world)
from pathlib import Path
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

from paths import ROOT
from oxsession import node_env

SITE = ROOT / 'dist/pages'
CI = os.getenv('GITHUB_ACTIONS') == 'true'
PAGES_LIMIT = 2**30
TARGET = Path(os.environ.get('CARGO_TARGET_DIR') or ROOT / '.cache/oxford/cargo-target').resolve()
IMAGE = re.compile(r'assets/(?:(?:maps|sheldonian|props)/[\w.-]+\.webp|menu\.webp|landscape/oak\.jpg|plants/bark\.jpg)')
MUSIC = re.compile(r'assets/music/[\w-]+\.mp3')
TERRAIN = 'src/data/terrain.bin'
# The last terrain columns are much denser than the graphs. Split them
# across requests so the solver starts while street geometry is arriving.
CITY_PAGE = 3 * 1024 * 1024
BUNDLES = ('viewer.bin', 'webgpu.bin', 'places.bin', 'rooms.bin', 'people.bin', 'actors.bin',
           'cattle.bin', 'steps.bin', 'nursery.bin', 'cat-close.bin')
LINK_TOOLS = {'tools/build-city.cjs', 'tools/district-modules.cjs',
              'tools/district-edit.cjs', 'tools/district-colours.cjs'}


def compiler_markup(html):
    # A new title or loading screen leaves the survey and art sources intact.
    tags = re.findall(r'<[^>]+\bid="(?:sheldonian|terrain|oakBark|blend)"[^>]*>', html)
    return '<!doctype html>' + ''.join(tags)


def compact_maps(site, changed, last):
    # Match the dimensions of the source viewer, including its pixel rounding.
    sizes = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
        import {plates,plateLimit} from './src/survey/plates.js'
        console.log(JSON.stringify(plates.map(([key,,,w,h])=>{
          const scale=plateLimit(key)/2/Math.max(w,h)
          return [key,Math.round(w*scale),Math.round(h*scale)]
        })))
    """], cwd=ROOT))
    directory = Path('assets/maps/compact')
    (site / directory).mkdir()
    options = ['-q', '90', '-m', '2']
    recipe = [sizes, options, stamp(Path(shutil.which('cwebp')))]

    def encode(sheet):
        key, width, height = sheet
        source = Path('assets/maps') / f'{key}.webp'
        dest = directory / source.name
        if last.get('map_recipe') == recipe and source.as_posix() not in changed:
            (site / dest).hardlink_to(SITE / dest)
        else:
            subprocess.run(['cwebp', '-quiet', '-resize', str(width), str(height),
                            *options, site / source, '-o', site / dest], check=True)

    with ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(encode, sizes))
    return recipe


def compile_simulation(directory, manifest, previous, changed, before, atlas):
    """Bake from the physical layers alone. No renderer or web package is required."""
    env = node_env()
    baker = TARGET / 'release/oxford-bake'
    inputs = previous.get('inputs', [])
    city = directory / 'world.oxcity'
    same = before and physical_inputs(manifest) == physical_inputs(before)
    if same and inputs and changed.isdisjoint(inputs) and previous['baker'] == stamp(baker):
        city.hardlink_to(WORLD / 'world.oxcity')
        print('Reusing physical city')
    else:
        imports = directory.parent / 'simulation-inputs.json'
        command = ['node', ROOT / 'tools/sim-world.cjs', '--world',
                   WORLD if same else directory, '--inputs', imports]
        if before and not same:
            command.extend(['--shared', WORLD])
        if atlas:
            command.append('--atlas-stdin')
        with subprocess.Popen(command, cwd=ROOT, env=env, stdin=subprocess.PIPE if atlas else None,
                              stdout=subprocess.PIPE) as source:
            output = [baker, city, *([WORLD / 'world.oxcity'] if before else [])]
            with subprocess.Popen(output, cwd=ROOT, env=env, stdin=source.stdout) as bake:
                source.stdout.close()
                if atlas:
                    with source.stdin:
                        source.stdin.write(atlas().read_bytes())
            if source.wait():
                raise subprocess.CalledProcessError(source.returncode, command)
            if bake.returncode:
                raise subprocess.CalledProcessError(bake.returncode, output)
        inputs = json.loads(imports.read_bytes()) + ['tools/sim-world.cjs', 'tools/compiled-world.cjs']
    return dict(inputs=inputs, baker=stamp(baker))


def simulation_bundles(site, previous):
    stage = site.parent
    # Pin the worker, solver, physical city and roof survey to one release.
    resources = {
        'simulation-worker.js': ROOT / 'src/engine/simulation/bridgeWorker.js',
        'simulation.wasm': TARGET / 'wasm32-unknown-unknown/release/oxford_bridge.wasm',
    }
    bundles, inputs = {}, {}
    baker = TARGET / 'release/oxford-bake'

    def reuse(key):
        name = previous['bundles'][key]
        (site / name).hardlink_to(SITE / name)
        bundles[key] = name

    def gzip(data):
        return compress(data, compresslevel=6, mtime=0)

    def publish(key, data):
        packed = stage / (key + '.bin')
        packed.write_bytes(data)
        bundles[key] = publish_asset(packed, site)

    before = previous.get('simulation_inputs', {})
    for key, source in resources.items():
        inputs[key] = stamp(source)
        if inputs[key] == before.get(key):
            reuse(key)
        else:
            publish(key, gzip(source.read_bytes()))
    city = WORLD / 'world.oxcity'
    surveys = {'simulation.bin': stage / 'web.oxcity', 'roofs.bin': stage / 'web.roofs'}
    inputs['surveys'] = [stamp(city), stamp(baker), CITY_PAGE]
    if inputs['surveys'] == before.get('surveys'):
        sizes = previous['survey_sizes']
        metadata = previous['city_metadata']
        reuse('roofs.bin')
        for i, _ in enumerate(range(0, sizes['simulation.bin'], CITY_PAGE)):
            reuse(f'city-{i}.bin')
    else:
        result = subprocess.check_output([baker, '--web', city, *surveys.values()])
        metadata = json.loads(result)['metadata']
        # The viewer addresses train aisles by service ID. It never reads
        # the full inspection directory of several thousand other routes.
        del metadata['routes'], metadata['seats']
        metadata['aisles'] = {str(i): metadata['aisles'][i] for i in metadata['trains']}
        sizes = {key: file.stat().st_size for key, file in surveys.items()}
        # Give the solver independently inflatable ranges of its single
        # allocation. Compress independently but publish in address order.
        with ThreadPoolExecutor() as pool, surveys['simulation.bin'].open('rb') as source:
            roofs = pool.submit(gzip, surveys['roofs.bin'].read_bytes())
            pages = pool.map(gzip, iter(lambda: source.read(CITY_PAGE), b''))
            publish('roofs.bin', roofs.result())
            for i, data in enumerate(pages):
                publish(f'city-{i}.bin', data)
    return bundles, inputs, sizes, metadata


def street_recordings(site, survey):
    # Continuous beds only need to be present while audible. Keep short
    # one-shot effects together so a bell or a hoof never waits on a fetch.
    directory = ROOT / 'assets/sound'
    info = json.loads((directory / 'street-fx.json').read_bytes())
    pcm = (directory / 'street-fx.bin').read_bytes()
    loops = ('rainStreet', 'rainRoof', 'rainSquall', 'snowDrift', 'streamFlow', 'bridgeLap',
             'lockRush', 'tavern', 'cycleChain', 'tramRoll', 'drive', 'motorTyres', 'motorPull')

    def publish(name, data):
        # Separate the high bytes of quiet samples from the noisy low bytes.
        path = site / 'sound.bin'
        path.write_bytes(compress(data[::2] + data[1::2], compresslevel=3, mtime=0))
        survey[f'sound/{name}.bin'] = publish_asset(path, site)

    for name in loops:
        [(at, length)] = info['samples'].pop(name)
        publish(name, pcm[2*at:2*(at+length)])
    effects = bytearray()
    for clips in info['samples'].values():
        for clip in clips:
            at, length = clip
            clip[0] = len(effects) // 2
            effects.extend(pcm[2*at:2*(at+length)])
    publish('street', effects)
    return dict(**info, loops=loops)


def viewer_assets(html):
    # The source viewer alone uses the unprocessed cover photograph.
    html = re.sub(r' data-cover="[^"]+"', '', html)
    return dict.fromkeys([*IMAGE.findall(html), *MUSIC.findall(html),
                          'assets/preview.jpg', 'lib/LICENSE'])


def check_pages_minimum(manifest, objects):
    # Count only files guaranteed to ship. A revised directory may still
    # refer to immutable files from the previous publication.
    files = dict(manifest['files'])
    del files['skyline.bin']
    names = object_names(dict(files=files, streets=manifest['streets']))
    city = sum(objects.get(name, WORLD / 'objects' / name).stat().st_size for name in names)
    assets = sum((ROOT / name).stat().st_size for name in viewer_assets((ROOT / 'index.html').read_text()))
    print(f'Pages before bundles and compact maps: {(city + assets) / 2**20:.1f} MiB '
          f'({city / 2**20:.1f} city, {assets / 2**20:.1f} assets)')
    if city + assets > PAGES_LIMIT:
        raise SystemExit('Required city and assets exceed 1 GiB before web packaging.')


def compile_viewer(site, last, changed, packets, join_world):
    target = SITE
    html = (ROOT / 'index.html').read_text(encoding='utf-8')
    import_map = re.search(r'<script type="importmap">(.*?)</script>', html, re.DOTALL)
    entry = re.search(r"""import\(['"](\./[^'"]+\.js)['"]\)""", html)
    if not import_map or not entry:
        raise SystemExit('index.html must specify an import map and a module entry point')
    site.mkdir()
    # Include the source and licence for each new asset in the viewer.
    credits = {p.relative_to(ROOT).as_posix(): p.read_text(encoding='utf-8')
               for pattern in ('*/credits.md', '*/LICENSE*.txt', 'materials/*/credits.json')
               for p in sorted((ROOT / 'assets').glob(pattern))}
    if credits:
        text = compact(credits).replace('<', r'\u003c').replace('/', r'\/')
        html = html.replace('<style>', f'<script type="application/json" id="assetCredits">{text}</script>\n<style>', 1)
    # Only the source viewer decodes the survey photograph at runtime.
    cover = re.search(r' data-cover="[^"]+"', html)[0]
    for path in viewer_assets(html):
        dest = site / path
        dest.parent.mkdir(parents=True, exist_ok=True)
        source = ROOT / path
        cached = target / path
        # A city recompile need not recopy the unchanged maps and media.
        if last and cached.is_file() and last['inputs'].get(path) == stamp(source):
            dest.hardlink_to(cached)
        else:
            shutil.copy2(source, dest)
    map_recipe = compact_maps(site, changed, last)
    # Validate the previous publication once, then keep each product whose
    # imports are unchanged. A city miss need not invalidate the hosted JS.
    recipes = last.get('bundle_inputs', {})
    bundle_inputs = {}
    if changed.isdisjoint(LINK_TOOLS) and not any(key.startswith('.cache/') for key in changed):
        for name in BUNDLES:
            if name in recipes and changed.isdisjoint(recipes[name]):
                bundle_inputs[name] = recipes[name]
    if len(bundle_inputs) < len(BUNDLES):
        options = []
        options.extend(f'--skip={name}' for name in bundle_inputs)
        subprocess.run(['node', ROOT / 'tools/build-city.cjs', site, *options],
                       env=node_env(), check=True)
    if bundle_inputs:
        print('Reusing', ', '.join(bundle_inputs))
        for name in bundle_inputs:
            cached = target / last['bundles'][name]
            (site / name).hardlink_to(cached)
    if len(bundle_inputs) < len(BUNDLES):
        bundle_inputs.update(json.loads(site.with_name('bundle-inputs.json').read_text()))
    loader = (ROOT / 'tools/loader.js').read_text()
    html = html.replace(import_map[0], '').replace(entry[0], 'loadViewer()')
    html = html.replace('<script type="module">', f'<script>\n{loader}')
    # Maps, recordings and viewer scripts have no dependency on the city.
    sounds = {}
    recordings = street_recordings(site, sounds)
    subprocess.run(['cwebp', '-quiet', '-resize', '1920', '0', '-q', '90', '-m', '2',
                    site / 'assets/menu.webp', '-o', site / 'assets/menu-small.webp'], check=True)
    join_world()
    world = open_world()
    # The physical bake consumes the skyline. Viewers use the baked city
    # and never request that intermediate measurement.
    world['files'].pop('skyline.bin')
    archives = world['files']
    with ThreadPoolExecutor(max_workers=1) as pool:
        simulation = pool.submit(simulation_bundles, site, last)
        packets.stage(site, world, lambda name: WORLD / 'objects' / name)
        bundles, simulation_inputs, sizes, metadata = simulation.result()
    streets = site / 'streets.bin'
    streets.write_bytes(compress(compact(world['streets']).encode(), compresslevel=6, mtime=0))
    bundles['streets.bin'] = publish_asset(streets, site)
    bundles.update({name: publish_asset(site / name, site) for name in BUNDLES})
    # Pin the release at load time. A loaded document keeps a
    # coherent release even if the host replaces index.html during a visit.
    # Only inline requests that can start before the viewer module runs.
    # Keep the survey catalogue cacheable across viewer and markup edits.
    initial = {key: path for key, path in archives.items()
               if key.endswith('/fields.bin') or key in ('shared.bin', 'scans.bin', 'compact/scans.bin')}
    catalog = site / 'catalogue.bin'
    # Keep addresses pinned by the HTML out of the survey catalogue. A
    # street repaint can replace its packet list while keeping this file.
    survey = {key: archives[key] for key in sorted(archives) if key not in initial}
    survey.update(sounds)
    catalog.write_bytes(compress(compact(dict(files=survey, metadata=metadata, recordings=recordings)).encode(),
                                 compresslevel=6, mtime=0))
    bundles['catalogue.bin'] = publish_asset(catalog, site)
    selector = (ROOT / 'src/engine/capacity.js').read_text().replace('export ', '')
    site_html = html.replace(loader, selector + 'const worldFiles=' + compact(initial | bundles) + '\n' + loader)
    site_html = site_html.replace(TERRAIN, archives['horizon.bin']).replace(cover, '')
    # Small screens otherwise decode the full 3840 × 2160 menu photograph
    # and retain its 32 MiB bitmap under the map. Select before first paint.
    site_html = site_html.replace('</style>', '@media(max-width:960px) and (max-height:960px){'
                                 '#loading{background-image:url("assets/menu-small.webp")}}\n</style>', 1)
    # Reserve the final decompressed span before the worker reads its first page.
    site_html = site_html.replace('id="terrain"', 'id="terrain" '
                                  f'data-city-bytes="{sizes["simulation.bin"]}" '
                                  f'data-city-page="{CITY_PAGE}" '
                                  f'data-roof-bytes="{sizes["roofs.bin"]}"')
    (site / 'index.html').write_text(site_html, encoding='utf-8')
    return dict(bundles=bundles, survey_sizes=sizes, city_metadata=metadata, bundle_inputs=bundle_inputs, simulation_inputs=simulation_inputs,
                map_recipe=map_recipe)


def stamp(path):
    # Checkout and cache extraction both assign new timestamps on CI.
    # Compare actual contents there and keep cheap local edit detection.
    if CI:
        with open(path, 'rb') as source:
            digest = file_digest(source, lambda: blake2b(digest_size=16))
        return [digest.hexdigest(), path.stat().st_size]
    info = path.stat()
    return [info.st_mtime_ns, info.st_size]


def stamps(files):
    return {p.relative_to(ROOT).as_posix(): stamp(p) for p in files}


def tree(path, published_as=None):
    # One stat per file, including detection of missing or extra packets.
    result = {}

    def visit(directory, prefix):
        with os.scandir(directory) as entries:
            for item in entries:
                name = prefix + item.name
                if item.is_dir(follow_symlinks=False):
                    visit(item.path, name + '/')
                elif item.is_file():
                    result[name] = stamp(item)
    if path.is_dir():
        visit(path, (published_as or path).relative_to(ROOT).as_posix() + '/')
    return result


def sources(survey):
    tools = ROOT / 'tools'
    names = (['lint-pavements.cjs', 'pavements.js', 'city.js', 'complexity.js', 'oxroute.js',
              'node-runtime.cjs', 'node-stage.cjs',
              'oxindex.js', 'oxowners.js', 'oxviewer.js'] if survey else
             ['world.rs', 'geometry.rs', 'geometry-node.rs', 'aerial.rs', 'frontage.rs',
              'tiles.rs', 'attributes.rs', 'instances.rs', 'tile_workers.rs', 'tile-workers.cjs',
              'terrain.rs', 'cover.rs', 'lanterns.rs', 'transport.rs', 'surfaces.rs',
              'build-city.cjs', 'node-stage.cjs', 'node-runtime.cjs', 'city-store.cjs', 'build-units.cjs', 'unit-light.cjs', 'opening-jobs.cjs', 'district-jobs.cjs',
              'district-modules.cjs', 'district-colours.cjs', 'district-edit.cjs', 'repaint.rs', 'repaint.cjs', 'unit-workers.cjs',
              'build_assets.py', 'loader.js', 'pack-atlas.cjs', 'compiled-world.cjs', 'sim-world.cjs', 'sim-cargo'])
    result = stamps([ROOT / 'index.html', *(tools / name for name in names),
                     tools / 'build.py', tools / 'paths.py', tools / 'oxsession.py',
                     tools / 'landscape/compile.mjs', tools / 'landscape/compile.rs'])
    for directory in ('src', 'lib', 'assets'):
        result.update(tree(ROOT / directory))
    if not survey:
        # Capture potential imports before the first build that uses them.
        result.update(stamps(tools.glob('*.js')))
        rust = ROOT / 'sim'
        result.update(stamps([rust / 'Cargo.lock', rust / 'protocol.json', rust / 'core/src/traffic/rules.json',
                              tools / 'sim-protocol.py',
                              *rust.glob('*.toml'), *rust.glob('*/Cargo.toml'),
                              *rust.glob('*/build.rs'), *rust.glob('*/include/*.h'), *rust.glob('*/src/**/*.rs')]))
    packages = ROOT / '.cache/oxford/node_modules'
    for module in ('esbuild', '@napi-rs/canvas', 'meshoptimizer'):
        result.update(stamps([packages / module / 'package.json']))
    return result


def build_inputs(files, manifest, kind):
    # The world, simulation and JS bundles record their actual import graphs.
    # Changing an interface or shader does not invalidate a physical city.
    if kind == 'survey':
        return files
    # core/build.rs checks all four generated bindings even on a native build.
    # Other bridge sources only feed WebAssembly. The runner and the physical
    # baker feed the native build, whose published city is a viewer input.
    used = {'tools/sim-cargo', 'tools/sim-protocol.py', 'src/engine/simulation/protocol.js',
            'sim/protocol.json', 'sim/bridge/include/OxfordProtocol.h', 'sim/bridge/src/layout.rs',
            'tools/build.py', 'tools/build_assets.py'}
    used.update(key for key in files if key.startswith('sim/') and key.count('/') == 1)
    if kind == 'world':
        used.update(manifest.get('dependencies', ()))
        used.update(manifest.get('simulation', {}).get('inputs', ()))
        used.update(manifest.get('units', {}).get('sources', ()))
        used.update(('tools/compiled-world.cjs', 'tools/landscape/compile.mjs', 'tools/landscape/compile.rs'))
        return {k: v for k, v in files.items()
                if k in used or k.startswith(('.cache/', 'sim/core/', 'sim/bake/', 'sim/cli/'))}
    used.update(LINK_TOOLS)
    used.update(('tools/loader.js', 'src/engine/capacity.js', 'src/survey/plates.js',
                 'src/engine/simulation/bridgeWorker.js', 'sim/bridge/Cargo.toml', 'sim/bridge/build.rs'))
    for inputs in manifest.get('bundle_inputs', {}).values():
        used.update(inputs)
    return {k: v for k, v in files.items() if k in used or k.startswith(('sim/core/', 'sim/bridge/src/'))
            or not k.startswith(('src/', 'tools/', 'sim/'))}


def compiler_inputs(root=ROOT):
    executables = {}
    for command in ('node', 'rustc'):
        if command and (exe := shutil.which(command)):
            executables[exe] = subprocess.check_output([exe, '--version'], text=True).strip() if CI else stamp(Path(exe))
    if CI:
        executables['libdeflate'] = subprocess.check_output(['pkg-config', '--modversion', 'libdeflate'], text=True).strip()
    return dict(layout=VERSION, markup=compiler_markup((root / 'index.html').read_text()), executables=executables)


@contextmanager
def publish(temp):
    # Keep every displaced path until the last rename, including the
    # manifest. Reverse in order if any part of publication fails.
    moved = []

    def move(src, dest):
        src.rename(dest)
        moved.append((src, dest))

    def replace(src, dest, packets=None):
        # Merge immutable additions while the old catalogue is still live.
        # Carry its directory through the swap, then retire obsolete names.
        # Every move, including the directory handoff, can be reversed.
        carry = packets and packets.kept
        if carry:
            added = temp / 'added'
            move(src / 'objects', added)
            for path in list(added.iterdir()):
                move(path, dest / 'objects' / path.name)
            move(dest / 'objects', src / 'objects')
        if dest.exists():
            move(dest, temp / f'previous-{len(moved)}')
        move(src, dest)
        if carry:
            for key in packets.retired:
                move(ROOT / key, added / Path(key).name)

    try:
        yield replace
    except BaseException:
        for src, dest in reversed(moved):
            dest.rename(src)
        raise


def compile_units(temp, last, changed):
    temp.mkdir()
    units = last['units']
    previous = dict(data=units['data'], state=units['state'], changed=sorted(changed))
    (temp / 'previous.json').write_text(compact(previous))
    result = subprocess.run(['node', ROOT / 'tools/build-units.cjs', temp], cwd=ROOT, env=node_env())
    if result.returncode == 2:
        # A changed physical contract requires a new survey.
        return None
    result.check_returncode()
    return json.loads((temp / 'units.json').read_bytes())


@contextmanager
def city_survey(packets, before):
    """Receive the immutable physical inputs while the drawing packs its meshes."""
    reader, writer = os.pipe()
    with os.fdopen(reader, 'rb') as pipe, os.fdopen(writer, 'wb') as output:
        command = ['node', ROOT / 'tools/build-city.cjs', packets, '--world', str(writer)]
        with subprocess.Popen(command, cwd=ROOT, env=node_env(), pass_fds=(writer,)) as process:
            output.close()
            data = pipe.readline()
            if data:
                survey, sources = compile_directory(packets, json.loads(data))

                def read_atlas():
                    key = pipe.read().decode()
                    if not re.fullmatch('[0-9a-f]{64}', key):
                        raise ValueError('Missing lamp atlas')
                    name = key[:24] + '.bin'
                    survey['files']['full/atlas.bin'] = 'objects/' + name
                    sources[name] = CACHE / 'objects' / key
                    return sources[name]

                # A previous world needs the complete input list to decide
                # whether to rebake. A fresh survey can start immediately.
                atlas = None
                if 'full/atlas.bin' not in survey['files']:
                    if before:
                        read_atlas()
                    else:
                        atlas = read_atlas
                yield survey, sources, atlas
            if process.wait():
                raise subprocess.CalledProcessError(process.returncode, command)
            if not data:
                raise ValueError('City compiler did not deliver the physical survey')


def compile_world(temp, last, changed, compiler, changes, pages, tools):
    folder = temp / 'world'
    folder.mkdir()
    before = open_world() if last else None
    previous = last.get('units')
    patch = None
    simulation = None

    def bake(manifest, atlas=None):
        tools.result()
        return compile_simulation(folder, manifest, last.get('simulation', {}), changed, before, atlas)

    # A mixed edit can patch a street and rebuild the runner independently.
    # Keep the full change set for the physical bake below.
    if previous:
        survey = changed.intersection(last['dependencies'])
        survey.update(changed.intersection(previous['sources']))
        survey.update(key for key in changed if key.startswith('.cache/') or key == 'tools/build_assets.py')
        if survey and survey.issubset(previous['sources']):
            patch = compile_units(temp / 'units', last, survey)
    if patch is not None:
        units = dict(previous, data=patch['data'], state=patch['state'])
        dependencies = last['dependencies']
        manifest, objects = revise_directory(temp / 'units', patch['packets'])
    elif previous and not survey:
        manifest, objects = before, {}
        units, dependencies = previous, last['dependencies']
        print('Reusing terrain and streets')
    else:
        (temp / 'compiler.html').write_text(compiler['markup'])
        packets = temp / 'packets'
        with city_survey(packets, before) as (survey, sources, atlas):
            if not before or physical_inputs(survey) != physical_inputs(before):
                write_world(folder, survey, sources, changes)
            simulation = bake(survey, atlas)
        dependencies = json.loads((temp / 'dependencies.json').read_bytes())
        units = json.loads((temp / 'units.json').read_bytes())
        manifest, objects = compile_directory(packets)
        if physical_inputs(survey) != physical_inputs(manifest):
            raise ValueError('Physical inputs changed during street packing')
    if pages:
        check_pages_minimum(manifest, objects)
    if before != manifest:
        write_world(folder, manifest, objects, changes)
    if simulation is None:
        simulation = bake(manifest)
    return dict(units=units, dependencies=dependencies, simulation=simulation)


def build(kind, *, pages=False, tools=None, world=None):
    dist = SITE.parent
    dist.mkdir(exist_ok=True)
    survey = kind == 'survey'
    target = {'survey': dist / 'oxford-city.json', 'world': WORLD, 'viewer': SITE}[kind]
    manifest = dist / f'.{kind}.json'
    compiler = None if survey else compiler_inputs()

    def world_inputs():
        return stamps([WORLD / 'manifest.json', WORLD / 'world.oxcity'])

    def join_world():
        world.result()
        files.update(world_inputs())

    files = sources(survey)
    last = {}
    if manifest.exists():
        try:
            last = json.loads(manifest.read_text())
        except json.JSONDecodeError:
            pass
    if last:
        outputs = stamps([target]) if survey and target.is_file() else tree(target)
        if last.get('compiler') != compiler or last.get('outputs') != outputs:
            last = {}
    previous = last.get('inputs', {})
    # Only wait here if an unchanged world could skip viewer assembly.
    if kind == 'viewer' and last and all(k.startswith('dist/world/') or files.get(k) == v
                                         for k, v in previous.items()):
        join_world()
    before = build_inputs(files, last, kind)
    required = {'world': ('release/oxford-run', 'release/oxford-bake'),
                'viewer': ('wasm32-unknown-unknown/release/oxford_bridge.wasm',)}
    def binaries():
        return {f: stamp(TARGET / f) if (TARGET / f).is_file() else None for f in required.get(kind, ())}

    if last and previous == before:
        if tools is not None:
            tools.result()
        if survey or last.get('binaries') == binaries():
            print(f'Oxford {kind} is up to date')
            return

    with tempfile.TemporaryDirectory(dir=dist) as folder:
        temp = Path(folder)
        packets = PacketChanges(target, last.get('outputs', {}))
        changed = {k for k in before.keys() | previous.keys() if before.get(k) != previous.get(k)}
        if survey:
            with (temp / target.name).open('wb') as output:
                subprocess.run(['node', '--max-old-space-size=7168', ROOT / 'tools/lint-pavements.cjs', '--city'],
                               cwd=ROOT, stdout=output, check=True)
            metadata = {}
        elif kind == 'world':
            metadata = compile_world(temp, last, changed, compiler, packets, pages, tools)
        else:
            metadata = compile_viewer(temp / target.name, last, changed, packets, join_world)

        before = build_inputs(files, metadata, kind)
        current = sources(survey)
        if kind == 'viewer':
            current.update(world_inputs())
        after = build_inputs(current, metadata, kind)
        if before != after or (not survey and compiler != compiler_inputs()):
            raise SystemExit('Sources changed during the build. Previous outputs preserved. Run again.')
        if survey:
            published = {target.relative_to(ROOT).as_posix(): stamp(temp / target.name)}
        else:
            published = tree(temp / target.name, published_as=target)
            published.update(packets.kept)
            if kind == 'world' and not (temp / 'world/manifest.json').exists():
                published = last['outputs'] | published
            size = sum(info[1] for info in published.values())
            if kind == 'viewer' and size > PAGES_LIMIT:
                raise SystemExit('Pages exceeds 1 GiB. Previous outputs preserved.')
            print(f'{target.name.title()} {size / 2**20:.1f} MiB total')
        pending = temp / 'build.json'
        pending.write_text(compact(dict(inputs=before, outputs=published, compiler=compiler,
                                        binaries=binaries(), **metadata)))
        with publish(temp) as replace:
            if kind == 'world' and not (temp / 'world/manifest.json').exists():
                replace(temp / 'world/world.oxcity', WORLD / 'world.oxcity')
            else:
                replace(temp / target.name, target, packets)
            replace(pending, manifest)
        print('Built', target.relative_to(ROOT))


def compile_tools(pages):
    cargo = ROOT / 'tools/sim-cargo'
    subprocess.run([cargo, 'build', '--locked', '--release', '-p', 'oxford-bake', '-p', 'oxford-run'],
                   cwd=ROOT, check=True)
    if pages:
        subprocess.run([cargo, 'build', '--locked', '--release', '--target', 'wasm32-unknown-unknown',
                        '-p', 'oxford-bridge', '--lib'], cwd=ROOT, check=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    targets = parser.add_mutually_exclusive_group()
    targets.add_argument('--survey', action='store_true')
    targets.add_argument('--world', action='store_true')
    args = parser.parse_args()
    if os.environ.get('OXFORD_FROZEN_BUILD') != '1':
        from oxbuild import request
        try:
            print(json.dumps(request('survey' if args.survey else 'world' if args.world else 'build')))
        except (ValueError, OSError, subprocess.SubprocessError) as exc:
            sys.exit(f"Oxford build: {exc}")
        sys.exit(0)
    # Cargo and the scene compiler consume the same frozen sources. The
    # first consumer of the native binaries is the physical bake.
    with ThreadPoolExecutor() as pool:
        tools = None if args.survey else pool.submit(compile_tools, not args.world)
        subprocess.run(['node', ROOT / 'tools/landscape/compile.mjs'], cwd=ROOT, check=True)
        if args.survey:
            build('survey')
        elif args.world:
            build('world', tools=tools)
        else:
            world = pool.submit(build, 'world', pages=True, tools=tools)
            build('viewer', world=world)
