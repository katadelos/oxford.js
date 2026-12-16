"""Build the self-contained Oxford viewer from the browser entry point."""
from base64 import b64encode
import json
import re

from paths import ROOT

OUTPUT = ROOT / 'dist/index.html'
MODULE = re.compile(r"""(\b(?:from|import)\s*['"])(\.{1,2}/[^'"]+\.js)(?=['"])""")


def uri(data, mime):
    return f'data:{mime};base64,' + b64encode(data).decode('ascii')


def main():
    html = (ROOT / 'index.html').read_text(encoding='utf-8')
    import_map = re.search(r'<script type="importmap">(.*?)</script>', html, re.DOTALL)
    entry = re.search(r'<script type="module" src="([^"]+)"></script>', html)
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
            imports[key] = uri(source.encode(), 'text/javascript')
        return key

    for path in aliases:
        bundle(path)
    module = bundle((ROOT / entry[1]).resolve())
    html = html.replace(entry[0], f'<script type="module" >import "{module}"</script>')
    html = re.sub(r'assets/maps/[\w.-]+\.webp',
                  lambda m: uri((ROOT / m[0]).read_bytes(), 'image/webp'), html)
    packed = json.dumps({'imports': imports}, separators=(',', ':'))
    html = html.replace(import_map[0], f'<script type="importmap">{packed}</script>')
    OUTPUT.parent.mkdir(exist_ok=True)
    OUTPUT.write_text(html, encoding='utf-8')
    print(f'Built {OUTPUT.relative_to(ROOT)} with {len(imports)} modules')


if __name__ == '__main__':
    main()
