import {spatialIndex} from '../core/spatial.js'
import {addObstacles,siteBlocks,yardBlocks} from './obstacles.js'

// Keep paving and planting obstacles resident after the meshes retire.
export function physicalWorld(plots,reach,read){
  // One planning interval for movement and one for the path search
  // beyond the furthest walker, including the adjoining 12 m triangles.
  const interval=24,landing=reach+2*interval
  const cells=spatialIndex(512)
  let western
  function register(directory){
    for(const page of directory){
      if(page.key==='western')western=page
      cells.add(page,...page.bounds)
    }
    lastX=undefined
  }
  let lastX,lastZ,lastTime
  function load(page){
    const state={}
    return read(page.key,state).then(()=>{
      if(state.sites)addObstacles(siteBlocks,state.sites,page===western)
      if(state.yards)addObstacles(yardBlocks,state.yards,page===western)
      plots.index.install(state.panels,state.order)
      page.ready=true
      // Only missing pages can block motion. Installed surveys stay resident.
      cells.remove(page,...page.bounds)
    }).catch(error=>{
      page.pending=null
      page.retry=performance.now()+2000
      lastX=undefined
      throw error
    })
  }
  function reserve(x,z,includeWest=false,speed){
    const radius=Math.min(640,landing+(speed??0)*5)
    const pending=[]
    // Full-world inspections use the valley
    // immediately, even when the opening camera looks in from outside.
    if(includeWest&&western&&!western.ready)pending.push(western.pending??=load(western))
    for(const page of cells.collect(new Set(),x,z,radius)){
      if(includeWest&&page===western)continue
      const [l,t,r,b]=page.bounds
      if(Math.hypot(Math.max(l-x,x-r,0),Math.max(t-z,z-b,0))>radius)continue
      if(speed!==undefined&&page.retry>performance.now()){lastX=undefined;continue}
      pending.push(page.pending??=load(page))
    }
    if(pending.length)return Promise.all(pending)
  }
  function update(x,z){
    const distance=Math.hypot(x-lastX,z-lastZ)
    if(distance<interval)return
    // A map jump already reserved its landing streets. Only estimate
    // speed for continuous movement, including carriages and flight.
    const now=performance.now()
    const speed=distance<180?distance*1000/Math.max(1,now-lastTime):0
    lastX=x;lastZ=z;lastTime=now
    reserve(x,z,false,speed)?.catch(error=>console.warn('Physical survey unavailable',error))
  }
  return {register,reserve,update}
}
