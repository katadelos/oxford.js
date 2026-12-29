import {doorcase,light} from './streetJoinery.js'
import {historicDoor} from '../architecture/craft/historicDoor.js'
import {placed,retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {face,gradedSill,groundLevel,stack} from '../architecture/range.js'
import {streetRange} from '../architecture/stoneRange.js'
import {entranceDepth} from '../architecture/entrance.js'
import {profile,runMoulding} from '../architecture/geometry/moulding.js'
import {stoneBed} from '../architecture/masonry/jointedStone.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {streetDormer} from '../architecture/roofs/streetDormer.js'
import {joinedGable} from '../architecture/gable.js'

export const lime=material('render','#d9cfb9'),stone=material('ashlar','#c5b291')
export const dress=material('ashlar','#deccaa'),old=material('weatheredAshlar','#baaa8e')
export const buff=material('brick','#b79870'),red=material('brick','#96523e')
export const grey=material('slate','#54545a'),tiles=material('tile','#744941')
export const putty=material('paint','#e5d7ba'),green='#273f39',oak='#53352a'
export const iron=material('iron','#333633')
export const cornice=profile(-.032,0).projection(.111).fillet(.032).cymaReversa(.064,.079)
  .fillet(.024).projection(.081).drip(.046,.017).fillet(.057).cymaRecta(.048,.055).fillet(.024).points
export const fillet=[[-.02,0],[.073,0],[.073,.019],[.112,.041],[.112,.091],[.068,.112],[-.02,.112]]

export function ledge(f,x,y,w,section=fillet,z=0,colour=dress,turn=0){
  runMoulding(f,{path:[[x-w/2,y,z],[x+w/2,y,z]],section,colour,returns:[turn,turn]})
}
export {light}
export function keystone(f,x,y,width,height,z=.16){
  const l=width/2,b=width*.303
  stoneBed(f,{arris:.013}).block([[x-b,y],[x+b,y],[x+l,y+height],[x-l,y+height]],z,z+.028,dress)
}
export function architrave(f,x,y,w,h,key=false){
  const a=w/2,b=y-h/2,t=y+h/2
  runMoulding(f,{plane:'elevation',path:[[x-a,b,0],[x-a,t,0],[x+a,t,0],[x+a,b,0]],
    section:[[-.141,-.013],[-.141,.063],[-.112,.087],[-.086,.087],[-.074,.064],
      [-.024,.064],[-.024,.038],[.001,.038],[.001,-.013]],colour:dress})
  if(key)keystone(f,x,t-.029,.312,.293)
  ledge(f,x,b-.18,w+.38,fillet)
}
export function lobby(f,x,width,height,{step=.17,paint=green,fan=.34,round=false,
    setback=.28,wall=stone,id='lobby',paired=false,kind='panelled',trim=putty}={}){
  const sill=gradedSill(f,x,width,step)
  doorcase(f,x,width,height,{sill,paint,fan,round,setback,wall,id,paired,kind,trim})
  if(step>.25)f.box(x,sill-.243,.136,width+.36,.196,.475,old)
  return sill+height
}
export function gutter(f,h,x=f.w/2-.16){
  const y=h-.09
  eavesGutter(f,f.w,y)
  fallPipe(f,x,y,groundLevel(f,x))
}
export function ridge(f,x,h,z,n=3){
  stack(f,x,h-.22,z,n,red)
}

// Read each face from the street. The inflected terrace follows the
// individual plot chords, with one foundation level per household.
export function frontage(s,from,to){
  const [x,z]=from,[X,Z]=to,a=(x+X)/2,b=(z+Z)/2
  const f=placed(s.level(a,b),a,b,Math.atan2(z-Z,X-x),0)
  f.w=Math.hypot(X-x,Z-z)
  return f
}
export function house(s,{id,source,inferred,from,to,depth,eaves,rise,wall,cover=grey,
    setback=.32,hip=false,dormers=[],gables=[],ends=[],gableWall=wall,pots=[],parapet=false,drain}){
  const roof={kind:hip?'hipped':'pitched',rise,cover,parapet}
  const spec={id,source,period:1909,inferred,from,to,depth,eaves,wall,roof,
    frontDepth:entranceDepth(setback),gableEnds:ends,gableWall,eavesTrim:!parapet&&!gables.length}
  const attic=dormers.map(x=>streetDormer(x,spec,{width:1.51,z:-.34}))
  const peaks=gables.map(g=>joinedGable(spec,g))
  if(attic.length||peaks.length)roof.crossings=[...attic,...peaks].map(d=>d.wing)
  const {model,front,rear,ends:returns}=streetRange(spec,frontage(s,from,to))
  attic.forEach((d,i)=>d.build(model,front,i))
  const lofts=peaks.map(g=>g.build(front))
  for(const [x,n] of pots)ridge(front,x,eaves+rise,-depth/2,n)
  if(!parapet&&!peaks.length)gutter(front,eaves,drain)
  gutter(rear,eaves)
  return {model,front,rear,returns,lofts}
}

// Put the washhouse door at one end of the lower range. An uninterrupted
// stack wall in the court takes the cast-iron shoe below its eaves.
export function back(f,count,heights,door=0){
  const w=Math.min(1.06,f.w/count-.45)
  for(let j=0;j<count;j++){
    const u=f.w*((j+.5)/count-.5)
    if(j===door)historicDoor(f,{id:'service',head:'square',hardware:'strap',x:u,width:Math.min(w,.94),height:2.04,paint:oak,
      kind:'boarded',sill:gradedSill(f,u,w)})
    else light(f,'scullery-'+j,u,1.56,w,1.23,2,'casement',3)
    heights.forEach((y,i)=>light(f,'room-'+i+'-'+j,u,y,w,i?1.24:1.47,2))
  }
}

export function pier(f,x,base,h,width,z,colour=dress){
  const g=retain(f,'pilaster')
  g.box(x,base+h/2,z/2,width,h,z,colour)
  for(const [y,k,t] of [[.14,1.25,.28],[.312,1.16,.072],[h-.29,1.09,.065],[h-.115,1.32,.17]])
    g.box(x,base+y,z/2,width*k,t,z+.098,colour)
  const cap=face(f,x,z)
  ledge(cap,0,base+h-.233,width+.018,fillet,0,colour,z)
}
