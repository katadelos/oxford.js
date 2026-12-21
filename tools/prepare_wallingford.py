"""Resample the detached Wallingford survey in the High Street frame."""
import base64
from pathlib import Path
import sys

import cv2
import numpy as np

from lidar import lidar
from paths import DATA

dtm = lidar(Path(sys.argv[1]), 'wallingford-area-dtm', 458500, 191500, 4500, 4500, step=2)
west, north, step, size = 3540, 17180, 4, 769
z, x = np.indices((size, size), dtype='float32') * step
x += west + 83
z += north - 58
c, s = np.array([.972, .235]) / np.hypot(.972, .235)
u = (336 + c*x + s*z - 7501)/2
v = (326 - s*x + c*z - 15001)/2
assert min(u.min(), v.min()) >= 0 and max(u.max(), v.max()) < len(dtm)-1
# Smooth modern street furniture and earthworks across the town.
h = cv2.remap(cv2.GaussianBlur(dtm, (0, 0), 2.5), u.astype('f'), v.astype('f'), cv2.INTER_LINEAR)
# Reconstruct the level terrace under the demolished Hedges house.
# Retain the surrounding earthworks and blend across the lawn.
edge = np.maximum(abs(7501 + u*2 - 9841) - 15, abs(15001 + v*2 - 16862) - 16)
h += (50.9 - h) * np.clip(1 - edge/7, 0, 1)
samples = np.rint((h-32)*256).astype('<u2')
(DATA/'wallingfordTerrain.js').write_text(
    '// Environment Agency LiDAR composite DTM, Open Government Licence v3.0\n'
    f'export const bounds=[{west},{north},{step},{size}]\n'
    f"export const samples='{base64.b64encode(samples).decode()}'\n")
