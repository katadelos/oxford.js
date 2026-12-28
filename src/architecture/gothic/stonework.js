// Gothic assemblies use the same arched plates and shafts from a niche
// up to a gateway. Local +z faces the viewer, the opening springs at y.
import {reliefColour} from '../materials.js'
import {face,sides,pi} from '../range.js'
import {mouldings} from '../nearby.js'
import {section,archPath} from '../profiles.js'
import {stoneTrace} from '../stoneTrace.js'
import {loft,revolve,samples,sweep} from '../geometry/surfaces.js'
import {course,profile} from '../geometry/moulding.js'
import {column} from '../classical/orders.js'
import {spire,belfry,finial} from '../roofs/crowns.js'
import {vault} from './vaults.js'
import {statue} from '../../activity/people/statue.js'

const ash=reliefColour('#c5af8b','ashlar'),pale=reliefColour('#e0ceaa','ashlar'),shadow=reliefColour('#a38e72','ashlar')
const rect=(w,b,t)=>[[-w,b],[-w,t],[w,t],[w,b]]
const foil=(x,y,r,n)=>samples(8*n,t=>{
  const a=2*pi*t,d=r*(.78+.22*Math.cos(n*a))
  return [x+d*Math.cos(a),y+d*Math.sin(a)]
},true)

// A pierced plate with actual front and back arrises. The blind backing
// belongs to the host so the same plate can serve an open or closed bay.
function plate(f,bound,cuts,depth){
  const trace=stoneTrace(mouldings(f,380))
  trace.plane(ash,0,bound,cuts)
  trace.plane(ash,-depth,bound,cuts)
  trace.bevel(ash,bound,0,bound,-depth)
  for(const cut of cuts)trace.bevel(shadow,cut,0,cut,-depth)
}

export function parapet(f,{width=3,y=0,height=.6,depth=.15,count=5}={}){
  const bay=width/count,r=Math.min(.404*bay,.39*height)
  const cuts=Array.from({length:count},(_,i)=>foil((i+.5)*bay-width/2,y+height/2,r,4))
  plate(f,rect(width/2,y,y+height),cuts,depth)
  const shape=profile(-depth-.03,0).projection(depth+.073).fillet(.057).weather(.034,.034)
  course(f,pale,[[-width/2,y+height,0],[width/2,y+height,0]],shape.points)
}

function arch(f,r,y,h,orders,cusps){
  const draw=mouldings(f,380)
  const head=archPath(0,y,r,h,true,10)
  for(let i=0;i<orders;i++){
    const d=i*r*.106,z=.047*r*i
    section(head,[[d,z-.078*r],[d,z],[d+.033*r,z+.043*r],
      [d+.076*r,z+.043*r],[d+.106*r,z],[d+.106*r,z-.05*r]],
      (...p)=>draw(i%2?ash:pale,...p))
  }
  if(!cusps)return head
  const side=k=>[[1,0],[.99,.104],[.933,.252],[.817,.339],[.684,.378],[.57,.365],
    [.619,.49],[.57,.635],[.43,.742],[.212,.84],[0,.904]].map(([u,v])=>[k*u*r,y+v*h])
  const inner=[...side(-1),...side(1).reverse().slice(1)]
  // A cusp meets the outer arch at the spring on each side.
  const path=[...head,...inner.slice(1,-1).reverse()]
  const trace=stoneTrace(draw)
  trace.plane(ash,0,path)
  trace.bevel(ash,path,0,path,-.081*r)
  trace.plane(ash,-.081*r,path)
  section(inner,[[0,0],[.037*r,.028*r],[.071*r,0]],(...p)=>draw(pale,...p))
  return head
}

// Tapered weathered offsets and the separate sloping flyer springing
// from the outer pier. Depth is measured perpendicular to the wall.
export function buttress(f,{width=.94,depth=1.55,height=6,stages=3,flying=false,span=3.2}={}){
  const ring=(y,r,d)=>[[-r,y,0],[-r,y,d],[r,y,d],[r,y,0]]
  for(let i=0;i<stages;i++){
    const y=height*i/stages,top=height*(i+1)/stages
    const r=width*(.5-.187*i/stages),d=depth*(1-.5*i/stages)
    const R=width*(.5-.187*(i+1)/stages),D=depth*(1-.5*(i+1)/stages)
    const rows=[ring(y,r,d),ring(top-.306,r,d),ring(top-.272,r+.057,d+.084),
      ring(top-.216,r+.057,d+.084),ring(top,R,D)]
    for(let k=1;k<rows.length;k++)loft(f,k===1?ash:pale,rows.slice(k-1,k+1),{smooth:false,caps:k===4&&i===stages-1})
  }
  if(flying){
    const g=face(f,width*.207,0,pi/2),draw=mouldings(g),trace=stoneTrace(draw)
    const arc=samples(16,t=>[span*(1-Math.cos(t*pi/2)),height-1.4+2.34*Math.sin(t*pi/2)])
    const shape=[[0,height-.08],...arc,[span,height+1.57]]
    trace.plane(ash,0,shape);trace.plane(ash,-width*.414,shape)
    trace.bevel(ash,shape,0,shape,-width*.414)
    section(arc,[[0,.02],[.078,.066],[.161,0]],(...p)=>draw(pale,...p))
    course(g,pale,[[0,height-.08,0],[span,height+1.57,0]],
      profile(-width*.414-.044,0).projection(width*.414+.092).fillet(.102).points)
    spire(face(f,0,depth*.26),{y:height,height:1.66,radius:width*.302,sides:4,crockets:3})
  }
}

export function branchingPier(f,{height=4.2,radius=.45,count=8,reach=1.8}={}){
  column(f,{height,radius,order:'gothic',cluster:count})
  for(let i=0;i<count;i++){
    const a=i*2*pi/count
    const path=samples(12,t=>{
      const r=radius*.73+reach*(1-Math.cos(t*pi/2))
      return [r*Math.sin(a),height-.055+reach*Math.sin(t*pi/2),r*Math.cos(a)]
    })
    sweep(f,pale,path,[[-.118,0],[-.084,-.08],[0,-.123],[.084,-.08],[.118,0],[0,.075]],
      {up:[-Math.sin(a),0,-Math.cos(a)],closed:true,caps:true})
  }
}

export function turret(f,{y=0,radius=1.4,count=8}={}){
  belfry(f,{y,radius,sides:count,height:2.67})
  belfry(f,{y:y+2.72,radius:radius*.74,sides:count,height:1.91,louvres:0})
  spire(f,{y:y+4.64,radius:radius*.78,height:3.09,sides:count,crockets:4})
}

// Canopy on a rectangular plan. The soffit is a small groin vault and
// the tracery on the parapet is cut through on all three exposed sides.
function canopy(f,w,d,spring,openBack){
  const r=w/2,h=w*.419,top=spring+h+.209
  function flank(g,width){
    const head=arch(g,width*.422,spring,h,2,true)
    const outer=[[-width/2,spring],...head,[width/2,spring],[width/2,top],[-width/2,top]]
    plate(g,outer,[],.096)
    parapet(g,{width,y:top,height:.266,depth:.086,count:Math.max(2,Math.round(width/.313))})
  }
  flank(f,w)
  if(openBack)flank(face(f,0,-d,pi),w)
  else f.box(0,(spring+top)/2,-d+.04,w,top-spring,.088,shadow)
  for(const k of sides)flank(face(f,k*r,-d/2,k*pi/2),d)
  vault(face(f,0,-d/2),{width:w-.106,depth:d-.106,style:'rib',y:spring,rise:h*.945,ribWidth:.044})
  f.box(0,top-.055,-d/2,w,.11,d,ash)
  for(const k of sides)for(const z of [-.07,.07-d]){
    const g=face(f,k*(r-.07),z)
    spire(g,{y:top+.071,radius:.127,height:.675,sides:4})
  }
  return top+.35
}

export function niche(f,{width=1.38,depth=.98,y=0,spring=2.23,figure='frideswide',
    openBack=false,seat=false}={}){
  const b=y+(seat?.48:.306),r=width/2
  if(!openBack)f.box(0,(y+spring)/2,-depth+.04,width,spring-y,.088,shadow)
  f.box(0,(y+b)/2,-depth/2,width,b-y,depth,ash)
  course(f,pale,[[-r,b-.117,0],[r,b-.117,0]],profile(-depth,0).projection(depth+.026)
    .ovolo(.038,.076).fillet(.041).points)
  for(const k of sides)for(const z of [-.07,.07-depth])
    column(f,{x:k*(r-.08),z,y:b,height:spring-b,radius:.087,order:'gothic',cluster:4})
  if(figure){
    const t=(spring-b)*.126
    revolve(f,pale,[[b,.303],[b+.047,.303],[b+t-.07,.2],[b+t,.31]],{z:-depth*.51,steps:8,faceted:true,caps:true})
    statue(f,figure,0,b+t,-depth*.51,(spring-b)*.864)
  }
  return canopy(f,width,depth,spring,openBack)
}

export function monument(f,{kind='shrine',figures=['fell','frideswide','wolsey']}={}){
  if(kind==='sedilia'||kind==='reredos'){
    for(let i=-1;i<=1;i++)niche(face(f,i*1.38,0),{seat:kind==='sedilia',figure:kind==='sedilia'?null:figures[i+1],
      spring:kind==='reredos'&&!i?2.87:2.23})
    return
  }
  if(kind==='cross'){
    for(let i=0;i<3;i++)f.box(0,.098+i*.196,0,2.7-i*.43,.196,2.7-i*.43,ash)
    const h=niche(face(f,0,.69),{y:.588,spring:2.79,openBack:true,depth:1.38})
    spire(f,{y:h,height:1.84,radius:.65,sides:4,crockets:4})
    f.box(0,h+2.93,0,.084,.697,.084,pale)
    f.box(0,h+3.03,0,.405,.08,.08,pale)
    return
  }
  if(kind==='tomb'){
    f.box(0,.456,0,2.46,.912,1.02,ash)
    for(const k of sides){
      const g=face(f,0,k*.54,k<0?pi:0)
      for(let j=-2;j<=2;j++){
        const q=face(g,.461*j,0)
        arch(q,.177,.548,.201,2,true)
        for(const u of sides)q.cyl(u*.196,.33,0,.024,.036,.436,pale,8)
      }
    }
    f.box(0,.954,0,2.61,.11,1.19,pale)
    f.box(0,1.037,0,2.51,.062,1.11,shadow)
    return
  }
  const h=niche(f,{figure:kind==='memorial'?null:figures[1],openBack:kind==='shrine'})
  if(kind==='memorial'){
    f.box(0,1.235,-.78,.934,1.42,.208,pale)
    f.box(0,1.27,-.657,.073,.837,.054,{ornament:shadow})
    f.box(0,1.426,-.657,.463,.072,.054,{ornament:shadow})
  }
  finial(face(f,0,-.49),{y:h,radius:.215,height:1.23})
}

// Keep the passage void and both stepped portal faces on a common arch.
export function gateway(f,{width=3.4,depth=3,spring=3.28,rise=2.18,orders=3}={}){
  const r=width/2,t=spring+rise+.98,w=r+.97
  const head=archPath(0,spring,r,rise,true,10)
  const trace=stoneTrace(mouldings(f,640))
  const surround=[[-w,0],[-r,0],...head,[r,0],[w,0],[w,t],[-w,t]]
  trace.plane(ash,0,surround);trace.plane(ash,-depth,surround)
  trace.bevel(ash,surround,0,surround,-depth)
  for(const q of [f,face(f,0,-depth,pi)]){
    arch(q,r,spring,rise,orders,false)
    for(const k of sides)for(let i=0;i<orders;i++)
      column(q,{x:k*(r+.104+.182*i),z:.065+.068*i,height:spring,radius:.092,order:'gothic'})
  }
  parapet(f,{y:t,width:w*2,count:9})
}
