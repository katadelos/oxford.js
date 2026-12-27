import {plotTrees} from '../../survey/oxfordWestFields.js'
import {belts} from '../../survey/wythamLandscape.js'
import {northfieldPlan,northfieldEdges,estateEdges} from '../../survey/wythamRides.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {random} from '../../landscape/v2/wood.js'
import {estateTrees,wythamRide} from './wythamRide.js'
import {parcel,clay,pasture} from '../../landscape/cover.js'
import {house,barn,rubble,stoneSlate} from './wolvercotHouses.js'

// Berkshire OS 25-inch, c.1910. The main wood and its open ground
// come through eynshamTrees. Retain the four narrow belts on the
// district's own survey, including the existing individual obstacles.
export function wythamWoods(g){
  const rand=random(1910)
  for(const plot of belts){
    const outline=[]
    for(let i=0;i<plot.length;i+=2)outline.push([plot[i],plot[i+1]])
    parcel(outline,{colour:'#667344',height:.16})
    const trees=[]
    for(const [,a,b,h] of plotTrees(rand,[plot],[]))
      trees.push([a,b,h*.91,h>15?'beech':h>12?'ash':'birch'])
    estateTrees(g,trees)
  }
  wythamRide(g)
  northfieldFarm(g)
  estateLane(g)
}

// The Mount, OS 25-inch SP 46–47 08. The hatched ranges labelled
// Kennels enclose a tiny court on the uphill side of the lane.
// Interpret the building at BM 218.4 as two cottages, as yet without
// a dated elevation. Roof treatment and internal division inferred.
function estateLane(g){
  parcel([[-4016,-2132],[-4003,-2141],[-3995,-2131],[-4008,-2121]],clay)
  barn(-4015,-2132,-4004,-2140,3.67,2.67,stoneSlate)
  barn(-4008,-2123,-4015,-2132,4.7,2.44)
  laidHedge(g,estateEdges[0],1.17,{management:'laid'})
  house(-3645.4,-2284.9,-3634.4,-2268.7,5.7,2,4.18,rubble,stoneSlate)
  laidHedge(g,estateEdges[1],1.08,{management:'trimmed',width:.82})

  // Garden and isolated standards between the splay at plot 84 and
  // the back of the Abbey. Leave Great Wood to the Eynsham survey.
  estateTrees(g,[
    [-3669,-2274,9],[-3656,-2285,12],[-3680,-2270,11],
    [-3664,-2224,8],[-3644,-2222,9],[-3625,-2206,8],[-3650,-2209,7],
    [-3638,-2195,10],[-3637,-2176,8],[-3653,-2173,7],
    [-3708,-2169,15],[-3693,-2140,14],[-3782,-2130,16],[-3759,-2118,12],
    [-3780,-2084,14],[-3691,-2106,13],[-3650,-2100,16],[-3741,-2119,14],
    [-3731,-2106,11],[-3651,-2082,15]
  ].map(([a,b,h])=>[a,b,h,h>13?'oak':h<9?'maple':'elm']))
}

// Northfield Farm, OS Wytham Mill detail, plots 18–21, E447200 N209670.
// The shaded ranges flank an open court, with a second divided yard
// northwest of the house. Roofs, openings, use of each range and orchard
// species inferred by analogy with the Wytham village farms.
function northfieldFarm(g){
  farmlandV2(g,northfieldPlan)
  parcel([[-3807,-3191],[-3758,-3199],[-3750,-3146],[-3804,-3145]],clay)
  parcel([[-3781,-3128],[-3740,-3127],[-3708,-3092],[-3778,-3090]],pasture)

  // Threshing barn between two lower wings, long narrow eastern return.
  barn(-3782,-3190.8,-3764,-3192.9,9.7,4.35,stoneSlate)
  barn(-3774,-3189.8,-3768,-3190.5,1.93,3.64,stoneSlate)
  barn(-3795.4,-3191.3,-3782,-3192.9,5.35,3.1)
  barn(-3764,-3194.6,-3754,-3195.9,7.26,3.12)
  barn(-3787,-3175,-3789,-3191,7.4,3.28,stoneSlate)
  barn(-3761,-3191,-3758,-3168,5.15,2.85)
  barn(-3758,-3168,-3756.4,-3155.4,5.55,3.18)
  for(const {points,height,management} of northfieldEdges)
    laidHedge(g,points,height,{management,width:.82,brush:-1})

  // Two opposed sheds, with a gated break on the north.
  barn(-3803,-3145,-3806,-3167,4.4,2.63)
  barn(-3794.5,-3167.7,-3793,-3155.8,8.1,3.36)
  barn(-3792.9,-3155.8,-3791.6,-3145.1,7.4,3.12,stoneSlate)

  // South-facing house, projecting ends and the four garden tree marks.
  house(-3768,-3134,-3752,-3136,9.4,1,5.45)
  barn(-3767,-3129,-3763,-3129.5,4.8,3.1,stoneSlate)
  barn(-3756,-3127,-3751,-3127.6,8,3.4,stoneSlate)
  barn(-3774,-3135,-3775,-3144,3.6,2.66)
  plantStand(g,[[-3751,-3119,6],[-3734,-3113,5],[-3749,-3098,6],[-3722,-3099,5]]
    .map(([a,b,height],i)=>({a,b,height,species:'orchard',seed:209670+i})))
}
