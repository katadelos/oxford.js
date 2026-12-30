import {retain} from '../core/placement.js'
import {material,reliefColour} from '../architecture/materials.js'
import {face,pi,sides} from '../architecture/range.js'
import {archPath,section} from '../architecture/profiles.js'
import {mouldings} from '../architecture/nearby.js'
import {insetContour,stoneTrace} from '../architecture/stoneTrace.js'
import {loft,revolve,sweep,cap} from '../architecture/geometry/surfaces.js'
import {profile} from '../architecture/geometry/moulding.js'
import {roundel,cuspedHead} from '../architecture/gothic/tracery.js'
import {vaultRib} from '../architecture/gothic/vaults.js'

const bath=reliefColour('#d7c6a4','ashlar'),light=reliefColour('#e5d3ae','ashlar')
const bed=reliefColour('#ad9778','ashlar'),vault=reliefColour('#bca784','ashlar')
const iron=material('iron','#393532'),bolt=material('iron','#655746')
const r=1.33,start=2.074

// Street View 4JM-ajMJAWfB0pJsgG18bQ and GCafqEUlpSSAxH1_KqNtVg,
// June 2022, read from opposite ends. The two rolls continue past
// springing to a *flat* chamfered foot. Only the label has stops.
// Secondary gate VzobYxjOmm4hRnD3PUgk5Q has lower stops at the foot.
// Sections, pocket and stone beds inferred. Turl in POX0064486.
const lower=profile(-.39,0,.0004).projection(.076).ovolo(.026,.022).fillet(.017)
  .projection(-.004).fillet(.007).projection(.004).torus(.018,.039)
  .projection(-.023).fillet(.008).ovolo(.035,.024).fillet(.015)
  .projection(-.008).fillet(.014).cavetto(.135,.121).projection(.016)
  .fillet(.018).ovolo(.036,.031).fillet(.023).projection(-.004)
  .fillet(.005).projection(.004).torus(.017,.036).fillet(.027)
  .projection(.039).fillet(.042).ovolo(.058,.056).fillet(.012)
const arris=lower.points.map(([z,u])=>[u,z])
const outer=arris.at(-1)[0]
const label=[[-.048,-.004],[-.048,.054],[-.029,.074],[-.021,.092],
  [-.013,.092],[-.013,.087],[-.009,.087],[-.009,.092],[.008,.092],[.048,.012],[.048,-.006]]

function cutOrder(g,head,{street,secondary,top}){
  const draw=mouldings(g,1050),trace=stoneTrace(draw)
  const spring=head[0][1],foot=street?(secondary?.184:.608):.18
  const shape=street?arris:[[0,-.16],[0,-.069],[.054,-.024],[.071,-.024],[.088,-.042],
    [.124,-.042],[.142,-.009],[.177,0]]
  const edge=shape.at(-1)[0],s=r+edge
  // A recessed mortar bed crosses the full jamb, including the rolls.
  // End at exactly z=0 so the final fillet dies into the plain wall.
  const courses=Math.round((spring-foot)/.387),joints=new Set(),left=[]
  for(let i=0;i<courses;i++){
    const y=foot+i*(spring-foot)/courses
    if(i){
      left.push([-r,y-.0035])
      joints.add(left.length)
      left.push([-r,y-.0015])
      joints.add(left.length)
      left.push([-r,y+.0015],[-r,y+.0035])
    }else left.push([-r,y])
  }
  const path=[...left,...head,...left.slice().reverse().map(([,y])=>[r,y])]
  const mould=shape.map(([u,z])=>[-u,z])
  const joint=mould.map(([u,z],i)=>i&&i<mould.length-1?[u-.002,z-.002]:[u,z])
  const rows=sweep(g,bath,path.map(([x,y])=>[x,y,0]),mould,{
    up:[0,0,1],range:1050,sectionAt:i=>joints.has(Math.min(i,path.length-1-i))?joint:mould
  })
  // Take the spandrel edge from the same mitres as the arch.
  const rim=rows.slice(left.length,-left.length).map(row=>row.at(-1).slice(0,2))
  // The width of the cut is the outer arris. There is no facing at the
  // jamb outside the bed, so close the two spandrels independently.
  const apex=(rim.length-1)/2
  for(const k of sides){
    const a=k<0?rim.slice(0,apex+1):rim.slice(apex).reverse()
    trace.plane(bath,0,[[k*s,top],[0,top],...a.reverse()])
  }
  const end=shape[0][1]
  for(const k of sides){
    const base=[[k*r,end],[k*r,-.153],[k*(r+edge*.68),.026],[k*s,.026],[k*s,end]]
    const rings=[[-1,0],[foot-.053,0],[foot-.035,.009],[foot-.009,.009],[foot,0]]
    loft(g,bath,rings.map(([y,d])=>base.map(([x,z])=>[x,y,z>0?z+d:z])),{smooth:false,caps:true})
  }
  if(!street)return
  const y=top-.091,w=s+.042
  const rail=[[-w-.133,spring],[-w,spring],[-w,y],[w,y],[w,spring],[w+.133,spring]]
  section(rail,label,(...p)=>draw(bath,...p),row=>cap(draw,bath,row))
  section(rim,label,(...p)=>draw(light,...p),row=>cap(draw,light,row))
  // The pierced-looking devices in the two corners are sunk into a
  // solid spandrel. Their backgrounds stay pale in the oblique view.
  for(const k of sides){
    const a=roundel(k*(s-.22),y-.205,.145,4),b=insetContour(a,.019)
    const boundary=roundel(k*(s-.22),y-.205,.175)
    trace.plane(light,.055,boundary,[a])
    trace.bevel(bath,boundary,.055,boundary,-.002)
    trace.bevel(bath,a,.055,b,.016)
    trace.plane(bed,.016,b)
    const wedge=[[k*(s-.423),y-.089],[k*(s-.855),y-.089],[k*(s-.47),y-.256]]
    const inner=insetContour(wedge,.021)
    trace.plane(bath,.043,wedge,[inner])
    trace.bevel(bath,wedge,.043,wedge,-.002)
    trace.bevel(light,inner,.043,inner,.008)
    for(const u of [spring-.032,spring])
      g.box(k*(w+.065),u,.036,.21,.035,u===spring?.208:.143,bath)
  }
}

// The framed right leaf seen from the north has two columns, long
// panels at the bottom and in the third row, with a chevron above.
// Hinge straps are on the back. Pin size, fixings and opposing leaf
// are deductions. Fold both leaves into the pockets as in the model.
function leaf(host,k,head,secondary){
  const hinge=.574,length=1.304
  const f=retain(face(host,k*(r-.066),-hinge,-k*pi/2),'passage')
  const timber=material('wood',secondary?'#354137':'#503629')
  const frame=reliefColour(timber),infill=reliefColour(secondary?'#2a362d':'#412c22','wood')
  const paint=reliefColour(secondary?'#425147':'#654634','wood')
  const spring=head[0][1],seat=.026,top=spring-.055
  const half=head.slice(0,(head.length+1)/2).map(([x,y])=>[-k*(r+x)*length/r,y-.033])
  const outline=[[0,seat],...half,[-k*length,seat]],holes=[]
  // One common web carries the panels and the shaped head rail.
  const field=(a,b,c,d)=>[[-k*a,b],[-k*a,d],[-k*c,d],[-k*c,b]]
  if(secondary){
    for(let i=0;i<3;i++){
      const x=-k*(i+.5)*length/3
      holes.push([[x-.156,.158],...cuspedHead(x,spring-.297,.156,.226),[x+.156,.158]])
    }
  }else{
    for(const [a,c] of [[.102,.602],[.702,1.202]])
      for(const [b,d] of [[.165,.798],[.899,1.196],[1.291,top-.479],[top-.38,top-.08]])
        holes.push(field(a,b,c,d))
  }
  const peak=Math.min(spring+.308,head[(head.length-1)/2][1]-.278)
  holes.push([[-k*.17,top+.057],[-k*.652,peak],[-k*1.134,top+.057]])
  const trace=stoneTrace(mouldings(f,520))
  trace.plane(frame,.045,outline,holes)
  trace.bevel(infill,outline,.045,outline,-.045)
  trace.plane(infill,-.045,outline)
  for(const hole of holes){
    let p=hole,z=.045
    for(const [d,u,c] of secondary?[[.013,.028,paint],[.021,.009,infill]]:[[.008,.035,paint],[.012,.035,frame],[.012,.03,infill],
      [.024,.017,frame],[.034,.017,infill],[.065,.036,paint],[.071,.036,frame]]){
      const edge=insetContour(hole,d)
      trace.bevel(c,p,z,edge,u)
      p=edge;z=u
    }
    trace.plane(frame,z,p)
  }
  f.box(-k*length/2,.083,.051,length-.012,.089,.024,timber)
  // The pintle hooks into the stone return beside the hinge stile.
  for(const y of [.345,1.24,spring-.221]){
    const x=k*.025
    f.box(x,y,-.025,.096,.158,.12,iron)
    revolve(f,iron,[[y-.123,.014],[y-.105,.027],[y-.092,.027],[y-.092,.021],
      [y+.087,.021],[y+.089,.027],[y+.106,.027],[y+.126,.012]],{x,z:.05,steps:14,caps:true})
    for(const v of [-.059,0,.059])f.cyl(x,y+v,.05,.032,.032,.054,bolt,14)
    f.box(-k*.221,y,.05,.477,.053,.013,iron)
    f.box(-k*.402,y,-.05,.853,.064,.013,iron)
    for(const v of [.056,.104,.386,.431])f.ball(-k*v,y,.059,.009,.009,.006,bolt)
  }
  const handle=-k*(length-.087)
  f.box(handle,1.04,.054,.112,.184,.018,iron)
  for(const u of sides)for(const v of sides)f.ball(handle+u*.043,1.04+v*.073,.066,.007,.007,.006,bolt)
  const rail=[[handle,.975,.06],[handle,.975,.119],[handle,1.105,.119],[handle,1.105,.06]]
  sweep(f,bolt,rail,roundel(0,0,.012),{up:[1,0,0],closed:true,range:185})
}

function ribs(g,depth,head){
  const step=(depth-start)/2,crown=head[(head.length-1)/2][1]
  for(let i=0;i<2;i++){
    const z=-start-step*(i+.5)
    for(const k of sides)vaultRib(g,head.map(([x,y])=>[x,y-.025,z+k*x*step/(2*r)]),bath,.148)
    const boss=retain(g,'boss')
    revolve(boss,light,[[-.22,.048],[-.198,.099],[-.156,.134],[-.146,.179],
      [-.12,.181],[-.106,.16],[-.074,.165],[.019,.112]].map(([h,d])=>[crown+h,d]),{z,steps:20,caps:true})
    for(let j=0;j<8;j++){
      const a=j*pi/4
      boss.ball(.107*Math.sin(a),crown-.175,z+.107*Math.cos(a),.041,.054,.041,bath)
    }
  }
  for(let i=0;i<=2;i++){
    const z=-start-i*step+(i===2?.206:0)
    vaultRib(g,head.map(([x,y])=>[x,y-.026,z]),light,.172)
    for(const k of sides){
      const spring=head[0][1]
      revolve(g,bath,[[-.281,.038],[-.24,.065],[-.178,.083],[-.081,.143],
        [-.065,.139],[-.052,.166],[0,.166]].map(([h,d])=>[spring+h,d]),
        {x:k*r,z,steps:16,caps:true})
    }
  }
}

export function turlPassage(f,rear,{x,height,depth,secondary}){
  const g=face(f,x,0),spring=height-1.067
  const head=archPath(0,spring,r,height-spring,true,31)
  // POX0065014 has the pointed vault returning into Front Quad.
  // POX0423118 has a much flatter opening on the chapel side.
  const exit=secondary?archPath(0,spring+.23,r,height-spring-.23,false,31):head
  for(const [wall,u,street,id,curve] of [[f,x,true,'passage',head],[rear,-x,false,'exit',exit]]){
    const top=height+(street?.602:.263)
    wall.aperture({x:u,width:2*(r+(street?outer:.177)),top,part:id})
    wall.part(id,{kind:'passage',x:u,width:2*r,y:height/2,z:-depth/2,height,spring:curve[0][1],depth,gates:true})
    cutOrder(face(wall,u,0),curve,{street,secondary,top})
  }
  // The cut masonry and boarding use the same head. There is room
  // above the two folded leaves before the barrel starts again.
  const draw=mouldings(g,1100),trace=stoneTrace(draw)
  for(const [a,b,A,B] of [[-.39,-.506,head,head],[-start,-depth+.16,head,exit]]){
    for(let j=1;j<A.length;j++)draw(vault,[...A[j-1],a],[...A[j],a],[...B[j],b],[...B[j-1],b])
    const z=a===-start?a:b
    for(const k of sides){
      const half=head.filter(([x])=>x*k>=0)
      trace.plane(vault,z,[...half,[k*r,height]])
    }
  }
  for(const k of sides)leaf(g,k,head,secondary)
  if(!secondary)ribs(g,depth,head)
}
