import * as T from 'three'
import {cityArchive} from './cityArchive.js'
import {mobile} from './device.js'
import {localWindrush} from '../survey/windrushPlaces.js'
import {reserveTerrain,streamTerrain} from '../landscape/terrain.js'

// On the loading screen, resume as soon as the worker delivers a packet.
// Once playing, the same generators run within the renderer's frame budget.
async function startup(steps,budget=12){
  let limit=performance.now()+budget
  for(const wait of steps){
    if(wait)await wait
    if(performance.now()>limit){
      await new Promise(resolve=>setTimeout(resolve,0))
      limit=performance.now()+budget
    }
  }
}

// Maps and the aircraft share one polygon catalogue. Once walking,
// keep installation within a small part of a frame.
let plans,ready=false
export function loadOutlines(){
  if(!import.meta.prebuilt||ready)return
  if(!plans){
    const url=new URL('outlines.bin',document.getElementById('terrain').href)
    plans=startup(cityArchive(url.href)({}),2).then(()=>{ready=true},error=>{
      plans=null
      console.warn('Could not load plot outlines',error)
    })
  }
  return plans
}

function distance({bounds:[l,t,r,b]},x,z){
  return Math.hypot(Math.max(0,l-x,x-r),Math.max(0,t-z,z-b))
}

// Reserve the landing streets first, then work outwards from the camera.
// A single installer owns the detail index. Keep only a few downloads in
// flight so a long trip never queues a whole town ahead of its destination.
export function districts(source,install,retire,expand,failed){
  const shared={shapes:[],paints:[],textures:[]}
  const open=name=>cityArchive(new URL(name+'.bin',source.directory).href,source.initial.get(name))
  const tiles=[],cold=[]
  // Decoded packets share their ArrayBuffers. Each scene node also owns
  // transforms, bounds, visibility records and renderer state. Leave room
  // for the fixed survey, terrain, shadows and Safari's graphics process.
  const budget=81*1024*1024
  const full=new URLSearchParams(location.search).get('world')==='full'
  let regional=localWindrush,upgrade,busy=false,error,target
  let lastX=Infinity,lastZ=Infinity,lastRadius=0,lastRange=0
  const entryRadius=90
  async function start([,x,z],group,builder,plots,streets){
    const lighting={}
    const ground=reserveTerrain(x,z)
    const resources=startup(open('shared')({resources:shared}))
    const western=open('../western'),survey=!regional&&open('../oxford'),atlas=open(regional?'windrush':'atlas')
    async function state(){
      await startup(western({group,builder,plots,western:true}))
      if(survey)await startup(survey({group,builder,plots}))
    }
    async function nearby(){
      const requests=[]
      for(const [id,record] of (await source.tiles).entries()){
        const tile={...record,id,near:record.kind==='near',cost:record.bytes+3072*record.nodes}
        tiles.push(tile)
        if(full||(!regional||tile.western)&&distance(tile,x,z)<=entryRadius)requests.push(tile)
      }
      async function load(){
        while(requests.length){
          const tile=requests.shift(),read=open(tile.id)
          await resources
          await ground
          const district=new T.Group()
          await startup(read({group:district,shared}))
          streets.add(district)
          tile.group=district
        }
      }
      await Promise.all(Array.from({length:mobile?2:4},load))
    }
    await Promise.all([ground,resources,state(),startup(atlas({lighting})),nearby()])
    source.initial.clear()
    return lighting
  }
  function priority(tile){
    if(tile.required)return -1
    if(regional&&!tile.western||tile.group)return Infinity
    return tile.range??Infinity
  }
  // Reorder on a route or range change, not after every installed
  // packet. An in-flight tile stays in the queue even after a turn.
  const queue=[]
  function plan(){
    queue.length=0
    for(const tile of tiles)if(tile.read||priority(tile)<Infinity)queue.push(tile)
    queue.sort((a,b)=>priority(a)-priority(b))
  }
  async function pump(){
    plan()
    if(busy||error)return
    busy=true
    try{
      for(;;){
        let active=0
        for(const tile of queue)if(tile.read)active++
        for(const tile of queue){
          if(active>=(mobile?2:3))break
          if(!tile.read){tile.read=open(tile.id);active++}
        }
        if(upgrade){
          await expand(upgrade.read)
          upgrade.resolve()
          regional=false
          lastX=Infinity
          upgrade=null
          plan()
          continue
        }
        if(!active)break
        const tile=queue.find(tile=>tile.read)
        const group=new T.Group()
        await install(group,tile.read({group,shared}))
        queue.splice(queue.indexOf(tile),1)
        tile.read=null
        tile.group=group
        tile.required?.resolve()
        tile.required=null
        // The plan already charged this packet to the budget. Revisit it
        // only if we moved out of range while the request was in flight.
        if(!Number.isFinite(tile.range))lastX=Infinity
      }
    }catch(e){
      error=e
      failed(e)
      upgrade?.resolve(false)
      for(const tile of tiles)tile.required?.resolve(false)
    }finally{
      busy=false
    }
  }
  function leave(){
    if(!regional||upgrade||error)return
    const survey=open('../oxford'),atlas=open('atlas')
    function* read(options){
      yield* survey(options)
      yield* atlas(options)
    }
    upgrade={read,...Promise.withResolvers()}
    lastX=Infinity
  }
  function destination([,x,z],outside,flight){
    target={x,z,flight}
    lastX=Infinity
    const waiting=[]
    const ground=reserveTerrain(x,z)
    if(ground)waiting.push(ground.catch(failed))
    if(outside){
      if(error)return Promise.resolve(false)
      leave()
      waiting.push(upgrade.promise)
    }
    for(const tile of tiles){
      if(tile.group||regional&&!outside&&!tile.western||distance(tile,x,z)>entryRadius)continue
      if(error)return Promise.resolve(false)
      tile.required??=Promise.withResolvers()
      waiting.push(tile.required.promise)
    }
    if(!waiting.length)return null
    pump()
    return Promise.all(waiting).then(results=>!results.includes(false))
  }
  function update(x,z,height,range,leaving,travelling){
    if(leaving)leave()
    const remaining=target?Math.hypot(x-target.x,z-target.z):Infinity
    if(target&&(remaining<150||target.flight&&!travelling)){
      target=null
      lastX=Infinity
    }
    streamTerrain(x,z,target)
    if(full)return
    const radius=Math.max(1800,Math.abs(height)*4)
    if(lastRange!==range||Math.hypot(lastX-x,lastZ-z)>=(mobile?40:80)||Math.abs(lastRadius-radius)>=250){
      lastX=x;lastZ=z;lastRadius=radius;lastRange=range
      cold.length=0
      // Spread the approach over several seconds of full-speed flight.
      // The landing point is ready first, then its surrounding streets.
      const approach=mobile?Math.min(720,Math.max(entryRadius,900-remaining*.4))
        :Math.min(1800,Math.max(650,2600-remaining*.2))
      const candidates=[]
      const detail=mobile?Math.max(150,range*230):Math.max(480,range*570)
      const skylineScale=Math.min(.25,160/Math.max(1,Math.abs(height)))
      for(const tile of tiles){
        const d=distance(tile,x,z)
        const reach=tile.near?detail:radius
        // The destination is a second, temporary centre of interest.
        // Keep the landing streets intact while the flyer is still far away.
        const ahead=target?distance(tile,target.x,target.z):Infinity
        const reserve=Math.min(reach,approach)
        if(mobile){
          if(regional&&!upgrade&&!tile.western)continue
          // Arrival streets are mandatory, even across a long flight.
          // Prefer streets already in view to avoid churn at the boundary.
          const landing=d<=entryRadius||ahead<=entryRadius||tile.required
          const keep=tile.group?60:0
          tile.range=Infinity
          if(landing||d<=reach+keep||ahead<=reserve+keep){
            // At altitude the skyline should win over fittings many
            // storeys below the camera. Keep the landing itself intact.
            const scale=tile.kind==='skyline'?skylineScale:1
            tile.rank=landing?-1:(Math.min(d,ahead+100)-keep)*scale
            candidates.push(tile)
          }else if(tile.group)cold.push(tile)
          continue
        }
        tile.range=Math.min(d<=reach?d:Infinity,ahead<=reserve?ahead+100:Infinity)
        if(tile.group&&d>reach+(tile.near?180:450)&&ahead>reserve+100)cold.push(tile)
      }
      if(mobile){
        candidates.sort((a,b)=>a.rank-b.rank)
        let available=budget
        for(const tile of candidates){
          if(tile.rank===-1||tile.cost<=available){
            available-=tile.cost
            tile.range=tile.rank
          }else if(tile.group)cold.push(tile)
        }
      }
      pump()
    }
    // Nearby departures often invalidate the same town shadow map.
    // Retire small packets together before the sun pass, but spread a
    // long flight or map jump over several frames.
    if(!cold.length)return
    const end=performance.now()+2
    let nodes=0
    do{
      const old=cold.pop()
      retire(old.group)
      old.group=null
      nodes+=old.nodes
    }while(cold.length&&nodes+cold.at(-1).nodes<=768&&performance.now()<end)
  }
  return {start,update,destination}
}
