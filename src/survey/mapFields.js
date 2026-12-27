import {abFields} from '../survey/abFields.js'
import {kidlingtonFields} from '../survey/kidlingtonFields.js'
import {hanboroughFields} from '../survey/hanboroughFields.js'
import {thruppFields} from '../survey/thruppFields.js'
import {valeBoundaries} from '../data/valeBoundaries.js'
import {boundaries} from '../data/fields.js'

// Map-only geography travels alongside the roof outlines. The compiled
// viewer can open a street before the first atlas request.
export const mapFields=[]
export function fieldLines(){
  return import.meta.prebuilt?mapFields:boundaries.filter(p=>p[0]>=-4100&&p[0]<=8350&&p[1]>=-5950&&p[1]<=4100).concat(valeBoundaries,thruppFields,hanboroughFields,kidlingtonFields,abFields)
}
