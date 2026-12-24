import {Color} from 'three'
import {face} from '../range.js'
import {mouldings} from '../nearby.js'
import {glassFaces} from '../masonry/deepOpening.js'
import {roofPlanes,roofWing,roofFootprint} from './roofPlanes.js'
import {roofLight,leadRolls} from './leadwork.js'

// Clockwise wall-head plan, as returned by roofFootprint. Intersect
// successive inward offsets instead of shrinking about a bounding box.
// Only the skeleton solver supports reflex corners. The flat deck
// requires convexity for its unbroken triangulation.
export function roofMargins(support,edges=[],{reflex=false}={}){
  if(support.length<3||edges.length>support.length)throw Error('Invalid roof support')
  const area=support.reduce((sum,[x,z],i)=>{
    const [u,v]=support[(i+1)%support.length]
    return sum+x*v-z*u
  },0)
  if(!(area<0))throw Error('Expected clockwise roof support')
  const spans=support.map(([x,z],i)=>{
    const [u,v]=support[(i+1)%support.length],length=Math.hypot(u-x,v-z)
    const {depth=0,gutter=0}=edges[i]??{}
    if(!(length>0&&depth>=0&&gutter>=0))throw Error('Invalid roof margin')
    return {x,z,length,depth,gutter,n:[(v-z)/length,(x-u)/length],yaw:Math.atan2(z-v,u-x)}
  })
  function inset(distance){
    const plan=spans.map((span,i)=>{
      const prev=spans.at(i-1),[a,b]=prev.n,[c,d]=span.n,k=a*d-b*c
      if(!(k< -1e-7||reflex&&k>1e-7))throw Error('Invalid turn on roof support')
      const r=distance(prev),s=distance(span)
      return [span.x+(r*d-b*s)/k,span.z+(a*s-r*c)/k]
    })
    for(const [i,[x,z]] of plan.entries()){
      const [u,v]=plan[(i+1)%plan.length],{n:[a,b]}=spans[i]
      if((v-z)*a-(u-x)*b<=1e-6)throw Error('Roof margin consumes span '+i)
    }
    return plan
  }
  return {support,spans,inside:inset(s=>s.depth),eaves:inset(s=>s.depth+s.gutter),inset}
}

// The cover callback sets out pitches from the lips of the gutters.
// Flashings follow the actual cuts in the flat lead or the clipped pitches.
// Each light names its bearing wing and face, never a second pitch angle.
export function leadRoof(f,{support,y,edges=[],openings=[],cover,lights=[],rolls,
    lead='#757578',metal='#828184',lining='#685e55',thickness=.086,deckThickness=0}){
  const margins=roofMargins(support,edges),{inside,eaves,spans}=margins
  const draw=mouldings(f,640),paint=new Color(metal)
  for(const [i,s] of spans.entries()){
    const j=(i+1)%spans.length,{depth,gutter,length,yaw}=s
    const {parapet,flash=.145}=edges[i]??{}
    if(parapet)parapet(face(f,(s.x+spans[j].x)/2,(s.z+spans[j].z)/2,yaw),
      {length,y,depth,index:i})
    if(!gutter)continue
    // Shared cross sections meet along the line between the two
    // intersections, even on a battered or faceted parapet.
    const row=(k,t,h)=>[inside[k][0]+(eaves[k][0]-inside[k][0])*t,y+h,
      inside[k][1]+(eaves[k][1]-inside[k][1])*t]
    const section=[[0,flash],[.04,flash],[.04,.029],[.94,.018],[.94,.073],[1,.073]]
    for(let n=1;n<section.length;n++){
      const a=section[n-1],b=section[n]
      draw(paint,row(i,...a),row(j,...a),row(j,...b),row(i,...b))
    }
  }
  const flat=support.map(([x,z])=>[x,y,z])
  const deck=roofPlanes(f,{faces:[flat],colour:lead,flashing:metal,openings,thickness:deckThickness,lining})
  if(!cover){
    if(rolls)leadRolls(f,deck,rolls)
    return {...margins,deck}
  }
  const {wings=[],faces=[]}=cover(margins)
  const cuts=lights.map(({wing,facet,...light})=>{
    const bearing=roofWing(wings[wing])[facet]
    return roofLight(f,{...light,bearing})
  })
  const roof=roofPlanes(f,{wings,faces,colour:lead,flashing:metal,thickness,lining,openings:cuts})
  // Fold the eaves down to the trough. At an abutting wall turn the
  // lead up instead, following each cut pitch through to the ridge.
  for(const {a,b,opening} of roof.boundary){
    if(opening)continue
    const i=spans.findIndex(({n:[u,v]},i)=>[a,b].every(([x,,z])=>
      Math.abs((x-eaves[i][0])*u+(z-eaves[i][1])*v)<1e-6))
    if(i<0)continue
    const {n:[u,v],gutter}=spans[i]
    const point=([x,h,z],d,lift)=>[x+u*d,h+lift,z+v*d]
    if(gutter){
      if(Math.max(a[1],b[1])-thickness<=y+.073)continue
      const foot=([x,,z])=>[x-u*.009,y+.053,z-v*.009]
      draw(paint,point(a,-.009,0),point(b,-.009,0),foot(b),foot(a))
    }else if(edges[i]?.flash){
      const h=edges[i].flash
      draw(paint,point(a,.013,h),point(b,.013,h),point(b,.013,.018),point(a,.013,.018))
      draw(paint,point(a,.013,.018),point(b,.013,.018),point(b,.152,.009),point(a,.152,.009))
    }
  }
  if(rolls)leadRolls(f,roof,rolls)
  return {...margins,deck,roof}
}

// Double pitched glazing on a raised lead curb. The curb footprint is
// returned to the host as the opening and the flashing boundary.
export function ridgeLight(f,{x,z,y,width,depth,rise,upstand=.28,bars=12,colour='#514943',glass='#4d626b'}){
  if(!(width>0&&depth>0&&rise>0&&upstand>0&&Number.isInteger(bars)&&bars>0))
    throw Error('Invalid ridge light')
  const a=width/2,b=depth/2,base=y+upstand,top=base+rise
  const g=face(f,x,z),draw=mouldings(g,640),paint=new Color(colour)
  const pane=glassFaces(g,640),tint=new Color(glass)
  for(const k of [-1,1]){
    draw(paint,[k*a,base,-k*b],[k*a,top,0],[k*a,base,k*b])
    pane(tint,[-k*a,base,k*b],[k*a,base,k*b],[k*a,top,0],[-k*a,top,0])
    for(let i=0;i<=bars;i++){
      const u=width*(i/bars-.5)
      g.beam(u,top,0,u,base,k*b,.059,colour)
    }
  }
  g.box(0,top,0,width+.11,.082,.113,colour)
  return {plan:roofFootprint({x,z,width,depth}),upstand,apron:.134}
}
