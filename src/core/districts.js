import * as T from 'three'
import {cityArchive} from './cityArchive.js'
import {localWindrush} from '../survey/windrushPlaces.js'
import {reserveTerrain,streamTerrain} from '../landscape/terrain.js'

// On the loading screen, resume as soon as the worker delivers a packet.
// Once playing, the same generators run within the renderer's frame budget.
async function startup(steps){
  let limit=performance.now()+12
  for(const wait of steps){
    if(wait)await wait
    if(performance.now()>limit){
      await new Promise(resolve=>setTimeout(resolve,0))
      limit=performance.now()+12
    }
  }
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
  const full=new URLSearchParams(location.search).get('world')==='full'
  let regional=localWindrush,upgrade,busy=false,error,target
  let lastX=Infinity,lastZ=Infinity,lastRadius=0,lastRange=0
  const entryRadius=90
  async function start([,x,z],group,builder,plots,streets){
    const lighting={}
    const ground=reserveTerrain(x,z)
    const resources=startup(open('shared')({resources:shared}))
    const western=open('western'),atlas=open(regional?'windrush':'oxford')
    async function state(){
      await startup(western({group,builder,plots,western:true}))
      await startup(atlas({group,builder,plots,lighting}))
    }
    async function nearby(){
      const requests=[]
      for(const [id,record] of (await source.tiles).entries()){
        const tile={...record,id}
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
      await Promise.all(Array.from({length:4},load))
    }
    await Promise.all([ground,resources,state(),nearby()])
    source.initial.clear()
    return lighting
  }
  function priority(tile){
    if(tile.required)return -1
    if(regional&&!tile.western||tile.group)return Infinity
    return tile.range??Infinity
  }
  async function pump(){
    if(busy||error)return
    busy=true
    try{
      for(;;){
        const queue=tiles.filter(tile=>tile.read||priority(tile)<Infinity)
        queue.sort((a,b)=>priority(a)-priority(b))
        let active=queue.filter(tile=>tile.read).length
        for(const tile of queue){
          if(active>=3)break
          if(!tile.read){tile.read=open(tile.id);active++}
        }
        if(upgrade){
          await expand(upgrade.read)
          upgrade.resolve()
          regional=false
          lastX=Infinity
          upgrade=null
          continue
        }
        if(!active)break
        const tile=queue.find(tile=>tile.read)
        const group=new T.Group()
        await install(group,tile.read({group,shared}))
        tile.read=null
        tile.group=group
        tile.required?.resolve()
        tile.required=null
        lastX=Infinity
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
    upgrade={read:open('oxford'),...Promise.withResolvers()}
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
    if(lastRange!==range||Math.hypot(lastX-x,lastZ-z)>=80||Math.abs(lastRadius-radius)>=250){
      lastX=x;lastZ=z;lastRadius=radius;lastRange=range
      cold.length=0
      // Spread the approach over several seconds of full-speed flight.
      // The landing point is ready first, then its surrounding streets.
      const approach=Math.min(1800,Math.max(650,2600-remaining*.2))
      for(const tile of tiles){
        const d=distance(tile,x,z)
        const reach=tile.near?Math.max(480,range*570):radius
        // The destination is a second, temporary centre of interest.
        // Keep the landing streets intact while the flyer is still far away.
        const ahead=target?distance(tile,target.x,target.z):Infinity
        const reserve=Math.min(reach,approach)
        tile.range=Math.min(d<=reach?d:Infinity,ahead<=reserve?ahead+100:Infinity)
        if(tile.group&&d>reach+(tile.near?180:450)&&ahead>reserve+100)cold.push(tile)
      }
      pump()
    }
    // A wider departure ring avoids reloading at tile boundaries. Limit
    // disposal to one district per frame even after a jump across the map.
    const old=cold.pop()
    if(old){
      retire(old.group)
      old.group=null
    }
  }
  return {start,update,destination}
}
