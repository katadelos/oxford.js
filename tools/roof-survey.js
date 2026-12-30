// Measure the compiler's placement rows while they still have their survey
// frames. Simulation does not need the drawn streets, materials or LOD meshes.
import {Matrix4} from 'three'
import {heightAt} from '../src/landscape/terrain.js'
import {survey,axis} from './survey-units.js'

// Seven signed words per footprint: centre in survey millimetres, bearing
// in millionths, half extents and absolute top in millimetres.
const chunks=[]
let chunk=new Int32Array(7*32768),at=0
export function roofSurvey(){
  return new Blob([...chunks,chunk.subarray(0,at)])
}

function extreme(a,b,x,y,z){
  return x*(x<0?a.x:b.x)+y*(y<0?a.y:b.y)+z*(z<0?a.z:b.z)
}

// A street installs each parent frame on first use. Retain that depth-first
// order for equal-height roofs, including staggered returns on one frame.
function* placements(items,root){
  const tree=[],groups=new Map([[root,tree]])
  function children(parent){
    if(!groups.has(parent)){
      const group=[]
      children(parent.parent).push(group)
      groups.set(parent,group)
    }
    return groups.get(parent)
  }
  for(const {o,animal} of items)if(!animal)children(o.parent).push(o)
  yield* tree.flat(Infinity)
}

export function measureRoofs(items,root){
  const rows=[],matrix=new Matrix4()
  for(const o of placements(items,root))o.traverse(mesh=>{
    if(!mesh.isInstancedMesh||mesh.userData.rollingStock)return
    const {level,levels,plant}=mesh.userData
    const end=levels?.findLast(l=>l.range>=800)?.count??(plant&&mesh.name==='Tree crowns'?mesh.count:0)
    if(!end)return
    if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox()
    const {min,max}=mesh.geometry.boundingBox
    for(let i=0;i<end;i++){
      mesh.getMatrixAt(i,matrix)
      const m=matrix.premultiply(mesh.matrixWorld).elements,x=m[12],z=m[14]
      const ground=heightAt(x,z),top=m[13]+extreme(min,max,m[1],m[5],m[9])+(level?0:ground)
      if(top<ground+.65)continue
      const yaw=Math.atan2(m[2],m[0]),c=Math.cos(yaw),s=Math.sin(yaw)
      const ax=c*m[0]+s*m[2],ay=c*m[4]+s*m[6],az=c*m[8]+s*m[10]
      const bx=c*m[2]-s*m[0],by=c*m[6]-s*m[4],bz=c*m[10]-s*m[8]
      const lo=extreme(max,min,ax,ay,az),back=extreme(max,min,bx,by,bz)
      const w=(extreme(min,max,ax,ay,az)-lo)/2,d=(extreme(min,max,bx,by,bz)-back)/2
      const a=x+c*(lo+w)-s*(back+d),b=z+s*(lo+w)+c*(back+d)
      rows.push([...survey(a,b),...axis(c,s),Math.ceil(1000*w),Math.ceil(1000*d),Math.ceil(top*1000)])
    }
  })
  rows.sort((a,b)=>b[6]-a[6])
  for(const row of rows){
    if(at===chunk.length){
      chunks.push(chunk)
      chunk=new Int32Array(chunk.length)
      at=0
    }
    chunk.set(row,at)
    at+=7
  }
}
