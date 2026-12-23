import {workshop} from './scene.js'
import {siteBlocks} from './site.js'
import {yardBlocks} from '../districts/west.js'
import {southBlocks} from '../districts/south.js'
import {duckRoadEnds} from '../districts/north/duckRoad.js'
import {millLevels,duckSpans} from '../districts/north/ducklington.js'
import {coggesSpans} from '../districts/north/coggesRiver.js'
import {witneyEnds} from '../districts/north/witneyBridge.js'
import {crawleyEnds} from '../districts/north/crawleyMill.js'
import {aristotleEnds} from '../districts/north/aristotle.js'
import {hayfieldEnds} from '../districts/north/hayfieldCanal.js'
import {thruppEnds,sparrowgapBanks} from '../districts/north/thruppBridge.js'
import {cherwellDecks} from '../districts/east/magdalenLandscape.js'
import {plainCrossings} from '../districts/east/plainWest.js'
import {broadLevels} from '../districts/radcliffe/radcliffeBroad.js'
import {parksDecks} from '../university/universityParks.js'
import {libraryBlocks,librarySteps,libraryAisles} from '../university/libraryPlan.js'
import {theatreDecks,deck} from '../university/sheldonianPlan.js'
import {doorLayout,registerDoor} from '../activity/doors.js'
import {cow} from '../activity/cattle.js'

// The compiler builds both regions into shared collision indexes. Give
// each archive its own rows so either region can be installed first.
const captured=new WeakMap()
function additions(rows){
  const start=captured.get(rows)??0
  captured.set(rows,rows.length)
  return rows.slice(start)
}

export function captureCity(builder,group,western,recordProgram){
  // Animals are animated actors. Store the herd in its survey frame and
  // keep their mutable vertex buffers out of the static street archive.
  const cattle=[]
  group.traverse(node=>{if(node.userData.cow)cattle.push(node)})
  if(cattle.length)recordProgram?.(cattle[0])
  for(const animal of cattle){
    const herd=animal.parent.userData.herd??=[]
    herd.push(animal.userData.cow)
    animal.removeFromParent()
  }
  const state={
    blocks:additions(builder.blocks),yards:additions(yardBlocks),sites:additions(siteBlocks),
    doors:doorLayout(group)
  }
  if(western)return {
    ...state,duckRoadEnds,witneyEnds,crawleyEnds,
    duckMill:[millLevels.sill,...millLevels.landing],duckSpans:duckSpans.map(p=>p.ends),
    cogges:coggesSpans.map(({west,east})=>[west,east])
  }
  return {
    ...state,southBlocks,broadLevels,parksDecks,
    aristotleEnds,hayfieldEnds,thruppEnds,sparrowgapBanks,cherwellDecks,plainCrossings,
    libraryBlocks,librarySteps,theatreDecks
  }
}

export function* restoreCity(builder,group,state,western){
  // The original arrays are shared with the workshop queries. Keep
  // later dynamic obstacles independent of the worker's static grids.
  const lists=[[builder.blocks,state.blocks],[yardBlocks,state.yards],[siteBlocks,state.sites]]
  if(!western)lists.push([southBlocks,state.southBlocks])
  for(const [target,table] of lists){
    if(table.values.length)(target.survey??=[]).push(table)
  }
  for(let i=0;i<state.doors.length;i++){
    registerDoor(group,state.doors[i])
    if(i%512===511)yield
  }
  if(western){
    duckRoadEnds.push(...state.duckRoadEnds)
    witneyEnds.splice(0,2,...state.witneyEnds)
    crawleyEnds.splice(0,2,...state.crawleyEnds)
    const [sill,left,right]=state.duckMill
    millLevels.sill=sill
    millLevels.landing=[left,right]
    for(const [i,span] of duckSpans.entries())span.ends=state.duckSpans[i]
    for(const [i,span] of coggesSpans.entries()){
      const [west,east]=state.cogges[i]
      span.west=west
      span.east=east
    }
    return
  }
  broadLevels.push(...state.broadLevels)
  parksDecks.push(...state.parksDecks)
  aristotleEnds.push(...state.aristotleEnds)
  hayfieldEnds.push(...state.hayfieldEnds)
  thruppEnds.splice(0,2,...state.thruppEnds)
  sparrowgapBanks.splice(0,2,...state.sparrowgapBanks)
  cherwellDecks.push(...state.cherwellDecks)
  plainCrossings.splice(0,plainCrossings.length,...state.plainCrossings)
  librarySteps.push(...state.librarySteps)
  libraryAisles(workshop(group,true,{blocks:state.libraryBlocks}))
  for(const [points,y] of state.theatreDecks)deck(points,y)
}

export function* restoreHerds(group){
  const pastures=[]
  group.traverse(node=>{if(node.userData.herd)pastures.push(node)})
  for(const parent of pastures){
    const animals=workshop(parent)
    for(const [x,z,yaw,seed,phase] of parent.userData.herd){
      cow(animals,x,z,yaw,seed,phase??undefined)
      yield
    }
    delete parent.userData.herd
  }
}
