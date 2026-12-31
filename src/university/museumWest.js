import {building} from '../architecture/building.js'
import {face,sides,pi} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {masonryFaces} from '../architecture/mitredRange.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {roundel} from '../architecture/gothic/tracery.js'
import {archPath,section} from '../architecture/profiles.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {laidEaves} from '../architecture/roofs/cover.js'
import {carving} from '../architecture/ornament/relief.js'
import {bath,trim,marl,stone,elevation,windows,lower,upper,patera,eyeLight} from './museumLights.js'
import {portal} from './museumPortal.js'

const slate=material('slate','#63696a'),iron=material('iron','#403f3a')
const lead=material('lead','#686862'),glass=reliefColour('#53616b')
const w=59.62,d=11.96,h=12.26,rise=8.22,towerWidth=8.16,thrust=1.56
const ledge=profile(-.06,-.148,.0008).projection(.136).drip(.018,.009).projection(.029)
  .ovolo(.013,.012).fillet(.019).projection(-.005).fillet(.005).projection(.005)
  .fillet(.052).weather(.147,.06).points

// Each cheek starts on the front edge of the main roof and dies on
// the pitch at the dormer's ridge. A triangular frame carries a
// narrowing strip of glazing. Smaller vents sit up the main pitch.
function dormer(g){
  const slope=rise/(d/2),z=-.385,y=h-slope*z+.174,r=1.51,a=3.143
  const draw=mouldings(g,1300),roof=mouldings(g,1300,4)
  const outline=[[-r,y],[0,y+a],[r,y]]
  const cut=[[-.653,y+.06],[-.653,y+1.506],[0,y+2.889],[.653,y+1.506],[.653,y+.06]]
  stoneTrace(draw).plane(iron,z,outline,[cut])
  stoneTrace(glassFaces(g,1300)).plane(glass,z-.037,cut)
  stoneTrace(draw).bevel(iron,cut,z,cut,z-.049)
  section(outline,[[0,z-.144],[0,z+.078],[.023,z+.093],[.043,z+.093],
    [.049,z+.087],[.054,z+.087],[.061,z+.093],[.094,z+.093],[.107,z+.08],[.107,z-.168]],
    (...p)=>draw(lead,...p))
  for(let i=0;i<6;i++){
    const v=.047+.418*i,X=Math.min(.705,(2.991-v)*.506)
    section([[-X,y+v],[X,y+v]],[[-.024,z-.048],[-.024,z+.026],[-.018,z+.031],[.024,z+.031],[.024,z-.048]],
      (...p)=>draw(iron,...p))
  }
  const frame=carving(g,{colour:lead,range:520})
  for(const k of sides){
    const end=z-(a+.096)/slope
    roof(slate,[k*(r+.127),y-.093,z+.116],[0,y+a+.224,z+.116],[0,y+a+.224,end-.09])
    frame.block(k*.685,y+.813,z-.075,.082,1.66,.157,.008)
    frame.tube([[k*1.381,y+.075,z],[k*.694,y+.772,z]],.044)
    frame.tube([[k*.67,y+.289,z],[k*1.034,y+.767,z]],.026)
    for(let i=0;i<3;i++)frame.oval(k*(1.42-.315*i),y+.027,z+.073,.022,.022,.017,8)
  }
}

function corbels(f,from,to,y,count){
  const points=Array.from({length:count},(_,i)=>({x:from+(to-from)*i/(count-1),y}))
  repeatRelief(f,points,g=>{
    const p=carving(g,{range:560,colour:stone})
    p.block(0,-.048,-.018,.181,.096,.311,.009)
    p.block(0,-.131,-.026,.157,.072,.254,.012)
    p.block(0,-.196,-.025,.134,.063,.149,.008)
    p.tint(trim).oval(0,-.145,.225,.054,.065,.039)
  })
}

// POX0070172 shows the first four southern pairs closing together,
// then two singles. Count from both ends. Street View Aug 2024 at
// 431.76,-436.22 resolves a single between the northern pairs. The
// isolated vent and double vent beside it confirm the interruption.
const single={...lower,offset:0}
const carvedPair={...lower,carved:true},carvedSingle={...single,carved:true}
const carvedGallery={...upper,carved:true}
const schedule=[
  [[6.227,carvedPair],[10.532,lower],[14.788,lower],[19.091,carvedSingle],[23.508,lower],[27.365,lower]],
  [[6.227,lower],[10.532,carvedPair],[15.043,lower],[18.603,lower],[23.643,single],[27.379,{...single,r:.674,rise:.914}]]
]
function wings(model,m){
  const dormers=[]
  for(const k of sides){
    const half=(w-towerWidth)/2,offset=k*(towerWidth+half)/2,name=k<0?'north':'south'
    const f=elevation(model,name+'-west',face(m,offset,0),half,h)
    const row=windows(f)
    for(const [j,[station,spec]] of schedule[k>0?1:0].entries()){
      const x=k*(6.32+4.214*j)-offset
      row.place('lower-'+(j+1),k*station-offset,2.448,spec)
      row.place('gallery-'+(j+1),x,6.517,j===(k<0?0:1)||j===2?carvedGallery:upper)
      if(j!==5)patera(f,x+k*2.107,10.213,.321)
      dormers.push({x:x+offset})
      for(const t of sides){
        const u=x+t*.947
        f.gable(u,17.125,-3.842,1.155,.994,.863,lead,pi/2)
        f.gable(u,17.176,-3.258,.028,.791,.643,iron,pi/2)
        for(let i=0;i<3;i++)f.box(u,17.284+i*.185,-3.237,.521-i*.143,.038,.056,lead)
      }
    }
    row.finish()
    const vents=k<0?[16.979,20.665,21.483,25.445]:[12.821,16.811,21.174,25.641]
    for(const [i,u] of vents.entries())eyeLight(f,'vent-'+(i+1),k*u-offset,5.287,.144,4)
    for(const y of [2.448,6.517])course(f,trim,[[-half/2,y,0],[half/2,y,0]],ledge)
    f.course({y:8.756,width:half,height:.192,depth:.064,material:marl})
    f.box(0,12.089,.046,half,.177,.397,stone)
    corbels(f,-half/2+.211,half/2-.211,12.01,46)
    eavesGutter(f,half,12.145,.285)
    for(const u of [4.236,29.613])fallPipe(f,k*u-offset,12.145,.035,.285,.175)
  }
  repeatRelief(m,dormers,dormer)
}

function gable(f){
  const a=d/2,outline=[[-a,h],[0,h+rise],[a,h]]
  const ring=roundel(0,15.328,1.569),star=roundel(0,15.328,1.223,5)
  const fill=masonryFaces(f,bath)
  stoneTrace((_,...p)=>fill(...p)).plane(bath,0,outline,[ring])
  const draw=mouldings(f,1200),trace=stoneTrace(draw)
  trace.plane(trim,.014,ring,[star])
  trace.bevel(bath,star,.014,star,-.221)
  stoneTrace(glassFaces(f,1200)).plane(glass,-.22,star)
  for(let i=0;i<5;i++){
    const a=2*pi*i/5
    f.beam(0,15.328,-.186,1.222*Math.sin(a),15.328+1.222*Math.cos(a),-.186,.046,iron)
  }
  for(const k of sides){
    section([[k*a,h],[0,h+rise]],[[-.154,-.22],[-.154,.168],[-.137,.195],[.147,.195],[.161,.17],[.161,-.28]],
      (...p)=>draw(trim,...p))
  }
  f.cyl(0,20.612,0,.146,.214,.677,stone,12)
  f.ball(0,21.002,0,.161,.214,.161,trim)
}

// The south return has only a pair on the west of the buttress and
// one light behind it, then the stair. Street View Sept 2024, south
// at 462.43,-377.38, north at 429.55,-447.77. Infer the occluded
// northern ground floor and buttress weatherings from its opposite.
function endWall(model,m,k){
  const name=k<0?'north':'south',f=elevation(model,name,face(m,k*w/2,-d/2,k*pi/2),d,h)
  const row=windows(f)
  row.place('pair',-k*3.796,1.218,{...lower,r:.434,offset:.548,spring:2.261,rise:.624,cusps:false})
  row.place('single',k*.83,1.218,{...single,r:.441,spring:2.261,rise:.624,cusps:false})
  const tall={...upper,spring:3.706,r:.579,offset:.719,rise:.802,eye:[4.646,.516],height:5.653,outer:1.526,rows:6}
  for(const t of sides)row.place(t<0?'left':'right',-k*1.388+t*1.831,6.517,tall)
  row.finish()
  const x=-k*1.945
  let base=-.847
  for(const [y,z] of [[2.448,.491],[4.438,.326],[6.268,.161]]){
    f.box(x,(base+y)/2,z/2-.049,.616,y-base,z+.098,stone)
    course(f,lead,[[x-.336,y,z],[x+.336,y,z]],
      [[-.213,-.047],[.028,-.047],[.035,-.038],[.035,.013],[.027,.021],[-.12,.188],[-.213,.188]])
    base=y
  }
  course(f,trim,[[-d/2,6.517,0],[d/2,6.517,0]],ledge)
  f.course({y:8.756,height:.192,depth:.064,material:marl})
  fallPipe(f,-k*5.771,12.194,0,.218,.18)
  gable(f)
}

// The small Chemistry link meets three faces of the octagon. Follow
// the two short diagonal returns under its slate cheeks. The laboratory
// back runs from 37.24,-11.616 to 37.333,-22.962 in museum metres.
// OS north sheet and POX0070172. Window and roof section inferred.
function chemistryLink(model,m,faceX,half){
  const z=-10.457,depth=4.32,y=6.48,rise=2.21
  const mitre=t=>faceX-Math.max(0,Math.abs(z-t+11.93)-half)
  const lab=t=>37.24+.0082*(t-z-11.616)
  const length=lab(0)-faceX
  const edge=t=>[mitre(t),z-t],right=t=>[lab(t),z-t]
  const middle=depth/2,a=z+11.93-half,b=a+2*half
  const plan=[edge(0),right(0),right(depth),edge(depth),edge(b),edge(a)]
  m.footprintPolygon(plan)
  m.obstacle(faceX+length/2,z-middle,length,depth)
  const draw=mouldings(m,1650),fill=masonryFaces(m,bath)
  for(const k of sides){
    const t=k<0?depth:0,u=k<0?b:a
    const f=elevation(model,k<0?'link-yard':'link-west',face(m,faceX+length/2,z-t,k<0?pi:0),length,y)
    f.opening({id:'light',kind:'square',x:0,y:2.42,width:1.92,height:2.72,lights:3,bars:1,trim})
    eavesGutter(f,length,6.45,.095)
    const lip=(x,t)=>[x,y+rise*(1-Math.abs(t-middle)/middle),z-t]
    const L=t=>lip(mitre(t),t),R=t=>lip(lab(t),t)
    draw(slate,L(t),R(t),R(u),L(u))
    draw(slate,L(u),R(u),R(middle),L(middle))
    const toe=t=>[lab(t),-1.2,z-t]
    const panel=[toe(t),toe(middle),R(middle),R(t)]
    fill(...(k>0?panel:panel.reverse()))
    // Return the facing up to the tangent of the diagonal cheek.
    const x=mitre(t),X=lab(t)
    for(const [l,r] of [[x,faceX],[faceX+length,X]])if(r-l>.001){
      const corners=[[l,-1.2,z-t],[r,-1.2,z-t],[r,y,z-t],[l,y,z-t]]
      fill(...(k>0?corners:corners.reverse()))
    }
  }
  m.box(faceX+length/2,y+rise,z-middle,length,.119,.163,lead)
}

function stairDoor(model,p,width){
  const f=elevation(model,'south-stair-door',p,width,12.655)
  f.moulding({y:10.767,profile:ledge,colour:trim,mitres:[Math.tan(pi/8),Math.tan(pi/8)]})
  const x=.417,r=.61,top=3.247,spring=2.35,sill=.163
  f.aperture({part:'door',x,width:r*2,base:sill,top})
  f.part('door',{kind:'door',x,y:(top+sill)/2,z:-.283,width:2*r,height:top-sill})
  const head=archPath(x,spring,r,top-spring,true)
  const mouth=[[x-r,sill],...head,[x+r,sill]]
  const draw=mouldings(f,900),trace=stoneTrace(draw)
  for(const k of sides)trace.plane(bath,0,[...head.filter(([u])=>k*(u-x)>=0),[x+k*r,top]])
  trace.bevel(stone,mouth,0,mouth,-.289)
  section(mouth,[[-.018,-.109],[-.018,.041],[-.006,.064],[.014,.064],[.014,.058],[.02,.058],
    [.02,.064],[.094,.064],[.123,.037],[.123,-.024]],(...p)=>draw(trim,...p))
  trace.plane(material('wood','#473124'),-.28,mouth)
  for(let i=-3;i<=3;i++){
    const u=x+i*.149
    const y=head.find(([a])=>a>=u)[1]
    f.box(u,(sill+y)/2,-.274,.007,y-sill,.012,iron)
  }
  f.box(x,sill-.123,.012,1.563,.245,.654,stone)
  f.ball(x+.421,1.274,-.212,.037,.037,.061,iron)
}

function stairs(model,m,k){
  const p=face(m,k*30.36,-11.93,k*pi/2),r=3.57,a=r*Math.cos(pi/8),width=2*r*Math.sin(pi/8)
  const name=k<0?'north-stair':'south-stair'
  p.cyl(0,5.74,0,r-.454,r-.454,13.89,bath,8,0,0,pi/8)
  p.block(0,0,6.38,6.38)
  if(k>0)chemistryLink(model,m,30.36+a,width/2)
  for(const j of [-2,-1,0,1,2,3,4,5]){
    const g=face(face(p,0,0,j*pi/4),0,a)
    if(j===-2&&k>0){
      stairDoor(model,g,width)
      corbels(g,-1.101,1.101,12.433,6)
      continue
    }
    const front=Math.abs(j)<=1,mitre=Math.tan(pi/8)
    const f=front?elevation(model,name+(j+2),g,width,12.655):
      model.elevation(name+(j+2),g,{width,base:-1.2,top:12.655})
    f.moulding({y:10.767,profile:ledge,colour:trim,mitres:[mitre,mitre]})
    if(front){
      const row=windows(f)
      row.place('stair',0,5.813,{...single,r:.56,spring:4.939,rise:.896,cusps:false,rows:12,carved:true})
      if(j===-k||k<0&&j===0)row.place('lower',0,1.722,{...lower,r:.347,spring:1.866,rise:.5,offset:.416,cusps:false})
      row.finish()
      for(const t of sides){
        f.box(t*1.13,2.45,.12,.389,6.57,.467,stone)
        for(const y of [3.446,5.859])for(let i=0;i<4;i++)
          f.box(t*1.13,y+.127*i,.359-.076*i,.397,.204,.163,lead,0,0,.451)
      }
    }else g.box(0,5.71,-.245,width,13.89,.49,bath)
    corbels(g,-1.101,1.101,12.433,6)
  }
  for(const y of [5.73,12.529])p.cyl(0,y,0,r+.157,r+.163,.142,trim,8,0,0,pi/8)
  p.cyl(0,17.53,0,.083,r+.34,9.74,slate,8,0,0,pi/8)
  p.cyl(0,22.54,0,.032,.11,1.19,lead,12)
  for(let i=0;i<8;i++){
    const a=(i+.5)*pi/4
    p.beam(3.918*Math.sin(a),12.651,3.918*Math.cos(a),0,22.597,0,.052,lead)
  }
}

function tower(model,m){
  const p=face(m,0,thrust),D=10.38,W=towerWidth
  const f=elevation(model,'tower',p,W,21.56,1.014)
  f.box(0,10.18,-(D+1.014)/2,W,22.76,D-1.014,bath)
  f.block(0,-D/2,W,D)
  portal(f)
  const row=windows(f)
  row.place('triple',0,6.517,{r:.588,offset:1.419,spring:2.247,rise:.78,
    eye:[4.027,.842],outer:2.349,height:6.067,triple:true})
  row.place('belfry',0,13.46,{r:.772,offset:.909,spring:3.334,rise:1.014,
    eye:[4.894,.709],outer:1.966,height:6.439,carved:true,rows:5})
  row.finish()
  for(const k of sides){
    const u=k*3.45
    f.box(u,10.086,.039,.886,22.927,.14,bath)
    f.box(u,3.759,.072,.971,9.925,.247,bath)
    f.obstacle(u,.102,.991,.195)
    for(const x of [3.069,3.842]){
      f.cyl(k*x,7.88,.14,.079,.079,10.83,trim,20)
      for(const y of [2.581,6.443,13.308])f.cyl(k*x,y,.14,.107,.109,.146,stone,16)
    }
    course(f,trim,[[k*2.551,2.448,0],[k*4.08,2.448,0]],ledge.map(([x,y])=>[x+.164,y]))
    patera(f,k*2.127,19.478,.438)
  }
  f.course({y:8.756,height:.192,depth:.487,material:marl})
  for(const y of [6.517,13.46,20.767,21.532]){
    const front=y===6.517?.143:.125
    course(f,trim,[[-W/2,y,-D],[-W/2,y,front],[W/2,y,front],[W/2,y,-D]],ledge.map(([x,y])=>[x<0?-.161:x*1.47,y*1.354]))
  }
  corbels(f,-3.957,3.957,21.321,20)
  for(const k of sides){
    const end=face(f,k*W/2,-D/2,k*pi/2)
    corbels(end,-D/2+.163,D/2-.163,21.321,24)
    for(const y of [8.756,20.008])end.box(0,y,0,D,.192,.078,marl)
  }
  return face(f,0,-D/2)
}

export function museumWest(m){
  const model=building(m,{id:'university-museum/west',period:1907,width:w,depth:d,eaves:h,wall:bath,
    outline:[[-w/2,0],[-towerWidth/2,0],[-towerWidth/2,thrust],[towerWidth/2,thrust],[towerWidth/2,0],
      [w/2,0],[w/2,-d],[-w/2,-d]].map(p=>m.survey(...p)),
    source:'OS north, EA DSM. POX0070172. Gardeners restore Museum lawn, c.1909 photograph. Frith 1922. NHLE 1081534. Street View August and September 2024, July 2026.',
    inferred:'Glazing subdivisions in 1907, carved leaves, stair and concealed elevations interpreted. Mouldings estimated from surviving work.'})
  for(const k of sides){
    const width=(w-towerWidth)/2
    m.box(k*(towerWidth+width-.43)/2,(h-1.2)/2,-(d+.43)/2,width-.43,h+1.2,d-.43,bath)
    m.block(k*(towerWidth+width)/2,-d/2,width,d)
    endWall(model,m,k)
    stairs(model,m,k)
    const pitch=Math.atan2(rise,d/2)
    m.box(0,h+rise/2,-d/2+k*d/4,w+.16,.161,Math.hypot(d/2,rise)+.353,slate,0,0,k*pitch)
    laidEaves(m,[-k*w/2,h-.084,-d/2+k*(d/2+.172)],[k*w/2,h-.084,-d/2+k*(d/2+.172)],rise/(d/2),slate)
  }
  m.box(0,(h-1.2)/2,-10.39,towerWidth,h+1.2,3.14,bath)
  m.block(0,-10.39,towerWidth,3.14)
  m.box(0,h+rise,-d/2,w+.426,.182,.259,lead)
  wings(model,m)
  return tower(model,m)
}
