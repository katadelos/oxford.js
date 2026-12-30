import * as T from 'three'
import {aerialScrew,deckHeight,topSpeed} from '../../src/activity/aerialScrew.js'
import {airship as tour} from '../../src/viewer/airship.js'
import {character,aviator} from '../../src/activity/people/palette.js'
import {controls,pilot,idle} from '../../src/activity/people/rig.js'
import {angle} from '../../src/survey/southRoads.js'
import {figurePose} from './people.js'

function machine(actors){
  const {frame,card,animate}=aerialScrew()
  animate(0,0,0,0,false,4) // deform the pennant and hide the soft ground shadow
  const rotor=frame.children.find(o=>o.isGroup)
  const tail=frame.children.find(o=>o.geometry?.isPlaneGeometry||o.geometry?.type==='PlaneGeometry')
  const bowl=card.getWorldPosition(new T.Vector3())
  const dial=card.getWorldQuaternion(new T.Quaternion())
  const pennant=tail.position.toArray()
  frame.remove(rotor,tail)
  card.removeFromParent()
  tail.position.setScalar(0)
  actors.pose('deck',frame)
  actors.pose('sail',rotor)
  actors.pose('pennant',tail)
  card.position.setScalar(0)
  card.quaternion.identity()
  actors.pose('compass',card)
  return {deckHeight,topSpeed,angle,pennant,bowl:bowl.toArray(),dial:dial.toArray(),
    eye:[controls.centre,1.59,-.173]}
}

// Run the viewer's own Mayfly tour once. Record the moving keel, not the
// camera, so a passenger can still look around and change seats at any time.
function mayfly(actors){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera()
  const buttons=['shipView','tour'].map(id=>{
    const button=document.createElement('button')
    button.id=id
    document.body.append(button)
    return button
  })
  const ship=tour(scene,camera),[hull,moor]=scene.children[0].children
  const seat=new T.Vector3()
  ship.enter()
  ship.ride(seat,{ride(){}})
  hull.worldToLocal(seat)
  const posts=moor.position.toArray(),berth=moor.rotation.y
  const rig=moor.children.find(o=>o.isGroup)
  rig.children.find(o=>o.material.transparent).visible=false
  // One eighth keeps the 156 m envelope and the meadow anchors inside
  // the signed 16-bit actor coordinates. Draw them at their full scale.
  const scale=8
  const ties=rig.clone()
  ties.scale.setScalar(1/scale)
  actors.pose('guy ropes',ties)
  const course=[],interval=.125
  ship.fly()
  ship.step(0)
  while(ship.motion){
    course.push({point:hull.position.toArray(),attitude:hull.quaternion.toArray()})
    ship.step(interval)
  }
  for(const button of buttons)button.remove()
  const hubs=hull.children.filter(o=>o.isGroup)
  const screws=hubs.map((hub,i)=>{
    hub.removeFromParent()
    const pivot=hub.position.toArray()
    hub.position.setScalar(0)
    hub.quaternion.identity()
    actors.pose('propeller'+i,hub)
    return pivot
  })
  rig.removeFromParent()
  for(const part of [moor,hull]){
    part.removeFromParent()
    part.position.setScalar(0)
    part.quaternion.identity()
    part.scale.setScalar(1/scale)
  }
  actors.pose('mooring',moor)
  actors.pose('mayfly',hull)
  return {scale,posts,berth,seat:seat.toArray(),screws,course,interval}
}

export async function airship(actors,write){
  for(const inside of [false,true]){
    const player={...character(0,aviator),patron:true,inside}
    const patron=figurePose(player,pilot)
    patron.rotation.y=Math.PI
    patron.position.x=controls.centre
    actors.pose(inside?'pilot POV':'pilot',patron)
    actors.pose(inside?'passenger POV':'passenger',figurePose(player,idle))
  }
  await write('airship.json',JSON.stringify({...machine(actors),...mayfly(actors)}))
}
