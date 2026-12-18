import {entrance} from '../../activity/doors.js'
import {facade,facingDepth} from '../../core/facade.js'
import {framedSash} from '../../core/sash.js'
import * as T from 'three'
import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {angle,world} from '../../survey/southRoads.js'

export const ash='#c5ae87',trim='#dfcdab',shadow='#a08a6b',stone='#bba886',lead='#666869',slate='#56585d'
export const pane='#394349',oak='#463024',iron='#302d28',gilt='#d6b36f',cream='#e1d1ae',brick='#935841'
export const sides=[-1,1],pi=Math.PI
// Ranges run from left to right as seen from outside, with the street
// elevation at local z=0 and the rear at -depth. The datum is the sill.
export function run(a,b,A,B){
  const w=Math.hypot(A-a,B-b)
  const s=site(0,0,(a+A)/2,(b+B)/2,Math.atan2(B-b,A-a))
  s.w=w
  return s
}
export function face(s,x,z,a=0){
  const f=placed(s,x,z,a,0)
  if(s.cut&&z===0&&a===0)f.cut=(u,...args)=>s.cut(x+u,...args)
  return f
}
export function pitch(f,x,y,z,w,d,rise,c=slate,wall=ash){
  for(const k of sides){
    f.box(x,y+rise/2,z+k*d/4,w+.12,.154,Math.hypot(rise,d/2)+.16,c,0,0,k*Math.atan2(2*rise,d))
    f.gable(x+k*(w/2-.096),y,z,.2,rise,d,wall)
  }
  f.box(x,y+rise,z,w+.21,.163,.162,c)
}
export function shell(s,d,h,r,wall=ash,c=slate){
  const w=s.w
  s.box(0,h/2-.71,-d/2,w,h+1.42,d-2*facingDepth,wall)
  s.cut=facade(s,w,h,-1.42,wall)
  const rear=face(s,0,-d,pi)
  rear.cut=facade(rear,w,h,-1.42,wall)
  s.block(0,-d/2,w,d)
  s.box(0,h-.147,-d/2,w+.219,.237,d+.27,trim)
  pitch(s,0,h,-d/2,w,d,r,c,wall)
  return rear
}
export function wall(a,b,A,B,h,c=stone){
  const s=run(a,b,A,B)
  s.box(0,h*.5-.61,0,s.w,h+1.22,.414,c)
  s.box(0,h,0,s.w+.118,.152,.549,trim)
  s.block(0,0,s.w,.414)
  return s
}
export function surface(g,a,b,w,d,bearing,y,c){
  const [x,z]=world(a,b)
  g.box(x,y-.123,z,w,.246,d,c,-angle-bearing)
}
export function stack(s,x,y,z,n=3,c=shadow){
  s.box(x,y,z,n*.388+.17,2.784,.736,c)
  for(const dy of [1.08,1.32])s.box(x,y+dy,z,n*.396+.346,.157,.888,ash)
  for(let i=0;i<n;i++)s.cyl(x+(i-(n-1)/2)*.386,y+1.73,z,.109,.143,.681,'#885640',8)
}
export function opening(s,x,y,w,h,n=3,bars=1,frame=trim){
  const z=s.cut?.(x,y,w,h)??.026
  s.box(x,y,z-.017,w,h,.034,z<0?{inset:pane}:pane)
  for(const k of sides)s.box(x+k*(w/2+.066),y,.012,.132,h+.17,.14,frame)
  s.box(x,y-h/2-.065,.043,w+.425,.13,.36,frame)
  s.box(x,y+h/2+.059,.026,w+.376,.118,.31,frame)
  for(let i=1;i<n;i++)s.box(x+w*(i/n-.5),y,z+.051,.095,h,.13,frame)
  for(let j=1;j<=bars;j++)s.box(x,y+h*(j/(1+bars)-.5),z+.06,w,.097,.148,frame)
}
export function sash(s,x,y,w,h,n=3){
  framedSash(s.box,x,y,0,w,h,pane,trim,cream,n,4,1,s.cut?.(x,y,w,h))
}
export function pediment(s,x,y,w,r,c=trim){
  s.gable(x,y,.104,.257,r,w,c,pi/2)
  for(const k of sides)s.beam(x+k*w*.53,y,.229,x,y+r+.11,.229,.156,trim)
  s.box(x,y,.123,w+.338,.148,.42,trim)
}
export function door(s,x,w=1.23,h=2.64,c=oak){
  if(w>=.9&&w<=1.25&&h>=2.24&&h<=2.92){
    s.cut?.(x,(h+.1)/2,w,h-.1)
    entrance(s.box,x,.14,w,h-.1,c,trim,.1)
    s.box(x,h+.14,.178,w+.552,.169,.45,trim)
    return
  }
  s.box(x,h/2-.34,.048,w+.331,h+.852,.195,trim)
  s.box(x,h/2-.3,.16,w,h+.6,.085,c)
  s.box(x,h+.14,.178,w+.552,.169,.45,trim)
  for(const k of sides)for(const a of [.286,.719])
    s.box(x+k*w*.236,h*a,.224,w*.361,h*.293,.053,'#5d4532')
  s.ball(x+w*.292,h*.488,.296,.059,.063,.053,gilt)
}
export function arch(s,x,y,r,rise,d=.163,weight=.15,c=trim){
  for(let i=0;i<14;i++){
    const t=i*pi/14,T=t+pi/14
    s.beam(x+r*Math.cos(t),y+rise*Math.sin(t),d,x+r*Math.cos(T),y+rise*Math.sin(T),d,weight,c)
  }
}
// A genuine through-vault, with non-stepped soffit, occupied cheeks and
// continuous head. The floor retains the underlying fall of the street.
export function passage(s,d,h,r,spring,rise,c=ash){
  const w=s.w
  for(const k of sides){
    const side=w/2-r,x=k*(r+side/2)
    s.box(x,h/2-.62,-d/2,side,h+1.24,d,c)
    s.block(x,-d/2,side,d)
  }
  const section=new T.Shape()
  section.moveTo(-r,h)
  for(let i=0;i<=20;i++){
    const a=pi*i/20
    section.lineTo(-r*Math.cos(a),spring+rise*Math.sin(a))
  }
  section.lineTo(r,h)
  section.closePath()
  const geometry=new T.ExtrudeGeometry(section,{depth:d,bevelEnabled:false})
  const vault=new T.Mesh(geometry,new T.MeshLambertMaterial({color:c}))
  vault.position.z=-d
  vault.receiveShadow=vault.castShadow=true
  s.add(vault)
  for(const f of [s,face(s,0,-d,pi)]){
    for(const k of sides){
      f.box(k*r,spring/2-.19,.073,.24,spring+.38,.33,trim)
      f.box(k*r,spring,.109,.387,.207,.44,trim)
    }
    arch(f,0,spring,r,rise,.116,.244)
  }
}
