"""Build the static Pages site and the downloadable standalone viewer."""
import argparse
from base64 import b64encode
from contextlib import contextmanager, ExitStack
from gzip import compress
from build_assets import compact, publish_asset, publish_world, update_world
from pathlib import Path
import json
import mmap
import os
import re
import shutil
import subprocess
import sys
import tempfile

from paths import ROOT
from oxsession import browser_env, lock

OUTPUT = ROOT / 'dist/index.html'
SITE = ROOT / 'dist/pages'
IMAGE = re.compile(r'assets/(?:(?:maps|sheldonian|props)/[\w.-]+\.webp|landscape/oak\.jpg|plants/bark\.jpg)')
MUSIC = re.compile(r'assets/music/[\w-]+\.mp3')
TERRAIN = 'src/data/terrain.bin'
RELIEF = OUTPUT.with_name('.relief.bin')
OFFLINE = OUTPUT.with_name('.offline.bin')
BUNDLES = ('viewer.bin', 'webgpu.bin', 'rooms.bin', 'people.bin', 'botanic.bin', 'crawley.bin', 'steps.bin', 'scans.bin')


def unit_script(data, palette):
    # Embedded shop signs can contain arbitrary text, including HTML.
    script = ('globalThis.oxfordUnits=' + compact(data) + ';\n' +
              'globalThis.oxfordPaints=' + compact(palette) + ';\n')
    return script.replace('<', r'\u003c').encode()


def update_standalone(output, last, data, palette):
    # The program and all the base64 sheets are identical. Copy both
    # spans directly, moving the offsets after the edited schedule.
    left, right = last['encoded']['units']
    payload = unit_script(data, palette)
    delta = len(payload) - (right - left)
    if not delta:
        # The staged file must remain independent of the live release.
        # A copy-on-write clone need only dirty the palette's own pages.
        if sys.platform == 'darwin':
            subprocess.run(['cp', '-c', OUTPUT, output], check=True)
        else:
            shutil.copyfile(OUTPUT, output)
        with output.open('r+b') as dest:
            dest.seek(left)
            dest.write(payload)
        return last['encoded']
    with OUTPUT.open('rb') as src, output.open('wb') as dest:
        with mmap.mmap(src.fileno(), 0, access=mmap.ACCESS_READ) as mapping, memoryview(mapping) as view:
            dest.write(view[:left])
            dest.write(payload)
            dest.write(view[right:])
    return {name: [a + delta if a >= right else a, b + delta if b >= right else b]
            for name, (a, b) in last['encoded'].items()}


def standalone(output, html, script, relief, reuse, data_source, palette, packets):
    # One Unicode string containing all the encoded maps, scripts and music
    # costs several times the size of the finished file. Emit each asset
    # directly, using blocks divisible by three for uninterrupted base64.
    assets = re.compile('|'.join([IMAGE.pattern, MUSIC.pattern, re.escape(TERRAIN)]))
    mime = {'.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.bin': 'application/octet-stream'}
    encoded = {}
    with ExitStack() as stack:
        dest = stack.enter_context(output.open('wb'))
        # Only a validated full release contains reusable data URLs. Copy
        # just their bodies, so moving a tag or editing the loader is safe.
        previous = reuse and reuse['full'] and reuse.get('encoded')
        if previous:
            source = stack.enter_context(OUTPUT.open('rb'))
            mapping = stack.enter_context(mmap.mmap(source.fileno(), 0, access=mmap.ACCESS_READ))
            data = stack.enter_context(memoryview(mapping))

        def write(text):
            dest.write(text.encode())

        def embed(name, path):
            if previous and name in previous:
                left, right = previous[name]
                current = stamp(path)
                size = 4 * ((current[1] + 2) // 3)
                if (name == TERRAIN or reuse['inputs'].get(name) == current) and (
                        0 <= left <= right <= len(data) and right - left == size):
                    dest.write(data[left:right])
                    return
            with path.open('rb') as src:
                while block := src.read(3 * 1024 * 1024):
                    dest.write(b64encode(block))

        def section(text):
            start = 0
            for match in assets.finditer(text):
                write(text[start:match.start()])
                path = relief if match[0] == TERRAIN else ROOT / match[0]
                write(f'data:{mime[path.suffix]};base64,')
                offset = dest.tell()
                embed(match[0], path)
                encoded[match[0]] = [offset, dest.tell()]
                start = match.end()
            write(text[start:])

        before, after = html.split('loadViewer()')
        section(before)
        start = dest.tell()
        dest.write(unit_script(data_source, palette))
        encoded['units'] = [start, dest.tell()]
        write('loadViewer("data:application/octet-stream;base64,')
        dest.write(b64encode(script.read_bytes()))
        write('",{')
        # Filesystem and worker completion order may differ across builds.
        for name, path in sorted(packets.items()):
            write(f'"{name}":"')
            embed(name, path)
            write('",')
        write('})')
        section(after)
    return encoded


def compiler_markup(html):
    # A new title or loading screen leaves the survey and art sources intact.
    tags = re.findall(r'<[^>]+\bid="(?:sheldonian|terrain|oakBark|blend)"[^>]*>', html)
    return '<!doctype html>' + ''.join(tags)


def compile_viewer(site, output, reuse, last, changed, windrush=False, existing=None, retained=None, patch=None):
    target = SITE.with_name('windrush') if windrush else SITE
    html = (ROOT / 'index.html').read_text(encoding='utf-8')
    import_map = re.search(r'<script type="importmap">(.*?)</script>', html, re.DOTALL)
    entry = re.search(r"""import\(['"](\./[^'"]+\.js)['"]\)""", html)
    if not import_map or not entry:
        raise SystemExit('index.html must specify an import map and a module entry point')
    site.mkdir()
    # Include the source and licence for each new asset in both products.
    credits = {p.relative_to(ROOT).as_posix(): p.read_text(encoding='utf-8')
               for pattern in ('*/credits.md', '*/LICENSE*.txt', 'materials/*/credits.json')
               for p in sorted((ROOT / 'assets').glob(pattern))}
    if credits:
        text = compact(credits).replace('<', r'\u003c').replace('/', r'\/')
        html = html.replace('<style>', f'<script type="application/json" id="assetCredits">{text}</script>\n<style>', 1)
    # Hosted layouts have their own field grids. Only source and offline
    # viewers decode the survey photograph at runtime.
    cover = re.search(r' data-cover="[^"]+"', html)[0]
    for path in dict.fromkeys([*IMAGE.findall(html.replace(cover, '')), *MUSIC.findall(html), 'assets/preview.jpg', 'lib/LICENSE']):
        dest = site / path
        dest.parent.mkdir(parents=True, exist_ok=True)
        source = ROOT / path
        cached = target / path
        if reuse and cached.is_file() and reuse['inputs'].get(path) == stamp(source):
            dest.hardlink_to(cached)
        else:
            shutil.copy2(source, dest)
    deps = site.with_name('dependencies.json')
    if not reuse:
        site.with_name('compiler.html').write_text(compiler_markup(html))
    # Validate the previous publication once, then keep each product whose
    # imports are unchanged. A city miss need not invalidate the hosted JS.
    wanted = (*BUNDLES, 'offline.bin') if output else BUNDLES
    recipes = last.get('bundle_inputs', {})
    bundle_inputs = {}
    # Only edits accepted by the street worker are independent of the
    # downloaded program. A changed drawing still requires a new link.
    paint_files = changed.intersection(patch['state']['colours']) if patch else set()
    offline_inputs = changed - paint_files
    link_tools = {'tools/build-city.cjs', 'tools/district-modules.cjs',
                  'tools/district-edit.cjs', 'tools/district-colours.cjs'}
    if changed.isdisjoint(link_tools) and not any(key.startswith('.cache/') for key in changed):
        for name in wanted:
            inputs = offline_inputs if name == 'offline.bin' else changed
            if name in recipes and inputs.isdisjoint(recipes[name]):
                bundle_inputs[name] = recipes[name]
    same_program = 'offline.bin' in bundle_inputs
    if not reuse or len(bundle_inputs) < len(wanted):
        options = ['--windrush'] if windrush else [] if output else ['--pages-only']
        if reuse:
            options.append('--reuse')
        options.extend(f'--skip={name}' for name in bundle_inputs)
        subprocess.run(['node', ROOT / 'tools/build-city.cjs', site, *options],
                       env=browser_env(), check=True)
    if bundle_inputs:
        print('Reusing', ', '.join(bundle_inputs))
        for name in bundle_inputs:
            cached = OFFLINE if name == 'offline.bin' else target / last['bundles'][name]
            (site / name).hardlink_to(cached)
    if len(bundle_inputs) < len(wanted):
        bundle_inputs.update(json.loads(site.with_name('bundle-inputs.json').read_text()))
    loader = (ROOT / 'tools/loader.js').read_text()
    html = html.replace(import_map[0], '').replace(entry[0], 'loadViewer()')
    html = html.replace('<script type="module">', f'<script>\n{loader}')
    if patch is not None:
        units = dict(last['units'], data=patch['data'], state=patch.get('state'))
    elif reuse:
        units = last['units']
    else:
        units = {} if windrush else json.loads(site.with_name('units.json').read_bytes())
    encoded, palette = {}, {}
    if output:
        if same_program:
            palette = last['palette'].copy()
            for file in paint_files.intersection(palette):
                state = patch['state']
                palette[file] = [state['paints'].get(f'{file}#{i}', css)
                                 for i, css in enumerate(state['colours'][file]['paints'])]
        else:
            palette = dict(sorted(json.loads(site.with_name('palette.json').read_bytes()).items()))
        offline = site / 'offline.bin'
        # The downloaded viewer builds its own streets but samples the same
        # measured light field. A repainted return invalidates its strip too.
        lighting = re.compile(r'(?:transport|light-\d+|desktop/lamps)\.bin')
        repaint = {name: site.parent / 'units' / packet['file']
                   for name, packet in (patch or {}).get('packets', {}).items() if lighting.fullmatch(name)}
        if patch is not None and not repaint and same_program:
            encoded = update_standalone(output, last, units['data'], palette)
        else:
            if reuse:
                packets = {key: target / path for key, path in reuse['archives'].items() if lighting.fullmatch(key)}
                packets.update(repaint)
            else:
                data = site / 'src/data'
                packets = {key: data / key for key in ('transport.bin', 'desktop/lamps.bin')}
                packets.update({p.name: p for p in data.glob('light-*.bin')})
            packets['scans.bin'] = site / 'scans.bin'
            encoded = standalone(output, html, offline, RELIEF if reuse else site.with_name('relief.bin'),
                                 reuse, units['data'], palette, packets)
        offline.rename(site.with_name('offline.bin'))
    if patch is not None:
        dependencies = last['dependencies']
        archives = update_world(site.parent / 'units', target, site / 'world', last, patch['packets'], existing, retained)
    elif reuse:
        dependencies = reuse['dependencies']
        archives = reuse['archives']
        print('Reusing terrain and shared streets')
    else:
        dependencies = json.loads(deps.read_text())
        cache = ROOT / '.cache/oxford'
        manifest = cache / 'city' / ('windrush.json' if windrush else 'city.json')
        archives, units['offsets'] = publish_world(site / 'src/data', site / 'world', manifest, existing, retained)
        shutil.rmtree(site / 'src')
    bundles = {name: publish_asset(site / name, site) for name in BUNDLES}
    # The HTML is the only mutable entry. A loaded document keeps a
    # coherent release even if the host replaces index.html during a visit.
    # Only inline requests that can start before the viewer module runs.
    # Keep the survey catalogue cacheable across viewer and markup edits.
    initial = {key: path for key, path in archives.items()
               if key.endswith(('/fields.bin', '/tiles.bin', '/packets.bin', '/shared.bin'))}
    catalog = site / 'catalogue.bin'
    # Keep addresses pinned by the HTML out of the survey catalogue. A
    # street repaint can replace its packet list while keeping this file.
    survey = {key: archives[key] for key in sorted(archives) if key not in initial}
    catalog.write_bytes(compress(compact(survey).encode(), compresslevel=6, mtime=0))
    bundles['catalogue.bin'] = publish_asset(catalog, site)
    selector = (ROOT / 'src/core/device.js').read_text().replace('export ', '')
    if windrush:
        selector = ("""if(!location.hash){
  const start=new URL(location.href)
  start.hash='horseshoe-willow'
  history.replaceState(null,'',start)
}
""" + selector)
    site_html = html.replace(loader, selector + 'const worldFiles=' + compact(initial | bundles) + '\n' + loader)
    site_html = site_html.replace(TERRAIN, archives['horizon.bin']).replace(cover, '')
    (site / 'index.html').write_text(site_html, encoding='utf-8')
    return dict(archives=archives, bundles=bundles, dependencies=dependencies, bundle_inputs=bundle_inputs,
                encoded=encoded, units=units, palette=palette)


def stamp(path):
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
    names = (['lint-pavements.cjs', 'pavements.js', 'city.js', 'complexity.js', 'oxhook.cjs',
              'oxindex.js', 'oxowners.js',
              'heatmap.py', 'heatmap.html', 'atlas.py', 'atlas.cpp', 'oxreference.py', 'oxhatch.py',
              'oxnative.py', 'requirements.txt'] if survey else
             ['world.rs', 'tiles.rs', 'attributes.rs', 'instances.rs', 'tile_workers.rs', 'tile-workers.cjs',
              'terrain.rs', 'cover.rs', 'lanterns.rs', 'transport.rs', 'surfaces.rs',
              'build-city.cjs', 'build-units.cjs', 'unit-light.cjs', 'opening-jobs.cjs', 'district-jobs.cjs',
              'district-modules.cjs', 'district-colours.cjs', 'district-edit.cjs', 'repaint.rs', 'repaint.cjs', 'unit-workers.cjs',
              'build_assets.py', 'loader.js'])
    gpu = [] if survey else [p for p in (tools / 'webgpu').iterdir() if p.suffix in ('.js', '.wgsl', '.cjs')]
    result = stamps([ROOT / 'index.html', *gpu, *(tools / name for name in names),
                     tools / 'build.py', tools / 'paths.py', tools / 'oxsession.py',
                     tools / 'landscape/compile.mjs', tools / 'landscape/compile.rs'])
    for directory in ('src', 'lib', 'assets'):
        result.update(tree(ROOT / directory))
    if not survey:
        # Capture potential imports before the first build that uses them.
        result.update(stamps(tools.glob('*.js')))
        packages = ROOT / '.cache/oxford/node_modules'
        for module in ('esbuild', 'playwright', 'meshoptimizer'):
            result.update(stamps([packages / module / 'package.json']))
    return result


def build_inputs(files, manifest):
    # Only direct tool scripts in the compiler graph affect this target.
    # Viewer and shader sources have their own directories.
    used = set(manifest.get('dependencies', ())) | {'tools/loader.js'}
    for inputs in manifest.get('bundle_inputs', {}).values():
        used.update(inputs)
    return {key: value for key, value in files.items()
            if key in used or not re.fullmatch(r'tools/[^/]+[.]js', key)}


def compiler_inputs():
    executables = {}
    for command in ('node', 'rustc', os.getenv('CHROME')):
        if command and (exe := shutil.which(command)):
            executables[exe] = stamp(Path(exe))
    return dict(markup=compiler_markup((ROOT / 'index.html').read_text()), executables=executables)


def outputs(survey, full, windrush, pages=None):
    if survey:
        paths = (SITE.parent / 'heatmap.html', SITE.parent / 'oxford-city.json')
        return stamps(p for p in paths if p.exists())
    if pages is None:
        pages = tree(SITE.with_name('windrush') if windrush else SITE)
    if windrush:
        return pages
    files = (OUTPUT, OFFLINE, RELIEF) if full else (RELIEF,)
    return pages | stamps(p for p in files if p.is_file())


@contextmanager
def publish(temp):
    # Keep every displaced path until the last rename, including the
    # manifest. Reverse in order if any part of publication fails.
    moved = []

    def move(src, dest):
        src.rename(dest)
        moved.append((src, dest))

    def replace(src, dest):
        if dest.exists():
            move(dest, temp / f'previous-{len(moved)}')
        move(src, dest)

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
    # The worker consumes only the saved survey. Check the release while
    # it draws, and discard the result if a published file has changed.
    with subprocess.Popen(['node', ROOT / 'tools/build-units.cjs', temp], cwd=ROOT, env=browser_env()) as worker:
        valid = last['outputs'] == outputs(False, last['full'], False)
        result = worker.wait()
    if not valid:
        return {}, None
    if result == 2:
        # A changed physical contract requires the surrounding survey.
        return last, None
    if result:
        raise subprocess.CalledProcessError(result, worker.args)
    return last, json.loads((temp / 'units.json').read_bytes())


def build(survey, pages_only, windrush):
    dist = SITE.parent
    dist.mkdir(exist_ok=True)
    target = dist / 'windrush' if windrush else SITE
    name = 'survey' if survey else 'windrush' if windrush else 'viewer'
    manifest = dist / f'.{name}.json'
    snapshot = sources(survey)
    compiler = None if survey else compiler_inputs()
    last = {}
    if manifest.exists():
        try:
            last = json.loads(manifest.read_text())
        except json.JSONDecodeError:
            pass
    if last and ((not survey and 'bundles' not in last) or last.get('compiler') != compiler):
        last = {}
    full = not (survey or pages_only or windrush)
    before = snapshot if survey else build_inputs(snapshot, last)
    same = last and last['inputs'] == before

    def changes():
        previous = last.get('inputs', {})
        return {key for key in before.keys() | previous.keys() if before.get(key) != previous.get(key)}

    independent = (not same and not survey and not windrush and last.get('units') and (not full or last['full'])
                   and changes().issubset(last['units']['sources']))
    if last and not independent and last.get('outputs') != outputs(survey, last.get('full'), windrush):
        last = {}
        same = False
    if same and (not full or last['full']):
        print(f'Oxford {name} is up to date')
        return
    with tempfile.TemporaryDirectory(dir=dist) as folder:
        temp = Path(folder)
        pages, output = temp / 'pages', temp / 'index.html'
        patch = None
        if independent:
            last, patch = compile_units(temp / 'units', last, changes())
        if not same and patch is None:
            # Let changed landscape inputs update the generated habitat modules.
            subprocess.run(['node', ROOT / 'tools/landscape/compile.mjs'], cwd=ROOT, check=True)
            snapshot = sources(survey)
            before = snapshot if survey else build_inputs(snapshot, last)
        if survey:
            subprocess.run([sys.executable, ROOT / 'tools/heatmap.py', '-o', temp / 'heatmap.html',
                            '--city-output', temp / 'oxford-city.json'], check=True)
            metadata = {}
        else:
            # The offline viewer imports the live district sources. Rebuild
            # its program even when the hosted city needs only a few tiles.
            changed = changes()
            reuse = patch is not None or bool(last) and changed.isdisjoint(last['dependencies']) and not any(
                key.startswith('.cache/') or key == 'tools/build_assets.py' for key in changed)
            existing = set()
            if not reuse or patch is not None:
                prefix = f'dist/{target.name}/world/'
                existing = {name[len(prefix):] for name in last.get('outputs', {}) if name.startswith(prefix)}
            retained = set()
            metadata = compile_viewer(pages, output if full else None, last if reuse else None, last, changed,
                                      windrush=windrush, existing=existing, retained=retained, patch=patch)

        after = sources(survey)
        if not survey:
            before = build_inputs(snapshot, metadata)
            after = build_inputs(after, metadata)
        if before != after or (not survey and compiler != compiler_inputs()):
            raise SystemExit('Sources changed during the build. Previous outputs preserved. Run again.')
        with publish(temp) as replace:
            if survey:
                published = None
                for item in ('heatmap.html', 'oxford-city.json'):
                    replace(temp / item, dist / item)
            else:
                # The output check already measured every retained object.
                # Scan only the staged changes before moving the world.
                published = tree(pages, published_as=target)
                prefix = f'dist/{target.name}/world/'
                if reuse and patch is None:
                    published.update((name, value) for name, value in last['outputs'].items()
                                     if name.startswith(prefix))
                    # Move the complete archive once, only after the scripts
                    # and standalone file have all been built and verified.
                    replace(target / 'world', pages / 'world')
                else:
                    if retained:
                        for name in retained:
                            published.setdefault(prefix + name, last['outputs'][prefix + name])
                        # Displace the small delta under the same rollback
                        # journal as the old directory and entry point.
                        incoming, retired = temp / 'incoming', temp / 'retired'
                        retired.mkdir()
                        replace(pages / 'world', incoming)
                        replace(target / 'world', pages / 'world')
                        for name in existing - retained:
                            replace(pages / 'world' / name, retired / name)
                        for file in list(incoming.iterdir()):
                            replace(file, pages / 'world' / file.name)
                        print(f'Kept {len(retained)} immutable world files in place')
                    if not windrush and not reuse:
                        replace(temp / 'relief.bin', RELIEF)
                size = sum(info[1] for info in published.values())
                print(f'Pages {size / 2**20:.1f} MiB')
                if size > 2**30:
                    raise SystemExit('Pages exceeds 1 GiB. Previous outputs preserved.')
                replace(pages, target)
                if full:
                    replace(output, OUTPUT)
                    replace(temp / 'offline.bin', OFFLINE)
            pending = temp / 'manifest.json'
            pending.write_text(json.dumps(dict(inputs=before, outputs=outputs(survey, full, windrush, published),
                                               compiler=compiler, full=full, **metadata)))
            replace(pending, manifest)
        print('Built dist/heatmap.html and dist/oxford-city.json' if survey else
              'Built dist/pages/ and dist/index.html' if full else f'Built dist/{target.name}/')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--survey', action='store_true')
    mode.add_argument('--pages-only', action='store_true')
    mode.add_argument('--windrush', action='store_true', help='build just the western valley in dist/windrush')
    args = parser.parse_args()
    # Share the compiler memory budget between simultaneous local previews.
    with lock(Path(tempfile.gettempdir()) / f'oxford-city-{os.getuid()}.lock'):
        build(args.survey, args.pages_only, args.windrush)
