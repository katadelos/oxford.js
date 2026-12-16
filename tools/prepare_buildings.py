"""Fit the solid building prints on the projected 25-inch city sheet."""
from pathlib import Path
import json
import sys
import cv2
import numpy as np
from lidar import lidar
from paths import DATA, MAPS


def count(mask, size):
    return cv2.boxFilter(mask.astype('uint8'), cv2.CV_16U, (size, size), normalize=False)


def rectangles(points):
    (x, y), (length, depth), angle = cv2.minAreaRect(points)
    if length < depth:
        length, depth, angle = depth, length, angle - 90
    area = (length + 1) * (depth + 1)
    if depth < 6 or length * depth < 83:
        return
    # Keep straight terraces together. Split courtyards and rows around
    # corners where two smaller rectangles leave substantially less empty space.
    if depth > 14 and 240 < len(points) < .75 * area:
        c, s = np.cos(np.deg2rad(angle)), np.sin(np.deg2rad(angle))
        best, split = area * (.98 if depth > 28 else .82), None
        for axis in [(c, s), (-s, c)]:
            projection = points @ axis
            for cut in np.linspace(projection.min() + 7, projection.max() - 7, 11):
                left = projection < cut
                if min(left.sum(), len(points) - left.sum()) < 85:
                    continue
                pair = points[left], points[~left]
                cost = sum(np.prod(cv2.minAreaRect(part)[1]) for part in pair)
                if cost < best:
                    best, split = cost, pair
        if split:
            for part in split:
                yield from rectangles(part)
            return
    if len(points) > area * .39:
        yield x, y, (angle + 90) % 180 - 90, length, depth


cache = Path(sys.argv[1])


def elevation(kind):
    west = lidar(cache, 'west-' + kind, 450000, 207000, 1000, 1000)
    centre = lidar(cache, kind, 451000, 207000, 1000, 1000)
    north = lidar(cache / 'giles', kind, 450000, 207200, 2000, 200)
    return np.vstack([north, np.hstack([west, centre])])


height=elevation('dsm')-elevation('dtm')
plan=np.vstack([cv2.imread(str(MAPS/name),cv2.IMREAD_GRAYSCALE) for name in ['north.webp','city.webp']])
# Grey stippling is bounded by fine black lines. Erode out the party walls
# before fitting oriented rectangles to each remaining footprint.
ink=(count(plan<224,7)>=42)&(count((plan>123)&(plan<221),7)>=30)
ink=cv2.morphologyEx(ink.astype('uint8'),cv2.MORPH_OPEN,np.ones((6,6),'uint8'))
_,labels,stats,_=cv2.connectedComponentsWithStats(ink)
plots=[]
for label,(x,y,w,d,n) in enumerate(stats[1:],1):
    if n<190:continue
    points=np.argwhere(labels[y:y+d,x:x+w]==label)[:,::-1].astype('float32')
    for u,v,angle,W,D in rectangles(points):
        a,b=(x+u)/3-425,(y+v)/3-640
        W,D=W/3+.65,D/3+.65
        if D<3.2 or W*D<29 or D>30 or W>93: continue
        # Exclude the railway, coal wharf, later motor roads, cinema and
        # cleared sites. Detailed districts exclude their own plots at load.
        if a< -285 and b<188 or -102<a<44 and 75<b<226 or -81<a<93 and 280<b<436:continue
        col,row=round(a+1000),round(b+700)
        roof=np.median(height[row-2:row+3,col-2:col+3])
        ridge=float(roof) if 5<roof<24 else 7.5
        plots.append([round(float(i),2) for i in (a,b,angle,W,D,ridge)])
(DATA/'plots.js').write_text('// NLS 25-inch outlines, BNG metres. Heights inferred from EA surface data.\nexport const plots='+json.dumps(plots,separators=(',',':'))+'\n')
