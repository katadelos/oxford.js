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

# EA hillshade, survey metres. Interpolate the pre-bypass land between
# undisturbed margins, widening for the Ducklington slips and cuttings.
# Apply to both overlapping resolutions before blending the surveys.
def remove_a40(surface, west, north, step):
    route = [
        (-18000,-2530,70),(-16600,-2210,64),(-16400,-2160,70),
        (-16160,-2141,105),(-15900,-2143,135),(-15790,-2145,187),
        (-15520,-2140,77),(-15220,-2138,55),(-15050,-2150,52),
        (-14850,-2183,52),(-14600,-2249,58),(-14300,-2380,85),
        (-14000,-2520,92),(-13800,-2670,114),(-13500,-3000,174),
        (-13300,-3140,163),(-13000,-3310,137),(-12600,-3500,129),
        (-12200,-3620,122),(-11700,-3770,58),(-11200,-3930,65),
        (-10800,-3950,120),(-10400,-3920,86),(-10000,-3830,65),
        (-9200,-3550,60),(-8850,-3480,65),(-8400,-3470,67),
        (-7900,-3540,64),(-7300,-3690,55),(-6700,-3770,63),
        (-6190,-3820,85),(-5500,-3940,65),(-4600,-4100,60),
        (-4000,-4180,55),(-3310,-4230,55),(-3000,-4220,58),
        (-2490,-4080,59),(-2080,-3980,86),(-1830,-3880,72),
        (-1580,-3760,66),(-1240,-3700,60),(-450,-3720,55),
        (0,-3700,66),(300,-3630,87),(620,-3450,91),
        (1150,-3080,56),(1770,-2690,60),(2290,-2400,118),
        (2710,-2170,58),(3350,-1800,68),(3700,-1530,58)]
    stations, centre, widths = np.array(route).T
    x = west+(np.arange(surface.shape[1])+.5)*step
    y = np.interp(x,stations,centre)
    r = np.interp(x,stations,widths)
    cols, = np.where((x>=stations[0]) & (x<=stations[-1]) &
                     (y-r>north+step) & (y+r<north+(len(surface)-1)*step))
    if not cols.size:
        return
    axis = (y[cols]-north)/step-.5
    radius = r[cols]/step
    # Smooth the two bank samples along the route to avoid extending a
    # ditch or field drain across the entire width of the former road.
    def margin(sign):
        samples = surface[np.rint(axis+sign*radius).astype(int),cols]
        return cv2.GaussianBlur(samples[None,:],(0,0),22/step)[0]
    left, right = margin(-1), margin(1)
    for offset in range(-int(radius.max()),int(radius.max())+1):
        rows = np.rint(axis).astype(int)+offset
        t = (rows-axis)/radius
        valid = np.abs(t)<1
        idx = rows[valid],cols[valid]
        grade = left+(right-left)*(.5+.5*t)
        fade = np.clip((1-np.abs(t))*2.35,0,1)
        blend = fade*fade*(3-2*fade)*np.clip((3700-x[cols])/200,0,1)
        surface[idx] += (grade[valid]-surface[idx])*blend[valid]

remove_a40(valley,-7750,-7500,5)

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
        remove_a40(surface,west-451000,206500-north,1)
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
# Extend the fine mesh without growing every intermediate Oxford raster.
# Both composites overlap between N211000 and N214000.
upland = lidar(cache, 'woodstock-dtm', 441000, 222000, 16000, 11000, step=5)
upland = cv2.GaussianBlur(upland, (0,0), 1.1)
village = lidar(cache, 'bladon-dtm', 444400, 215300, 1200, 1000)
village = cv2.GaussianBlur(village, (0,0), 3)
# Ease local DTM spikes across the steep church lane and its southern
# fork, feathering into the surveyed churchyard and Park Street.
patch = village[460:550,415:510]
v,u = np.indices(patch.shape)
mix = np.clip(np.minimum.reduce([u,v,94-u,89-v])/18,0,1)
patch += mix*(cv2.GaussianBlur(patch,(0,0),8)-patch)
# The 1 m DTM contains steep banks across the lodge drive and the
# bends below the chapel. Ease the crossfall over the adjoining verges.
for x,y,w,h in [(324,224,72,84),(376,526,90,99),(347,607,149,78),(423,285,42,44)]:
    patch = village[y:y+h,x:x+w]
    v,u = np.indices(patch.shape)
    mix = np.clip(np.minimum.reduce([u,v,w-1-u,h-1-v])/14,0,1)
    patch += mix*(cv2.GaussianBlur(patch,(0,0),9)-patch)
# Shallow cut into the uphill return of Kings View.
patch = village[512:532,450:472]
v,u = np.indices(patch.shape)
patch -= np.clip(1-np.hypot(u-12,v-9)/12,0,1)*.95


thrupp = lidar(cache, 'thrupp-dtm', 447700, 216300, 900, 1000)
thrupp = cv2.GaussianBlur(thrupp,(0,0),2.4)


# Blenheim Great Lake and Queen Pool. Follow the connected 76.88 m
# shelf, excluding the similar contour along the Glyme downstream.
park = lidar(cache, 'blenheim-dtm', 442700, 217300, 2600, 3000)
lake = cv2.inRange(park,76.5,77.24)
lake[2100:,:] = 0
lake = cv2.morphologyEx(lake,cv2.MORPH_OPEN,np.ones((4,4),'uint8'))
lake = cv2.morphologyEx(lake,cv2.MORPH_CLOSE,np.ones((7,7),'uint8'))
# The Grand Bridge interrupts the returns in the narrows.
cv2.line(lake,(1140,918),(1242,850),255,32)
cv2.fillConvexPoly(lake, np.int32(cv2.boxPoints(((1191,884),(88,27),57.5))),255)
_,labels = cv2.connectedComponents(lake)
lake = np.uint8(labels==labels[1150,1020])
assert 400000 < lake.sum() < 600000
outlines,_ = cv2.findContours(lake,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
shore = cv2.approxPolyDP(max(outlines,key=cv2.contourArea),2.0,True)[:,0]
with (DATA/'blenheimLake.js').open('w') as out:
    out.write('// Environment Agency 1 m DTM, OGL v3.0. See prepare_terrain.py.\nexport const blenheimLake=[\n')
    for i,(u,v) in enumerate(shore):
        out.write(f'[{u-8300},{v-10800}],')
        if i%7==6: out.write('\n')
    out.write('\n]\n')
park = cv2.GaussianBlur(park,(0,0),2.25)
# Suppress steep building-edge residuals on the lanes descending
# from Park Street toward the Glyme. Retain the valley slope.
patch = park[365:565,1570:1840]
v,u = np.indices(patch.shape)
mix = np.clip(np.minimum.reduce([u,v,269-u,199-v])/23,0,1)
patch += mix*(cv2.GaussianBlur(patch,(0,0),12)-patch)
# Long service ranges run down the bank behind the High Street.
patch = park[577:653,1730:1810]
v,u = np.indices(patch.shape)
mix = np.clip(np.minimum.reduce([u,v,79-u,75-v])/21,0,1)
patch += mix*(cv2.GaussianBlur(patch,(0,0),8)-patch)
park[lake>0] = 75.9
# One rigid datum for the court, house and flanking service ranges.
v,u = np.indices(park.shape,dtype='float32')
# Cut away the residual strip of bridge deck at the two side arches.
du,dv = u-1191,v-884
edge = np.maximum(abs(.537*du+.844*dv)-44,abs(.844*du-.537*dv)-11)
park += np.clip(1-edge/7,0,1)*(75.9-park)
dx,dz = u-1408.5,v-1222
along = dx*np.cos(.567)-dz*np.sin(.567)
across = dx*np.sin(.567)+dz*np.cos(.567)
edge = np.minimum(np.maximum(np.abs(along-2)-139,np.abs(across+70)-49),
                  np.maximum(np.abs(along)-61,np.abs(across-12)-47))
park += np.clip(1-edge/17,0,1)*(97-park)

# Windrush valley. Preserve the town and village street grades at
# 1 m before resampling, and feather into the regional 5 m composite.
windrush = lidar(cache, 'windrush-dtm', 434500, 211000, 2200, 4200)
windrush = cv2.GaussianBlur(windrush,(0,0),4.5)
crawley = lidar(cache, 'crawley-dtm', 432900, 212600, 3800, 2200)
crawley = cv2.GaussianBlur(crawley,(0,0),3.5)
western = lidar(cache, 'windrush-hills-dtm', 431000, 218000, 15000, 20000, step=5)
western = cv2.GaussianBlur(western,(0,0),1.35)

remove_a40(windrush,-16500,-4500,1)
remove_a40(western,-20000,-11500,5)

# Retain the old quarry banks and the slope down to Barton. Feather
# this survey into the hilltop and the lower resolution valley grid.
headington = lidar(cache, 'headington-dtm', 454000, 208100, 2500, 2100)
headington = cv2.GaussianBlur(headington,(0,0),4)
remove_a40(headington,3000,-1600,1)
# The Eastern Bypass cuts Old Road below Shotover. Suppress the modern
# approach ramps and the short, steep banks at the Barton underpass,
# retaining the climb on either side. Coordinates in the 1 m survey.
for a,b,w,d,sigma in [(4520,38,430,285,21),(3880,-1550,153,231,13),
                      (4370,-935,98,128,10),(4325,-554,363,205,9),
                      (4370,-315,189,227,13)]:
    patch = headington[b+1600:b+1600+d,a-3000:a-3000+w]
    v,u = np.indices(patch.shape)
    mix = np.clip(np.minimum.reduce([u,v,w-1-u,d-1-v])/(2*sigma),0,1)
    patch += mix*(cv2.GaussianBlur(patch,(0,0),sigma)-patch)

# The old regional grids stop east of Shotover. Overlap both northern
# and southern composites, including the distant horizon behind Forest Hill.
shotover = lidar(cache, 'shotover-hills', 455000, 223000, 7000, 24000, step=5)
shotover = cv2.GaussianBlur(shotover,(0,0),1.6)
# Survey the vale in adjoining 5 m tiles, then blur across the joins.
# The Thames drops below the original regional survey south of Abingdon.
def mosaic(name, left, top, width, depth):
    halves = [lidar(cache, name+'-'+str(i), 451000+left+width*i, 206500-top,
                    width, depth, step=5) for i in range(2)]
    return cv2.GaussianBlur(np.hstack(halves),(0,0),1.35)

vale = mosaic('vale-hills',-27000,-10000,11000,22000)
berks = mosaic('berks-hills',-12000,7500,12000,9500)
# Across the Cotswold escarpment the rotated grid extends west of
# the Vale survey. Blend the cropped edges well beyond the High Street.
cotswolds = lidar(cache,'upperwindrush-dtm',420800,217000,11500,19000,step=5)
cotswolds = cv2.GaussianBlur(cotswolds,(0,0),1.35)
# North of the Windrush the Vale survey stops at N216500. Overlap
# its last 500 m and the western hills east of E431000.
uplands = lidar(cache,'windrush-uplands-dtm',424000,218500,16000,2500,step=5)
uplands = cv2.GaussianBlur(uplands,(0,0),1.35)
villages = []
for name,left,top,w,d in [('burford',-26700,-6650,1800,2100),
                          ('swinbrook',-23800,-6550,1500,2000),
                          ('asthall',-22700,-5450,1750,1200),
                          ('minsterlovell',-20600,-5800,2500,2750),
                          ('foresthill',6650,-1500,1300,1000),
                          ('horspath-village',5350,1100,1500,1300),
                          ('cowley-village',2500,1500,2300,2350),
                          ('iffley-village',1100,1500,1300,1950),
                          ('standlake',-13400,2000,3500,2400),
                          ('bampton',-20600,2300,2400,2100),
                          ('newbridge',-11100,4400,1400,1200),
                          ('southmoor',-12700,7400,3600,2100),
                          ('abingdon',-2800,7900,3100,2600)]:
    dtm = lidar(cache,name+'-dtm',451000+left,206500-top,w,d)
    villages.append((cv2.GaussianBlur(dtm,(0,0),4.5),left,top))

def district_heights(x,z,city=None):
    a,b = survey(x,z)
    low = region(a,b)
    high = cv2.remap(upland,(10000+a)/5-.5,(15500+b)/5-.5,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    h = low + np.clip((-b-4650)/500,0,1)*(high-low)
    hill = cv2.remap(western,(20000+a)/5-.5,(11500+b)/5-.5,cv2.INTER_LINEAR,
                     borderMode=cv2.BORDER_REPLICATE)
    h += np.clip((-a-5300)/1400,0,1)*(hill-h)
    hill = cv2.remap(shotover,(a-4000)/5-.5,(b+16500)/5-.5,cv2.INTER_LINEAR,
                     borderMode=cv2.BORDER_REPLICATE)
    h += np.clip((a-5300+np.clip(-b-14000,0,1300))/650,0,1)*(hill-h)
    # Preserve the previous surveys in their interior, feathering the
    # new relief in before the old texture reached its last sample.
    for dem, left, top, weight in [
        (vale,-27000,-10000,np.maximum((-a-19300)/650,(b-7800)/650)*np.clip((-a-5250)/750,0,1)),
        (cotswolds,-30200,-10500,(-a-26100)/800),
        (uplands,-27000,-12000,np.minimum.reduce([(-b-9500)/500,(a+27000)/300,(-a-11000)/500])),
        (berks,-12000,7500,np.minimum((b-7640)/660,(a+11900)/1100))]:
        surface = cv2.remap(dem,(a-left)/5-.5,(b-top)/5-.5,cv2.INTER_LINEAR,
                            borderMode=cv2.BORDER_REPLICATE)
        h += np.clip(weight,0,1)*(surface-h)
    if city is not None:
        row, col = city
        start, stop = max(0,-row), min(len(h),len(height)-row)
        if start < stop:
            h[start:stop,col:col+height.shape[1]] = height[row+start:row+stop]
    for surface,left,top in [(crawley,-18100,-6100),(windrush,-16500,-4500),(park,-8300,-10800),
                             (village,-6600,-8800),(thrupp,-3300,-9800),(headington,3000,-1600),*villages]:
        depth,width = surface.shape
        u,v = a-left-.5,b-top-.5
        weight = np.clip(np.minimum.reduce([u,v,width-1-u,depth-1-v])/50,0,1)
        h += weight*(cv2.remap(surface,u,v,cv2.INTER_LINEAR)-h)
    assert h.min()>40 and h.max()<240, (h.min(),h.max(),np.unravel_index(h.argmin(),h.shape))
    return h

# The atlas corner (-26700,-11500) rotates to z=-17790. Extend by
# whole 256-row tiles to preserve the existing 4 m sample positions.
west_edge,north_edge,east_edge,south_edge = -26116,-18500,8696,11192
data = np.empty(((south_edge-north_edge)//step+1,(east_edge-west_edge)//step+1),'<u2')
left,top = (-3800-west_edge)//step,(-3000-north_edge)//step
for start in range(0,len(data),256):
    part = data[start:start+256]
    j,i = np.indices(part.shape,dtype='float32')
    y = district_heights(west_edge+i*step,north_edge+(start+j)*step,(start-top,left))
    part[:] = np.rint((y-40)*16)

# Resample the surrounding valley into the same local axes as the town.
z,x = np.mgrid[-19520:12001:20,-26700:9201:20].astype('float32')
hills = district_heights(x,z)
assert hills.min()>40 and hills.max()<240
out = DATA / 'heights.js'
out.write_text('// Environment Agency LiDAR composite DTM, Open Government Licence v3.0\n'
               f'export const extent=[{west_edge},{north_edge},{step},{data.shape[1]},{data.shape[0]}]\n'
               f'export const horizon=[-26700,-19520,20,{hills.shape[1]},{hills.shape[0]}]\n'
               "export const relief='"+base64.b64encode(relief).decode()+"'\n")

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
