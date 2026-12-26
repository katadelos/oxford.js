import {framedSash} from '../core/sash.js'
import {placed} from '../core/placement.js'

// OS 25-inch, checked against the 1898 inset in Wright & Wright's
// 17 Norham Gardens heritage statement p.12. The composite sheet includes
// later infill east of Wordsworth. Retain the open walk between the halls.
// Local x runs ENE along the last straight of Norham Gardens.
export const yaw=.639
export const point=(x,z)=>[578.82+.8027*x+.5964*z,-1085.29-.5964*x+.8027*z]
export function plot(s,x,z,a=0){
  const [u,v]=point(x,z)
  return placed(s.level(u,v),u,v,yaw+a,0)
}

export const brick='#974e39',red='#b76546',tile='#814733',stone='#d4bf9e',cream='#e1d6bc',
  glass='#405052',oak='#4d3226',slate='#4c5054',buff='#b69872'
export function sash(p,x,y,z,w=1.19,h=2.06){
  framedSash(p.box,x,y,z,w,h,glass,cream,stone,2,4)
  p.box(x,y+h/2+.117,z,w+.24,.23,.24,red)
}
export function door(p,x,z){
  p.box(x,1.48,z,1.99,3.06,.32,stone)
  p.box(x,1.4,z+.18,1.56,2.74,.12,oak)
  for(const u of [-.35,.35])for(const y of [.83,1.93])p.box(x+u,y,z+.25,.55,.88,.06,'#664733')
  p.box(x,.1,z+.36,2.32,.2,.85,stone)
  p.gable(x,3,z,1.04,.94,2.5,stone,Math.PI/2)
  p.gable(x,3,z+.055,1.06,.69,1.94,brick,Math.PI/2)
}
export function stack(p,x,y,z,w){
  p.box(x,y-2,z,w,4,.89,brick)
  for(const k of [.19,.51])p.box(x,y-k,z,w+.25,.16,1.14,red)
  for(let i=.29;i<w;i+=.45)p.cyl(x-w/2+i,y+.29,z,.146,.18,.61,tile)
}
export function shell(p,w,d,h,r,wall,roof){
  p.block(0,0,w,d)
  p.box(0,h/2-.5,0,w,h+1,d,wall)
  p.gable(0,h,0,w,r,d,wall)
  const a=Math.atan2(r,d/2)
  for(const side of [-1,1]){
    p.box(0,h+r/2,side*d/4,w+.34,.19,Math.hypot(d/2,r)+.38,roof,0,0,side*a)
    p.box(0,h-.12,side*d/2,w+.25,.27,.37,roof)
  }
  p.box(0,h+r,0,w+.45,.21,.24,roof)
}
export function peak(p,x,y,z,w,h,wall,roof){
  p.gable(x,y,z-1.7,3.8,h,w,wall,Math.PI/2)
  for(const side of [-1,1]){
    p.box(x+side*w/4,y+h/2,z-1.7,Math.hypot(w/2,h)+.3,.19,4.23,roof,0,-side*Math.atan2(h,w/2))
    p.beam(x,y+h,z+.4,x+side*w/2,y,z+.4,.155,cream)
  }
}
export function bay(p,x,z){
  p.box(x,2.16,z+.62,3.69,4.65,1.39,buff)
  for(const k of [-1,1]){
    const f=placed(p,x+k*1.93,z+.69,k*.77,0)
    f.box(0,2.16,0,1.94,4.65,.54,buff)
    sash(f,0,2.59,.29,.87,2.35)
  }
  for(const u of [-1.03,0,1.03])sash(p,x+u,2.59,z+1.34,.81,2.35)
  p.box(x,4.46,z+.73,4.91,.25,1.74,stone)
}
