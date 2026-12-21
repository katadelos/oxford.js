"""Reconstruct OS 25-inch diagonal-hatched building fills from survey ink."""

import cv2
import numpy as np


def _style(image, ppm):
    # Look for repeated parallel strokes across entire 8 m squares. Isolated
    # rules or lettering can trigger one square but rarely several together.
    n = round(8 * ppm)
    h, w = image.shape
    padded = cv2.copyMakeBorder(image, 0, -h % n, 0, -w % n, cv2.BORDER_REPLICATE)
    tiles = padded.reshape(len(padded) // n, n, -1, n).transpose(0, 2, 1, 3)
    y, x = np.meshgrid(np.fft.fftfreq(n) * ppm, np.fft.rfftfreq(n) * ppm, indexing="ij")
    angle = np.degrees(np.arctan2(x, y))
    frequency = np.hypot(x, y)
    selected = (frequency > .52) & (frequency < .8) & (angle >= 21) & (angle <= 69)
    active = np.zeros(tiles.shape[:2], "uint8")
    stippled = np.zeros_like(active)
    for i in range(0, len(tiles), 16):
        rows = tiles[i:i+16].astype("float32")
        peak = np.abs(np.fft.rfft2(rows)[:, :, selected]).max(axis=-1) / n**2
        # Grey stipple has broad patches of closely spaced intermediate
        # tones, unlike the clean paper between hatch lines.
        grey = ((rows > 123) & (rows < 220)).mean(axis=(2, 3))
        stippled[i:i+16] = grey > .51
        active[i:i+16] = (peak > 13) & (peak > .285 * rows.std(axis=(2, 3)))
    clusters = cv2.boxFilter(active, -1, (9, 9), normalize=False, borderType=cv2.BORDER_CONSTANT)
    nearby = cv2.dilate((clusters >= 4).astype("uint8"), np.ones((13, 13), "uint8"))
    stipple_clusters = cv2.boxFilter(stippled, -1, (3, 3), normalize=False, borderType=cv2.BORDER_CONSTANT)
    nearby[stipple_clusters >= 2] = 0
    return cv2.resize(nearby, padded.shape[::-1], interpolation=cv2.INTER_NEAREST)[:h, :w] > 0


def _response(image, ppm):
    # Zero-mean matched filters for hatching roughly 1.6 m apart. Each
    # orientation is tapered both across and along the strokes.
    radius = round(3.1 * ppm)
    y, x = np.mgrid[-radius:radius+1, -radius:radius+1] / ppm
    result = np.zeros(image.shape, "float32")
    for angle in np.deg2rad([27, 39, 51, 63]):
        a = x * np.sin(angle) + y * np.cos(angle)
        b = x * np.cos(angle) - y * np.sin(angle)
        weight = np.maximum(0, 1 - abs(a) / 2.97) * np.maximum(0, 1 - abs(b) / 2.3)
        kernel = np.sin(a * 2 * np.pi / 1.58) * weight
        kernel /= abs(kernel).sum()
        np.maximum(result, abs(cv2.filter2D(image, cv2.CV_32F, kernel)), out=result)
    return result


def hatched_ink(image, ppm):
    def kernel(radius):
        side = round(radius * ppm) * 2 + 1
        return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (side, side))

    # Flood clear streets and yards to the enclosing wall. The narrow
    # strips of paper between hatch strokes cannot contain a 2 m disc.
    white = (image > 188).astype("uint8")
    open_space = cv2.morphologyEx(white, cv2.MORPH_OPEN, kernel(1.0))
    n, labels = cv2.connectedComponents(white, connectivity=4)
    exterior = np.bincount(labels[open_space > 0], minlength=n)[labels] > 0
    window = (round(1.67 * ppm) * 2 + 1,) * 2
    # Interrupted strokes occasionally merge several white strips into
    # one courtyard-sized patch. Recover only those with repeated hatch
    # evidence across the patch itself, never by filling all small holes.
    response = _response(image, ppm)
    area = np.bincount(labels.ravel())
    texture = np.bincount(labels.ravel(), weights=response.ravel())
    interrupted = (texture > 13 * area) & (area < 24 * ppm**2)
    exterior[interrupted[labels]] = False
    enclosed = cv2.blur((~exterior & (white > 0)).astype("float32"), window)
    density = cv2.blur((response > 19).astype("float32"), window)
    avg = cv2.blur(response, window)
    strong = (density > .25) & (avg > 14) & (enclosed > .17)
    weak = (density > .065) & (avg > 8)
    candidate = cv2.dilate(strong.astype("uint8"), kernel(1.7)) & weak
    clean = kernel(.67)
    fill = cv2.morphologyEx(candidate, cv2.MORPH_CLOSE, clean) & ~exterior
    fill = cv2.morphologyEx(fill, cv2.MORPH_OPEN, clean)
    fill = cv2.morphologyEx(fill, cv2.MORPH_CLOSE, clean)
    _, pieces = cv2.connectedComponents(fill)
    # Isolated shapes the size of a printed letter can equally well be
    # lettering or outbuildings. Keep them unresolved.
    small = np.bincount(pieces.ravel()) < 8 * ppm**2
    ambiguous = small[pieces] & (fill > 0)
    fill[ambiguous] = 0
    unknown = (density > .13) & (avg > 11) & ~exterior & (fill == 0)
    return fill > 0, unknown | ambiguous


def extract(image, ppm):
    """Return hatch-style neighbourhoods, buildings and uncertain ink."""
    region = _style(image, ppm)
    buildings = np.zeros_like(region)
    uncertain = np.zeros_like(region)
    # A halo keeps filter support and enclosed white strips across tiles.
    margin = round(16 * ppm)
    for y in range(0, len(image), 1024):
        for x in range(0, image.shape[1], 1024):
            dst = np.s_[y:y+1024, x:x+1024]
            if not region[dst].any():
                continue
            top, left = max(y - margin, 0), max(x - margin, 0)
            patch = image[top:y+1024+margin, left:x+1024+margin]
            mask, unknown = hatched_ink(patch, ppm)
            src = np.s_[y-top:y-top+1024, x-left:x-left+1024]
            buildings[dst] = mask[src] & region[dst]
            uncertain[dst] = unknown[src] & region[dst]
    return region, buildings, uncertain


def coarse_hatching(raw, ppm):
    """Find the wider, variably angled 2 m hatch on the Wallingford print."""
    # Limit the influence of the much darker plot boundaries. Paired
    # sine/cosine responses retain both the strokes and the paper between
    # them. A sine filter alone has a null at the centre of each stroke.
    ink = np.maximum(raw, 155).astype('f')
    radius = round(4 * ppm)
    y, x = np.mgrid[-radius:radius+1, -radius:radius+1] / ppm
    response = np.zeros_like(ink)
    for angle in np.deg2rad([29, 45, 61]):
        a = x * np.sin(angle) + y * np.cos(angle)
        b = x * np.cos(angle) - y * np.sin(angle)
        weight = np.exp(-.5 * ((a/1.6)**2 + (b/1.2)**2))
        kernel = weight * np.exp(1j * np.pi * a)
        kernel -= weight * kernel.sum() / weight.sum()
        kernel /= weight.sum()
        real, imag = (cv2.filter2D(ink, -1, k) for k in (kernel.real, kernel.imag))
        np.maximum(response, cv2.magnitude(real, imag), out=response)

    # Suppress single bank lines next to open paper, solid type and
    # stipple. Grow only from coherent patches into the weaker edge ink.
    def disk(n):
        return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))

    mean = cv2.GaussianBlur(ink, (21, 21), 4)
    sigma = np.sqrt(np.maximum(1, cv2.GaussianBlur(ink*ink, (21, 21), 4) - mean**2))
    paper = cv2.GaussianBlur((raw > 225).astype('f'), (17, 17), 3)
    open_space = cv2.morphologyEx((raw > 207).astype('B'), cv2.MORPH_OPEN, disk(7))
    blank = cv2.blur(open_space.astype('f'), (13, 13))
    grey = cv2.blur(((raw > 125) & (raw < 215)).astype('f'), (11, 11))
    strong = (response > 6.5) & (response > .32*sigma) & (paper > .19) & (grey > .21) & (blank < .10)
    weak = (response > 4.2) & (response > .145*sigma) & (open_space == 0)
    core = cv2.morphologyEx(strong.astype('B'), cv2.MORPH_OPEN, disk(5))
    fill = cv2.morphologyEx(cv2.dilate(core, disk(11)) & weak, cv2.MORPH_CLOSE, disk(5))
    fill = cv2.morphologyEx(fill, cv2.MORPH_OPEN, disk(5))
    _, labels = cv2.connectedComponents(fill)
    small = np.bincount(labels.ravel())[labels] < 10 * ppm**2
    return (fill > 0) & ~small, (fill > 0) & small
