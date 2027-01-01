import {fieldSurvey} from '../world/construction.js'
import {mapFields} from './plan.js'

// Map-only geography travels alongside the roof outlines. The compiled
// viewer can open a street before the first atlas request.
export function fieldLines(){
  // The western pass reserves hand-traced approaches at the join.
  // Draw them once on the sheet which actually plants them.
  return import.meta.prebuilt?mapFields:
    [...fieldSurvey(false),...fieldSurvey(true)].flatMap(sheet=>sheet.reserve?[]:sheet.lines)
}
