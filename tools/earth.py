#!/usr/bin/env python3
"""Render orthographic Google Earth references in the Oxford survey grid.

    python3 tools/earth.py Carfax --views 0:90 90:30 270:30 --span 100
    python3 tools/earth.py "Radcliffe Camera" --span 80 --above 15 --level 21
    python3 tools/earth.py --at 1248 502 --views 0:90 15:28 -o /tmp/oxford.png

Headings look clockwise from north. Pitch is above the horizontal.
Ticks measure distance in the image plane. Downloads last for one render.
Requires Pillow, PROJ, a C++17 compiler, pkg-config, libcurl and libjpeg-turbo 3.
"""
import argparse
import gzip
import json
import math
from pathlib import Path
import shlex
import subprocess
import sys
import tempfile

from PIL import Image, ImageDraw, ImageFont

from paths import DATA, ROOT

TOOLS = Path(__file__).resolve().parent
# Survey centres for framing each subject.
SITES = {
    'Carfax': (333, 323),
    'Covered Market': (401, 238),
    'Radcliffe Camera': (589.5, 156.9),
    'Magdalen Bridge': (1164, 430),
    'The Plain': (1278, 521),
}


def engine():
    source = TOOLS / 'earth.cpp'
    binary = ROOT / '.cache/earth-viewer'
    inputs = [source, TOOLS / 'earth_tiles.h', Path(__file__)]
    if not binary.exists() or binary.stat().st_mtime < max(p.stat().st_mtime for p in inputs):
        binary.parent.mkdir(exist_ok=True)
        with tempfile.TemporaryDirectory(dir=binary.parent) as tmp:
            out = Path(tmp) / 'viewer'
            flags = subprocess.check_output(
                ['pkg-config', '--cflags', '--libs', 'libturbojpeg', 'libcurl'], text=True)
            subprocess.run(['c++', '-O3', '-std=c++17', str(source), *shlex.split(flags),
                            '-o', str(out)], check=True)
            out.replace(binary)
    return binary


def target(a, b):
    # Rotate into the terrain raster as in src/survey/southRoads.js.
    angle = math.atan2(.235, .972)
    c, s = math.cos(angle), math.sin(angle)
    x = -83 + c*(a-336) - s*(b-326)
    z = 58 + s*(a-336) + c*(b-326)
    # prepare_terrain.py stores absolute heights above 40 m in sixteenths
    # of a metre. The nearest DTM sample is sufficient to frame a view.
    with (DATA / 'heights.js').open() as terrain:
        fields = dict(line.removeprefix('export const ').strip().split('=', 1)
                      for line in terrain if line.startswith('export const '))
    west, north, step, width, height = json.loads(fields['extent'])
    col, row = round((x-west)/step), round((z-north)/step)
    if not (0 <= col < width and 0 <= row < height):
        raise ValueError('Target outside the detailed Oxford survey. Use east and south offsets, not full grid references.')
    with gzip.open(DATA / 'terrain.bin', 'rb') as samples:
        samples.seek(2 * (row*width + col))
        ground = 40 + int.from_bytes(samples.read(2), 'little') / 16
    lat, lon = latlon(a, b)
    return lat, lon, ground


def latlon(a, b):
    result = subprocess.check_output(
        ['cs2cs', 'EPSG:27700', 'EPSG:4326', '-f', '%.8f'],
        input=f'{451000+a} {206500-b}\n', text=True)
    lat, lon, _ = map(float, result.split())
    return lat, lon


def angles(value):
    heading, pitch = map(float, value.split(':'))
    if not (-360 <= heading <= 360 and 0 <= pitch <= 90):
        raise ValueError(value)
    return heading, pitch


def main():
    cli = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    location = cli.add_mutually_exclusive_group()
    location.add_argument('site', nargs='?', choices=SITES, help='Landmark (default Carfax)')
    location.add_argument('--at', type=float, nargs=2, metavar=('A', 'B'),
                          help='Metres east and south of E451000 N206500')
    cli.add_argument('--level', type=int, choices=range(17, 23),
                     help='Maximum live tile level, 17–22. The default depends on the view span.')
    cli.add_argument('--span', type=float, default=100, help='Horizontal field in metres (default 100)')
    cli.add_argument('--above', type=float, default=4, help='Aim height above the LiDAR ground in metres (default 4)')
    cli.add_argument('--foreground', type=float, help='Clip surfaces more than this many metres towards the camera from the target')
    cli.add_argument('--views', type=angles, nargs='+', metavar='AZ:PITCH', default=[(0, 90), (0, 30)],
                     help='Angles in degrees (default 0:90 0:30)')
    cli.add_argument('--size', type=int, nargs=2, default=(960, 600), metavar=('W', 'H'))
    cli.add_argument('-o', '--output', type=Path, help='PNG or JPEG, defaults to a temporary JPEG')
    # Make negative azimuths parse as numbers rather than option names.
    args = cli.parse_args([' '+s if s.startswith('-') and ':' in s else s for s in sys.argv[1:]])
    if args.at:
        a, b = args.at
        label = f'Survey {a:g}, {b:g}'
    else:
        label = args.site or 'Carfax'
        a, b = SITES[label]
    span, views = args.span, args.views
    width, height = args.size
    if not (360 <= width <= 3000 and 180 <= height <= 2200 and 5 <= span <= 500 and len(views) <= 8):
        cli.error('Use up to eight 360–3000 × 180–2200 views spanning 5–500 m.')
    if not all(map(math.isfinite, (a, b, args.above))):
        cli.error('Invalid target coordinates or aim height')
    try:
        lat, lon, ground = target(a, b)
    except ValueError as error:
        cli.error(str(error))
    radius = math.hypot(span/2, span*height/(2*width)) + 56
    extent = max(span, span*height/width)
    level = args.level or max(17, min(22, 20 + math.floor(math.log2(240/extent))))
    command = [engine(), lat, lon, ground + args.above, width, height, span, radius, level]
    if args.foreground is not None and not math.isfinite(args.foreground):
        cli.error('Foreground distance must be finite')
    command.append(args.foreground if args.foreground is not None else math.inf)
    command.extend(n for view in views for n in view)
    run = subprocess.run(list(map(str, command)), stdout=subprocess.PIPE)
    if run.returncode:
        sys.exit(run.returncode)
    sheet = Image.frombytes('RGB', (width, height*len(views)), run.stdout)
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.load_default(size=14)
    tick = next(m for m in (1, 2, 5, 10, 20, 50, 100) if m >= span/12)
    for i, (az, el) in enumerate(views):
        bottom = (i+1)*height
        for k in range(-6, 7):
            x = round(width*(.5+k*tick/span))
            draw.line((x, bottom-height, x, bottom-height+(14 if k == 0 else 8)), fill='white', width=2)
        footer = 44 if width < 570 else 26
        draw.rectangle((0, bottom-footer, width, bottom-1), fill='#1b2629')
        draw.text((9, bottom-footer+4), f'{label}   {az:g}° / {el:g}°   {span:.1f} m   ·   {tick} m ticks', font=font)
        draw.text((width-10, bottom-22), 'Google Earth · © Google', font=font, anchor='ra')
    output = args.output
    if output is None:
        with tempfile.NamedTemporaryFile(suffix='.jpg', prefix='oxford-earth-', delete=False) as f:
            output = Path(f.name)
    sheet.save(output, quality=95)
    print(output.resolve())


if __name__ == '__main__':
    main()
