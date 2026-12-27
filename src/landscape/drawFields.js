import {fieldTrees} from './v2/fieldTrees.js'
import {fieldHedges} from './v2/fieldHedges.js'
import {enclosures} from './v2/fieldMap.js'

// Enclosure paint and crown geometry follow the current ground even on
// a planting plan hit. The two colour sheets supply their own fills.
export function* drawFields(scene,tiles,sheets){
  for(const {lines,reserve,enclose=true} of sheets){
    if(!reserve&&enclose)enclosures(lines)
    yield
  }
  for(const [key,runs] of tiles.hedges){
    fieldHedges(scene,runs)
    tiles.hedges.delete(key)
    yield
  }
  for(const [key,{trees,neighbours}] of tiles.groves){
    if(trees.length)fieldTrees(scene,trees,neighbours)
    tiles.groves.delete(key)
    yield
  }
}
