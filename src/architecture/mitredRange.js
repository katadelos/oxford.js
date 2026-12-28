import {indexedSurface} from '../core/indexedSurface.js'
import * as T from 'three'
import {facade,facingDepth} from '../core/facade.js'
import {retain} from '../core/placement.js'
import {returnWall} from './stoneRange.js'
import {building} from './building.js'
import {prism} from './geometry/solids.js'
import {fabric} from './materials.js'
import {nearby} from './nearby.js'
import {covering,roofSheet,laidEaves,ridgeCap} from './roofs/cover.js'
import {stackBearing} from './roofs/chimney.js'
import {face,run,pi} from './range.js'

// Pool the small cut planes across a bend. Bound the distance from the
// first plot so a long terrace can still be culled a section at a time.
const rows=new WeakMap()
function section(s){
  const [a,b]=s.survey(0,0)
  // A nested frame's matrix stops at its parent. Compare complete survey
  // poses so rotated streets and independently levelled houses share a row.
  const pose=new T.Matrix4().makeRotationY(s.yaw).setPosition(a,s.datum,b)
  let row=rows.get(s.beforeBatch)
  if(!row||Math.hypot(a-row.a,b-row.b)>80){
    row={a,b,origin:s,inverse:pose.clone().invert()}
    rows.set(s.beforeBatch,row)
  }
  return {origin:row.origin,transform:pose.premultiply(row.inverse)}
}

const finishes=new Map()
function finish(role){
  if(!finishes.has(role)){
    const stone=fabric(role,true),paint=stone.clone()
    paint.defines={...stone.defines}
    paint.vertexColors=true
    finishes.set(role,paint)
  }
  return finishes.get(role)
}

// Only the bond selects a shader. Carry each building's tint on the
// vertices, retaining the identity instance for the masonry shader.
function profile({origin,transform},role,tint){
  const {vertices,colours,indices,pose}=nearby(origin,'mitre/'+role,batch=>{
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(batch.vertices,3))
    g.setAttribute('color',new T.Float32BufferAttribute(batch.colours,3))
    g.setIndex(batch.indices)
    indexedSurface(g)
    const mesh=new T.InstancedMesh(g,finish(role),1)
    mesh.setColorAt(0,new T.Color(0xffffff))
    mesh.computeBoundingSphere()
    return mesh
  })
  if(transform)pose.multiply(transform)
  const p=new T.Vector3(),colour=new T.Color(tint)
  return (...points)=>{
    const i=vertices.length/3
    for(const point of points){
      p.fromArray(point).applyMatrix4(pose).toArray(vertices,vertices.length)
      colour.toArray(colours,colours.length)
    }
    indices.push(i,i+1,i+2)
    if(points.length===4)indices.push(i,i+2,i+3)
  }
}

// Free-standing ashlar faces share the same world-space bond as the
// mitres. Supply each plane separately to retain its flat normal.
export function masonryFaces(origin,wall){
  return profile({origin},wall.role,wall.tint)
}

const bearing=([x,z],[X,Z])=>Math.atan2(Z-z,X-x)

// Angled remnants use the same outward winding as the complete core.
function fill(draw,plan,base,top){
  for(const {row} of prism(plan,base,top))draw(...row.map(p=>p.toArray()))
}

// Previous and next give adjoining street baselines. Their parallel
// offsets intersect at t tan(turn/2). A measured party line takes priority.
// A local frame supplies frontage centre, width, yaw and datum. Signed
// slopes are x advance per metre behind the street on BOTH sides.
export function mitredRange(spec,s=run(...spec.from,...spec.to)){
  const {previous,next,depth,eaves,wall,roof,base=-1.42,
    frontDepth=facingDepth,rearDepth=facingDepth,leftReturn,rightReturn}=spec
  if(![s.w,depth,eaves,base,frontDepth,rearDepth,roof.rise].every(Number.isFinite)||
    !(s.w>.001&&eaves>base&&frontDepth>0&&rearDepth>0&&depth>frontDepth+rearDepth))
    throw Error(spec.id+': check frontage width, heights and both facing depths')
  const half=s.w/2,from=s.survey(-half,0),to=s.survey(half,0),a=bearing(from,to)
  function slope(side,value,boundary,neighbour,corner){
    if(value!=null){
      if(!Number.isFinite(value))throw Error(spec.id+': invalid '+side+' slope')
      return value
    }
    const point=boundary??neighbour
    if(!point)return 0
    const span=Math.hypot(point[0]-corner[0],point[1]-corner[1])
    if(!(span>.001&&Number.isFinite(span)))throw Error(spec.id+': invalid '+side+' survey line')
    const turn=side==='left'?bearing(point,corner):bearing(corner,point)
    const angle=boundary?bearing(corner,point)-a+pi/2:(turn-a)/2
    if(Math.abs(Math.cos(angle))<1e-7)throw Error(spec.id+': '+side+' party line parallel to frontage')
    return Math.tan(angle)
  }
  const l=slope('left',spec.leftSlope,spec.leftBoundary,previous,from)
  const r=slope('right',spec.rightSlope,spec.rightBoundary,next,to)
  const leftGable=!(previous||spec.leftBoundary||leftReturn||spec.leftSlope!=null)
  const rightGable=!(next||spec.rightBoundary||rightReturn||spec.rightSlope!=null)
  const left=t=>-half+l*t,right=t=>half+r*t
  const L=left(depth),R=right(depth)
  if(!(R-L>.001))throw Error(spec.id+': party lines cross or collapse at rear elevation')
  // A near-parallel return can still produce a finite tangent. Bound the
  // subdivision before registering anything, including on a pinched plan.
  const step=Math.min(.22,half,(R-L)/2)
  const bands=Math.max(1,Math.ceil(depth*Math.max(Math.abs(l),Math.abs(r))/step))
  if(!(bands<=4096))throw Error(spec.id+': excessive collision bands, check party slopes and rear width')
  const outline=[[-half,0],[half,0],[R,-depth],[L,-depth]]
  const model=building(s,{...spec,from,to,width:s.w,base,outline:outline.map(p=>s.survey(...p))})
  s.footprintPolygon(outline)

  // Collision rectangles stay inside the walls. Steps are smaller than
  // the 23 cm shoulder allowance. Close the two sloping edges continuously.
  for(let i=0;i<bands;i++){
    const start=i*depth/bands,end=(i+1)*depth/bands
    const x=Math.max(left(start),left(end)),X=Math.min(right(start),right(end))
    s.obstacle((x+X)/2,-(start+end)/2,X-x,end-start)
  }
  for(const [x,X] of [[-half,L],[half,R]])if(x!==X){
    const angle=Math.atan2(x-X,depth)
    s.obstacle((x+X)/2,-depth/2,.001,Math.hypot(depth,x-X),angle)
  }

  // A leaf has a rectangular middle between two triangular cheeks.
  // Both the core and the facing panels end on the actual party lines.
  function leaf(f,d,x,X,dx,dX){
    const low=x+Math.max(0,dx),high=X+Math.min(0,dX)
    if(!(x<X&&x+dx<X+dX))throw Error(spec.id+': party line crosses wall')
    if(Math.max(Math.abs(dx),Math.abs(dX))>1e-7){
      const draw=profile(section(f),wall.role,wall.tint)
      if(high<=low)fill(draw,[[x,0],[X,0],[X+dX,-d],[x+dx,-d]],base,eaves)
      else{
        if(Math.abs(dx)>1e-7)fill(draw,[[x,0],[x+dx,-d],[low,dx>0?0:-d]],base,eaves)
        if(Math.abs(dX)>1e-7)fill(draw,[[X,0],[X+dX,-d],[high,dX<0?0:-d]],base,eaves)
      }
    }
    return [low,high]
  }
  function thickness(k){
    const d=spec.endDepth?.[k]??facingDepth
    if(!(Number.isFinite(d)&&d>0))throw Error(spec.id+': invalid return thickness at '+k)
    return d
  }
  const leftDepth=leftGable||leftReturn?thickness(-1):0
  const rightDepth=rightGable||rightReturn?thickness(1):0
  const coreDepth=depth-frontDepth-rearDepth
  const innerLeft=leftDepth*Math.hypot(1,l),innerRight=rightDepth*Math.hypot(1,r)
  const [u,v]=leaf(face(s,0,-frontDepth),coreDepth,
    left(frontDepth)+innerLeft,right(frontDepth)-innerRight,l*coreDepth,r*coreDepth)
  // Keep a continuous structural member for street occlusion. The
  // entrances already have cut leaves. Treating this as an uncut wall
  // would let automatic joinery excavate another lobby behind each one.
  if(v>u)retain(s,'mitred-core',1600).box((u+v)/2,(base+eaves)/2,-frontDepth-coreDepth/2,
    v-u,eaves-base,coreDepth,wall)

  const row=section(s),masonry=profile(row,wall.role,wall.tint)
  const skin=roofSheet(s,roof.cover,3200),tint=new T.Color(roof.cover.tint??roof.cover)
  const sheet=(...points)=>skin(tint,...points)
  const mid=depth/2,peak=eaves+roof.rise,ridge=[left(mid),right(mid)]
  const A=[-half,eaves,0],B=[half,eaves,0],C=[R,eaves,-depth],D=[L,eaves,-depth]
  const P=[ridge[0],peak,-mid],Q=[ridge[1],peak,-mid]
  // Each party gable faces away from the centre. A glazed return carries
  // a hip instead. For a short double hip the pitches meet at one apex.
  const limit=(Q[0]-P[0])/2
  if(leftReturn){
    ridge[0]+=Math.min(limit,Math.hypot(mid,l*mid))
    P[0]=ridge[0]
    sheet(D,A,P)
  }else if(!leftGable)masonry(D,A,P)
  if(rightReturn){
    ridge[1]-=Math.min(limit,Math.hypot(mid,r*mid))
    Q[0]=ridge[1]
    sheet(B,C,Q)
  }else if(!rightGable)masonry(B,C,Q)
  if(Q[0]-P[0]>1e-7){
    sheet(A,B,Q,P)
    sheet(P,Q,C,D)
  }else{
    sheet(A,B,P)
    sheet(P,C,D)
  }
  if(roof.ridgeCap){
    const {depth:d,height:h}=roof.ridgeCap
    if(!(Number.isFinite(d)&&Number.isFinite(h)&&d>0&&d<depth&&h>0&&Q[0]-P[0]>Math.abs(r-l)*d/2))
      throw Error(spec.id+': invalid ridge cap')
    const plan=[-1,1].flatMap(k=>{
      const t=k*d/2,p=[P[0]+l*t,-mid-t],q=[Q[0]+r*t,-mid-t]
      return k<0?[p,q]:[q,p]
    })
    fill(sheet,plan,peak-h/2,peak+h/2)
  }else if(Q[0]-P[0]>.2&&roof.rise>0){
    ridgeCap(s,(P[0]+Q[0])/2,peak,-mid,Q[0]-P[0],roof.rise/mid,covering(roof.cover))
  }
  stackBearing(s,(P[0]+Q[0])/2,peak,-mid,Q[0]-P[0],depth,roof.rise/mid)
  const ends={}
  function gable(k,d){
    const f=face(s,k*half,-mid,k*pi/2)
    const facing={depth:d,left:k>0?frontDepth:rearDepth,right:k>0?rearDepth:frontDepth}
    returnWall(f,{width:depth,base,eaves,rise:roof.rise,wall},facing)
    const id=spec.endIds?.[k]??(k<0?'left-gable':'right-gable')
    ends[k]=model.elevation(id,f,{width:depth,base,top:peak})
    ends[k].facing=facing
  }
  if(leftGable)gable(-1,leftDepth)
  if(rightGable)gable(1,rightDepth)

  // Keep the centre of the clear span separate from the survey axis.
  function elevation(id,f,width,d,x,X,dx,dX){
    const [low,high]=leaf(f,d,x,X,dx,dX)
    if(!(high>low))throw Error(spec.id+'/'+id+': no room for facing')
    const facing={depth:d,left:low+width/2,right:width/2-high}
    returnWall(f,{width,base,eaves,wall},facing)
    const host=model.elevation(id,f,{width,base})
    host.facing=facing
    return host
  }
  function hip(k,slope,d){
    const scale=Math.hypot(1,slope),width=depth*scale
    const f=face(s,k*half+slope*mid,-mid,Math.atan2(k,k*slope))
    const x=-width/2+(k<0?rearDepth:frontDepth)*scale
    const X=width/2-(k<0?frontDepth:rearDepth)*scale
    const id=spec.endIds?.[k]??(k<0?'left':'right')
    ends[k]=elevation(id,f,width,d,x,X,-slope*d,-slope*d)
  }
  if(leftReturn)hip(-1,l,leftDepth)
  if(rightReturn)hip(1,r,rightDepth)
  // Carry the fascia to the same bisector outside the wall.
  function fascia(d,k){
    const t=d-k*.09,h=eaves-.18
    const p=[left(t),eaves,-t],q=[right(t),eaves,-t]
    const u=[left(t),h,-t],v=[right(t),h,-t]
    function draw(...points){sheet(...(k>0?points:points.reverse()))}
    draw(u,v,q,p)
    draw(p,q,[right(d),eaves,-d],[left(d),eaves,-d])
    draw(v,u,[left(d),h,-d],[right(d),h,-d])
    draw(u,p,[left(d),eaves,-d],[left(d),h,-d])
    draw(q,v,[right(d),h,-d],[right(d),eaves,-d])
    laidEaves(s,k>0?p:q,k>0?q:p,roof.rise/mid,covering(roof.cover))
  }
  if(roof.frontFascia!==false)fascia(0,1)
  if(roof.rearFascia!==false)fascia(depth,-1)
  const shift=(L+R)/2,back=(R-L)/2
  const front=elevation('front',s,s.w,frontDepth,-half,half,l*frontDepth,r*frontDepth)
  const rear=elevation('rear',face(s,shift,-depth,pi),2*back,rearDepth,
    -back,back,r*rearDepth,l*rearDepth)
  return {front,rear,model,ridge,ends,shift}
}

// A short passage between existing ranges. Unlike a street mitre the
// two end walls are already fixed, normal to their respective ridges.
// Work about the ridge centre so both skins, cheeks and footprints meet
// those planes without moving the opening off its surveyed axis.
export function abuttingPassage(centre,{previous,from,to,next,depth,base,eaves,wall,width,height,x=0}){
  const half=Math.hypot(to[0]-from[0],to[1]-from[1])/2,d=depth/2
  const angle=bearing(from,to)
  const slopes=[Math.tan(angle-bearing(previous,from)),Math.tan(angle-bearing(to,next))]
  const edge=(k,z)=>k*half+z*slopes[k<0?0:1]
  const jamb=k=>x+k*width/2
  const inner=d-facingDepth,draw=masonryFaces(centre,wall)
  const plan=(a,b,l,r)=>[[l(a),a],[r(a),a],[r(b),b],[l(b),b]]
  const left=z=>edge(-1,z),right=z=>edge(1,z)
  function solid(points,low,high){
    const top=points.map(([u,z])=>[u,high,z]),foot=points.map(([u,z])=>[u,low,z])
    draw(...top)
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      draw(foot[i],foot[j],top[j],top[i])
    }
    draw(...foot.reverse())
  }
  if(!(height>base&&height<eaves&&inner>0&&width>0))throw Error('Invalid abutting passage')
  for(const k of [-1,1]){
    const u=jamb(k),outer=z=>edge(k,z)
    const l=k<0?outer:()=>u,r=k>0?outer:()=>u
    const a=outer(d),b=outer(-d),span=Math.min(k*(a-u),k*(b-u))
    if(!(span>0))throw Error('Party wall crosses jamb')
    centre.footprintPolygon(plan(d,-d,l,r))
    centre.obstacle(u+k*span/2,0,span,depth)
    centre.obstacle((a+b)/2,0,.001,Math.hypot(depth,a-b),Math.atan2(a-b,depth))
    solid(plan(inner,-inner,l,r),base,eaves)
  }
  solid(plan(inner,-inner,()=>jamb(-1),()=>jamb(1)),height,eaves)
  function skin(f,k){
    f.cut=facade(f,2*half,eaves,base,(u,y,z,w,h)=>{
      const a=k*u-w/2,b=k*u+w/2
      const l=Math.abs(a+half)<1e-7?left:()=>a,r=Math.abs(b-half)<1e-7?right:()=>b
      const points=plan(k>0?d:-inner,k>0?inner:-d,l,r)
      if(points[0][0]>=points[1][0]||points[3][0]>=points[2][0])throw Error('Aperture crosses party wall')
      solid(points,y-h/2,y+h/2)
    })
    return f
  }
  return {skin,outline:plan(d,-d,left,right).map(p=>centre.survey(...p))}
}
