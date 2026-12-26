"""Build the static Pages site and the downloadable standalone viewer."""
import argparse
from base64 import b64encode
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
from oxsession import browser_env, lock, scene_inputs

OUTPUT = ROOT / 'dist/index.html'
SITE = ROOT / 'dist/pages'
IMAGE = re.compile(r'assets/(?:(?:maps|sheldonian)/[\w.-]+\.webp|landscape/oak\.jpg)')
MUSIC = re.compile(r'assets/music/[\w-]+\.mp3')
TERRAIN = 'src/data/terrain.bin'
RELIEF = OUTPUT.with_name('.relief.bin')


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


def compile_viewer(site, output, reuse, windrush=False):
    html = (ROOT / 'index.html').read_text(encoding='utf-8')
    import_map = re.search(r'<script type="importmap">(.*?)</script>', html, re.DOTALL)
    entry = re.search(r"""import\(['"](\./[^'"]+\.js)['"]\)""", html)
    if not import_map or not entry:
        raise SystemExit('index.html must specify an import map and a module entry point')
    site.mkdir()
    for path in [*IMAGE.findall(html), *MUSIC.findall(html), 'assets/preview.jpg', 'lib/LICENSE']:
        dest = site / path
        dest.parent.mkdir(parents=True, exist_ok=True)
        source = ROOT / path
        cached = SITE / path
        if windrush:
            dest.hardlink_to(source)
        elif cached.is_file() and cached.stat().st_size == source.stat().st_size and cached.stat().st_mtime_ns == source.stat().st_mtime_ns:
            dest.hardlink_to(cached)
        else:
            shutil.copy2(source, dest)
    deps = site.with_name('dependencies.json')
    mode = '--windrush' if windrush else '--pages-only' if not output else '--reuse' if reuse else deps
    subprocess.run(['node', ROOT / 'tools/build-city.cjs', site, mode],
                   env=browser_env(), check=True)
    loader = (ROOT / 'tools/loader.js').read_text()
    html = html.replace(import_map[0], '').replace(entry[0], 'loadViewer()')
    html = html.replace('<script type="module">', f'<script>\n{loader}')
    if output:
        offline = site / 'offline.bin'
        standalone(output, html, offline, RELIEF if reuse else site.with_name('relief.bin'))
        offline.unlink()
    if reuse:
        dependencies = reuse['dependencies']
        archives = reuse['archives']
        print('Reusing terrain and both street layouts')
    else:
        dependencies = json.loads(deps.read_text()) if output else None
        archives = archive_version(site / 'src/data')
    # Version the loader together with its matching immutable archives.
    version = blake2b(archives.encode(), digest_size=10)
    assets = ('viewer.bin', 'webgpu.bin', 'rooms.bin')
    for name in assets:
        version.update((site / name).read_bytes())
    world = f'world-{version.hexdigest()}'
    selector = ''.join((ROOT / path).read_text().replace('export ', '') for path in
                       ('src/survey/windrushPlaces.js', 'src/core/device.js'))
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

    # Move the complete archive directory once, after all compilation and
    # writes succeeded. Keep the previous directory live until this point.
    if reuse:
        (SITE / reuse['world']).rename(site / world)
    else:
        (site / 'src/data').rename(site / world)
        (site / 'src').rmdir()
    for name in assets:
        (site / name).replace(site / world / name)
    print('Built dist/windrush/' if windrush else 'Built dist/pages/ and dist/index.html' if output else 'Built dist/pages/')
    return dict(world=world, archives=archives, dependencies=dependencies)


def stamps(files):
    result = {}
    for path in files:
        info = path.stat()
        result[path.relative_to(ROOT).as_posix()] = [info.st_mtime_ns, info.st_size]
    return result


def sources(survey):
    tools = ROOT / 'tools'
    names = (['lint-pavements.cjs', 'pavements.js', 'city.js', 'complexity.js', 'oxhook.cjs',
              'heatmap.py', 'heatmap.html', 'atlas.py', 'atlas.cpp', 'oxreference.py', 'oxhatch.py',
              'oxnative.py', 'requirements.txt'] if survey else
             ['world.rs', 'lanterns.rs', 'transport.rs', 'transport.js', 'surfaces.rs', 'surfaces.js', 'build-city.cjs', 'compile-city.js', 'instance-packing.js', 'relief.js', 'aerial.js', 'visibility.js', 'finishes.js', 'loader.js'])
    gpu = [] if survey else [p for p in (tools / 'webgpu').iterdir() if p.suffix in ('.js', '.wgsl', '.cjs')]
    return stamps([*scene_inputs(ROOT), *gpu, *(tools / name for name in names),
                   tools / 'build.py', tools / 'paths.py', tools / 'oxsession.py'])


def outputs(survey):
    if survey:
        paths = (SITE.parent / 'heatmap.html', SITE.parent / 'oxford-city.json')
        return stamps(p for p in paths if p.exists())
    return stamps(p for p in (OUTPUT, RELIEF, *SITE.rglob('*')) if p.is_file())


def build(survey, pages_only, windrush):
    subprocess.run(['node', ROOT / 'tools/landscape/compile.mjs'], cwd=ROOT, check=True)
    dist = SITE.parent
    dist.mkdir(exist_ok=True)
    if windrush:
        with tempfile.TemporaryDirectory(dir=dist) as folder:
            pages = Path(folder) / 'pages'
            compile_viewer(pages, None, None, True)
            target = dist / 'windrush'
            if target.exists():
                target.rename(Path(folder) / 'previous')
            pages.rename(target)
        return
    name = 'survey' if survey else 'viewer'
    manifest = dist / f'.{name}.json'
    before = sources(survey) if not pages_only else None
    last = json.loads(manifest.read_text()) if not pages_only and manifest.exists() else {}
    if last and last['outputs'] != outputs(survey):
        last = {}
    if last and last.get('inputs') == before:
        print(f'Oxford {name} is up to date')
        return
    # Keep the previous build available until all outputs have succeeded.
    with tempfile.TemporaryDirectory(dir=dist) as folder:
        temp = Path(folder)
        if survey:
            subprocess.run([sys.executable, ROOT / 'tools/heatmap.py', '-o', temp / 'heatmap.html',
                            '--city-output', temp / 'oxford-city.json'], check=True)
            for output in ('heatmap.html', 'oxford-city.json'):
                (temp / output).replace(dist / output)
            print('Built dist/heatmap.html and dist/oxford-city.json')
            metadata = {}
        else:
            reuse = last and all(key in before and before[key] == last['inputs'].get(key)
                                 for key in last['dependencies'])
            pages, output = temp / 'pages', temp / 'index.html'
            metadata = compile_viewer(pages, None if pages_only else output, last if reuse else None)
            if SITE.exists():
                SITE.rename(temp / 'previous')
            pages.rename(SITE)
            if pages_only:
                return
            output.replace(OUTPUT)
            if not reuse:
                (temp / 'relief.bin').replace(RELIEF)
        if before == sources(survey):
            pending = temp / 'manifest.json'
            pending.write_text(json.dumps(dict(inputs=before, outputs=outputs(survey), **metadata)))
            pending.replace(manifest)
        else:
            print('Sources changed during the build. Run again to include the latest edits.')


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
