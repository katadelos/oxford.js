"""Rectify additional NLS survey insets using the city tile cache."""
from concurrent.futures import ThreadPoolExecutor
from urllib.request import urlretrieve

from PIL import Image

from paths import MAPS
from prepare_map import pixel, tile, cache
from itertools import product
from math import floor
from time import sleep
from urllib.error import HTTPError

def composite(pair):
    x,y=pair
    im=Image.new('RGBA',(256,256))
    layers=['oxford','25_inch_holes_england'] if y>4 or y<-23 else ['25_inch_holes_england','oxford']
    # The western end of the Botley Road crosses onto the Berkshire sheets.
    if (-60 < x < -18 and y > -48) or (-34 <= x <= 19 and y >= 32) or (-131 <= x <= -92 and y >= 45):
        layers.insert(0,'berkshire')
    for layer in layers:
        try:
            if layer!='25_inch_holes_england':
                i,j=130148+x,86880+y
                path=cache/f'{layer}-18-{i}-{j}.png'
                if not path.exists():
                    urlretrieve(f'https://mapseries-tilesets.s3.amazonaws.com/25_inch/{layer}/18/{i}/{j}.png',path)
                im.alpha_composite(Image.open(path).convert('RGBA'))
            else:
                im.alpha_composite(tile(pair)[0])
            if im.getchannel('A').getextrema()[0]>0: break
        except HTTPError as err:
            if err.code!=404: raise
    if not im.getbbox(): raise ValueError(pair)
    return im,(x*256,y*256)


def fetch(pair):
    for n in range(4):
        try:
            return composite(pair)
        except OSError:
            if n==3: raise
            sleep(n+1)

def inset(name,x,y,w,h,scale):
    target=MAPS if name in ('burford','curbridge','minsterlovell','swinbrook','asthall','burfordroad','abingdon','abconnection','boarshill','newbridge','standlake','bampton','southmoor','yarnton','cassington','begbroke','worton','cassbridges','kidlingtonvillage','kidlingtonstation','woodeaton','elsfield','oldheadington','quarry','shotover','garsington','garsingtonvillage','shotoverpark','wheatley','foresthill','horspath','iffley','cowley','hanboroughvale','cassingtonvale','eynshammill','hanboroughmill','evenlode','eynsham','freeland','northleigh','hanborough','churchhanborough','osney','southhinksey','grandpont','headington','botley','northward','wolvercot','godstow','summertown','bladon','thrupp','blenheimwest','blenheimnorth','blenheim','witney','towerhill','ducklington','woodgreen','crawley') else cache
    output=target/(name+'.webp')
    if target==cache and output.exists(): return
    a,b=pixel(x,y)
    c,d=pixel(x+w,y)
    e,f=pixel(x,y+h)
    corners=[(a,b),(c,d),(e,f),pixel(x+w,y+h)]
    def span(v):
        return range(floor((min(v)-3)/256),floor((max(v)+3)/256)+1)
    xx,yy=map(span,zip(*corners))
    u,v=xx.start*256,yy.start*256
    im=Image.new('RGB',(256*len(xx),256*len(yy)),'white')
    with ThreadPoolExecutor(6) as pool:
        for t,(i,j) in pool.map(fetch,product(xx,yy)):
            im.paste(t,(i-u,j-v),t)
    W,H=w*scale,h*scale
    im.transform((W,H),Image.Transform.AFFINE,((c-a)/W,(e-a)/H,a-u,(d-b)/W,(f-b)/H,b-v),Image.Resampling.BICUBIC).save(output,quality=93)
    print(name,flush=True)
if __name__=='__main__':
    inset('burford',-26700,-6650,1800,2100,2)
    inset('minsterlovell',-20600,-5800,2500,2750,2)
    inset('swinbrook',-24900,-6750,2200,2800,2)
    inset('asthall',-22700,-6750,2100,3700,2)
    inset('burfordroad',-24900,-3950,2200,900,2)
    inset('abingdon',-2800,7900,3100,2600,2)
    inset('abconnection',-350,2010,1750,1250,2)
    inset('boarshill',-2150,3050,3200,4850,1)
    inset('newbridge',-11100,4400,1400,1200,3)
    inset('standlake',-13400,2000,3500,2400,2)
    inset('bampton',-20600,2300,2400,2100,2)
    inset('southmoor',-12700,7400,3600,2100,2)
    inset('worton',-5150,-5320,850,830,2)
    inset('cassbridges',-7150,-3990,1450,900,2)
    inset('yarnton',-4050,-6250,1500,1500,2)
    inset('cassington',-6200,-4850,1300,1250,3)
    inset('begbroke',-4850,-7860,1250,1200,3)
    inset('kidlingtonvillage',-2500,-8900,2700,2400,2)
    inset('kidlingtonstation',-3000,-8800,700,1000,3)
    inset('woodeaton',1950,-5950,1100,1300,3)
    inset('elsfield',1500,-4700,2200,2400,2)
    inset('oldheadington',2400,-1900,2400,1800,2)
    inset('shotover',4400,-800,4250,3450,1)
    inset('garsington',4300,2650,4250,3100,1)
    inset('garsingtonvillage',6220,3740,1720,1590,2)
    inset('shotoverpark',6050,-750,2100,1550,2)
    inset('wheatley',8200,250,1400,1550,2)
    inset('foresthill',5350,-2100,3000,2300,2)
    inset('horspath',3950,850,2900,2000,2)
    inset('iffley',1200,800,1400,3200,2)
    inset('cowley',1850,600,2900,3150,2)
    inset('quarry',2950,-1500,2550,2100,2)
    inset('hanboroughvale',-8700,-7750,3500,2200,2)
    inset('cassingtonvale',-9050,-5550,3850,2200,2)
    inset('eynshammill',-7410,-4540,450,450,3)
    inset('hanboroughmill',-7390,-7520,400,450,3)
    inset('evenlode',-7250,-8150,650,750,3)
    inset('eynsham',-8550,-3400,1400,1300,3)
    inset('freeland',-11300,-7550,2250,2450,2)
    inset('northleigh',-14050,-7950,2750,2750,2)
    inset('hanborough',-10250,-8300,3000,1100,2)
    inset('churchhanborough',-8700,-6650,700,700,3)
    inset('woodgreen',-16200,-6100,1900,2150,2)
    inset('crawley',-18100,-6100,1900,2150,2)
    inset('curbridge',-18100,-2150,2100,1600,2)
    inset('towerhill',-18100,-3950,1800,1800,2)
    inset('witney',-16300,-4250,1800,2100,2)
    inset('ducklington',-16000,-2150,1400,1600,2)
    inset('bladon',-6600,-8800,1200,1000,3)
    inset('thrupp',-3300,-9800,900,1000,3)
    inset('blenheimwest',-11100,-11200,3200,2800,1)
    inset('blenheimnorth',-8100,-12200,2900,2300,1)
    inset('blenheim',-8050,-10600,2100,2050,2)
    inset('botley',-3250,-200,2000,1200,2)
    inset('headington',1200,-600,1800,2000,2)
    inset('southhinksey',-1700,1500,2000,1800,2)
    inset('grandpont',-600,800,2000,1400,2)
    inset('wolvercot',-2400,-3700,1350,800,3)
    inset('godstow',-3700,-3100,1400,1200,2)
    inset('summertown',-900,-3600,1400,2000,2)
    inset('northward',-700,-1850,1300,1150,3)
    inset('victoria',0,-2800,1300,1300,3)
    inset('marston',1300,-2800,1300,1300,3)
    inset('parks',150,-1650,1300,1500,2)
    inset('osney',-1300,-300,1100,1200,3)
    inset('ferry',1050,-1600,1500,1750,2)
    inset('clements',1450,50,650,550,3)
    # Keep the overlapping floodplain sheets in one WebGL sampler.
    valley=Image.new('RGB',(4080,3825),'white')
    valley.paste(Image.open(cache/'ferry.webp').resize((2550,2975)),(1530,85))
    valley.paste(Image.open(cache/'parks.webp').resize((2210,2550)),(0,0))
    valley.paste(Image.open(cache/'clements.webp').resize((1105,935)),(2210,2890))
    valley.save(MAPS/'cherwell.webp',quality=94)
    north=Image.new('RGB',(4096,2048))
    for i,key in enumerate(('victoria','marston')):
        north.paste(Image.open(cache/(key+'.webp')).resize((2048,2048)),(2048*i,0))
    north.save(MAPS/'marston.webp',quality=96)
