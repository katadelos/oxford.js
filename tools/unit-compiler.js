import {draw} from './unit-draw.js'
import {physicalInputs,placeUnit,restoreFinishes,packBuilding,packEntries} from './unit-products.js'
import {lightPlan} from '../src/lighting/night.js'
import {fixtures} from './pack-city.js'
import {structuralSolids} from './transport.js'
import {packets,resetPacket} from './city-packets.js'
import {mobile} from '../src/core/device.js'

function contents(){
  const bytes=Buffer.concat(packets.map(p=>Buffer.from(p.buffer,p.byteOffset,p.byteLength)))
  resetPacket()
  return bytes
}

export async function compile(plans,{ground,records,doorStart},save){
  const walls=[]
  const lights=lightPlan((mesh,values)=>fixtures.set(mesh,values))
  for(const plan of plans){
    const record=records.find(r=>r.id===plan.id)
    if(!record)return null
    const unit=draw(plan,ground)
    placeUnit(unit,record.matrix)
    unit.group.traverse(lights.collect)
    if(await physicalInputs(unit)!==record.inputs)return null
    const solids=structuralSolids([unit.group])
    walls.push({id:plan.id,walls:Buffer.from(solids.buffer)})
    if(mobile){
      unit.doors.forEach(({color},i)=>record.doors[i].color=color)
      continue
    }
    const surfaces=restoreFinishes(unit.group,record.surface)
    let n=0
    await packBuilding(unit.group,surfaces,tile=>{
      save('unit-'+(record.first+n++)+'.bin',contents(),tile)
    })
    if(n!==record.count)return null
  }
  if(mobile)await packEntries(records.flatMap(r=>r.doors),tile=>{
    save('doors-'+(doorStart++)+'.bin',contents(),tile)
  })
  return walls
}
