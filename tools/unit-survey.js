import {measureRoofs,roofSurvey} from './roof-survey.js'
import {Group} from 'three'
import {lightPlan} from '../src/lighting/night.js'
import {fixtures} from './pack-city.js'
import {setUnitCompiler} from '../src/architecture/constructionUnit.js'
import {withSite} from '../src/core/site.js'
import {drawUnit,unitGround} from './unit-construction.js'
import {physicalInputs,placeUnit,finishes,buildingLayout,packBuilding,packEntries} from './unit-products.js'
import {structuralSolids} from './transport.js'
import {post,write,finishWrites} from './city-packets.js'

const surveying=import.meta.surveyCompiler

export function surveyUnits(){
  const units=[],entries=[]
  setUnitCompiler((plan,build,district)=>{
    // The shared workshop cuts openings and resolves containment across
    // property lines in author order. Its survey is authoritative. Keep
    // an isolated copy of just these districts to map later material edits.
    const shared=surveying&&district
    const unit=drawUnit(plan,build,shared?null:district)
    if(shared){
      build(plan,district)
      unit.frame=new Group()
      district.add(unit.frame)
    }else if(district)district.add(unit.group)
    else withSite(null,(parent,site)=>{
      parent.add(unit.group)
      site.blocks.push(...unit.blocks)
      site.footprints.push(...unit.footprints)
    })
    units.push(unit)
  })

  function separate(){
    setUnitCompiler(null)
    const local=surveying&&lightPlan((mesh,values)=>fixtures.set(mesh,values))
    for(const unit of units){
      unit.matrix=(unit.frame??unit.group).matrixWorld.toArray()
      placeUnit(unit,unit.matrix)
      if(unit.frame)unit.group.traverse(local.collect)
      if(surveying)entries.push(...unit.doors)
    }
  }

  // Append the independent buildings after the street roofs, in exactly
  // the shell order used for their packets. Compression can start as soon
  // as these last bounds are known.
  function skyline(){
    for(const unit of units){
      const layout=unit.layout=buildingLayout(unit)
      for(const items of layout.shell.values())measureRoofs(items,layout.root)
    }
    return roofSurvey()
  }

  async function save(surfaces,doorStart,prepared){
    const tiles=[],records=[]
    for(const unit of units){
      const {matrix,plan,group,doors}=unit
      const inputs=await physicalInputs(unit)
      const first=tiles.length
      const surface=surveying?undefined:finishes(group,surfaces)
      if(!surveying)await packBuilding(unit.layout,surfaces,async tile=>{
        await write('unit-'+tiles.length)
        tiles.push(tile)
      },prepared)
      const ground=unit.district?unitGround([],unit.anchors):undefined
      records.push({id:plan.id,matrix,inputs,surface,doors,first,count:tiles.length-first,ground})
    }
    if(!surveying){
      await finishWrites()
      await post('/city/units.json',JSON.stringify(tiles))
    }
    if(!units.length)return
    const ground=unitGround(units.filter(u=>!u.district).map(u=>u.plan))
    await post('/unit-context',JSON.stringify({records,ground,doorStart}))
  }
  // Move each independently coloured hinge to the unit door pages once.
  function sharedDoors(doors){
    const claims=new Map()
    const key=d=>[d.x,d.y,d.z,d.s,d.c,d.w,d.h].join(',')
    for(const unit of units)if(unit.frame)for(const door of unit.doors){
      const k=key(door)
      claims.set(k,(claims.get(k)??0)+1)
    }
    const remaining=doors.filter(d=>{
      const k=key(d),count=claims.get(k)
      if(!count)return true
      if(count===1)claims.delete(k)
      else claims.set(k,count-1)
      return false
    })
    if(claims.size)throw Error('District doors disagree with the street survey: '+claims.size)
    return remaining
  }
  return {entries,separate,skyline,save,packEntries,sharedDoors,
    roots:()=>units.map(u=>u.group),
    walls:()=>units.map(u=>({id:u.plan.id,shared:!!u.frame,walls:structuralSolids([u.group])}))}
}
