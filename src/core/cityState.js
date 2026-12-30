import {workshop} from './scene.js'
import {siteBlocks,yardBlocks,southBlocks} from '../world/obstacles.js'
import {captureLevels,restoreLevels} from '../survey/levelState.js'
import {cow} from '../activity/cattle.js'
import {fieldCircuit} from '../activity/herd.js'
import {herdCoats} from '../activity/bovine.js'

// The compiler builds both regions into shared collision indexes. Give
// each archive its own rows so either region can be installed first.
const captured=new WeakMap()
function additions(rows){
  const start=captured.get(rows)??0
  captured.set(rows,rows.length)
  return rows.slice(start)
}

export function detachHerds(group,recordProgram){
  // Animals are animated actors. Store the herd in its survey frame and
  // keep their mutable vertex buffers out of the static street archive.
  const cattle=[]
  group.traverse(node=>{if(node.userData.cow)cattle.push(node)})
  if(cattle.length)recordProgram?.(cattle[0])
  const rows=cattle.map(animal=>animal.userData.cow)
  for(const row of rows)row[5]??=fieldCircuit(row,rows)
  for(const animal of cattle){
    const herd=animal.parent.userData.herd??=[]
    herd.push(animal.userData.cow)
    animal.removeFromParent()
  }
  return rows
}

export function captureCity(builder,western){
  const state={
    blocks:additions(builder.blocks),yards:additions(yardBlocks),sites:additions(siteBlocks)
  }
  if(!western)state.southBlocks=southBlocks
  return Object.assign(state,captureLevels(western))
}

export function restoreCity(builder,group,state,western){
  // The original arrays are shared with the workshop queries. Keep
  // later dynamic obstacles independent of the worker's static grids.
  const lists=[[builder.blocks,state.blocks],[yardBlocks,state.yards],[siteBlocks,state.sites]]
  if(!western)lists.push([southBlocks,state.southBlocks])
  for(const [target,table] of lists){
    if(table?.values.length)(target.survey??=[]).push(table)
  }
  restoreLevels(state,western,blocks=>workshop(group,true,{blocks}))
}

export function* restoreHerds(group){
  const pastures=[]
  group.traverse(node=>{if(node.userData.herd)pastures.push(node)})
  if(!pastures.length)return
  yield herdCoats.acquire()
  group.userData.assets.push(herdCoats)
  for(const parent of pastures){
    const animals=workshop(parent)
    for(const [x,z,yaw,seed,phase,route] of parent.userData.herd){
      cow(animals,x,z,yaw,seed,phase??undefined,route)
      yield
    }
    delete parent.userData.herd
  }
}
