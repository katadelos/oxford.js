import * as T from 'three'

// Box markers pass through the same placement chain as the lintel and
// jambs. Only a marker matched to a structural wall gets a working hinge.
export function entrance(box,x,z,w,h,paint,trim,sill=.12,yaw=0,shop=false){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  for(const k of [-1,1]){
    const u=k*(w/2+.058)
    box(x+c*u,sill+h/2,z-s*u,.116,h+.07,.24,trim,yaw)
  }
  box(x,sill+h+.067,z,w+.232,.134,.24,trim,yaw)
  box(x,sill+h/2,z,w,h,.081,{door:paint,shop},yaw)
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
    layout.push({x,y,z,s:n.x,c:n.z,w,h,color})
  }
  return layout
}

// One draw per visible district. Rotate the whole panelled leaf about its
// left stile. Position the stop inside the reveal so the hinge never
// swings out across a narrow footway.
export function buildingDoors(s){
  const parts=6,groups=new Map()
  const geometry=new T.BoxGeometry(),material=new T.MeshLambertMaterial()
  material.defines={ACTOR:1}
  const matrix=new T.Matrix4(),colour=new T.Color()
  const result=[]
  for(const {parent,door} of entries){
    parent.updateWorldMatrix(true,false)
    const origin=new T.Vector3(door.x,door.y-door.h/2,door.z).applyMatrix4(parent.matrixWorld)
    const normal=new T.Vector3(door.s,0,door.c).transformDirection(parent.matrixWorld)
    const key=Math.floor(origin.x/152)*65536+Math.floor(origin.z/152)
    if(!groups.has(key))groups.set(key,[])
    groups.get(key).push({origin,normal,door})
  }
  entries.length=0
  for(const group of groups.values()){
    const leaves=new T.InstancedMesh(geometry,material,group.length*parts)
    leaves.instanceMatrix.setUsage(T.DynamicDrawUsage)
    leaves.userData.level=true
    leaves.receiveShadow=true
    // Hinges rotate horizontally. Their true vertical span lets nearby
    // walls hide a row of doors even when it stretches across a district.
    let low=Infinity,high=-Infinity,radius=0
    group.forEach(({origin,normal,door},i)=>{
      low=Math.min(low,origin.y)
      high=Math.max(high,origin.y+door.h)
      radius=Math.max(radius,.5*Math.hypot(door.w,door.h,.2))
      result.push(hinge(leaves,i,origin,normal,door))
    })
    leaves.userData.vertical=[low,high]
    leaves.userData.featureRadius=radius
    leaves.computeBoundingSphere()
    leaves.boundingSphere.radius+=1.4
    s.add(leaves)
  }
  return result
  function hinge(leaves,i,origin,normal,{w,h,color}){
    const angle=Math.atan2(normal.x,normal.z)
    const X=origin.x-normal.z*w/2,Z=origin.z+normal.x*w/2
    let previous
    function open(t){
      if(t===previous)return
      const yaw=angle+t*Math.PI/2,c=Math.cos(yaw),sn=Math.sin(yaw)
      let index=i*parts
      function panel(u,v,d,W,H,D,paint){
        matrix.set(c*W,0,sn*D,X+c*u+sn*d, 0,H,0,origin.y+v, -sn*W,0,c*D,Z-sn*u+c*d, 0,0,0,1)
        leaves.setMatrixAt(index,matrix)
        if(previous===undefined)leaves.setColorAt(index,colour.set(paint))
        index++
      }
      panel(w*.5,h*.5,0,w-.014,h-.009,.08,color.door)
      for(const k of [.278,.722]){
        panel(w*k,h*.243,.048,w*.356,h*.314,.034,'#3b2d23')
        panel(w*k,h*.705,.048,w*.356,h*.444,.034,color.shop?'#435156':'#493931')
      }
      panel(w*.845,h*.45,.096,.074,.107,.081,'#c19856')
      if(previous!==undefined)leaves.instanceMatrix.addUpdateRange(i*parts*16,parts*16)
      leaves.instanceMatrix.needsUpdate=true
      previous=t
    }
    open(0)
    return {x:origin.x,y:origin.y,z:origin.z,nx:normal.x,nz:normal.z,depth:1.62,open}
  }
}
