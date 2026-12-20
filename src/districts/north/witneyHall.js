import {clock} from '../../architecture/clock.js'
import {keyedSurround} from '../../architecture/hood.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {face,run,stack,sides,trim,iron,lead,slate,gilt} from '../../architecture/range.js'

const ash=material('ashlar','#c0af91'),dress=material('ashlar','#d2c3a6')
const tile='#847866',oak='#503829',paint=material('paint','#e0d9c4')

// No. 100 c.1913. POX0122148 and POX0069801, NHLE 1212999. Compare
// Geograph 1010325 (2008) and 1834546/68 (2010) for the clock, keyed
// openings and open pediment. EA 1 m DSM gives a ridge along the street.
// The later business boards don't establish an occupier for this date.
export function blanketHall(){
  const f=run(-15239.38,-3617.07,-15240.34,-3605.61)
  const {front,rear,ends}=streetRange({id:'witney/blanket-hall',period:1913,
    source:'OS SP3509N, NHLE 1212999, POX0122148, Geograph 1010325, 1834546, 1834568',
    inferred:'Rear bays, bell frame, paint and heraldic carving estimated.',
    depth:11.51,eaves:7.76,wall:ash,roof:{rise:2.49,cover:tile},gableEnds:[1]},f)
  function light(p,x,y,w,h){
    const rise=.17
    p.opening({id:'light-'+x+'-'+y,kind:'segmental',x,y,width:w,height:h,
      lights:x?3:4,bars:5,rows:6,rise,trim:paint,sill:dress})
    keyedSurround(p,{x,base:y-h/2,width:w,spring:y+h/2-rise,rise,colour:dress})
  }
  for(const k of sides){
    const x=k*3.39
    light(front,x,2,1.44,2.41)
    light(front,x,5.82,1.44,2.57)
    light(rear,k*3.06,5.71,1.47,2.41)
    for(let i=0;i<17;i++)front.box(k*(f.w/2-.316),.267+i*.439,.06,i%2?.66:.49,.407,.246,dress)
    front.box(k*4.2,7.81,.178,3.13,.208,.47,dress)
    front.box(k*4.2,7.59,.117,3.04,.21,.31,dress)
    front.box(k*2.91,7.22,.084,.56,.59,.19,dress)
    front.box(k*5.05,7.22,.084,.56,.59,.19,dress)
    front.beam(k*5.8,7.83,.165,0,10.57,.165,.263,dress)
    front.beam(k*5.8,7.93,.205,0,10.67,.205,.166,slate)
  }
  front.box(0,3.74,.057,f.w,.154,.23,dress)
  front.course({y:.18,height:.31,depth:.19,material:dress})
  front.door({id:'gates',width:2.31,height:2.46,sill:.08,paint:oak,trim:oak,kind:'boarded',paired:true})
  front.opening({id:'overlights',kind:'segmental',x:0,y:2.943,width:2.31,height:.797,
    lights:4,rows:1,bars:0,rise:.21,trim:material('wood',oak)})
  keyedSurround(front,{base:0,width:2.45,spring:3.14,rise:.21,thickness:.22,colour:dress})
  light(front,0,5.82,1.93,2.57)
  rear.door({id:'garden',width:2.02,height:2.12,paint:oak,kind:'boarded',paired:true,fanlight:'round',fanHeight:1.01})
  for(const x of [-2.89,.1,2.82])ends[1].opening({id:'upper-'+x,kind:'sash',x,y:6.57,width:1.03,height:1.58,lights:3,rows:4})
  // Shield and supporters below the clock, with a ball and vane above.
  front.gable(0,7.7,-.06,.36,2.81,f.w,ash,Math.PI/2)
  clock(front,9.16,.27,.728,{rim:dress,face:'#252320',marks:'#dfbb72'})
  const arms=face(front,0,.26)
  arms.box(0,7.919,0,.61,.599,.107,dress)
  arms.ball(0,7.94,.077,.24,.25,.064,'#425775')
  for(const k of sides){
    arms.beam(k*.29,7.72,.07,k*.53,8.09,.07,.151,dress)
    arms.ball(k*.51,8.13,.081,.11,.14,.086,gilt)
    arms.ball(k*.106,7.99,.148,.058,.048,.022,gilt)
  }
  arms.box(0,7.55,.1,.91,.156,.17,dress)
  for(const x of [-5.47,0,5.47]){
    const y=x===0?10.66:7.96
    front.cyl(x,y+.15,.14,.119,.221,.34,dress,10)
    front.ball(x,y+.46,.14,.223,.223,.223,dress)
  }
  front.cyl(0,11.93,.14,.023,.053,1.55,iron,8)
  for(const yaw of [0,Math.PI/2])front.box(0,12.02,.14,1.16,.054,.05,iron,yaw)
  front.beam(-.43,12.37,.14,.44,12.52,.14,.071,iron)
  front.ball(.47,12.51,.14,.092,.123,.061,gilt)
  const bell=face(f,0,-5.72)
  bell.box(0,10.18,0,1.58,.42,1.58,trim)
  for(const i of sides)for(const j of sides)bell.box(i*.568,10.96,j*.568,.131,1.31,.131,trim)
  bell.cyl(0,11.17,0,.217,.43,.61,'#806346',12)
  bell.cyl(0,11.61,0,.897,.897,.124,lead,12)
  bell.ball(0,11.66,0,.84,.78,.84,lead)
  stack(f,4.9,9.46,-4.2,3,'#8c5d48')
}

// SP3509N. The fire station lies behind the west arch in Millin's
// Yard. The OS supplies the shed and approach, not the door design.
export function engineHouse(){
  const {front:f,rear}=streetRange({id:'witney/millins-yard-engine-house',period:1913,
    source:'OS SP3509N, Firestations.org.uk Witney old fire station 1 (2016)',
    inferred:'Paired doors, glazing, paint, loft and ridge height.',
    from:[-15289.9,-3637.9],to:[-15288.8,-3644.8],depth:6.49,eaves:4.64,
    wall:material('rubble','#b9a68a'),roof:{rise:2.59,cover:tile},gableEnds:[-1,1]})
  f.door({id:'appliance',width:3.74,height:3.09,sill:.06,paint:'#753a31',trim:oak,paired:true,kind:'boarded'})
  for(const k of sides){
    for(const y of [.53,2.69])f.box(k*.934,y,.067,1.78,.09,.08,iron)
    f.opening({id:'side-'+k,x:k*2.61,y:2,width:.53,height:1.32,kind:'fixed',lights:1,rows:2})
    rear.opening({id:'rear-'+k,x:k*1.67,y:2,width:1.31,height:1.72,kind:'casement',lights:2,rows:3})
  }
  f.box(0,3.28,.16,4.33,.22,.33,oak)
  f.opening({id:'loft',x:0,y:3.95,width:1.62,height:.68,kind:'fixed',lights:3,rows:1})
}
