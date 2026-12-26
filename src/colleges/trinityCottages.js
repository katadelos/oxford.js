import {ivy} from '../landscape/shoots.js'
import {material} from '../architecture/materials.js'
import {streetRange} from '../architecture/stoneRange.js'
import {crossGable} from '../architecture/gable.js'
import {stack,brick,sides} from '../architecture/range.js'

// Broad Street, after the 1883–85 conversions. Oxford History 55–58:
// Walter Scott V169 (undated, also reproduced as c.1905), lodge rear
// postcard and Jackson's Oxford Journal, 11 Oct 1884. The old numbering
// of the four houses is tentative. Street View (April 2026) shows the
// 1968–69 rebuild, with an extra dormer and altered ground floor.
const cover=material('slate','#776955'),lime=material('render','#d3b990')
const plaster=material('render','#c8bda2'),oak='#503729',barge='#736046'
const width=Math.hypot(32.2,4.1)
// Distances along the OS frontage from the gate wall, then into the quad.
function point(x,d=0){
  return [407.46+(32.2*x-4.1*d)/width,39.53-(4.1*x+32.2*d)/width]
}
function range(id,from,to,depth,wall,eaves,rise,gableEnds){
  return streetRange({id:'trinity/'+id,from,to,depth,eaves,wall,gableEnds,roof:{cover,rise},period:1910,
    source:'Oxford History 55–58 Broad Street, Walter Scott V169 and east view of rear wing. Oxford City Council POX0600045 (1949). OS 25-inch.',
    inferred:'Divisions, finishes, quad windows and stacks. Heights scaled from photographs, checked against modern EA 1 m surface.'})
}
function light(f,id,x,y,w,h,n,rows=4){
  f.opening({id,kind:'casement',x,y,width:w,height:h,lights:n,rows,bars:1,trim:material('paint','#ccbd9e')})
}
function entrance(f,x){
  f.door({id:'door',x,width:1.11,height:2.14,sill:.08,kind:'boarded',paint:oak,trim:barge})
  f.box(x,2.31,.063,1.46,.158,.216,'#928065')
}
function gables(f,n,h,wall){
  const w=f.w/n
  for(let i=0;i<n;i++){
    const x=w*(i+.5-n/2)
    const g=crossGable(f,'gable-'+i,{x,width:w-.07,z:.115,eaves:h,rise:2.49,
      depth:3.15,wall,cover,coping:barge})
    light(g,'attic',0,h+.81,i===0?1.44:1.23,.97,i===0?3:2,3)
  }
}
function lodge(){
  const {front:f,rear,ends}=range('58',point(0),point(12.11),6.38,lime,5.51,2.69,[-1])
  gables(f,3,5.51,lime)
  entrance(f,-.09)
  for(const k of sides){
    light(f,'lower-'+k,k*3.23,1.67,1.59,1.32,3)
    light(f,'upper-'+k,k*3.23,4.29,1.68,1.52,3)
  }
  light(f,'east',1.53,1.69,1.06,1.19,2)
  f.box(0,5.45,.123,f.w,.13,.27,barge)
  stack(f,-1.98,8.56,-3.23,3,brick)
  const west=ends[-1]
  entrance(west,-1.5)
  light(west,'porter',.91,1.52,1.86,1.53,3)
  light(west,'upper',.75,4.19,1.42,1.39,2)
  light(west,'attic',0,6.46,1.13,1.08,2)
  for(const x of [-.61,3.18]){
    light(rear,'room-'+x,x,1.56,1.33,1.15,2)
    light(rear,'upper-'+x,x,4.11,1.18,1.19,2)
  }
  // V169 has most growth at the two ends. The exact spread is inferred.
  ivy(west,[[-2.73,3.31,.13,.36,2.49],[-1.77,4.76,.14,.76,.69],[-.76,5.28,.13,.69,.23]])
  ivy(f,[[-5.71,3.22,.13,.36,2.38],[-5.1,4.32,.14,.32,.93],
    [-4.23,2.94,.15,1.36,.18],[-1.86,3.15,.13,.45,.66]])
  // The twin-gabled wing faces east, behind the join of the two ranges.
  const wing=range('lodge-wing',point(14.7,6.38),point(14.7,14.38),5.66,lime,5.42,2.63,[1])
  gables(wing.front,2,5.42,lime)
  for(const x of [-2,2]){
    light(wing.front,'room-'+x,x,1.47,1.24,1.23,2)
    light(wing.front,'upper-'+x,x,4.04,.92,1.34,2)
    light(wing.rear,'upper-'+x,x,4.11,1.36,1.27,2)
  }
  ivy(wing.front,[[-3.52,2.41,.13,.36,2.31],[-.06,2.94,.13,.68,2.51],[1.21,2.73,.13,1.76,.41],
    [3.46,2.03,.14,.41,1.79],[-2.03,2.86,.15,1.64,.28]])
  entrance(wing.rear,0)
  light(wing.ends[1],'attic',0,6.35,1.13,1.05,2)
  stack(wing.front,3.38,8.63,-2.84,2,brick)
}

function middle(){
  // Two inset dormers, not the three on the rebuilt street elevation.
  // V169 shows the western doorway already closed.
  const {front:f,rear}=range('56-57',point(12.11),point(26.68),6.38,plaster,5.97,2.13)
  for(const k of sides){
    const x=k*4.09
    light(f,'floor-'+k,x,3.92,1.32,1.34,2)
    const g=crossGable(f,'dormer-'+k,{x,z:.04,width:1.81,base:5.94,
      eaves:7.09,rise:.82,depth:2.84,wall:plaster,cover,coping:barge})
    light(g,'attic',0,6.58,1.34,.94,2,3)
    for(const side of sides)g.box(side*.85,6.61,-.82,.11,.97,1.64,cover)
    stack(f,x+.21,8.11,-3.45,2,brick)
    light(rear,'upper-'+k,x,4.01,1.21,1.25,2)
    light(rear,'lower-'+k,x,1.61,1.35,1.16,2)
  }
  light(f,'west',-4.67,1.56,1.99,1.18,3)
  light(f,'east',2.48,1.56,2.07,1.18,3)
  entrance(f,5.94)
  entrance(rear,0)
  ivy(f,[[6.95,3.88,.13,.32,1.89],[6.02,5.31,.15,.93,.36],
    [5.89,3.47,.15,.6,.48],[4.36,2.89,.13,.85,.22]])
  f.cyl(-f.w/2+.056,2.94,.141,.059,.059,5.89,'#4b443c',8)
}

function east(){
  // No. 55 runs at right angles to the street. The street sees the
  // short south gable with a single opening on each of three levels.
  const {front:f,ends}=range('55',point(width),point(width,10.51),width-26.68,plaster,5.91,3.02,sides)
  for(const k of sides){
    const g=ends[k]
    light(g,'lower',0,1.79,1.62,1.56,3,5)
    light(g,'upper',0,4.24,1.52,1.54,3,5)
    light(g,'attic',0,7.02,.99,1.03,2,3)
    light(f,'room-'+k,k*3.13,1.68,1.57,1.43,3)
    light(f,'upper-'+k,k*3.13,4.35,1.49,1.37,3)
  }
  entrance(f,0)
  ivy(ends[-1],[[2.42,3.24,.14,.43,2.69],[1.68,5.34,.13,.42,.83],
    [1.15,5.84,.13,1.19,.23],[-2.55,4.45,.14,.39,1.46]])
  ivy(f,[[-4.86,2.86,.14,.32,2.57],[-3.26,3.04,.15,1.36,.23],[-1.65,4.68,.14,.29,1.24],
    [.76,5.65,.13,2.69,.27],[4.56,3.43,.13,.32,1.91]])
  stack(f,.84,8.81,-3.59,3,brick)
}
export function trinityCottages(){
  lodge()
  middle()
  east()
}
