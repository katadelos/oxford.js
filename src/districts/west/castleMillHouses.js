import {Color} from 'three'
import {site} from '../../core/site.js'
import {placed,retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {mouldings} from '../../architecture/nearby.js'
import {face,pi,run,sides,stack} from '../../architecture/range.js'
import {margins,yardEdge} from './castleMillMargins.js'
import {millPoint,bearing} from './castleMillRace.js'

const period='1907',brick=material('brick','#945c45'),yellow=material('brick','#b1845a')
const wash=material('render','#caba9d'),slate='#55575c',iron='#393835',paint='#bdae97'
const timber='#554232',stone=material('rubble','#afa186')
const source='OS 1876 POX0582104 and 25-inch city sheet. POX0146891 Minn May 1903. POX0102516 Taunt 1901.'

// The house in Minn is on the channel side of the street. Two low lights
// flank the doorway. The upper lights reduce from four to two and shift
// towards the hip. The lower lean-to drops across the left side only.
function house(){
  const p=site(0,0,...millPoint(-3.12,-21.4),bearing+pi)
  const s=placed(p,0,0,0,-5.71-p.datum)
  const b=building(s,{id:'castle-mill/house',source,period,width:6.52,depth:3.33,eaves:7.17,
    roof:{rise:1.61,cover:slate},wall:wash,
    inferred:'Depth constrained by headrace. Upper side windows and supports beneath lean-to inferred.'})
  s.block(0,-1.665,6.52,3.33)
  for(const x of [-3.07,-.97,1.32,3.04])s.box(x,-.97,-1.665,.31,2.06,3.33,stone)
  s.box(0,-.12,-1.665,6.52,.27,3.33,timber)
  s.box(0,1.31,-1.665,6.2,2.62,3.01,brick)
  s.box(1.12,4.88,-1.665,3.96,4.58,3.01,wash)
  const lower=b.elevation('front',s,{base:0,top:2.6,skin:true,wall:brick})
  lower.door({id:'door',x:.01,width:1.15,height:2.18,sill:.058,kind:'boarded',trim:timber,paint:'#403630'})
  for(const x of [-1.78,1.89])
    lower.opening({id:'low-'+x,x,y:1.56,width:1.29,height:1.17,kind:'fixed',lights:3,rows:2})
  lower.box(0,2.58,.127,6.61,.167,.321,timber)
  const upper=b.elevation('upper',face(s,1.12,.186),{width:4.28,base:2.64,skin:true})
  for(const [id,x,y,w,h,n] of [['room',-.44,3.99,1.72,1.46,4],['garret',-.26,6.33,1.21,1.13,2]]){
    upper.opening({id,x,y,width:w,height:h,kind:'casement',lights:n,rows:3})
    upper.box(x,y-h/2-.06,.034,w+.22,.093,.184,timber)
  }
  for(const k of sides){
    const e=b.elevation(k<0?'river':'lane',face(s,3.26*k,-1.665,k*pi/2),{width:3.33,top:k<0?4.68:7.17,skin:true})
    if(k>0)e.opening({id:'stair',x:.21,y:3.96,width:.96,height:1.34,kind:'casement',lights:2,rows:3})
  }
  const lean=mouldings(s,1600)
  for(const z of [.186,-3.33]){
    lean(new Color(wash.tint),[-3.26,2.62,z],[-1.02,2.62,z],[-1.02,7.17,z],[-3.26,4.68,z])
    if(z<0)s.box(1.12,4.89,z+.053,4.28,4.55,.106,wash)
  }
  s.box(0,1.3,-3.25,6.52,2.6,.16,brick)
  s.box(-2.14,2.626,-1.57,2.24,.109,3.54,timber)
  s.box(1.12,2.626,.083,4.28,.106,.22,timber)
  s.box(3.18,4.9,.071,.16,4.5,.231,wash)
  roofPlanes(s,{wings:[{x:1.12,y:7.25,z:-1.57,width:3.79,depth:4.58,yaw:pi/2,hip:[1.72,0],rise:1.61}],
    faces:[[[-3.4,4.68,.32],[-1,7.25,.32],[-1,7.25,-3.48],[-3.4,4.68,-3.48]]],thickness:.107,colour:slate})
  stack(s,2.71,7.29,-2.71,2,brick)
  s.cyl(3.24,3.56,.231,.057,.057,7.11,iron,8)
  // Set the closed half-door and bench down on a ledge above the race.
  s.box(0,-.134,.566,6.62,.25,1.26,stone)
  const seat=retain(s,'mill-house-seat')
  for(const x of [-2.15,-1.18]){
    seat.box(x,.33,.429,.104,.684,.115,timber)
    seat.beam(x,-.212,-.055,x,-.22,1.21,.154,timber)
    seat.beam(x,-1.11,-.045,x,-.221,1.13,.125,timber)
  }
  seat.box(-1.665,.674,.424,1.29,.077,.387,'#907454')
}

function range(id,from,to,level,depth,eaves,rise,wall,hip=0,cover=slate){
  const frame=run(...from,...to)
  const s=placed(frame,0,0,0,level-frame.datum)
  s.w=frame.w
  const spec={id:'castle-mill/'+id,source,period,from,to,depth,eaves,wall,
    roof:{rise,cover},gableBase:-2,gableEnds:hip?[-1]:sides,
    inferred:'OS divisions and yards. Hipped end and loading doors after Minn. Openings, yard structures and heights estimated.'}
  const roof=hip?(p,{width,depth,eaves,rise})=>{
    roofPlanes(p,{wings:[{width:width+.22,depth:depth+.24,z:-depth/2,y:eaves+.08,rise,hip:[0,hip]}],colour:cover,thickness:.123})
  }:undefined
  const data=streetRange(spec,s,roof)
  const {front,rear}=data
  for(const f of [front,rear]){
    f.box(0,eaves-.092,.163,s.w+.11,.117,.13,iron)
    f.cyl(-s.w/2+.18,eaves/2,.178,.059,.059,eaves,iron,7)
  }
  return data
}

function vent(f,id,x,y,w=1.31,h=1.62,lights=3){
  f.opening({id,x,y,width:w,height:h,kind:'fixed',lights,rows:4,trim:material('iron',iron)})
  f.box(x,y+h/2+.094,.024,w+.34,.194,.169,timber)
}
function portal(f,id,x,width,height,sill=.061){
  f.door({id,x,width,height,sill,paired:width>1.4,kind:'boarded',paint:timber,trim:paint})
  f.box(x,sill+height+.118,.043,width+.48,.224,.251,timber)
  for(const k of sides)for(const y of [.19,.8]){
    f.box(x+k*width*.332,sill+y*height,.067,width*.31,.074,.04,iron)
    f.cyl(x+k*(width/2-.064),sill+y*height,.082,.044,.044,.21,iron,6)
  }
}

function workshops(){
  // North boundary at the foot of St Thomas's. Two long roofs face one
  // another across the narrow slip beside the tap. Keep it open at east.
  // Oxford Heritage Walks IV p.22 (Lion Brewery survey): 1887 horse
  // hospital. The red pitched roof and blank west end survive in the
  // aerial view. Street and yard openings are inferred.
  const lane=range('horse-hospital',[-108.5,352.2],[-123.35,356.411],-6.18,4.04,3.64,1.58,
    material('brick','#9e4c39'),1.59,'#874b38')
  portal(lane.front,'sliding',-3.91,2.52,2.51)
  for(const x of [-.88,2.27,5.46])vent(lane.front,'high-'+x,x,2.16,1.21,.78,3)
  for(const x of [-6.29,-2.43,.71,3.91,7.22])lane.front.box(x,1.69,.049,.323,3.54,.187,brick)
  for(const x of [-3.93,3.71]){
    const ridge=face(lane.front,x,-2.02)
    ridge.box(0,5.35,0,.637,.762,.638,iron)
    for(let j=0;j<5;j++)ridge.box(0,5.118+j*.127,0,.738,.065,.738,timber)
    ridge.box(0,5.775,0,.818,.13,.818,slate)
  }
  for(const x of [-4.81,-.63,3.28])vent(lane.rear,'yard-'+x,x,1.77,1.53,1.29)
  portal(lane.ends[-1],'yard',.04,1.77,2.24,.45)
  const north=range('north-store',[-106.56,361.57],[-119.42,366.55],-5.76,5.12,5.68,2.24,stone,1.43)
  portal(north.ends[-1],'receiving',-.56,2.59,3.14)
  vent(north.ends[-1],'upper',-.56,4.38,1.87,1.3)
  for(const x of [-5.02,-1.09,3.74])vent(north.front,'yard-'+x,x,3.91,1.81,1.96)
  portal(north.rear,'gate',4.8,2.38,2.54)
  for(const x of [-4.44,.14])vent(north.rear,'low-'+x,x,1.96)
  // The later sheet reads as two parallel ranges. The eastern ends
  // are still separated by a slot. Stop the eaves short of the lane.
  const malt=range('long-store',[-109.53,372.54],[-124.95,382.49],-5.86,5.89,6.08,2.31,brick)
  portal(malt.ends[-1],'gate',0,2.72,2.94)
  portal(malt.ends[-1],'hoist',0,1.82,2.17,3.41)
  malt.ends[-1].box(0,5.86,.84,.188,.188,2.05,timber)
  malt.ends[-1].beam(0,5.68,0,0,5.8,1.4,.104,iron)
  for(const x of [-7.53,-3.88,-.19,3.54,7.29])vent(malt.front,'store-'+x,x,4.36,1.58,1.82)
  portal(malt.front,'dray',-3.88,2.74,2.98)
  for(const x of [-7.53,3.54,7.29])vent(malt.front,'grille-'+x,x,1.83,1.19,1.02)
  const south=range('kiln',[-107.13,379.43],[-122.04,389.81],-5.94,6.78,7.43,2.77,yellow)
  for(const x of [-1.46,1.46])for(const y of [2.14,5.32])vent(south.ends[-1],'bay-'+x+'-'+y,x,y,1.36,1.93)
  for(const x of [-7.29,-2.62,2.25,7.06])vent(south.rear,'vents-'+x,x,5.46,1.52,1.54)
  portal(south.rear,'loading',-1.53,2.19,2.83)
  for(const x of [-1.23,1.23])vent(south.ends[1],'service-'+x,x,4.93,1.26,2.08)
  const bakery=range('south-yard',[-94.34,393.88],[-106.62,402.33],-5.84,5.78,5.53,2.13,brick)
  for(const x of [-1.71,.04,1.79])vent(bakery.ends[-1],'end-'+x,x,2.01,1.26,2.16)
  for(const x of [-4.89,.43,4.8])vent(bakery.front,'yard-'+x,x,4.02)
  portal(bakery.front,'yard-door',2.91,2.24,2.54)
  portal(bakery.rear,'lane',-1.58,1.23,2.27)
  stack(bakery.front,-3.81,7.91,-3.55,2,brick)
}

// Carry the surveyed grades from the kerb to the shop and yard mouths.
// The falls at the backs of the plots are interpolated.
function yards(){
  const p=site(-106,378,-106,378)
  const draw=mouldings(p,1600)
  const outer=margins.find(m=>m.kind==='mill').rows.map(r=>r[1])
  const back=yardEdge
  const local=([x,y,z])=>[x,y-p.datum,z]
  for(let i=1;i<outer.length;i++){
    const c=new Color(i<3?'#978b77':'#a19278')
    const a=local(outer[i-1]),b=local(outer[i]),u=local(back[i-1]),v=local(back[i])
    draw(c,a,b,u)
    draw(c,b,u,v)
    draw(new Color('#7d725e'),u,v,[v[0],-1,v[2]],[u[0],-1,u[2]])
  }
  for(const [a,b,c,d,h] of [[-122.25,360.3,-120.92,367.44,1.87],[-119.4,366.55,-117.6,371.44,2.02],
    [-117.6,371.44,-123.12,381.42,1.86],[-121.91,389.93,-118.14,395.27,2.46],
    [-118.14,395.27,-106.62,402.33,1.94],[-103.34,407.09,-98.19,414.17,2.42],[-98.19,414.17,-90.15,410.52,2.17]]){
    const wall=run(a,b,c,d)
    wall.box(0,h/2-.36,0,wall.w+.046,h+.72,.29,brick)
    wall.box(0,h,.0,wall.w+.062,.145,.388,stone)
    wall.block(0,0,wall.w,.29)
  }
}

export function castleMillHouses(){
  house()
  workshops()
  yards()
}
