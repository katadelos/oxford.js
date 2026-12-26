import {Color} from 'three'
import {run,groundLevel,gradedSill,iron,oak,slate,brickHead} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {quadRange} from '../../architecture/masonry/quadRange.js'
import {roofOnPlan} from '../../architecture/roofs/planRoof.js'
import {mouldings} from '../../architecture/nearby.js'
import {angle,world} from '../../survey/southRoads.js'
import {recordFlag} from '../../survey/streetProfile.js'

export const red=material('brick','#9d4c38'),brown=material('brick','#87553e')
export const stock=material('brick','#b08a62'),lime=material('render','#d8c8ab')
export const dress=material('ashlar','#d5c29e'),tile='#804a38',green='#36483f',blue='#374551'
export const os='OS 25-inch Oxford XXXIII.15, college inset. '
export const period=1907
export const mid=(a,b,t=.5)=>a.map((v,i)=>v+(b[i]-v)*t)

// The small courts have no common rear building line. Take both ends
// of each party wall from the plan. Do not square off the residual yard.
export function plot(id,outline,h,wall,{pitch=.68,cover=slate,hip=false,source=os,
  inferred='Lost elevation. Openings, use of yard rooms, stacks and eaves estimated.',...spec}={}){
  const depth=Math.hypot(...outline[0].map((v,i)=>v-outline[3][i]))
  const q=quadRange(outline,{id:'castle-street/'+id,period,eaves:h,base:-1.6,wall,
    roof:{kind:hip?'hipped':'pitched',rise:pitch*depth/2,cover},source,inferred,...spec})
  const gable={pitch:Infinity}
  roofOnPlan(q.s,{plan:q.plan,y:h,pitch,edges:hip?[]:[{},gable,{},gable],
    wall,colour:cover,thickness:.115})
  for(const f of hip?[q.front,q.left,q.rear,q.right]:[q.front,q.rear]){
    f.box(0,h-.096,.046,f.w,.158,.123,wall)
    f.box(0,h-.023,.106,f.w,.093,.139,iron)
  }
  return q
}

export function window(f,id,x,y,width,height,kind='sash',lights=2,rows=4,options={}){
  f.opening({id,x,y,width,height,kind,lights,rows,...options})
}

export function entry(f,id,x,paint=oak,width=.92,height=2.05,options={}){
  const sill=gradedSill(f,x,width,.094)
  f.door({id,x,width,height,paint,sill,...options})
  const rise=sill-groundLevel(f,x,.19)
  f.box(x,sill-rise/2-.055,.117,width+.18,rise+.11,.364,dress)
  return sill
}

export function pipe(f,x,h){
  const foot=groundLevel(f,x,.14)+.13
  f.cyl(x,(foot+h)/2,.115,.049,.049,h-foot,iron,7)
  f.beam(x,foot,.115,x,foot-.072,.24,.096,iron)
  for(const y of [foot+.39,h-.29]){
    f.box(x,y,.052,.144,.074,.121,iron)
    f.cyl(x,y,.115,.077,.071,.094,iron,8)
  }
}

export function houseBay(f,id,x,width,h,hand,paint,{casement=false,pair=false,fan=false}={}){
  const jamb=x+hand*(width/2-.784),u=x-hand*.153*width
  const w=Math.min(casement?1.38:1.22,width-2.1),y=1.48+groundLevel(f,u)
  entry(f,id+'-door',jamb,paint,.874,2.05,fan?{fanlight:'square',fanHeight:.33}:{})
  window(f,id+'-parlour',u,y,w,casement?1.19:1.45,casement?'casement':'sash',casement?3:2,casement?2:4)
  brickHead(f,u,y+(casement?.595:.725),w)
  const upstairs=pair?[-width*.235,width*.235]:[-hand*.06*width]
  for(const [j,v] of upstairs.entries())
    window(f,id+'-room-'+j,x+v,h-1.249,1.041,1.389,'sash',fan?3:2,4)
}

export function fence(points,height=1.74,wall=brown){
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i]),n=Math.ceil(f.w/3.6)
    for(let j=0;j<n;j++){
      const w=f.w/n,x=w*(j+.5)-f.w/2,h=groundLevel(f,x,0)+height
      f.box(x,h/2-.48,0,w,h+.96,.269,wall)
      f.box(x,h+.053,0,w,.108,.356,dress)
    }
    f.obstacle(0,0,f.w,.269)
  }
}

// Lay the central walk of a court to the fall of the site. Each flag
// shares its cross slope with the next, even inside a covered entry.
const flags=['#ac9e88','#b4a68f','#b7aa97'].map(c=>new Color(c))
export function walk(a,b,width=1.14){
  const f=run(...a,...b),draw=mouldings(f,380),n=Math.ceil(f.w/.73),len=f.w/n
  const p=(x,z)=>[x,groundLevel(f,x,z)+.056,z]
  for(let i=0;i<n;i++){
    const u=len*(i+.5)-f.w/2,w=len/2-.005,d=width/2
    const row=[p(u-w,d),p(u+w,d),p(u+w,-d),p(u-w,-d)]
    draw(flags[i%3],...row)
    for(const [j,v] of row.entries()){
      const [x,y,z]=row[(j+1)%4]
      draw(flags[0],v,[x,y,z],[x,y-.1,z],[v[0],v[1]-.1,v[2]])
    }
    recordFlag?.(...world(...f.survey(u,0)),f.yaw-angle,len,width,0,[a,b])
  }
}
