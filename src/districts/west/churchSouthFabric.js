import {Color,ExtrudeGeometry,Shape} from 'three'
import {building} from '../../architecture/building.js'
import {throughPassage} from '../../architecture/passage.js'
import {material} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {wallInfill} from '../../architecture/gable.js'
import {facingDepth} from '../../core/facade.js'
import {brickHead,face,groundLevel,gradedSill,iron,pi,pitch,run,stone} from '../../architecture/range.js'

export const clay=material('brick','#91543c'),stock=material('brick','#ac8b60')
export const plum=material('brick','#784c3c'),lime=material('render','#cec09f'),ochre=material('render','#c7aa80')
export const tile='#764837',green='#374c43',blue='#3d4a52',umber='#583829'
export const source='OS Oxford 25-inch, college sheet across b=507 and XXXIX.3 (1898). Hassall et al., Oxoniensia 49, p.274 fig.62.'
export const housing="Paine, Oxoniensia 43, pp.212–13, pl.XIV A, OCL 2839. Taunt POX0109140, July 1909."

export function light(f,id,x,y,width,height,kind='sash',lights=3,rows=4,trim='#dbcead'){
  f.opening({id,x,y,width,height,kind,lights,rows,trim:material('paint',trim)})
}

export function entry(f,id,x,paint,width=.9,kind='panelled',fanHeight=.24,height=1.97){
  const sill=gradedSill(f,x,width,.16)
  f.door({id,x,paint,kind,width,sill,height,fanHeight,fanlight:fanHeight?'square':null})
  f.box(x,sill-.138,.126,width+.18,.26,.375,stone)
  return sill+height+fanHeight
}

export function rain(f,h,x){
  const bottom=groundLevel(f,x)
  f.box(0,h-.11,.095,f.w,.129,.174,iron)
  f.cyl(x,(h+bottom)/2,.116,.049,.054,h-bottom,iron,7)
  for(let y=h-.32;y>bottom;y-=2.29)f.box(x,y,.066,.145,.071,.22,iron)
}

export function lintel(f,x,y,w,wall){
  if(wall.role==='brick')brickHead(f,x,y+.018,w,'#87422c')
  else f.box(x,y+.095,.029,w+.25,.17,.122,'#b7a07d')
}

export function throughHouse(p,spec,x,width,spring,rise=0){
  const {depth,eaves,roof,wall}=spec
  const house=rise?archedHouse(p,spec,x,width,spring,rise):
    throughPassage(p,spec,{id:'passage',x,width,height:spring,soffit:{material:umber,thickness:.02}})
  if(!rise){
    for(const [f,u] of [[house.front,x],[house.rear,-x]])f.box(u,spring+.123,.012,width+.42,.24,.16,umber)
  }
  pitch(p,0,eaves,-depth/2,p.w,depth,roof.rise,roof.cover,wall)
  return house
}

// Penson's shop pair. Use the very same arc for the bed and the soffit.
// There are no ashlar imposts on the arch in Taunt's view.
function archedHouse(p,spec,x,width,spring,rise){
  const {depth:d,eaves:h,wall}=spec,w=p.w,base=-1.42
  const model=building(p,{...spec,width:w,base})
  const r=width/2,head=spring+rise+.02
  const inset=spec.returnFace?facingDepth:0
  const edges=[[-w/2,x-r],[x+r,w/2]]
  for(const [l,u] of edges){
    const outer=u>0?u-inset:u
    p.box((l+outer)/2,(base+head)/2,-d/2,outer-l,head-base,d-2*facingDepth,wall)
    p.block((l+u)/2,-d/2,u-l,d)
  }
  p.box(-inset/2,(h+head)/2,-d/2,w-inset,h-head,d-2*facingDepth,wall)
  const end=inset?model.elevation('return',face(p,w/2,-d/2,pi/2),{width:d,skin:true}):null
  const faces=[p,face(p,0,-d,pi)].map((plane,i)=>{
    const f=model.elevation(i?'rear':'front',plane,{skin:true})
    const u=i?-x:x
    f.aperture({x:u,width,top:head})
    f.part('passage',{kind:'passage',x:u,y:head/2,z:-d/2,width,height:head,depth:d,spring,rise})
    const draw=mouldings(f,380),colour=new Color('#7b432c')
    for(let j=0;j<31;j++){
      const pt=(t,a)=>[u-(r+a)*Math.cos(t*pi/31),spring+(rise+a)*Math.sin(t*pi/31),.016]
      draw(colour,pt(j,0),pt(j+.89,0),pt(j+.89,.224),pt(j,.224))
    }
    return f
  })
  const arch=new Shape()
  arch.moveTo(x-r,head)
  for(let i=0;i<=31;i++)arch.lineTo(x-r*Math.cos(i*pi/31),spring+rise*Math.sin(i*pi/31))
  arch.lineTo(x+r,head)
  arch.closePath()
  const {vertices,pose}=wallInfill(p,wall)
  const lining=new ExtrudeGeometry(arch,{depth:d,bevelEnabled:false})
  lining.translate(0,0,-d).applyMatrix4(pose)
  vertices.push(...lining.attributes.position.array)
  return {model,front:faces[0],rear:faces[1],end}
}

// Lay short strips on the existing ground fall. The flags and packed
// yard leave the street's own continuous kerb and walking line alone.
export function paving(a,b,A,B,width,tint='#998b75'){
  const p=run(a,b,A,B),half=width/2,draw=mouldings(p,380)
  const colour=new Color(tint),n=Math.ceil(p.w/1.35)
  const pt=(i,z)=>{
    const x=p.w*(i/n-.5)
    return [x,groundLevel(p,x,z)+.045,z]
  }
  for(let i=0;i<n;i++)draw(colour,pt(i,half),pt(i+1,half),pt(i+1,-half),pt(i,-half))
}

export function divide(points,h=1.65,wall=plum){
  for(let i=1;i<points.length;i++){
    const p=run(...points[i-1],...points[i]),n=Math.ceil(p.w/6)
    for(let j=0;j<n;j++){
      const w=p.w/n,x=-p.w/2+(j+.5)*w,y=groundLevel(p,x,0)
      p.box(x,y+h/2-.44,0,w,h+.88,.217,wall)
      p.box(x,y+h,0,w,.11,.284,'#75513f')
    }
    p.block(0,0,p.w,.217)
  }
}
