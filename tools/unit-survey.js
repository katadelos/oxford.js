import {setUnitCompiler} from '../src/architecture/constructionUnit.js'
import {withSite} from '../src/core/site.js'
import {drawUnit,unitGround} from './unit-construction.js'
import {physicalInputs,placeUnit,finishes,packBuilding,packEntries} from './unit-products.js'
import {structuralSolids} from './transport.js'
import {mobile} from '../src/core/device.js'
import {post,write} from './city-packets.js'

export function surveyUnits(){
  const units=[],entries=[]
  setUnitCompiler((plan,build)=>{
    const unit=drawUnit(plan,build)
    withSite(null,(parent,site)=>{
      parent.add(unit.group)
      site.blocks.push(...unit.blocks)
      site.footprints.push(...unit.footprints)
    })
    units.push({...unit,plan})
  })

  function separate(){
    setUnitCompiler(null)
    for(const unit of units){
      unit.matrix=unit.group.matrixWorld.toArray()
      placeUnit(unit,unit.matrix)
      if(mobile)entries.push(...unit.doors)
    }
  }

  async function save(surfaces,doorStart){
    const tiles=[],records=[]
    for(const unit of units){
      const {matrix,plan,group,doors}=unit
      const inputs=await physicalInputs(unit)
      const first=tiles.length
      const surface=mobile?undefined:finishes(group,surfaces)
      if(!mobile)await packBuilding(group,surfaces,async tile=>{
        await write('unit-'+tiles.length)
        tiles.push(tile)
      })
      records.push({id:plan.id,matrix,inputs,surface,doors,first,count:tiles.length-first})
    }
    if(!mobile)await post('/city/units.json',JSON.stringify(tiles))
    if(!units.length)return
    const ground=unitGround(units.map(u=>u.plan))
    await post('/unit-context',JSON.stringify({records,ground,doorStart}))
  }
  return {entries,separate,save,packEntries,
    roots:()=>units.map(u=>u.group),
    walls:()=>units.map(u=>({id:u.plan.id,walls:structuralSolids([u.group])}))}
}
