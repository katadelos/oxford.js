import {costs} from '../core/inspection.js'
import {gaugedHead} from './masonry/gaugedHead.js'
import {covering,laidEaves,eavesBoards,ridgeCap,verge} from './roofs/cover.js'
import {stackBearing,flashBreast,stackHead} from './roofs/chimney.js'
import {doorway} from './door.js'
import {facade,facingDepth} from '../core/facade.js'
import {framedSash,fixedLights,stoneWindow} from '../core/sash.js'
import * as T from 'three'
import {site} from '../core/site.js'
import {placed} from '../core/placement.js'
import {angle,world} from '../survey/southRoads.js'
import {heightAt} from '../landscape/terrain.js'

export const ash='#c5ae87',trim='#dfcdab',shadow='#a08a6b',stone='#bba886',lead='#666869',slate='#56585d'
export const pane='#394349',oak='#463024',iron='#302d28',gilt='#d6b36f',cream='#e1d1ae',brick='#935841'
export const sides=[-1,1],pi=Math.PI
// Local height above the range datum, including rotated rear and
// return elevations. A level threshold clears both jambs and its
// centre without tilting the masonry on a sloping site.
export function groundLevel(f,x,z=.11){
  return heightAt(...world(...f.survey(x,z)))-f.datum
}
export function gradedSill(f,x,width,rise=.066,z=.11){
  return Math.max(groundLevel(f,x-width/2,z),groundLevel(f,x,z),groundLevel(f,x+width/2,z))+rise
}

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
export function pitch(f,x,y,z,w,d,rise,c=slate,wall=ash,ends=sides,verges=wall?.role==='rubble'?sides:[]){
  const cover=covering(c)
  const fall=2*rise/d,angle=Math.atan(fall),cos=Math.cos(angle)
  const top=y+rise+.077/cos
  stackBearing(f,x,top,z,w,d,fall)
  for(const k of sides){
    f.box(x,y+rise/2,z+k*d/4,w+.12,.154,Math.hypot(rise,d/2)+.16,cover,0,0,k*angle)
    const reach=.08*cos+.077*Math.sin(angle)
    const end=u=>[x+u*(w/2+.06),y+.077/cos-fall*reach,z+k*(d/2+reach)]
    laidEaves(f,end(-k),end(k),fall,cover)
    for(const side of verges)verge(f,x+side*w/2,y,z,d/2,rise,k,side,cover)
    if(ends.includes(k))f.gable(x+k*(w/2-.096),y,z,.2,rise,d,wall)
  }
  ridgeCap(f,x,top,z,w+.17,fall,cover)
}
export function shell(s,d,h,r,wall=ash,c=slate,frontDepth=facingDepth){
  const w=s.w
  const core=d-frontDepth-facingDepth
  s.box(0,h/2-.71,-frontDepth-core/2,w,h+1.42,core,wall)
  s.cut=facade(s,w,h,-1.42,wall,frontDepth)
  const rear=face(s,0,-d,pi)
  rear.cut=facade(rear,w,h,-1.42,wall)
  s.block(0,-d/2,w,d)
  eavesBoards(s,d,h,r,c,wall)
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
  if(costs)s=costs.stack(s,'stack',x,z)
  const width=n*.388+.17
  s.box(x,y-.052,z,width,2.68,.736,c)
  flashBreast(s,x,y,z,width)
  stackHead(s,x,y,z,n,c)
  if(n)s.flue?.(x+((n-1)%2)*.193,y+2.0705,z)
}
export function opening(s,x,y,w,h,n=3,bars=1,frame=trim){
  if(frame===iron||frame===oak||frame===cream)fixedLights(s,x,y,w,h,n,bars+1,frame,pane,stone)
  else stoneWindow(s,x,y,w,h,n,frame,pane,{bars})
}
export function sash(s,x,y,w,h,n=3){
  framedSash(s.box,x,y,0,w,h,pane,trim,cream,n,4,1,s.cut?.(x,y,w,h))
}
// A flat soffit over the timber box with three courses at the skewback
// and a slight camber above. An odd number leaves a key on axis. Share
// the full arch (including its soffit and cut joints) by brick count.
const heads=new Map()
export function brickHead(f,x,y,w,tint='#964d34',limit=Infinity){
  const span=w+.13,n=2*Math.round(span/.2)+1
  if(!heads.has(n)){
    const foot=(n-1)*.1,ratio=foot/(foot+.17)
    heads.set(n,gaugedHead('flat-arch-'+n,n,u=>[[u*ratio/2,-.5],[u/2,.5-.197*u*u]]))
  }
  f.box(x,y+.146,.013,Math.min(span+.17,limit),.294,.038,heads.get(n)(tint))
}
export function pediment(s,x,y,w,r,c=trim){
  s.gable(x,y,.104,.257,r,w,c,pi/2)
  for(const k of sides)s.beam(x+k*w*.53,y,.229,x,y+r+.11,.229,.156,trim)
  s.box(x,y,.123,w+.338,.148,.42,trim)
}
export function door(s,x,w=1.23,h=2.64,c=oak){
  const paired=w>1.35,sill=.1
  const fanHeight=h>2.55?Math.min(.54,h-2.25):0
  doorway(s,{x,width:w,height:h-sill-fanHeight,sill,paint:c,trim,paired,
    kind:paired?'boarded':'panelled',fanlight:fanHeight?'square':null,fanHeight})
  s.box(x,h+.14,.178,w+.552,.169,.45,trim)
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
