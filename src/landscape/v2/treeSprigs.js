import * as T from 'three'
import {twigs} from '../../data/treeSprigs.js'
import {random} from './random.js'
import {isConifer} from './season.js'

// Four unequal forks, in a 128 square. First and last are extending
// shoots. The middle two close a mass of foliage behind them. The base
// of every spray stays on the moving branch, even viewed from below.
const forks=[
  [[65,124],[57,88],[63,55],[49,22]],
  [[65,124],[53,92],[58,61],[75,29]],
  [[63,124],[71,90],[91,69],[104,40]],
  [[63,124],[49,84],[53,55],[74,19]]
]
const limbs=[
  [[1,28,83],[1,95,72],[2,26,40],[2,80,31]],
  [[1,26,92],[1,100,89],[2,26,51],[2,97,58],[3,40,22]],
  [[1,34,82],[1,102,100],[2,43,39],[2,72,20]],
  [[1,23,70],[1,90,84],[2,28,34],[2,99,40]]
]

// The branch textures are from the CC0 glTF models credited under
// assets/plants. Compress to relative brightness to keep the tree's
// own seasonal colour, competition shading and sky response.
function plate(source){
  const sheet=new OffscreenCanvas(256,256),g=sheet.getContext('2d')
  const image=g.createImageData(256,256),raw=atob(source)
  for(let k=0;k<raw.length;k++){
    const byte=raw.charCodeAt(k)
    const tone=100+11*(byte&15)
    image.data.set([tone,tone,tone,17*(byte>>4)],4*k)
  }
  g.putImageData(image,0,0)
  return sheet
}

function carrySprays(g,source,species,i){
  const apple=species==='orchard',fine=species==='birch'||species==='beech'||species==='hazel'
  function place(tile,x,y,w,h,angle){
    g.save()
    g.translate(x,y)
    g.rotate(angle)
    g.drawImage(source,(tile%2)*128+1,(tile>>1)*128+1,126,126,-w/2,-h,w,h)
    g.restore()
  }
  const sign=i%2?1:-1
  if(species==='pine'){
    // A pine terminal bears a fan of candles. The basal wood of each
    // feather is visible through the one in front.
    for(const [j,[,u,v]] of limbs[i].entries()){
      const a=.009*(u-64),x=64+.48*(u-64),y=67+.51*v
      line(g,[64,124],[x,y-14])
      place(2,x,y,93,90,a)
      place(0,x,y+3,89,84,a*.61)
      if(j%2===0)place(1,x,y,84,76,a+.17)
    }
    place(3,64,123,113,112,.09*sign)
    place(1,64,124,114,128,(i-1.5)*.19)
    return
  }
  // Keep the opposing sprays staggered on the leading branch. The
  // narrow tips project clear of the broader shoulder.
  if(fine||!apple&&i===2){
    place(1,64,122,117,85,.06*sign)
    place(2,64,105,99,103,-.38*sign)
    place(3,64,95,82,97,.43*sign)
  }else{
    place(2,64,119,101,98,-.39*sign)
    place(3,64,104,96,98,.4*sign)
  }
  if(i===0||i===2)place(0,64,121,113,97,.23*sign)
  else place(i===1?1:3,64,124,116,116,.08*sign)
}

function line(g,[x,y],[u,v]){
  g.beginPath()
  g.moveTo(x,y)
  g.lineTo(u,v)
  g.stroke()
}

// Place individual blades on the wood between joints. Willow bears
// close alternating leaves along rods. Ash leaves have opposite pairs
// of leaflets along a single stalk and one terminal leaflet.
function drawFork(g,blade,species,i,rand){
  const narrow=species==='willow'||species==='pollard',ash=species==='ash'
  const needles=isConifer(species),maple=species==='maple'
  const spine=forks[i]
  function bladeAt(x,y,a,size,width){
    const tile=Math.floor(rand()*4)
    g.save()
    g.translate(x,y)
    g.rotate(a)
    g.drawImage(blade.image,tile%2*512,(tile>>1)*512,512,512,-width*.5,-size,width,size)
    g.restore()
  }
  function stem(base,end,terminal){
    const dx=end[0]-base[0],dy=end[1]-base[1]
    const count=ash?5:narrow?14:needles?8:maple?6:9
    const turn=Math.atan2(dx,-dy)
    line(g,base,end)
    for(let j=0;j<count;j++){
      const t=.1+.85*j/count
      const side=j%2?1:-1
      const x=base[0]+dx*t,y=base[1]+dy*t
      const length=(ash?16:narrow?21:needles?24:maple?21:17)*(.79+.39*rand())
      const w=length*(ash?.54:narrow?.27:needles?.89:maple?.95:.73)
      const a=(ash?1.08:.66+.69*rand())*(1.05-.34*t)
      bladeAt(x,y,turn+a*side,length,w)
      if(ash)bladeAt(x,y,turn-a*side,length,w)
    }
    if(terminal)bladeAt(...end,turn,16,ash?7:narrow?5:12)
  }
  for(let j=1;j<spine.length;j++)stem(spine[j-1],spine[j],j===3)
  if(ash){
    stem(spine[1],[22,62],true)
    stem(spine[1],[104,54],true)
  }
  for(const [j,x,y] of limbs[i]){
    const p=spine[j]
    stem(p,[x,y],true)
    if(ash||narrow||species==='oak'||needles){
      const offset=x>64?-1:1
      const foot=[.47*p[0]+.53*x,.47*p[1]+.53*y]
      stem(foot,[x+offset*(16+10*rand()),y+(j===1?-29:16)],true)
    }
  }
}

const sprays=new Map()
export function sprigAtlas(blade,species){
  if(sprays.has(species))return sprays.get(species)
  const source=twigs[species]&&plate(twigs[species])
  const rand=random(1904+species.length),canvas=new OffscreenCanvas(512,512)
  const g=canvas.getContext('2d')
  for(let i=0;i<4;i++){
    g.save()
    g.scale(2,2)
    g.translate(i%2*128,(i>>1)*128)
    g.beginPath()
    g.rect(2,2,124,124)
    g.clip()
    g.strokeStyle='#8b7a68'
    g.lineWidth=1.5
    if(source)carrySprays(g,source,species,i)
    else drawFork(g,blade,species,i,rand)
    g.restore()
  }
  const small=new OffscreenCanvas(256,256).getContext('2d')
  small.drawImage(canvas,0,0,256,256)
  const {data}=small.getImageData(0,0,256,256)
  // Transparent samples also carry a green tone to avoid dark fringes
  // on reduced branches. The red channel holds each blade's reflectance.
  for(let i=0;i<data.length;i+=4){
    const tone=data[i+3]?Math.max(94,192+(data[i]-191)*1.47):194
    const warmth=(tone-194)*.26
    data[i]=tone+warmth
    data[i+1]=tone
    data[i+2]=tone-warmth*1.72
  }
  const map=new T.DataTexture(new Uint8Array(data.buffer),256,256)
  map.flipY=true
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.needsUpdate=true
  sprays.set(species,map)
  return map
}
