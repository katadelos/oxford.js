import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {hippedRange} from '../../architecture/hipped.js'
import {face,gradedSill,stack} from '../../architecture/range.js'

export const red=material('brick','#9e5a42'),brown=material('brick','#895440')
export const lime=material('render','#cfc3a9'),rubble=material('rubble','#b0a082')
export const stone='#cfbc98',slate='#535357',iron='#343738',oak='#584132',green='#34493d'
const survey='Oxford Archaeology, Worcester Street Car Park (2008), figs 9a–b, 10 (OS 1900)'

export function record(id,depth,eaves,rise,wall,evidence,estimate){
  return {id:'hythe/'+id,period:1907,source:survey+'; '+evidence,
    inferred:estimate??'Heights, paint, doors, unseen openings, party lines and yard subdivisions.',
    depth,eaves,wall,roof:{kind:'pitched',rise,cover:slate}}
}
export function plot(s,[x,z],[X,Z]){
  const a=(x+X)/2,b=(z+Z)/2,f=face(s.level(a,b),a,b,Math.atan2(z-Z,X-x))
  f.w=Math.hypot(X-x,Z-z)
  return f
}
export function range(f,id,d,h,r,wall,evidence,ends,estimate){
  const spec=record(id,d,h,r,wall,evidence,estimate)
  if(ends==='hip'){
    spec.roof.kind='hipped'
    return hippedRange(spec,f)
  }
  return streetRange({...spec,gableEnds:ends},f)
}
export function sash(f,id,x,y,w=1.08,h=1.6,n=2,head=false){
  f.opening({id,x,y,width:w,height:h,kind:'sash',lights:n,rows:n===2?2:4})
  if(head)f.box(x,y+h/2+.111,.022,w+.184,.208,.14,stone)
}
export function door(f,x,id='door',paint=green,width=1.03,height=2.12,fanHeight=.33,kind='panelled'){
  const sill=gradedSill(f,x,width,.124)
  f.door({id,x,width,height,fanHeight,fanlight:fanHeight?'square':undefined,
    kind,paint,sill,paired:width>1.45,trim:kind==='boarded'?oak:stone})
  f.box(x,sill-.175,.108,width+.29,.191,.44,'#a19379')
}
export function pipe(f,x,h){
  f.cyl(x,h/2,.115,.05,.061,h,iron,7)
  f.cyl(x,h-.165,.142,.062,.128,.25,iron,8)
  for(const y of [.36,h*.6])f.box(x,y,.091,.166,.065,.183,iron)
}
export function fence(s,a,b,h=1.64,wall=red){
  const f=plot(s,a,b)
  f.box(0,h/2-.56,0,f.w,h+1.12,.248,wall)
  f.box(0,h,0,f.w+.05,.11,.33,stone)
  f.obstacle(0,0,f.w,.248)
}

// Transverse service wing. The yard gable gets the loft hatch.
// The other gable dies into the house.
export function service(f,id,x,z,w,d,h,wall,evidence,hand=1){
  const side=face(f,x+hand*w/2,z-d/2,hand*Math.PI/2)
  side.w=d
  const rise=Math.min(w*.31,1.93)
  const {front,ends}=range(side,id,w,h,rise,wall,evidence,[hand])
  door(front,-hand*(d/2-1.08),'yard',oak,1,2,0,'boarded')
  if(d>=4.25)front.opening({id:'work',x:hand*(d/2-1.27),y:1.61,width:1.37,height:1.22,kind:'fixed',lights:3,rows:3})
  if(h>4.6){
    sash(front,'loft',0,h-1.02,.86,1.19)
    stack(front,-hand*(d/2-.81),h+rise-.12,-w/2,2,brown)
  }
  const end=ends[hand]
  if(w>=3.05)end.opening({id:'yard-light',kind:'casement',x:0,y:1.61,width:1.16,height:1.17,lights:2,rows:3})
  if(w>3.4)end.door({id:'loft-shutter',x:0,width:.86,sill:h-.38,height:.99,paint:oak,kind:'boarded'})
}
