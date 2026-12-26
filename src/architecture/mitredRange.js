import * as T from 'three'
import {facade,facingDepth} from '../core/facade.js'
import {gableFace} from './gable.js'
import {building} from './building.js'
import {fabric} from './materials.js'
import {nearby} from './nearby.js'
import {face,run,pi} from './range.js'

// Pool the small cut planes across a bend. Bound the distance from the
// first plot so a long terrace can still be culled a section at a time.
const rows=new WeakMap()
function section(s){
  const [a,b]=s.survey(0,0)
  let row=rows.get(s.beforeBatch)
  if(!row||Math.hypot(a-row.a,b-row.b)>80){
    row={a,b,origin:s,inverse:s.matrix.clone().invert()}
    rows.set(s.beforeBatch,row)
  }
  return {origin:row.origin,transform:row.inverse.clone().multiply(s.matrix)}
}

const roofing=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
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
    g.computeVertexNormals()
    if(role==='slate'){
      const mesh=new T.Mesh(g,roofing)
      mesh.userData.maxRange=3200
      return mesh
    }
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

// Previous and next are the outer ends of the adjoining street baselines.
// At depth t the intersection of two parallel offsets advances along the
// baseline by t tan(turn/2). Neighbours therefore share the same party line
// even when the shallower roof finishes part way along the return.
export function mitredRange(spec){
  const {from,to,previous,next,depth,eaves,wall,roof}=spec
  const s=run(...from,...to),half=s.w/2,base=-1.42,a=bearing(from,to)
  // Where a neighbour already has a surveyed party line, follow that
  // line back from the pavement instead of bisecting the street turn.
  const l=spec.leftBoundary?Math.tan(a-bearing(from,spec.leftBoundary)-pi/2):
    previous?Math.tan((a-bearing(previous,from))/2):0
  const r=spec.rightBoundary?Math.tan(bearing(to,spec.rightBoundary)-a+pi/2):
    next?Math.tan((bearing(to,next)-a)/2):0
  const joinedLeft=previous||spec.leftBoundary,joinedRight=next||spec.rightBoundary
  const left=t=>-half-l*t,right=t=>half+r*t
  const L=left(depth),R=right(depth)
  if(R<=L)throw Error(spec.id+': party lines cross before rear elevation')
  const outline=[[-half,0],[half,0],[R,-depth],[L,-depth]]
  const model=building(s,{...spec,width:s.w,outline:outline.map(p=>s.survey(...p))})
  s.footprintPolygon(outline)

  // Collision uses oriented rectangles. Keep each band inside the walls,
  // with steps smaller than the workshop's 23 cm shoulder allowance.
  const bands=Math.max(1,Math.ceil(depth*Math.max(Math.abs(l),Math.abs(r))/.22))
  for(let i=0;i<bands;i++){
    const start=i*depth/bands,end=(i+1)*depth/bands
    const x=Math.max(left(start),left(end)),X=Math.min(right(start),right(end))
    s.obstacle((x+X)/2,-(start+end)/2,X-x,end-start)
  }

  // The exposed part of a sloping party wall needs a continuous shoulder.
  for(const [x,X] of [[-half,L],[half,R]])if(x!==X){
    const angle=Math.atan2(x-X,depth)
    s.obstacle((x+X)/2,-depth/2,.001,Math.hypot(depth,x-X),angle)
  }

  const row=section(s),masonry=profile(row,wall.role,wall.tint)
  const sheet=profile(row,'slate',roof.cover.tint??roof.cover)
  const mid=depth/2,peak=eaves+roof.rise,ridge=[left(mid),right(mid)]
  const A=[-half,eaves,0],B=[half,eaves,0],C=[R,eaves,-depth],D=[L,eaves,-depth]
  const P=[ridge[0],peak,-mid],Q=[ridge[1],peak,-mid]
  // A shop turning a non-square corner can have a glazed return
  // beneath a hip instead of a blind party gable.
  if(spec.leftReturn){
    ridge[0]+=Math.min((Q[0]-P[0])/2,Math.hypot(mid,l*mid))
    P[0]=ridge[0]
    sheet(D,A,P)
  }else if(joinedLeft)masonry(D,A,P)
  if(joinedRight)masonry(B,C,Q)
  sheet(A,B,Q,P)
  sheet(P,Q,C,D)
  const ends={}
  function end(k,neighbour,u,v){
    if(neighbour){
      masonry([u[0],base,u[2]],[v[0],base,v[2]],v,u)
      return
    }
    const f=face(s,k*half,-mid,k*pi/2)
    f.box(0,(base+eaves)/2,-facingDepth-.04,depth-2*facingDepth,eaves-base,.08,wall)
    gableFace(f,{width:depth,base,eaves,rise:roof.rise,wall})
    ends[k]=model.elevation(k<0?'left-gable':'right-gable',f,{width:depth,base,top:peak})
  }
  if(spec.leftReturn){
    const width=Math.hypot(depth,L+half)
    const f=face(s,(L-half)/2,-mid,Math.atan2(-depth,-half-L))
    f.box(0,(base+eaves)/2,-facingDepth-.04,width-2*facingDepth,eaves-base,.08,wall)
    ends[-1]=model.elevation('left',f,{width,base,skin:true})
  }else end(-1,joinedLeft,D,A)
  end(1,joinedRight,B,C)

  // Stop the rectangular facing where its inner edge meets the rake.
  // Complete the outside arrises and the backing behind the recesses
  // with planes cut to the actual party lines.
  function elevation(id,f,width,d,k){
    const inner=d+k*facingDepth
    const inset=Math.max(joinedLeft?0:1,joinedRight?0:1,-k*l,-k*r)*facingDepth
    f.cut=facade(f,width-2*inset,eaves,base,wall)
    function plane(u,v,t){
      if(k<0)[u,v]=[v,u]
      masonry([u,base,-t],[v,base,-t],[v,eaves,-t],[u,eaves,-t])
    }
    // One continuous backing behind the cut panels lets the street
    // occlusion index hide the opposite court, even at window height.
    // Clip both long edges of this thin leaf inside the party lines.
    const back=inner+k*.07
    const x=Math.max(left(inner),left(back)),X=Math.min(right(inner),right(back))
    s.box((x+X)/2,(base+eaves)/2,-(inner+back)/2,X-x,eaves-base,.07,wall)
    if(joinedLeft&&inset)plane(left(d),left(d)+inset,d)
    if(joinedRight&&inset)plane(right(d)-inset,right(d),d)
    if(k<0||roof.frontFascia!==false)fascia(d,k)
    return model.elevation(id,f,{width,base})
  }
  // Carry the fascia to the same bisector outside the wall.
  function fascia(d,k){
    const t=d-k*.09,h=eaves-.18
    const p=[left(t),eaves,-t],q=[right(t),eaves,-t]
    const u=[left(t),h,-t],v=[right(t),h,-t]
    sheet(p,q,v,u)
    sheet(p,q,[right(d),eaves,-d],[left(d),eaves,-d])
    sheet(u,v,[right(d),h,-d],[left(d),h,-d])
    sheet(p,u,[left(d),h,-d],[left(d),eaves,-d])
    sheet(q,v,[right(d),h,-d],[right(d),eaves,-d])
  }
  const front=elevation('front',s,s.w,0,1)
  const rear=elevation('rear',face(s,(L+R)/2,-depth,pi),R-L,depth,-1)
  return {front,rear,model,ridge,ends}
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
