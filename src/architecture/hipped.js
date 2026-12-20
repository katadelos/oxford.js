import * as T from 'three'
import {facingDepth} from '../core/facade.js'
import {building} from './building.js'
import {run,face,pi,trim} from './range.js'

// Centred at eaves level in plan. Ridge parallel to local X, or a
// single apex for towers and narrow hoods. Wind all slopes skyward.
export function hip(f,w,d,h,r,colour){
  const a=w/2+.11,b=d/2+.11,t=Math.max(0,a-b)
  const p=[[-a,h,b],[a,h,b],[a,h,-b],[-a,h,-b]]
  const l=[-t,h+r,0],u=[t,h+r,0]
  const slopes=[p[0],p[1],u,p[1],p[2],u,p[2],p[3],l,p[3],p[0],l]
  if(t)slopes.push(p[0],u,l,p[2],l,u)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(slopes.flat(),3))
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({color:colour,side:T.DoubleSide}))
  mesh.castShadow=mesh.receiveShadow=true
  f.add(mesh)
  for(const [i,v] of p.entries())f.beam(...v,...(i===1||i===2?u:l),.114,colour)
  if(t)f.beam(...l,...u,.129,colour)
}

// Like streetRange, from left to right viewed from outside. All four
// wall planes accept recessed openings. Use a zero rise for a flat cap.
// extendRight continues the roof alone over an adjoining cross-wing.
export function hippedRange(site,s=run(...site.from,...site.to)){
  const {depth:d,eaves:h,wall,base=-1.3,roof,cornice=trim}=site
  const {rise,cover,extendRight=0}=roof
  const w=s.w,model=building(s,{...site,width:w,base})
  s.box(0,(h+base)/2,-d/2,w-2*facingDepth,h-base,d-2*facingDepth,wall)
  s.block(0,-d/2,w,d)
  s.box(0,h-.1,-d/2,w+.32,.22,d+.32,cornice)
  if(rise===0)s.box(0,h+.02,-d/2,w+.26,.12,d+.26,cover)
  else hip(face(s,extendRight/2,-d/2),w+extendRight,d,h,rise,cover)
  return {model,
    front:model.elevation('front',s,{skin:true}),
    rear:model.elevation('rear',face(s,0,-d,pi),{skin:true}),
    left:model.elevation('left',face(s,-w/2,-d/2,-pi/2),{width:d,skin:true}),
    right:model.elevation('right',face(s,w/2,-d/2,pi/2),{width:d,skin:true})}
}
