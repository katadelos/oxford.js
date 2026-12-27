import {streetVolumes} from '../src/survey/streetFittings.js'
import {applyFittings,fittingMask} from '../src/world/fittings.js'

// The measurements already include the grade and local decks. Save one
// bit per candidate, in survey order. A new wall, even if hidden behind
// a projecting case, changes the input to the containment pass.
export async function fittingArchive(group,western,post){
  const rows=streetVolumes(group)
  const path=western?'/west-fittings':'/fittings'
  const saved=await post(path,await crypto.subtle.digest('SHA-256',rows))
  if(saved.status===200)return applyFittings(rows,new Uint8Array(await saved.arrayBuffer()))
  const mask=fittingMask(rows)
  await post(path+'/save',mask)
  return applyFittings(rows,mask)
}
