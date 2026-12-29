import * as T from 'three'
import {extent,horizon} from '../data/heights.js'
import {stream} from '../core/stream.js'
import {profile} from '../engine/profile.js'

// 4 m samples, 1024 m per tile. Two unsigned 16-bit samples share one
// RGBA texel. Layer zero addresses the resident layers, followed by the
// 20 m horizon, then a fixed number of reusable high-resolution slots.
// One sampler covers the complete survey, including on 16-sampler GPUs.
export const tileSize=256
const [west,north,step,columns,rows]=extent
const [left,top,interval,across,down]=horizon
const width=tileSize/2,area=tileSize*tileSize,span=step*tileSize
const nx=Math.ceil(columns/tileSize),nz=Math.ceil(rows/tileSize)
const first=1+Math.ceil(across*down/area)
const capacity=profile.terrainPages

export function terrainTiles(asset,coarse,changed){
  const field=new Uint16Array((first+capacity)*area)
  field.set(coarse,area)
  const data=new Uint8Array(field.buffer)
  const texture=new T.DataArrayTexture(data,width,tileSize,first+capacity)
  const valley=field.subarray(area,area+coarse.length)
  const pages=Array.from({length:nx*nz},(_,id)=>({
    id,i:id%nx*tileSize,j:Math.floor(id/nx)*tileSize,patches:[],slot:0
  }))
  const resident=new Map()
  let uploaded=false
  texture.onUpdate=()=>{uploaded=true}
  texture.needsUpdate=true

  function offset(i,j){
    const slot=data[((j>>8)*nx+(i>>8))*4]
    return slot?slot*area+(j&255)*tileSize+(i&255):-1
  }
  function watch(i,j,w,d,refresh){
    // Include both edges and the one-sample apron used for normals.
    for(let y=Math.max(0,(j-1)>>8);y<=Math.min(nz-1,(j+d+1)>>8);y++){
      for(let x=Math.max(0,(i-1)>>8);x<=Math.min(nx-1,(i+w+1)>>8);x++){
        pages[y*nx+x].patches.push(refresh)
      }
    }
  }
  function assign(page,slot){
    page.slot=slot
    data[page.id*4]=slot
    for(const refresh of page.patches)refresh()
  }
  function install(page,bytes){
    let slot=first+resident.size
    if(resident.size===capacity){
      const oldest=resident.keys().next().value
      resident.delete(oldest)
      slot=oldest.slot
      assign(oldest,0)
    }
    field.set(new Uint16Array(bytes),slot*area)
    if(uploaded)texture.addLayerUpdate(slot)
    assign(page,slot)
    resident.set(page,slot)
    changed()
    page.busy=false
    page.failures=page.retryAfter=0
    page.need?.resolve()
    page.need=null
  }

  // Keep at most three transfers (including decoded tiles) outstanding.
  // Publish the heights and their address in the same frame. A fast flight
  // can replace the request list without leaving an old route in the queue.
  let loading=0,nearby=[],nextRetry=Infinity,wanted=new Map()
  const ready=[],urgent=new Set()
  async function fetchTile(page){
    page.busy=true
    loading++
    try{
      const path=asset('terrain/'+page.i+'-'+page.j+'.bin')
      const bytes=await stream({op:'survey',url:path.href})
      if(bytes.byteLength!==area*2)throw Error('Invalid terrain tile '+path)
      if(uploaded)ready.push({page,bytes})
      else install(page,bytes)
    }catch(error){
      page.busy=false
      if(wanted.has(page)){
        page.failures=(page.failures??0)+1
        page.retryAfter=page.failures<=3?performance.now()+2500*2**(page.failures-1):Infinity
        nextRetry=Math.min(nextRetry,page.retryAfter)
      }
      if(page.need)page.need.reject(error)
      else if(wanted.has(page))console.warn('Could not load terrain',error)
      page.need=null
    }finally{
      loading--
      pump()
    }
  }
  function pump(){
    while(loading+ready.length<3){
      const page=urgent.values().next().value??nearby.shift()
      if(!page)return
      if(!urgent.delete(page)&&page.retryAfter>performance.now())continue
      if(!page.busy&&!page.slot)fetchTile(page)
    }
  }
  function uploadReady(renderer){
    if(!ready.length)return
    // Three binds the array before updating its layers. A restored context
    // needs the entire field, including the horizon and the existing slots.
    if(!renderer.properties.has(texture)){
      texture.clearLayerUpdates()
      uploaded=false
    }
    for(let k=0;k<2&&ready.length;k++){
      const {page,bytes}=ready.shift()
      install(page,bytes)
    }
    if(uploaded)texture.addLayerUpdate(0)
    texture.needsUpdate=true
    pump()
  }
  function around(x,z,radius,add){
    x-=west;z-=north
    const right=Math.min(nx-1,Math.floor((x+radius)/span))
    const bottom=Math.min(nz-1,Math.floor((z+radius)/span))
    for(let b=Math.max(0,Math.floor((z-radius)/span));b<=bottom;b++){
      const dz=Math.max(0,b*span-z,z-(b+1)*span)
      for(let a=Math.max(0,Math.floor((x-radius)/span));a<=right;a++){
        const dx=Math.max(0,a*span-x,x-(a+1)*span)
        const d=dx*dx+dz*dz
        if(d<=radius*radius)add(pages[b*nx+a],d)
      }
    }
  }
  function touch(page){
    if(!page.slot)return
    resident.delete(page)
    resident.set(page,page.slot)
  }
  function reserve(x,z){
    const waits=[]
    around(x,z,850,page=>{
      if(page.slot)return touch(page)
      page.need??=Promise.withResolvers()
      if(!page.busy)urgent.add(page)
      waits.push(page.need.promise)
    })
    if(!waits.length)return null
    pump()
    return Promise.all(waits)
  }
  let lastX=Infinity,lastZ=Infinity,lastTime=0,targetX,targetZ
  function update(x,z,target){
    const dx=x-lastX,dz=z-lastZ,d=Math.hypot(dx,dz)
    const moved=target?targetX===undefined||Math.hypot(target.x-targetX,target.z-targetZ)>=96:targetX!==undefined
    const now=performance.now()
    if(d<96&&!moved&&now<nextRetry)return
    const previous=wanted
    wanted=new Map()
    function consider(page,distance){
      if(!wanted.has(page)||distance<wanted.get(page))wanted.set(page,distance)
    }
    around(x,z,1950,consider)
    if(target)around(target.x,target.z,1550,consider)
    // Look two seconds ahead along a moving flight path. A teleport has
    // no useful velocity and gets a fresh ring around its new position.
    if(d>0&&d<span){
      const lead=Math.min(1600/d,2000/Math.max(1,now-lastTime))
      around(x+dx*lead,z+dz*lead,1350,consider)
    }
    targetX=target?.x;targetZ=target?.z
    lastX=x;lastZ=z;lastTime=now
    const order=[...wanted.keys()].sort((a,b)=>wanted.get(a)-wanted.get(b))
    // Retry only pages still on the current route. A fresh visit gets a
    // new allowance, and an explicit reservation always takes priority.
    for(const page of previous.keys())if(!wanted.has(page))page.failures=page.retryAfter=0
    nextRetry=Infinity
    nearby=order.filter(page=>{
      if(page.slot||page.busy)return false
      if(page.retryAfter>now){
        nextRetry=Math.min(nextRetry,page.retryAfter)
        return false
      }
      return true
    })
    for(let k=order.length-1;k>=0;k--)touch(order[k])
    pump()
  }
  return {field,texture,valley,offset,watch,reserve,update,uploadReady}
}

// Resolve the address once for ordinary cells. Only seam cells can have
// their three triangle vertices in different layers of the cache.
export const tiledSamples=`
  int terrainSlot(ivec2 cell){
    ivec2 tile=cell>>8;
    int id=tile.y*${nx}+tile.x;
    return int(round(texelFetch(terrain,ivec3(id%${width},id/${width},0),0).r*255.));
  }
  float surveyValue(ivec2 xy,int layer){
    vec4 bytes=texelFetch(terrain,ivec3(xy.x>>1,xy.y,layer),0);
    return dot(round(((xy.x&1)==0?bytes.rg:bytes.ba)*255.),vec2(1.,256.));
  }
  float reliefSample(int index){
    return surveyValue(ivec2(index&255,(index>>8)&255),1+(index>>16));
  }
  float sampleGround(ivec2 cell,int layer){
    if(layer!=0)return surveyValue(cell&255,layer)/256.-32.;
    vec2 p=(vec2(cell)*${step}.+vec2(${west-left}.,${north-top}.))/${interval}.;
    p=clamp(p,vec2(0.),vec2(${across-1}.,${down-1}.));
    ivec2 q=min(ivec2(p),ivec2(${across-2},${down-2}));
    int k=q.y*${across}+q.x;
    vec2 t=p-vec2(q);
    float h=mix(mix(reliefSample(k),reliefSample(k+1),t.x),
                mix(reliefSample(k+${across}),reliefSample(k+${across+1}),t.x),t.y);
    return h*.01-24.;
  }
`
