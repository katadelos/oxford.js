import * as T from 'three'
import {conifer} from './conifers.js'
import {isConifer} from './season.js'
import {oak} from './wood.js'
import {ash} from './ash.js'
import {birch} from './birch.js'
import {beech} from './beech.js'
import {riparian} from './riparian.js'
import {broadleaf} from './broadleaf.js'

// The study and production share the full, metre-scale growth solve. Work
// about the origin so a 1 mm petiole survives the trip west to the Windrush.
export function specimen(species,seed,bark,scaffoldOnly=false){
  const tree=new T.Group(),base=new T.Vector3(),floor=()=>0
  tree.userData.scaffoldOnly=scaffoldOnly
  if(species==='oak')oak(tree,base,floor,bark,seed)
  else if(isConifer(species))conifer(tree,species,seed)
  else if(species==='birch')birch(tree,base,floor,seed,.76)
  else if(species==='beech')beech(tree,base,floor,seed)
  else if(species==='ash')ash(tree,base,floor,seed)
  else if(['alder','willow','pollard'].includes(species))riparian(tree,base,floor,seed,species)
  else broadleaf(tree,base,floor,seed,species)
  return tree
}
