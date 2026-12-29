import * as T from 'three'
import {west,north,pitch,block,across,down,townSide,townBase,palette,base,width,laneBase,words} from './fieldSurface.js'
import {drawLanes} from './lanes.js'
export {fieldShader} from './fieldSurface.js'
import {profile,rasterPath} from '../../engine/profile.js'
import {raster} from '../../core/raster.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../terrain.js'
import {siteSoil} from './groundRegion.js'
import {current} from './season.js'
import {fieldAngle,grainCycle,hayCycle,workedParcels} from './husbandry.js'

// The NLS 25-inch traces outside the two colour sheets include detached
// sides and open runs. Only a closed agricultural plot can supply a fill.
// Store transverse bearings, matching prepare_fields.py and the drill.
let outer=[]
export function enclosures(sheet){
  for(const line of sheet){
    if(line.length<8||line[0]!==line.at(-2)||line[1]!==line.at(-1))continue
    let area=0,a=0,b=0
    const points=[]
    for(let i=2;i<line.length;i+=2){
      const x=line[i],z=line[i+1]
      area+=x*line[i-1]-z*line[i-2]
      a+=x;b+=z
      points.push([x,z])
    }
    if(Math.abs(area)<7200||Math.abs(area)>1300000)continue
    a/=points.length;b/=points.length
    if(a>=-7750&&a<8250&&b>=-7500&&b<8500||a>=-14500&&a< -7750&&b>=-5000&&b<0)continue
    // Hay and grazing in the low Vale, more corn on free-draining
    // shoulders. These are illustrative rotations, not OS crop records.
    const {drainage}=siteSoil(a,b,heightAt(...world(a,b)))
    const seed=(Math.imul(Math.round(a),73856093)^Math.imul(Math.round(b),19349663))>>>0
    const corn=seed%1000<Math.max(0,Math.min(650,1900*(drainage-.39)))
    const tone=(corn?130:12)+(seed>>>10)%(corn?126:96)
    outer.push({points,tone,bearing:fieldAngle(points)-Math.PI/2})
  }
}

export function captureEnclosures(store){
  const lines=[]
  for(const {points,tone,bearing} of outer){
    lines.push(points.length,tone,bearing)
    for(const [a,b] of points)lines.push(a,b)
  }
  return store(new Float32Array(lines))
}

export function restoreEnclosures(values){
  outer=[]
  for(let i=0;i<values.length;){
    const count=values[i++],tone=values[i++],bearing=values[i++],points=[]
    for(let j=0;j<count;j++)points.push([values[i++],values[i++]])
    outer.push({points,tone,bearing})
  }
}

const cols=across*block,rows=down*block
let field,version=0
let atlas,lanes,uploadedAtlas,laneRevision=0

export function laneWindow(eye){
  if(!lanes||!drawLanes(lanes,eye.x,eye.z,eye.y-heightAt(eye.x,eye.z)))return
  laneRevision++
  // DataTexture ranges are single rows in components. Leave a pending
  // full upload alone on the first frame or after a regional load.
  if(uploadedAtlas!==atlas)return
  atlas.clearUpdateRanges()
  for(let i=laneBase;i<words;i+=width)atlas.addUpdateRange(i*4,width*4)
  atlas.needsUpdate=true
}

function grid(){
  const map=new Uint32Array(words)
  const directory=new Uint16Array(map.buffer,0,across*down)
  const cells=new Uint16Array(map.buffer,base*4,(laneBase-base)*2)
  return {map,directory,cells,count:1}
}

// Tile zero is unworked land, including the open space between sheets.
function offset(sheet,x,z,write){
  const k=(z>>5)*across+(x>>5)
  let id=sheet.directory[k]
  if(!id&&write){
    if((sheet.count+1)*block*block>sheet.cells.length)throw Error('Field survey exceeds atlas')
    sheet.directory[k]=id=sheet.count++
  }
  return id*block*block+(z&31)*block+(x&31)
}

export function cropAt(a,b){
  if(!field)return 0
  const x=Math.floor((a-west)/pitch),z=Math.floor((b-north)/pitch)
  return x<0||x>=cols||z<0||z>=rows?0:field.cells[offset(field,x,z,false)]
}
export function builtUp(a,b){
  if(!field||Math.abs(a-300)>=2450||Math.abs(b-400)>=2450)return false
  const u=Math.floor((a+7750)*townSide/16000),v=Math.floor((b+7500)*townSide/16000)
  return (field.map[townBase+u+v*townSide]&255)>112
}

function fill({points,tone,bearing}){
  const code=tone|(Math.round((bearing/Math.PI%1+1)%1*255)<<8)
  let lo=Infinity,hi=-Infinity
  for(const [,z] of points){lo=Math.min(lo,z);hi=Math.max(hi,z)}
  const cuts=[]
  for(let j=Math.max(0,Math.ceil((lo-north)/pitch-.5));j<rows&&j<(hi-north)/pitch-.5;j++){
    const b=north+(j+.5)*pitch
    cuts.length=0
    let [x,z]=points.at(-1)
    for(const [u,v] of points){
      if((z>b)!==(v>b))cuts.push(Math.ceil((x+(u-x)*(b-z)/(v-z)-west)/pitch-.5))
      x=u;z=v
    }
    cuts.sort((a,b)=>a-b)
    for(let n=1;n<cuts.length;n+=2){
      const start=Math.max(0,cuts[n-1]),end=Math.min(cols,cuts[n])
      for(let i=start;i<end;){
        const at=offset(field,i,j,true),length=Math.min(end-i,block-i%block)
        field.cells.fill(code,at,at+length)
        i+=length
      }
    }
  }
}

export function fieldOverlay(texture){
  if(!field)return
  for(const parcel of outer)fill(parcel)
  for(const parcel of workedParcels.slice().sort((a,b)=>a.priority-b.priority))fill(parcel)
  if(texture){
    uploadedAtlas=null
    texture.clearUpdateRanges()
    texture.needsUpdate=true
  }
  version++
}

// The lower square holds Oxford, the upper strip the Windrush. Decode
// premultiplied tones once rather than interpolating the bearing through
// every angle between two adjacent fields. Never extend the last field
// beyond the edge of a sheet.
async function surveyFields(){
  const image=await raster(document.getElementById('blend').dataset.cover,profile.compact?2048:0,3,4)
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=16000/pitch
  const g=canvas.getContext('2d',{willReadFrequently:true})
  g.imageSmoothingEnabled=false
  const W=image.width,H=image.height/4
  const sheet=grid(),{map,cells}=sheet
  function area(x,y,w,h,a,b,width,depth){
    const left=Math.round((a-west)/pitch),top=Math.round((b-north)/pitch)
    const nx=Math.round(width/pitch),nz=Math.round(depth/pitch)
    g.drawImage(image,x,y,w,h,0,0,nx,nz)
    const p=g.getImageData(0,0,nx,nz).data
    for(let j=0,k=0;j<nz;j++)for(let i=0;i<nx;i++,k+=4){
      const mask=p[k+2]
      if(mask<126)continue
      const tone=Math.round(255*p[k]/mask),axis=Math.round(255*p[k+1]/mask)
      cells[offset(sheet,left+i,top+j,true)]=(tone<119?Math.max(12,Math.min(107,tone)):Math.max(130,Math.min(255,tone)))|
        Math.min(255,axis)<<8
    }
  }
  area(0,H,W,3*H,-7750,-7500,16000,16000)
  area(W/3,0,W*2/3,H,-14500,-5000,6750,5000)
  g.imageSmoothingEnabled=true
  g.drawImage(image,0,0,W/3,H,0,0,townSide,townSide)
  map.set(new Uint32Array(g.getImageData(0,0,townSide,townSide).data.buffer),townBase)
  canvas.width=0
  image.close()
  return sheet
}

// Transfer the directory and town mask exactly as sampled, followed by
// runs of equal tone and bearing in tile order. The mask preserves alpha.
// The seasonal palette, lanes and local overlays are applied at runtime.
export async function compileFieldMap(){
  const {map,cells,count}=await surveyFields()
  const end=count*block*block
  function scan(visit){
    for(let i=0;i<end;){
      const start=i,value=cells[i++],stop=Math.min(start+255,end)
      while(i<stop&&cells[i]===value)i++
      visit(value,i-start)
    }
  }
  let n=0
  scan(()=>n++)
  const bytes=new Uint8Array(palette*4+3*n)
  bytes.set(new Uint8Array(map.buffer,0,palette*4))
  const values=new Uint16Array(bytes.buffer,palette*4,n)
  const lengths=bytes.subarray(palette*4+2*n)
  let i=0
  scan((value,length)=>{
    values[i]=value
    lengths[i++]=length
  })
  return bytes
}

async function loadFields(){
  const bytes=await document.getElementById('terrain').payload(rasterPath('fields.bin'))
  const sheet=grid(),{map,cells}=sheet
  const n=(bytes.length-palette*4)/3
  if(!Number.isInteger(n)||n<=0)throw Error('Invalid field survey')
  new Uint8Array(map.buffer,0,palette*4).set(bytes.subarray(0,palette*4))
  const values=new Uint16Array(bytes.buffer,bytes.byteOffset+palette*4,n)
  const lengths=bytes.subarray(palette*4+2*n)
  let at=0
  for(let i=0;i<n;i++){
    const stop=at+lengths[i],value=values[i]
    if(value){
      if(stop-at<=8)while(at<stop)cells[at++]=value
      else cells.fill(value,at,stop)
    }
    at=stop
  }
  sheet.count=at/(block*block)
  if(!Number.isInteger(sheet.count)||at>cells.length)throw Error('Invalid field tile count')
  return sheet
}

export function landCover(ready){
  const texture=new T.DataTexture()
  texture.magFilter=texture.minFilter=T.NearestFilter
  texture.ready=(import.meta.prebuilt?loadFields():surveyFields()).then(sheet=>{
    field=sheet
    const {map}=field
    lanes=new Uint8Array(map.buffer,laneBase*4)
    atlas=texture
    atlas.onUpdate=t=>{uploadedAtlas=t}
    // Store the colour in sRGB and the strength of the working marks
    // separately. Reaping and ploughing change both on the same day.
    const strength={pasture:0,hay:22,cut:150,grain:108,stubble:178,plough:255}
    for(let i=0;i<256;i++){
      const crop=i<130?hayCycle(Math.max(12,i),current.day):grainCycle(i,current.day)
      const rgb=parseInt(crop.colour.slice(1),16)
      map[palette+i]=(rgb>>>16)|(rgb&0xff00)|(rgb&255)<<16|strength[crop.stage]<<24
    }
    texture.image={data:new Uint8Array(map.buffer),width,height:words/width}
    fieldOverlay(texture)
    ready()
  }).catch(error=>console.warn('Ground cover unavailable',error))
  return texture
}

export function fieldBuffer(device){
  const buffer=device.createBuffer({label:'Surveyed fields',size:words*4,
    usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST})
  let uploaded=0,roads=0
  return {buffer,update(eye){
    if(eye)laneWindow(eye)
    if(uploaded!==version)device.queue.writeBuffer(buffer,0,field.map)
    else if(roads!==laneRevision)device.queue.writeBuffer(buffer,laneBase*4,lanes)
    uploaded=version
    roads=laneRevision
  }}
}
