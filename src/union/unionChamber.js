import {placed,retain} from '../core/placement.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {loft,revolve,samples,sweep} from '../architecture/geometry/surfaces.js'
import {roofSheet,laidEaves} from '../architecture/roofs/cover.js'
import {porch,throughDoors} from './chamberPorch.js'
import {bands,brick,brass,clay,dados,dark,diaper,eaves,iron,ivory,leaf,lights,oak,pi,
  shade,sides} from './chamberFabric.js'

import {ceiling,gallery} from './chamberHall.js'
import {floor,pictures} from './chamberFurniture.js'

const plan=[[-9,6.5],[9,6.5],[11.5,4],[11.5,-4],[9,-6.5],[-9,-6.5],[-11.5,-4],[-11.5,4]]
const stair=[[-8,-6.5],[-8,-9.54],[-6.82,-10.98],[-4.66,-10.98],[-3.6,-9.54]]
const outline=[...plan.slice(0,5),[3.6,-6.5],[3.6,-10.88],[-3.6,-10.88],...stair.slice().reverse(),...plan.slice(5)]
const faces=['south','south-east','east','north-east','garden','north-west','president','south-west']
const tile=material('tile','#7b483c')

// Waterhouse, 1878. OS 25-inch plan, EA surface profile and Earth for
// the oblique ends, ridges and garden projections. Take the room c.1909
// before the new library wing. Cole's view looks towards the chair.
export function unionChamber(s){
  const m=placed(s.level(196.5,200.5),196.5,200.5,.296,.16)
  const model=building(m,{id:'union/chamber',width:23,depth:17.48,eaves:10.36,wall:brick,
    outline:outline.map(p=>m.survey(...p)),period:'1909',
    source:'Historic England 1047115 (terracotta, coved eaves, cross windows). C. C. Cole, Present Debating Hall of the Oxford Union Society (interior).',
    inferred:'Porch and turret details, lost picture subjects, finishes, fittings and furniture positions.'})
  m.footprintPolygon(outline)
  for(let i=0;i<plan.length;i++){
    const [x,z]=plan[i],[X,Z]=plan[(i+1)%8],w=Math.hypot(X-x,Z-z)
    const p=placed(m,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x),0)
    const f=leaf(model,faces[i],p,w,10.36)
    const gap=i===4?2.46:0
    for(const k of sides){
      f.block(k*(w+gap)/4,-.24,(w-gap)/2,.48,false)
      const a=gap/2,b=w/2-.217
      dados(f,k===1?a:-b,k===1?b:-a)
    }
    const bay=(x,n,low=true)=>{
      if(low)lights(f,'floor-'+x,x,1.554,4.23,n)
      lights(f,'gallery-'+x,x,6.13,9.34,n)
      diaper(f,x,n*2+1)
    }
    if(i===0)for(const u of [-5.94,0,5.94])bay(u,2,false)
    else if(i===4){
      bay(-6.27,2)
      throughDoors(f)
      f.part('doors',{kind:'passage',x:0,y:1.525,width:gap,height:3.05})
    }else if(i%2===0)for(const k of sides)bay(k*1.939,3)
    else bay(0,1)
    gallery(f,i)
    pictures(f,i)
  }
  bands(m,outline)
  eaves(m,[[-3.6,-6.5],...plan.slice(5),...plan.slice(0,5),[3.6,-6.5]],10.17)
  const valley=porch(model,m)
  cover(m,valley)
  tower(model,m)
  chimney(m)
  ceiling(m,plan)
  floor(m)
}

function cover(m,valley){
  const draw=roofSheet(m,tile)
  const hip=(x,z)=>[x+Math.sign(x)*(Math.abs(x)>10?.61:.253),10.33,z+Math.sign(z)*(Math.abs(z)>5?.61:.253)]
  for(let i=0;i<8;i++){
    const [x,z]=plan[i],[X,Z]=plan[(i+1)%8]
    const a=hip(x,z),b=hip(X,Z),r=[Math.sign(x)*6.34,17.88,0],t=[Math.sign(X)*6.34,17.88,0]
    if(i===4){
      const join=[0,14.42,valley-10.88]
      draw(tile,a,[3.745,10.33,-7.11],join,r)
      draw(tile,b,[-3.745,10.33,-7.11],join,t)
      draw(tile,t,r,join)
      hipRoll(m,[0,14.42,-10.993],join)
    }else if(x*X<0)draw(tile,a,b,t,r)
    else draw(tile,a,b,r)
    laidEaves(m,a,b,7.55/7.11,tile)
    hipRoll(m,a,r)
  }
  hipRoll(m,[-6.47,17.88,0],[6.47,17.88,0])
}

function hipRoll(m,a,b,r=.125){
  const ring=samples(10,t=>[r*Math.cos(t*2*pi),r*Math.sin(t*2*pi)],true)
  sweep(m,clay,[a,b],ring,{closed:true,caps:true,smooth:true,range:1600})
}

// Slit widths follow what each splayed cheek can actually receive. The
// run of the winding stair and its progressively higher glazing are an
// interpretation of the small projection marked on the western side.
function tower(model,m){
  for(let i=0;i<4;i++){
    const [x,z]=stair[i+1],[X,Z]=stair[i],w=Math.hypot(X-x,Z-z)
    const f=leaf(model,'stair-'+i,placed(m,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x),0),w,8.42,ivory)
    f.block(0,-.234,w,.47,false)
    const n=i%2?1:2
    lights(f,'upper',0,6.041+i*.116,7.492+i*.113,n,.587)
    lights(f,'turn',0,1.289+i*.531,2.843+i*.464,n,.587)
  }
  const p=retain(m,'turret'),cx=-5.781,cz=-8.453
  const crown=[...stair,[-3.6,-6.5]].reverse()
  eaves(m,crown,8.317)
  const outline=[[-3.319,-6.484],[-3.319,-9.608],[-4.531,-11.286],[-6.963,-11.286],[-8.31,-9.623],[-8.31,-6.484]]
  const cap=(s,y)=>outline.map(([x,z])=>[cx+(x-cx)*s,y,cz+(z-cz)*s])
  loft(m,tile,[cap(1.108,8.467),cap(.905,8.632),cap(.118,11.967)],{smooth:false,range:1600})
  const roof=cap(.905,8.632),edge=cap(1.108,8.467),apex=cap(.118,11.967)
  for(let i=0;i<roof.length;i++){
    hipRoll(m,edge[i],roof[i],.055)
    hipRoll(m,roof[i],apex[i],.064)
  }
  revolve(m,iron,[[11.828,.421],[11.98,.393],[12.105,.167],[12.193,.088],[12.226,.089]],
    {x:cx,z:cz,steps:8,faceted:true,caps:true})
  revolve(m,brass,[[12.168,.089],[12.247,.111],[12.326,.072],[12.477,.172],[12.612,.058],[13.011,.007]],
    {x:cx,z:cz,steps:12,caps:true})
  loft(m,oak,[0,-.22].map(y=>crown.map(([x,z])=>[x,y,z])),{smooth:false,caps:true})
  // The stair is enclosed behind a pair of shut landing doors.
  const radial=(i,r)=>[cx+Math.cos(i*pi/14)*r,cz+Math.sin(i*pi/14)*r]
  p.cyl(cx,2.857,cz,.117,.149,5.721,dark,12)
  const rail=[]
  for(let i=0;i<28;i++){
    const y=(i+1)*4.899/28,a=radial(i,.081),b=radial(i,1.526),c=radial(i+1,1.526),d=radial(i+1,.081)
    loft(m,oak,[y-.18,y].map(h=>[a,b,c,d].map(([x,z])=>[x,h,z])),{smooth:false,caps:true,range:185})
    const [x,z]=radial(i,1.442)
    p.cyl(x,y+.448,z,.026,.039,.896,oak,8)
    rail.push([x,y+.896,z])
  }
  sweep(m,dark,rail,samples(8,t=>[.051*Math.cos(t*2*pi),.053*Math.sin(t*2*pi)],true),
    {closed:true,smooth:true,caps:true,range:185})
}

function chimney(m){
  const p=retain(placed(m,-6.783,-5.369,0,0),'chimney')
  p.box(0,12.933,0,1.474,2.761,.978,brick)
  for(const k of sides){
    const x=k*.346
    p.cyl(x,14.741,0,.372,.385,1.254,brick,8,0,0,pi/8)
    for(const y of [14.414,15.207])p.cyl(x,y,0,.393,.398,.107,clay,8,0,0,pi/8)
    revolve(p,shade,[[15.47,.282],[15.613,.26],[15.66,.236],[15.971,.205],[16.023,.234],
      [16.134,.234],[16.126,.142],[15.731,.144]],{x,steps:12,creases:[1,4,5,6]})
    p.cyl(x,15.761,0,.142,.142,.022,dark)
  }
  const rim=[[-.74,-.467],[-.74,.467],[.74,.467],[.74,-.467]]
  for(const y of [14.032,15.281]){
    const path=rim.map(([x,z])=>[x,y,z])
    course(p,clay,path,profile(-.044).projection(.066).cymaRecta(.115,.093).fillet(.086)
      .weather(.143,.077).points,{loop:true,caps:false})
    p.box(0,y+.131,0,1.486,.256,.944,brick)
  }
}
