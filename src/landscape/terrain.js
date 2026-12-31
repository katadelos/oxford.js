import {roadBed} from './carriageway.js'
import {roadMesh,roadGeometry} from './roadMesh.js'
import {pageQueue} from './pageReader.js'
import {uploadVolume} from '../core/volume.js'
import {bounds,samples as townSamples} from '../data/wallingfordTerrain.js'
import {valleyBed} from '../water/valley.js'
import {terrainTiles,tileSize,tiledSamples} from './terrainTiles.js'
import {gridHeight,rangeCells} from './heightGrid.js'
import {gradeRow,reliefHeight} from './grade.js'
import {grid,world} from '../survey/southRoads.js'
import {stream} from '../core/stream.js'
import {profile} from '../engine/profile.js'
import * as T from 'three'
import {extent,horizon} from '../data/heights.js'

// One extent for the land mesh, street surfaces, plot outlines and walking.
const source=document.getElementById('terrain')
const [west,north,step,n,rows]=extent
const width=(n-1)*step,depth=(rows-1)*step,east=west+width,south=north+depth
const [minX,minZ,interval,across,down]=horizon
const maxX=minX+interval*(across-1),maxZ=minZ+interval*(down-1)
// Both orbit targets and aircraft need a margin inside the last mesh row.
const [townX,townZ,spacing,size]=bounds
const span=(size-1)*spacing
export const inTown=z=>z>(maxZ+townZ)/2
export const viewX=(x,z)=>inTown(z)?T.MathUtils.clamp(x,townX+100,townX+span-100):T.MathUtils.clamp(x,minX+100,maxX-100)
export const viewZ=z=>inTown(z)?T.MathUtils.clamp(z,townZ+100,townZ+span-100):T.MathUtils.clamp(z,minZ+100,maxZ-100)

// Source runs grade the raw survey. The compiler reads the graded grid
// and the published viewer starts with just the horizon.
const encode=h=>Math.round((h+32)*256)
const smooth=T.MathUtils.smoothstep
export let terrainRevision=0,groundRevision=0
let field,valley,cache
if(import.meta.prebuilt){
  const coarse=new Uint16Array(await stream({op:'horizon',bytes:await source.horizon}))
  delete source.horizon
  if(coarse.length!==across*down)throw Error('Unexpected horizon dimensions')
  cache=terrainTiles(source.asset,coarse,()=>{terrainRevision++;carriagewayHeight.clear()})
  field=cache.field
  valley=cache.valley
}else{
  const graded=import.meta.worldCompiler
  const samples=new Uint16Array(await stream({op:graded?'relief':'terrain',url:source.href,grids:[n,n*rows,across]}))
  valley=samples.subarray(n*rows)
  if(valley.length!==across*down)throw Error('Unexpected survey dimensions')
  field=samples.subarray(0,n*rows)
  if(!graded)for(let j=0;j<rows;j++)gradeRow(field,j*n,samples,j*n,n,j,valley)
}

// Wallingford lies beyond the Oxford horizon. Keep its detached grid
// independent of the city page table and grade its river before upload.
const bytes=new Uint8Array(size*size*2)
const town=new Uint16Array(bytes.buffer)
const townHeight=(i,j)=>town[j*size+i]/256-32
if(!import.meta.prebuilt){
  const raw=atob(townSamples)
  for(let j=0;j<raw.length;j++)bytes[j]=raw.charCodeAt(j)
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const [a,b]=grid(townX+i*spacing,townZ+j*spacing)
    if(a>9810&&a<10320&&b>16450&&b<18050)town[j*size+i]=encode(valleyBed(a,b,townHeight(i,j)))
  }
}
export const townTerrain={value:new T.DataTexture(bytes,size,size,T.RGFormat)}
export let townReady=!import.meta.prebuilt
if(townReady)townTerrain.value.needsUpdate=true
let townRead,retryTown=0
function reserveTown(){
  if(townReady)return
  return townRead??=stream({op:'survey',url:source.asset('wallingford.bin').href}).then(buffer=>{
    if(buffer.byteLength!==bytes.length)throw Error('Unexpected Wallingford grid')
    bytes.set(new Uint8Array(buffer))
    townTerrain.value.needsUpdate=true
    townReady=true
    carriagewayHeight.clear()
    terrainRevision++
    groundRevision++
  }).catch(error=>{
    townRead=null
    retryTown=performance.now()+3000
    throw error
  })
}

// An aerial view can see across the gap between the two surveys. Keep
// the detached patches out of the draw list until their heights arrive.
function visibleTown(){
  if(!townReady&&!townRead&&performance.now()>=retryTown)
    reserveTown().catch(error=>console.warn('Detached terrain unavailable',error))
  return townReady
}

export function surveyGrid(){
  return {field,valley,town,columns:n,size:tileSize}
}
function valleyHeight(x,z){
  return reliefHeight(valley,x,z)
}
const at=k=>field[k]/256-32
function sampleHeight(i,j){
  const k=cache?cache.offset(i,j):j*n+i
  return k<0?valleyHeight(west+i*step,north+j*step):at(k)
}
export function reserveTerrain(x,z,all=false){
  if(inTown(z))return reserveTown()
  if(all&&!townReady)return Promise.all([reserveTown(),cache.reserve(x,z)])
  const ground=cache?.reserve(x,z),roads=cuts?.request(x,z,true)
  return ground&&roads?Promise.all([ground,roads]):ground??roads
}
export function streamTerrain(x,z,target){
  cache?.update(x,z,target)
  if(!target?.pending)cuts?.request(x,z,false)
}

// The source viewer uses the unpartitioned survey. Fold its rows
// across layers to fit devices with a maximum texture dimension of 4096.
const strips=Math.ceil(n/8192)
function groundTexture(){
  const data=new Uint8Array(field.buffer,field.byteOffset,field.byteLength)
  return new T.DataArrayTexture(data,n/(2*strips),rows/2,2*strips)
}
export const terrain={value:cache?.texture??groundTexture()}
let uploaded=false
const dirty=[]
if(!cache)terrain.value.onUpdate=()=>{uploaded=true;dirty.length=0}
terrain.value.needsUpdate=true

function uploadRows(renderer,start,end){
  const {data,width,height}=terrain.value.image
  while(start<end){
    const layer=Math.floor(start/height),stop=Math.min(end,(layer+1)*height)
    const pixels=data.subarray(start*width*4,stop*width*4)
    uploadVolume(renderer,terrain.value,pixels,0,start%height,layer,width,stop-start,1)
    start=stop
  }
}
export function uploadTerrain(renderer){
  if(cache)return cache.uploadReady(renderer)
  if(!dirty.length)return
  dirty.sort((a,b)=>a[0]-b[0])
  for(let i=0;i<dirty.length;i++){
    let [y,end]=dirty[i]
    while(i+1<dirty.length&&dirty[i+1][0]<=end)end=Math.max(end,dirty[++i][1])
    uploadRows(renderer,y,end)
  }
  dirty.length=0
  terrainRevision++
}

// Project the four survey corners before iterating the rotated height field.
export function gradeTerrain(...args){
  for(const _ of gradeTerrainSteps(...args)){}
}
export function* gradeTerrainSteps(a,b,A,B,adjust){
  if(cache)return // All foundation work is already included in the tile.
  const corners=[world(a,b),world(A,b),world(A,B),world(a,B)]
  const xs=corners.map(([x])=>(x-west)/step),zs=corners.map(([,z])=>(z-north)/step)
  const left=Math.max(0,Math.floor(Math.min(...xs))),right=Math.min(n-1,Math.ceil(Math.max(...xs)))
  const top=Math.max(0,Math.floor(Math.min(...zs))),bottom=Math.min(rows-1,Math.ceil(Math.max(...zs)))
  if(left>right||top>bottom)return
  for(let j=top;j<=bottom;j++){
    if((j-top)%8===7)yield
    for(let i=left;i<=right;i++){
      const k=j*n+i
      field[k]=encode(adjust(west+i*step,north+j*step,at(k)))
    }
  }
  carriagewayHeight.clear()
  if(uploaded)dirty.push([top*strips,(bottom+1)*strips])
}

// OS 25-inch north and Jericho sheets. Interpolate from the adjacent
// EA 1 m street levels across isolated below-grade returns in built plots.
// Only lift low samples, preserving the street gradient and higher ground.
export function gradeNorthPlots(){
  for(const [a,b,w,d,y] of [
    [214,-516,9,6,-.45], // Rear of the corner house on Keble Road
    [125,-650,9,11,-.55], // Banbury Road, west side
    [-91,-850,12,10,-.82] // Horse & Jockey and the yard behind
  ]){
    gradeTerrain(a-w-12,b-d-12,a+w+12,b+d+12,(x,z,h)=>{
      const [u,v]=grid(x,z)
      const edge=Math.max(Math.abs(u-a)-w,Math.abs(v-b)-d)
      return T.MathUtils.lerp(Math.max(h,y),h,smooth(edge,0,12))
    })
  }
}

// PlaneGeometry splits each cell along the NE–SW diagonal. Use those same
// two planes for the camera, sills, moving figures, paving and their shadows.
export function heightAt(x,z){
  if(z>=townZ&&z<=townZ+span&&x>=townX&&x<=townX+span){
    const a=(x-townX)/spacing,b=(z-townZ)/spacing
    const i=Math.min(size-2,Math.floor(a)),j=Math.min(size-2,Math.floor(b))
    const u=a-i,v=b-j
    if(u+v<=1)return (1-u-v)*townHeight(i,j)+u*townHeight(i+1,j)+v*townHeight(i,j+1)
    return (u+v-1)*townHeight(i+1,j+1)+(1-v)*townHeight(i+1,j)+(1-u)*townHeight(i,j+1)
  }
  if(x<west||x>east||z<north||z>south)return valleyHeight(x,z)
  return gridHeight(x,z,sampleHeight)
}
// The built survey and the contact resolver share this bed. A change
// to the ground below it invalidates all interpolated cross sections.
export const carriagewayHeight=roadBed(heightAt)

// Compare the encoded extrema across contiguous runs within each page.
// A district can be indexed before its terrain arrives. In that case
// never infer a solid occluder from approximate, distant relief.
export function groundRange({center,radius}){
  if(inTown(center.z))return [-32,224]
  const [start,end,top,bottom]=rangeCells(center,radius)
  let low=Infinity,high=-Infinity
  for(let j=top;j<=bottom;j++){
    for(let i=start;i<=end;){
      const first=cache?cache.offset(i,j):j*n+i
      if(first<0)return [-32,224]
      const last=cache?Math.min(end,i|255):end
      for(let k=first;k<=first+last-i;k++){
        const h=field[k]
        if(h<low)low=h
        if(h>high)high=h
      }
      i=last+1
    }
  }
  return [low/256-32,high/256-32]
}

const fullSamples=`
  int terrainSlot(ivec2 cell){return 0;}
  float sampleGround(ivec2 cell,int layer){
    ivec3 size=textureSize(terrain,0);
    int x=cell.x/2;
    int row=cell.y*${strips}+x/size.x;
    vec4 bytes=texelFetch(terrain,ivec3(x%size.x,row%size.y,row/size.y),0);
    vec2 pair=(cell.x%2==0)?bytes.rg:bytes.ba;
    return dot(round(pair*255.),vec2(1./256.,1.))-32.;
  }
`
export const terrainShader=`
  uniform highp sampler2DArray terrain;
  ${cache?tiledSamples:fullSamples}
  uniform highp sampler2D townTerrain;
  float townSample(ivec2 cell){
    return dot(round(texelFetch(townTerrain,cell,0).rg*255.),vec2(1./256.,1.))-32.;
  }
  float heightAt(vec2 p){
    if(p.y>=${townZ}.){
      vec2 q=clamp((p-vec2(${townX}.,${townZ}.))/${spacing}.,0.,${size-1}.);
      ivec2 cell=min(ivec2(q),ivec2(${size-2}));
      vec2 f=q-vec2(cell);
      float ne=townSample(cell+ivec2(1,0)),sw=townSample(cell+ivec2(0,1));
      if(f.x+f.y<=1.)return (1.-f.x-f.y)*townSample(cell)+f.x*ne+f.y*sw;
      return (f.x+f.y-1.)*townSample(cell+ivec2(1))+(1.-f.y)*ne+(1.-f.x)*sw;
    }
    ivec2 last=ivec2(${n-1},${rows-1});
    vec2 q=clamp((p-vec2(${west}.,${north}.))/${step}.,vec2(0.),vec2(last));
    ivec2 cell=min(ivec2(q),last-1);
    vec2 f=q-vec2(cell);
    int layer=terrainSlot(cell);
    bool right=(cell.x&255)==255;
    bool bottom=(cell.y&255)==255;
    ivec2 e=cell+ivec2(1,0),s=cell+ivec2(0,1);
    float ne=sampleGround(e,right?terrainSlot(e):layer);
    float sw=sampleGround(s,bottom?terrainSlot(s):layer);
    if(f.x+f.y<=1.)return (1.-f.x-f.y)*sampleGround(cell,layer)+f.x*ne+f.y*sw;
    int corner=(right||bottom)?terrainSlot(cell+ivec2(1)):layer;
    return (f.x+f.y-1.)*sampleGround(cell+ivec2(1),corner)+(1.-f.y)*ne+(1.-f.x)*sw;
  }
`
// Use precisely the same absolute grid coordinates as heightAt so
// sub-millimetre weathering thresholds agree at both ends of a tile.
export const surfaceHeight=`
  float surfaceHeight(vec2 p){
    vec2 q=(p-vec2(${west}.,${north}.))/${step}.;
    ivec2 cell=ivec2(q);
    ivec2 local=cell-ivec2(${(-512-west)/step},${(-512-north)/step});
    if(all(lessThan(uvec2(local),uvec2(256)))){
      vec4 h=texelFetch(courses,local+ivec2(0,16),0);
      vec2 f=q-vec2(cell);
      if(f.x+f.y<=1.)return (1.-f.x-f.y)*h.r+f.x*h.g+f.y*h.b;
      return (f.x+f.y-1.)*h.a+(1.-f.y)*h.g+(1.-f.x)*h.b;
    }
    return heightAt(p);
  }
`
export function surveyPoint(x,z){return [x,z,heightAt(x,z)]}

// The survey has a regular grid except along its outer valley strips.
// Resolve the same five samples as populate() in the vertex stage. A
// neighbour crosses to another texture layer only on a page boundary.
export function gridShader(shader){
  shader.vertexShader=terrainShader+'attribute vec2 tileOrigin;\n'+shader.vertexShader
    .replace('#include <beginnormal_vertex>',`
      ivec2 cell=ivec2(tileOrigin+position.xy);
      int layer=terrainSlot(cell);
      ivec2 edge=cell&255;
      ivec2 w=cell-ivec2(1,0),e=cell+ivec2(1,0),n=cell-ivec2(0,1),s=cell+ivec2(0,1);
      float dx=sampleGround(w,edge.x==0?terrainSlot(w):layer)-sampleGround(e,edge.x==255?terrainSlot(e):layer);
      float dz=sampleGround(n,edge.y==0?terrainSlot(n):layer)-sampleGround(s,edge.y==255?terrainSlot(s):layer);
      vec3 objectNormal=round(normalize(vec3(dx,${2*step*(profile.compact?.25:1)}.,dz))*127.)/127.;
    `)
    .replace('#include <begin_vertex>',`
      vec2 p=vec2(cell)*${step}.+vec2(${west}.,${north}.);
      float y=sampleGround(cell,layer);
      vec3 transformed=${profile.compact?'vec3(p.x*32.,round(y*128.),p.y*32.)':'vec3(p.x,y,p.y)'};
    `)
}

// Share a single set of triangle indices across equal-sized tiles. Keep
// every perimeter vertex at every scale to meet finer neighbours exactly.
function tileIndices(w,d,edges=15){
  const all=[],levels=[]
  const at=(x,z)=>z*(w+1)+x
  for(const stride of edges===15?[1,2,4,8]:[8]){
    const start=all.length
    const blocks=Array.from({length:16},()=>[])
    for(let z=0;z<d;z+=stride)for(let x=0;x<w;x+=stride){
      const indices=blocks[(z>>4)*4+(x>>4)]
      const u=Math.min(w,x+stride),v=Math.min(d,z+stride)
      const a=at(x,z),b=at(u,z),c=at(x,v),e=at(u,v)
      const left=x===0&&(edges&1),right=u===w&&(edges&2)
      const top=z===0&&(edges&4),bottom=v===d&&(edges&8)
      if(stride===1||!(left||right||top||bottom)){
        indices.push(a,c,b,c,e,b)
        continue
      }
      // A fan per boundary cell bridges the sparse interior to the full
      // edge. In the last partial row or column the centre can lie on it.
      const mid=at((x+u)>>1,(z+v)>>1)
      if(left)for(let j=z;j<v;j++)indices.push(mid,at(x,j),at(x,j+1))
      else indices.push(mid,a,c)
      if(right)for(let j=z;j<v;j++)indices.push(mid,at(u,j+1),at(u,j))
      else indices.push(mid,e,b)
      if(top)for(let i=x;i<u;i++)indices.push(mid,at(i+1,z),at(i,z))
      else indices.push(mid,b,a)
      if(bottom)for(let i=x;i<u;i++)indices.push(mid,at(i,v),at(i+1,v))
      else indices.push(mid,c,e)
    }
    // Both orders let a narrow street cut across a tile in either axis
    // using one contiguous draw range, with no per-frame index uploads.
    function order(columns){
      const offsets=[all.length]
      for(let i=0;i<16;i++){
        all.push(...blocks[columns?(i%4)*4+(i>>2):i])
        offsets.push(all.length)
      }
      return offsets
    }
    const rows=order(false),columns=edges===15?order(true):rows
    levels.push({start,count:rows[16]-start,rows,columns})
  }
  return {index:new T.Uint16BufferAttribute(all,1),levels}
}

// Equal tile grids share their eastings and northings. Only heights vary
// per tile. Expose full XYZ to Three's bounds and triangle ray tests.
class GroundPosition extends T.BufferAttribute{
  constructor(plan,heights=new Int16Array(plan.count)){
    super(heights,1)
    this.plan=plan
  }
  getX(i){return this.plan.getX(i)}
  getY(i){return this.array[i]}
  getZ(i){return this.plan.getY(i)}
}

function terrainBlocks(geo,w,d,x0,z0,horizontal,vertical){
  const blocks=[]
  const pos=geo.attributes.position,stride=w+1
  // The plan is a regular grid in increasing X and Z. Only the height
  // needs a scan. Keep the tile bounds too, in local (packed) units.
  const bounds=new T.Box3()
  for(let v=0;v<d;v+=16)for(let u=0;u<w;u+=16){
    const right=Math.min(u+16,w),bottom=Math.min(v+16,d)
    let low=Infinity,high=-Infinity
    for(let j=v;j<=bottom;j++)for(let k=j*stride+u,end=j*stride+right;k<=end;k++){
      const y=pos.getY(k)
      if(y<low)low=y
      if(y>high)high=y
    }
    const a=v*stride+u,b=bottom*stride+right
    const box=new T.Box3(new T.Vector3(pos.getX(a),low-.34*vertical,pos.getZ(a)),new T.Vector3(pos.getX(b),high+.34*vertical,pos.getZ(b)))
    bounds.union(box)
    for(const p of [box.min,box.max])p.set(x0+p.x/horizontal,p.y/vertical,z0+p.z/horizontal)
    blocks.push({row:(v>>4)*4+(u>>4),column:(u>>4)*4+(v>>4),box,sphere:box.getBoundingSphere(new T.Sphere())})
  }
  geo.boundingBox=bounds
  geo.boundingSphere=bounds.getBoundingSphere(new T.Sphere())
  return blocks
}

// Orbit's double-click ray can target ground behind a wall.
const pickBounds=new T.Box3()
function groundRaycast(ray,hits){
  if(this.parent?.userData.groundReady&&!townReady)return
  if(this.userData.prepare){
    pickBounds.copy(this.geometry.boundingBox).applyMatrix4(this.matrixWorld)
    if(!ray.ray.intersectsBox(pickBounds))return
    this.userData.prepare()
  }
  const {start,count}=this.geometry.drawRange
  this.geometry.setDrawRange(0,this.geometry.userData.roadLevel?.count??this.userData.groundLevels[0].count)
  T.Mesh.prototype.raycast.call(this,ray,hits)
  this.geometry.setDrawRange(start,count)
}

// The road cut owns one scratch grid. Look ahead along the measured
// street motion and keep at most one job, including its GPU upload.
let upcoming,roadX,roadZ
export const preparingRoad=tile=>upcoming?.tile===tile
function forgetRoad(){
  upcoming.geometry?.dispose()
  upcoming=null
}
export function followRoad(eye,previous){
  roadX=roadZ=NaN
  if(!previous){
    if(upcoming)forgetRoad()
    return
  }
  const x=eye.x-previous.x,z=eye.z-previous.z,d=Math.hypot(x,z)
  if(d>.025&&d<2.5&&Math.abs(eye.y-previous.y)<.2){
    roadX=eye.x+x*80/d
    roadZ=eye.z+z*80/d
  }
  if(upcoming&&!upcoming.within(eye.x,eye.z,230))forgetRoad()
}
function advance(road,deadline){
  while(!road.ready){
    const step=road.steps.next()
    if(step.done){
      road.geometry=step.value
      road.ready=true
    }else if(deadline){
      if(step.value>3.25*1024*1024)road.large=true
      if(road.large||performance.now()>=deadline)break
    }
  }
}
export function prepareRoad(city,eye){
  if(!upcoming||upcoming.large||upcoming.uploaded)return
  if(!upcoming.ready)advance(upcoming,performance.now()+3)
  else if(city&&upcoming.within(eye.x,eye.z,156))upcoming.uploaded=!upcoming.geometry||city.prepareGround(upcoming.geometry)
}

export function groundDetail(mesh,levels,index,view,walls,eye){
  mesh.userData.prepare?.()
  const blocks=mesh.userData.terrain
  let r0=16,r1=0,c0=16,c1=0,mask=0
  if(blocks&&view)for(const {box,sphere,row,column} of blocks){
    if(!view.intersectsBox(box)||walls&&walls.hidden(eye,sphere,box.min.y,box.max.y))continue
    mask|=1<<row
    r0=Math.min(r0,row)
    r1=Math.max(r1,row+1)
    c0=Math.min(c0,column)
    c1=Math.max(c1,column+1)
  }
  // A turn can expose an entire street behind the nearest wall. Its
  // road can be prepared early, but only a visible block needs it now.
  mesh.visible=!blocks||!view||!!mask
  if(!index&&eye)mesh.userData.approach(eye)
  if(!mesh.visible)return
  const level=mesh.geometry.userData.roadLevel??levels[index]
  const {start,count,rows,columns}=level
  if(!columns)level.mask=mask
  if(!mask||!columns){
    mesh.geometry.setDrawRange(start,count)
    return
  }
  const across=rows[r1]-rows[r0],along=columns[c1]-columns[c0]
  if(across<along)mesh.geometry.setDrawRange(rows[r0],across)
  else mesh.geometry.setDrawRange(columns[c0],along)
}

export function ground(s){
  groundMesh(s,false)
  groundMesh(s,true)
}

// Shared rows and columns at every resolution change keep tile edges closed.
function axis(lo,hi,count,start,end){
  const points=Array.from({length:count},(_,i)=>lo+i*step)
  for(let q=10;lo-q>start||hi+q<end;q+=q<400?10:30){
    if(lo-q>start)points.unshift(lo-q)
    if(hi+q<end)points.push(hi+q)
  }
  points.unshift(start)
  points.push(end)
  return points
}
const eastAxis=axis(west,east,n,minX,maxX),southAxis=axis(north,south,rows,minZ,maxZ)

// Dense approaches to Carfax, Queen Street and the station. Use the
// exact survey grid including its uneven perimeter in both stages.
function* centralRoads(){
  for(let j=0;j+64<southAxis.length;j+=64){
    const z=southAxis[j+32]
    if(z< -500||z>600)continue
    for(let i=0;i+64<eastAxis.length;i+=64){
      const x=eastAxis[i+32]
      if(x< -1400||x>550)continue
      yield {key:i+65536*j,i,j,x,z}
    }
  }
}
export function* surveyRoadCuts(){
  const bake=groundMesh(null,false)
  for(const page of centralRoads())yield {key:page.key,geometry:bake(page)}
}
function cutPages(){
  const pages=new Map()
  for(const page of centralRoads())pages.set(page.key,page)
  const transfers=pageQueue(async page=>{
    const url=source.asset('compact/road-cut-'+page.key+'.bin')
    page.data=await stream({op:'road',url:url.href})
  },wanted=>{
    for(const page of pages.values())if(!wanted(page))page.data=null
  })
  let lastX=Infinity,lastZ=Infinity,landing=false
  function request(x,z,reserve){
    if(!reserve&&!landing&&!transfers.retry&&Math.max(Math.abs(x-lastX),Math.abs(z-lastZ))<8)return
    const unpin=landing&&!reserve
    lastX=x;lastZ=z;landing=reserve
    const needed=new Set()
    // The inner square matches approach(). Allow a short run-up on the move.
    for(const page of pages.values()){
      if(Math.max(Math.abs(x-page.x),Math.abs(z-page.z))<=128+(reserve?140:156)){
        // A quick reversal can bring a still-resident mesh back into range.
        page.data??=page.active
        needed.add(page)
      }else page.data=null
    }
    // Promote a booked destination to visible before unpinning it.
    // Every selection immediately releases pages wanted by neither.
    const pending=transfers.select(needed,reserve)
    if(unpin)transfers.select(new Set(),true)
    return pending
  }
  return {pages,request}
}
const cuts=import.meta.prebuilt&&import.meta.webgpu&&profile.compact?cutPages():null
function readCut(base,data){
  const count=new Uint32Array(data,0,1)[0]
  if(!count)return
  const rows=new Uint32Array(data,4,17)
  const plan=new T.BufferAttribute(new Int16Array(data,72,count*2),2)
  const pos=new GroundPosition(plan,new Float32Array(data,72+count*4,count))
  const uv=new Float32Array(data,72+count*8,count*2)
  const Index=count>=65536?Uint32Array:Uint16Array
  const index=new Index(data,72+count*16,rows[16])
  const normals=new Int8Array(data,index.byteOffset+index.byteLength,count*3)
  return roadGeometry(base,pos,normals,uv,index,rows,null)
}
function packedRoad(count){
  return new GroundPosition(new T.BufferAttribute(new Int16Array(2*count),2),new Float32Array(count))
}

function groundMesh(s,detached){
  const townAxis=start=>Array.from({length:size},(_,i)=>start+i*spacing)
  const xs=detached?townAxis(townX):eastAxis
  const zs=detached?townAxis(townZ):southAxis
  const mat=new T.MeshLambertMaterial()
  mat.name='Oxford ground'
  // A tile needs one neighbouring sample on each side for the normals.
  // Reuse the scratch space even when tiles are requested out of order.
  const cols=xs.length,pitch=67,heights=new Float32Array(pitch*pitch)
  const left=detached?-n:xs.indexOf(west),top=detached?-rows:zs.indexOf(north)
  function sample(i,j,w,d){
    const first=Math.max(0,i-1),end=Math.min(cols,i+w+2)
    for(let row=Math.max(0,j-1);row<Math.min(zs.length,j+d+2);row++){
      const offset=(row-j+1)*pitch+1-i,z=row-top
      if(detached){
        for(let a=first;a<end;a++)heights[offset+a]=townHeight(a,row)
        continue
      }
      const start=Math.max(first,left),stop=Math.min(end,left+n)
      if(z>=0&&z<rows&&start<stop){
        for(let a=start;a<stop;a++)heights[offset+a]=sampleHeight(a-left,z)
        for(let a=first;a<start;a++)heights[offset+a]=valleyHeight(xs[a],zs[row])
        for(let a=stop;a<end;a++)heights[offset+a]=valleyHeight(xs[a],zs[row])
      }else for(let a=first;a<end;a++)heights[offset+a]=valleyHeight(xs[a],zs[row])
    }
  }
  const grids=new Map(),plans=new Map(),horizons=new Map()
  // A tile spans at most 64 × 30 m. Signed shorts centred on the tile
  // leave room for the widest valley grid and preserve 1/128 m heights.
  const horizontal=profile.compact?32:1,vertical=profile.compact?128:1
  // One immutable grid per resolution and seam pattern. Changing the
  // view uploads just two small integers per visible tile.
  const instanced=new T.MeshLambertMaterial()
  instanced.name=mat.name
  instanced.defines={SURVEY_GRID:1}
  const batches=new Map()
  const coordinates=new T.BufferAttribute(new Uint8Array(65*65*2),2)
  for(let k=0;k<coordinates.count;k++)coordinates.setXY(k,k%65,Math.floor(k/65))
  function batch(index,level){
    const key=level??index
    if(!batches.has(key)){
      const geometry=new T.InstancedBufferGeometry()
      const capacity=Math.ceil(n/64)*Math.ceil(rows/64)
      const origins=new T.InstancedBufferAttribute(new Uint16Array(capacity*2),2).setUsage(T.DynamicDrawUsage)
      geometry.setAttribute('position',coordinates)
      geometry.setAttribute('tileOrigin',origins)
      geometry.setIndex(index)
      // The frustum has already selected instances. Three still looks
      // up the draw centre for sorting, before GLSL expands the XY grid.
      geometry.boundingSphere=new T.Sphere()
      if(level)geometry.setDrawRange(level.start,level.count)
      geometry.instanceCount=0
      const mesh=new T.Mesh(geometry,instanced)
      mesh.scale.set(1/horizontal,1/vertical,1/horizontal)
      mesh.userData.level=true
      mesh.frustumCulled=false
      mesh.receiveShadow=true
      mesh.visible=false
      batches.set(key,mesh)
      s.add(mesh)
    }
    return batches.get(key)
  }
  // Reuse the same differences across every row. The outermost vertices
  // use a one-sided difference because the strip ends at the valley edge.
  const span=xs.map((x,i)=>(xs[i+1]??x)-(xs[i-1]??x))
  const up=horizontal/vertical
  function plan(i,j,w,d,x0,z0){
    // Regular survey tiles all have the same local coordinates. Only
    // the wider strips at the edge of the survey depend on the origin.
    const a=i>=left&&i+w<left+n?-1:i
    const b=j>=top&&j+d<top+rows?-1:j
    const key=w+':'+d+':'+a+':'+b
    if(!plans.has(key)){
      const points=new T.BufferAttribute(new Int16Array((w+1)*(d+1)*2),2)
      let k=0
      for(let row=j;row<=j+d;row++)for(let col=i;col<=i+w;col++)
        points.setXY(k++,(xs[col]-x0)*horizontal,(zs[row]-z0)*horizontal)
      plans.set(key,points)
    }
    return plans.get(key)
  }
  // Each horizon vertex reads five samples for its height and normal.
  // Project each axis onto the relief map once, including the outer strips.
  function project(axis,origin,count,stride){
    const start=new Int32Array(axis.length),weight=new Float64Array(axis.length)
    for(let i=0;i<axis.length;i++){
      const q=T.MathUtils.clamp((axis[i]-origin)/interval,0,count-1.00001)
      start[i]=Math.floor(q)*stride
      weight[i]=q-Math.floor(q)
    }
    return {start,weight}
  }
  const eastings=project(xs,minX,across,1),southings=project(zs,minZ,down,across)
  function point(a,b){
    if(detached)return townHeight(a,b)
    const x=a-left,z=b-top
    if(x>=0&&x<n&&z>=0&&z<rows){
      const p=cache?cache.offset(x,z):z*n+x
      if(p>=0)return at(p)
    }
    const k=eastings.start[a]+southings.start[b],u=eastings.weight[a],v=southings.weight[b]
    const h=valley[k]*(1-u)+valley[k+1]*u
    const H=valley[k+across]*(1-u)+valley[k+across+1]*u
    return (h*(1-v)+H*v)/100-24
  }
  // Only the irregular 10–30 m boundary strips need CPU vertices. The
  // colour pass packs just the samples referenced by their current level.
  function distant(i,j,w,vertices,offset,{groundXZ,position,normal}){
    for(let k=0;k<vertices.length;k++){
      const v=vertices[k],a=i+v%(w+1),b=j+Math.floor(v/(w+1))
      const u=Math.max(0,b-1),t=Math.min(zs.length-1,b+1)
      const dx=(point(Math.max(0,a-1),b)-point(Math.min(cols-1,a+1),b))/span[a]
      const dz=(point(a,u)-point(a,t))/(zs[t]-zs[u])
      const y=point(a,b)
      const scale=127/Math.sqrt(dx*dx+up*up+dz*dz)
      if(profile.compact){
        groundXZ.setXY(offset,xs[a]*horizontal,zs[b]*horizontal)
        position.setX(offset,Math.round(y*vertical))
      }else position.setXYZ(offset,xs[a],y,zs[b])
      normal.array[3*offset]=Math.round(dx*scale)
      normal.array[3*offset+1]=Math.round(up*scale)
      normal.array[3*offset+2]=Math.round(dz*scale)
      offset++
    }
  }
  function populate(tile,i,j,w,d){
    const {geometry:geo,position:{x:x0,z:z0}}=tile
    sample(i,j,w,d)
    const count=(w+1)*(d+1)
    const norm=geo.attributes.normal?.array??new Int8Array(count*3)
    const pos=geo.attributes.position??(profile.compact?new GroundPosition(plan(i,j,w,d,x0,z0)):new T.BufferAttribute(new Float32Array(count*3),3))
    let k=0
    for(let b=j;b<=j+d;b++){
      const row=(b-j+1)*pitch+1-i
      const u=Math.max(0,b-1),v=Math.min(zs.length-1,b+1)
      const prev=row+(u-b)*pitch,next=row+(v-b)*pitch,depth=zs[v]-zs[u]
      for(let a=i;a<=i+w;a++,k++){
        const p=row+a
        const dx=(heights[a?p-1:p]-heights[a<cols-1?p+1:p])/span[a]
        const dz=(heights[prev+a]-heights[next+a])/depth
        // Compensate for the normal matrix's inverse scale.
        const scale=127/Math.sqrt(dx*dx+up*up+dz*dz)
        if(profile.compact)pos.array[k]=Math.round(heights[p]*vertical)
        else pos.setXYZ(k,xs[a],heights[p],zs[b])
        norm[3*k]=Math.round(dx*scale)
        norm[3*k+1]=Math.round(up*scale)
        norm[3*k+2]=Math.round(dz*scale)
      }
    }
    if(geo.attributes.position){
      geo.attributes.position.needsUpdate=geo.attributes.normal.needsUpdate=true
    }else{
      geo.setAttribute('position',pos)
      geo.setAttribute('normal',new T.BufferAttribute(norm,3,true))
    }
    if(profile.compact)geo.setAttribute('groundXZ',pos.plan)
    tile.userData.terrain=terrainBlocks(geo,w,d,x0,z0,horizontal,vertical)
    delete tile.userData.prepare
  }
  if(import.meta.surveyCompiler&&!s)return ({i,j,x,z})=>{
    const geometry=new T.BufferGeometry()
    populate({geometry,position:{x,z},userData:{}},i,j,64,64)
    const cut=roadMesh(geometry,xs,zs,i,j,64,64,x,z,horizontal,vertical,carriagewayHeight,packedRoad)
    let result
    do result=cut.next()
    while(!result.done)
    return result.value
  }
  // Keep neighbouring patches together in the scene and in horizon
  // draw buffers. Reject an entire 8 by 8 block with one frustum test.
  const blocks=new Map()
  // Regular survey patches already draw from the shared height texture.
  // Keep only their bounds and instance addresses until a close approach
  // needs the road cut. The perimeter supplies the shaded ground material.
  let perimeter
  function resetPatch(patch){
    patch.mesh=null
    patch.low=-24
    patch.high=160
    const {i,j}=patch
    patch.sphere.center.set((xs[i]+xs[i+64])/2,68,(zs[j]+zs[j+64])/2)
    patch.sphere.radius=Math.hypot(32*step,92,32*step)
  }
  function nearMesh(patch){
    const {i,j,grid,group}=patch
    const tile=makeTile(i,j,64,64,grid)
    tile.material=perimeter.material
    tile.layers.mask=perimeter.layers.mask
    group.add(tile)
    tile.updateMatrixWorld(true)
    patch.mesh=tile
    patch.revision=0
    tile.userData.patch=patch
    return tile
  }
  function pickGrid(ray,hits){
    if(!ray.ray.intersectsSphere(this.userData.groundBounds))return
    for(const patch of this.userData.patches){
      if(!ray.ray.intersectsSphere(patch.sphere))continue
      const existing=patch.mesh
      const tile=existing??nearMesh(patch)
      tile.raycast(ray,hits)
      if(!existing)tile.userData.retire()
    }
  }
  function block(i,j){
    const a=i&~511,b=j&~511,key=b*cols+a
    if(!blocks.has(key)){
      const group=new T.Group()
      const box=new T.Box3(
        new T.Vector3(xs[a],-32,zs[b]),
        new T.Vector3(xs[Math.min(a+512,cols-1)],224,zs[Math.min(b+512,zs.length-1)])
      )
      group.userData.groundBounds=box.getBoundingSphere(new T.Sphere())
      if(detached&&!townReady)group.userData.groundReady=visibleTown
      blocks.set(key,group)
      s.add(group)
    }
    return blocks.get(key)
  }
  for(let j=0;j<zs.length-1;j+=64)for(let i=0;i<cols-1;i+=64){
    const w=Math.min(64,cols-1-i),d=Math.min(64,zs.length-1-j)
    const key=w*100+d
    if(!grids.has(key))grids.set(key,tileIndices(w,d))
    const {index,levels}=grids.get(key)
    let horizonIndex,grid
    if(profile.compact){
      // When the whole block uses one stride, only its outer boundaries
      // can meet a finer grid. Preserve every sample along those seams.
      const edges=((i&511)===0?1:0)|((i&511)===448?2:0)|
        ((j&511)===0?4:0)|((j&511)===448?8:0)
      const shape=key*16+edges
      if(!horizons.has(shape))horizons.set(shape,tileIndices(w,d,edges).index)
      horizonIndex=horizons.get(shape)
    }
    if(i>left&&i+w+1<left+n&&j>top&&j+d+1<top+rows){
      const draws=[null,batch(index,levels[1]),batch(index,levels[2]),batch(index,levels[3])]
      if(profile.compact)draws.push(batch(horizonIndex))
      grid={x:i-left,z:j-top,draws}
    }
    const group=block(i,j)
    if(import.meta.prebuilt&&profile.compact&&grid){
      grid.draws[0]=batch(index,levels[0])
      const patch={i,j,group,grid,levels,sphere:new T.Sphere(),nearMesh}
      resetPatch(patch)
      ;(group.userData.patches??=[]).push(patch)
      group.raycast=pickGrid
      cache.watch(i-left-9,j-top-9,w+18,d+18,()=>patch.mesh?.userData.refresh())
      continue
    }
    const tile=makeTile(i,j,w,d,grid)
    perimeter??=tile
    tile.userData.horizonIndex=horizonIndex
    if(!detached&&cache)cache.watch(i-left-9,j-top-9,w+18,d+18,tile.userData.refresh)
    group.add(tile)
  }
  function makeTile(i,j,w,d,grid){
    const {index,levels}=grids.get(w*100+d)
    const geo=new T.BufferGeometry()
    const x0=profile.compact?(xs[i]+xs[i+w])*.5:0,z0=profile.compact?(zs[j]+zs[j+d])*.5:0
    geo.setIndex(index)
    geo.setDrawRange(0,levels[0].count)
    const tile=new T.Mesh(geo,mat)
    tile.position.set(x0,0,z0)
    tile.scale.set(1/horizontal,1/vertical,1/horizontal)
    tile.userData.level=true
    tile.userData.groundLevels=levels
    tile.userData.revision=0
    if(grid)tile.userData.grid=grid
    else tile.userData.distant=(...args)=>distant(i,j,w,...args)
    // Only meshes that enter the view need vertex buffers. Start
    // with a conservative box for the full relief of the valley.
    const x=(xs[i]-x0)*horizontal,z=(zs[j]-z0)*horizontal
    const X=(xs[i+w]-x0)*horizontal,Z=(zs[j+d]-z0)*horizontal
    geo.boundingBox=new T.Box3(new T.Vector3(x,-24*vertical,z),new T.Vector3(X,160*vertical,Z))
    geo.boundingSphere=geo.boundingBox.getBoundingSphere(new T.Sphere())
    // Keep far draws on the shared grid. A near tile gets one immutable
    // cut, reused across frames until eviction or a change of survey.
    tile.userData.surveyIndex=index
    let checked=false
    const page=!detached&&cuts?.pages.get(i+65536*j)
    const within=(x,z,reach)=>x>=xs[i]-reach&&x<=xs[i+w]+reach&&z>=zs[j]-reach&&z<=zs[j+d]+reach
    // A turn can hide either side of a junction for just one frame.
    // Keep the cut through the same approach envelope plus a car length.
    tile.userData.nearRoad=eye=>tile.geometry!==geo&&within(eye.x,eye.z,144)&&eye.y<=geo.boundingBox.max.y/vertical+144
    tile.userData.approach=eye=>{
      if(checked||eye.y>geo.boundingBox.max.y/vertical+140)return
      const needed=tile.visible&&within(eye.x,eye.z,140)
      if(!needed&&(upcoming||page&&!page.data||!within(roadX,roadZ,140)))return
      if(upcoming&&upcoming.tile!==tile&&!upcoming.ready)forgetRoad()
      // Keep the compact plan and the base tile's transform on touch.
      // One 1/128 m step would swallow a worn course or a shallow wheel cut.
      const packed=profile.compact?packedRoad:null
      const road=upcoming?.tile===tile?upcoming:
        page?.data?{tile,within,ready:true,data:page.data,geometry:readCut(geo,page.data)}:
        {tile,within,steps:roadMesh(geo,xs,zs,i,j,w,d,x0,z0,horizontal,vertical,carriagewayHeight,packed)}
      if(!needed){
        upcoming=road
        return
      }
      advance(road)
      tile.geometry=road.geometry??geo
      if(page)page.active=road.data
      if(upcoming===road)upcoming=null
      checked=true
    }
    function releaseRoad(){
      if(upcoming?.tile===tile)forgetRoad()
      if(page)page.active=null
      if(tile.geometry!==geo){
        tile.geometry.dispose()
        tile.geometry=geo
      }
      checked=false
    }
    const prepare=()=>populate(tile,i,j,w,d)
    tile.userData.prepare=prepare
    tile.userData.retire=()=>{
      releaseRoad()
      // The horizontal grid and index are shared. Retire only the
      // height and normal attributes, retaining the tight ray bounds.
      const plan=geo.attributes.groundXZ
      geo.deleteAttribute('groundXZ')
      geo.setIndex(null)
      geo.dispose()
      if(tile.userData.patch){
        tile.removeFromParent()
        resetPatch(tile.userData.patch)
        return
      }
      geo.setIndex(index)
      if(plan)geo.setAttribute('groundXZ',plan)
      geo.deleteAttribute('position')
      geo.deleteAttribute('normal')
      delete tile.userData.terrain
      tile.userData.prepare=prepare
    }
    tile.raycast=groundRaycast
    function refresh(){
      // A distant grid reads heights straight from the texture. Until
      // it has a tighter CPU bound, new samples cannot change its draw
      // list. Leave the cached city view intact for these transfers.
      if(tile.userData.grid&&tile.userData.prepare&&geo.boundingBox.min.y===-24*vertical)return
      groundRevision++
      releaseRoad()
      // Rebuild on next visibility, avoiding a sweep of every resident tile.
      tile.userData.prepare=prepare
      const box=geo.boundingBox
      box.min.y=-24*vertical
      box.max.y=160*vertical
      box.getBoundingSphere(geo.boundingSphere)
      tile.userData.revision=(tile.userData.revision??0)+1
    }
    tile.userData.refresh=refresh
    tile.receiveShadow=true
    return tile
  }
}
