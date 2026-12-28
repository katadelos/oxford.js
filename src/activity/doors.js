import {queries} from '../core/inspection.js'
import * as T from 'three'
import {doorLeaf,doorPlate} from '../architecture/doorLeaf.js'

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
// A visitor can stay inside while a distant page retires. Only an active
// visit holds a hinge after its mesh has gone. Rebind it on arrival.
const occupied=new Map()
export function releaseDoors(doors){
  for(const door of doors){
    door.draw=null
    if(door.busy)occupied.set(door.key,door)
  }
}

function actor(key,pose,draw){
  const old=occupied.get(key)
  if(old){
    occupied.delete(key)
    old.draw=draw
    old.open(old.angle)
    return old
  }
  return {...pose,key,draw,angle:0,open(t){
    this.angle=t
    if(this.draw)this.draw(t)
    else if(!t&&!this.busy)occupied.delete(this.key)
  }}
}

export const doorStride=9
export function pageDoors(group,poses,styles){
  const page=[]
  for(let i=0;i<poses.length;i+=doorStride){
    page.push({parent:group,door:{x:poses[i],y:poses[i+1],z:poses[i+2],s:poses[i+3],
      c:poses[i+4],w:poses[i+5],h:poses[i+6],color:styles[poses[i+7]],accessId:poses[i+8]}})
  }
  return buildingDoors(group,page)
}

export function buildingDoors(s,source=entries){
  const groups=new Map(),styles=new Map(),material=leafMaterial()
  const matrix=new T.Matrix4(),colour=new T.Color(),result=[]
  let last
  for(const {parent,door} of source){
    if(parent!==last){
      parent.updateWorldMatrix(true,false)
      last=parent
    }
    const origin=new T.Vector3(door.x,door.y-door.h/2,door.z).applyMatrix4(parent.matrixWorld)
    const normal=new T.Vector3(door.s,0,door.c).transformDirection(parent.matrixWorld)
    const {kind}=door.color
    const right=door.color.walkThrough==='right',shape=right?kind+'/right':kind
    if(!styles.has(shape))styles.set(shape,{kind,right,count:0})
    const style=styles.get(shape)
    style.count++
    const key=shape+'/'+Math.floor(origin.x/32)+'/'+Math.floor(origin.z/32)
    if(!groups.has(key))groups.set(key,{style,doors:[]})
    groups.get(key).doors.push({origin,normal,door})
  }
  source.length=0
  // A street keeps its own visibility bounds and detail band, but all
  // streets of a style share one backing store. Only visible rows need
  // slots in the renderer's near and distant instance buffers.
  for(const style of styles.values()){
    const {kind,right,count}=style
    const leaves=style.leaves=new T.InstancedMesh(doorLeaf(kind,right),material,count)
    leaves.geometry.computeBoundingSphere()
    leaves.doorRows=[]
    leaves.instanceMatrix.setUsage(T.DynamicDrawUsage)
    leaves.userData.level=true
    leaves.userData.levels=[{range:380,count}]
    leaves.receiveShadow=true
    style.next=0
    s.add(leaves)
    if(kind==='clear'){
      const plate=style.plate=doorPlate(count)
      plate.instanceMatrix=leaves.instanceMatrix
      s.add(plate)
    }
  }
  const leaf=new T.Sphere()
  for(const {style,doors} of groups.values()){
    const {leaves,next:first}=style
    const end=style.next=first+doors.length
    const row={first,end,sphere:new T.Sphere(),target:null}
    let low=Infinity,high=-Infinity,radius=0,reach=0
    for(let i=first;i<end;i++){
      const {origin,normal,door}=doors[i-first]
      low=Math.min(low,origin.y)
      high=Math.max(high,origin.y+door.h)
      radius=Math.max(radius,.5*Math.hypot(door.w,door.h,.2))
      reach=Math.max(reach,door.w)
      leaves.setColorAt(i,colour.set(door.color.door))
      result.push(hinge(leaves,row,i,origin,normal,door))
      leaves.getMatrixAt(i,matrix)
      row.sphere.union(leaf.copy(leaves.geometry.boundingSphere).applyMatrix4(matrix))
    }
    row.sphere.radius+=reach
    if(style.plate)style.plate.boundingSphere.union(row.sphere)
    row.low=low;row.high=high;row.radius=radius
    leaves.doorRows.push(row)
  }
  return result
  function hinge(leaves,row,i,origin,normal,{w,h,color,accessId}){
    const angle=Math.atan2(normal.x,normal.z)
    const hand=color.walkThrough==='right'?-1:1,width=w-.012
    const X=origin.x-normal.z*hand*width/2,Z=origin.z+normal.x*hand*width/2
    let previous
    function open(t){
      if(t===previous)return
      const yaw=angle+hand*t*Math.PI/2,c=Math.cos(yaw),sn=Math.sin(yaw)
      const offset=hand<0?width:0
      matrix.set(c*width,0,sn,X-c*offset, 0,h-.009,0,origin.y+.005, -sn*width,0,c,Z+sn*offset, 0,0,0,1)
      leaves.setMatrixAt(i,matrix)
      // The clear plates use the hinge matrix directly. They bypass
      // the selection buffer, which substitutes distant opaque leaves.
      if(color.kind==='clear')leaves.instanceMatrix.needsUpdate=true
      // A stationary camera reuses the last selection. Update the
      // visible copy directly until the next street selection.
      if(row.target){
        const at=row.offset+i-row.first
        row.target.setMatrixAt(at,matrix)
        row.target.instanceMatrix.addUpdateRange(at*16,16)
        row.target.instanceMatrix.needsUpdate=true
      }
      previous=t
    }
    open(0)
    const pose={kind:color.kind==='clear'?'glazed':color.kind,walkThrough:color.walkThrough,accessId,
      x:origin.x,y:origin.y,z:origin.z,nx:normal.x,nz:normal.z,depth:1.62}
    return import.meta.prebuilt?actor([origin.x,origin.y,origin.z,angle,w,h].join('/'),pose,open):{...pose,open}
  }
}
