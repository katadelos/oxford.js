// Export the coachwork once. Keep each wheel about its own kingpin, so the
// native axle solver can steer and roll it without a mesh per animation key.
import {morris} from '../../src/activity/bullnose.js'
import {Group} from 'three'
import {journeys} from '../../src/activity/motorRoutes.js'
import {motorTraffic} from '../../src/activity/motorTraffic.js'
import {driverSeat,rearAxle} from '../../src/activity/cabSeats.js'
import {teams} from '../../src/viewer/horseTeam.js'
import {draySeat} from '../../src/activity/witneyDray.js'
import {bearing,garagePoint,showroom} from '../../src/survey/morris.js'
import {world,angle} from '../../src/survey/southRoads.js'
import {heightAt} from '../../src/landscape/terrain.js'
import {character,aviator} from '../../src/activity/people/palette.js'
import {head,motorist,seatHeight,seated} from '../../src/activity/people/rig.js'
import {figurePoint,figurePose} from './people.js'

const models=[morris,...journeys.map(j=>j.spec).sort((a,b)=>a.make.localeCompare(b.make))]
const tracks=new Map()

// Use the original routing and vehicle envelopes once at export. The
// shared solver still chooses the speed, gaps and passing line each tick.
export function motorRoutes(service){
  const routes=[]
  motorTraffic().join(service.roads,service.cabs.drivable,({motor,route,start,speed,name})=>{
    const {spec,envelope,wheelbase}=motor
    const points=new Float64Array(route.segments.length/3+2)
    for(let i=0;i<route.segments.length;i+=6){
      points[i/3]=route.segments[i+1]
      points[i/3+1]=route.segments[i+2]
    }
    points.set(points.subarray(0,2),points.length-2)
    routes.push({points,start,speed,name,motor:{envelope,wheelbase,track:tracks.get(spec),id:models.indexOf(spec)}})
  })
  return routes
}

export async function motors(actors,write){
  const vehicles=[]
  const neck=figurePoint(head,[0,1.493,.023],motorist,.5)
  const actor={...character(0,aviator),patron:true}
  const grips=new Map()
  for(const [id,spec] of models.entries()){
    const {group,driver,wheel,wheelRadius,track,update,passengers}=spec.build()
    tracks.set(spec,track)
    const {length,width,radius,make,drive,wheelbase}=spec
    update(0,0,0)
    // Split the rim at its actual column head. Leave the column, dash
    // and instruments in the coachwork. The small Renault has a much
    // steeper column than the Morris.
    const rim=group.children.find(p=>p.isGroup&&p.position.toArray().every((v,i)=>v===wheel[i]))
    if(!rim)throw Error('Missing handwheel on '+make)
    const steering=[...wheel,rim.rotation.x]
    rim.removeFromParent()
    rim.position.setScalar(0)
    rim.rotation.set(0,0,0)
    actors.pose('handwheel-'+id,rim)
    const pivots=group.children.filter(o=>o.isGroup&&Math.abs(Math.abs(o.position.z)-wheelbase/2)<.0001&&Math.abs(o.position.y-radius)<.0001)
    if(pivots.length!==4)throw Error('Missing wheel pivots on '+make)
    const tyres=[]
    for(const [i,p] of pivots.entries()){
      tyres.push(p.position.toArray())
      p.removeFromParent()
      p.position.setScalar(0)
      actors.pose('tyre-'+id+'-'+i,p)
    }
    actors.pose('motor-'+id,group)
    const eye=[driver[0],driver[1]+.786,driver[2]-.112]
    const scale=Math.max(.95,Math.min(1.045,(wheel[1]-driver[1])/.461))
    const seat=[driver[0],driver[1]-seatHeight*scale,driver[2]]
    const grip={radius:wheelRadius,reach:driver[2]-wheel[2],tilt:steering[3]}
    const key=[grip.radius,grip.reach.toFixed(4),grip.tilt].join('/')
    if(!grips.has(key)){
      const clip='motorist-'+grips.size
      grips.set(key,clip)
      for(let i=0;i<=8;i++)actors.pose(clip,figurePose({...actor,inside:true},motorist,i/8,grip))
    }
    const journey=journeys.find(j=>j.spec===spec)
    let pivot
    if(journey){
      // Seat the same chauffeur and passengers as motorTraffic. Keep the
      // steering motion independent of passengers resting on the bench.
      const chauffeur=character(journey.driver,journey.role)
      for(let i=0;i<=8;i++){
        const person=figurePose(chauffeur,motorist,i/8,grip)
        person.position.set(...seat)
        person.rotation.y=Math.PI
        person.scale.setScalar(scale)
        const face=person.children.at(-1)
        if(i===4){
          person.updateMatrix()
          pivot=neck.clone().applyMatrix4(person.matrix)
          face.applyMatrix4(person.matrix)
          face.position.sub(pivot)
          face.removeFromParent()
          actors.pose('chauffeur-head-'+id,face)
        }else face.removeFromParent()
        actors.pose('chauffeur-'+id,person)
      }
      const riders=journey.passengers.map(passenger=>character(passenger))
      if(riders.length)for(let j=0;j<16;j++){
        const party=new Group()
        riders.forEach((p,i)=>{
          const person=figurePose(p,seated,p.phase+j/16)
          const [x,y,z]=passengers.at(-1-i)
          person.position.set(x,y-.458*p.scale,z)
          person.rotation.y=Math.PI
          party.add(person)
        })
        actors.pose('occupants-'+id,party)
      }
    }
    vehicles.push({make,length,width,wheelbase,track,drive,radius,eye,tyres,steering,seat,grip:grips.get(key),neck:pivot?.toArray(),occupied:!!journey?.passengers.length})
  }
  const face=figurePose({...actor,headOnly:true},motorist,.5)
  face.position.sub(neck)
  actors.pose('motorist-head',face)
  for(const {kind,make,length,width} of teams){
    const dray=kind==='dray',cab=kind==='cart'?null:kind,setback=dray?1.94:kind==='cart'?1.71:1.48
    const m=(dray?draySeat:driverSeat(cab)).elements
    const eye=[m[14],m[13]+seatHeight+.8,setback-m[12]-.21]
    vehicles.push({make,length,width,kind,setback,eye,track:dray?1.8:1.7,wheelbase:dray?4.7:2*(setback-rearAxle(cab))})
  }
  const garage=[...world(...garagePoint(0,.84)),bearing+Math.PI+angle]
  const display=[showroom.x,heightAt(...showroom.origin)+showroom.floor,showroom.z,showroom.yaw]
  await write('motors.json',JSON.stringify({vehicles,garage,display,neck:neck.toArray(),journeys:journeys.length}))
}
