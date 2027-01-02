import {disposeInstanceShape} from './instanceGeometry.js'
import {streetDirectory} from './streetDirectory.js'
import {spatialIndex} from './spatial.js'
import {streamStands} from '../landscape/v2/standPages.js'
import {physicalWorld} from '../world/physical.js'
import {streamTransport} from '../lighting/transportPages.js'
import {streamCover} from '../landscape/cover.js'
import {streamRoads} from '../landscape/roadPages.js'
import * as T from 'three'
import {cityArchive,releaseLibrary} from './cityArchive.js'
import {profile,rasterPath} from '../engine/profile.js'
import {reserveTerrain,streamTerrain} from '../landscape/terrain.js'

// Yield between construction passes while the source viewer builds
// whole districts on the main thread.
export async function startup(steps,budget=12){
  let limit=performance.now()+budget
  for(;;){
    const step=steps.next()
    if(step.done)return step.value
    if(step.value?.then){
      await step.value
      // Waiting for a decoder message has already yielded the main
      // thread. Give the next packet its slice without another timer.
      limit=performance.now()+budget
    }
    if(performance.now()>limit){
      await new Promise(resolve=>setTimeout(resolve,0))
      limit=performance.now()+budget
    }
  }
}

export function retireDistrict(group,detail,shadows){
  group.removeFromParent()
  const nodes=new Set()
  group.traverse(n=>nodes.add(n))
  detail.remove(group,nodes)
  shadows.remove?.(nodes)
  for(const mesh of nodes){
    if(mesh.isInstancedMesh)mesh.dispose()
    // Only attachFixtures creates a per-batch shape. Reading every
    // geometry here would grow unseen foliage just to discard it.
    if(mesh.material?.defines?.FIXTURES&&mesh.geometry.attributes.fixture)disposeInstanceShape(mesh.geometry)
    const map=mesh.userData.lazyTexture&&mesh.material.map
    if(map&&!map.userData.tradePrint)map.dispose()
  }
  for(const asset of group.userData.assets)asset.dispose()
  for(const buffer of group.userData.buffers)buffer.transfer(0)
}

// Maps and the aircraft share one polygon catalogue. Once walking,
// keep installation within a small part of a frame.
let plans,ready=false
export function loadOutlines(){
  if(!import.meta.prebuilt||ready)return
  if(!plans){
    const url=document.getElementById('terrain').asset('outlines.bin')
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

function streamGround(x,z,reserve,reach){
  const cover=streamCover(x,z,reserve,reach)
  const roads=streamRoads(x,z,reserve,reach)
  if(cover&&roads)return Promise.all([cover,roads])
  return cover??roads
}

// Reserve the landing streets first, then work outwards from the camera.
// A single installer owns the detail index. Keep only a few downloads in
// flight so a long trip never queues a whole town ahead of its destination.
export function districts(source,install,retire,failed,prepareHerd){
  const shared={shapes:[],paints:[],textures:[]}
  const herd=[]
  function url(name){
    if(typeof name==='number')return source.packet(tiles[name].packet)
    const key=name==='atlas'?rasterPath(name):name
    return source.asset(key+'.bin').href
  }
  const libraries=new Map()
  function shapes(id){
    let library=libraries.get(id)
    if(!library){
      function release(){
        if(library.users||!profile.compact)return
        releaseLibrary(shared,library)
        libraries.delete(id)
      }
      // Reserve before starting the street download. A neighbouring
      // street may retire while this one still waits for its other pages.
      library={users:0,dispose(){
        if(--library.users||!library.loaded||!profile.compact)return
        if(target?.jump)release()
        else library.timer=setTimeout(release,2500)
      }}
      libraries.set(id,library)
      const read=cityArchive(url('shapes-'+id))
      library.ready=startup(read({resources:shared,library:profile.compact?library:null}),2)
      library.ready.then(()=>{
        library.loaded=true
        // A failed street may have released its reservation mid-download.
        if(!library.users)release()
      },()=>libraries.delete(id))
    }else if(library.timer){
      clearTimeout(library.timer)
      library.timer=null
    }
    library.users++
    return library
  }
  function open(name,onReady){
    const item=packed.get(name)
    if(item){
      packed.delete(name)
      packedSize-=item.size
    }
    return cityArchive(url(name),{
      download:item?.download,libraries:tiles[name]?.libraries?.map(shapes),
      survey:name==='western'||name==='oxford',onReady
    })
  }
  const tiles=[],cold=[]
  // Index short-range carvings separately. A kilometre of distant
  // skyline should not pull in every window on the way to the camera.
  const blocks=spatialIndex(512),fittings=spatialIndex(128),working=new Set()
  const trimReach=400
  function local(x,z,radius,trim=radius){
    blocks.collect(working,x,z,radius)
    fittings.collect(working,x,z,trim)
  }
  // Decoded packets share their ArrayBuffers. Each scene node also owns
  // transforms, bounds, visibility records and renderer state. Leave room
  // for the fixed survey, terrain, shadows and Safari's graphics process.
  // Always leave independent space for distant roofs and walls. Required
  // landing streets can exceed their allowance at a dense junction.
  // The full profile reserves the admitted skyline from the same pool as fittings.
  const {residentBytes:budget,skylineBytes:skylineBudget}=profile
  const view=new T.Frustum(),projection=new T.Matrix4(),bounds=new T.Box3()
  const bearing=new T.Quaternion(),origin=new T.Vector3()
  const recent=new T.Quaternion(),turnRadius=14
  let viewed=-Infinity,sweepingUntil=-Infinity,turnX=Infinity,turnZ=Infinity
  let resident=0,paused=false,lastAspect=0
  const full=new URLSearchParams(location.search).get('world')==='full'
  let physical,scene,started=false
  let busy=false,error,target,exposure
  let lastPlan=0,nextRetry=Infinity,lastLens=0,lastX=Infinity,lastZ=Infinity,lastRadius=0,lastRange=0
  let pivotX=Infinity,pivotZ=Infinity,dropX,dropZ,committed
  // Include a narrow margin for the error in extrapolating the last
  // few metres of an orbit over uneven ground. Release it on arrival.
  const {entryRadius,buildingRadius,retention}=profile,dropMargin=6
  // Protect the same close view during a journey as on first opening.
  // The skyline is cheap to keep around the whole horizon. In central
  // Oxford, the carved walls out to that distance alone exceed a phone's
  // entire skyline allowance, before adding a second landing site.
  function arrival(tile){
    return tile.kind==='skyline'?480:tile.field?160:tile.structure?buildingRadius:entryRadius
  }
  // A map visit needs the same street as a direct link. The normal first
  // frame plan fills the travel radius, including distant desktop detail.
  function landing(height){
    const above=Math.max(0,height-2)
    const street=Math.min(entryRadius,40+above*2)
    const buildings=Math.min(buildingRadius,120+above*10)
    const fields=Math.min(720,160+above*4)
    return tile=>tile.kind==='skyline'?480:tile.field?fields:tile.structure?buildings:street
  }
  // Uncertain gestures only fetch compressed bytes. Use a separate,
  // bounded queue so cancelling a tilt cannot dispose the active street.
  // The normal installer takes ownership of any outstanding download.
  const packed=new Map(),capacity=profile.preloadBytes
  let packedSize=0,reserved=0,fetching=0,expected=[],upcoming=[]
  // Start the layout while the renderer acquires its device. The decoder
  // can fill its bounded page queue without a scene or a graphics context.
  const library=cityArchive(url('shared'),{download:source.shared}),western=open('western')
  const survey=open('oxford'),atlas=open('atlas')
  function fill(){
    while(fetching<(upcoming.length?8:2)&&packedSize<capacity){
      const required=upcoming.length>0
      const tile=required?upcoming.pop():expected.pop()
      if(!tile)break
      if(tile.group||tile.read||packed.has(tile.id))continue
      // Reserve the decoded payload size while the transfer is pending.
      // Skip over large packets when only a little room remains.
      if(packedSize+reserved+tile.bytes>capacity){
        if(required&&tile.bytes<=capacity){
          upcoming.push(tile)
          break
        }
        continue
      }
      reserved+=tile.bytes
      const item={size:0}
      packed.set(tile.id,item)
      fetching++
      item.download=fetch(url(tile.id),{priority:required?'auto':'low',cache:'force-cache'}).then(response=>{
        if(!response.ok)throw Error('Could not preload '+response.url)
        return response.arrayBuffer()
      }).then(bytes=>{
        if(packed.get(tile.id)===item){
          if(packedSize+bytes.byteLength>capacity){packed.delete(tile.id);expected.length=0}
          else{
            item.size=bytes.byteLength
            packedSize+=item.size
          }
        }
        return bytes
      }).catch(()=>{
        if(packed.get(tile.id)===item)packed.delete(tile.id)
        // A speculative failure must not fail a subsequent real visit.
        return null
      }).finally(()=>{
        reserved-=tile.bytes
        fetching--
        fill()
      })
    }
  }
  function anticipate(drop){
    if(drop?.x===dropX&&drop?.z===dropZ)return
    dropX=drop?.x;dropZ=drop?.z
    expected=[]
    if(!drop)return
    for(const [id,item] of packed){
      if(item.size&&distance(tiles[id],drop.x,drop.z)>entryRadius+32){
        packedSize-=item.size
        packed.delete(id)
      }
    }
    const nearby=blocks.collect(new Set(),drop.x,drop.z,entryRadius+dropMargin)
    for(const tile of fittings.collect(nearby,drop.x,drop.z,entryRadius+dropMargin)){
      if(tile.group||tile.read)continue
      const d=distance(tile,drop.x,drop.z)
      if(d>entryRadius+dropMargin)continue
      tile.predicted=d+(tile.kind==='fine'?30:0)
      expected.push(tile)
    }
    expected.sort((a,b)=>b.predicted-a.predicted||a.id-b.id)
    fill()
  }
  async function start(place,group,builder,plots,streets,progress,populate){
    scene=group
    physical=plots.physical=physicalWorld(plots,profile.crowdRadius,(key,state)=>{
      const read=cityArchive(source.asset('physics-'+key+'.bin').href,{survey:true})
      return startup(read({physical:state}),2)
    })
    const lighting={}
    // While the visitor browses the opening map, restore the shared
    // catalogue and survey. Only the chosen street needs a terrain window.
    async function state(){
      await startup(western({group,builder,plots,western:true,physical:{herd}}))
      await startup(survey({group,builder,plots,physical:{herd}}))
    }
    const resources=startup(library({resources:shared}))
    const layout=Promise.all([state(),startup(atlas({lighting}))])
    async function arrive([,x,z,,height=1.7]){
      const inspect=full||(!source.at&&new URLSearchParams(location.search).has('lint'))
      const planting=streamStands(x,z,true)
      const light=streamTransport(x,z,true)
      const surfaces=streamGround(x,z,true,inspect?Infinity:Math.max(1536,height*4))
      const ground=reserveTerrain(x,z,inspect)
      const pavement=layout.then(()=>physical.reserve(x,z,inspect))
      await Promise.all([Promise.all([ground,pavement]).then(populate),nearby(x,z,height,ground),
        planting,surfaces,light,layout.then(()=>prepareHerd?.(herd,x,z))])
    }
    async function nearby(x,z,height,ground){
      const requests=[]
      // At street level start with the immediate blocks and their skyline.
      // The first update fills the normal travel radius, ahead of walking.
      // The full profile can also preload the panorama for elevated viewpoints.
      const radius=landing(height)
      for(const tile of streetDirectory(await source.tiles)){
        tile.id=tiles.length
        tile.near=tile.kind==='near'
        tile.structure=tile.kind==='structure'||tile.kind==='doors'
        tile.field=tile.kind==='field'
        tile.cost=tile.bytes+3072*tile.nodes
        tiles.push(tile)
        const short=tile.kind!=='skyline'&&!tile.field&&tile.reach>0&&tile.reach<=trimReach
        const index=short?fittings:blocks
        index.add(tile,...tile.bounds)
        if(full||distance(tile,x,z)<=radius(tile))requests.push(tile)
      }
      delete source.tiles
      // Start the large painted packets alongside the other streets.
      // Leaving them at the end strands the last download on its own.
      requests.sort((a,b)=>b.bytes-a.bytes)
      for(const tile of requests)working.add(tile)
      // Begin the next transfers while these installers wait on the terrain
      // and shared shapes. Only compressed packets can get ahead of them.
      const width=profile.compact?6:8
      upcoming=requests.slice(width).reverse()
      let next=0,installed=0
      async function load(){
        while(next<requests.length){
          const tile=requests[next++]
          if(upcoming.at(-1)===tile)upcoming.pop()
          const read=open(tile.id)
          fill()
          resident+=tile.cost
          await resources
          await ground
          const district=new T.Group()
          await startup(read({group:district,shared}))
          streets.add(district)
          tile.group=district
          progress(++installed,requests.length)
        }
      }
      await Promise.all(Array.from({length:width},load))
    }
    await Promise.all([layout,resources,Promise.resolve(place).then(arrive)])
    lighting.programs=shared.programs
    lighting.courses=shared.courses
    return lighting
  }
  function priority(tile){
    if(tile.required)return -1
    if(tile.group||tile.retryAfter>lastPlan)return Infinity
    return tile.range===-1?tile.order:tile.range??Infinity
  }
  // Reorder on a route or range change, not after every installed
  // packet. An in-flight tile stays in the queue even after a turn.
  const queue=[]
  let deferred=false,lastOptional=-Infinity
  function plan(){
    queue.length=0
    const moving=target?.pending&&!target.flight
    // Replan at the next deadline even at rest. Forget retries outside
    // the working set instead of pinning old streets on a timer.
    nextRetry=Infinity
    for(const tile of working){
      if(tile.read||tile.required||!moving&&priority(tile)<Infinity)queue.push(tile)
      else if(tile.retryAfter>lastPlan)nextRetry=Math.min(nextRetry,tile.retryAfter)
    }
    queue.sort((a,b)=>priority(a)-priority(b)||a.id-b.id)
    // Keep the wire busy while the small decoder queue installs the
    // current street. Predicted turns never displace a committed landing.
    upcoming=queue.filter(tile=>!tile.read&&(tile.required||tile.range===-1)).reverse()
  }
  function resume(){
    if(!busy)pump(false)
  }
  async function pump(replan=true){
    if(replan)plan()
    if(busy||error)return
    busy=true
    paused=false
    deferred=false
    try{
      for(;;){
        let active=0
        const width=target?.pending?(profile.compact?4:6):profile.compact?2:committed?4:3
        for(const tile of queue)if(tile.read)active++
        for(const tile of queue){
          if(active>=width)break
          if(tile.read)continue
          // A plan describes the final working set. During a large pan,
          // retiring groups still own their buffers. Charge reads before
          // decoding and wait for disposal instead of doubling residency.
          if(cold.length&&resident+tile.cost>budget+skylineBudget){
            paused=true
            break
          }
          resident+=tile.cost
          tile.read=open(tile.id,resume)
          active++
        }
        fill()
        if(!active)break
        // The installer owns a single scene index. Reserve it only once
        // a packet and all its shared shapes are ready. One slow request
        // must not prevent the next street from entering the view.
        const tile=queue.find(tile=>tile.read?.ready)
        if(!tile)break
        // Installing a packet can also repair both shadow maps. While the
        // camera is turning, space out distant arrivals. Required streets
        // and map destinations always go straight through.
        const now=performance.now()
        if(!target&&tile.range>=0&&now<sweepingUntil){
          if(now-lastOptional<100){
            deferred=true
            break
          }
          lastOptional=now
        }
        const group=new T.Group()
        try{
          await install(group,tile.read({group,shared}),exposure?.camera)
        }catch(e){
          // No group is attached until its archive has finished. A single
          // unavailable street must not disable streaming for the journey.
          if(!e.archive||exposure)throw e
          resident-=tile.cost
          tile.read=null
          if(tile.required||Number.isFinite(tile.range)){
            console.warn('Could not load street',tile.id,e)
            tile.failures=(tile.failures??0)+1
            tile.retryAfter=tile.failures<=3?performance.now()+5000*2**(tile.failures-1):Infinity
            nextRetry=Math.min(nextRetry,tile.retryAfter)
          }
          queue.splice(queue.indexOf(tile),1)
          tile.required?.resolve(false)
          tile.required=null
          continue
        }
        queue.splice(queue.indexOf(tile),1)
        tile.read=null
        tile.group=group
        tile.failures=tile.retryAfter=0
        tile.required?.resolve()
        tile.required=null
        // The plan already charged this packet to the budget. Revisit it
        // only if we moved out of range while the request was in flight.
        if(!Number.isFinite(tile.range))lastX=Infinity
      }
    }catch(e){
      error=e
      failed(e)
      for(const tile of tiles)tile.required?.resolve(false)
    }finally{
      busy=false
      if(exposure&&(error||!queue.length))exposure.resolve()
    }
  }
  // A still camera gets the same street selection as a stationary visitor.
  // There is no frame loop to finish retiring a previous view or to tell the
  // photographer that the last admitted packet has finished installing.
  async function inspect(camera,height,range){
    const {x,z}=camera.position
    if(error)throw error
    const ground=Promise.all([streamStands(x,z,true),streamTransport(x,z,true),
      streamGround(x,z,true,Math.max(2048,height*4))])
    lastX=Infinity
    exposure={camera,...Promise.withResolvers()}
    try{
      update(x,z,height,range,false,camera)
      while(cold.length)retireCold()
      await Promise.all([ground,exposure.promise])
      if(error)throw error
    }finally{
      exposure=null
    }
  }
  function destination([,x,z,,height=1.7],flight){
    // A second selection can return to the previous street before the
    // departure queue has emptied. Reconsider all survivors at the new eye.
    cold.length=0
    const jump=profile.compact&&!flight&&!full&&Math.hypot(origin.x-x,origin.z-z)>2*buildingRadius
    const trip=target={x,z,flight,jump}
    const radius=flight?arrival:landing(height)
    const tripFailed=error=>target===trip?failed(error):false
    lastX=Infinity
    const waiting=[],crossing=new Set()
    const survey=physical.reserve(x,z)
    if(survey)waiting.push(survey.catch(tripFailed))
    const cattle=prepareHerd?.(herd,x,z)
    if(cattle)waiting.push(cattle.catch(tripFailed))
    const trees=streamStands(x,z,true)
    if(trees)waiting.push(trees.catch(tripFailed))
    const lighting=streamTransport(x,z,true)
    if(lighting)waiting.push(lighting.catch(tripFailed))
    const cover=streamGround(x,z,true,full?Infinity:Math.max(1536,height*4))
    if(cover)waiting.push(cover.catch(tripFailed))
    const ground=reserveTerrain(x,z)
    if(ground)waiting.push(ground.catch(tripFailed))
    for(const tile of tiles){
      if(tile.group||distance(tile,x,z)>radius(tile)){
        // A superseded map jump must not pin a second destination.
        if(tile.required){tile.required.resolve(false);tile.required=null}
        continue
      }
      if(error)return Promise.resolve(false)
      working.add(tile)
      // Hold common pages across a jump. We retire the departure before
      // opening most of the destination packets, two at a time.
      if(jump&&tile.libraries)for(const id of tile.libraries){
        const page=libraries.get(id)
        if(page&&!crossing.has(page))crossing.add(shapes(id))
      }
      tile.required??=Promise.withResolvers()
      waiting.push(tile.required.promise)
    }
    if(!waiting.length)return null
    trip.pending=true
    // A distant place selection can hold the last presented frame. Release
    // the departure streets before decoding a second dense neighbourhood.
    // A flight still needs both ends and all the views in between.
    if(jump){
      for(const tile of working){
        tile.range=Infinity
        if(tile.group&&distance(tile,x,z)>arrival(tile)+retention)cold.push(tile)
      }
    }
    pump()
    return Promise.all(waiting).then(results=>{
      trip.pending=false
      const ready=!results.includes(false)
      if(!ready&&target===trip){target=null;lastX=Infinity}
      return ready
    }).finally(()=>{
      for(const page of crossing)page.dispose()
    })
  }
  function update(x,z,height,range,travelling,camera,pivot,drop){
    const remaining=target?Math.hypot((pivot?.x??x)-target.x,(pivot?.z??z)-target.z):Infinity
    // A nearby jump can still be waiting for its last packet. Releasing
    // the completed half early can evict it before the visit resumes.
    if(target&&(target.flight?!travelling:!target.pending&&remaining<150)){
      target=null
      lastX=Infinity
    }
    // A low orbit reserves one street-detail budget at the eye. Keep
    // the far end of the sightline for terrain and skyline only.
    physical.update(x,z)
    streamStands(x,z)
    streamTransport(x,z)
    if(full){streamGround(x,z,false,Infinity);streamTerrain(x,z,target);return}
    if(target||drop&&!drop.committed&&Math.hypot(x-drop.x,z-drop.z)<12)drop=null
    anticipate(drop?.committed?null:drop)
    // Transfer the detail ring once instead of streaming every street
    // between the elevated eye and the predicted landing.
    if(drop?.committed){
      pivot??={x,z}
      x=drop.x;z=drop.z
    }
    const distant=pivot&&Math.hypot(x-pivot.x,z-pivot.z)>entryRadius?pivot:null
    // Fog uses forward depth. Include the corners of the previous
    // frame plus one travel margin before a clearer view opens.
    const lensMatrix=camera.projectionMatrix.elements
    const diagonal=Math.hypot(1,1/lensMatrix[0],1/lensMatrix[5])
    const reach=started?Math.min(camera.far,2.65/scene.fog.density)*diagonal:0
    started=true
    streamGround(x,z,false,Math.max(2048,reach+Math.abs(height)+512))
    streamTerrain(x,z,target??distant)
    const radius=Math.max(1800,Math.abs(height)*4)
    const skylineRadius=Math.max(radius,Math.min(4800,1800*range+Math.abs(height)))
    // Field silhouettes follow the square-root landscape scale in detail.
    // Keep a finite working set on high flights, even at full capacity.
    const fieldRadius=Math.min(3200,Math.max(1800,2200*Math.sqrt(range)+Math.abs(height)))
    // Carvings have their own packets. Reserve enough distance for the
    // authored cutoff, the offset orbit eye and a full planning interval.
    const lens=Math.ceil(10*.58/Math.tan(camera.fov*Math.PI/360))/10
    const dx=x-lastX,dz=z-lastZ,travel=Math.hypot(dx,dz)
    const shifted=distant?Math.hypot(distant.x-pivotX,distant.z-pivotZ)>=64:pivotX!==Infinity
    // A tight orbit can reverse before a newly favoured street even
    // arrives. Reserve the entire near circle around the pivot below.
    // During a rapid turn keep the same distant priorities, then rank
    // the final direction as soon as the gesture slows. Detail and
    // occlusion still follow the camera on every frame.
    const now=performance.now(),idle=now-lastPlan>200
    const orbit=pivot?Math.hypot(x-pivot.x,z-pivot.z):Infinity
    const tight=orbit<=turnRadius&&Math.abs(height)<100&&!target&&!drop
    const covered=tight&&Math.hypot(x-turnX,z-turnZ)<=turnRadius
    const dt=now-viewed
    // Quaternion dot is the cosine of the half-angle. A quarter turn
    // per second is fast enough to cross several streets in one read.
    if(tight&&dt>0&&dt<100&&Math.abs(recent.dot(camera.quaternion))<Math.cos(dt*Math.PI/4000))
      sweepingUntil=now+80
    recent.copy(camera.quaternion)
    viewed=now
    // On a phone keep the street centred on the eye. Its retention
    // margin covers a short drag, without pinning another ring of tiles.
    // After a larger turn admit the newly visible skyline even mid-drag.
    const sweeping=covered&&now<sweepingUntil&&(!profile.compact||Math.abs(bearing.dot(camera.quaternion))>.94)
    const settle=pivot&&travel>.01&&idle&&!sweeping
    // Keep a moving street plan inside the existing 32 m retention
    // margin. Re-ranking every few steps also retires shadow casters.
    const stride=idle?(pivot?4:8):64
    const rotated=lastAspect!==camera.aspect||tight&&!covered||!sweeping&&(
      Math.abs(bearing.dot(camera.quaternion))<(!profile.compact&&idle?.99995:.992)||
      !profile.compact&&camera.position.distanceToSquared(origin)>stride*stride)
    if(now>=nextRetry||rotated||settle||committed!==!!drop?.committed||shifted||lastLens!==lens||lastRange!==range||travel>=(profile.compact?14:48)||Math.abs(lastRadius-radius)>=250){
      // Give walking, carriage and flight approaches a runway before
      // crossing the mandatory ring. Never extrapolate a map jump.
      const lead=!settle&&!drop?.committed&&!committed&&travel>=4&&travel<180?Math.min(64/travel,3000/Math.max(1,now-lastPlan)):0
      const nextX=lead?x+dx*lead:x,nextZ=lead?z+dz*lead:z
      committed=!!drop?.committed
      pivotX=distant?.x??Infinity;pivotZ=distant?.z??Infinity
      turnX=tight?pivot.x:Infinity
      turnZ=tight?pivot.z:Infinity
      lastPlan=now
      lastX=x;lastZ=z;lastRadius=radius;lastRange=range;lastLens=lens
      cold.length=0
      camera.updateMatrixWorld()
      projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
      view.setFromProjectionMatrix(projection)
      bearing.copy(camera.quaternion)
      origin.copy(camera.position)
      lastAspect=camera.aspect
      // Spread the approach over several seconds of full-speed flight.
      // The landing point is ready first, then its surrounding streets.
      const approach=profile.compact?Math.min(720,Math.max(entryRadius,900-remaining*.4))
        :Math.min(1800,Math.max(650,2600-remaining*.2))
      // Order the mandatory set independently of admission. A drop may
      // expose dozens of packets at once. Start at the visible street,
      // then fill in the sides and finally the shortest-range carvings.
      const look=distant?32/Math.hypot(x-pivot.x,z-pivot.z):0
      const frontX=look?x+(pivot.x-x)*look:x,frontZ=look?z+(pivot.z-z)*look:z
      const candidates=[]
      const detail=profile.compact?Math.max(150,range*230):Math.max(480,range*570)
      const skylineScale=Math.min(.25,160/Math.max(1,Math.abs(height)))
      // Keep previous residents and reads until the exact admission pass
      // has retired them. Include the maximum 64 m look ahead for arrivals.
      const extent=Math.max(skylineRadius,fieldRadius,detail)+64
      const trim=Math.max(buildingRadius+dropMargin,Math.min(radius,trimReach*range*lens+Math.abs(height)+180))+64
      local(x,z,extent,trim)
      if(distant)local(distant.x,distant.z,extent,trim)
      if(target)local(target.x,target.z,Math.max(480,approach)+64)
      for(const tile of working){
        const skyline=tile.kind==='skyline'
        const background=distant&&(skyline||tile.structure||tile.field)?distance(tile,distant.x,distant.z):Infinity
        const d=Math.min(distance(tile,x,z),background+entryRadius)
        const reach=skyline?skylineRadius:tile.field?fieldRadius:tile.reach?Math.min(radius,tile.reach*range*lens+Math.abs(height)+180)
          :tile.near?detail:radius
        // The destination is a second, temporary centre of interest.
        // Keep the landing streets intact while the flyer is still far away.
        const ahead=target?distance(tile,target.x,target.z):Infinity
        const reserve=Math.min(reach,approach)
        const shell=skyline||tile.structure
        const approachDistance=lead&&d<=reach+64?Math.min(d,distance(tile,nextX,nextZ)):d
        const margin=committed&&!shell?dropMargin:0
        // On a phone use the predicted runway to order optional reads.
        // Pinning both ends of it can double the live street footprint.
        const landingRadius=arrival(tile)
        const landing=(profile.compact?d:approachDistance)<=landingRadius+margin||ahead<=landingRadius||tile.required||
          !profile.compact&&tight&&distance(tile,turnX,turnZ)<=landingRadius+turnRadius
        const keep=tile.group||tile.read?retention:0
        tile.range=Infinity
        if(!landing&&d>reach+keep&&ahead>reserve+keep){
          if(tile.group)cold.push(tile)
          continue
        }
        if(landing){
          const near=Math.min(distance(tile,frontX,frontZ),ahead)
          const trim=tile.kind==='fine'||tile.kind==='ornament'&&tile.reach<130
          tile.order=-1+Math.min(.99,(near+(trim?24:0))/640)
          tile.rank=-1
        }else{
          let rank=Math.min(approachDistance,ahead+100)-keep
          if(profile.compact||!shell){
            const [l,t,r,b]=tile.bounds
            bounds.min.set(l,-100,t)
            bounds.max.set(r,300,b)
            const visible=view.intersectsBox(bounds)
            if(profile.compact){
              // Keep the street shadow and an apron for turns. At ground
              // level the rest of the city behind the eye need not fill
              // both caches while a second neighbourhood is arriving.
              if(range<=1&&!visible&&ahead>reserve&&d>140+keep&&
                !view.intersectsBox(bounds.expandByScalar(48+keep))){
                if(tile.group)cold.push(tile)
                continue
              }
              // A turn alone shouldn't evict a closer resident street
              // for a more distant one just coming into view.
              if(!visible)rank+=retention
            }else{
              // The orbit radius is not a fitting's draw range. Compare
              // the actual eye against a conservative vertical extrusion.
              // Never apply a trim cutoff to a mixed street packet.
              const trim=tile.near||tile.kind==='fine'||tile.kind==='ornament'
              if(trim&&ahead>reserve&&bounds.distanceToPoint(origin)>(tile.reach??380)*range*lens+96+keep){
                if(tile.group)cold.push(tile)
                continue
              }
              // Fill the view first. Keep an apron for turns and shadow casters.
              const turning=!visible&&(d<=240+keep||view.intersectsBox(bounds.expandByScalar(48+keep)))
              if(!visible&&!turning&&trim&&ahead>reserve){
                if(tile.group)cold.push(tile)
                continue
              }
              // Separate tiers by more than the map span, even at maximum zoom.
              rank=(visible?0:turning?100000:200000)+rank*(trim?1:.55)
            }
          }
          // Fill a visible hillside before optional fittings. Fields pay
          // the normal street charge, never the reserved city skyline.
          tile.rank=Math.max(0,rank)*(shell?skylineScale:tile.field?.5:1)
        }
        candidates.push(tile)
      }
      candidates.sort((a,b)=>a.rank-b.rank||a.id-b.id)
      let available=budget,horizon=skylineBudget
      // Debit mandatory arrivals before considering discretionary reads,
      // even if the eye and a remote destination overlap dense streets.
      for(const tile of candidates){
        const skyline=tile.kind==='skyline'||tile.structure
        if(!profile.compact&&skyline||tile.rank===-1){
          tile.range=tile.rank
          if(profile.compact&&skyline)horizon-=tile.cost
          else available-=tile.cost
        }
      }
      for(const tile of candidates){
        if(tile.range!==Infinity)continue
        const skyline=tile.kind==='skyline'||tile.structure
        if(tile.cost<=(skyline?horizon:available)){
          if(skyline)horizon-=tile.cost
          else available-=tile.cost
          tile.range=tile.rank
        }else if(tile.group)cold.push(tile)
      }
      for(const tile of working){
        if(!tile.group&&!tile.read&&!tile.required&&!Number.isFinite(tile.range)){
          tile.failures=tile.retryAfter=0
          working.delete(tile)
        }
      }
      // A cancelled orbit can otherwise keep an entire street download
      // through the following drive. Let the installer claim active ones.
      if(!drop||drop.committed)for(const [id,item] of packed){
        if(tiles[id].required||Number.isFinite(tiles[id].range))continue
        packedSize-=item.size
        packed.delete(id)
      }
      cold.sort((a,b)=>a.id-b.id)
      pump()
    }
    if(deferred&&(now>=sweepingUntil||now-lastOptional>=100))pump(false)
    retireCold()
  }
  function retireCold(){
    // Nearby departures often invalidate the same town shadow map.
    // Retire small packets together before the sun pass, but spread a
    // long flight or map jump over several frames.
    if(!cold.length)return
    const end=performance.now()+2
    let nodes=0
    do{
      const old=cold.pop()
      retire(old.group)
      resident-=old.cost
      old.group=null
      nodes+=old.nodes
    }while(cold.length&&nodes+cold.at(-1).nodes<=768&&performance.now()<end)
    if(paused&&!busy)pump(false)
  }
  function reserveEye(x,z){
    return Promise.all([physical.reserve(x,z),reserveTerrain(x,z)])
  }
  return {start,update,destination,reserveEye,inspect,retireCold,get jumping(){return target?.jump&&target.pending}}
}
