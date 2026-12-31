import {queries} from '../core/inspection.js'
import * as T from 'three'
import {doorLeaf,doorPlate,openLeaf} from '../architecture/doorLeaf.js'

let doorMaterial
export function leafMaterial(){
  if(doorMaterial)return doorMaterial
  const material=new T.MeshLambertMaterial({vertexColors:true})
  material.defines={DOOR:1}
  doorMaterial=material
  return material
}

const entries=[]
export function registerDoor(parent,door){
  if(!queries)entries.push({parent,door})
}

// The district tree can be repartitioned after packing. Preserve hinge
// positions in world coordinates, independent of the original parent.
export function doorLayout(group){
  const layout=[]
  for(const {parent,door} of entries){
    let root=parent
    while(root&&root!==group)root=root.parent
    if(!root)continue
    parent.updateWorldMatrix(true,false)
    const {x,y,z}=new T.Vector3(door.x,door.y,door.z).applyMatrix4(parent.matrixWorld)
    const n=new T.Vector3(door.s,0,door.c).transformDirection(parent.matrixWorld)
    const {w,h,color}=door
    layout.push({x,y,z,s:n.x,c:n.z,w,h,color:{door:color.door,kind:color.kind,walkThrough:color.walkThrough}})
  }
  return layout
}

// The compiler writes world-space poses at the threshold. Only the leaf
// and its glass turn inward. The simulation uses the original approach.
export const doorStride=9
export function pageDoors(poses,styles,add){
  const groups=new Map(),types=new Map(),material=leafMaterial()
  const matrix=new T.Matrix4(),colour=new T.Color()
  for(let i=0;i<poses.length;i+=doorStride){
    const origin=new T.Vector3(poses[i],poses[i+1]-poses[i+6]/2,poses[i+2])
    const normal=new T.Vector3(poses[i+3],0,poses[i+4])
    const door={w:poses[i+5],h:poses[i+6],color:styles[poses[i+7]]}
    const {kind}=door.color
    const right=door.color.walkThrough==='right',shape=right?kind+'/right':kind
    if(!types.has(shape))types.set(shape,{kind,right,count:0})
    const style=types.get(shape)
    style.count++
    const key=shape+'/'+Math.floor(origin.x/32)+'/'+Math.floor(origin.z/32)
    if(!groups.has(key))groups.set(key,{style,doors:[]})
    groups.get(key).doors.push({origin,normal,door})
  }
  // A street keeps its own visibility bounds and detail band, but all
  // streets of a style share one backing store. Only visible rows need
  // slots in the renderer's near and distant instance buffers.
  for(const style of types.values()){
    const {kind,right,count}=style
    const leaves=style.leaves=new T.InstancedMesh(doorLeaf(kind,right),material,count)
    leaves.geometry.computeBoundingSphere()
    leaves.doorRows=[]
    leaves.userData.level=true
    leaves.userData.levels=[{range:380,count}]
    leaves.receiveShadow=true
    style.next=0
    add(leaves)
    if(kind==='clear'){
      const plate=style.plate=doorPlate(count)
      plate.instanceMatrix=leaves.instanceMatrix
      add(plate)
    }
  }
  const leaf=new T.Sphere()
  for(const {style,doors} of groups.values()){
    const {leaves,next:first}=style
    const end=style.next=first+doors.length
    const row={first,end,sphere:new T.Sphere()}
    let low=Infinity,high=-Infinity,radius=0,reach=0
    for(let i=first;i<end;i++){
      const {origin,normal,door}=doors[i-first]
      low=Math.min(low,origin.y)
      high=Math.max(high,origin.y+door.h)
      radius=Math.max(radius,.5*Math.hypot(door.w,door.h,.2))
      reach=Math.max(reach,door.w)
      leaves.setColorAt(i,colour.set(door.color.door))
      const width=door.w-.012
      let {x,z}=origin,{x:s,z:c}=normal
      if(door.color.walkThrough)({x,z,s,c}=openLeaf(x,z,s,c,door.w,style.right))
      matrix.set(c*width,0,s,x-c*width/2, 0,door.h-.009,0,origin.y+.005,
        -s*width,0,c,z+s*width/2, 0,0,0,1)
      leaves.setMatrixAt(i,matrix)
      leaves.getMatrixAt(i,matrix)
      row.sphere.union(leaf.copy(leaves.geometry.boundingSphere).applyMatrix4(matrix))
    }
    row.sphere.radius+=reach
    if(style.plate)style.plate.boundingSphere.union(row.sphere)
    row.low=low;row.high=high;row.radius=radius
    leaves.doorRows.push(row)
  }
}
