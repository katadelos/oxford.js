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
    if x < -18: layers.insert(0,'berkshire')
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
    target=MAPS if name in ('osney','southhinksey','grandpont','headington','botley','northward') else cache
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
    inset('botley',-3250,-200,2000,1200,2)
    inset('headington',1200,-600,1800,2000,2)
    inset('southhinksey',-1700,1500,2000,1800,2)
    inset('grandpont',-600,800,2000,1400,2)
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
