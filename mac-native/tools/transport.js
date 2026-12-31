import {Group} from 'three'
import {tramBoard,transportModel,passengers,boarding,cyclist} from '../../src/activity/transport.js'
import {character,aviator} from '../../src/activity/people/palette.js'
import * as rig from '../../src/activity/people/rig.js'
import {figurePose} from './people.js'

// Keep the moving parts separate. Distances and rotations in
// StreetTransport.swift use the same +X road frame as the web model.
export function transport(actors){
  for(const tram of [true,false]){
    const {root,wheels,drive}=transportModel(tram)
    root.remove(...wheels)
    if(drive)root.remove(drive)
    wheels[0].position.setScalar(0)
    actors.pose(tram?'tram axle':'safety wheel',wheels[0])
    if(tram){
      for(let i=0;i<4;i++)actors.pose('tram board '+i,tramBoard(i))
      const seats=passengers()
      function rider({actor,seat},phase){
        const person=figurePose(actor,actor.rest,(actor.phase+phase)%1)
        person.matrix.copy(seat)
        person.matrixAutoUpdate=false
        return person
      }
      const moving=seats.filter(({actor})=>actor.rest!==rig.tramSeat)
      for(const seat of seats)if(seat.actor.rest===rig.tramSeat)root.add(rider(seat,0))
      actors.pose('tram car',root)
      // Animate the crew and the passengers turning to look down the
      // street without duplicating the body or glazing at each key.
      for(let i=0;i<16;i++){
        const crew=new Group()
        for(const seat of moving)crew.add(rider(seat,i/16))
        actors.pose('tram crew',crew)
      }
      const visitor={...character(0,aviator),patron:true}
      for(let i=0;i<16;i++)actors.pose('tram stairs',figurePose(visitor,rig.walk,i/16))
      const fare=character(149)
      for(let i=0;i<=48;i++){
        const b=boarding(i*150)
        const passenger=figurePose(fare,b.clip,b.phase%1)
        passenger.scale.setScalar(1)
        passenger.position.set(b.x,b.y,b.z)
        passenger.rotation.y=b.yaw
        actors.pose('tram passenger',passenger)
      }
    }else{
      actors.pose('safety bicycle',root)
      drive.position.setScalar(0)
      actors.pose('pedals',drive)
      for(let i=0;i<4;i++){
        const rider=cyclist(i)
        for(let j=0;j<16;j++){
          actors.pose('riding-'+i,figurePose(rider,rig.cycling,j/16))
          actors.pose('balancing-'+i,figurePose(rider,rig.balancing,j/16))
        }
      }
    }
  }
}
