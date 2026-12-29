import {arcSteps} from './geometry/curves.js'
import {indexedSurface} from '../core/indexedSurface.js'
import * as T from 'three'
import {stockSection} from './geometry/stock.js'
import {section} from './profiles.js'

// Full-size joinery sections in metres. The workshop instances the frame as
// one shape across a range of leaf sizes. A wider pair uses slimmer profiles
// in local coordinates to keep its jambs within the same 105 mm allowance.
const depth=.275
const frame=[
  [0,-.17],[0,.031],[-.014,.031],[-.014,.038],[-.012,.041],[-.009,.043],
  [-.009,.049],[-.014,.058],[-.014,.064],[.009,.064],
  [.012,.07],[.016,.072],[.023,.072],[.024,.069],[.028,.069],
  [.03,.074],[.034,.076],[.039,.076],[.048,.088],[.059,.094],[.064,.105],
  [.083,.105],[.093,.096],[.093,-.17]
]
const bead=[[-.011,.001],[-.011,.036],[-.006,.043],[.006,.043],[.011,.036],[.011,.001]]
// The planted stop bears on the face of the closed leaf. Above the
// transom, bed the pane in a separate splayed fillet on all four edges.
const putty=[[-.023,-.001],[-.011,.015],[-.011,.025],[-.008,.028],[0,.028]]
const threshold=stockSection('doorcase/threshold',[[-.5,.5],[.13,.5],[.47,.36],[.5,.23],
  [.5,-.44],[.46,-.5],[-.5,-.5]])
const glass={inset:'#384954'},smoked={inset:'#29372a'},step={inset:'#a69a82'}

// Rectangular Georgian fanlight on Turl Street. The outer scallops
// follow the radial divisions, leaving the two spandrels glazed.
function festoon(r,b,h,quad){
  const rise=h*.96,span=r*.97
  const wire=[[-.009,.003],[-.009,.038],[.009,.038],[.009,.003]]
  const at=(a,f)=>[-span*Math.cos(a)*f,b+rise*Math.sin(a)*f]
  const curve=(steps,point)=>Array.from({length:steps+1},(_,i)=>point(i/steps))
  for(const f of [.17,.5,.56,.92,1]){
    const path=curve(f<.6?18:36,t=>at(t*Math.PI,f))
    section(path,f===1||f===.17?bead:wire,quad)
  }
  for(let i=0;i<10;i++){
    const [x,y]=at(i*Math.PI/10,.17),[u,v]=at((i+1)*Math.PI/10,.17)
    quad([x,b,.006],[u,b,.006],[u,v,.006],[x,y,.006])
    const a=i*Math.PI/10
    if(i)section([at(a,.17),at(a,1)],wire,quad)
    section(curve(6,t=>at(a+t*Math.PI/10,1-.157*Math.sqrt(4*t*(1-t)))),wire,quad)
  }
  for(const k of [-1,1]){
    const loop=curve(18,t=>[k*span*(.82+.147*Math.cos(t*2*Math.PI)),b+h*(.794+.168*Math.sin(t*2*Math.PI))])
    section(loop,wire,quad)
  }
}

export function doorcaseShape(kind){
  const square=kind.startsWith('square'),round=kind.startsWith('round')
  const diagonal=kind.startsWith('diagonal')
  const ornate=kind.startsWith('festoon')
  const w=kind.endsWith('-wide')?2.33:1.2,h=ornate?.78:round?.56:square||kind.startsWith('plain')||diagonal?.36:2.4
  const l=-w/2,r=w/2,b=-h/2,t=h/2
  const positions=[],indices=[]
  function quad(a,b,c,d){
    const i=positions.length/3
    for(const p of [a,b,c,d])positions.push(p[0]/w,p[1]/h,p[2]/depth)
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  if(round){
    // The backing is cut square. Fill both spandrels behind the archivolt
    // so daylight cannot leak past the radial glazing bars.
    const arc=[],rise=h-.048
    const n=6*Math.ceil(arcSteps(r,Math.PI,.0006)/6)
    for(let i=0;i<=n;i++){
      const angle=i*Math.PI/n,x=-r*Math.cos(angle),y=b+rise*Math.sin(angle)
      if(i){
        const [u,v]=arc[i-1]
        quad([u,v,.02],[x,y,.02],[x,t,.02],[u,t,.02])
      }
      arc.push([x,y])
      if(i&&i<n&&i%(n/6)===0)section([[x*.14,b+(y-b)*.14],[x,y]],bead,quad)
    }
    section(arc,[[0,-.017],[0,.067],[.008,.078],[.031,.078],
      [.04,.09],[.058,.09],[.069,.079],[.069,.014]],quad)
    const hub=arc.map(([x,y])=>[x*.14,b+(y-b)*.14])
    section(hub,bead,quad)
  }else{
    const opening=[[l,b],[l,t],[r,t],[r,b]]
    section(opening,frame,quad)
    if(!kind.startsWith('frame'))section([[0,b],...opening,[0,b]],putty,quad)
    if(ornate)festoon(r,b,h,quad)
    if(square)for(const x of [-w/6,w/6])section([[x,b],[x,t]],bead,quad)
    // St Michael's, Wallingford (NHLE 1182176). Take the diagonal
    // glazing bars into the actual transom, head and meeting joint.
    if(diagonal){
      section([[l,b],[r,t]],bead,quad)
      const joint=.009*Math.hypot(r,t)/(2*t)
      for(const k of [-1,1])section([[k*r,-k*t],[k*joint,-k*joint*t/r]],bead,quad)
    }
  }
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  shape.setIndex(indices)
  indexedSurface(shape)
  shape.type='Doorcase'
  return shape
}

// All depths are measured from the face-centre plane of the moving leaf.
// The head is also the transom under a fanlight. The glass is fixed,
// recessed behind the beads, and never reused as a window opening.
export function doorcase(s,{x,z,width,height,sill,trim,fanlight,fanHeight}){
  const head=sill+height,size=width>1.35?'-wide':''
  s.box(x,sill+height/2,z,width,height,depth,{doorcase:'frame'+size,trim})
  s.box(x,sill-.047,z-.023,width+.196,.084,.342,threshold(step))
  if(fanlight){
    const rail=height*.093/2.4,h=fanHeight-rail,y=head+rail+h/2
    s.box(x,y,z-.014,width,h,.026,fanlight==='festoon'?smoked:glass)
    s.box(x,y,z,width,h,depth,{doorcase:fanlight+size,trim})
  }
}
