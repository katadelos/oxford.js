import * as T from 'three'
import {retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {facingDepth} from '../../core/facade.js'
import {gableFace} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {archPath,section} from '../../architecture/profiles.js'
import {mouldings,profiledSupport} from '../../architecture/nearby.js'
import {hoodMould,keyedSurround} from '../../architecture/hood.js'
import {run,face,pitch,gradedSill,pi,sides,stack,trim,slate} from '../../architecture/range.js'
import {clock} from '../../architecture/clock.js'
import {caseMould,ledge,mullions} from './witneyDressings.js'

const freestone=material('ashlar','#c5b393'),dress='#d8c7a7',bed='#bca887'

// Front gable over the public rooms and the two chapels. The returns
// stop at the two full-width gable leaves.
export function gableRange(s,{id,depth:d,eaves:h,rise,wall,source,inferred,district='witney-market',cover=slate}){
  const w=s.w,base=-1.42,t=facingDepth
  const model=building(s,{id:district+'/'+id,period:1905,width:w,depth:d,eaves:h,wall,
    source,inferred,base,roof:{rise,cover}})
  s.block(0,-d/2,w,d)
  s.box(0,(base+h)/2,-d/2,w-2*t,h-base,d-2*t,wall)
  pitch(face(s,0,-d/2,pi/2),0,h,0,d,w,rise,cover,wall,[])
  function end(name,f){
    gableFace(f,{width:w,base,eaves:h,rise,wall})
    return model.elevation(name,f,{top:h+rise})
  }
  const front=end('front',s),rear=end('rear',face(s,0,-d,pi))
  const returns=sides.map(k=>model.elevation(k<0?'left':'right',face(s,k*w/2,-d/2,k*pi/2),
    {width:d-2*t,skin:true}))
  return {front,rear,returns}
}

function rustication(f,x,spring,r,rise,base){
  const quad=mouldings(f),stone=new T.Color(dress),count=rise>.5?13:9
  const path=archPath(x,spring,r+.055,rise+.058,false)
  section(path,[[-.05,-.014],[-.05,.112],[-.025,.16],[.018,.169],[.079,.098]],
    (...points)=>quad(stone,...points))
  for(let j=0;j<count;j++){
    const key=j===(count-1)/2,t=key?.41:.32,z=key?.286:.216
    function joint(a){
      const angle=pi*a/count,c=-Math.cos(angle),s=Math.sin(angle)
      const at=(v,d)=>[x+(r+v)*c,spring+(rise+v)*s,d]
      return [at(.088,.038),at(.088,z-.044),at(.114,z),at(t,z),at(t+.029,z-.04),at(t+.029,-.02)]
    }
    const l=joint(j+.019),u=joint(j+.981)
    for(let i=1;i<l.length;i++)quad(stone,l[i-1],u[i-1],u[i],l[i])
    for(const a of [l,u])quad(stone,a[0],a[1],a[4],a[5])
  }
  const n=Math.round((spring-base)/.39),h=(spring-base)/n
  for(const k of sides)for(let j=0;j<n;j++)
    f.box(x+k*(r+.186),base+h*(j+.5),.084,.355,h-.02,.271,dress)
}

function balcony(f){
  f.part('balcony',{kind:'balcony',x:0,y:4.56,width:4.56,height:1.85,projection:1.37})
  f=retain(f,'balcony')
  const stone=new T.Color(dress)
  for(const k of sides){
    const x=k*1.76
    const bracket=profiledSupport(f,(y,z,w)=>[[x-w,y,-.03],[x-w,y,z],[x+w,y,z],[x+w,y,-.03]])
    bracket(stone,[[3.04,.13,.15],[3.16,.34,.17],[3.3,.39,.19],[3.44,.41,.19],
      [3.67,.52,.2],[3.88,.72,.2],[4.01,.99,.22],[4.13,1.16,.24],[4.31,1.19,.24],[4.39,1.27,.29]])
    // Flower heads follow the return beneath each volute.
    for(let i=-3;i<=3;i++){
      const u=x+i*.065,y=3.49+.019*i*i,z=.477+.009*i*i
      f.ball(u,y,z,.079,.086,.063,bed)
      f.ball(u,y+.019,z+.037,.046,.059,.048,trim)
    }
    f.cyl(x,4.08,.99,.19,.19,.53,dress,16,pi/2,0)
    for(const j of sides)f.cyl(x+.272*j,4.08,.99,.105,.105,.049,bed,14,pi/2,0)
    f.box(x,5.055,1.05,.44,.94,.49,dress)
    f.box(x,5.51,1.05,.54,.121,.56,trim)
    f.ball(x,5.773,1.05,.189,.22,.189,dress)
  }
  f.box(0,4.48,.625,4.45,.226,1.292,bed)
  ledge(f,4.48,4.56,0,1.24)
  f.box(0,4.686,1.04,3.42,.127,.303,dress)
  f.box(0,5.436,1.04,3.52,.134,.354,trim)
  for(let i=-5;i<=5;i++){
    const x=i*.27
    f.cyl(x,4.951,1.04,.057,.11,.43,dress,8)
    f.cyl(x,5.252,1.04,.103,.057,.24,dress,8)
    f.ball(x,4.91,1.04,.099,.127,.099,dress)
  }
  for(const k of sides)for(const y of [4.686,5.435])f.box(1.76*k,y,.47,.35,.14,1.09,trim)
}

// Taunt POX0118737 (1888) looking north, NHLE 1289140 and OS SP3509.
// Keep the two covered ways clear all the way to the side of the hall.
export function exchange(){
  const s=run(-15382.91,-3142.58,-15381.13,-3129.25),w=s.w
  const {front:f,returns}=gableRange(s,{id:'corn-exchange',depth:10.26,eaves:9.04,rise:2.05,
    wall:freestone,source:'Taunt POX0118737 (1888), NHLE 1289140, OS SP3509',
    inferred:'Carving profiles, clock and side lights estimated.'})
  f.course({y:.38,height:.55,depth:.32,material:bed})
  f.course({y:4.48,height:.23,depth:.34,material:dress})
  for(const k of sides){
    for(let i=0;i<21;i++)f.box(k*(w/2-.412),.315+i*.396,.078,.825,.369,.302,dress)
    const x=k*3.92
    f.opening({id:'public-'+k,kind:'segmental',x,y:2.279,width:2.42,height:2.75,
      rise:.318,lights:3,bars:1,rows:2})
    rustication(f,x,3.336,1.21,.318,.88)
    f.box(x,.849,.139,3.15,.172,.43,dress)
    stack(s,k*(w/2-.81),9.62,-5.12,2,bed)
  }
  for(const x of [-3.92,0,3.92]){
    mullions(f,'chamber-'+x,x,6.603,1.71,2.38,2,{cross:true,plain:true})
    caseMould(f,x,5.4,1.93,7.9)
    ledge(f,8.09,2.47,x,.162)
    for(const k of sides)f.box(x+k*.895,7.944,.175,.22,.39,.441,dress)
  }
  hoodMould(f,{spring:8.182,radius:1.21,rise:.49,thickness:.21})
  const sill=gradedSill(s,0,2.01,.12)
  f.door({id:'double-doors',width:2.01,sill,height:2.558-sill,paired:true,
    fanlight:'round',fanHeight:1.14,paint:'#52372a',trim:bed})
  rustication(f,0,2.64,1.011,1.001,sill)
  balcony(f)
  for(let i=0;i<26;i++)f.box((i-12.5)*.503,8.84,.221,.19,.233,.47,dress)
  f.box(0,9.02,.131,w+.25,.23,.62,dress)
  ledge(f,8.99,w+.37,0,.233,true)
  f.box(0,9.488,-.084,w,.72,.38,freestone)
  ledge(f,9.801,w+.16)
  f.box(0,10.54,-.146,3.12,1.81,.782,freestone)
  f.gable(0,11.39,-.1,.69,.83,3.35,dress,pi/2)
  for(const k of sides){
    for(const x of [.984,1.34])f.box(k*x,10.59,.264,.224,1.476,.25,dress)
    f.box(k*1.21,11.347,.262,1.06,.187,.431,trim)
    f.beam(k*1.793,11.413,.277,0,12.326,.277,.19,trim)
    f.ball(k*1.63,11.748,.176,.181,.208,.18,dress)
    f.beam(k*1.54,10.704,.08,k*2.61,9.91,.08,.303,bed)
    f.cyl(k*1.741,10.543,.176,.272,.272,.288,dress,20,0,pi/2)
  }
  clock(retain(f,'dial'),10.567,.343,.641)
  for(const side of returns)for(const x of [-2.36,2.25]){
    side.opening({id:'room-'+x,x,y:6.52,kind:'sash',width:1.33,height:2.43,lights:2,rows:2})
    caseMould(side,x,5.3,1.33,7.735)
  }
  const hall=face(s,0,-10.26)
  hall.w=12.2
  const wing=gableRange(hall,{id:'exchange-hall',depth:26.96,eaves:5.56,rise:3.31,wall:freestone,
    source:'OS SP3509, NHLE 1289140',inferred:'Rear delivery doors and light spacing.'})
  for(const side of wing.returns)for(let i=-2;i<=2;i++){
    const x=i*5.28
    side.opening({id:'hall-'+i,x,y:3.07,width:1.93,height:2.93,kind:'sash',lights:3,rows:4})
    keyedSurround(side,{x,base:1.59,width:1.94,spring:4.535,rise:.049})
  }
  wing.rear.door({id:'loading',width:2.47,height:2.96,paired:true,kind:'boarded',
    sill:gradedSill(wing.rear,0,2.47)})
}
