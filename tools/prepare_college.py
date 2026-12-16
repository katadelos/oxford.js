"""Project NLS 25-inch tiles onto the Merton, Christ Church and eastern Oxford grids at 3 px/m."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import sys
from urllib.request import urlretrieve

from PIL import Image

from paths import MAPS

from prepare_map import pixel, tile

# At zoom 18 the Oxford sheet starts partway through row 86884.
# Rows above the join use the same image cache as the city sheet.
def piece(xy):
    x, y = xy
    if y <= 4:
        image, _ = tile(xy)
    else:
        image = Image.new('RGBA', (256, 256))
    if y >= 4:
        col, row = 130148 + x, 86880 + y
        path = Path(sys.argv[1]) / f'oxford-18-{col}-{row}.png'
        if not path.exists():
            urlretrieve(f'https://mapseries-tilesets.s3.amazonaws.com/25_inch/oxford/18/{col}/{row}.png', path)
        with Image.open(path) as south:
            image.alpha_composite(south.convert('RGBA'))
    # At the sheet join isolated pixel centres can fall between both masks.
    if y == 4:
        rgba = image.load()
        for v in range(1, 255):
            for u in range(256):
                if rgba[u, v][3] == 0 and rgba[u, v-1][3] and rgba[u, v+1][3]:
                    rgba[u, v] = tuple((a+b)//2 for a, b in zip(rgba[u, v-1], rgba[u, v+1]))
    if image.getchannel('A').getextrema()[0] == 0:
        raise ValueError(f'Incomplete college coverage at {xy}')
    return image


def plate(name, west, north, width, height):
    def corners():
        return [pixel(west + i*width, north + j*height)
                for i,j in [(0,0), (0,1), (1,1), (1,0)]]

    points = corners()
    xs, ys = zip(*points)
    x0, x1 = int(min(xs)//256), int(max(xs)//256)
    y0, y1 = int(min(ys)//256), int(max(ys)//256)
    positions = [(x, y) for y in range(y0, y1+1) for x in range(x0, x1+1)]
    mosaic = Image.new('RGB', ((x1-x0+1)*256, (y1-y0+1)*256))
    with ThreadPoolExecutor(6) as pool:
        for (x, y), image in zip(positions, pool.map(piece, positions)):
            mosaic.paste(image, ((x - x0)*256, (y - y0)*256))
    quad = tuple(v for x,y in points for v in (x-x0*256, y-y0*256))
    projected = mosaic.transform((3*width, 3*height), Image.Transform.QUAD, quad, Image.Resampling.BICUBIC)
    projected.save(MAPS / name, quality=95)


if __name__ == '__main__':
    Path(sys.argv[1]).mkdir(parents=True, exist_ok=True)
    plate('east.webp', 600, -100, 1050, 1050)
    plate('college.webp', -200, 300, 1350, 1000)
