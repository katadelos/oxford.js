import {stock} from './construction-forms.js'
import {compileRoadPlan,installRoadPlan} from '../src/landscape/roadPlan.js'
import {post} from './city-packets.js'

// Resolve priorities and overlaps once. The drawing pass consumes the
// survey's exact cuts. The persistent cache stores only local owner slots
// so inserting a road elsewhere cannot renumber the faces of a junction.
export async function streetCuts(surveying){
  if(!surveying){
    const data=await (await post('/plan/junctions')).arrayBuffer()
    installRoadPlan(new Int32Array(data))
    return
  }
  const cache=await stock(post,'/junctions')
  const plan=compileRoadPlan((tile,draw)=>{
    const owners=[],inputs=[tile.x,tile.z]
    for(const {owner,poly} of tile.parts){
      owners.push(owner.id)
      inputs.push(owner.priority,owner.width??NaN,poly.length)
      for(const [x,z] of poly)inputs.push(x,z)
    }
    const key=globalThis.packetDigest().update(new Float64Array(inputs)).digest('hex')
    const result=cache.get('junction',key,draw)
    return {result,owners}
  })
  await post('/junctions/plan',plan)
  await cache.finish('Street junction tiles',true)
}
