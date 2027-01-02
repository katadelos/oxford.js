import {material,reliefColour,boardColour} from '../materials.js'
import {mouldings} from '../nearby.js'
import {Vector3} from 'three'
import {face,sides,pi} from '../range.js'
import {cap,loft,revolve,samples,sweep,arcSteps} from '../geometry/surfaces.js'
import {profile,course} from '../geometry/moulding.js'

const oak=material('wood','#62412d'),end=material('wood','#895e3b')
const pegFinish={...end,ornament:end.tint}
const vec=p=>new Vector3(...p)

// Stopped arrises. At the ends each pair of arrises nearly coincides,
// leaving square shoulders to receive a joint. Dimensions in metres.
export function timber(f,a,b,{width=.16,depth=.18,chamfer=.019,stop=.12,colour=oak}={}){
  const axis=vec(b).sub(vec(a)),length=axis.length()
  if(!(length>0&&Math.min(width,depth)>2*chamfer&&chamfer>=0))throw Error('Invalid timber section')
  axis.normalize()
  const u=axis.clone().cross(Math.abs(axis.z)<.96?new Vector3(0,0,1):new Vector3(0,1,0)).normalize()
  const v=u.clone().cross(axis)
  const w=width/2,d=depth/2
  function ring(t,r){
    const centre=vec(a).addScaledVector(axis,t)
    const outline=r?[[-w+r,-d],[w-r,-d],[w,-d+r],[w,d-r],[w-r,d],[-w+r,d],[-w,d-r],[-w,-d+r]]:
      [[-w,-d],[w,-d],[w,d],[-w,d]]
    return outline.map(([x,y])=>centre.clone().addScaledVector(u,x).addScaledVector(v,y).toArray())
  }
  const s=Math.min(stop,length*.19),run=Math.min(.18*length,3*chamfer)
  const rings=chamfer&&s>0?[ring(0,.0001),ring(s,.0001),ring(s+run,chamfer),
    ring(length-s-run,chamfer),ring(length-s,.0001),ring(length,.0001)]:[ring(0,chamfer),ring(length,chamfer)]
  // Follow the long arrises even through a sloping tie. Around the
  // bevel the two adjoining faces share the same fibre at the corner.
  const across=u.clone().add(v),point=new Vector3()
  const finish=boardColour(colour,p=>{
    point.fromArray(p)
    return [point.dot(axis),point.dot(across)]
  })
  loft(f,finish,rings,{smooth:false,range:250})
  // The saw exposes the same growth rings on both ends. Carry the
  // cross section relative to an inferred heart outside the squared baulk.
  const heart=vec(a).addScaledVector(u,-w*1.28).addScaledVector(v,.59*d)
  const cut=boardColour(colour,p=>{
    point.fromArray(p).sub(heart)
    return [point.dot(u),point.dot(v)]
  })
  if(cut.finishId!==17)cut.finishId=29
  const draw=mouldings(f,250)
  cap(draw,cut,rings[0].slice().reverse())
  cap(draw,cut,rings.at(-1))
  return rings
}

// The brace follows a quadratic centre line in any vertical plane.
export function brace(f,a,control,b,{width=.148,depth=.125,colour=oak}={}){
  const p=vec(a),q=vec(control),r=vec(b)
  const radius=q.distanceTo(p.clone().lerp(r,.5))
  const n=arcSteps(Math.max(.001,radius),pi/2,.003)
  const rail=samples(n,t=>p.clone().lerp(q,t).lerp(q.clone().lerp(r,t),t).toArray())
  const w=width/2,d=depth/2,c=Math.min(w,d)*.24
  const up=q.clone().sub(p).cross(r.clone().sub(p)).normalize().toArray()
  return sweep(f,reliefColour(colour,'wood'),rail,[[-w+c,-d],[w-c,-d],[w,-d+c],[w,d-c],
    [w-c,d],[-w+c,d],[-w,d-c],[-w,-d+c]],{up,closed:true,caps:true,range:250})
}

export function pendant(f,x,y,z,{radius=.105,length=.47,colour=end}={}){
  const p=profile(.09,0).ovolo(.48,.16).cavetto(-.34,.14).astragal(.054)
    .projection(.23).cymaRecta(.43,.39).fillet(.202)
  revolve(f,reliefColour(colour,'wood'),p.points.map(([r,h])=>[y+(h-1)*length,r*radius]),
    {x,z,steps:8,faceted:true,caps:true,range:140})
}

function peg(f,x,y,z){
  f.cyl(x,y,z,.021,.021,.024,pegFinish,8,0,pi/2)
}

// One transverse frame. The ridge runs along z. The short length of
// collar purlin above a crown post shows the longitudinal joint.
export function truss(f,{style='hammerbeam',span=6.8,seat=1.56,rise=2.7,depth=.92,colour=oak}={}){
  const r=span/2,peak=seat+rise
  const beam=(a,b,width=.197)=>timber(f,[...a,0],[...b,0],{width,colour})
  const post=(x,b,h)=>{beam([x,b],[x,h],.216);peg(f,x,b+.081,.091);peg(f,x,h-.071,.091)}
  const bow=(x,y,u,v,a,b)=>brace(f,[x,y,0],[u,v,0],[a,b,0],{colour})
  if(!['hammerbeam','crown-post','queen-post','arch-braced'].includes(style))throw Error('Unknown truss')
  f.box(0,peak-.046,0,.126,.23,depth,colour)
  const collar=style==='crown-post'?.68:style==='hammerbeam'?.65:.56
  const half=r*(1-collar),level=seat+rise*collar
  beam([-half,level],[half,level],.178)
  if(style==='queen-post'||style==='crown-post')beam([-r,seat],[r,seat],.235)
  if(style==='crown-post'){
    post(0,seat,level-.166)
    f.box(0,level-.17,0,.204,.18,depth,end)
    for(const y of [seat+.19,level-.342])f.box(0,y,0,.283,.12,.238,end)
    for(const k of sides)bow(0,seat+.821,0,level-.21,k*half*.821,level)
  }
  for(const k of sides){
    const x=r*k,u=half*k
    beam([x,seat],[0,peak],.203)
    f.box(x,seat-.171,0,.262,.211,depth,colour)
    f.box(x*.53,seat+rise*.47+.11,0,.149,.186,depth,end)
    post(x,.16,seat)
    f.box(x,.147,0,.317,.276,.364,end)
    if(style==='queen-post'){
      post(u,seat,level)
      beam([x*.942,seat],[u,level-.28],.136)
      bow(u,seat+.74,u,level-.21,u*.368,level)
    }else if(style==='hammerbeam'){
      const a=x*.649
      beam([x,seat],[a*.88,seat],.225)
      bow(x,.246,x*.892,seat-.419,a,seat)
      post(a,seat,seat+rise*.351)
      pendant(f,a,seat-.069,0)
      bow(a,seat,a*.79,level-.182,u*.41,level)
      for(let i=1;i<=3;i++){
        const t=i*.086
        beam([x*(1-t),seat],[x*(1-t),seat+rise*t],.067)
      }
    }else if(style==='arch-braced'){
      bow(x,.26,x*.824,level-.12,u*.24,level)
      beam([u*.697,level],[u*.697,peak-rise*half*.697/r],.123)
    }
    peg(f,x,seat,.093)
    peg(f,u,level,.094)
  }
}

// A stepped corbel with an ogee cut under the projecting nose.
export function corbel(f,{x=0,y=0,z=0,width=.224,height=.44,depth=.269,colour=oak}={}){
  const path=profile(0,0).projection(depth*.27).fillet(height*.123)
    .cymaReversa(depth*.54,height*.547).fillet(height*.088)
    .ovolo(depth*.19,height*.133).fillet(height*.109).projection(-depth).points
  loft(f,reliefColour(colour,'wood'),sides.map(k=>path.map(([d,h])=>[x+k*width/2,y-height+h,z+d])),
    {smooth:false,caps:true,range:185})
}

// The exposed face carries a stopped moulding between the post seats.
export function bressummer(f,{width=4.22,y=.16,z=0,height=.276,depth=.215,stop=.184,colour=oak}={}){
  const r=width/2-stop
  if(!(r>0))throw Error('Bressummer stops meet')
  timber(f,[-width/2,y,z],[width/2,y,z],{width:height,depth,stop,colour})
  const section=profile(-.004,0).projection(.027).ovolo(.022,.021)
    .fillet(.012).cavetto(-.028,.036).astragal(.011).weather(.025,.014)
  course(f,reliefColour(end,'wood'),[[-r,y-height*.33,z+depth/2],[r,y-height*.33,z+depth/2]],section.points,{range:185})
  for(const k of sides)for(const h of [-1,1])peg(f,k*(r+stop/2),y+h*height*.202,z+depth/2)
}

// A projected floor bears on the joists and the paired return braces.
export function jetty(f,{width,height,projection=.63,spacing=.42,colour=oak}){
  const count=Math.ceil(width/spacing)
  bressummer(f,{width,y:height,z:projection,colour})
  for(let i=0;i<count;i++){
    const x=width*((i+.5)/count-.5)
    f.box(x,height-.252,projection/2,.13,.223,projection+.37,colour)
    f.box(x,height-.252,projection+.191,.131,.212,.02,pegFinish)
  }
  f.box(0,height-.254,-.089,width,.236,.178,colour)
  f.box(0,height-.134,projection/2,width,.044,projection,oak)
  for(const k of sides){
    const x=k*(width/2-.173)
    brace(f,[x,height-1.14,0],[x,height-.49,.082],[x,height-.329,projection],{colour})
    corbel(f,{x,y:height-.708,colour})
    pendant(f,x,height-.349,projection+.038)
  }
}

// A raking scalloped verge, with a turned drop at the ridge.
export function bargeboard(f,{width,base,rise,z=0,colour=oak}){
  const r=width/2
  for(const k of sides){
    const run=Math.hypot(r,rise),count=Math.ceil(run/.341)
    const line=(t,d,b)=>[k*(t*r-d*rise/run),base+(1-t)*rise-d*r/run,z+b]
    const rings=samples(count*8,t=>{
      const d=.177+.069*Math.cos(2*pi*t*count)
      return [line(t,-.048,0),line(t,-.048,.106),line(t,d,.106),line(t,d,0)]
    })
    loft(f,reliefColour(colour,'wood'),rings,{smooth:false,caps:true,range:250})
    timber(f,line(0,-.045,.09),line(1,-.045,.09),{width:.071,depth:.064,chamfer:.01,colour:end})
  }
  pendant(f,0,base+rise,z+.086)
}

export function timberFrame(f,{style='close',width=4.22,storey=2.32,projection=.63,rise=1.47,colour=oak,plaster='#e1d2b8'}={}){
  const r=width/2,bays=4
  if(!colour.role)colour=material('wood',colour)
  if(!plaster.role)plaster=material('render',plaster)
  jetty(f,{width,height:storey,projection,colour})
  for(const i of [0,1]){
    const g=face(f,0,projection*i),y=i*storey,h=y+storey-(i?0:.37)
    g.box(0,(h+y)/2,-.119,width,h-y,.19,plaster)
    for(const b of [y,h])g.box(0,b+.065,0,width,.131,.156,colour)
    for(let j=0;j<=bays;j++){
      const x=(width-.152)*(j/bays-.5)
      timber(g,[x,y+.068,0],[x,h+.067,0],{colour})
      if(j===bays)continue
      const step=(width-.152)/bays
      if(!i){
        const k=j<2?1:-1
        brace(g,[x+(k<0?step:0),y+.224,0],[x+step*(k>0?.32:.68),h-.5,0],[x+(k>0?step:0),h,0],{colour})
      }else if(style==='herringbone'){
        const m=x+step/2
        g.box(m,(y+h)/2,0,.084,h-y,.108,colour)
        const count=Math.max(1,Math.round((h-y-.21)/.52)),pitch=(h-y-.21)/count
        for(let l=0;l<count;l++)for(const k of sides){
          const t=y+.166+l*pitch
          g.beam(m,t+pitch*.81,0,m+k*(step/2-.065),t,0,.094,{...colour,ornament:colour.tint})
        }
      }else for(const t of [1/3,2/3])g.box(x+t*step,(y+h)/2,0,.084,h-y,.122,colour)
    }
  }
  const base=2*storey+.12
  f.gable(0,base,projection-.094,.184,rise,width,plaster,pi/2)
  const divisions=Math.max(1,Math.round(r/.5))
  for(let i=1-divisions;i<divisions;i++){
    const x=i*r/divisions,h=rise*(1-Math.abs(x)/r)
    f.box(x,base+h/2,projection,.111,h,.116,colour)
  }
  bargeboard(f,{width:width+.32,base:base-.085,rise:rise+.231,z:projection+.025,colour})
}
