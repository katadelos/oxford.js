import {quadRange} from '../../architecture/masonry/quadRange.js'
import {roofOnPlan} from '../../architecture/roofs/planRoof.js'
import {material} from '../../architecture/materials.js'
import {run,gradedSill,sides} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {layFlag} from '../../survey/streetProfile.js'
import {angle,world} from '../../survey/southRoads.js'
import {retain} from '../../core/placement.js'

export const rubble=material('rubble','#b4a389'),dress=material('ashlar','#d0bea0')
export const brick=material('brick','#915642'),iron='#393a36',oak='#524032',slate='#52525a'
export const plan='Oxford Archaeology, Worcester Street Car Park (2008), figs 9a, 10. OS 1878 and 1900'

export function range(name,from,to,depth,eaves,rise,wall,source,inferred,ends=sides,roof){
  const f=run(...from,...to)
  return streetRange({id:'tidmarsh/'+name,period:1907,source,inferred,from,to,
    depth,eaves,wall,roof:{rise,cover:slate},gableEnds:ends},f,roof)
}

export function skew(name,outline,eaves,pitch,wall,source,inferred,gables=[]){
  const part=quadRange(outline,{id:'tidmarsh/'+name,period:1907,eaves,wall,
    source,inferred,base:-1.64,roof:{kind:gables.length?'pitched':'hipped',cover:slate,pitch}})
  roofOnPlan(part.s,{plan:part.plan,y:eaves,pitch,wall,thickness:.094,colour:slate,
    edges:outline.map((p,i)=>gables.includes(i)?{pitch:Infinity}:{})})
  return part
}

export function door(f,id,x,width=1.12,height=2.23,paint=oak){
  const sill=gradedSill(f,x,width,.155)
  f.door({id,x,width,height,sill,kind:'boarded',paired:width>1.45,trim:dress,paint})
  f.box(x,sill-.084,.103,width+.16,.163,.373,dress)
}

export function drip(f,eaves,...pipes){
  const pipe=retain(f,'downpipe')
  f.box(0,eaves-.036,.14,f.w,.116,.151,iron)
  for(const x of pipes){
    const low=gradedSill(f,x,.13,.061)
    pipe.cyl(x,(low+eaves)/2,.144,.056,.056,eaves-low,iron,7)
    for(const y of [low+.32,eaves-.34])pipe.box(x,y,.103,.162,.058,.219,iron)
  }
}

// Each length follows its own ground datum. Break long runs at the
// stakes so a fall does not leave a projecting foot at the upper end.
export function boundary(points,height,wall=rubble){
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/7)
    const at=j=>a.map((v,k)=>v+(b[k]-v)*j/n)
    for(let j=0;j<n;j++){
      const f=run(...at(j),...at(j+1))
      f.box(0,height/2-.5,0,f.w+.043,height+1,.38,wall)
      f.box(0,height+.053,0,f.w+.057,.127,.471,dress)
      f.obstacle(0,0,f.w,.38)
    }
  }
}

// The west workshop is already in survey metres. Record in world space
// while drawing the same flags on its terrain-following builder.
export function flags(lots,points,width){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z
    const a=-Math.atan2(dz,dx),d=Math.hypot(dx,dz),n=Math.ceil(d/1.04)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,u=x+dx*t,v=z+dz*t
      const w=Array.isArray(width)?width[i-1]*(1-t)+width[i]*t:width
      lots.box(u,.011,v,d/n-.012,.158,w,j%3?'#b0a28d':'#b9aa92',a)
      layFlag(...world(u,v),a-angle,d/n-.012,w,0,points)
    }
  }
}
