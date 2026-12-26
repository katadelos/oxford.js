import {Color} from 'three'
import {run,face,gradedSill,groundLevel,stack,oak,iron,trim,cream,sides,pi} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {gableFace} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {dormer} from '../../architecture/roofs/assembly.js'
import {gradeTerrain,heightAt} from '../../landscape/terrain.js'
import {grid,world} from '../../survey/southRoads.js'
import {path,gravel} from '../../landscape/cover.js'
import {stoneRoof,rubble,honey,green,wash} from './burfordStone.js'

const source='OS 25-inch SP2412–2613, 1913 set-out. EA DSM and DTM sections'
const inferred='Room divisions, thresholds, rear windows, stacks and paint'
const dress=material('ashlar',trim),earth={colour:'#998055',height:0,priority:21}
export const fabric=tint=>material(tint===wash?'render':'rubble',tint)

export function range(id,ends,depth,eaves,rise,{tint=rubble,cover=stoneRoof,attic=[],endsCut=sides,
  evidence=source,estimate=inferred}={}){
  const f=run(...ends),wall=fabric(tint)
  const base=Math.min(-1.26,...sides.flatMap(k=>[0,-depth].map(z=>groundLevel(f,k*f.w/2,z)-.34)))
  const roof=attic.length?()=>{
    const pitch=2*rise/depth
    const openings=attic.map(x=>dormer(f,{x,z:-.28,y:eaves+.28*pitch,pitch,
      opening:1.19,lift:1.09,rise:.61,headRise:0,colour:new Color(tint)}))
    roofPlanes(f,{colour:cover,thickness:.1,openings,
      wings:[{z:-depth/2,y:eaves-.12*pitch,width:f.w+.23,depth:depth+.24,rise:rise+.12*pitch}]})
  }:undefined
  return streetRange({id,depth,eaves,period:1913,source:evidence,inferred:estimate,
    wall,gableEnds:endsCut,gableBase:base,roof:{rise,cover}},f,roof)
}

export function step(f,id,x,w=.96,paint=green,h=1.99,style='boarded'){
  const sill=gradedSill(f,x,w,.078,.17)
  f.door({id,x,width:w,height:h,sill,paint,kind:style,paired:w>1.45})
  const min=Math.min(...sides.map(k=>groundLevel(f,x+k*w/2,.34)))
  const n=Math.max(1,Math.ceil((sill-min)/.18))
  for(let i=0;i<n;i++){
    const top=sill-i*.157
    f.box(x,top-.188,.155+i*.26,w+.23+.053*i,.376,.355,dress)
  }
  path([f.survey(x,.05),f.survey(x,1.62+n*.26)],w+.33,w>1.45?earth:gravel)
  return sill+h
}
export function light(f,id,x,y,w,h,kind='c',lights=2){
  const mullion=kind==='m',sash=kind==='s'
  f.opening({id,x,y,width:w,height:h,kind:mullion?'square':sash?'sash':'casement',
    rows:sash?4:3,lights,bars:mullion&&h>1.35?1:0,trim:mullion?dress:material('paint',cream)})
  if(mullion){
    f.box(x,y+h/2+.123,.043,w+.39,.091,.235,dress)
    for(const k of sides)f.box(x+k*(w/2+.143),y+h/2+.027,.043,.096,.175,.235,dress)
  }else f.box(x,y+h/2+.09,.022,w+.231,.15,.16,sash?dress:'#736049')
}

// Stations can follow unequal cottage divisions. A single roof continues
// over each undivided strip. End lights are only cut in exposed gables.
export function house(id,ends,d,h,r,lower,upper,options={}){
  const {paint=green,lights=[],chimneys,axes,upAxes,rear=true}=options
  const {front:f,rear:back,ends:g}=range(id,ends,d,h,r,options)
  const station=(j,n)=>f.w*((j+.5)/n-.5)
  const upperY=h-1.02
  for(const [j,kind] of [...lower].entries()){
    const x=axes?.[j]??station(j,lower.length),gap=f.w/lower.length
    if(kind==='d'||kind==='p')step(f,'entrance-'+j,x,.96,paint,1.99,kind==='p'?'panelled':'boarded')
    else if(kind!=='-'){
      const tall=kind==='s',w=Math.min(gap-.51,kind==='m'?1.65:tall?1.25:1.13)
      const height=tall?1.42:1.067
      const y=Math.min(1.437+groundLevel(f,x),upper?upperY-1.36:h-.91)
      light(f,'ground-'+j,x,y,w,height,kind,tall||w>1.51?3:2)
    }
  }
  for(const [j,kind] of [...upper].entries()){
    if(kind==='-')continue
    const x=upAxes?.[j]??station(j,upper.length),sash=kind==='s'
    light(f,'chamber-'+j,x,upperY,kind==='m'?1.48:sash?1.09:.956,sash?1.279:.984,kind,sash?3:2)
  }
  for(const [k,x,y,w=1.03,a=1.1,kind='c'] of lights)light(g[k],'end-'+x+'-'+y,x,y,w,a,kind)
  if(rear){
    const count=Math.max(2,Math.ceil(f.w/3.66))
    for(let i=0;i<count;i++){
      const x=station(i,count)
      const access=i===0||i===count-1&&count>4
      const head=access?step(back,'yard-'+i,x,.91,oak,1.866):1.89+groundLevel(back,x)
      if(!access)light(back,'back-'+i,x,head-.48,1.12,.96)
      if(upper&&i%3!==1&&head<h-1.66)light(back,'loft-'+i,x,h-.96,.91,.906)
    }
  }
  for(const x of chimneys??(f.w>12?[-f.w/2+.67,.36,f.w/2-.67]:[f.w/2-.68]))
    stack(f,x,h+r-.219,-d/2,2,honey)
  return f
}

export function shed(id,ends,d,h=2.83,r=1.63,opts={}){
  // Uphill end of the steepest barns. Cut back the bank to a
  // shallow terrace under the wall and feather into the pasture.
  if(opts.terrace){
    const [a,b,A,B]=ends,w=Math.hypot(A-a,B-b),u=(A-a)/w,v=(B-b)/w
    const x=(a+A+v*d)/2,z=(b+B-u*d)/2,level=heightAt(...world(x,z)),span=(w+d)/2+6
    gradeTerrain(x-span,z-span,x+span,z+span,(X,Z,y)=>{
      const [p,q]=grid(X,Z),along=(p-x)*u+(q-z)*v,across=(p-x)*v-(q-z)*u
      const t=Math.min(1,Math.max(0,Math.abs(along)-w/2-1,Math.abs(across)-d/2-1)/5)
      return y-Math.max(0,y-level-.24)*(1-t*t*(3-2*t))
    })
  }
  const {front:f,ends:g}=range(id,ends,d,h,r,opts)
  const bays=opts.bays??Math.max(1,Math.round(f.w/5.42))
  for(let i=0;i<bays;i++){
    const x=f.w*((i+.5)/bays-.5),width=Math.min(f.w/bays-.52,opts.width??(i?1.04:2.24))
    if(i%3===2)light(f,'loft-'+i,x,h-1.06,1.23,.8)
    else{
      const top=step(f,'barn-'+i,x,width,oak,Math.min(h-.36-gradedSill(f,x,width,.078),width>1.51?2.64:1.91))
      f.box(x,top+.108,.036,width+.336,.201,.226,oak)
      for(const k of sides)f.box(x,top-.96+k*.58,.003,width-.075,.063,.046,iron)
    }
  }
  if(g[1]&&d>3.6&&r>1.31)light(g[1],'vent',0,h+.22,.54,.68,'c',1)
}

// Open hovels. Separate end piers carry the roof, leaving the fold
// accessible between them. A board trough runs under the back eaves.
export function hovel(id,ends,d,h=2.61,r=1.75,cover=stoneRoof,evidence=source){
  const f=run(...ends),wall=fabric(rubble),w=f.w
  const model=building(f,{id,depth:d,width:w,eaves:h,wall,period:1913,
    source:evidence,inferred:'Bay spacing, trough and bracing',roof:{rise:r,cover}})
  f.footprint(0,-d/2,w,d)
  const rear=model.elevation('rear',face(f,0,-d,pi),{base:-1.6,skin:true})
  rear.obstacle(0,-.14,w,.28)
  for(const k of sides){
    const plane=face(f,k*w/2,-d/2,k*pi/2)
    gableFace(plane,{width:d,base:-1.5,eaves:h,rise:r,wall})
    plane.obstacle(0,-.11,d,.24)
  }
  const n=Math.max(2,Math.round(w/3.47)),b=w/n
  const front=model.elevation('front',f,{base:-1.5})
  for(let i=1;i<n;i++){
    const x=b*i-w/2
    front.box(x,h/2-.32,-.19,.183,h+.64,.184,oak)
    front.obstacle(x,-.19,.21,.24)
    for(const k of sides)front.beam(x,h-.65,-.19,x+k*.66,h-.09,-.19,.121,oak)
  }
  front.box(0,h-.058,-.19,w,.189,.25,oak)
  front.box(0,.462,.736-d,w-.4,.19,.58,'#786045')
  front.obstacle(0,.736-d,w-.4,.58)
  roofPlanes(f,{colour:cover,thickness:cover===stoneRoof?.12:.24,
    wings:[{y:h-.06,width:w+.24,depth:d+.49,z:-d/2+.106,rise:r+.12}]})
}
