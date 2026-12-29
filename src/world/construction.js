// The source viewer and the archive compiler share the same physical
// resolution pass. Staging changes the yield points, never the order of
// tracing footprints, recording fittings and building the street plan.
import {gradeTerrain} from '../landscape/terrain.js'
import {gradeDuckRoad} from '../districts/north/duckRoadLevels.js'
import {gradeMarket} from '../districts/north/witneyHillLevels.js'
import {gradeWitneyStation} from '../districts/north/witneyStation.js'
import {gradeBridge} from '../districts/north/witneyBridgeLevels.js'
import {traceBuildings,streets} from '../survey/plan.js'
import {plotscapeSteps} from '../survey/plotscape.js'
import {streetFittings} from '../survey/streetFittings.js'
export {architecture,centre,gradeOxford,westSteps,outskirts,southSteps,northOxfordSteps} from './oxford.js'
import {fieldSurvey,planFields,fieldBatches} from '../landscape/fields.js'
import {fieldMargins} from '../landscape/v2/fieldMasks.js'
import {drawFields} from '../landscape/drawFields.js'
export {drawFields,fieldSurvey}
export {buildWindrush} from '../districts/windrush.js'

export function gradeWindrush(){
  gradeMarket(gradeTerrain)
  gradeBridge(gradeTerrain)
  gradeWitneyStation()
  gradeDuckRoad(gradeTerrain)
}

export function* resolveStreets(scene,builder,western,previous,physical){
  traceBuildings(scene,builder.footprints)
  if(!physical?.readPlan)
    builder.blocks.fittings=import.meta.worldCompiler?(yield physical.fittings):streetFittings(scene)
  return yield* plotscapeSteps(scene,western,previous,builder.blocks,undefined,physical?.readPlan)
}

// A staged Oxford start already includes the full street plan. Only
// the new buildings need recording when the outskirts become visible.
export function traceOutskirts(scene,builder){
  traceBuildings(scene,builder.footprints)
}

export function* farmland(scene,clear,western=false){
  const tiles=fieldBatches()
  const sheets=fieldSurvey(western)
  yield* planFields(western,fieldMargins(streets),clear,sheets,tiles)
  yield* drawFields(scene,tiles,sheets)
}
