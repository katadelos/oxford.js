import {farmlandV2} from '../../landscape/v2/parcels.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {fieldTrees} from '../../landscape/v2/fieldTrees.js'
import {fieldSeed} from '../../landscape/v2/fieldEcology.js'
import {radleyParcels,radleyPaths,lodgeTrees} from '../../survey/radleyLandscape.js'
import {path} from '../../landscape/cover.js'
import {workedField} from '../../landscape/v2/cultivation.js'
import {current} from '../../landscape/v2/season.js'
import {isisParcels,isisBoundaries,isisPaths} from '../../survey/isisLandscape.js'
import {southGroves} from '../../survey/oxfordSouthFields.js'

export function closeStand(g,sites){
  plantStand(g,sites.map(([a,b,height,species])=>({a,b,height,species,seed:fieldSeed(a,b,1910)})))
}

// Retain the existing village positions, heights and trunk clearances.
// Interpret the low trees behind the plots as fruit and the larger
// standards as ash, with alder by the ditch behind the General Eliott.
export function yardTrees(g,sites){
  const trees=sites.map(([a,b,height])=>({
    a,b,height,seed:fieldSeed(a,b,1910),width:height*.81,
    species:a>40&&b<2310?'alder':height<=6?'orchard':'ash'
  }))
  fieldTrees(g,trees,[],{worldSpace:false})
  for(const {a,b,height} of trees)g.block(a,b,height*.051,height*.051)
}

export function isisMeadows(g){
  farmlandV2(g,{parcels:isisParcels,boundaries:isisBoundaries,paths:isisPaths,cropAngle:-.22})
  // NLS South Hinksey, orchard 107. Two ranks taper towards the drain.
  // Fruit symbols show the spacing only. Keep the gap by the foldyard.
  closeStand(g,[
    [71,2472,4.9,'orchard'],[87,2458,5.7,'orchard'],[101,2443,5.1,'orchard'],
    [116,2429,4.3,'orchard'],[128,2412,5.8,'orchard'],[88,2484,4.7,'orchard'],
    [104,2468,4.2,'orchard'],[118,2453,5.5,'orchard'],[131,2434,5.1,'orchard'],
    [117,2474,4.5,'orchard']
  ])
  // Rough north lip where the General Eliott ditch turns east into
  // the flood meadow. Leave the yard side of the orchard dry.
  const rush={colour:'#758444',height:.12+.34*current.growth,priority:4}
  path([[117,2386],[131,2392],[145,2394],[166,2409],[181,2412]],3.6,rush)
  path([[93,2152],[138,2109],[178,2109],[201,2110]],3.1,rush)
}

export function radleyPark(g){
  farmlandV2(g,{parcels:radleyParcels,paths:radleyPaths})
  closeStand(g,lodgeTrees)
  // The same edges govern the county canopy, ground and hedge clearance.
  for(const points of southGroves)workedField({points,use:'wood',priority:-2})
  // Rough foot of the GWR bank, outside the ballast. Plot 157 is mown
  // up to the east side. The headland of 180 runs along the west.
  // Interrupt both faces at the land span, including its splayed entry.
  const verge={colour:'#798046',height:.08+.26*current.growth,priority:4}
  path([[1621,4850],[1659,5050],[1697,5250],[1715,5350],[1730,5427]],4.9,verge)
  path([[1673,5250],[1691,5350],[1706,5429]],4.3,verge)
  path([[1713,5466],[1726,5550],[1739,5650],[1750,5750],[1759,5850],[1761,5876]],5.2,verge)
}
