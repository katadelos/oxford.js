import {plotTrees} from '../../survey/oxfordWestFields.js'
import {broadleaf} from '../../landscape/trees.js'
import {parcel,clay,pasture} from '../../landscape/cover.js'
import {house,barn,rubble,stoneSlate} from './wolvercotHouses.js'
import {hedge} from './duckWest.js'

// Berkshire OS 25-inch, NLS Windrush mosaic and Kidlington inset.
// c.1910 with the Abbey. The larger stands, park and field divisions
// belong to eynshamApproach and the valley trace. Only the narrow
// fingers running south from Great Ash Hill and The Mount here.
const belts=[
  [-4677,-1781,-4647,-1670,-4604,-1584,-4618,-1558,-4650,-1602,
    -4688,-1705,-4703,-1786],
  // Plot 91 curls round the open slope of 90. Leave the short
  // intervening stretches of bare bank at the west end of the belt.
  [-4059,-1926,-4037,-1917,-4057,-1838,-4151,-1806,-4217,-1786,
    -4198,-1812,-4087,-1840],
  [-4261,-1690,-4240,-1702,-4255,-1676,-4275,-1668],
  [-4435,-1546,-4352,-1613,-4328,-1603,-4343,-1593,-4410,-1546]
]

export function wythamWoods(g){
  let seed=1910
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const floor={colour:'#596b39',height:.16}
  for(const plot of belts){
    const outline=[]
    for(let i=0;i<plot.length;i+=2)outline.push([plot[i],plot[i+1]])
    parcel(outline,floor)
  }
  // The marks give extent only. Heights and varied growth inferred.
  for(const [,a,b,h] of plotTrees(rand,belts,[]))broadleaf(g,a,b,h*.91)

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
  hedge([[-4008,-2123],[-3997,-2130]],1.17)
  house(-3645.4,-2284.9,-3634.4,-2268.7,5.7,2,4.18,rubble,stoneSlate)
  hedge([[-3649,-2271],[-3652,-2282],[-3649,-2287]],1.08)

  // Garden and isolated standards between the splay at plot 84 and
  // the back of the Abbey. Leave Great Wood to the Eynsham survey.
  for(const [a,b,h] of [
    [-3669,-2274,9],[-3656,-2285,12],[-3680,-2270,11],
    [-3664,-2224,8],[-3644,-2222,9],[-3625,-2206,8],[-3650,-2209,7],
    [-3638,-2195,10],[-3637,-2176,8],[-3653,-2173,7],
    [-3708,-2169,15],[-3693,-2140,14],[-3782,-2130,16],[-3759,-2118,12],
    [-3780,-2084,14],[-3691,-2106,13],[-3650,-2100,16],[-3741,-2119,14],
    [-3731,-2106,11],[-3651,-2082,15]
  ])broadleaf(g,a,b,h,true)
}

// Northfield Farm, OS Wytham Mill detail, plots 18–21, E447200 N209670.
// The shaded ranges flank an open court, with a second divided yard
// northwest of the house. Roofs, openings, use of each range and orchard
// species inferred by analogy with the Wytham village farms.
function northfieldFarm(g){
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
  hedge([[-3779,-3190],[-3776.6,-3172]],1.06)
  hedge([[-3776,-3167],[-3774.5,-3153],[-3756.4,-3155.4]],1.06)

  // Two opposed sheds, with a gated break on the north.
  barn(-3803,-3145,-3806,-3167,4.4,2.63)
  barn(-3794.5,-3167.7,-3793,-3155.8,8.1,3.36)
  barn(-3792.9,-3155.8,-3791.6,-3145.1,7.4,3.12,stoneSlate)
  hedge([[-3807,-3166.6],[-3800,-3167.2]],1.1)
  hedge([[-3804,-3155],[-3795,-3156]],1.1)
  hedge([[-3812,-3225],[-3808,-3176],[-3799,-3177]],1.24)

  // South-facing house, projecting ends and the four garden tree marks.
  house(-3768,-3134,-3752,-3136,9.4,1,5.45)
  barn(-3767,-3129,-3763,-3129.5,4.8,3.1,stoneSlate)
  barn(-3756,-3127,-3751,-3127.6,8,3.4,stoneSlate)
  barn(-3774,-3135,-3775,-3144,3.6,2.66)
  hedge([[-3781,-3128],[-3774,-3129]],1.08)
  hedge([[-3770,-3129],[-3764,-3129],[-3756,-3127]],1.08)
  hedge([[-3750,-3126],[-3741,-3127],[-3713,-3096]],1.08)
  hedge([[-3756,-3121],[-3756,-3092]],.94)
  for(const [a,b,h] of [[-3751,-3119,6],[-3734,-3113,5],[-3749,-3098,6],[-3722,-3099,5]])
    broadleaf(g,a,b,h,true)
}
