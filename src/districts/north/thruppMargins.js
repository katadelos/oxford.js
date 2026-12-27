import {run} from '../../architecture/range.js'
import {path} from '../../landscape/cover.js'
import {sedgeBank} from '../../landscape/sedges.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {fieldTrees} from '../../landscape/v2/fieldTrees.js'
import {fieldSeed} from '../../landscape/v2/fieldEcology.js'
import {habits} from '../../landscape/v2/stand.js'
import {mitres} from '../../survey/streetProfile.js'
import {thruppCut} from '../../survey/thruppCanal.js'
import {thruppRiver,nearestBank} from '../../water/valley.js'
import * as farm from '../../survey/thruppMargins.js'

// OS plots 30 and 43. The small strip of fruit is within the pasture
// at Lower Farm. The larger one at the Boat has a stone lane boundary,
// with room inside the break in the wall for a cart to turn.
const fruit=[
  [-3156,-9194,5.1],[-3148,-9189,4.2],[-3144,-9209,5],[-3134,-9205,6.3],
  [-3122,-9229,4.7],[-3112,-9225,5.6],[-3103,-9238,6.1],[-3095,-9246,4.4],
  [-2883,-9342,5.3],[-2843,-9364,4.9],
  [-2870,-9366,5.7],[-2851,-9380,4],[-2833,-9392,5.4],[-2825,-9401,5.1],
  [-2820,-9379,4.3],[-2840,-9374,4.9],[-2868,-9333,5.8],[-2889,-9354,5.6]
]

// Oxford Canal Conservation Area Appraisal (2012), §§7.16.6–7:
// the offside narrows the view on Thrupp Wide. The turn reveals the
// railway across the pasture. Interpret the contrast with short groups,
// reserving the whole reach opposite 43 for open grass and mooring.
// Locations, species and pollard ages are estimates for 1904.
const grove=[
  ['willow',-2777,-9563,11.3],['alder',-2771,-9556,9.2],['alder',-2767,-9553,7.4],
  ['alder',-2762,-9545,11.7],['willow',-2753,-9532,8.1],['alder',-2750,-9536,5.4],
  ['hazel',-2772,-9550,3.9],['blackthorn',-2768,-9547,2.8],
  ['pollard',-2969,-9192,6.4],['willow',-2972,-9186,10.9],['alder',-2975,-9179,8.3],
  // Two trained trees behind the gap in the roadside wall.
  ['orchard',-2866,-9343,4.1],['orchard',-2851,-9357,5.6]
]
const banks=[
  ['pollard',-2701,-9490,6.2],
  // Keep the railway bridge, culverts and underpass in sight.
  ['willow',-2576,-9440,8.9],['alder',-2569,-9436,10.8],['alder',-2564,-9435,6.4],
  ['pollard',-2510,-9350,7.1],['pollard',-2498,-9338,5.1],
  // The bend by Lower Farm, then a break to the path at Sparrowgap.
  ['alder',-3010,-9076,9.2],['willow',-3012,-9068,12.4],['alder',-3008,-9064,7.5],
  ['pollard',-3005,-9004,6.4],['pollard',-2997,-8986,8.1],
  ['willow',-2946,-8882,9.7],['alder',-2939,-8870,7.8]
]
// Broadleaf symbols along the old edge of parcel 23, quite distinct
// from the open hedges nearer the farm. Species and height inferred.
const quarry=[
  ['ash',-3270,-9061,13.3],['elm',-3262,-9034,14.8],['ash',-3249,-9007,10.8],
  ['oak',-3213,-8948,12.6],['ash',-3185,-8909,14.1],['elm',-3160,-8878,12.2],
  ['ash',-3142,-8849,11.6],['oak',-3124,-8821,13.4]
]

// Draw from the crest of the surveyed bank, cutting back the sedge
// at corners. Each clump has a deeper apron of rough grass on land.
// +1 on this south-to-north canal is the offside, away from the horse.
function fringe(line,side,windows){
  const offsets=mitres(line)
  const lip={colour:'#758447',height:.36,priority:4}
  const rush={colour:'#64763e',height:.52,priority:5}
  for(const [i,start,end,depth] of windows){
    function point(j,offset){
      const [x,z,w=12]=line[j],r=side*(w/2+offset)
      return [x+r*offsets[j][0],z+r*offsets[j][1]]
    }
    function reach(offset){
      const [x,z]=point(i,offset),[X,Z]=point(i+1,offset)
      return [start,end].map(t=>[x+t*(X-x),z+t*(Z-z)])
    }
    path(reach(depth/2),depth,lip)
    path(reach(.62),1.43,rush)
    const [from,to]=reach(-.23),f=run(...from,...to)
    sedgeBank(f,nearestBank(...f.point(0,0)).y,0,-f.w/2,f.w/2)
  }
}

function stock([species,a,b,height]){
  const width=2*height*habits[species].width
  return {species,a,b,height,width,seed:fieldSeed(a,b,1904)}
}

export function thruppTrees(g,rows,neighbours=[]){
  const records=rows.map(stock)
  for(const {a,b,height,species} of records){
    const d=height*habits[species].diameter
    g.block(a,b,d,d,false)
  }
  fieldTrees(g,records,neighbours,{worldSpace:false})
}

export function thruppMargins(g){
  farmlandV2(g,farm)
  const close=grove.map(stock)
  plantStand(g,close)
  thruppTrees(g,[...banks,...quarry,...fruit.map(([a,b,h])=>['orchard',a,b,h])],close)

  fringe(thruppCut,1,[
    [1,.12,.54,3.1],[5,.58,.96,2.1],[6,.31,.76,4.3],[7,.06,.21,2.7],
    [8,.18,.86,4.8],[9,.08,.37,2.3],[11,.31,.82,2.8],[12,.03,.93,2.2],
    [14,.19,.37,1.6],[17,.65,.92,2.3],[19,.14,.32,1.8],
    [27,.27,.49,1.9],[28,.11,.78,3.1],[29,.05,.32,2.6],[31,.37,.74,2.3],[33,.12,.53,2.1]
  ])
  fringe(thruppRiver,1,[[11,.22,.83,2.4],[18,.13,.72,4.1],[19,.37,.92,3.2],[23,.06,.82,4]])
  fringe(thruppRiver,-1,[[5,.03,.67,3.6],[10,.18,.94,3.8],[16,.39,.96,2.7],[17,.06,.79,4.1]])
}
