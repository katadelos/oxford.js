import {standForm} from './standForm.js'
import {fieldBark} from './treeMaterials.js'
import * as T from 'three'
import {compete,growthVariant,habits} from './stand.js'
import {recordTrees} from './groundRegion.js'
import {plantings} from './habitat.js'
import {evergreen} from './season.js'
import {heightAt} from '../terrain.js'
import {world,angle as rotation} from '../../survey/southRoads.js'
import {treeSeed} from './random.js'

export {compete}

function standMeshes(species,seed){
  const {height,map,shapes}=standForm(species,seed)
  const wood=new T.MeshLambertMaterial({color:habits[species].bark,map:fieldBark(species),vertexColors:true})
  wood.defines={TREE:1}
  const green=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map,alphaTest:.27})
  green.defines={TREE:1,CANOPY:1,LANDSCAPE_V2:1,DECIDUOUS:Number(!evergreen(species))}
  function tier(i){
    const group=new T.Group()
    group.add(new T.Mesh(shapes[i],wood),new T.Mesh(shapes[i+1],green))
    for(const mesh of group.children){
      mesh.userData.level=mesh.userData.specimenPart=true
      mesh.castShadow=mesh.receiveShadow=true
    }
    return group
  }
  return {medium:tier(0),far:tier(2),height}
}

// One recorded specimen, with the same surveyed clearance and plot mark
// as an ordinary street tree. Always supply east and south survey metres.
export function landmarkTree(scene,a,b,height,species,{worldSpace=false,spread=1}={}){
  const seed=treeSeed(a,b)
  plantStand(scene,[{a,b,height,species,spread,seed}],{worldSpace,landmark:true})
}

const shapes=new Map()
export function plantStand(scene,records,{worldSpace=false,landmark=false}={}){
  const stand=compete(records)
  recordTrees(stand,records)
  const garden=records===plantings('botanic')
  for(const stem of stand){
    const {a,b,species,seed,angle,height,lean,radius,aspect}=stem
    const h=habits[species],scale=radius/h.width
    // Keep the curated garden's originals. The rural ash and beech
    // include high woodland forks and the attrition of shaded limbs.
    const slot=(seed>>>0)%(species==='willow'?3:2)
    const variant=garden?slot:growthVariant(stem,slot)
    const key=species+variant,formSeed=1897+variant*277
    if(!shapes.has(key))shapes.set(key,standMeshes(species,formSeed))
    const form=shapes.get(key),lod=new T.LOD()
    lod.name='Tree · '+species
    lod.userData.specimen={species,seed:formSeed,id:seed,height:form.height,a,b,garden}
    const [x,z]=world(a,b),u=worldSpace?x:a,v=worldSpace?z:b
    lod.position.set(u,heightAt(x,z),v)
    lod.rotation.set(0,-angle-(worldSpace?rotation:0),-lean,'YXZ')
    lod.scale.set(scale,height,scale*aspect)
    lod.addLevel(new T.Group(),0)
    lod.addLevel(form.medium.clone(),Math.min(33,14+height*1.6),.12)
    lod.addLevel(form.far.clone(),65+height*4,.1)
    scene.add(lod)
    if(!['holly','hazel','blackthorn'].includes(species)){
      const diameter=height*(landmark?.051:h.diameter)
      scene.block(u,v,diameter,diameter,landmark)
    }
  }
  return stand
}
