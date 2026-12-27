import {Vector3} from 'three'
import {doorAccess} from '../src/activity/doorAccess.js'
import {doorStride} from '../src/activity/doors.js'

// A door may arrive ahead of its surrounding pavement. Resolve the path
// against the complete survey and carry the station with the hinge.
export function resolveDoorAccess(doors,graph,clear){
  const resolve=doorAccess(graph,clear),normal=new Vector3()
  for(const door of doors){
    normal.set(door.s,0,door.c).normalize()
    door.accessId=door.color.walkThrough?-1:resolve(door.x,door.z,normal.x,normal.z)
  }
}

// Anchors in world metres survive district reparenting and layout changes.
// Keep a single physical door page for both detail profiles.
export function* doorPages(doors,western){
  const cells=new Map()
  for(const door of doors){
    const key=Math.floor(door.x/192)+','+Math.floor(door.z/192)
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push(door)
  }
  for(const list of cells.values()){
    const styles=[],keys=new Map(),poses=new Float64Array(list.length*doorStride)
    let west=Infinity,north=Infinity,east=-Infinity,south=-Infinity,i=0
    // Keep neighbouring anchors of one style consecutive for the instance writer.
    list.sort((a,b)=>Math.floor(a.x/32)-Math.floor(b.x/32)||Math.floor(a.z/32)-Math.floor(b.z/32))
    for(const {x,y,z,s,c,w,h,color,accessId} of list){
      const id=JSON.stringify(color)
      if(!keys.has(id)){keys.set(id,styles.length);styles.push(color)}
      if(!import.meta.windrushOnly&&!Number.isInteger(accessId))throw Error('Unresolved door approach')
      poses.set([x,y,z,s,c,w,h,keys.get(id),import.meta.windrushOnly?-1:accessId],i)
      i+=doorStride
      west=Math.min(west,x-w);north=Math.min(north,z-w)
      east=Math.max(east,x+w);south=Math.max(south,z+w)
    }
    yield {poses,styles,tile:{bounds:[west,north,east,south],kind:'doors',western,reach:380,
      bytes:poses.byteLength+list.length*240,nodes:styles.length}}
  }
}
