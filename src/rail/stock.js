import * as T from 'three'
import {engine,engineLength,cabFloor,cabFree,exhaustStride,part,exhaust,lamp} from './engine.js'
import {coach,coachLength,bogieOffset,axleOffset,coachFree,doorZ} from './coach.js'
import {railMotor,motorOffset,motorLength} from './motor.js'

const coachCount=kind=>kind==='local'?2:3
// Distances from the timetable datum to the leading and trailing buffers.
// A motor changes driving ends. The tank runs round its coaches instead.
export function trainEnds(kind,dir){
  if(kind==='motor')return [motorLength/2+dir*motorOffset,motorLength/2-dir*motorOffset]
  const rake=coachCount(kind)*coachLength
  return [rake/2+engineLength,rake/2]
}

// Circa 1912, before the December renumbering. Assume the oldest Dean
// stock still carries chocolate and cream. Rake lengths, fleet numbers
// and duty allocations are illustrative. Distances refer to the centre
// of the passenger space, so the platform datum survives a run-round.
export function rollingStock(kind,number,dusk,distant=false){
  if(kind==='motor')return railMotor(number,dusk,distant)
  const local=kind==='local',count=coachCount(kind)
  const cars=Array.from({length:count},(_,i)=>{
    const car=distant?coachOutline(local):coach(i,count,dusk,local)
    if(!distant&&(i===0||i===count-1)){
      const end=i===0?-1:1,tail=lamp(car.group,'#f2341e')
      tail.position.set(.816,1.391,end*8.011)
      tail.rotation.y=end===1?0:Math.PI
      car.tailLamp=sign=>{tail.visible=sign===end}
      car.tailLamp(-1)
    }
    return {...car,length:coachLength,bogieOffset,offset:(i+.5-count/2)*coachLength,
      doorZ,free:coachFree}
  })
  const tank=distant?prairieOutline():engine(number)
  const cab={x:.9,z:-3.47,floor:cabFloor,free:cabFree}
  return {cars,engines:[{...tank,sign:1,length:engineLength,bogieOffset:4.09,
    offset:(count*coachLength+engineLength)/2,cab,exhaustStride}]}
}

// Keep other trains inexpensive. One batch of opaque panels plus wheels,
// no fittings, signs, glass, articulation or interiors.
const iron='#2c2d30',green='#234632',cream='#f6e6bc',chocolate='#563229'
function coachOutline(local){
  const group=new T.Group()
  part(group,f=>{
    f.box(0,1.43,0,2.58,1.12,15.85,chocolate)
    f.box(0,2.64,0,2.58,1.31,15.85,local?chocolate:cream)
    f.box(0,3.38,0,2.72,.21,15.99,'#bbb9b2')
    f.box(0,3.59,0,.98,.26,15.85,chocolate)
    f.box(0,3.76,0,1.09,.1,15.94,'#bbb9b2')
    for(const k of [-1,1]){
      f.box(k*1.4,.82,0,.3,.07,15.85,iron)
      f.box(0,2.27,k*7.93,2.58,2.12,.07,chocolate)
      for(let i=-8;i<=8;i++){
        f.box(k*1.3,2.49,i*.91,.045,.92,.73,'#403a35')
        f.box(k*.492,3.59,i*.91,.032,.14,.59,'#999587')
      }
      for(const j of [-1,1]){
        f.cyl(0,.49,k*bogieOffset+j*axleOffset,.49,.49,1.64,iron,12,Math.PI/2)
        f.box(j*.96,.61,k*bogieOffset,.19,.39,3.37,iron)
      }
    }
  })
  return {group,bogies:[]}
}
function prairieOutline(){
  const group=new T.Group()
  part(group,f=>{
    f.box(0,1.31,0,2.54,.25,9.57,iron)
    f.box(0,2.08,-.67,2.49,1.21,5.17,green)
    f.box(0,2.12,-4.45,2.49,1.28,.69,green)
    f.box(0,3.1,-3.1,2.42,.9,2.02,'#343a30')
    f.box(0,3.62,-3.1,2.61,.19,2.16,iron)
    f.box(0,3.78,-3.1,1.54,.16,2.16,iron)
    f.cyl(0,2.362,.27,.614,.716,4.6,green,12,0,Math.PI/2)
    f.cyl(0,2.362,3.07,.628,.628,1.13,iron,12,0,Math.PI/2)
    f.cyl(0,3.32,2.97,.23,.185,.76,iron,12)
    f.cyl(0,3.24,.108,.19,.29,.47,'#d6aa52',12)
    for(const k of [-1,1]){
      f.box(0,1.05,k*4.74,2.64,.43,.12,'#b72b1d')
      f.box(k*1.04,.86,3,.59,.84,.94,iron)
      f.cyl(0,.483,k*4.09,.483,.483,1.64,iron,12,Math.PI/2)
      f.box(k*.935,.61,-.23,.12,.13,3.61,'#aaa496')
    }
    for(const z of [-1.9812,-.1524,1.524])f.cyl(0,.705,z,.705,.705,1.63,iron,12,Math.PI/2)
  })
  return {group,update:exhaust(group,2.97,3.76,.70485,6)}
}
