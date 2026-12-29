import {southBlocks} from '../world/obstacles.js'
import {deckLevel} from '../survey/folly.js'
import {pembroke} from '../colleges/pembroke.js'
import {merton} from '../colleges/merton.js'
import {barges} from '../water/barges.js'
import * as T from 'three'
import {workshop} from '../core/scene.js'
import {meadowBuilding} from '../colleges/meadowBuilding.js'
import {tom} from '../colleges/tom.js'
import {cathedral} from '../colleges/cathedral.js'
import {aldates} from './central/aldates.js'
import {townHall} from './central/townHall.js'
import {angle,world} from '../survey/southRoads.js'
import {meadow} from '../landscape/meadow.js'

const group=new T.Group(),moorings=new T.Group()
for(const g of [group,moorings]){
  g.rotation.y=-angle
  const [x,z]=world(0,0)
  g.position.set(x,0,z)
}
moorings.position.y=deckLevel
const builder=workshop(group,false,{blocks:southBlocks}),boats=workshop(moorings,true)
export function south(scene){
  for(const _ of southSteps(scene)){}
}
export function* southSteps(scene){
  aldates(builder);yield
  townHall(builder);yield
  pembroke(builder);yield
  tom(builder);yield
  meadowBuilding(builder);yield
  cathedral(builder);yield
  merton(builder);yield
  meadow(builder);yield
  barges(boats);yield
  yield* builder.finishSteps()
  yield* boats.finishSteps()
  group.traverse(o=>o.userData.surveyed=true)
  group.userData.footprints=builder.footprints
  // The barges use the same packed instance transforms as
  // the streets. Include them in the district's shader and culling pass
  // even when the river was loaded earlier on a Windrush start.
  scene.add(group,moorings)
}
