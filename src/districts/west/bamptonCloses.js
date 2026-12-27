import {farmlandV2} from '../../landscape/v2/parcels.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {fieldTrees} from '../../landscape/v2/fieldTrees.js'
import {current} from '../../landscape/v2/season.js'
import {parcel,path,oval} from '../../landscape/cover.js'
import {run} from '../../architecture/range.js'
import {ridges} from './hardwickFlora.js'
import {pump} from './standlakeWalls.js'
import {bamptonRoads} from '../../survey/bampton.js'
import {mitres} from '../../survey/streetProfile.js'
import {
  bamptonBoundaries,hamOrchard,orchardWalk,hamDrive,bridleRoad,ladyWell,entries,brookWalk,
  allotmentPaths,allotments,beamWalk,farmTrack,fieldWalk,insideWalk,calaisNorth,calaisSouth
} from '../../survey/bamptonCloses.js'

// Late 1905. SP3003: the lane bends round 332 and a worn line cuts
// straight across it. Keep the lower closes open towards the church.
// SP3103: thin closes between the orchard and Fisher's Bridge, with
// the hay land running down to the drain. Grazing and mowing inferred.
const parcels=[
  // Two narrow pockets of flood grass north of Ham. Keep the wet
  // seams at the channel bends, and leave the middle in rough grazing.
  {id:362,use:'pasture',points:[[-20054,2775],[-20022,2772],[-20018,2799],[-19995,2805],
    [-19998,2825],[-19976,2896],[-19946,2953],[-19956,2966],[-19953,2984],
    [-19973,2995],[-19977,3021],[-19986,3034],[-20008,3006],[-20017,2999],
    [-20041,3001],[-20037,2975],[-20046,2956],[-20078,2959],[-20087,2951],
    [-20089,2938],[-20073,2941],[-20060,2936],[-20091,2906],[-20084,2894],[-20064,2885],
    [-20059,2854],[-20082,2835],[-20064,2791]]},
  {id:350,use:'marsh',points:[[-20120,2993],[-20089,2951],[-20078,2959],[-20046,2956],
    [-20037,2975],[-20041,3001],[-20017,2999],[-20008,3006],[-19986,3034],
    [-20003,3063],[-19998,3076],[-19967,3086],[-19984,3105],[-20010,3122]]},
  {id:330,use:'orchard',points:hamOrchard},
  {id:332,use:'pasture',points:[[-20272,3419],[-20214,3387],[-20168,3359],[-20121,3331],
    [-20087,3373],[-20060,3440],[-20056,3495],[-20078,3506],[-20104,3518],[-20130,3522],
    [-20168,3521],[-20188,3515],[-20210,3501],[-20233,3475]]},
  {id:308,use:'marsh',points:[[-20314,3507],[-20281,3485],[-20253,3504],[-20209,3526],
    [-20168,3532],[-20130,3533],[-20104,3530],[-20055,3507],[-20032,3523],[-20023,3553],
    [-20068,3556],[-20103,3564],[-20132,3556],[-20187,3546],[-20221,3531],[-20267,3519]]},
  {id:307,use:'hay',angle:-.12,points:[[-20314,3507],[-20267,3519],[-20221,3531],
    [-20187,3546],[-20132,3556],[-20103,3564],[-20068,3556],[-20023,3553],
    [-20024,3591],[-20088,3601],[-20153,3609],[-20195,3620],[-20237,3639],[-20261,3612]]},
  {id:321,use:'pasture',points:[[-19926,3462],[-19880,3452],[-19846,3472],
    [-19803,3545],[-19856,3564],[-19865,3528],[-19908,3534]]},
  {id:326,use:'marsh',points:[[-19916,3400],[-19942,3315],[-19887,3383],
    [-19875,3414],[-19857,3451],[-19860,3468],[-19877,3473]]},
  {id:450,use:'orchard',points:calaisNorth},
  {id:427,use:'orchard',points:calaisSouth},
  {id:448,use:'pasture',points:[[-19046,3180],[-18982,3155],[-18969,3229],[-19025,3249]]},
  {id:446,use:'hay',angle:-.26,points:[[-19122,3112],[-19073,3102],[-19008,3085],[-18945,3062],
    [-18902,3078],[-18845,3086],[-18840,3161],[-18852,3216],[-18921,3221],[-18928,3200],
    [-18975,3204],[-18982,3155],[-19046,3180],[-19051,3201],[-19104,3205],[-19104,3164]]},
  {id:430,use:'pasture',points:[[-19063,3305],[-19024,3291],[-19019,3264],[-18927,3236],
    [-18918,3362],[-18945,3355],[-18947,3444],[-18973,3437],[-19006,3425],[-19065,3417]]},
  {id:431,use:'hay',angle:1.49,points:[[-18927,3236],[-18875,3232],[-18863,3375],[-18918,3362]]},
  {id:432,use:'pasture',points:[[-18945,3355],[-18885,3370],[-18896,3473],
    [-18927,3463],[-18947,3444]]},
  {id:433,use:'hay',angle:-1.46,points:[[-18885,3370],[-18788,3393],[-18798,3496],
    [-18877,3482],[-18896,3473]]},
  {id:425,use:'pasture',points:[[-19044,3420],[-19006,3425],[-18973,3437],[-18947,3444],
    [-18927,3463],[-18896,3473],[-18887,3478],[-18900,3570],[-18975,3568],[-19026,3557],
    [-19057,3500],[-19048,3470]]},
  // The dotted division between 402/403 is left unhedged. Keep
  // the shortest mowing land at the head of the drainage cut.
  {id:403,use:'arable',edge:1,points:[[-18450,3292],[-18397,3310],[-18443,3504],[-18493,3489]]},
  {id:402,use:'pasture',points:[[-18397,3310],[-18322,3339],[-18362,3462],[-18396,3568],
    [-18429,3556],[-18414,3545],[-18410,3513],[-18443,3504]]},
  {id:388,use:'hay',angle:.25,points:[[-18528,3479],[-18493,3489],[-18443,3504],
    [-18410,3513],[-18414,3545],[-18429,3556],[-18452,3548],[-18500,3536],[-18541,3538]]}
]

function stems(species,points){
  return points.map(([a,b,height])=>({a,b,height,species,
    seed:(Math.imul(a,73856093)^Math.imul(b,19349663))>>>0}))
}

function banks(s){
  // SP3003 tree symbols in 330 turn away from the path. Keep the
  // broken outer rows and the wide headlands. Sizes and ages inferred.
  const fruit=stems('orchard',[
    [-19988,3507,5.6],[-19969,3503,6.3],[-19956,3513,4.9],[-19996,3520,5.8],
    [-19980,3518,6.2],[-19965,3522,5.4],[-19951,3529,6.1],[-19992,3536,4.1],
    [-19974,3535,5.8],[-19950,3545,6.5],[-19967,3546,5.9],[-19986,3552,5.2],
    [-19973,3560,4.6],[-19955,3559,6.2]
  ])
  // Mill Green: cut heads at the existing Brook Cottage screen and
  // footbridges, longer growth on the far bank. Keep the trunks out
  // of the race and leave clear sight through the bend at Mill Bridge.
  plantStand(s,[
    ...fruit,
    ...stems('pollard',[[-19758,3496,12],[-19756,3506,7.67],[-19744,3524,10.84],
      [-19737,3544,8.22],[-19771,3501,11.43],[-19808,3548,10.22],[-19849,3561,11.4],
      [-19918,3571,10.61],[-19994,3577,7.3],[-19046,3555,8.6]]),
    ...stems('alder',[[-19948,3574,10.1],[-19855,3448,8.8],[-19110,3530,9.2],
      [-19942,2952,10.3],[-19939,2955,7.6],[-20060,2881,8.7]]),
    ...stems('ash',[[-20161,3519,13.8],[-19090,3260,11.6],[-18601,3216,13.2]]),
    ...stems('oak',[[-20066,3595,15.1],[-18748,3212,14.3]])
  ])
}

function calais(s){
  // 450: the north-west part wraps around a hooked pond. 449 is
  // on the open side of the cart sheds. 427 narrows to two rows by
  // the chapel. Tree symbols establish groups, not individual varieties.
  const fruit=stems('orchard',[
    [-19187,3264,5.6],[-19173,3260,5.2],[-19156,3258,6.1],[-19140,3255,5.9],
    [-19124,3253,4.9],[-19186,3278,5.8],[-19171,3273,6],[-19155,3271,5.3],
    [-19138,3268,4.3],[-19183,3294,5.6],[-19181,3309,6.1],[-19149,3306,6.3],
    [-19150,3294,5.8],[-19133,3292,5.2],[-19117,3285,4.8],[-19116,3295,6.2],
    [-19107,3233,5.6],[-19092,3229,4.1],[-19077,3226,5.4],[-19066,3225,6.3],
    [-19102,3246,5.1],[-19085,3244,5.9],[-19070,3241,5.7],
    [-19070,3254,4.9],[-19084,3273,5.8],
    [-19104,3320,5.8],[-19088,3312,6.2],[-19072,3309,4.5],[-19104,3334,5.3],
    [-19087,3326,6.1],[-19071,3326,5.9],[-19104,3350,5.3],[-19086,3343,5.9],
    [-19071,3342,5.2],[-19103,3360,4.7],[-19085,3358,5.7],[-19071,3359,5.6],
    [-19085,3374,6.4],[-19071,3374,5.5],[-19084,3389,4.5],[-19071,3389,5.6],
    [-19084,3404,6],[-19071,3405,4.9]
  ])
  for(const tree of fruit){
    tree.width=tree.height*1.06
    s.block(tree.a,tree.b,.31,.31,false)
  }
  fieldTrees(s,fruit,[],{worldSpace:false})
}

// Allotment Gardens 460. The pecked ways fan apart going north.
// Each holding works back from a way to a shared baulk. Individual
// lengths, spare ground and the rotation of roots and greens inferred.
function gardens(){
  const tilth={colour:'#856642',height:0,priority:3}
  const grass={colour:'#808948',height:.108*current.growth,priority:1}
  parcel(allotments,grass)
  const [west,east,short]=allotmentPaths.map(points=>points.slice(1))
  const loam=[
    {colour:'#798444',height:.31*current.growth,priority:4},
    {colour:'#998257',height:.073*current.growth,priority:4},
    {colour:'#687b40',height:.42*current.growth,priority:4}
  ]
  function strip([a,b],[x,z],lengths){
    const point=(u,v)=>[0,1].map(i=>(a[i]*(1-u)+x[i]*u)*(1-v)+(b[i]*(1-u)+z[i]*u)*v)
    const total=lengths.reduce((n,l)=>n+l,0)
    let start=0
    for(const [i,length] of lengths.entries()){
      const v=(start+1.1)/total
      start+=length
      const end=(start-1.1)/total
      parcel([point(.07,v),point(.93,v),point(.93,end),point(.07,end)],tilth)
      const pitch=i%3===2?1.72:2.14
      for(let j=1.93;j<length-1.7;j+=pitch){
        const t=v+j/total
        if(t>end-.55/total)break
        path([point(.093,t),point(.88,t)],pitch*.7,loam[(length+i)%3])
      }
    }
  }
  const baulk=[[-19072,2922],[-19041,3094]]
  strip([allotments[0],allotments[7]],west,[21,25,14,24,17,16,25,13,19])
  strip(west,baulk,[16,26,19,19,12,21,17,17,26])
  strip(baulk,east,[21,23,18,16,20,24,18,19,13])
  strip(east,[[-18979,2908],[-18955,3063]],[22,21,18,25,16,17,28,14])
  strip(short,[allotments[1],allotments[2]],[16,13,22,14])
  // The first lifted rows run up to the eastern working path. Leave
  // the near end bare at the turn into the plots, with no meadow tufts.
  const f=run(...east[0],...east[1])
  const rows=[]
  for(let i=0;i<7;i++)rows.push([4.2-f.w/2,-2.5-i*.68,11.4])
  parcel([[3,-2],[17,-2],[17,-7.1],[3,-7.1]].map(([x,z])=>f.survey(x-f.w/2,z)),
    {...tilth,priority:5})
  ridges(f,rows)
  // Pump dot at SP31988 03490. Allow the handle to swing back over
  // worn ground, the spout facing the path. Ironwork and trough inferred.
  oval(-19012,3010,3.8,2.5,-.11,{colour:'#927954',height:.017,priority:6})
  pump(-19012,3010,1.46)
}

function astonVerges(){
  // From the parish edge to Calais Farm. Compare the two solid lines
  // outside the road pecks. The broadest grass is towards the fork.
  // Leave the village pavements and the front of the yard alone.
  const [line,width]=bamptonRoads[0],normals=mitres(line)
  for(const side of [-1,1]){
    function offset(i,d){
      return line[i].map((x,k)=>x+side*normals[i][k]*(width/2+d))
    }
    const edge=side===1?[3.2,3.8,3.7,4.1,4.4,4,3.5,3.6,3.4,2.1,1.7,2.1]:
      [4.3,4.4,3.4,2.6,3.3,5.1,3.7,2.5,3.4,3.1,2.7,1.8]
    const inside=edge.map((_,i)=>offset(i,0))
    parcel([...inside,...edge.map((d,i)=>offset(i,d)).reverse()],
      {colour:'#828846',height:.18*current.growth,priority:3})
    path(inside,.93,{colour:'#a59866',height:.042*current.growth,priority:4})
  }
}

export function bamptonCloses(s){
  farmlandV2(s,{parcels,boundaries:bamptonBoundaries,cropAngle:-.15,paths:[
    {points:orchardWalk,width:1.65,bridgeAt:1},{points:hamDrive,width:3.17},
    {points:bridleRoad,width:2.13},{points:ladyWell,width:1.27},{points:brookWalk,width:1.5},
    {points:beamWalk,width:1.51},{points:farmTrack,width:2.34},
    {points:fieldWalk,width:1.21},{points:insideWalk,width:1.46},
    ...allotmentPaths.map(points=>({points,width:1.9})),
    ...entries.map(points=>({points,width:2.58}))
  ]})
  gardens()
  astonVerges()
  banks(s)
  calais(s)
}
