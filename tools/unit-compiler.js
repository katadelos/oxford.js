import {OutsideSurvey} from './unit-terrain.js'
import {draw} from './unit-draw.js'
import {placeDistrict,unpack} from './house-plans.js'
import {physicalInputs,placeUnit,restoreFinishes,buildingLayout,packBuilding,packEntries} from './unit-products.js'
import {lightPlan} from '../src/lighting/night.js'
import {fixtures} from './pack-city.js'
import {structuralSolids} from './transport.js'
import {packets,resetPacket} from './city-packets.js'

const surveying=import.meta.surveyCompiler

function contents(){
  const bytes=Buffer.concat(packets.map(p=>Buffer.from(p.buffer,p.byteOffset,p.byteLength)))
  resetPacket()
  return bytes
}

export async function compile(plans,context,save){
  try{return await build(plans,context,save)}
  catch(error){
    if(error instanceof OutsideSurvey)return null
    throw error
  }
}

async function build(plans,{ground,records,doorStart},save){
  const walls=[]
  const lights=lightPlan((mesh,values)=>fixtures.set(mesh,values))
  for(const plan of plans){
    const record=records.find(r=>r.id===plan.id)
    if(!record)return null
    const drawing=plan.bytes&&unpack(plan.bytes).get(plan.district)
    const unit=draw(plan,record.ground??ground,drawing&&((s)=>placeDistrict(s,drawing)))
    placeUnit(unit,record.matrix)
    unit.group.traverse(lights.collect)
    if(await physicalInputs(unit)!==record.inputs)return null
    const solids=structuralSolids([unit.group])
    walls.push({id:plan.id,walls:Buffer.from(solids.buffer)})
    if(surveying){
      unit.doors.forEach(({color},i)=>record.doors[i].color=color)
      continue
    }
    const surfaces=restoreFinishes(unit.group,record.surface)
    let n=0
    await packBuilding(buildingLayout(unit),surfaces,tile=>{
      save('unit-'+(record.first+n++)+'.bin',contents(),tile)
    })
    if(n!==record.count)return null
  }
  // Independent workers only measure their own hinges. The caller merges
  // the colours in survey order before writing the shared door pages.
  if(surveying&&doorStart!==undefined)await packEntries(records.flatMap(r=>r.doors),tile=>{
    save('doors-'+(doorStart++)+'.bin',contents(),tile)
  })
  return walls
}
