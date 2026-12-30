// Exact surveyed knots, service slots and vehicle dimensions. The clock,
// traction, pointwork, gates and all passengers are simulated in Swift.
import {timetable} from '../../src/rail/timetable.js'
import {crossings} from '../../src/rail/crossings.js'
import {gatekeeper} from '../../src/rail/gatekeeper.js'
import {coachCount,coachLength,bogieOffset,locomotiveDimensions,driverRadius,trainEnds} from '../../src/rail/dimensions.js'
import {coachLayout,aisle,coachFloor,bays,lavatoryZ,zLookout} from '../../src/rail/coachLayout.js'
import {motorLayout} from '../../src/rail/motorLayout.js'
import {prairieCab,branchCab,motorCab} from '../../src/rail/cabs.js'
import {stroll,stepLength,trackOffset} from '../../src/activity/people/rig.js'

const track=road=>road.line.map(({x,y,z,s})=>[x,y,z,s])
function trip({road,loop}){
  return {knots:track(road),loop:loop&&{...loop,route:track(loop.route)}}
}
function service(train){
  const {kind,number,origin,speed,period,phase,schedule,outTrip,backTrip}=train
  const count=coachCount(kind),motor=kind==='motor'?motorLayout(number):null
  const cars=Array.from({length:count},(_,i)=>{
    if(motor)return {doorZ:[motor.entry],brake:false,firstClass:[],bays:[]}
    const {doorZ,brake,firstClass,bays}=coachLayout(i,count,kind==='local')
    return {doorZ,brake,firstClass,bays}
  })
  if(motor){
    motor.seats=motor.rows.map(({x,z,dir,fixed})=>
      ({x:Math.sign(x)*.548,z,forward:dir>0?Math.PI:0,turn:!fixed}))
    for(const {a,b,x,count} of motor.benches)for(let i=0;i<count;i++){
      const z=a+(i+.5)*(b-a)/count
      if(x!==motor.exchange.x||z!==motor.exchange.z)
        motor.seats.push({x,z,forward:-Math.sign(x)*Math.PI/2,turn:false})
    }
  }
  const cabs=motor?[-1,1].map(k=>motorCab(k,motor)):[kind==='local'?branchCab:prairieCab]
  const engine=locomotiveDimensions(kind),reach=trainEnds(train,1)[0]+2,radius=driverRadius(kind)
  const legs=schedule.map(({trip,stop,next,via,dir,start,depart,end,turn})=>
    ({stop,next,via,dir,start,depart,end,turn,destination:trip.calls.at(-1).name}))
  return {kind,number,origin,speed,period,phase,out:trip(outTrip),back:trip(backTrip),
    legs,cars,cabs,motor,engine,reach,radius}
}
export function railPlan(){
  // The swept lengths and clearances are static. Use the same projected
  // approach and tail-clear times as the web crossing keepers.
  gatekeeper()
  const gates=crossings.map(({id,x,z,width,reach,c,s,head,deck,foot,station,warning,events})=>
    ({id,x,z,width,reach,c,s,head,deck,foot,station,warning,events}))
  return {gates,services:timetable.map(service),layout:{aisle,coachFloor,bays,lavatoryZ,zLookout,
    coachLength,bogieOffset,stride:stepLength[stroll],trackOffset}}
}
