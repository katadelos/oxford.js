import {framedSash,stoneWindow} from '../../core/sash.js'
import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'

// Building axes and joinery shared along Cowley Place.
const pi=Math.PI,both=[-1,1]
export const ashlar='#cab898',light='#dfcda6',sand='#c0af92'
export const slate='#5c5b59'
const iron='#34352e',oak='#563b2b',dark='#816e53'
export const timber='#dfd8ca',greyBrick='#99785d'
const glass='#36454b'

export function axis(a,b,angle){
  const c=Math.cos(angle),s=Math.sin(angle)
  const point=(x,z)=>[a+x*c-z*s,b+x*s+z*c]
  point.site=()=>site(0,0,a,b,angle)
  return point
}
export const face=(f,x,z,a=0)=>placed(f,x,z,-a,0)

export function range(f,x,z,w,d,h,r,c,cover=slate,turn=0){
  const g=face(f,x,z,turn)
  g.box(0,h/2-.95,-d/2,w,h+1.9,d,c)
  g.block(0,-d/2,w,d)
  for(const k of both){
    g.gable(k*(w/2-.095),h,-d/2,.203,r,d,c)
    g.box(0,h+r/2,(k-2)*d/4,w+.092,.15,Math.hypot(d/2,r)+.237,cover,0,0,k*Math.atan2(2*r,d))
    g.box(0,h-.128,(k-1)*d/2,w+.198,.17,.39,iron)
  }
  g.box(0,h+r,-d/2,w+.145,.143,.239,cover)
  return g
}
export function gable(f,x,y,w,r,d,c,roof=slate,barge=ashlar){
  f.gable(x,y,-d/2+.087,d,r,w,c,pi/2)
  for(const k of both){
    f.box(x+k*w/4,y+r/2,-d/2+.13,Math.hypot(w/2,r)+.186,.144,d+.145,roof,0,-k*Math.atan2(2*r,w))
    f.beam(x+k*w/2,y,.297,x,y+r,.297,.168,barge)
  }
}
export function chimney(f,x,z,h,c,n=3){
  const w=.438*n+.21
  f.box(x,h-.741,z,w,3.835,.823,c)
  for(const y of [h-.74,h+1.126])f.box(x,y,z,w+.189,.197,.993,ashlar)
  for(let i=0;i<n;i++)f.cyl(x+.416*(i+.5-n/2),h+1.509,z,.154,.178,.694,'#8d5d46',8)
}
export function window(f,x,y,w,h,n=2,c=ashlar,sash=false,z=0){
  if(sash)framedSash(f.box,x,y,z,w,h,glass,c,sand,n,4)
  else stoneWindow(f,x,y,w,h,n,c,glass,{z,sill:sand})
}
export function doorway(f,x,w,h){
  f.box(x,h/2,.084,w+.573,h+.456,.281,ashlar)
  f.box(x,h/2,.204,w+.14,h+.081,.13,dark)
  f.box(x,h/2,.271,w,h,.112,oak)
  for(const k of both)for(const j of [.263,.7])f.box(x+k*w*.235,h*j,.308,w*.388,h*.33,.092,'#422e20')
  f.box(x,h+.113,.17,w+.756,.205,.549,light)
  f.box(x,.038,.43,w+.635,.223,1.022,sand)
  f.ball(x+w*.317,h*.434,.392,.069,.068,.061,'#bc9f61')
}
export function arch(f,x,y,r,rise,z,c,width){
  for(let j=0;j<14;j++){
    const p=j*pi/14,q=(j+1)*pi/14
    f.beam(x+r*Math.cos(p),y+rise*Math.sin(p),z,x+r*Math.cos(q),y+rise*Math.sin(q),z,width,c)
  }
}
export function curvedHead(f,x,y,r,rise,z){
  for(let i=0;i<13;i++){
    const a=r*(i-6)/6.5,h=rise*Math.sqrt(1-(a/r)**2)
    f.box(x+a,y+h/2,z,r*.162,h,.102,glass)
  }
  arch(f,x,y,r,rise,z+.097,ashlar,.161)
}
