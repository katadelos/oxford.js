import * as T from 'three'
import {graniteCourses,pebbleGroups,groupPitch} from './sett.js'
import {junctions,roadOwner} from './roadPlan.js'
import {world} from '../survey/southRoads.js'
import {laneIndex} from './carriageway.js'
import {laneWidth} from './wheelways.js'

// The lower arris is still buried in hoggin. A compact worn crown and
// two irregular rolls return into the dark packing between neighbours.
// Dimensions in the transverse and running directions are fractions of
// the particular stone. Vertical ordinates are in metres.
function stoneFace(kind){
  const face=kind===2?[
    [.18,.31,-.002],[.4,.13,-.003],[.69,.17,-.002],[.83,.39,-.002],
    [.78,.65,-.003],[.59,.86,-.002],[.34,.82,-.003],[.14,.59,-.002]
  ]:kind===1?[
    [.05,.34,-.004],[.26,.094,-.003],[.71,.083,-.001],[.94,.18,-.002],
    [.96,.84,-.001],[.84,.919,-.001],[.13,.91,-.002],[.04,.75,-.002]
  ]:[
    [.06,.17,-.002],[.14,.081,-.001],[.84,.098,-.001],[.96,.14,-.002],
    [.93,.82,-.002],[.89,.91,-.001],[.11,.9,-.001],[.05,.79,-.002]
  ]
  const p=[],uv=[],colour=[],index=[]
  function point(x,z,h,t){
    p.push(x-.5,h,z-.5)
    // The paving finish adds 110 mm times UV to its metric grain.
    // A full UV range cancels that grain on a reversed 110 mm head.
    // Use the neutral bed: these small stones already model the lip.
    uv.push(.5,.5)
    colour.push(t,t,t)
  }
  point(.48,.51,.0007,1.065)
  const foot=kind===2?[[.08,.27],[.34,.03],[.77,.08],[.974,.37],[.87,.75],[.62,.99],[.23,.9],[.01,.57]]:
    [[.01,.1],[.065,.016],[.94,.016],[.99,.09],[.99,.88],[.93,.984],[.055,.984],[.01,.895]]
  for(let i=0;i<face.length;i++){
    const [x,z,h]=face[i]
    const s=i===1||i===2?-1:1
    point(x,z,h,1+.024*s)
    point(...foot[i],-.008,.52)
    const a=1+2*i,b=1+2*((i+1)%face.length)
    index.push(0,b,a,a,b,b+1,a,b+1,a+1)
  }
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(p,3))
  shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  shape.setAttribute('color',new T.Float32BufferAttribute(colour,3))
  shape.setIndex(index)
  shape.computeVertexNormals()
  return shape
}

// rows use the same chainage and fanned courses as v2/lanes. Finish the
// granite at both check lips, leaving the dark flangeway open. The High
// continues in pitched river stone beyond the granite (POX0103629).
function course(p,row,base,radius,level,throat){
  const first=Math.max(throat,row.start+base-p.station),last=Math.min(p.length,row.end+base-p.station)
  const along=(first+last)/2,skew=p.start+(p.end-p.start)*along/p.length
  const pieces=[]
  if(last-first<.026)return pieces
  function dress(stone,left,right){
    const width=right-left
    if(width<.037)return
    const across=(left+right)/2,d=along-skew*across
    const depth=(last-first)*(1+(p.start-p.end)*across/p.length)
    const x=p.a+p.c*d+p.t*across,z=p.b+p.t*d-p.c*across
    if(roadOwner(x,z)?.line!==p.line)return
    // Turn some uneven heads end-for-end. Change the selection on
    // the next length of coursing without moving its joints. Keep a
    // plumb side on every stone cut up to the check rail.
    const hand=(base%8?stone.tilt:stone.press)<0?-1:1
    const shift=left===stone.l&&right===stone.r?stone.shear:0
    const u=(p.t-skew*p.c)*width*hand,v=(-p.c-skew*p.t)*width*hand
    const U=p.c*depth*hand+u*shift/width,V=p.t*depth*hand+v*shift/width
    const a=level(x-u*.5,z-v*.5),b=level(x+u*.5,z+v*.5)
    const c=level(x-U*.5,z-V*.5),e=level(x+U*.5,z+V*.5)
    const h=(a+b+c+e)*.25+stone.lift
    const pose=new T.Matrix4().set(u,0,U,x,b-a,1,e-c,h,v,0,V,z,0,0,0,1)
    pieces.push({pose,x,z,tint:p.tram?stone.tram:stone.tint,kind:Number(stone.chip>1.4)})
  }
  for(const stone of row.stones){
    const l=Math.max(-radius,stone.l),r=Math.min(radius,stone.r)
    if(r<=l)continue
    if(p.coach)dress(stone,l,r)
    else{
      if(l<-.667)dress(stone,l,Math.min(-.667,r))
      if(l<.553&&r>-.553)dress(stone,Math.max(l,-.553),Math.min(.553,r))
      if(r>.667)dress(stone,Math.max(.667,l),r)
    }
  }
  return pieces
}

// On the High the pitched shoulders run up to the gutter. Stop short
// of the next arm of a junction, and leave the rail bed to the granite.
function pitched(x,z){
  const owner=roadOwner(x,z)
  if(owner?.patch&&owner.stone==='cobbles')return true
  const line=owner?.line
  if(!line)return false
  for(const p of laneIndex().at(x,z)??[]){
    if(p.line!==line||!(p.finish===128||p.centre))continue
    const u=x-p.a,v=z-p.b,d=u*p.c+v*p.t,cross=v*p.c-u*p.t
    if(d<-.54||d>p.length+.54)continue
    const r=laneWidth(p,d,cross)
    if(Math.abs(cross)<r-.24&&(!p.centre||Math.abs(cross)>r*.375))return true
  }
  return false
}

function shoulder(i,j,level){
  const u=Math.floor(i/6)*6,v=Math.floor(j/6)*6
  const stones=pebbleGroups()[(j-v)*6+i-u],pieces=[]
  let dx,dz
  for(const p of stones){
    const x=p.x+u*groupPitch,z=p.z+v*groupPitch
    if(!pitched(x,z))continue
    // Average the slope across this half-metre patch. Each crown
    // still bears directly on the road at its own centre.
    if(dx===undefined){
      const X=i*groupPitch,Z=j*groupPitch,h=level(X,Z)
      dx=(level(X+groupPitch,Z)-h)/groupPitch
      dz=(level(X,Z+groupPitch)-h)/groupPitch
    }
    const a=p.width*p.c,b=p.width*p.s,A=-p.depth*p.s,B=p.depth*p.c
    const y=level(x,z)+.003+.023*p.depth
    const pose=new T.Matrix4().set(a,0,A,x,a*dx+b*dz,1,A*dx+B*dz,y,b,0,B,z,0,0,0,1)
    pieces.push({pose,x,z,tint:p.tint,kind:2})
  }
  return pieces
}

export function roadStones(scene,level){
  const paint=new T.MeshLambertMaterial({vertexColors:true})
  paint.defines={PAVING:1}
  const meshes=['Granite setts','Spalled setts','Pitched pebbles'].map((name,kind)=>{
    // A full 5.3 m radius of unbroken pebble pitching occurs at the
    // Camera. Leave enough room for every head, including odd rows.
    const mesh=new T.InstancedMesh(stoneFace(kind),paint,[4400,1900,8100][kind])
    mesh.name=name
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.setColorAt(0,new T.Color())
    mesh.instanceColor.setUsage(T.DynamicDrawUsage)
    mesh.userData.level=mesh.receiveShadow=true
    mesh.frustumCulled=mesh.visible=false
    scene.add(mesh)
    return mesh
  })
  let previous=new Map(),active=new Map()
  // A paved court can be a long way from any through lane. Limit the
  // search to nearby ground, then let the resolved survey cut the
  // irregular edges of every apron in pitched().
  const courts=[]
  for(const [ring,finish] of junctions)if(finish==='cobbles'){
    const plan=ring.map(p=>world(...p)),xs=plan.map(p=>p[0]),zs=plan.map(p=>p[1])
    courts.push([Math.min(...xs)-6,Math.min(...zs)-6,Math.max(...xs)+6,Math.max(...zs)+6])
  }
  const pose=new T.Matrix4(),lines=new Set()
  return (eye,changed,above)=>{
    if(changed)previous.clear()
    for(const mesh of meshes){mesh.count=0;mesh.visible=false}
    if(above>16)return
    const reach=12
    lines.clear()
    active.clear()
    laneIndex().collect(lines,eye.x,eye.z,reach)
    function lay(key,pieces,far,fade){
      active.set(key,pieces)
      for(const item of pieces){
        const dist=(eye.x-item.x)**2+(eye.z-item.z)**2+(eye.y-item.pose.elements[13])**2
        if(dist>far)continue
        const mesh=meshes[item.kind]
        if(mesh.count>=mesh.instanceMatrix.count)continue
        pose.copy(item.pose)
        pose.elements[13]-=.008*Math.max(0,(dist-fade)/(far-fade))
        mesh.setMatrixAt(mesh.count,pose)
        mesh.setColorAt(mesh.count++,item.tint)
      }
    }
    let river=above<6&&courts.some(([a,b,c,d])=>eye.x>=a&&eye.x<=c&&eye.z>=b&&eye.z<=d)
    for(const p of lines){
      if(p.centre||p.finish===128)river=true
      if(!p.tram&&!p.coach&&!(p.centre&&p.radius>3))continue
      // The first reach is a crossing of the west flags. Start laying
      // the coach drive at the entrance, behind the footway.
      if(p.coach&&!p.station)continue
      const x=eye.x-p.a,z=eye.z-p.b,d=x*p.c+z*p.t
      if(Math.abs(z*p.c-x*p.t)>reach+2||d< -reach||d>p.length+reach)continue
      const start=p.station+Math.max(0,d-reach),end=p.station+Math.min(p.length,d+reach)
      const radius=p.tram?.995:p.coach?1.10:Math.min(1.78,.35*Math.min(p.s,p.r))
      // At Carfax the first stones on the High meet Cornmarket's bed.
      const throat=p.centre&&!p.station&&laneIndex().at(p.a,p.b)
        .some(q=>q.tram&&Math.hypot(q.a+q.u-p.a,q.b+q.v-p.b)<.01)?1.1:0
      const book=graniteCourses()
      for(let base=Math.floor(start/4)*4;base<end;base+=4){
        for(let i=0;i<book.length;i++){
          const row=book[i]
          if(base+row.end<=start||base+row.start>=end)continue
          const key=p.order*1048576+(base/4)*book.length+i
          const pieces=previous.get(key)??course(p,row,base,radius,level,throat)
          lay(key,pieces,reach*reach,55)
        }
      }
    }
    if(river&&above<6){
      const x=eye.x/groupPitch,z=eye.z/groupPitch
      for(let j=Math.floor(z)-11;j<=z+11;j++)for(let i=Math.floor(x)-11;i<=x+11;i++){
        if((i+.5-x)**2+(j+.5-z)**2>117)continue
        const key=-1-(j+65536)*131072-(i+65536)
        lay(key,previous.get(key)??shoulder(i,j,level),28,18)
      }
    }
    const old=previous
    previous=active
    active=old
    for(const mesh of meshes)if(mesh.count){
      mesh.visible=true
      for(const field of [mesh.instanceMatrix,mesh.instanceColor]){
        field.clearUpdateRanges()
        field.addUpdateRange(0,mesh.count*field.itemSize)
        field.needsUpdate=true
      }
    }
  }
}
