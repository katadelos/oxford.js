// Export the coachwork once. Keep each wheel about its own kingpin, so the
// native axle solver can steer and roll it without a mesh per animation key.
import {morris} from '../../src/activity/bullnose.js'
import {Group} from 'three'
import {journeys} from '../../src/activity/motorRoutes.js'
import {motorCentre,motorClearance,motorSeat,passengerSeat} from '../../src/activity/motorSeats.js'
import {teams,teamDimensions} from '../../src/viewer/horseTeam.js'
import {character,aviator} from '../../src/activity/people/palette.js'
import {head,motorist,seated,signalRight,signalLeft,changeGear,motorBrace} from '../../src/activity/people/rig.js'
import {figurePoint,figurePose} from './people.js'

const models=[morris,...journeys.map(j=>j.spec).sort((a,b)=>a.make.localeCompare(b.make))]
// SimulationDisplay blends from the current grip into one free arm.
// Keep three steering keys per gesture for the hand left on the wheel.
const hands=[motorist,signalRight,signalLeft,changeGear,motorBrace].flatMap(clip=>{
  const steps=clip===motorist?8:2
  return Array.from({length:steps+1},(_,i)=>[clip,i/steps])
})

export async function motors(actors,write){
  const vehicles=[]
  const neck=figurePoint(head,[0,1.493,.023],motorist,.5)
  const actor={...character(0,aviator),patron:true}
  const grips=new Map()
  for(const [id,spec] of models.entries()){
    const model=spec.build()
    const {group,wheel,track,passengers,rim,pin,pivots}=model
    const {length,width,radius,make,drive,wheelbase}=spec
    // Split the rim at its actual column head. Leave the column, dash
    // and instruments in the coachwork. The small Renault has a much
    // steeper column than the Morris.
    const steering=[...wheel,rim.rotation.x]
    rim.removeFromParent()
    rim.position.setScalar(0)
    rim.rotation.set(0,0,0)
    actors.pose('handwheel-'+id,rim)
    const tyres=[]
    for(const [i,p] of pivots.entries()){
      tyres.push(p.position.toArray())
      p.removeFromParent()
      p.position.setScalar(0)
      actors.pose('tyre-'+id+'-'+i,p)
    }
    actors.pose('motor-'+id,group)
    const driving=motorSeat(model)
    const {scale,seat}=driving
    const grip={radius:driving.radius,reach:driving.reach,tilt:steering[3]}
    const key=[grip.radius,grip.reach.toFixed(4),grip.tilt].join('/')
    if(!grips.has(key)){
      const clip='motorist-'+grips.size
      grips.set(key,clip)
      for(const [gesture,t] of hands)actors.pose(clip,figurePose({...actor,inside:true},gesture,t,grip))
    }
    const journey=journeys.find(j=>j.spec===spec)
    let pivot
    if(journey){
      // Seat the same chauffeur and passengers as motorTraffic. Keep the
      // steering motion independent of passengers resting on the bench.
      const chauffeur=character(journey.driver,journey.role)
      for(const [gesture,t] of hands){
        const person=figurePose(chauffeur,gesture,t,grip)
        person.position.set(...seat)
        person.rotation.y=Math.PI
        person.scale.setScalar(scale)
        const face=person.children.at(-1)
        if(gesture===motorist&&t===.5){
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
          person.position.set(...passengerSeat(passengers,i,p))
          person.rotation.y=Math.PI
          party.add(person)
        })
        actors.pose('occupants-'+id,party)
      }
    }
    vehicles.push({make,length,width,wheelbase,track,drive,radius,pin,tyres,steering,seat,grip:grips.get(key),neck:pivot?.toArray(),occupied:!!journey?.passengers.length})
  }
  const face=figurePose({...actor,headOnly:true},motorist,.5)
  face.position.sub(neck)
  actors.pose('motorist-head',face)
  for(const {kind,make,length,width} of teams){
    const {setback,track,wheelbase}=teamDimensions(kind)
    vehicles.push({make,length,width,kind,setback,track,wheelbase})
  }
  await write('motors.json',JSON.stringify({vehicles,neck:neck.toArray(),centre:motorCentre,clearance:motorClearance}))
}
