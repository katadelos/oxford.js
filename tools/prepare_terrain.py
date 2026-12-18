"""Sample Environment Agency 1 m DTM tiles in Oxford's High Street frame."""
import base64
import gzip
from pathlib import Path
import sys

import cv2
import numpy as np
from lidar import lidar
from prepare_fields import land_cover
from paths import DATA, MAPS

cache = Path(sys.argv[1])
west = lidar(cache, 'west-dtm', 450000, 207000, 1000, 1000)
centre = lidar(cache, 'dtm', 451000, 207000, 1000, 1000)
south = lidar(cache, 'south-dtm', 450000, 206000, 2000, 1000)
grid = np.vstack([np.hstack([west, centre]), south])
# The castle motte is modelled with its own contours. Remove its relief before
# filtering so its slopes don't lift the adjoining yards and prison buildings.
v,u = np.ogrid[:2000,:2000]
motte = (u-967)**2+(v-803)**2 < 36**2
# Retain 1 m detail for the exposed slope and the summit. Pixel centres
# run from (-71.5,262.5) to (7.5,341.5) in the town survey.
relief = np.clip(np.rint((grid[762:842,928:1008]-55)*10),0,255).astype('uint8')
grid[motte] = np.minimum(grid[motte],59)
# The east survey continues over Magdalen Bridge and the Botanic Garden.
east = lidar(cache, 'college-dtm', 451000, 206500, 1500, 1500)
grid = np.pad(grid, ((0,0),(0,1000)), mode="edge")
grid[500:,1000:2500] = east
plain = cache / 'plain'
plain.mkdir(exist_ok=True)
grid[500:1500,2000:] = lidar(plain,'dtm',452000,206500,1000,1000)
grid = cv2.inpaint(grid, (grid < 40).astype('uint8'), 5, cv2.INPAINT_NS)
# OS 25-inch city plate, Cornmarket between Ship and Market Streets.
# The EA composite has a flat ~60.1 m basin behind the east shops while
# Cornmarket rises from 64 to 64.8 m. Fill the low returns before the
# 12 m blur spreads them into the street. Infer the lost courtyard grade
# between the measured street crown and the intact ground to the east.
for b in range(138, 225):
    crown = round(np.interp(b, [132, 148, 174, 189, 231], [266, 270, 279, 285, 301]))
    row = grid[500+b, 1000+crown:1366]
    grade = np.linspace(row[0], row[-1], row.size)
    np.maximum(row, grade, out=row)

# Keep the district grades but suppress modern embankment edges under old plots.
grid = cv2.GaussianBlur(grid,(0,0),12)
# Preserve New College's garden mound, which is narrower than the
# smoothing kernel used to suppress present-day street engineering.
mound = cv2.GaussianBlur(east[60:130,865:935],(0,0),1.2)
v,u = np.ogrid[60:130,865:935]
mix = np.clip((23-np.hypot(u-901,v-94))/7,0,1)
patch = grid[560:630,1865:1935]
patch += (mound-patch)*mix
step = 4
z,x = np.mgrid[-3000:3001:step,-3800:3001:step].astype('float32')
c,s = np.array([.972,.235],dtype='float32') / np.hypot(.972,.235).astype('float32')
bare = lidar(cache, 'ox-hills', 443250, 214000, 16000, 16000, step=5)
valley = cv2.GaussianBlur(bare, (0,0), 1.6)

def survey(x,z):
    return 336+c*(x+83)+s*(z-58), 326-s*(x+83)+c*(z-58)

def region(a,b):
    return cv2.remap(valley,(7750+a)/5-.5,(7500+b)/5-.5,cv2.INTER_LINEAR)

a,b = survey(x,z)
e,n = a+999.5,b+499.5
height = cv2.remap(grid,e,n,cv2.INTER_LINEAR)
# The rotated square overlaps the 1 m composite at oblique angles. Fade
# to the 5 m valley survey wherever the composite runs out.
edge = np.minimum.reduce([e,n,2999-e,1999-n,np.maximum(1999-e,n-500),
                          np.maximum(2499-e,1499-n)])
weight = np.clip(edge/40,0,1)
height = weight*height+(1-weight)*region(a,b)
# Northern extension in the same 1 m Environment Agency grid.
jericho = cache/'jericho'
jericho.mkdir(exist_ok=True)
extension=lidar(jericho,'dtm',450000,207500,2000,500)
north=cv2.GaussianBlur(extension,(0,0),2.6)
fraction=np.clip(np.minimum.reduce([e,1999-e,n+500,20-n])/20,0,1)
height+=fraction*(cv2.remap(north,e,np.minimum(n+500,499),cv2.INTER_LINEAR)-height)
# Use metre samples for the Cherwell floodplain, both Marstons and
# Osney, Botley and South Hinksey. Feather the new surveys into the existing city grades.
for district,west,north,w,d in [('marston',451000,209500,3000,3000),
                                ('osney',449500,207500,1000,2000),
                                ('southhinksey',449500,205000,2000,1800),
                                ('botley',447500,207000,2100,1500)]:
    folder=cache/district
    folder.mkdir(exist_ok=True)
    dtm=lidar(folder,'dtm',west,north,w,d)
    surface=cv2.GaussianBlur(cv2.inpaint(dtm,(dtm<40).astype('uint8'),5,cv2.INPAINT_NS),(0,0),5)
    u,v=a+451000-west-.5,b+(north-206500)-.5
    margin=np.minimum.reduce([u,v,w-1-u,d-1-v])
    if district=='marston':
        margin=np.minimum(margin,np.maximum(-b-950,a-1000))
    elif district=='southhinksey':
        margin=np.minimum(margin,b-1880)
        # Remove the 1938 bypass embankment and modern access ramp.
        # Interpolate between the adjoining pasture levels, feathering
        # both verges. Keep the church and village on the measured ground.
        rows=np.arange(d)
        axis=np.interp(rows+1500,[1980,2160,2300,2400,2500,2600,2700,2830],
                       [-640,-415,-326,-245,-168,-91,-6,117])+1500
        radius=np.interp(rows+1500,[2050,2160,2250,2350,2700,2800],[48,96,75,52,53,65])
        left=surface[rows,(axis-radius).astype(int)]
        right=surface[rows,(axis+radius).astype(int)]
        offset=(np.arange(w)[None,:]-axis[:,None])/radius[:,None]
        slope=left[:,None]+(right-left)[:,None]*(offset+1)/2
        blend=np.clip((1-np.abs(offset))*4,0,1)*np.clip((2840-1500-rows[:,None])/70,0,1)
        surface+=blend*(slope-surface)
    elif district=='botley':
        margin=np.minimum(margin,-a-1430)
    else:
        margin=np.minimum(margin,-a-875)
    height+=np.clip(margin/40,0,1)*(cv2.remap(surface,u,v,cv2.INTER_LINEAR)-height)
data = np.rint((height-40)*16).astype('<u2')
out = DATA / 'heights.js'
out.write_text('// Environment Agency LiDAR composite DTM, Open Government Licence v3.0\n'
               f'export const extent=[{int(x.min())},{int(z.min())},{step},{x.shape[1]},{x.shape[0]}]\n'
               "export const relief='"+base64.b64encode(relief).decode()+"'\n")

# Resample the surrounding valley into the same local axes as the town.
z,x = np.mgrid[-5600:6401:20,-6200:5801:20].astype('float32')
hills = region(*survey(x,z))
assert hills.min()>40 and hills.max()<200
# One lossless stream, with the detailed grid first and the valley second.
encoded = np.rint((hills-40)*100).astype('<u2')
(DATA / 'terrain.bin').write_bytes(gzip.compress(data.tobytes()+encoded.tobytes(), mtime=0))

# Broad vegetation patterns only. Suppress streets and individual modern
# structures by pooling tall returns and excluding the urban survey core.
surface_cache = cache / 'valley'
surface_cache.mkdir(exist_ok=True)
surface = lidar(surface_cache, 'dsm', 443250, 214000, 16000, 16000, step=5)
tall = np.clip((surface-bare-8)/6,0,1)
crowns = cv2.GaussianBlur(tall,(0,0),1.4)
# Use the historical sheet's density of hatching for distant built-up ground.
plate = cv2.imread(str(MAPS / 'wide.webp'),cv2.IMREAD_GRAYSCALE)
ink = np.clip((200-plate.astype('float32'))/90,0,1)
tone = cv2.resize(ink,(1000,1000),interpolation=cv2.INTER_AREA)
town = np.clip((cv2.GaussianBlur(tone,(0,0),3.5)-.09)*5,0,1)
cover = np.zeros((3200,3200,3),'uint8')
cover[:,:,1] = np.rint(crowns*255)
cover[1080:2080,1110:2110,2] = np.rint(town*255)
cover[1080:2080,1110:2110,0] = np.rint(tone*255)
atlas = land_cover(cache,cover,valley)
cv2.imwrite(str(MAPS / 'cover.webp'),atlas,[cv2.IMWRITE_WEBP_QUALITY,101])
