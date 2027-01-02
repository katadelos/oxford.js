import * as T from 'three'
import {heightAt} from '../landscape/terrain.js'
import {localAtlas} from './transportPages.js'
import {irradianceWorker} from './localIrradiance.js'
import {profile} from '../engine/profile.js'

// Keep a worker-side copy only for the current neighbourhood. Include the
// short-lived fine batches when they arrive, irrespective of the direction
// of view. Mesh transforms and paint are immutable until district eviction.
function geometry(mesh){
  const {geometry:shape,material,userData:meta,instanceColor:tint}=mesh
  const flags=material.defines
  const plate=!!flags?.SHOP_PLATE
  if(meta.field||meta.plant||meta.shimmer||!plate&&(material.transparent||!material.depthWrite)||
    flags?.PANE||flags?.LEADED_GLASS||flags?.BOND===-.25)return
  const matrix=mesh.matrixWorld.elements
  if(!mesh.isInstancedMesh){
    const {index,attributes:{position,color}}=shape
    if(!index||!position?.array.length||!material.isMeshLambertMaterial)return
    if(!color&&!plate&&!flags?.QUARRY_FLOOR&&!flags?.PAVING)return
    // Send the indexed columns once. Expanding each triangle and
    // transforming it on the main thread delays a turn into a new street.
    const positions=position.array.slice()
    if(!meta.level){
      const point=new T.Vector3()
      for(let i=0;i<positions.length;i+=3){
        point.fromArray(positions,i).applyMatrix4(mesh.matrixWorld)
        positions[i+1]+=heightAt(point.x,point.z)
      }
    }
    if(plate)return {matrix,positions,indices:index.array.slice(),plate}
    return {matrix,positions,indices:index.array.slice(),colours:color?.array.slice(),palette:color?.palette?.slice(),
      uniform:color?undefined:material.color.toArray(),scale:color?.normalized?1/255:1}
  }
  const cylinder=shape.type==='CylinderGeometry',sphere=shape.type==='SphereGeometry'
  const fixed=mesh.fixedFittings
  if(!tint||!mesh.instanceMatrix?.array.length||!(flags?.BOX||meta.rigidBox||cylinder||sphere||fixed))return
  // The compiled ball is the unit sphere; only cylinders carry a
  // per-shape radius (including a taper) in the archive.
  const diameter=cylinder?2*Math.max(shape.parameters.radiusTop,shape.parameters.radiusBottom):sphere?2:1
  if(fixed){
    const poses=new Float32Array(16*fixed.length),colours=new Float32Array(3*fixed.length)
    for(let i=0;i<fixed.length;i++){
      fixed[i].local.toArray(poses,16*i)
      fixed[i].tint.toArray(colours,3*i)
    }
    return {matrix,stride:16,poses,cylinder,sphere,diameter,colours,scale:1}
  }
  const {array,itemSize:stride}=mesh.instanceMatrix
  const poses=array.slice()
  if(!meta.level){
    const point=new T.Vector3()
    for(let i=3*stride/4;i<poses.length;i+=stride){
      point.fromArray(poses,i).applyMatrix4(mesh.matrixWorld)
      poses[i+1]+=heightAt(point.x,point.z)
    }
  }
  return {matrix,stride,poses,cylinder,sphere,diameter,colours:tint.array.slice(),scale:tint.normalized?1/255:1,
    finishes:mesh.finishes?.slice()}
}

export function localTransport(air){
  const origin=new T.Vector4(0,0,0,0)
  air.localOrigin={value:origin}
  const centre=new T.Vector3(Infinity,0,0),sun=new T.Vector3()
  let worker,working=false,dirty=true,serial=0,chunks=new Map(),count=0,ready,recycle,revision=0
  // The walking volume shares storage with the streamed strips. At rest
  // its last solution is still here awaiting reuse by the worker.
  localAtlas.restore=()=>{
    if(recycle&&origin.w)localAtlas.write(recycle)
    else{origin.w=0;sun.x=Infinity}
  }
  // At driving speed a phone can leave the 3.25 m refresh radius before
  // the worker has solved one volume. The previous solution fades into
  // the baked street lighting at its edges. Resume when the eye settles.
  const sample=new T.Vector3(Infinity,0,0)
  let sampled,settle=0,complete
  function travelling(eye,speed){
    const now=performance.now(),distance=sample.distanceToSquared(eye)
    // A long frame caps the car's simulated step at 250 ms. Measured
    // against wall time this looks like a stop and restarts the worker.
    if(speed>3.25||distance>=1){
      if(speed>3.25||sampled!==undefined&&distance>((now-sampled)*.00325)**2)settle=now+500
      sample.copy(eye)
      sampled=now
    }
    return now<settle
  }
  function release(){
    worker.onmessage=null
    worker.terminate()
    worker=ready=recycle=undefined
    working=false
    complete?.()
    complete=null
    chunks.clear()
    count=0
    dirty=true
    centre.x=Infinity
  }
  addEventListener('pagehide',event=>{
    if(!event.persisted)worker?.terminate()
  })
  function start(){
    const url=URL.createObjectURL(new Blob(['(',irradianceWorker.toString(),')()'],{type:'text/javascript'}))
    worker=new Worker(url)
    URL.revokeObjectURL(url)
    worker.onmessage=({data})=>{
      ready=data
      working=false
      complete?.()
      complete=null
    }
    worker.onerror=event=>{
      const fail=complete
      complete=null
      release()
      fail?.(new Error(event.message))
    }
  }
  function update(eye,nearby,speed){
    if(!localAtlas.write)return
    if(profile.compact&&speed!==null&&travelling(eye,speed)){
      if(worker)release()
      return
    }
    const {fittings}=nearby
    if(fittings&&revision!==fittings.revision){
      revision=fittings.revision
      dirty=true
    }
    const dir=air.sunDir.value
    const dx=eye.x-centre.x,dz=eye.z-centre.z
    const distance=Math.max(Math.abs(dx),Math.abs(dz))
    const moved=distance>3.25||Math.abs(eye.y-centre.y)>1.45
    if(ready){
      if(distance<8&&Math.abs(eye.y-centre.y)<4){
        localAtlas.write(ready)
        origin.set(centre.x-12,centre.y-3,centre.z-12,1)
      }
      recycle=ready
      ready=null
    }
    if(working||!dirty&&!moved&&sun.distanceToSquared(dir)<.0009)return
    if(eye.y>heightAt(eye.x,eye.z)+45)return
    const packets=[],transfers=[],active=[]
    if(moved||dirty){
      if(moved)centre.set(Math.round(eye.x),Math.round(eye.y),Math.round(eye.z))
      const next=new Map()
      function visit(mesh,low,high){
        if(next.has(mesh)||high<centre.y-3||low>centre.y+13)return
        let id=chunks.get(mesh)
        if(id===undefined){
          const chunk=geometry(mesh)
          id=chunk?++serial:0
          if(chunk){
            packets.push([id,chunk])
            for(const value of Object.values(chunk))if(ArrayBuffer.isView(value))transfers.push(value.buffer)
          }
        }
        if(id)active.push(id)
        next.set(mesh,id)
      }
      nearby(centre.x,centre.z,23,visit)
      if(fittings)for(const [group,box] of fittings.rooms){
        if(box.distanceToPoint(centre)>23)continue
        for(const mesh of group.children)if(mesh.fixedFittings)visit(mesh,box.min.y,box.max.y)
      }
      chunks=next
      // Cell changes outside the useful solids (foliage, notices or
      // distant windows) do not require another upload of an identical volume.
      dirty=moved||packets.length>0||count!==active.length
      count=active.length
    }
    if(!count){
      dirty=false
      origin.w=0
      sun.copy(dir)
      if(worker){worker.terminate();worker=null}
      return
    }
    if(!dirty&&sun.distanceToSquared(dir)<.0009)return
    if(!worker)start()
    sun.copy(dir)
    if(recycle)transfers.push(recycle.buffer)
    worker.postMessage({packets,active,measure:dirty,centre,sun,recycle},transfers)
    recycle=null
    working=true
    dirty=false
  }
  function invalidate({center,radius}){
    if((centre.x-center.x)**2+(centre.z-center.z)**2<(23+radius)**2)dirty=true
  }
  // A still camera may arrive while the previous eye is being solved.
  // Consume that result, then re-evaluate the current eye and sky.
  async function settleAt(eye,nearby){
    update(eye,nearby,null)
    while(working){
      await new Promise((resolve,reject)=>{complete=error=>error?reject(error):resolve()})
      update(eye,nearby,null)
    }
  }
  return {update,invalidate,settleAt}
}
