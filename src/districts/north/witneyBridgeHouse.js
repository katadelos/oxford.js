import {placed} from '../../core/placement.js'
import {hippedRange} from '../../architecture/hipped.js'
import {hoodMould} from '../../architecture/hood.js'
import {material} from '../../architecture/materials.js'
import {face,run,sides,stack,brick,trim,lead,iron} from '../../architecture/range.js'

// No. 2 Bridge Street, March 1905. POX0170214 and POX0170149 look
// across the parapet to the pale bay, with a single sash over it.
// Register to the mill's river end. The modern EA roof is set farther
// back, so take only the height range and direction of fall from it.
const source='OS SP3510SE, NHLE 1367929, BLB 103188, POX0170214 (1910–30), POX0170149 (1920–30), EA SP3510'
const stone=material('rubble','#bbaa8c'),dress=material('ashlar','#d3c2a3')
const cream=material('paint','#eee7d6'),cover='#786c5b'
const base=-4.85
const site={period:1905,source,wall:stone,base,cornice:'#a99b80'}

function sash(f,id,x,y,w,h){
  f.opening({id,x,y,width:w,height:h,kind:'sash',lights:2,rows:4,trim:cream,sill:dress})
  for(const k of sides)f.box(x+k*(w/2+.069),y,.051,.138,h,.129,dress)
  hoodMould(f,{x,spring:y+h/2+.051,radius:w/2+.136,rise:.11,thickness:.133,colour:dress})
}

export function bridgeHouse(level){
  // The street threshold follows the raised footway, not the bank.
  // Carry both wings and their bay foundations down from this datum.
  const edge=run(-15223.07,-3696.32,-15228.1,-3690.1)
  const s=placed(edge,0,0,0,level(9.97)+.085-edge.datum)
  s.w=edge.w
  const {front,right}=hippedRange({...site,id:'witney/bridge-house',
    inferred:'Width fitted to the mill. Bay depth, paint and relieving arch profiles estimated.',
    depth:7.14,eaves:6.63,roof:{rise:3.04,cover}},s)
  // The street doorway is central to the grouped openings, leaving
  // a wider solid pier at the end over the river.
  const centre=-.83
  front.course({y:.09,height:.44,depth:.17,material:dress})
  for(const k of sides){
    const x=centre+k*1.96
    sash(front,'ground-'+k,x,1.91,1.16,1.65)
    sash(front,'upper-'+k,x,4.83,1.16,1.64)
  }
  front.door({id:'entrance',x:centre,width:1.06,height:2.15,sill:.16,
    fanlight:'square',fanHeight:.54,paint:'#e0d9c5',trim:'#515843'})
  front.box(centre,2.97,.28,1.69,.13,.69,lead)
  front.box(centre,2.881,.28,1.59,.087,.61,cream)
  for(const k of sides){
    const u=centre+k*.63
    front.box(u,1.417,.037,.163,2.766,.168,dress)
    front.box(u,2.842,.275,.168,.138,.58,cream)
    front.beam(u,2.54,.091,u,2.82,.487,.107,'#515843')
    front.box(u,2.48,.121,.141,.324,.178,cream)
  }

  const x=-.54
  sash(right,'above-bay',x,4.83,1.13,1.64)
  // NHLE 1367929 specifies eight panes. Both the shutters above
  // the river bay and the last length of pipe show in POX0170149.
  // Earlier paint colour and the shutter panels are inferred.
  for(const k of sides){
    const u=x+.934*k
    right.box(u,4.83,.029,.477,1.69,.092,cream)
    for(const y of [4.41,5.24])right.box(u,y,.071,.35,.684,.033,'#c8c0ab')
  }
  right.cyl(-2.96,2.59,.169,.053,.058,8.04,iron,8)
  for(const y of [.52,2.66,5.94])right.cyl(-2.96,y,.169,.079,.079,.141,iron,8)
  right.bay({id:'river-bay',x,width:3.06,frontWidth:2.32,projection:1.02,lights:3,
    returnLights:1,columns:1,rows:2,mullion:.103,base:-.46,top:3.12,
    courses:[.54,3.12],y:1.82,height:2.02,surround:cream,trim:cream})
  for(const k of sides)right.box(x+k*.56,.673,1.031,1.038,.154,.046,cream)
  right.box(x,3.241,.607,2.56,.092,1.06,lead)
  right.block(x,.51,3.06,1.02)
  right.box(x,(base-.46)/2,.44,2.32,-.46-base,.88,stone)
  right.box(x,-.54,.47,2.53,.18,.94,dress)

  // Set the rear wing in from the river face, leaving the projecting
  // window clear of its return. Keep one datum across the two roofs.
  const wing=face(s,1.17,-7.14)
  wing.w=4.98
  const back=hippedRange({...site,id:'witney/bridge-house-wing',
    inferred:'Rear service range condensed to the plot depth. Glazing and rear bay spacing inferred.',
    depth:4.68,eaves:5.83,roof:{rise:1.94,cover}},wing)
  for(const y of [1.64,4.33])sash(back.right,'river-'+y,.34,y,1.04,1.44)
  back.rear.bay({id:'rear-bay',x:0,width:2.86,projection:.78,lights:3,returnLights:1,
    columns:2,rows:2,base:-1.73,top:5.56,courses:[2.93,5.56],surround:dress,trim:cream,
    tiers:[{y:1.58,height:1.74},{y:4.28,height:1.74}]})
  back.rear.block(0,.39,2.86,.78)
  back.rear.box(0,(base-1.73)/2,.39,2.86,-1.73-base,.78,stone)
  stack(s,1.13,8.44,-6.46,2,brick)
}
