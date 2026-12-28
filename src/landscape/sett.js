import * as T from 'three'

const n=512,mask=n-1,area=n*n
function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function repeat(texture){
  texture.colorSpace=T.SRGBColorSpace
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.anisotropy=4
  texture.generateMipmaps=true
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.magFilter=T.LinearFilter
  texture.needsUpdate=true
  return texture
}

// Four metres of hand-dressed granite. Courses vary in depth, stones
// taper, and the high points of the crown polish down in traffic.
function granite(data){
  const rand=random(1898)
  let top=0
  for(let row=0;row<31;row++){
    const bottom=Math.round((row+1)*n/31+(row===30?0:rand()*5-2.5))
    const h=bottom-top,count=22+Math.floor(rand()*6),pitch=n/count
    const start=Math.floor(pitch*rand())
    let left=start,slant=(rand()-.5)*3
    const first=slant
    for(let i=1;i<=count;i++){
      const right=start+Math.round(pitch*i+(i===count?0:rand()*8-4))
      const end=i===count?first:(rand()-.5)*3
      const base=126+rand()*40,warm=(rand()-.46)*21
      const wear=2+rand()*2.4,crown=rand()*29
      const bevel=rand()*1.9,tilt=rand()-.5,vein=rand()*(right-left),chip=rand()**3*2.7
      for(let y=0;y<h;y++)for(let x=left-2;x<right+2;x++){
        const v=(y+.5)/h-.5
        const dx=x+.5-left-v*slant,rx=right+v*end-x-.5
        if(dx<0||rx<=0)continue
        const k=4*((top+y)*n+(x&mask))
        const l=Math.min(dx,rx),a=Math.min(y+.5,h-y-.5)
        const corner=.69*(l+a)-wear*.44-(dx<rx?bevel:.43*bevel)
        const bruise=Math.max(0,chip-.74*Math.abs(dx-vein)-.51*y)
        const d=Math.min(l,a,corner)+rand()*1.4-.7-bruise
        const lip=Math.min(1,Math.max(0,(d-.35)/wear))
        const rise=lip*(2-lip)
        const fleck=rand()-.5
        const seam=Math.max(0,1-Math.abs(dx-vein+tilt*y))
        const polish=11*tilt*v+13*seam
        const tone=83+(base-83+polish)*rise+fleck*36+(rand()-.5)*22+
          (y<h*.5?12:-12)*rise*(1-lip)+(fleck<-.38?-21:0)
        data[k]=tone+warm+4+8*(1-rise)
        data[k+1]=tone
        data[k+2]=tone-warm-3-9*(1-rise)
        data[k+3]=39+rise*(125+crown+polish)+fleck*19
      }
      left=right
      slant=end
    }
    top=bottom
  }
}

// Round river stones pitched in hoggin. Grow unequal, tilted ellipses
// into the remaining space, keeping the two closest surfaces at each
// texel. A rounded shoulder leaves earth in the wider interstices.
function river(data){
  const rand=random(1903),first=new Float32Array(area).fill(9)
  const second=first.slice(),owner=new Uint16Array(area)
  const count=30,tones=[],colours=[]
  for(let j=0;j<count;j++)for(let i=0;i<count;i++){
    const id=j*count+i
    const x=(i+.78*rand()+.5*(j%2))*n/count,y=(j+.74*rand())*n/count
    const angle=rand()*Math.PI,c=Math.cos(angle),s=Math.sin(angle)
    const a=1/(9+rand()*5.6),b=1/(6.6+rand()*3.4)
    const warm=rand()
    tones.push(106+rand()*53)
    colours.push(warm<.23?-4+warm*23:4+warm*10)
    for(let v=Math.floor(y)-18;v<=y+18;v++)for(let u=Math.floor(x)-18;u<=x+18;u++){
      const dx=u-x,dy=v-y
      const l=(c*dx+s*dy)*a,r=(c*dy-s*dx)*b,d=l*l+r*r
      const p=(v&mask)*n+(u&mask)
      if(d<first[p]){
        second[p]=first[p]
        first[p]=d
        owner[p]=id
      }else if(d<second[p])second[p]=d
    }
  }
  for(let i=0;i<area;i++){
    const k=i*4,id=owner[i],d=first[i]
    const edge=Math.min(1.22-d,(second[i]-d)*.83)+(rand()-.5)*.12
    const face=Math.min(1,Math.max(0,edge*3.3))
    const dome=face*(1.-.52*d)
    const grain=rand()-.5
    const value=89+(tones[id]-89)*face+39*(dome-.71*face)+grain*(52-16*face)
    const warm=9+(colours[id]-9)*face
    data[k]=value+warm
    data[k+1]=value
    data[k+2]=value-warm-6
    data[k+3]=26+187*dome+grain*13
  }
}

// Broken road metal. A warm binder shows around the larger pale flints.
// Keep the fine aggregate in alpha for paths, yards and the turf pass.
function aggregate(data){
  const rand=random(1908)
  for(let i=0;i<data.length;i+=4){
    const g=rand()-.5,v=139+g*45
    data[i]=v+12
    data[i+1]=v
    data[i+2]=v-16
    data[i+3]=128+g*82
  }
  for(let i=0;i<35400;i++){
    const x=Math.floor(rand()*n),y=Math.floor(rand()*n)
    const r=.7+rand()**3*2.7,h=r*(.52+rand()*.52)
    const tilt=rand()-.5,tone=89+rand()*103
    const warm=rand()*13-3,facet=rand()-.5
    for(let j=-3;j<=3;j++)for(let u=-4;u<=4;u++){
      const side=(u+j*tilt)/r,end=j/h
      const edge=.59*Math.hypot(side,end)+.41*(Math.abs(side)+Math.abs(end))
      if(edge>1.19)continue
      const k=4*(((y+j)&mask)*n+((x+u)&mask))
      const v=tone-8*end+facet*(side>.03?23:-17)-13*edge+13*(rand()-.5)
      data[k]=v+4+warm
      data[k+1]=v
      data[k+2]=v-5-warm
      data[k+3]=134+1.04*(v-141)+28*(1-edge)
    }
  }
}

let stone,roads,deck
// A bridge sits independently of terrain. Its ordinary colour map
// shares the adjoining road metal but has no relief in the alpha channel.
export function deckMetal(){
  if(!deck){
    const data=new Uint8ClampedArray(area*4)
    aggregate(data)
    for(let i=3;i<data.length;i+=4)data[i]=255
    deck=repeat(new T.DataTexture(new Uint8Array(data.buffer),n,n))
  }
  return deck
}
export function setts(){
  if(!stone){
    const data=new Uint8ClampedArray(area*4)
    granite(data)
    stone=repeat(new T.DataTexture(new Uint8Array(data.buffer),n,n))
  }
  return stone
}

// One sampler, including on devices with all sixteen units occupied by
// the maps and lighting. Bridges and covered market floors use layer 1
// directly as an ordinary two-dimensional material.
export function roadMaterials(){
  if(!roads){
    const layer=area*4,data=new Uint8ClampedArray(3*layer)
    aggregate(data.subarray(0,layer))
    data.set(setts().image.data,layer)
    river(data.subarray(2*layer))
    roads=repeat(new T.DataArrayTexture(new Uint8Array(data.buffer),n,n,3))
  }
  return roads
}
