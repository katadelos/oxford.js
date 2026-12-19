"""Build the static Pages site and the downloadable standalone viewer."""
import argparse
from base64 import b64encode
from concurrent.futures import ThreadPoolExecutor
from hashlib import blake2b
from pathlib import Path
import gzip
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
IMAGE = re.compile(r'assets/(?:maps|sheldonian)/[\w.-]+\.webp')
MUSIC = re.compile(r'assets/music/[\w-]+\.mp3')
TERRAIN = 'src/data/terrain.bin'
MODULE = re.compile(r"""(\b(?:from|import)\s*['"])(\.{1,2}/[^'"]+\.js)(?=['"])""")


def standalone(output, html, imports, import_map):
    # One Unicode string containing all the encoded maps, scripts and music
    # costs several times the size of the finished file. Emit each asset
    # directly, using blocks divisible by three for uninterrupted base64.
    assets = re.compile('|'.join([IMAGE.pattern, MUSIC.pattern, re.escape(TERRAIN)]))
    mime = {'.webp': 'image/webp', '.mp3': 'audio/mpeg', '.bin': 'application/octet-stream'}
    with output.open('wb') as dest:
        def write(text):
            dest.write(text.encode())

        def section(text):
            start = 0
            for match in assets.finditer(text):
                write(text[start:match.start()])
                path = ROOT / match[0]
                write(f'data:{mime[path.suffix]};base64,')
                with path.open('rb') as src:
                    while block := src.read(3 * 1024 * 1024):
                        dest.write(b64encode(block))
                start = match.end()
            write(text[start:])

        before, after = html.split(import_map)
        section(before)
        write('<script type="importmap">{"imports":{')
        for i, (name, source) in enumerate(imports.items()):
            if i:
                write(',')
            write(json.dumps(name) + ':"data:text/javascript;base64,')
            dest.write(b64encode(source.encode()))
            write('"')
        write('}}</script>')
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


def compile_viewer(site, output, reuse):
    html = (ROOT / 'index.html').read_text(encoding='utf-8')
    import_map = re.search(r'<script type="importmap">(.*?)</script>', html, re.DOTALL)
    entry = re.search(r"""import\(['"](\./[^'"]+\.js)['"]\)""", html)
    if not import_map or not entry:
        raise SystemExit('index.html must specify an import map and a module entry point')
    aliases = {
        (ROOT / path).resolve(): name
        for name, path in json.loads(import_map[1])['imports'].items()
    }
    imports = {}

    def bundle(path):
        key = aliases.get(path) or 'oxford/' + path.relative_to(ROOT).as_posix()
        if key not in imports:
            imports[key] = None  # Reserve the name before following cyclic imports.

            def link(match):
                dependency = Path(os.path.abspath(path.parent / match[2]))
                return match[1] + bundle(dependency)

            source = MODULE.sub(link, path.read_text(encoding='utf-8'))
            imports[key] = source
        return key

    for path in aliases:
        bundle(path)
    module = bundle((ROOT / entry[1]).resolve())
    site.mkdir()
    offline = html.replace(entry[0], f'import("{module}")')
    with ThreadPoolExecutor(1) as pool:
        writing = pool.submit(standalone, output, offline, imports, import_map[0])
        sources = json.dumps(imports, ensure_ascii=False, separators=(',', ':')).encode()
        viewer = gzip.compress(sources, compresslevel=6, mtime=0)
        (site / 'viewer.bin').write_bytes(viewer)
        for path in [*IMAGE.findall(html), *MUSIC.findall(html), 'assets/preview.jpg', 'lib/LICENSE']:
            dest = site / path
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(ROOT / path, dest)
        writing.result()

    if reuse:
        dependencies = reuse['dependencies']
        archives = reuse['archives']
        print('Reusing terrain and both street layouts')
    else:
        deps = site.with_name('dependencies.json')
        subprocess.run(['node', ROOT / 'tools/build-city.cjs', site, deps], env=browser_env(), check=True)
        dependencies = json.loads(deps.read_text())
        archives = archive_version(site / 'src/data')
    # Version the loader together with its matching immutable archives.
    version = blake2b(archives.encode(), digest_size=10)
    version.update(viewer)
    world = f'world-{version.hexdigest()}'
    selector = imports['oxford/src/survey/windrushPlaces.js'].replace('export ', '')
    selector += imports['oxford/src/core/device.js'].replace('export ', '')
    loader = (ROOT / 'tools/loader.js').read_text()
    site_html = html.replace(import_map[0], '')
    site_html = site_html.replace('<script type="module">', f'<script>\n{selector}\n{loader}')
    site_html = site_html.replace(entry[0], f'loadViewer("{module}")')
    site_html = site_html.replace(TERRAIN, f'{world}/horizon.bin')
    (site / 'index.html').write_text(site_html, encoding='utf-8')

    # Move the complete archive directory once, after all compilation and
    # writes succeeded. Keep the previous directory live until this point.
    if reuse:
        (SITE / reuse['world']).rename(site / world)
    else:
        (site / 'src/data').rename(site / world)
        (site / 'src').rmdir()
    (site / 'viewer.bin').replace(site / world / 'viewer.bin')
    print(f'Built dist/pages/ and dist/index.html with {len(imports)} modules')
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
             ['build-city.cjs', 'compile-city.js', 'instance-packing.js', 'loader.js'])
    return stamps([*scene_inputs(ROOT), *(tools / name for name in names),
                   tools / 'build.py', tools / 'paths.py', tools / 'oxsession.py'])


def outputs(survey):
    if survey:
        paths = (SITE.parent / 'heatmap.html', SITE.parent / 'oxford-city.json')
        return stamps(p for p in paths if p.exists())
    return stamps(p for p in (OUTPUT, *SITE.rglob('*')) if p.is_file())


def build(survey):
    dist = SITE.parent
    dist.mkdir(exist_ok=True)
    name = 'survey' if survey else 'viewer'
    manifest = dist / f'.{name}.json'
    before = sources(survey)
    last = json.loads(manifest.read_text()) if manifest.exists() else {}
    if last and last['outputs'] != outputs(survey):
        last = {}
    if last.get('inputs') == before:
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
            metadata = compile_viewer(pages, output, last if reuse else None)
            if SITE.exists():
                SITE.rename(temp / 'previous')
            pages.rename(SITE)
            output.replace(OUTPUT)
        if before == sources(survey):
            pending = temp / 'manifest.json'
            pending.write_text(json.dumps(dict(inputs=before, outputs=outputs(survey), **metadata)))
            pending.replace(manifest)
        else:
            print('Sources changed during the build. Run again to include the latest edits.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--survey', action='store_true')
    args = parser.parse_args()
    # Share the compiler memory budget between simultaneous local previews.
    with lock(Path(tempfile.gettempdir()) / f'oxford-city-{os.getuid()}.lock'):
        build(args.survey)
