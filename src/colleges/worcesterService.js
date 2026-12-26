import {placed} from '../core/placement.js'
import {streetRange,stoneLight} from '../architecture/stoneRange.js'
import {material} from '../architecture/materials.js'
import {arch,gradedSill,pi,sides} from '../architecture/range.js'
import {dormer,roofStack} from '../architecture/roofs/assembly.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'

const wall=material('rubble','#ae9f84'),dress='#d4c3a1',tile='#817764',oak='#504130'
function range(p,name,x,z,yaw,width,depth,eaves,rise,level,inferred,roof){
  const s=placed(p,x,z,yaw,level)
  s.w=width
  return streetRange({id:'worcester-college/'+name,period:1909,wall,depth,eaves,
    roof:{cover:tile,rise},gableEnds:[-1,1],gableBase:-2.1,
    source:'OS north sheet, VCH Oxford III Worcester College, buildings and ground plan',inferred},s,roof)
}

function blocked(f,name,x,sill,w,h,rise=0){
  f.part(name,{kind:'blocked',x,y:sill+h/2,width:w,height:h})
  for(const k of sides)f.box(x+k*(w/2+.075),sill+(h-rise)/2,.027,.15,h-rise,.13,dress)
  if(rise)arch(f,x,sill+h-rise,w/2+.075,rise,.027,.15,dress)
  else f.box(x,sill+h,.047,w+.41,.17,.21,dress)
  if(sill>.5)f.box(x,sill,.046,w+.29,.126,.18,dress)
}

// VCH, Gloucester College, common-room block. Read from Walton Street
// westwards: two bursary lights, stair, two doors about a chimney, cellar.
// The street light has gone. South lights are blind except by the old door.
function commonRoom(p){
  const eaves=6.47,rise=3.11,depth=7.25,pitch=2*rise/depth
  const {front:n,rear:s}=range(p,'common-room',5.56,-27.24,pi-.049,23.14,depth,eaves,rise,.15,
    'North sequence and blocked south openings from VCH. Dormer spacing, pane divisions and skew estimated.',
    (f,{width})=>{
      const openings=[]
      for(const x of [-10.28,-7.56,-4.43,-1.34,5.28,9.86]){
        openings.push(dormer(f,{x,z:-.46,y:eaves+.46*pitch,pitch,opening:1.54,lift:1.36,rise:.81,headRise:.28}))
      }
      roofPlanes(f,{wings:[{width,depth,z:-depth/2,y:eaves,rise}],openings,colour:tile,thickness:.09})
      roofStack(f,{x:1.97,z:-depth/2,width:1.61,base:7.9,shoulder:9.05,sill:9.88,top:10.71})
    })
  for(const x of [-10.28,-7.56]){
    for(const y of [1.74,4.73]){
      stoneLight(n,'bursary-'+x+'-'+y,x,y,1.27,1.62,1,0)
      blocked(s,'bursary-'+x+'-'+y,-x,y-.81,1.27,1.62)
    }
  }
  for(const [i,x] of [-4.43,-1.34,5.28].entries()){
    n.door({id:i?'garden-'+i:'stair',x,width:i?1.37:1.06,height:2.36,
      paired:!!i,sill:gradedSill(n,x,1.37),paint:oak})
    if(i){
      n.opening({id:'common-'+i,kind:'sash',x,y:4.74,width:1.42,height:1.85,lights:3,rows:4})
      for(const y of [.92,3.83])blocked(s,'common-'+i+'-'+y,-x,y,1.42,1.85)
    }else stoneLight(n,'stair-light',x,4.82,.68,1.09,1,0)
  }
  s.door({id:'stair',x:4.43,width:1.12,height:2.06,paint:oak})
  stoneLight(s,'landing',4.43,4.76,1.18,1.51,2)
  for(const x of [8.91,10.78])blocked(n,'cellar-'+x,x,.89,.9,1.32)
  stoneLight(n,'guest',9.93,4.67,1.34,1.62,2)
  blocked(s,'former-passage',-7.87,.04,1.92,2.97,.8)
  stoneLight(s,'over-passage',-7.87,4.73,1.29,1.67,2)
  stoneLight(s,'squint',-9.47,1.78,.39,.73,1,0)
  for(const f of [n,s])f.box(0,eaves-.17,.084,f.w,.143,.21,'#5c5850')
}

// VCH: kitchen and scullery at the NE of the Lodging (before the 1949
// Memorial Hall conversion), stable range parallel. OS hatching shows a
// broader cross head at the garden end of the latter and a small link.
function offices(p){
  const kitchen=range(p,'provost-kitchen',-54.96,-39.4,pi/2,18.2,6.14,5.33,2.85,-1.89,
    'EA ridge of surviving wing. Hearth, casements and scullery door inferred.')
  for(const [i,x] of [-7.38,-4.46,-1.62,1.45,4.76,7.21].entries()){
    const f=kitchen.front
    if(i===1||i===4)f.door({id:i===1?'kitchen':'scullery',x,width:1.23,height:2.15,sill:gradedSill(f,x,1.23),paint:oak})
    else stoneLight(f,'yard-'+i,x,1.65,1.49,1.64,3)
    f.opening({kind:'casement',id:'upper-'+i,x,y:4.07,width:1.12,height:1.21,lights:2,rows:3})
    if(x> -3.4)stoneLight(kitchen.rear,'garden-'+i,-x,2.21,1.16,1.56,2)
  }
  stoneLight(kitchen.ends[1],'loft',0,6.04,1.03,1.14,2)
  roofStack(kitchen.front,{x:-2.91,z:-3.07,width:2.31,flues:4,base:6,shoulder:7.64,sill:8.36,top:9.42})
  const stable=range(p,'stables',-43.21,-41.05,-pi/2,11.9,6.69,3.39,2.18,-1.56,
    'EA lower roof. Stall count, centre leaves and high ventilation lights conjectural.')
  const f=stable.front
  for(const x of [-4.41,4.41])f.door({id:'stall-'+x,x,width:1.36,height:2.26,paint:oak,sill:gradedSill(f,x,1.36)})
  f.door({id:'coach',x:0,width:2.54,height:2.62,paired:true,paint:oak,sill:gradedSill(f,0,2.54)})
  for(const x of [-2.55,2.55])for(const end of [f,stable.rear])stoneLight(end,'vent-'+x,x,2.14,1.04,.69,2,0)
  const link=range(p,'stable-link',-43.85,-32.7,-pi/2,4.8,7.85,3.16,1.35,-1.45,
    'Low link against the back of the north range. Roof pitch and use uncertain.')
  link.front.door({id:'yard',x:0,width:1.12,height:2.06,paint:oak,sill:gradedSill(link.front,0,1.12)})
  stoneLight(link.rear,'store',0,1.8,1.21,1.18,2)
  const loft=range(p,'stable-loft',-40.75,-47,0,12.31,4.11,4.01,1.86,-1.64,
    'Outer bay returns and gable openings estimated. Later buildings beyond excluded.')
  for(const x of [-4.91,-2.34,2.34,4.91])stoneLight(loft.rear,'north-'+x,x,2.28,1.04,1.28,2)
  for(const k of sides)stoneLight(loft.ends[k],'hay',0,3.66,1.06,1.4,2)
  loft.front.door({id:'feed',x:-4.76,width:1.17,height:2.03,sill:gradedSill(loft.front,-4.76,1.17),paint:oak})
  p.box(-51.13,-.87,-48.67,11.7,3.78,.44,wall)
  p.box(-51.13,1.06,-48.67,11.88,.16,.61,dress)
  p.obstacle(-51.13,-48.67,11.7,.44)
}

export function worcesterService(p){
  commonRoom(p)
  offices(p)
}
