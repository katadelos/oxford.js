import {Vector2,ShapeUtils} from 'three'
import {mouldings} from './nearby.js'
import {arcSteps,revolve,samples} from './geometry/surfaces.js'
import {material,reliefColour} from './materials.js'
import {pi,sides} from './range.js'

// In elevation. Use the same sampled arris for the reveal and the glass.
// A rising head starts at the right spring. Closes implicitly across the sill.
export function light(x,sill,width,spring,rise=0){
  const r=width/2
  const head=rise?samples(arcSteps(Math.max(r,rise),pi,.0015),
    t=>[x+r*Math.cos(pi*t),spring+rise*Math.sin(pi*t)]):[[x+r,spring],[x-r,spring]]
  return [[x-r,sill],[x+r,sill],...head]
}
export function roundel(x,y,r){
  return samples(arcSteps(r,2*pi,.0015),t=>[x+r*Math.cos(2*pi*t),y+r*Math.sin(2*pi*t)],true)
}

// A free-standing leaf, including the soffits of every opening. Use for a
// blind spandrel, a pierced tympanum or a whole elevation in a district plan.
// All contours run anticlockwise viewed from outside. Depth extends inward.
export function pierced(f,outline,holes,colour,depth,z=0){
  const draw=mouldings(f,3200),rings=[outline,...holes]
  const points=rings.flat(),at=(i,d)=>[...points[i],d]
  const [outside,...cuts]=rings.map(row=>row.map(([x,y])=>new Vector2(x,y)))
  const c=reliefColour(colour)
  for(const [a,b,d] of ShapeUtils.triangulateShape(outside,cuts)){
    draw(c,at(a,z),at(b,z),at(d,z))
    draw(c,at(d,z-depth),at(b,z-depth),at(a,z-depth))
  }
  for(const ring of rings)for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length]
    const p=[...a,z],q=[...b,z],u=[...a,z-depth],v=[...b,z-depth]
    if(ring===outline)draw(c,p,u,v,q)
    else draw(c,p,q,v,u)
  }
}

// Radial gauging, with continuous mortar behind the 6 mm open joints.
// Keep the hood and its undercut independent of the number of bricks.
export function archOrder(f,x,y,r,width,z,colours,{angle=pi,count=0,depth=.047,joint=.006}={}){
  const draw=mouldings(f,1600),outer=r+width
  const pieces=count||arcSteps(outer,angle,.0015)
  const point=(a,d,h)=>[x+d*Math.cos(a),y+d*Math.sin(a),h]
  const paints=colours.map(c=>reliefColour(c))
  for(let i=0;i<pieces;i++){
    const t=i*angle/pieces,u=(i+1)*angle/pieces,g=count?joint/(2*r+width):0
    const a=t+g,b=u-g,c=paints[i%paints.length],back=z-depth
    const A=point(a,r,z),B=point(b,r,z),C=point(b,outer,z),D=point(a,outer,z)
    const E=point(a,r,back),F=point(b,r,back),G=point(b,outer,back),H=point(a,outer,back)
    draw(c,A,D,C,B)
    draw(c,A,B,F,E)
    draw(c,D,H,G,C)
    if(g||!i)draw(c,A,E,H,D)
    if(g||i===pieces-1)draw(c,B,C,G,F)
  }
}

const lead=material('lead','#5a5650'),strap=material('iron','#3c3733')
const glass=material('paint','#384146'),stone=material('render','#d3c1a1')
export function leadLight(f,x,sill,width,spring,rise,z,{pane=glass,pitch=.116}={}){
  const r=width/2,n=Math.ceil(width/pitch),h=spring-sill
  pierced(f,light(x,sill,width,spring,rise),[],pane,.028,z)
  for(let i=1;i<n;i++){
    const t=i*2/n-1,l=h+rise*Math.sqrt(1-t*t)
    f.box(x+t*r,sill+l/2,z+.004,.009,l,.012,lead)
  }
  const m=Math.max(1,Math.round(h/(pitch*1.34))),step=h/m
  for(let i=1;i*step<h+rise-.015;i++){
    const d=i*step-h,l=d>1e-6?width*Math.sqrt(1-(d/rise)**2):width
    f.box(x,sill+i*step,z+.007,l,.009,.012,lead)
    if(i%5===0)f.box(x,sill+i*step,z+.019,l,.026,.024,strap)
  }
  for(const k of sides){
    f.box(x+k*(r-.018),sill+h/2,z+.019,.036,h,.047,strap)
    f.box(x+k*(r-.041),sill+h/2,z+.039,.011,h,.016,lead)
  }
  for(const y of rise?[sill]:[sill,spring])
    f.box(x,y+.014*(y===sill?1:-1),z+.018,width,.032,.046,strap)
  if(rise===r)archOrder(f,x,spring,r-.037,.037,z+.043,[strap])
}

// One rectangular cut, with two lights behind a turned shaft. Both beds
// bear on square blocks. Return the cut to the host's opening schedule.
export function bifora(f,x,sill,width,height,{shaft=stone,stonework=stone,depth=.32}={}){
  const y=sill+height,r=Math.min(.093,width*.071,height*.114),z=-depth*.43
  for(const k of sides)leadLight(f,x+k*width/4,sill,width/2,y,0,-depth+.025)
  f.box(x,sill-.068,.013,width+.135,.136,.147,stonework)
  f.box(x,sill-.014,.081,width+.152,.027,.054,stonework,0,0,.15)
  f.box(x,sill-.042,.089,width+.146,.009,.012,stonework)
  f.box(x,y+.082,-.035,width+.24,.164,.131,stonework)
  for(const k of sides){
    f.box(x,k<0?sill+.052:y-.052,z,r*3.59,.104,depth+.073,stonework)
    f.box(x,k<0?sill+.112:y-.112,z,r*3.82,.016,depth+.082,stonework)
  }
  const a=sill+.119,b=y-.119
  revolve(f,shaft,[[a,1.56],[a+.019,1.56],[a+.023,1.34],[a+.047,1.34],
    [a+.053,1.18],[a+.072,1.25],[a+.087,1.19],[a+.098,1],[b-.133,.91],
    [b-.122,1.08],[b-.105,1.12],[b-.087,1.03],[b-.076,1.02],[b-.034,1.48],
    [b-.026,1.54],[b-.009,1.54],[b,1.63]].map(([h,t])=>[h,t*r]),
    {x,z,steps:28,creases:[1,2,3,7,8,11,14],caps:true})
  return light(x,sill,width,y)
}

const oak=material('wood','#61362b'),recess=material('wood','#37241e')
// Planked double leaf. Stiles overlap the end grain. Bolt heads follow
// the strap, including its split tail, and stop short of the meeting bead.
export function plankDoors(f,x,sill,width,height,z,paint=oak){
  const w=width/2,n=Math.ceil(w/.147),y=sill+height/2
  f.box(x,y,z-.048,width,height,.084,recess)
  for(const k of sides){
    for(let i=0;i<n;i++){
      const u=x+k*w*(i+.5)/n
      f.box(u,y,z,w/n-.006,height-.014,.026,paint)
      f.box(u-k*(w/n/2-.005),y,z+.013,.006,height-.02,.006,paint,0,0,0)
    }
    f.box(x+k*(w-.021),y,z+.018,.042,height,.043,recess)
    for(const v of [sill+.34,sill+height-.34]){
      f.box(x+k*w*.64,v,z+.023,w*.72,.068,.017,strap)
      for(const j of sides)f.beam(x+k*w*.31,v,z+.024,x+k*w*.19,v+j*.081,z+.024,.024,strap)
      for(const u of [.34,.56,.78,.93])f.ball(x+k*u*w,v,z+.031,.014,.014,.008,strap)
      f.cyl(x+k*(w-.022),v,z+.052,.024,.024,.159,strap,16)
    }
    f.box(x+k*.115,sill+1.064,z+.026,.106,.159,.019,strap)
    f.cyl(x+k*.115,sill+1.097,z+.053,.019,.019,.055,strap,14,0,pi/2)
    archOrder(f,x+k*.115,sill+1.031,.054,.013,z+.081,[strap],{angle:2*pi,depth:.014})
  }
  f.box(x,y,z+.018,.049,height,.035,paint)
  f.box(x-.024,y,z+.035,.008,height,.008,recess)
}

// Skeleton clock fixed directly to a rendered face. Numerals are radial
// bars joining the hoops. The hands sit proud of both the dial and stays.
export function skeletonDial(f,x,y,r,{paint=strap,hour=10,minute=14}={}){
  for(const a of [.5,.638,.934,.992])
    archOrder(f,x,y,r*a,.026,.137,[paint],{angle:2*pi,depth:.043})
  function stroke(t,a,b,A,B,d=.023,z=.123){
    const u=Math.cos(t),v=Math.sin(t)
    f.beam(x+r*(u*a+v*b),y+r*(-v*a+u*b),z,x+r*(u*A+v*B),y+r*(-v*A+u*B),z,d,paint)
  }
  for(let i=0;i<60;i++){
    const t=i*pi/30
    stroke(t,0,.956,0,1.01,i%5?.011:.027)
    if(i%5)continue
    const mark=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'][i/5]
    const widths=Array.from(mark,c=>c==='I'?.071:.149)
    let u=-widths.reduce((a,b)=>a+b)/2
    for(const [j,c] of Array.from(mark).entries()){
      const w=widths[j],a=u+w/2
      if(c==='I')stroke(t,a,.65,a,.94,.031)
      else for(const k of sides)stroke(t,a+k*.061,.94,c==='X'?a-k*.061:a,.65,k>0?.016:.033)
      u+=w
    }
    if(i%10===0){
      stroke(t,0,0,0,.65,.031,.103)
      f.cyl(x+r*.52*Math.sin(t),y+r*.52*Math.cos(t),.067,.033,.033,.15,paint,10,0,pi/2)
    }
  }
  for(const [angle,length,z] of [[(hour+minute/60)*pi/6,.64,.186],[minute*pi/30,.914,.224]]){
    stroke(angle,0,-.186,0,length,.047,z)
    for(const k of sides){
      stroke(angle,0,.17,k*.062,length*.6,.025,z)
      stroke(angle,k*.062,length*.6,0,length,.025,z)
    }
  }
  f.cyl(x,y,.119,.074,.074,.261,paint,24,0,pi/2)
}
