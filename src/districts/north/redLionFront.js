import {flowers} from './redLionCourt.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {lamp} from '../central/pavement.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {material} from '../../architecture/materials.js'
import {stack,oak,slate,groundLevel} from '../../architecture/range.js'
import {crossGable} from '../../architecture/gable.js'

const line=[[101.72,63.67],[102.77,70.1],[104.67,79.28],[111.91,82.97],
  [116.28,84.12],[124.65,84.46],[127.66,84.14],[138.94,79.1],[144.08,75.98],
  [153.81,71.87],[165.48,67.11],[172.92,63.63]]
const red=material('brick','#99563e'),brown=material('brick','#875c48')
const lime=material('render','#cfc4ad'),stone=material('ashlar','#afa085')
const grey=material('slate',slate),tile=material('tile','#804c3d')
const green='#284136',iron='#363431'
const plan='OS 25-inch bend. Minn POX0108330 (April 1904), rounded brick range beside inn.'
const yard=' Minn POX0102770–71 (July 1913), local analogues for court windows and stacks.'
const inferred='Party lines, heights, finishes, unseen openings and rear arrangements estimated.'

function lights(f,y,xs,width=1.09,height=1.45,kind='sash'){
  xs.forEach(x=>f.opening({id:'light-'+y+'-'+x,x,y,width,height,kind,
    lights:kind==='casement'?2:3,rows:kind==='casement'?3:4}))
}
function door(f,x,paint=oak,id='entry'){
  f.door({id,x,width:1.02,height:2.06,paint,trim:paint,fanlight:'square',fanHeight:.31})
}

function plot(i,name,depth,eaves,wall,rise,cover=grey,source=plan+yard){
  const {front:f,rear:r,ridge,ends}=mitredRange({id:'red-lion/'+name,period:1904,source,inferred,
    from:line[i],to:line[i+1],previous:line[i-1],next:line[i+2],depth,eaves,wall,roof:{rise,cover,frontFascia:name!=='inn'}})
  f.course({y:.18,height:.4,depth:.095,material:stone})
  const pipe=f.w/2-.19
  if(name!=='inn')eavesGutter(f,f.w,eaves-.04)
  if(name!=='bend')fallPipe(f,pipe,eaves-.04,groundLevel(f,pipe,.12))
  eavesGutter(r,r.w,eaves-.05)
  fallPipe(r,-r.w/2+.21,eaves-.05,groundLevel(r,-r.w/2+.21,.12))
  function chimney(side,n=2){
    const x=side<0?ridge[0]+n*.2+.29:side>0?ridge[1]-n*.2-.29:0
    stack(f,x,eaves+rise-.36,-depth/2,n,brown)
  }
  return {f,r,chimney,ends}
}

// Minn's view east puts the pub against the tall rounded front. Read the
// change of bearing as their junction. The exact party line is uncertain.
// POX0108327 (1900–09) gives the brick infill either side of the bar door,
// two wall dormers, glazed pairs, dark end doorway and Hall's board.
function inn(){
  const {f,r,chimney}=plot(6,'inn',6.67,6.16,lime,2.91,grey,
    plan+' POX0108327 (1900–09), Red Lion exterior. Plot assignment inferred from adjoining bend.')
  const bar=-4.21
  f.door({id:'bar',x:bar,width:.96,height:2.39,kind:'glazed',paint:green,trim:iron})
  for(const k of [-1,1]){
    const x=bar+k*1.16
    lights(f,1.73,[x],1.05,1.51)
    f.box(x,.48,.04,1.27,.94,.11,brown)
  }
  f.box(bar,2.61,.09,3.73,.13,.21,iron)
  f.box(bar-.56,4.34,.04,1.91,1.34,.08,oak)
  f.sign('The RED LION\nHALL & Co.\nGOLD MEDAL',bar-.56,4.34,.082,1.83,1.26,'#532923','#ead9b5')
  for(const [a,b] of [[-f.w/2,-4.33],[-1.75,1.38],[3.96,f.w/2]]){
    f.box((a+b)/2,6.07,.045,b-a,.18,.09,grey)
  }
  fallPipe(f,1.37,6.119,groundLevel(f,1.37,.11))
  for(const x of [-3.04,2.67]){
    // Sink the two cheeks to the slate plane, meeting it 1.38 m uphill.
    for(const k of [-1,1])f.box(x+k*1.21,6.76,-.78,.16,1.2,1.3,lime)
    lights(f,4.31,[x],1.06,1.53)
    const attic=crossGable(f,'attic-'+x,{x,width:2.58,base:6.16,eaves:7.36,
      rise:1.52,depth:3.15,wall:lime,cover:grey,coping:iron})
    lights(attic,6.99,[0],1.05,1.31)
  }
  flowers(f,-3.04,3.522,.205,0)
  flowers(f,-3.04,6.321,.191,1)
  for(const k of [-1,1]){
    f.box(bar-.56+k*.94,4.34,.097,.044,1.347,.046,oak)
    f.box(bar-.56,4.34+k*.65,.102,1.917,.051,.063,oak)
    for(const j of [-1,1])f.ball(bar-.56+k*.899,4.34+j*.609,.139,.013,.013,.011,iron)
  }
  for(const [id,x,width] of [['private',-.51,1.24],['pair',2.67,1.68]]){
    f.door({id,x,width,height:2.29,paired:true,kind:'glazed',paint:oak,trim:oak})
  }
  f.box(2.67,2.62,.1,1.92,.29,.24,oak)
  f.door({id:'service',x:5.19,width:1.18,height:2.28,kind:'boarded',paint:iron})
  door(r,2.4)
  lights(r,1.58,[-3,-.41],1.22,1.23,'casement')
  lights(r,4.32,[-3,0,2.4])
  chimney(0,4)
}

export function redLionFront(){
  const west=plot(0,'west',5.29,6.32,lime,2.17,tile)
  door(west.f,1.82)
  lights(west.f,1.66,[-1.24],1.56,1.58)
  lights(west.f,4.46,[-1.24,1.82])
  lights(west.r,4.51,[-1.34,1.41],1.17,1.19,'casement')
  door(west.r,-1.34)
  lights(west.ends[-1],4.46,[.82])
  west.chimney(-1)
  const shallow=plot(1,'shallow',3.42,6.33,brown,1.46)
  door(shallow.f,-1.01,green)
  door(shallow.f,1.01,green,'right')
  for(const y of [1.68,4.57])lights(shallow.f,y,[-3.05,3.05],1.27)
  lights(shallow.r,4.42,[-1.89,1.89],1.23,1.21,'casement')
  lights(shallow.r,1.61,[-1.89,1.89],1.03,1.17)
  shallow.chimney(0,4)
  const turn=plot(2,'turn',4.11,6.24,brown,1.85,tile)
  door(turn.f,.12)
  lights(turn.f,1.71,[-2.51,2.49],1.38,1.62)
  lights(turn.f,4.52,[-2.51,.12,2.49])
  door(turn.r,1.47)
  lights(turn.r,4.44,[-1.52,1.47])
  turn.chimney(1,3)
  const narrow=plot(3,'narrow',6.17,6.79,red,1.97)
  door(narrow.f,-1.17,green)
  lights(narrow.f,1.67,[.68],1.3,1.59)
  lights(narrow.f,4.84,[.68],1.3,1.67)
  lights(narrow.r,4.56,[0])
  narrow.chimney(-1)
  // The last bay turns towards the inn. Carry a common pitch round
  // the mitre and keep the surveyed junction with the bar entrance.
  const bend=plot(4,'bend',6.71,8.72,brown,1.93)
  const facet=plot(5,'bend-east',6.71,8.72,brown,1.93)
  door(bend.f,-.12,iron)
  lights(bend.f,1.71,[-2.76,2.97],1.17,1.69)
  lights(facet.f,1.71,[-.45],1.17,1.69)
  for(const y of [4.57,7.29]){
    lights(bend.f,y,[-2.76,-.12,2.97],1.19,y>6?1.38:1.61)
    lights(facet.f,y,[-.45],1.19,y>6?1.38:1.61)
  }
  door(bend.r,-.73)
  for(const y of [1.62,4.43,7.16])lights(bend.r,y,[-2.77,1.91])
  bend.chimney(-1,4)
  inn()
  // Pale cast column on the kerb by the bar, POX0108327.
  lamp([130.1,84.61],0,'#bdb396')
  const cottage=plot(7,'cottage',4.86,5.73,lime,1.87)
  door(cottage.f,1.53)
  lights(cottage.f,1.58,[-1.18],1.43,1.31,'casement')
  lights(cottage.f,4.24,[-1.18,1.53],1.16,1.21,'casement')
  lights(cottage.r,4.2,[0],1.14,1.12,'casement')
  cottage.chimney(1)
  const court=plot(8,'court',6.87,6.49,brown,2.28)
  door(court.f,-4.02)
  door(court.f,4.02,green,'east')
  lights(court.f,1.66,[-1.84,1.84],1.43,1.59)
  lights(court.f,4.56,[-4.02,-1.84,1.84,4.02])
  lights(court.r,4.48,[-3.47,-1.18,1.18,3.47],.96,1.18)
  lights(court.r,1.52,[-2.27,2.27],1.14,1.23,'casement')
  court.chimney(0,4)
  const long=plot(9,'long',8.72,6.86,red,2.49)
  door(long.f,1.13,green)
  lights(long.f,1.69,[-4.72,-1.8,4.16],1.47,1.74)
  lights(long.f,4.91,[-4.72,-1.8,1.13,4.16],1.25,1.64)
  lights(long.r,4.72,[-4.11,-1.46,1.46,4.11])
  lights(long.r,1.68,[-1.46,1.46])
  long.chimney(-1,3)
  long.chimney(1,3)
  const east=plot(10,'east',7.11,5.83,brown,2.41,tile)
  door(east.f,.37)
  lights(east.f,1.57,[-2.19,2.58],1.31,1.37)
  lights(east.f,4.21,[-2.19,2.58],1.31,1.29)
  lights(east.r,4.17,[-2.15,1.83],1.16,1.21,'casement')
  lights(east.ends[1],4.21,[-1.72,1.68],1.12,1.24,'casement')
  lights(east.ends[1],1.58,[-1.72],1.12,1.24,'casement')
  east.chimney(1)
}
