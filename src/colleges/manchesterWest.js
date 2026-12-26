import {manchesterFrame} from './manchesterFrame.js'
import {face,sides,slate,stack,stone,trim,gradedSill} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {streetRange,stoneLight} from '../architecture/stoneRange.js'
import {downpipe,gutter} from '../architecture/roofs/rainwater.js'

// OS north sheet: a narrow back court behind the library, a wider
// building continuing south and a separate house along the garden walk.
// Appendix E (1894) identifies the west services and porter above, but
// doesn't assign rooms. Door positions, stacks and all sash counts inferred.
const source='OS 25-inch north sheet, Manchester College (1894), Appendix E p.135'
const rubble=material('rubble','#bca88b'),brick=material('brick','#965f48')
function house(p,id,south,north,z,depth,eaves,rise,wall){
  const b=face(p,(south+north)/2,z)
  b.w=north-south
  return streetRange({id:'manchester/'+id,joins:id==='kitchen'?[{to:'manchester/boiler'}]:undefined,period:1901,source,wall,eaves,depth,
    inferred:'Uses within service ranges, openings, materials and roof sections estimated.',
    roof:{cover:slate,rise},gableEnds:sides},b)
}
function sash(f,id,x,y,w,h){
  f.opening({id,kind:'sash',x,y,width:w,height:h,lights:2,rows:4,trim:material('paint','#c9c0a6')})
}
function entry(f,x,width=1.12){
  const sill=gradedSill(f,x,width)
  f.door({id:'door',x,width,height:2.15,sill,paint:'#38423c'})
  f.box(x,sill+2.27,.045,width+.48,.2,.24,trim)
}
export function manchesterWest(lots){
  const p=manchesterFrame(lots)
  const kitchen=house(p,'kitchen',2.57,23.78,-28.1,6.53,6.56,2.57,rubble)
  const {front,rear,ends}=kitchen
  entry(front,-5.86)
  entry(rear,-5.31,1.45)
  for(const [j,x] of [-8.58,-5.86,-2.98,.56,4.12,7.75].entries()){
    if(j!==1)stoneLight(front,'kitchen-'+j,x,1.91,j<2?1.25:2.23,1.93,j<2?2:3)
    stoneLight(front,'porter-'+j,x,4.98,1.44,1.68,2,0)
    if(j!==4)stoneLight(rear,'work-'+j,-x,2.07,1.57,1.48,2,0)
    if(j%2===0)stoneLight(rear,'bed-'+j,-x,4.98,1.41,1.68,2,0)
  }
  for(const f of [front,rear])f.course({y:3.46,z:.03,height:.115,depth:.17,material:stone})
  stoneLight(ends[-1],'court',0,1.92,2.22,2.01,3)
  stoneLight(ends[-1],'upper',0,5.05,1.65,1.71,2)
  for(const x of [-8.67,2.51,8.57])stack(front,x,9.18,-3.265,x>8?4:2)

  // Only the western half of the kitchen gable overlooks the yard.
  stoneLight(ends[1],'scullery',1.64,2.31,1.43,1.64,2,0)
  // The last 7.62m project beyond the library into the north enclosure.
  // Keep the boundary gable blank.
  const boiler=house(p,'boiler',23.78,44.98,-28.1,3.32,6.37,1.5,rubble)
  entry(boiler.rear,7.72,1.48)
  for(const [j,x] of [-8.41,-4.64,-.87,3.37].entries()){
    stoneLight(boiler.rear,'high-'+j,x,2.51,1.66,1.46,2,0)
    stoneLight(boiler.rear,'store-'+j,x,4.97,1.33,1.56,2,0)
  }
  for(const x of [4.39,8.21])stoneLight(boiler.front,'yard-'+x,x,3.37,1.42,1.97,2,0)
  const b=boiler.rear
  b.box(4.97,5.23,-1.64,1.25,11.48,1.25,brick)
  for(const y of [9.9,10.67,10.95])b.box(4.97,y,-1.64,1.48,.145,1.48,brick)
  b.flue(4.97,11.04,-1.64)

  // Narrow detached rectangle on the OS against the NW boundary.
  // A plain yard store is conjectural.
  const store=house(p,'yard-store',36.16,44.88,-36.93,2.44,2.67,.94,rubble)
  entry(store.front,-1.97,1.48)
  stoneLight(store.front,'vent',2.06,1.76,1.17,.81,2,0)

  const lodge=house(p,'garden-house',-39.92,-14.48,-29.14,10.22,8.66,3.86,brick)
  for(const k of sides){
    const f=k===1?lodge.front:lodge.rear
    for(const [i,u] of [-10.53,-7.03,-3.57,.26,4.51,8.99].entries()){
      const x=k*u,stair=i===3&&k===-1
      if(i===(k===1?1:4))entry(f,x)
      else if(!stair&&(k===1||i>1))sash(f,'lower-'+i,x,1.65,1.25,1.88)
      sash(f,'upper-'+i,x,stair?3.05:4.76,1.23,stair?2.7:1.85)
      sash(f,'attic-'+i,x,7.39,1.08,1.24)
    }
    for(const y of [.41,3.25,6.34,8.48])f.course({y,z:.037,height:.12,depth:.19,material:stone})
    gutter(f,{path:[[-12.72,8.6,.03],[12.72,8.6,.03]]})
    for(const x of [-12.4,12.4])downpipe(f,{path:[[x,8.26,.19],[x,.25,.19],[x,.11,.34]]})
    const end=lodge.ends[k]
    for(const j of sides)for(const [i,y] of [1.65,4.76,7.39].entries())
      if(k===1||j===-1||i>0)sash(end,'room-'+i+'-'+j,j*2.48,y,1.19,i===2?1.24:1.8)
    sash(end,'loft',0,9.71,.81,1.09)
  }
  for(const x of [-11.94,-1.81,10.94])stack(lodge.front,x,12.43,-5.11,4)
}
