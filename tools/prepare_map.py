"""Project the NLS 25-inch survey onto the British National Grid."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import subprocess
import sys
from urllib.request import urlretrieve
from PIL import Image

from paths import MAPS
cache = Path(sys.argv[1])
cache.mkdir(parents=True, exist_ok=True)

def pixel(a,b):
    xy = f'{451000+a} {206500-b}\n'
    e,n,_ = map(float,subprocess.check_output(['cs2cs','EPSG:27700','EPSG:3857'],input=xy.encode()).split())
    return ((.5+e/40075016.69)*67108864-130148*256,(.5-n/40075016.69)*67108864-86880*256)

def sheet(im,top,bottom):
    a,b=pixel(-425,top)
    c,d=pixel(750,top)
    e,f=pixel(-425,bottom)
    h=(bottom-top)*3
    return im.transform((3525,h),Image.Transform.AFFINE,
        ((c-a)/3525,(e-a)/h,a,(d-b)/3525,(f-b)/h,b+2048),Image.Resampling.BICUBIC)

def tile(pair):
    x,y=pair
    p=cache/f'city-{x}-{y}.png'
    if not p.exists():
        urlretrieve(f'https://mapseries-tilesets.s3.amazonaws.com/25_inch/25_inch_holes_england/18/{130148+x}/{86880+y}.png',p)
    return Image.open(p).convert('RGBA'),(x*256,y*256)

if __name__=='__main__':
    im=Image.new('RGB',(3328,3328),'white')
    with ThreadPoolExecutor(5) as pool:
        for img,where in pool.map(tile,[(x,y) for x in range(13) for y in range(-8,5)]):
            im.paste(img,(where[0],where[1]+2048),img)
    sheet(im,-640,75).save(MAPS/'north.webp',quality=95)
    sheet(im,75,495).save(MAPS/'city.webp',quality=95)

    # Jericho and the railway, with overlap at the city sheet boundary.
    im=Image.new('RGB',(2304,4096),'white')
    with ThreadPoolExecutor(5) as pool:
        for img,where in pool.map(tile,[(x,y) for x in range(-4,5) for y in range(-12,4)]):
            im.paste(img,(where[0]+1024,where[1]+3072),img)
    a,b=pixel(-800,-950)
    c,d=pixel(0,-950)
    e,f=pixel(-800,350)
    im.transform((2400,3900),Image.Transform.AFFINE,
        ((c-a)/2400,(e-a)/3900,a+1024,(d-b)/2400,(f-b)/3900,b+3072),Image.Resampling.BICUBIC).save(MAPS/'jericho.webp',quality=95)
