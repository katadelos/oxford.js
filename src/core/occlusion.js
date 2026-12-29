import * as T from 'three'
import {spatialIndex} from './spatial.js'
import {groundRange} from '../landscape/terrain.js'

// At street level most distant batches are behind the first row of houses.
// For each compass interval record slopes fully covered above and below
// the eye by solid walls. A gap in any interval keeps the batch visible.
const reach=88,bins=1024,scale=bins/(2*Math.PI)
// Keep cached sphere results distinct when the districts expand.
let revision=0
const cos=new Float64Array(bins),sin=new Float64Array(bins)
for(let i=0;i<bins;i++){
  cos[i]=Math.cos(i/scale)
  sin[i]=Math.sin(i/scale)
}
const steps=16384
const angles=new Float32Array(steps+1),spans=new Float32Array(steps+1)
for(let i=0;i<=steps;i++){
  angles[i]=Math.atan(i/steps)*scale
  spans[i]=Math.asin(i/steps)*scale
}
// Survey coordinates are within ±64 km horizontally and ±1 km vertically.
export function eyeCell(x,y,z){
  return Math.round(x/4)+32768*Math.round(z/4)+1073741824*Math.round(y/2)
}

export function occlusion(origin,travel){
  const walls=spatialIndex(reach),faces=[],rooms=new Map(),matrix=new T.Matrix4()
  // A street packet can have unlimited reach and still contain no tall,
  // solid walls. Retiring that packet leaves the visibility index intact.
  const owners=new WeakSet()
  const above=new Float32Array(bins),below=new Float32Array(bins)
  const topDepth=new Float32Array(bins),baseDepth=new Float32Array(bins)
  // At a corner two walls can cover a whole interval between them.
  // Keep the longest uninterrupted span from each end of the interval.
  // Neither span may hide anything until they overlap.
  const left=new Float64Array(bins*4),right=new Float64Array(bins*4)
  function edgeCover(i,width,side,other,far,up,down){
    const j=i*4
    if(width<=side[j])return
    side[j]=width
    side[j+1]=far
    side[j+2]=up/far
    side[j+3]=down/far
    if(width+other[j]<1)return
    const depth=Math.max(far,other[j+1])
    const top=Math.min(side[j+2],other[j+2]),base=Math.min(side[j+3],other[j+3])
    if(top>above[i]){above[i]=top;topDepth[i]=depth}
    if(base>below[i]){below[i]=base;baseDepth[i]=depth}
  }
  const blocks=bins/8
  const tops=new Float32Array(blocks),bases=new Float32Array(blocks),depths=new Float32Array(blocks)
  // The index is rebuilt on leaving this square. A long facade can
  // otherwise create a hundred buckets, almost all unreachable.
  const west=origin.x-travel,east=origin.x+travel,north=origin.z-travel,south=origin.z+travel
  let ceiling=-Infinity
  function collect(mesh,cell){
    const {BOX,MASONRY}=mesh.material.defines||{}
    if(!(BOX||MASONRY)||mesh.material.transparent)return
    // A gable carries the same masonry shader as the wall below it.
    // Only a solid box fills the whole interval about its centre. Projecting
    // a triangle or a cut profile as a rectangle hides the stack behind it.
    // The lighting pass retains rigidBox even on a wrapped fixture mesh.
    if(!mesh.userData.rigidBox&&mesh.geometry.type!=='BoxGeometry')return
    const first=mesh.userData.levels?.findLast(level=>level.range>800)
    if(!first)return
    const lod=mesh.parent.parent
    let room
    if(lod?.isLOD){
      if(lod.levels[0].object!==mesh.parent)return
      room=rooms.get(lod)
      if(!room){
        room={center:new T.Vector3().setFromMatrixPosition(lod.matrixWorld),active:false}
        rooms.set(lod,room)
        owners.add(cell)
      }
    }
    const start=faces.length
    for(let i=0;i<first.count;i++){
      mesh.getMatrixAt(i,matrix)
      matrix.premultiply(mesh.matrixWorld)
      const m=matrix.elements
      if(m[5]<2||m[1]||m[9]||m[4]||m[6]||matrix.determinant()<=0)continue
      const x=m[12],y=m[13],z=m[14]
      let low=y-m[5]/2,high=y+m[5]/2
      if(!mesh.userData.level){
        // Keep only the band guaranteed solid along the entire wall,
        // including every intermediate terrain sample on long faces.
        const radius=.5*(Math.hypot(m[0],m[2])+Math.hypot(m[8],m[10]))
        const [base,top]=groundRange({center:{x,z},radius})
        low+=top
        high+=base
        if(high<=low)continue
      }
      // Index the two pairs of opposite faces. Only the nearer face
      // of each pair can block a view, and only from outside the box.
      for(const k of [0,8]){
        const u=m[k]/2,v=m[k+2]/2,length=Math.hypot(u,v)
        if(length<1)continue
        const a=m[8-k]/2,b=m[10-k]/2
        // Only broad multi-storey facades are worth indexing down a long
        // street. At 384 m an 8 m frontage still spans three whole bins
        // when viewed square on, before rounding the endpoints inwards.
        const radius=high-low>=6&&length>=4?384:reach
        const extent=radius+Math.hypot(a,b)
        ceiling=Math.max(ceiling,high)
        const id=faces.length
        faces.push({x,z,u,v,a,b,length,low,high,radius,room})
        walls.add(id,Math.max(west,x-extent),Math.max(north,z-extent),
          Math.min(east,x+extent),Math.min(south,z+extent))
      }
    }
    if(faces.length!==start)owners.add(cell)
  }
  let margin=0,lift=0
  function update(camera,near,radius,height){
    const eye=camera.position
    margin=radius
    lift=height
    revision++
    if(eye.y>=ceiling)return false
    // The library and theatre disappear as whole rooms. Only count their
    // walls while the entire cached camera path stays on the near level.
    for(const [lod,room] of rooms){
      const {distance,hysteresis}=lod.levels[1]
      room.active=room.center.distanceTo(eye)+margin<distance*(1-hysteresis)*camera.zoom
    }
    above.fill(0)
    below.fill(0)
    left.fill(0)
    right.fill(0)
    let active=false
    for(const id of walls.at(eye.x,eye.z)||[]){
      const wall=faces[id]
      if(wall.room&&!wall.room.active)continue
      const up=wall.high-eye.y-lift,down=eye.y-wall.low-lift
      if(up<=0||down<=0)continue
      const {u,v}=wall,dx=wall.x-eye.x,dz=wall.z-eye.z
      // Project onto the face normal, including on sheared boxes.
      const centre=dx*v-dz*u,offset=wall.a*v-wall.b*u
      if(Math.abs(centre)-Math.abs(offset)<=(near+margin)*wall.length)continue
      const side=Math.sign(centre*offset)
      const x=dx-side*wall.a,z=dz-side*wall.b
      // Squared distance to the farther of the two endpoints.
      const far2=x*x+z*z+wall.length*wall.length+2*Math.abs(x*u+z*v)
      if(far2>=wall.radius*wall.radius)continue
      let a=Math.atan2(z-v,x-u)*scale,b=Math.atan2(z+v,x+u)*scale
      if(a-b>bins/2)b+=bins
      if(b-a>bins/2)a+=bins
      // Each endpoint subtends a cone of possible bearings as the
      // camera moves. Only bins within the face for every eye count.
      const trim=margin?scale*Math.asin(margin/Math.sqrt(far2-4*Math.abs(x*u+z*v))):0
      const from=Math.min(a,b)+trim,to=Math.max(a,b)-trim
      const start=Math.ceil(from),end=Math.floor(to)
      if(start>end)continue
      // The farther endpoint bounds both fractional spans, including
      // the full range of possible eye positions in a cached view.
      const limit=Math.sqrt(far2)+margin+.001
      edgeCover((start-1)&(bins-1),start-from,right,left,limit,up,down)
      edgeCover(end&(bins-1),to-end,left,right,limit,up,down)
      // The farther intersection of the two boundary rays bounds the
      // entire interval. Using the far end of a long wall would miss
      // much of the cover provided by the near end.
      const depth=Math.abs(x*v-z*u)+(.001+margin)*wall.length
      let k=start&(bins-1),edge=Math.abs(cos[k]*v-sin[k]*u)
      for(let j=start;j<end;j++){
        const i=k
        k=(j+1)&(bins-1)
        const next=Math.abs(cos[k]*v-sin[k]*u)
        const far=depth/Math.min(edge,next)
        edge=next
        const top=up/far,base=down/far
        // The upper and lower silhouettes can come from different walls.
        if(top>above[i]){above[i]=top;topDepth[i]=far}
        if(base>below[i]){below[i]=base;baseDepth[i]=far}
        active=true
      }
    }
    // Summarise eight adjacent bins at a time for broad, nearby bounds.
    if(active)for(let i=0;i<blocks;i++){
      let top=Infinity,base=Infinity,depth=0
      for(let k=i*8;k<i*8+8;k++){
        top=Math.min(top,above[k])
        base=Math.min(base,below[k])
        depth=Math.max(depth,topDepth[k],baseDepth[k])
      }
      tops[i]=top
      bases[i]=base
      depths[i]=depth
    }
    return active
  }
  function test(eye,sphere,low,high){
    const x=sphere.center.x-eye.x,z=sphere.center.z-eye.z
    const r=(sphere.planRadius??sphere.radius)+margin,d=Math.sqrt(x*x+z*z),near=d-r
    if(near<=0)return false
    // Fold into the first octant. Rounding the tangent to its nearest
    // sample shifts the centre by at most scale/(2*steps) bins. Widen
    // the span outward to include that error and table rounding.
    const ax=Math.abs(x),az=Math.abs(z)
    let centre=ax>=az?angles[Math.round(steps*az/ax)]:bins/4-angles[Math.round(steps*ax/az)]
    if(x<0)centre=bins/2-centre
    if(z<0)centre=-centre
    const span=spans[Math.ceil(steps*r/d)]+.006
    const up=(high-eye.y+lift)/near,down=(eye.y-low+lift)/near
    const end=Math.floor(centre+span)
    for(let j=Math.floor(centre-span);j<=end;){
      const i=j&(bins-1)
      if(!(i&7)&&j+7<=end){
        const k=i>>3
        if(tops[k]<=up||bases[k]<=down||depths[k]>=near)return false
        j+=8
      }else{
        if(above[i]<=up||below[i]<=down||topDepth[i]>=near||baseDepth[i]>=near)return false
        j++
      }
    }
    return true
  }
  // Looking around from a fixed point only changes the frustum. Cache
  // visibility of static bounds for that eye position. Moving actors
  // share temporary spheres and always use the uncached test.
  function hidden(eye,sphere,low,high){
    if(Math.abs(sphere.horizon)!==revision)
      sphere.horizon=test(eye,sphere,low,high)?revision:-revision
    return sphere.horizon===revision
  }
  return {collect,owns:cell=>owners.has(cell),update,test,hidden}
}
