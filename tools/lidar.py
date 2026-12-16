"""Cache Environment Agency LiDAR tiles in British National Grid metres."""
from urllib.request import urlretrieve

import numpy as np
from PIL import Image


COVERAGES = {
    "dtm": ("terrain-model-dtm", "13787b9a-26a4-4775-8523-806d13af58fc__Lidar_Composite_Elevation_DTM_1m"),
    "dsm": ("surface-model-last-return-dsm", "9ba4d5ac-d596-445a-9056-dae3ddec0178__Lidar_Composite_Elevation_LZ_DSM_1m"),
}


def lidar(cache, name, west, north, width, height, step=1):
    cache.mkdir(parents=True, exist_ok=True)
    path = cache / f"{name}.tif"
    if not path.exists():
        dataset, coverage = COVERAGES["dsm" if name.endswith("dsm") else "dtm"]
        url = (f"https://environment.data.gov.uk/spatialdata/lidar-composite-digital-{dataset}-1m/wcs"
               f"?service=WCS&request=GetCoverage&version=2.0.1&coverageId={coverage}"
               f"&format=image/tiff&subset=E({west},{west + width})&subset=N({north - height},{north})")
        if step != 1:
            url += f"&scaleFactor={1 / step}"
        urlretrieve(url, path)
    with Image.open(path) as raster:
        if (raster.size != (width // step, height // step) or
                raster.tag_v2[34264][:8] != (step, 0, 0, west, 0, -step, 0, north)):
            raise ValueError(f"Unexpected LiDAR extent or spacing in {path}")
        return np.asarray(raster)
