import {Color} from 'three'
import {placed} from '../core/placement.js'
import {facingDepth} from '../core/facade.js'
import {gableFace} from '../architecture/gable.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {gothicOrder,battlement} from '../architecture/gothic/orders.js'
import {archPath,section} from '../architecture/profiles.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {drapedStatue} from '../architecture/ornament/figureRelief.js'
import {shield} from '../architecture/ornament/sculpture.js'
import {ivy} from '../landscape/shoots.js'

const ash='#bba68a',trim='#decaa4',buff='#c8b38f',iron='#413d36',glass='#394749',shade='#917b60'
const wall=material('weatheredAshlar',ash),slate=material('slate','#5c6268')
const R=Math.PI/2,D=[-1,1],face=(b,x,z,a=0,y=0)=>placed(b,x,z,a,y)
const order=f=>gothicOrder(f,{stone:buff,trim,edge:shade})

function lights(o,f,id,x,sill,width,height,count,bar=0,rise=.19){
  const head={rise:Math.min(.42,width/count*.51),cusps:3}
  o.window(f,{id,x,sill,width,height,rise,glass,pitch:.23,jamb:.094,mullion:.108,
    design:{lights:Array(count).fill(bar?{tiers:[{head:bar},head]}:head)}})
  o.label(f,{x,spring:sill+height+.08,width:width+.29,drop:.31})
  f.box(x,sill-.065,.042,width+.28,.134,.28,trim)
}
function surround(f,r,spring,rise,base=0){
  const draw=mouldings(f,500),stone=new Color(trim)
  section([[-r,base],...archPath(0,spring,r,rise,true,10),[r,base]],
    [[0,-.03],[0,.069],[.037,.107],[.079,.107],[.106,.074],[.133,.074],
      [.163,.142],[.19,.163],[.224,.153],[.244,.127],[.244,-.03]],(...p)=>draw(stone,...p))
}
function door(o,f,x,w,h){
  const b=face(f,x,-.158)
  f.part('door-'+x.toFixed(2),{kind:'entrance',x,y:h/2,width:w,height:h,leaf:'boarded',leafHeight:h,depth:f.cut(x,h/2,w,h)})
  b.box(0,h/2-.12,.04,w,h+.24,.11,'#523529')
  for(let i=-4;i<=4;i++)b.box(i*w/9,h*.47,.106,.017,h*.92,.023,iron)
  for(const y of [.42,h-.58])b.box(0,y,.137,w*.88,.074,.058,iron)
  b.ball(w*.32,.96,.173,.075,.08,.071,buff)
  surround(face(f,x,0),w/2,h-.24,.24)
  o.label(f,{x,spring:h+.25,width:w+.55,drop:.39})
  b.box(0,.034,.398,w+.56,.18,.68,buff)
}
function pipe(f,x,h){
  f.cyl(x,h/2,.25,.065,.065,h,iron,7)
  for(let y=.75;y<h;y+=2.25)f.cyl(x,y,.25,.085,.085,.1,shade,7)
  f.cyl(x,h-.23,.19,.162,.076,.29,iron,6)
}
function stack(f,x,y,n){
  const w=.45*n+.2
  f.box(x,y-.32,0,w,4.1,.79,wall)
  for(let i=0;i<n;i++){
    const u=x+(i+.5-n/2)*.45
    f.box(u,y+1.61,0,.376,1.51,.846,buff)
    f.box(u,y+2.37,0,.455,.207,.918,trim)
    f.cyl(u,y+2.67,0,.124,.14,.42,shade,8)
  }
  for(const v of [.89,1.11])f.box(x,y+v,0,w+.132,.124,.97,trim)
}
function parapet(f,w,y,n){
  f.box(0,y,.025,w,.182,.455,trim)
  battlement(face(f,0,.175),{from:[-w/2,y],to:[w/2,y],count:n,low:.55,high:1.08,stone:ash,trim:buff})
}
function gable(f,x,h,w,rise,d){
  f.gable(x,h,-d/2,d,rise,w,wall,R)
  for(const k of D){
    const l=Math.hypot(w/2,rise)
    f.box(x+k*w/4,h+rise/2,-d/2,l+.07,.13,d,slate,0,-k*Math.atan2(2*rise,w))
    f.beam(x,h+rise+.06,.012,x+k*w/2,h+.06,.012,.175,trim)
  }
}
function turret(f,x,z,r,h){
  const p=face(f,x,z)
  p.cyl(0,h/2-.48,0,r,r,h+.96,wall,8,0,0,Math.PI/8)
  for(const y of [.49,h-2.78,h-.72])p.cyl(0,y,0,r+.07,r+.11,.182,trim,8,0,0,Math.PI/8)
  for(let j=0;j<8;j++){
    const b=face(face(p,0,0,j*Math.PI/4),0,r*.924)
    b.box(0,h+.28,-.096,r*.4,.58,.31,wall)
    b.box(0,h+.59,-.098,r*.45,.105,.367,trim)
    if(j%2===0)b.box(0,h-1.78,.011,.14,1.02,.064,iron)
  }
  p.obstacle(0,0,r*1.85,r*1.85)
}

// POX0070130 (1900–07) shows the low battlement, little triangular
// dormers and the unusually narrow upper light directly above the door.
// Taunt POX0577506 (1907) gives the paired door and second stack.
function chambers(o,f,inside,h){
  const schedule=inside?[3,1,3,2,2,2,3]:[3,2,2,3,2,2,3]
  const axes=[-9.26,-6.59,-3.88,-.49,2.85,5.65,8.92]
  for(const [i,n] of schedule.entries()){
    const x=axes[i]
    if(inside&&(i===1||i===5))door(o,f,x,1.22,2.26)
    else lights(o,f,'room-'+i,x,.97,n*.595+.16,1.79,n)
    lights(o,f,'upper-'+i,x,4.35,n*.61+.16,1.87,n)
  }
  parapet(f,f.w,h-.38,18)
  for(let j=-3;j<=3;j++){
    const b=face(f,3*j,-.7)
    b.box(0,h+1.12,-.84,1.65,1.3,1.7,wall)
    gable(b,0,h+1.72,1.81,.94,3.06)
    b.box(0,h+1.29,.035,1.06,.775,.037,glass)
    b.box(0,h+1.4,.082,1.1,.047,.055,iron)
    b.box(0,h+1.75,.067,1.39,.12,.192,trim)
    for(const k of [-1,0,1])b.box(k*.548,h+1.29,.085,.084,.83,.112,buff)
  }
  for(const x of [-7.92,4.29,10.58])pipe(f,x,h-.44)
  if(inside)ivy(f,[[.85,3.54,.07,.53,3.23],[7.26,4.2,.08,.38,2.57],[-3.72,3.51,.08,1.48,.34]])
}

// Hall: steep slate roof, paired lancets over a high continuous sill.
// POX0070130 shows the offset weatherings and corbels from the east.
// Widths and transom level inferred from Fellows-Quad-02.
function hall(o,f,h,front){
  // At the stair the fifth pair would run into the return. Carry the
  // pier against it instead and leave the western end bay blind.
  const pitch=f.w/5
  for(let i=-2;i<=2;i++){
    if(i===(front?2:-2))continue
    const x=i*pitch
    for(const k of D){
      const u=x+k*.66
      o.window(f,{id:'lancet-'+i+'-'+k,x:u,sill:3.19,width:1.21,height:5.04,rise:1.25,
        jamb:.09,glass,pitch:.215,design:{tiers:[{head:2.15},{}]}})
      o.label(f,{x:u,spring:6.98,width:1.34,rise:1.37,stops:false})
      for(let j=0;j<5;j++)f.box(u,3.79+j*.64,-.097,1.06,.039,.053,iron)
    }
  }
  // The west pier would land in the Patey's passage on the court
  // side. Infer a corbel over the arch, keeping the upper weatherings.
  const axes=front?[-1.5,-.5,.5,1.5]:[-.5,.5,1.5]
  if(!front){
    const u=-1.5*pitch
    o.buttresses(f,{id:'return',axes:[u],base:3.94,collision:false,stages:[
      {top:7.78,width:.77,depth:.69},{top:9.13,width:.62,depth:.42}]})
    for(let i=0;i<3;i++)f.box(u,3.62+.13*i,.145+.06*i,.66+.073*i,.15,.32+.135*i,buff)
  }
  o.buttresses(f,{axes:axes.map(i=>i*pitch),base:-.45,stages:[
    {top:.84,width:1.02,depth:1.11},{top:3.16,width:.89,depth:.96},
    {top:7.78,width:.77,depth:.69},{top:9.13,width:.62,depth:.42}]})
  f.box(0,3.088,.084,f.w,.18,.39,trim)
  f.box(0,h-.83,.04,f.w,.147,.45,shade)
  for(let i=-13;i<=13;i++){
    const x=i*f.w/27
    f.box(x,h-.57,.16,.31,.55,.387,buff)
    f.box(x,h-.36,.218,.39,.15,.448,trim)
  }
  parapet(f,f.w,h-.24,20)
}

// Minn POX0105360 and Taunt POX0091558 (1900), before Champneys.
// The narrow heads above the three-light first floor form a discontinuous
// rhythm. The return and its end rooms are inferred from the court.
function alban(o,f,id,n,h,inside){
  const east=id==='alban-east',street=east&&!inside
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5)
    if(street&&i===3)albanDoor(o,f,x)
    else if(inside&&i===1)door(o,f,x,1.31,2.37)
    else if(east&&inside){
      lights(o,f,'basement-'+i,x,.27,1.03,.89,2)
      lights(o,f,'room-'+i,x,1.92,2.16,2.31,3,1.37)
    }else lights(o,f,'room-'+i,x,1.01,1.97,1.94,3)
    const count=east&&inside?[2,1,1,2,1,1,2][i]:2
    lights(o,f,'upper-'+i,x,h-2.54,.67*count+.13,1.81,count)
    if(east&&inside&&i%2===1){
      const b=face(f,x,-.64)
      b.box(0,h+.93,-.96,1.39,1.53,1.98,wall)
      gable(b,0,h+1.68,1.49,.72,3.32)
      b.box(0,h+.99,.048,.97,.98,.055,glass)
      b.box(0,h+1.21,.099,1.01,.085,.09,buff)
    }
  }
  if(n>2)pipe(f,f.w*(2/n-.5),h)
  if(inside&&id==='alban-west')ivy(f,[[-5.95,4.07,.084,.68,3.5],[-.5,3.98,.09,2.74,.48]])
}

// Paired columns and round-headed armorial tablet, POX0091948 (1908).
// The portal location within the older street range is approximate.
function albanDoor(o,f,x){
  door(o,f,x,1.41,2.68)
  const p=face(f,x,0)
  for(const k of D)for(const u of [1.09,1.71]){
    const a=k*u
    p.box(a,.446,.253,.56,1.06,.593,wall)
    p.cyl(a,2.08,.295,.18,.217,2.32,buff,12)
    for(const y of [.942,1.059,3.106,3.213])p.cyl(a,y,.295,.254,.267,.114,trim,12)
    p.box(a,3.35,.294,.58,.182,.594,trim)
  }
  p.box(0,3.54,.21,4.14,.285,.712,buff)
  p.box(0,3.722,.244,4.31,.121,.804,trim)
  p.cyl(0,3.721,.192,.79,.79,.292,ash,24,0,R)
  shield(p,{x:0,y:4.01,z:.358,size:.592,colour:trim})
}

// POX0070130 and Commons "Merton College front quad.jpg": turret is
// behind the western corner of a level parapet. Keep the stair on the
// hall side of the route from the street gate to the chapel.
function stairs(o,f,w,d,h){
  const b=face(f,-w/2,0,-R)
  parapet(b,d,h,7)
  for(const k of D)parapet(face(f,0,k*d/2,k<0?Math.PI:0),w,h,9)
  turret(b,2.83,-1.41,1.12,11.18)
  const portal=face(b,0,.18)
  surround(portal,1.41,3.04,1.74,.81)
  const draw=mouldings(portal,380),wood=new Color('#543a29')
  const head=archPath(0,3.04,1.41,1.74,true,10)
  for(let i=1;i<head.length;i++){
    const [u,y]=head[i-1],[v,Y]=head[i]
    draw(wood,[u,.84,-.037],[v,.84,-.037],[v,Y,-.037],[u,y,-.037])
  }
  for(let j=-6;j<=6;j++){
    const u=j*.202,y=head.find(([x])=>x>=Math.abs(u))[1]
    portal.box(u,(1+y)/2,-.026,j===0?.042:.013,y-1,.032,iron)
  }
  for(const k of D){
    for(const y of [1.58,2.97]){
      portal.box(k*.86,y,.003,1.08,.079,.059,iron)
      for(let j=0;j<=4;j++)portal.ball(k*(.43+j*.207),y,.041,.027,.027,.015,shade)
      for(const t of D)portal.beam(k*.56,y,.014,k*.34,y+t*.136,.014,.043,iron)
    }
    portal.box(k*.183,2.19,.02,.15,.21,.057,iron)
    portal.ball(k*.183,2.18,.104,.074,.074,.09,buff)
  }
  for(let j=0;j<6;j++){
    const y=.18*(j+1),z=2.1-j*.35
    b.box(0,y/2-.163,z,3.51,y+.326,.39,buff)
    b.box(0,y+.032,z+.017,3.61,.083,.423,trim)
  }
  b.obstacle(0,1.18,3.53,2.32)
  for(const k of D){
    for(let i=0;i<=5;i++)b.box(k*1.55,.69+i*.18,2.1-i*.35,.043,.96,.043,iron)
    b.beam(k*1.55,1.17,2.1,k*1.55,2.07,.35,.073,iron)
  }
  o.label(b,{spring:3.04,width:3.39,rise:2.12})
  ivy(b,[[-3.21,4.09,.06,.59,3.86],[3.11,3.46,.066,.52,2.94]])
}

export function courtRange(s,x,z,a,w,d,h,rise,n,id){
  const f=face(s,x,z,a),stairsBlock=id==='stairs',back=face(f,0,-d/2,Math.PI)
  const stone=id.startsWith('alban')?material('rubble','#bcaa90'):wall
  const model=building(back,{id:'merton/'+id,width:w,depth:d,eaves:h,period:1903,wall:stone,
    source:'OS XXXIII.15.23, POX0070130, POX0105361, POX0091558, POX0577506',
    inferred:'Roof junctions, rear openings and room divisions',roof:{rise:stairsBlock?0:rise,cover:slate}})
  const o=order(f)
  f.box(0,h/2-.77,0,w,h+1.54,d-2*facingDepth,stone)
  f.block(0,0,w,d)
  if(stairsBlock){
    f.box(0,h,0,w,.16,d,slate)
    stairs(o,f,w,d,h)
    const end=model.elevation('entrance',face(f,-w/2-facingDepth,0,-R),{width:d,base:5.49,skin:true})
    lights(o,end,'landing',0,5.85,2.24,2.35,3,0,.36)
  }else{
    f.gable(0,h,0,w,rise,d,stone)
    f.box(0,h+rise,0,w+.06,.181,.203,buff)
    if(id==='chambers')for(const u of [-5.6,6.87])stack(f,u,h+rise,4)
    if(id==='lodge'||id==='east')stack(f,0,h+rise,3)
    if(id.startsWith('alban')&&n>2)for(const u of [-.27,.28])stack(f,u*w,h+rise,3)
  }
  for(const k of D){
    const b=model.elevation(k<0?'front':'rear',k<0?back:face(f,0,d/2),{base:-1.54,skin:true})
    if(!stairsBlock)f.box(0,h+rise/2,k*d/4,w+.08,.19,Math.hypot(d/2,rise)+.24,slate,0,0,k*Math.atan2(rise,d/2))
    b.course({y:.35,height:.22,z:.03,depth:.32,material:buff})
    b.box(0,h-.18,.038,w,.183,.37,buff)
    if(id==='hall')hall(o,b,h,k<0)
    else if(id==='chambers')chambers(o,b,k>0,h)
    else if(id.startsWith('alban'))alban(o,b,id,n,h,k>0)
    else if(id==='east'){
      parapet(b,w,h,6)
      // Only the strip between the oriel and east range receives light.
      const centre=k<0?1.98:-.99
      for(let i=0;i<3;i++)lights(o,b,'room-'+i,centre,.87+i*2.94,k<0?1.19:1.68,1.87,k<0?2:3)
      for(const y of [3.37,6.32])b.box(0,y,.048,w,.149,.33,buff)
    }else if(id==='lodge'){
      const u=k*1.18
      gable(b,u,h,3.8,2.25,2.28)
      const attic=b.elevation('gable',face(b,u,facingDepth),{width:3.8,base:h,top:h+2.25})
      gableFace(attic,{width:3.8,base:h,eaves:h,rise:2.25,wall})
      lights(o,attic,'attic',0,h+.14,1.17,1.19,2)
      for(let i=0;i<2;i++)lights(o,b,'lodge-'+i,u,.95+3.21*i,1.39,1.49,2)
      pipe(b,-u,h)
    }else if(k>0){
      for(let i=-1;i<=1;i++)lights(o,b,'service-'+i,i*3.07,4.92,1.48,1.92,2)
    }
  }
  o.finish()
}

// POX0075946 (1890–1900) and Bott & Highfield, Oxoniensia 58 (1993),
// fig. 1. The central group is indicated in relief, not a reconstruction
// of individual figures. POX0070130 gives the taller court stair turret.
export function collegeGate(p,model){
  const o=order(p),w=6.16,h=12.52
  p.box(0,11.48,0,w,2.08,7.26,wall)
  p.box(0,h,0,w,.17,7.26,slate)
  for(const k of D){
    const b=face(p,0,k*3.63,k<0?Math.PI:0)
    const f=model.elevation(k<0?'front':'rear',face(b,0,facingDepth),{base:4.47,top:h,skin:true})
    f.part('arch',{x:0,y:2.065,width:2.66,height:4.13})
    surround(b,1.33,2.29,1.84,-.23)
    o.label(b,{spring:2.29,width:3.24,rise:2.14,drop:.12})
    parapet(f,w,h,5)
    parapet(face(p,k*w/2,0,k*R),7.26,h,6)
    for(let j=-4;j<=4;j++)f.box(j*.684,h-.236,.09,.267,.375,.311,buff)
    f.box(0,8.89,.061,w,.173,.337,trim)
    if(k>0){
      turret(b,-2.57,.13,.98,13.75)
      lights(o,f,'lower',0,5.14,1.97,2.75,2,1.52)
      lights(o,f,'upper',0,9.57,1.82,2.13,2,1.12)
      continue
    }
    lights(o,f,'lower',0,5.9,1.47,2.46,2,0,.31)
    lights(o,f,'upper',0,9.66,1.36,1.84,2,1.02)
    for(const t of D){
      const x=t*1.91
      b.box(x,2.11,.157,.47,4.68,.45,wall)
      f.cyl(x,4.74,.248,.538,.221,.53,buff,8)
      f.box(x,4.96,.291,1.09,.41,.946,trim)
      f.box(x,6.359,.054,.97,2.43,.134,shade)
      for(const j of D)f.box(x+j*.496,6.38,.293,.124,2.54,.387,buff)
      f.box(x,7.66,.342,1.164,.181,.858,trim)
      gable(face(f,0,.79),x,7.75,1.21,.73,.8)
      o.pinnacle(f,{x,y:8.49,z:.368,width:.19,shaft:.24,height:.63,crockets:2,panel:false})
    }
    f.box(0,5.101,.092,2.51,.757,.23,shade)
    f.box(0,4.617,.143,2.79,.221,.604,trim)
    f.box(0,5.52,.101,2.79,.154,.523,trim)
    // The flanking figures turn inwards. Share the carved folds and
    // head geometry across each order, retaining the individual poses.
    repeatRelief(f,D.map(t=>({x:t*1.91,y:5.165,z:.39,yaw:-t*.19})),g=>
      drapedStatue(g,{x:0,y:0,z:0,height:1.94,folds:6,colour:trim,bow:.128,range:170}))
    repeatRelief(f,Array.from({length:7},(_,i)=>({x:(i-3)*.331,y:4.723,z:.285,yaw:(3-i)*.1})),g=>
      drapedStatue(g,{x:0,y:0,z:0,height:.72,folds:3,colour:buff,range:95}))
  }
  o.finish()
}

// Fitzjames. Minn POX0105361 shows the parapet and dark recess
// immediately west of the ivy-covered stair. Bay facets are estimated.
export function hallPorch(p,model){
  const o=order(p)
  for(const k of D){
    const b=face(p,0,k*4.09,k<0?Math.PI:0)
    const f=model.elevation(k<0?'front':'rear',face(b,0,facingDepth),{base:3.87,top:8.47,skin:true})
    f.part('arch',{x:0,y:1.685,width:3.43,height:3.37})
    surround(b,1.715,2.25,1.12,-.24)
    o.label(b,{spring:2.25,width:3.98,rise:1.47})
    f.box(0,4.09,.064,f.w,.224,.436,trim)
    parapet(f,f.w,8.46,6)
    lights(o,f,'chamber',0,4.87,2.39,2.69,3,1.54)
    if(k<0){
      for(const j of D)f.box(j*2.82,4.16,.148,.56,8.91,.62,wall)
      shield(f,{x:0,y:4.23,z:.32,size:.622,colour:buff})
      ivy(f,[[2.11,5.83,.139,.32,2.03],[-2.56,6.16,.15,.35,1.76]])
    }
  }
  const bay=face(p,2.94,4.18)
  bay.cyl(0,4.36,0,1.31,1.31,9.76,buff,8,0,0,Math.PI/8)
  for(const k of [-1,0,1]){
    const side=face(face(bay,0,0,k*Math.PI/4),0,1.371)
    const f=model.elevation('bay-'+k,side,{width:1.139,base:-.46,top:8.72,skin:true})
    for(let j=0;j<2;j++)lights(o,f,'light-'+j,0,.92+4.16*j,.89,2.86,2,1.71)
  }
  for(const y of [.57,4.26,8.65])bay.cyl(0,y,0,1.56,1.56,.24,trim,8,0,0,Math.PI/8)
  bay.cyl(0,9.38,0,.036,1.59,1.28,slate,8,0,0,Math.PI/8)
  p.obstacle(2.94,4.18,2.42,2.42)
  o.finish()
}
