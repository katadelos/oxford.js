import {batchFor,placementColumns} from '../world/placements.js'
import {heightAt} from '../landscape/terrain.js'
import {walkingLevel} from './levels.js'
import {fittingSurvey,fittingMask,applyFittings} from '../world/fittings.js'

// Read the foot of the actual shop case, lamp, rail or return. A survey
// outline can bridge an entrance, and often stops at the parent wall.
// Measure before lighting, LOD selection and streamed partitioning.
export function streetVolumes(scene){
  const matrix=new Float64Array(12),volumes=fittingSurvey(heightAt,walkingLevel(()=>0))
  function visit(o){
    const data=o.userData
    if(!data.levels||data.plant||data.field)return
    const batch=batchFor(o)
    if(!batch)return
    volumes.measure(placementColumns(batch,o.matrixWorld.elements,matrix),batch.count,data.level,batch.round)
  }
  for(const group of Array.isArray(scene)?scene:[scene]){
    group.updateWorldMatrix(true,true)
    group.traverse(visit)
  }
  return volumes.finish()
}

export function streetFittings(scene,rawRows=false){
  const rows=streetVolumes(scene)
  return rawRows?rows:applyFittings(rows,fittingMask(rows))
}
