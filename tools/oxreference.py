"""Map masks and footprint comparisons in the common half-metre survey grid."""

from functools import lru_cache
from pathlib import Path
from tempfile import NamedTemporaryFile

import cv2
import numpy as np

from paths import MAPS, OVERVIEWS, ROOT
import oxhatch
import oxnative


def rasterise(model, polygon, *, accumulate=False):
    # Even–odd scanlines through half-metre pixel centres. Filling rounded
    # polygon vertices inclusively adds an extra row to many narrow ranges.
    # Keep a centre exactly on an edge on the same side in a local crop.
    x, y = np.round(polygon.T - 0.5, 9)
    X, Y = np.roll([x, y], 1, axis=1)
    rows = np.arange(max(0, np.ceil(y.min())), min(len(model), np.ceil(y.max())), dtype=int)
    j, i = np.nonzero((rows[:, None] >= y) != (rows[:, None] >= Y))
    cuts = x[i] + (rows[j] - y[i]) * (X[i] - x[i]) / (Y[i] - y[i])
    spans = np.ceil(cuts[np.lexsort((cuts, j))].round(9)).astype(int).reshape(-1, 2)
    for row, (left, right) in zip(rows[j[::2]], spans):
        span = model[row, max(left, 0):max(right, 0)]
        if accumulate:
            span += 1
        else:
            span[:] = 1


# Pixel centres within one metre on the shared 0.5 m grid.
_y, _x = np.ogrid[-2:3, -2:3]
DISC = (_x*_x + _y*_y <= 4).astype("uint8")


def interior_mask(known):
    return cv2.erode(known, DISC, borderValue=0)


def discrepancies(model, survey, known):
    interior = interior_mask(known)
    missing = survey & interior & (1 - cv2.dilate(model, DISC))
    excess = model & interior & (1 - cv2.dilate(survey, DISC))
    return missing, excess, interior


def building_mask(image, *, pale=False, native_ppm=2):
    # Grey stipple test from prepare_buildings, on a common 2 px/m grid.
    def count(test):
        return cv2.boxFilter(test.astype("uint8"), cv2.CV_16U, (5, 5), normalize=False)

    ink = (count(image < 224) >= 21) & (count((image > 123) & (image < 221)) >= 14)
    if pale:
        # On the Woodstock print the hall and church stipple centres on
        # 223–224 against 233 paper. Require a broad field of midtones,
        # excluding linework, and nearby light paper. The adjoining print
        # west of the lake has dark paper throughout.
        # The northern scan has a strip of grey paper at the eastern
        # join. Require brighter paper closer to each candidate there.
        floor, span = (233, 41) if native_ppm < 2 else (231, 65)
        light = count((image >= floor) & (image <= 237)) >= 18
        nearby = cv2.dilate(light.astype("B"), np.ones((span, span), "B"))
        mid = count((image > 187) & (image < 229))
        candidate = (nearby != 0) & (count(image < 230) >= 20) & (mid >= 15)
        # At one native pixel per metre even a tree symbol can fill a
        # 5x5 window after resampling. Require a continuous interior.
        if native_ppm < 2:
            candidate = cv2.morphologyEx(candidate.astype("B"), cv2.MORPH_OPEN, np.ones((7, 7), "B")) != 0
        ink |= candidate
    solid = cv2.morphologyEx(ink.astype("uint8"), cv2.MORPH_OPEN, np.ones((5, 5), "uint8"))
    return cv2.dilate(solid, np.ones((3, 3), "uint8"))


def native_crop():
    # Leave the printed border and one metre of processing margin out.
    a, b, A, B = oxnative.BOUNDS
    return a + 1, b + 1, A - 1, B - 1


def extract(key, x, z, w, h):
    raw = cv2.imread(str(MAPS / (key + ".webp")), 0)
    image = cv2.resize(raw, (2 * w, 2 * h), interpolation=cv2.INTER_AREA)
    # The Woodeaton print has unfilled outlines. Neither fill detector
    # can distinguish the buildings from the enclosures on this plate.
    if key == "woodeaton":
        blank = np.zeros_like(image)
        return image, blank, blank, np.ones_like(image)
    if key == "wallingford":
        fill, uncertain = oxhatch.coarse_hatching(raw, raw.shape[1] / w)
        mask, unsure = (cv2.resize(field.astype('f'), (2*w, 2*h), interpolation=cv2.INTER_AREA) >= .5
                        for field in (fill, uncertain))
        # The sheet rule crosses West Gate at a=9416 and St John's
        # Road at 9421. West of it the station, Union and terraces are
        # grey stipple. Require a mid-grey interior to reject sidings.
        v, u = np.ogrid[:2*h, :2*w]
        west = x + u/2 < 9411 + .011 * (z + v/2 - 16500)
        mid = cv2.blur(((image > 137) & (image < 225)).astype('f'), (5, 5))
        field = (mid > .56) & (cv2.blur((image < 229).astype('f'), (5, 5)) > .85)
        solid = cv2.morphologyEx(field.astype('B'), cv2.MORPH_OPEN, np.ones((5, 5), 'B'))
        solid = cv2.dilate(solid, np.ones((3, 3), 'B'))
        solid &= cv2.dilate((mid > .84).astype('B'), np.ones((13, 13), 'B'))
        mask[west], unsure[west] = solid[west], False
        # The surveyor also hatched the title WALLINGFORD across the
        # open flood meadow east of the Thames, SU 610 892.
        title = (x + u/2 > 10000) & (x + u/2 < 10340) & (z + v/2 > 17263) & (z + v/2 < 17305)
        mask[title], unsure[title] = False, False
        return image, mask.astype('B'), (~unsure).astype('B'), unsure.astype('B')
    # The Berkshire half of the Godstow sheet has brown paper as dark
    # as grey stipple. Normalise the hatched county sheets to white.
    if key in ("wolvercot", "godstow", "cassington", "cassbridges", "elsfield", "oldheadington", "quarry"):
        paper = cv2.GaussianBlur(raw, (0, 0), 9)
        ink = cv2.divide(raw, paper, scale=231)
        fill, unknown = oxhatch.hatched_ink(ink, raw.shape[1] / w)
        mask, unsure = (cv2.resize(field.astype("f"), (2*w, 2*h), interpolation=cv2.INTER_AREA) >= .5
                        for field in (fill, unknown))
        if key in ("oldheadington", "quarry"):
            # The stippled city revision ends just north of Church
            # Street and through the middle of Headington Quarry.
            v, u = np.ogrid[:2*h, :2*w]
            a, b = x + u/2, z + v/2
            city = (b > -1102 - .011*a) & (a < 4409 + .011*b)
            mask[city] = building_mask(image)[city]
            unsure[city] = False
        return image, mask.astype("B"), (~unsure).astype("B"), unsure.astype("B")
    mask = building_mask(image, pale=key in ("blenheim", "blenheimnorth"), native_ppm=raw.shape[1] / w)
    unsure = np.zeros_like(mask)
    # Protect the northern stipple up to the printed rule on XXXIII.15.
    # Its measured crossing goes from b≈509 at a=-100 to b≈497 at a=1000.
    # This differs from the horizontal inset boundary in the viewer.
    south = 508.2 - .011 * (x + (np.arange(w * 2) + .5) / 2)
    if z + h > south.min() and raw.shape[1] >= 2 * w:
        region, solid, uncertain = oxhatch.extract(raw, raw.shape[1] / w)

        def resize(src):
            return cv2.resize(src.astype("f"), (2 * w, 2 * h), interpolation=cv2.INTER_AREA) >= .5

        use = resize(region) & (z + (np.arange(h * 2)[:, None] + .5) / 2 > south)
        # Parallel drains, field boundaries and rail tracks can trigger
        # the frequency test. Switch only coherent neighbourhoods with
        # at least 4% enclosing building fill, measured from ink alone.
        fill = resize(solid)
        n, labels, stats, _ = cv2.connectedComponentsWithStats(use.astype("B"))
        area = np.bincount(labels[fill & use], minlength=n)
        supported = area >= .04 * stats[:, cv2.CC_STAT_AREA]
        use &= supported[labels]
        mask[use] = fill[use]
        unsure[use] = resize(uncertain)[use]

    if key == "college":
        raw = oxnative.load()
        ppm = oxnative.PPM
        _, solid, uncertain = oxhatch.extract(raw, ppm)
        a, b, A, B = native_crop()
        dst = np.s_[2*(b-z):2*(B-z), 2*(a-x):2*(A-x)]

        def downsample(field):
            return cv2.resize(field[ppm:-ppm, ppm:-ppm], (2*(A-a), 2*(B-b)), interpolation=cv2.INTER_AREA)

        image[dst] = downsample(raw)
        # The two samplings of the same print resolve fine strokes
        # differently. Accept native wall edges when supported nearby.
        # Isolated conflicts (e.g. lettering) stay out of the score.
        fine = downsample(solid.astype("f"))
        coarse = mask[dst].copy()
        edge = cv2.dilate(coarse, np.ones((3, 3), "B"))
        agreed = (fine >= .5) & (edge != 0)
        agreed |= (coarse != 0) & (fine >= 1/3)
        disputed = ((coarse != 0) | (fine >= .5)) & ~agreed
        mask[dst] = agreed
        unsure[dst] = disputed | (downsample(uncertain.astype("f")) >= .5)

    if key == "cherwell":
        b, a = np.ogrid[: 2 * h, : 2 * w]
        a = x + a / 2
        b = z + b / 2
        valid = (
            ((a >= 1050) & (b <= 150) & (b >= -1600))
            | ((a <= 1450) & (b <= -150))
            | ((a >= 1450) & (a <= 2100) & (b >= 50))
        )
        image[~valid] = 255
        mask[~valid] = 0
        unsure[~valid] = 0
    else:
        valid = np.ones_like(mask)
    mask[unsure != 0] = 0
    return image, mask, valid.astype("B") - unsure, unsure


def reference_stamp(plates):
    # One stamp per input rather than per scene. Rebuilding a district
    # must never invalidate survey work, or vice versa.
    sources = [Path(__file__), Path(oxhatch.__file__)]
    if any(name == "college" for name, *_ in plates):
        sources.extend([Path(oxnative.__file__), oxnative.PATH])
    sources.extend(MAPS / (name + ".webp") for name, *_ in plates if name not in OVERVIEWS)
    return tuple((info.st_mtime_ns, info.st_size) for info in map(Path.stat, sources))


def plate_masks(key, x, z, w, h):
    args = (key, x, z, w, h)
    return cached_plate(args, reference_stamp([args]))


@lru_cache(maxsize=3)
def cached_plate(args, stamp):
    # Store integer rings (including holes) without geometric simplification.
    # Both the CLI and atlas fill the same polygons. No model enters this cache.
    folder = ROOT / ".cache/oxford/references"
    folder.mkdir(exist_ok=True, parents=True)
    path = folder / (args[0] + ".npz")
    signature = np.array([*args[1:], *np.ravel(stamp)], dtype=np.int64)
    if path.exists():
        with np.load(path) as ref:
            if np.array_equal(ref["stamp"], signature):
                image = ref["image"]
                mask = np.zeros_like(image)
                if len(ref["ends"]):
                    rings = np.split(ref["points"], ref["ends"][:-1])
                    cv2.fillPoly(mask, rings, 1)
                known, unsure = (np.unpackbits(ref[key], count=image.size).reshape(image.shape)
                                 for key in ("known", "unsure"))
                return image, mask, known, unsure

    image, mask, known, unsure = extract(*args)
    rings, _ = cv2.findContours(mask, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    points = np.concatenate(rings) if rings else np.empty((0, 1, 2), "i")
    with NamedTemporaryFile(dir=folder, delete=False) as temp:
        np.savez(temp, stamp=signature, image=image, known=np.packbits(known), unsure=np.packbits(unsure),
                 points=points, ends=np.cumsum([len(ring) for ring in rings], dtype=np.int32))
    Path(temp.name).replace(path)
    return image, mask, known, unsure
