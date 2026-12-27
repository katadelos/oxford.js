"""Build the static Pages site and the downloadable standalone viewer."""
import argparse
from base64 import b64encode
from contextlib import contextmanager
from hashlib import blake2b
from pathlib import Path
import json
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
IMAGE = re.compile(r'assets/(?:(?:maps|sheldonian)/[\w.-]+\.webp|landscape/oak\.jpg)')
MUSIC = re.compile(r'assets/music/[\w-]+\.mp3')
TERRAIN = 'src/data/terrain.bin'
RELIEF = OUTPUT.with_name('.relief.bin')
OFFLINE = OUTPUT.with_name('.offline.bin')
BUNDLES = ('viewer.bin', 'webgpu.bin', 'rooms.bin')


def standalone(output, html, script, relief):
    # One Unicode string containing all the encoded maps, scripts and music
    # costs several times the size of the finished file. Emit each asset
    # directly, using blocks divisible by three for uninterrupted base64.
    assets = re.compile('|'.join([IMAGE.pattern, MUSIC.pattern, re.escape(TERRAIN)]))
    mime = {'.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.bin': 'application/octet-stream'}
    with output.open('wb') as dest:
        def write(text):
            dest.write(text.encode())

        def section(text):
            start = 0
            for match in assets.finditer(text):
                write(text[start:match.start()])
                path = relief if match[0] == TERRAIN else ROOT / match[0]
                write(f'data:{mime[path.suffix]};base64,')
                with path.open('rb') as src:
                    while block := src.read(3 * 1024 * 1024):
                        dest.write(b64encode(block))
                start = match.end()
            write(text[start:])

        before, after = html.split('loadViewer()')
        section(before)
        write('loadViewer("data:application/octet-stream;base64,')
        dest.write(b64encode(script.read_bytes()))
        write('")')
        section(after)


def archive_version(data):
    # Tile numbers and geometry indices are local to a single build.
    version = blake2b(digest_size=16)
    for path in sorted(data.rglob('*')):
        if path.is_file():
            version.update(path.relative_to(data).as_posix().encode())
            with path.open('rb') as asset:
                while block := asset.read(1024 * 1024):
                    version.update(block)
    return version.hexdigest()


def compiler_markup(html):
    # A new title or loading screen leaves the survey and art sources intact.
    tags = re.findall(r'<[^>]+\bid="(?:sheldonian|terrain|oakBark|blend)"[^>]*>', html)
    return '<!doctype html>' + ''.join(tags)


def compile_viewer(site, output, reuse, scripts, windrush=False):
    html = (ROOT / 'index.html').read_text(encoding='utf-8')
    import_map = re.search(r'<script type="importmap">(.*?)</script>', html, re.DOTALL)
    entry = re.search(r"""import\(['"](\./[^'"]+\.js)['"]\)""", html)
    if not import_map or not entry:
        raise SystemExit('index.html must specify an import map and a module entry point')
    site.mkdir()
    for path in dict.fromkeys([*IMAGE.findall(html), *MUSIC.findall(html), 'assets/preview.jpg', 'lib/LICENSE']):
        dest = site / path
        dest.parent.mkdir(parents=True, exist_ok=True)
        source = ROOT / path
        cached = SITE / path
        if reuse and cached.is_file() and reuse['inputs'].get(path) == stamp(source):
            dest.hardlink_to(cached)
        else:
            shutil.copy2(source, dest)
    deps = site.with_name('dependencies.json')
    if not reuse:
        site.with_name('compiler.html').write_text(compiler_markup(html))
    if scripts:
        for name in BUNDLES:
            (site / name).hardlink_to(SITE / reuse['world'] / name)
        if output and reuse['full']:
            (site / 'offline.bin').hardlink_to(OFFLINE)
        elif output:
            subprocess.run(['node', ROOT / 'tools/build-city.cjs', site, '--offline-only'],
                           env=browser_env(), check=True)
    else:
        options = ['--windrush'] if windrush else [] if output else ['--pages-only']
        if reuse:
            options.append('--reuse')
        subprocess.run(['node', ROOT / 'tools/build-city.cjs', site, *options],
                       env=browser_env(), check=True)
    loader = (ROOT / 'tools/loader.js').read_text()
    html = html.replace(import_map[0], '').replace(entry[0], 'loadViewer()')
    html = html.replace('<script type="module">', f'<script>\n{loader}')
    if output:
        offline = site / 'offline.bin'
        standalone(output, html, offline, RELIEF if reuse else site.with_name('relief.bin'))
        offline.rename(site.with_name('offline.bin'))
    if reuse:
        dependencies = reuse['dependencies']
        archives = reuse['archives']
        print('Reusing terrain and both street layouts')
    else:
        dependencies = None if windrush else json.loads(deps.read_text())
        archives = archive_version(site / 'src/data')
    # Version the loader together with its matching immutable archives.
    version = blake2b(archives.encode(), digest_size=10)
    for name in BUNDLES:
        version.update((site / name).read_bytes())
    world = f'world-{version.hexdigest()}'
    selector = (ROOT / 'src/core/device.js').read_text().replace('export ', '')
    if windrush:
        selector = ("""if(!location.hash){
  const start=new URL(location.href)
  start.hash='horseshoe-willow'
  if(!start.searchParams.has('native'))start.searchParams.set('native','1')
  history.replaceState(null,'',start)
}
""" + selector)
    site_html = html.replace(loader, selector + loader)
    site_html = site_html.replace(TERRAIN, f'{world}/horizon.bin')
    (site / 'index.html').write_text(site_html, encoding='utf-8')

    if not reuse:
        (site / 'src/data').rename(site / world)
        (site / 'src').rmdir()
        for name in BUNDLES:
            (site / name).replace(site / world / name)
    return dict(world=world, archives=archives, dependencies=dependencies)


def stamp(path):
    info = path.stat()
    return [info.st_mtime_ns, info.st_size]


def stamps(files):
    return {p.relative_to(ROOT).as_posix(): stamp(p) for p in files}


def tree(path):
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
        visit(path, path.relative_to(ROOT).as_posix() + '/')
    return result


def sources(survey):
    tools = ROOT / 'tools'
    names = (['lint-pavements.cjs', 'pavements.js', 'city.js', 'complexity.js', 'oxhook.cjs',
              'oxindex.js', 'oxowners.js',
              'heatmap.py', 'heatmap.html', 'atlas.py', 'atlas.cpp', 'oxreference.py', 'oxhatch.py',
              'oxnative.py', 'requirements.txt'] if survey else
             ['world.rs', 'lanterns.rs', 'transport.rs', 'transport.js', 'surfaces.rs', 'surfaces.js',
              'build-city.cjs', 'compile-city.js', 'instance-packing.js', 'relief.js', 'relief-worker.js',
              'aerial.js', 'visibility.js', 'finishes.js', 'loader.js'])
    gpu = [] if survey else [p for p in (tools / 'webgpu').iterdir() if p.suffix in ('.js', '.wgsl', '.cjs')]
    result = stamps([ROOT / 'index.html', *gpu, *(tools / name for name in names),
                     tools / 'build.py', tools / 'paths.py', tools / 'oxsession.py'])
    for directory in ('src', 'lib', 'assets'):
        result.update(tree(ROOT / directory))
    if not survey:
        packages = ROOT / '.cache/oxford/node_modules'
        for module in ('esbuild', 'playwright', 'meshoptimizer'):
            result.update(stamps([packages / module / 'package.json']))
    return result


def compiler_inputs():
    executables = {}
    for command in ('node', 'rustc', os.getenv('CHROME')):
        if command and (exe := shutil.which(command)):
            executables[exe] = stamp(Path(exe))
    return dict(markup=compiler_markup((ROOT / 'index.html').read_text()), executables=executables)


def outputs(survey, full):
    if survey:
        paths = (SITE.parent / 'heatmap.html', SITE.parent / 'oxford-city.json')
        return stamps(p for p in paths if p.exists())
    files = (OUTPUT, OFFLINE, RELIEF) if full else (RELIEF,)
    return tree(SITE) | stamps(p for p in files if p.is_file())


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


def build(survey, pages_only, windrush):
    subprocess.run(['node', ROOT / 'tools/landscape/compile.mjs'], cwd=ROOT, check=True)
    dist = SITE.parent
    dist.mkdir(exist_ok=True)
    name = 'survey' if survey else 'viewer'
    manifest = dist / f'.{name}.json'
    before = sources(survey)
    compiler = None if survey else compiler_inputs()
    last = {}
    if not windrush and manifest.exists():
        try:
            last = json.loads(manifest.read_text())
        except json.JSONDecodeError:
            pass
    if last and (last.get('compiler') != compiler or last.get('outputs') != outputs(survey, last.get('full'))):
        last = {}
    full = not survey and not pages_only
    same = last and last['inputs'] == before
    if same and (not full or last['full']):
        print(f'Oxford {name} is up to date')
        return
    with tempfile.TemporaryDirectory(dir=dist) as folder:
        temp = Path(folder)
        pages, output = temp / 'pages', temp / 'index.html'
        if windrush:
            compile_viewer(pages, None, None, False, True)
        elif survey:
            subprocess.run([sys.executable, ROOT / 'tools/heatmap.py', '-o', temp / 'heatmap.html',
                            '--city-output', temp / 'oxford-city.json'], check=True)
            metadata = {}
        else:
            previous = last.get('inputs', {})
            changed = {key for key in before.keys() | previous.keys() if before.get(key) != previous.get(key)}
            reuse = bool(last) and changed.isdisjoint(last['dependencies']) and not any(
                key.startswith('.cache/') for key in changed)
            scripts = reuse and all(
                key in ('index.html', 'tools/loader.js') or key.startswith('assets/') for key in changed)
            metadata = compile_viewer(pages, output if full else None, last if reuse else None, scripts)

        if before != sources(survey) or (not survey and compiler != compiler_inputs()):
            raise SystemExit('Sources changed during the build. Previous outputs preserved. Run again.')
        with publish(temp) as replace:
            if windrush:
                replace(pages, dist / 'windrush')
                print('Built dist/windrush/')
                return
            if survey:
                for item in ('heatmap.html', 'oxford-city.json'):
                    replace(temp / item, dist / item)
            else:
                if reuse:
                    # Move the complete archive once, only after the scripts
                    # and standalone file have all been built and verified.
                    world = pages / metadata['world']
                    replace(SITE / last['world'], world)
                    for item in BUNDLES:
                        replace(pages / item, world / item)
                else:
                    replace(temp / 'relief.bin', RELIEF)
                replace(pages, SITE)
                if full:
                    replace(output, OUTPUT)
                    replace(temp / 'offline.bin', OFFLINE)
            pending = temp / 'manifest.json'
            pending.write_text(json.dumps(dict(inputs=before, outputs=outputs(survey, full),
                                               compiler=compiler, full=full, **metadata)))
            replace(pending, manifest)
        print('Built dist/heatmap.html and dist/oxford-city.json' if survey else
              'Built dist/pages/ and dist/index.html' if full else 'Built dist/pages/')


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
