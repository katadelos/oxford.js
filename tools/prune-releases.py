"""Keep the highest numbered local Oxford app for each Apple platform."""
from pathlib import Path
import plistlib
import re
import shutil
from xml.parsers.expat import ExpatError

from oxsession import lock
from paths import ROOT


def prune(releases: Path):
    builds = (p for p in releases.iterdir() if re.fullmatch(r'[1-9][0-9]*', p.name)
              and not p.is_symlink() and p.is_dir())
    # Mac and TV copies can arrive separately or skip a build altogether.
    kept = set()
    for build in sorted(builds, key=lambda p: int(p.name), reverse=True):
        for platform, name, info, binary in (
            ('appletvos', 'Oxford.app', 'Info.plist', 'Oxford'),
            ('macosx', 'Mac/Oxford.app', 'Contents/Info.plist', 'Contents/MacOS/Oxford'),
        ):
            app = build / name
            if app.resolve() != app or not (app / binary).is_file():
                continue
            try:
                bundle = plistlib.loads((app / info).read_bytes())
            except (FileNotFoundError, plistlib.InvalidFileException, ExpatError, ValueError):
                continue
            if (not isinstance(bundle, dict) or bundle.get('DTPlatformName') != platform
                    or bundle.get('CFBundleIdentifier') != 'org.katadelos.oxford'
                    or bundle.get('CFBundleVersion') != build.name):
                continue
            if platform not in kept:
                kept.add(platform)
                continue
            shutil.rmtree(app)
            print('Removed', app.relative_to(ROOT))
            # Leave any other files alongside the staged apps alone.
            parent = app.parent
            while parent != releases and not any(parent.iterdir()):
                parent.rmdir()
                parent = parent.parent


if __name__ == '__main__':
    releases = ROOT / 'dist/apple/releases'
    if releases.is_dir() and releases.resolve() == releases:
        with lock(ROOT / '.cache/oxford/releases.lock'):
            prune(releases)
