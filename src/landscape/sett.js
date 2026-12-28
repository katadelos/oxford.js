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

// Share the course book between the distant texture and the actual setts
// underfoot. Positions are metres in the surveyed street's mitre chart.
const book=[]
export function graniteCourses(){
  setts()
  return book
}

// Four metres of hand-dressed granite. Courses vary in depth, stones
// taper, and the high points of the crown polish down in traffic.
function granite(data){
  const rand=random(1898)
  let top=0
  // POX0098004. About six or seven faces between the two rails, with
  // noticeably more length across the road than depth along it.
  for(let row=0;row<36;row++){
    const bottom=Math.round((row+1)*n/36+(row===35?0:rand()*4-2))
    const h=bottom-top,count=19+Math.floor(rand()*5),pitch=n/count
    const stones=[],metres=4/n
    book.push({start:top*metres,end:bottom*metres,stones})
    const start=Math.floor(pitch*rand())
    let left=start,slant=(rand()-.5)*3
    const first=slant
    for(let i=1;i<=count;i++){
      const right=start+Math.round(pitch*i+(i===count?0:rand()*8-4))
      const end=i===count?first:(rand()-.5)*3
      const base=126+rand()*36,warm=(rand()-.46)*14
      const wear=1.65+rand()*2,crown=rand()*31
      const bevel=rand()*1.9,tilt=rand()-.5,vein=rand()*(right-left),chip=rand()**3*3.7
      const quartz=rand()**4*27,press=rand()-.5
      const tint=new T.Color().setRGB((base+4+warm)/255,base/255,(base-3-warm)/255,T.SRGBColorSpace)
      // Centre the repeating four-metre chart at the track axis.
      const tram=tint.clone().multiplyScalar(.73)
      // The exposed head follows the mean of its two tapering sides.
      const shear=(slant+end)*.5*metres
      for(const shift of [-4,0]){
        const l=left*metres+shift,r=right*metres+shift
        if(l<2&&r> -2)stones.push({l,r,tint,tram,lift:.0041+.000088*crown,chip,shear,tilt,press})
      }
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
        const dome=1-4*v*v-((dx-rx)/(dx+rx))**2
        const polish=17*tilt*v+quartz*seam+press*(dx-rx)+dome*8
        const tone=82+(base-82+polish)*rise+fleck*26+(rand()-.5)*14+
          (fleck<-.41?-23:fleck>.39?12:0)
        data[k]=tone+warm+4+8*(1-rise)
        data[k+1]=tone
        data[k+2]=tone-warm-3-9*(1-rise)
        data[k+3]=42+rise*(117+crown+polish*.55+dome*21)+fleck*13
      }
      left=right
      slant=end
    }
    top=bottom
  }
}

// A square repeat in the road shader contains six by six groups of
// five courses. Keep the dimensions and bearing of each dressed head.
const groups=Array.from({length:36},()=>[])
export const groupPitch=1/(.311*6)
export function pebbleGroups(){
  roadMaterials()
  return groups
}

// Round river stones pitched in hoggin. Grow unequal, tilted ellipses
// into the remaining space, keeping the two closest surfaces at each
// texel. A rounded shoulder leaves earth in the wider interstices.
function river(data){
  const rand=random(1903),first=new Float32Array(area).fill(9)
  const second=first.slice(),owner=new Uint16Array(area)
  const count=30,tones=[],colours=[],pieces=[]
  for(let j=0;j<count;j++)for(let i=0;i<count;i++){
    const id=j*count+i
    const x=(i+.78*rand()+.5*(j%2))*n/count,y=(j+.74*rand())*n/count
    const angle=rand()*Math.PI,c=Math.cos(angle),s=Math.sin(angle)
    const a=1/(9+rand()*5.6),b=1/(6.6+rand()*3.4)
    const warm=rand()
    tones.push(106+rand()*53)
    colours.push(warm<.23?-4+warm*23:4+warm*10)
    const face=tones[id]+5,cast=colours[id],scale=groupPitch*6/n
    const tint=new T.Color().setRGB((face+cast)/255,face/255,(face-cast-6)/255,T.SRGBColorSpace)
    const piece={x:x*scale,z:y*scale,c,s,aspect:Math.sqrt(b/a),area:0,tint}
    pieces.push(piece)
    groups[Math.floor(j/5)*6+Math.floor(i/5)].push(piece)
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
    pieces[id].area+=face
    const dome=face*(1.-.52*d)
    const grain=rand()-.5
    const value=89+(tones[id]-89)*face+39*(dome-.71*face)+grain*(52-16*face)
    const warm=9+(colours[id]-9)*face
    data[k]=value+warm
    data[k+1]=value
    data[k+2]=value-warm-6
    data[k+3]=26+187*dome+grain*13
  }
  // Use the exposed area after the neighbours have crowded in. Some
  // of the long pebbles lose most of a shoulder to the next course.
  for(const p of pieces){
    const across=2*Math.sqrt(p.area/Math.PI)*groupPitch*6/n
    p.width=across*p.aspect
    p.depth=across/p.aspect
  }
}

// In a four metre bed, 1 pixel is just under 8 mm. Roll a blend of
// angular spalls and screenings into packed fines. Project the facet,
// rather than the mineral's colour, into the height channel; a dark
// flint can stand as proud of the binder as a light limestone chip.
function aggregate(data){
  const rand=random(1908)
  for(let i=0;i<data.length;i+=4){
    const g=rand()-.5,v=140+g*28
    data[i]=v+12
    data[i+1]=v
    data[i+2]=v-16
    data[i+3]=113+g*41
  }
  for(let i=0;i<32400;i++){
    const x=Math.floor(rand()*n),y=Math.floor(rand()*n)
    const r=.66+rand()**3*2.95,h=r*(.48+rand()*.52)
    const angle=rand()*Math.PI,s=Math.sin(angle),c=Math.cos(angle)
    const shape=rand()*.45,tilt=rand()-.5,proud=34+rand()*52
    const flint=rand()<.22,tone=flint?76+rand()*48:130+rand()*59
    const warm=flint?rand()*9-4:rand()*14+1
    const span=Math.ceil(r+.5)
    for(let j=-span;j<=span;j++)for(let u=-span;u<=span;u++){
      const side=(u*c+j*s)/r,end=(j*c-u*s)/h
      const edge=Math.max(Math.abs(side+.17*end),Math.abs(end),
        .68*(side+end)+shape,.71*(side-end)-shape*.3,-.84*side+.39*end)
      if(edge>1.16)continue
      const k=4*(((y+j)&mask)*n+((x+u)&mask))
      const lip=Math.min(1,(1.16-edge)*2.75)
      const cleft=Math.abs(side+tilt*end-.18)
      const v=tone+12*(rand()-.5)-11*cleft
      const height=112+proud*lip*(1-.3*cleft+.32*end*tilt)
      if(height<data[k+3])continue
      data[k]=data[k]*(1-lip)+(v+warm)*lip
      data[k+1]=data[k+1]*(1-lip)+v*lip
      data[k+2]=data[k+2]*(1-lip)+(v-3-warm)*lip
      data[k+3]=height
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
