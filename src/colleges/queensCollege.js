import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {facingDepth} from '../core/facade.js'
import {framedSash} from '../core/sash.js'
import {bed,surround} from '../landscape/cover.js'
import {site} from '../core/site.js'
import {placed} from '../core/placement.js'

// Front Quad is laid out on the centre of the High Street entrance. The
// 1791 Universal British Directory gives 140 by 130 feet between the ranges.
// Bearings are taken from the 25-inch plan, roof levels from the EA DSM.
// The frontage follows the Valentine postcard and surviving masonry. The
// figures in the tympana and the statue of Caroline are simplified relief.
const stone='#c6b394',rustic='#b5a184',gold='#b7954d',trim='#dccbaa',shadow='#8c795f'
const glass='#354247',lead='#62656a',both=[-1,1],pi=Math.PI
function sash(s,x,y,z,w,h){
  framedSash(s.box,x,y,z,w,h,glass,trim,stone,2,4)
  s.box(x,y+h/2+.087,z+.021,w+.259,.163,.175,stone)
}
function round(s,x,z,y,r,w,c){
  for(let i=0;i<10;i++){
    const a=pi*i/10,b=a+pi/10
    s.beam(x+r*Math.cos(a),y+r*Math.sin(a),z,x+r*Math.cos(b),y+r*Math.sin(b),z,w,c)
  }
}
function archedWindow(s,x,z,y,r,h){
  const color=glass
  s.cyl(x,y,z+.077,r,r,.12,color,24,0,pi/2)
  s.box(x,y-h/2,z+.07,r*2,h,.14,color)
  round(s,x,z+.118,y,r+.083,.193,trim)
  s.box(x,y+r+.12,z+.21,.286,.52,.27,trim)
  s.box(x,y-h-.1,z+.18,2*r+.38,.19,.4,stone)
  for(const k of both)s.box(x+k*(r+.098),y-h/2,z+.09,.16,h,.24,trim)
  for(const k of [-1,0,1])s.box(x+k*r*.51,y+(r-h)/2-.08,z+.178,.048,h+r-.16,.048,shadow)
  for(let i=0;i<4;i++)s.box(x,y-i*h/4,z+.184,r*2,.059,.052,shadow)
}
function pediment(s,x,y,z,w,h){
  s.gable(x,y,z,.73,h,w,rustic,pi/2)
  s.box(x,y,z,w+.68,.21,1.08,trim)
  for(const k of both){
    s.beam(x+k*(w/2+.33),y,z+.25,x,y+h+.13,z+.25,.32,trim)
    for(let j=0;j<5;j++){
      const size=h*(.239-.032*j)
      s.ball(x+k*(.08+j*.058)*w,y+size+.11,z+.45,w*.049,size,.19,stone)
    }
  }
  s.ball(x,y+h*.42,z+.53,w*.05,h*.26,.19,trim)
}
function statue(s,x,y,z,h){
  s.box(x,y+.1,z,h*.46,.24,h*.46,stone)
  s.cyl(x,y+h*.39,z,h*.106,h*.164,h*.68,trim,8)
  s.ball(x,y+h*.72,z,h*.16,h*.17,h*.093,trim)
  s.ball(x,y+h*.933,z,h*.087,h*.109,h*.087,trim)
  for(const k of both)s.beam(x+k*h*.119,y+h*.716,z,x+k*h*.168,y+h*.5,z+.13,h*.072,trim)
}
function doric(s,x,z,y,h,r){
  s.cyl(x,y+h/2,z,r*.87,r,h,stone,12)
  for(const k of [y+.24,y+h-.19]){
    s.cyl(x,k,z,r*1.19,r*1.19,.23,trim,12)
    s.box(x,k+(k>y+.4?.15:-.15),z,2.5*r,.18,2.5*r,trim)
  }
}
// An open bay with stone spandrels. The piers are shared by adjacent bays.
function vault(s,x,z,r,y,d,h){
  const top=y+r
  s.box(x,(top+h)/2,z-d/2,2*r,h-top,d,stone)
  for(let i=0;i<12;i++){
    const a=pi*i/12,b=a+pi/12
    const w=r*(Math.cos(a)-Math.cos(b)),rise=r*(1-Math.sin((a+b)/2))
    s.box(x+r*(Math.cos(a)+Math.cos(b))/2,top-rise/2,z-d/2,w+.005,rise+.006,d,rustic)
  }
  round(s,x,z+.02,y,r,.146,trim)
  s.box(x,top+.08,z+.083,.24,.38,.26,trim)
}
function gatehouse(s){
  vault(s,0,0,1.62,3.86,5.31,7.55)
  for(const k of both){
    s.box(k*2.62,3.42,-2.65,2,8.27,5.31,stone)
    s.block(k*2.62,-2.65,2,5.31)
    for(const j of [2.04,3.07]){
      const x=k*j
      s.box(x,3.57,.18,.78,7.1,.69,rustic)
      for(let y=1.29;y<6.27;y+=.74)s.box(x,y,.21,.89,.27,.85,trim)
      s.box(x,6.73,.25,1.07,.32,.87,trim)
    }
  }
  for(let h of [6.44,7.19,7.62])s.box(0,h,-2.58,7.76,.19,6.87,trim)
  s.cyl(0,7.91,-2.62,3.12,3.12,.42,shadow,24)
  statue(s,0,8.18,-2.62,3.48)
  for(let i=0;i<8;i++){
    const a=i*pi/4+pi/8,u=2.54*Math.sin(a),v=2.54*Math.cos(a)
    doric(s,u,v-2.62,8.14,3.72,.218)
    const span=placed(s,0,-2.62,a+pi/8,0)
    vault(span,0,2.59,.925,11.94,.49,13.18)
  }
  for(const [y,r,h] of [[13.19,2.85,.32],[13.45,2.98,.16]])s.cyl(0,y,-2.62,r,r,h,trim,32)
  for(let i=0;i<9;i++){
    const a=i*pi/18,b=a+pi/18,H=t=>13.49+2.48*Math.sin(t)
    s.cyl(0,(H(a)+H(b))/2,-2.62,2.65*Math.cos(b),2.65*Math.cos(a),H(b)-H(a),lead,32)
  }
  s.cyl(0,16.26,-2.62,.11,.24,.76,trim,10)
  s.ball(0,16.79,-2.62,.18,.24,.18,gold)
}
const stonework=material('ashlar',stone)
function street(s,id,width,depth,eaves){
  return building(s,{id:'queens/high-'+id,width,depth,eaves,wall:stonework,base:-1.005,
    period:1900,source:'Oxford History, The High, Queen’s College, Valentine postcard 6125. OS 25-inch, EA DSM.',
    inferred:'Recess depth, glazing and the carving of the pediments.'})
}
function screen(s){
  const entrance=street(s,'gate',7.24,5.31,7.55)
  const gate=entrance.elevation('front',s,{top:17.04})
  gate.part('passage',{kind:'passage',x:0,y:2.74,width:3.24,height:5.48,spring:3.86})
  gate.part('cupola',{kind:'cupola',x:0,y:12.34,width:6.24,height:9.4})
  gatehouse(gate)
  for(const k of both){
    const m=11.78,w=16.32,end=k<0?'west':'east'
    const line=placed(s,k*m,0,0,0)
    const screen=street(line,'screen-'+end,w,.92,6.19).elevation('front',line,{skin:true})
    line.box(0,2.61,-(.92+facingDepth)/2,w,7.16,.92-facingDepth,stonework)
    line.block(0,-.45,w,.92)
    s.box(k*m,6.07,-2.62,w,.32,5.23,lead)
    for(const y of [.81,1.68,6.08,6.43])s.box(k*m,y,.065,w,.21,.39,trim)
    for(let j=0;j<6;j++){
      const u=k*(3.62+(j+.5)*2.72),x=u-k*m
      screen.opening({id:'arch-'+j,kind:'segmental',x,y:3.545,width:1.54,height:3.17,rise:.77,
        lights:1,rows:1,bars:0,blind:true})
      screen.box(x,5.19,.091,.236,.41,.24,trim)
      screen.box(x,1.21,.028,1.14,.65,.095,rustic)
      const X=k*(3.62+j*2.72)
      s.box(X,6.61,-.27,.68,.36,.73,trim)
      s.ball(X,7.02,-.27,.32,.32,.32,stone)
      vault(s,u,-4.55,.94,3.86,.63,6.12)
      s.box(X,2.28,-4.84,.84,5.75,.68,rustic)
      s.obstacle(X,-4.84,.84,.68)
    }
    const x=k*26.26,plane=placed(s,x,0,0,0)
    const wing=street(plane,'pavilion-'+end,12.64,46.03,14.505)
    const f=wing.elevation('front',plane,{skin:true})
    // Rustication stops at the jambs. The double-height vertical
    // recesses carry two six-over-six sashes and a recessed apron.
    for(let y=1.96;y<6.24;y+=.57)
      f.course({y,z:.014,height:.024,depth:.04,material:shadow})
    for(let j=-1;j<=1;j++){
      const u=j*3.75
      f.opening({id:'round-'+(j+2),x:u,y:3.615,width:1.94,height:3.33,
        kind:'segmental',rise:.97,lights:3,bars:1,rows:7})
      f.box(u,5.41,.112,.286,.52,.246,trim)
      f.box(u,1.48,.083,1.56,.69,.196,rustic)
      for(const [i,y] of [8.61,12.39].entries()){
        f.opening({id:'sash-'+i+'-'+(j+2),x:u,y,width:1.76,height:2.84,kind:'sash',lights:3,rows:6})
        f.box(u,y+1.53,.038,2.04,.136,.174,trim)
      }
      f.box(u,10.48,.042,1.73,.51,.146,rustic)
      statue(f,j*6.03,15.29+(j===0?2.57:0),0,1.42)
    }
    for(const y of [1.38,6.16,14.66,15.01])f.box(0,y,.087,12.82,.22,.47,trim)
    pediment(f,0,15.11,.08,12.83,2.48)
  }
}
function wing(root,k){
  const w=46.03,d=12.64
  const s=placed(root,k*32.58,0,k*pi/2,0)
  s.box(k*(w+facingDepth)/2,6.75,-4.78,w-facingDepth,15.51,9.56,stonework)
  s.block(k*w/2,-4.78,w,9.56)
  s.box(k*(w+facingDepth)/2,10.28,-11.11,w-facingDepth,8.46,3.11,stonework)
  s.footprint(k*w/2,-11.11,w,3.11)
  for(const j of both){
    s.box(k*w/2,15.25,-d/2+j*d/4,w,.21,Math.hypot(1.49,d/2),lead,0,0,j*.232)
    s.gable(k*w/2+j*(w/2-.14),14.47,-d/2,.28,1.49,d,stone)
  }
  for(let i=0;i<13;i++){
    const u=k*(i+.5)*w/13
    archedWindow(s,u,0,4.46,.8,2.58)
    for(const y of [8.57,12.18])sash(s,u,y,0,1.43,2.48)
    if(i>0&&i<12){
      s.gable(u,15.92,-1.13,2.69,.89,2.33,stone,pi/2)
      s.box(u,15.22,-1.12,2.12,1.61,2.61,stone)
      sash(s,u,15.41,.19,1.24,1.02)
    }
    if(i%3===1){
      s.box(u,16.39,-6.92,.79,3.42,1.61,stone)
      s.box(u,18.1,-6.92,1,.21,1.82,trim)
    }
  }
  for(const z of [0,-12.66]){
    for(let y of [1.35,6.18,14.43,14.78])s.box(k*w/2,y,z,w,.22,.36,trim)
  }
  // The shaded ground arcade is open to the court.
  const f=placed(s,k*23,-12.66,pi,0)
  for(let i=-6;i<=6;i++){
    const u=i*3.52
    vault(f,u,0,1.24,3.56,.91,6.16)
    f.box(u-1.76,2.32,-.43,1.04,5.8,.91,rustic)
    f.block(u-1.76,-.43,1.04,.91)
    for(const y of [8.59,12.33])sash(f,u,y,0,1.68,2.56)
    f.box(u-1.76,10.31,.073,.68,8.31,.25,trim)
    f.box(u-1.76,3.45,.023,1.21,.24,.34,trim)
    if(i%3===0)f.box(u,1.81,-2.93,1.52,3.82,.39,'#483222')
  }
  f.box(0,15.63,-1.6,11.33,2.32,3.57,stone)
  for(let i=-1;i<=1;i++)sash(f,i*3.47,15.82,.15,1.39,1.34)
  pediment(f,0,16.85,0,11.54,1.61)
}
function clock(s){
  s.box(0,19.37,-6,4.21,2.44,4.21,stone)
  for(let i=0;i<4;i++){
    const f=placed(s,0,-6,i*pi/2,0)
    f.box(0,23.42,1.58,3.69,6.37,.78,rustic)
    archedWindow(f,0,1.99,23.12,.53,2.2)
    f.cyl(0,25.13,2.05,.78,.78,.22,trim,24,0,pi/2)
    f.cyl(0,25.13,2.19,.654,.654,.083,'#2e2a28',24,0,pi/2)
    for(let j=0;j<12;j++)f.box(.56*Math.sin(j*pi/6),25.13+.56*Math.cos(j*pi/6),2.25,.037,.116,.039,gold,0,-j*pi/6)
    f.beam(0,25.13,2.29,-.27,25.35,2.29,.066,trim)
    f.beam(0,25.13,2.29,.19,25.62,2.29,.055,trim)
    for(const k of both)doric(f,k*1.33,2.09,20.21,5.89,.24)
    for(const y of [20.14,26.22,26.49])f.box(0,y,2,4.22,.181,.76,trim)
  }
  s.cyl(0,27.14,-6,2,2.32,1.23,'#779084',8,0,0,pi/8)
  s.cyl(0,28.22,-6,.39,2,.95,'#7e9d8e',8,0,0,pi/8)
  s.cyl(0,28.91,-6,.06,.25,.49,gold,8)
}
function hall(root){
  const s=placed(root,0,-45.73,0,0),h=16.66
  for(const [x,w] of [[-10.66,18.44],[14.02,25.16]]){
    s.box(x,h/2-.58,-5.42,w,h+1.16,10.84,'#c3a278')
    s.block(x,-5.42,w,10.84)
  }
  vault(s,0,0,1.44,3.54,10.85,h)
  s.box(3.33,17.83,-5.42+2.71,46.65,.21,5.92,lead,0,0,.402)
  s.box(3.33,17.83,-5.42-2.71,46.65,.21,5.92,lead,0,0,-.402)
  s.cyl(26.53,h/2-.53,-5.42,5.43,5.43,h+1.06,stone,32)
  s.cyl(26.53,17.84,-5.42,.12,5.44,2.36,lead,32)
  for(let j=-2;j<=2;j++){
    const a=pi/2+j*.61
    const face=placed(s,26.53,-5.42,a,0)
    archedWindow(face,0,5.43,11.76,1.09,6.46)
  }
  for(const k of both){
    for(let i=0;i<4;i++){
      const x=k*(6.99+i*3.64)
      archedWindow(s,x,0,11.01,1.25,4.96)
      s.box(x+k*1.82,7.23,.08,.51,13.73,.43,trim)
    }
    for(const x of [2.41,4.68])doric(s,k*x,.92,.21,13.23,.61)
  }
  archedWindow(s,0,0,10.99,1.04,3.53)
  for(const y of [.76,13.55,14.74,15.23,16.71])s.box(3.38,y,.16,46.67,.276,.59,trim)
  for(let j=-17;j<=17;j++)s.box(j*1.12,14.2,.42,.29,.72,.25,trim)
  s.box(0,14.21,.76,11.83,1.64,1.82,stone)
  pediment(s,0,15.09,1.58,12,2.59)
  clock(s)
}
export function queensCollege(){
  const s=site(0,0,792.81,225.12,.0612)
  screen(s)
  wing(s,-1)
  wing(s,1)
  hall(s)
  bed(s,0,-25.47,40.05,40.66,surround)
  for(const k of both)bed(s,k*9.61,-25.47,17.26,37.14)
}
