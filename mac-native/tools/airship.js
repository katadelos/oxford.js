import {aerialScrew} from '../../src/activity/aerialScrew.js'
import {character,aviator} from '../../src/activity/people/palette.js'
import {controls,pilot} from '../../src/activity/people/rig.js'
import {figurePose} from './people.js'

function machine(actors){
  const {frame,card,animate}=aerialScrew()
  animate(0,0,0,0,false,4) // deform the pennant and hide the soft ground shadow
  const rotor=frame.children.find(o=>o.isGroup)
  const tail=frame.children.find(o=>o.geometry?.isPlaneGeometry||o.geometry?.type==='PlaneGeometry')
  frame.remove(rotor,tail)
  card.removeFromParent()
  actors.pose('deck',frame)
  actors.pose('sail',rotor)
}

export function airship(actors){
  machine(actors)
  for(const inside of [false,true]){
    const player={...character(0,aviator),patron:true,inside}
    const patron=figurePose(player,pilot)
    patron.rotation.y=Math.PI
    patron.position.x=controls.centre
    actors.pose(inside?'pilot POV':'pilot',patron)
  }
}
