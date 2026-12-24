import * as T from 'three'
import {doorLeaf} from '../architecture/doorLeaf.js'

export function leafMaterial(){
  const material=new T.MeshLambertMaterial({vertexColors:true})
  material.defines={DOOR:1}
  return material
}

const entries=[]
export function registerDoor(parent,door){
  entries.push({parent,door})
}

// The district tree can be repartitioned after packing. Preserve hinge
// positions in world coordinates, independent of the original parent.
export function doorLayout(group){
  const layout=[]
  for(const {parent,door} of entries){
    // The compiler builds both districts in a single pass. The live
    // Windrush controls have already consumed their own door markers.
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

// A hinge owns one instance including the panels, mouldings and hardware.
// Update only that instance when a visitor opens the door. Fixed leaves
// in shallow structures use exactly the same geometry in the workshop.
export function buildingDoors(s){
  const groups=new Map(),shapes=new Map(),material=leafMaterial()
  const matrix=new T.Matrix4(),colour=new T.Color(),result=[]
  for(const {parent,door} of entries){
    parent.updateWorldMatrix(true,false)
    const origin=new T.Vector3(door.x,door.y-door.h/2,door.z).applyMatrix4(parent.matrixWorld)
    const normal=new T.Vector3(door.s,0,door.c).transformDirection(parent.matrixWorld)
    const {kind}=door.color
    // Visibility is decided per street, then all visible streets share a
    // draw per leaf type. Keep the near detail local even on dense rows.
    const key=kind+(door.color.walkThrough==='right'?'/right':'')+'/'+Math.floor(origin.x/32)+'/'+Math.floor(origin.z/32)
    if(!groups.has(key))groups.set(key,[])
    groups.get(key).push({origin,normal,door})
  }
  entries.length=0
  for(const group of groups.values()){
    const {kind}=group[0].door.color
    const right=group[0].door.color.walkThrough==='right',shape=right?kind+'/right':kind
    if(!shapes.has(shape))shapes.set(shape,doorLeaf(kind,right))
    const leaves=new T.InstancedMesh(shapes.get(shape),material,group.length)
    leaves.instanceMatrix.setUsage(T.DynamicDrawUsage)
    leaves.userData.level=true
    leaves.userData.levels=[{range:380,count:group.length}]
    leaves.receiveShadow=true
    // A stationary camera reuses its previous visibility selection. Write
    // an opening door through to that selection without rebuilding the row.
    let visible,offset
    leaves.bindInstances=(target,first)=>{visible=target;offset=first}
    function move(i,pose){
      leaves.setMatrixAt(i,pose)
      leaves.instanceMatrix.needsUpdate=true
      if(!visible)return
      visible.setMatrixAt(offset+i,pose)
      visible.instanceMatrix.addUpdateRange((offset+i)*16,16)
      visible.instanceMatrix.needsUpdate=true
    }
    let low=Infinity,high=-Infinity,radius=0,reach=0
    group.forEach(({origin,normal,door},i)=>{
      low=Math.min(low,origin.y)
      high=Math.max(high,origin.y+door.h)
      radius=Math.max(radius,.5*Math.hypot(door.w,door.h,.2))
      reach=Math.max(reach,door.w)
      leaves.setColorAt(i,colour.set(door.color.door))
      result.push(hinge(move,i,origin,normal,door))
    })
    leaves.userData.vertical=[low,high]
    leaves.userData.featureRadius=radius
    leaves.computeBoundingSphere()
    leaves.boundingSphere.radius+=reach
    s.add(leaves)
  }
  return result
  function hinge(move,i,origin,normal,{w,h,color}){
    const angle=Math.atan2(normal.x,normal.z)
    const hand=color.walkThrough==='right'?-1:1,width=w-.012
    const X=origin.x-normal.z*hand*width/2,Z=origin.z+normal.x*hand*width/2
    let previous
    function open(t){
      if(t===previous)return
      const yaw=angle+hand*t*Math.PI/2,c=Math.cos(yaw),sn=Math.sin(yaw)
      const offset=hand<0?width:0
      matrix.set(c*width,0,sn,X-c*offset, 0,h-.009,0,origin.y+.005, -sn*width,0,c,Z+sn*offset, 0,0,0,1)
      move(i,matrix)
      previous=t
    }
    open(0)
    return {kind:color.kind,walkThrough:color.walkThrough,x:origin.x,y:origin.y,z:origin.z,nx:normal.x,nz:normal.z,depth:1.62,open}
  }
}
