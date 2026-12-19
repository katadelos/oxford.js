import {placed} from '../../core/placement.js'
import {masonry} from '../west/castle.js'

// Old Marston conservation area appraisal, HE 1181921, 25-inch plot
// divisions and EA surface minus terrain. Surviving ridge heights guide
// the eaves. Casements, roof finishes and lost farm elevations are inferred.
const stone='#bca988',dress='#ddcfaf',glass='#334142',slate='#555456',oak='#584331',brick='#9b5841'
const sides=[-1,1],pi=Math.PI
function plot(s,x,z,yaw=0){return placed(s.level(x,z),x,z,yaw,0)}
function pitch(f,w,d,h,r,roof,walls){
  f.gable(0,h,0,w,r,d,walls)
  for(const k of sides){
    f.box(0,h+r/2,k*d/4,w+.32,.15,Math.hypot(r,d/2)+.38,roof,0,0,k*Math.atan2(r,d/2))
    f.box(0,h-.09,k*(d/2+.14),w+.28,.15,.14,oak)
  }
  f.box(0,h+r+.08,0,w+.39,.13,.24,roof)
}
function window(f,x,y,z,w,h,k,lights=2,frame=dress){
  f.box(x,y,z,w+.18,h+.21,.16,frame)
  f.box(x,y,z+k*.10,w,h,.058,glass)
  f.box(x,y-h/2-.08,z+k*.06,w+.32,.12,.27,dress)
  for(let i=1;i<lights;i++)f.box(x-w/2+i*w/lights,y,z+k*.14,.058,h,.04,frame)
  for(const a of [-.18,.16])f.box(x,y+h*a,z+k*.14,w,.036,.036,frame)
}
function door(f,x,z,h,col){
  f.box(x,h/2,z,1.23,h+.17,.18,dress)
  f.box(x,h/2,z+.12,1.04,h,.1,col)
  for(const k of sides)for(const i of [.26,.72])f.box(x+k*.223,h*i,z+.177,.36,h*.36,.046,col)
  f.box(x,.04,z+.33,1.42,.17,.56,'#928778')
  f.ball(x+.34,.94,z+.24,.055,.055,.055,'#b49755')
}
function stack(f,x,y){
  f.box(x,y-.42,0,.9,2.94,1.06,brick)
  f.box(x,y+1,0,1.09,.19,1.28,'#844733')
  for(const k of sides)f.cyl(x,y+1.36,k*.25,.14,.19,.62,'#bc7750',9)
}
function house(s,x,z,w,d,yaw,h=4.7,kind='stone',units=1,label){
  const f=plot(s,x,z,yaw),u=w/units,barn=kind==='barn',red=kind==='brick',thatch=kind==='thatch'
  const wall=red?['#a05d41','#86513c','#a0674c','#94563e'][Math.abs(Math.round(x))%4]:kind==='lime'?'#d9c8a5':stone
  const roof=thatch?'#947650':barn?'#796757':red?slate:'#847b69'
  const rise=d*(thatch?.57:red?.33:.406)
  f.block(0,0,w,d)
  masonry(f,0,h/2-.65,0,w,h+1.3,d,wall,0,red?'brick':'rubble')
  pitch(f,w,d,h,rise,roof,wall)
  for(const k of sides){
    // Verge boards and a ventilator on the exposed gable.
    for(const j of sides)f.beam(k*(w/2+.12),h-.05,j*(d/2+.13),k*(w/2+.12),h+rise+.05,0,red?.15:.12,red?dress:oak)
    if(w>8){
      const end=k*(w/2+.03)
      f.box(end,h+rise*.35,0,.13,.68,.52,red?dress:stone)
      for(const j of [-1,0,1])f.box(end+k*.08,h+rise*.35,.128*j,.05,.41,.076,oak)
    }
  }
  if(red){
    f.box(0,.24,0,w+.1,.46,d+.1,'#714435')
    for(const y of [h-.31,h-.11])f.box(0,y,0,w+.16,.106,d+.13,'#c9996b')
  }
  if(barn){
    const span=Math.min(3.6,w*.54)
    for(const k of sides){
      f.box(0,h*.436,k*d/2,span,h*.88,.23,oak)
      for(let j=-4;j<=4;j++)f.box(j*span/10,h*.43,k*(d/2+.12),.036,h*.86,.038,'#332d23')
      for(const t of sides)f.beam(0,.2,k*(d/2+.17),span*.47*t,h*.76,k*(d/2+.17),.1,'#7c664b')
    }
    return f
  }
  for(let i=0;i<units;i++){
    const c=(i+.5)*u-w/2,bays=Math.max(2,Math.round(u/3.1)),entry=bays===2?i%2:Math.floor(bays/2)
    for(let j=0;j<bays;j++){
      const a=c+u*((j+.5)/bays-.5)
      if(j===entry)door(f,a,d/2,2.05,['#3d5144','#544235','#434952'][Math.abs(Math.floor(x+i))%3])
      else window(f,a,1.37,d/2,red?1.24:1.43,1.32,1,red?2:3)
      if(red&&bays>=3&&j!==entry){
        f.box(a,1.21,d/2+.31,1.78,2.57,.64,wall)
        window(f,a,1.41,d/2+.64,1.51,1.61,1,3)
        f.box(a,2.56,d/2+.36,2.08,.16,.97,dress)
        f.box(a,2.78,d/2+.36,2.15,.14,1.07,slate,0,0,.37)
      }
      if(h>3.9)window(f,a,h-1.03,d/2,1.11,1.14,1)
      if(j!==entry)window(f,a,1.38,-d/2,1.12,1.18,-1)
      if(h>4.3)window(f,a,h-1.01,-d/2,1.03,1.08,-1)
    }
    if(thatch||kind==='lime'){
      const a=c+u*((entry+.5)/bays-.5)
      f.box(a,2.37,d/2+.33,1.66,.12,1.04,slate,0,0,.36)
      for(const k of sides)f.beam(a+k*.59,1.79,d/2+.04,a+k*.59,2.19,d/2+.7,.08,oak)
    }
    if(i%2===0)stack(f,Math.min(w/2-.62,c+u/2-.48),h+rise)
  }
  if(label){
    f.sign(label,0,2.72,d/2+.176,Math.min(w-.3,7.6),.68,'#34372d','#f1d399')
    f.box(0,3.12,d/2+.19,Math.min(w,7.8),.12,.35,dress)
  }
  return f
}

const tile='#804935',lime='#e3dcc7',ash='#c7b28b',iron='#373735',gold='#e6c17e'
function range(s,x,z,w,d,yaw,h,r,c=stone,roof=tile){
  const f=plot(s,x,z,yaw)
  masonry(f,0,h*.5-.59,0,w,h+1.18,d,c,0,'rubble')
  f.block(0,0,w,d)
  pitch(f,w,d,h,r,roof,c)
  for(const k of sides){
    for(const j of sides)f.beam(k*w/2,h-.05,j*(d/2+.18),k*w/2,h+r+.06,0,.17,oak)
    for(let i=0;i<Math.floor(h/.37);i++){
      const u=i%2?.37:.68
      f.box(k*(w-u)/2,.17+.37*i,d/2,u,.32,.083,c===lime?lime:ash)
    }
  }
  return f
}
function dormer(f,x,z,h,w,c,roof=tile){
  const g=placed(f,x,z,0,h)
  g.box(0,.51,-.89,w,1.23,1.85,c)
  g.gable(0,1.11,-.89,1.86,.99,w,c,pi/2)
  for(const k of sides){
    g.box(k*w*.25,1.61,-.88,Math.hypot(.99,w*.5)+.15,.14,2.12,roof,0,-k*Math.atan2(1.98,w))
    g.beam(k*w*.54,1.06,.17,0,2.17,.17,.145,dress)
  }
  window(g,0,.54,.05,w-.34,.94,1,3)
}
function board(f,x,z,y,name,c){
  f.beam(x,y,z,x,y,z+2,.105,iron)
  f.beam(x,y+.54,z,x,y,z+.81,.087,iron)
  f.box(x,y-.69,z+1.13,.128,1.17,1.54,c)
  for(const k of sides){
    f.beam(x,y,z+1.13+k*.59,x,y-.23,z+1.13+k*.59,.061,iron)
    f.box(x,y-.69+k*.53,z+1.13,.17,.063,1.64,gold)
    const words=name.split(' ')
    words.forEach((v,i)=>f.sign(v,x+k*.077,y-.67+(i-.5)*-.37,z+1.13,1.42,.32,c,gold,k*pi/2))
  }
}

export {tile,lime,ash,iron,gold,range,dormer,board,stone,dress,glass,slate,oak,brick,sides,pi,plot,pitch,window,door,stack,house}
