"""Build the static Pages site and the downloadable standalone viewer."""
from base64 import b64encode
from hashlib import blake2b
from pathlib import Path
import gzip
import json
import os
import re
import shutil
import subprocess
import tempfile

from paths import ROOT
from oxsession import lock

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


def build(site, output):
    # Parallel district previews often live in separate scratch checkouts.
    # Only one compiler per user needs the full survey in Chromium at once.
    with lock(Path(tempfile.gettempdir()) / f'oxford-city-{os.getuid()}.lock'):
        return compile_viewer(site, output)


def package_world(site):
    # Tile numbers and shared geometry indices are local to a single build.
    # Give the whole set one content address, including the matching loader
    # modules and terrain. An old tab must never accept a different tile 161.
    data = site / 'src/data'
    (site / 'viewer.bin').rename(data / 'viewer.bin')
    version = blake2b(digest_size=10)
    for path in sorted(data.rglob('*')):
        if path.is_file():
            version.update(path.relative_to(data).as_posix().encode())
            with path.open('rb') as asset:
                while block := asset.read(1024 * 1024):
                    version.update(block)
    directory = f'world-{version.hexdigest()}'
    data.rename(site / directory)
    (site / 'src').rmdir()
    return directory


def compile_viewer(site, output):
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
                dependency = (path.parent / match[2]).resolve()
                return match[1] + bundle(dependency)

            source = MODULE.sub(link, path.read_text(encoding='utf-8'))
            imports[key] = source
        return key

    for path in aliases:
        bundle(path)
    module = bundle((ROOT / entry[1]).resolve())
    for path in [*IMAGE.findall(html), *MUSIC.findall(html), 'assets/preview.jpg', 'lib/LICENSE']:
        dest = site / path
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / path, dest)
    sources = json.dumps(imports, ensure_ascii=False, separators=(',', ':')).encode()
    (site / 'viewer.bin').write_bytes(gzip.compress(sources, compresslevel=6, mtime=0))
    del sources
    env = os.environ.copy()
    cache = ROOT / '.cache/oxford'
    env.setdefault('NODE_PATH', str(cache / 'node_modules'))
    if (cache / 'browsers').exists():
        env.setdefault('PLAYWRIGHT_BROWSERS_PATH', str(cache / 'browsers'))
    subprocess.run(['node', ROOT / 'tools/build-city.cjs', site], env=env, check=True)
    world = package_world(site)
    selector = imports['oxford/src/survey/windrushPlaces.js'].replace('export ', '')
    selector += imports['oxford/src/core/device.js'].replace('export ', '')
    loader = (ROOT / 'tools/loader.js').read_text()
    site_html = html.replace(import_map[0], '')
    site_html = site_html.replace('<script type="module">', f'<script>\n{selector}\n{loader}')
    site_html = site_html.replace(entry[0], f'loadViewer("{module}")')
    site_html = site_html.replace(TERRAIN, f'{world}/horizon.bin')
    (site / 'index.html').write_text(site_html, encoding='utf-8')

    html = html.replace(entry[0], f'import("{module}")')
    standalone(output, html, imports, import_map[0])
    return len(imports)


def main():
    # Keep the LAN viewer available until the matching terrain, scene
    # archives and JavaScript have all compiled successfully.
    SITE.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=SITE.parent) as folder:
        pages = Path(folder) / 'pages'
        output = pages.with_name('index.html')
        count = build(pages, output)
        if SITE.exists():
            SITE.rename(pages.with_name('previous'))
        pages.rename(SITE)
        output.replace(OUTPUT)
    print(f'Built {SITE.relative_to(ROOT)}/ and {OUTPUT.relative_to(ROOT)} with {count} modules')


if __name__ == '__main__':
    main()
