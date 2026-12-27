import {run,groundLevel} from '../../architecture/range.js'
import {causeway,millWay,millWalk,outfall} from '../../survey/worshamPastures.js'
import {parcel,path,oval} from '../../landscape/cover.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {fieldHedges} from '../../landscape/v2/fieldHedges.js'
import {workedField} from '../../landscape/v2/cultivation.js'
import {fieldSeed} from '../../landscape/v2/fieldEcology.js'
import {recordWalk} from '../../landscape/v2/groundRegion.js'
import {farmTrack} from '../../landscape/v2/wear.js'
import {fringe,rush,rough,sedges} from './asthallFields.js'
import {wall,gate} from './asthallWalls.js'
import {dress} from './asthallFabric.js'

// Worsham 1908. The double line of 44 narrows to a dotted F.P. across
// 47. Keep a trodden thread on the right of the grass-centred way.
// The through gate with a pair of stone steps beside it is inferred.
// Set back from the turnpike so a cart can stand clear of the road.
function footpath(g){
  const cart=millWalk.slice(0,5)
  recordWalk(millWalk.slice(4),1.22)
  path(cart,4.27,{...rough,priority:7})
  farmTrack(cart,2.78)
  path(millWalk.slice(4),1.23,{colour:'#a09764',height:.032,priority:13})
  fieldHedges(g,[
    {points:[[-21139,-3989],[-21089,-3994],[-21024,-4002],[-20987,-4015]],management:'laid',height:1.13,brush:1},
    {points:[[-21134,-3998],[-21091,-4003],[-21028,-4011]],management:'fence',height:.97},
    {points:[[-20851,-4153],[-20801,-4116],[-20743,-4056]],management:'wall',height:.99},
    {points:[[-20731.6,-4043.7],[-20755,-4029.7],[-20797,-4004.3],[-20856,-3968]],management:'wall',height:.83},
    {points:[[-21010,-4215],[-20950,-4154],[-20910,-4106]],management:'fence',height:1.08}
  ])
  wall([[-20743,-4056],[-20737.4,-4050]],.84,true)
  const end=[-20734.3,-4046.6]
  gate([-20737.4,-4050],end,{piers:true,height:1.05,reverse:true})
  const f=run(...end,-20731.6,-4043.7)
  wall([end,[-20731.6,-4043.7]],.78,true)
  for(let i=0;i<2;i++){
    const x=.34+i*.46
    f.box(x,groundLevel(f,x,0)+.24+i*.254,0,.392,.123,1.09,dress)
  }
}

// The scarp in 82 opens south-east. The lane beyond the well climbs
// along its open side. Keep rubble and thorns on the upper lip only.
function pit(g){
  path(millWay,5.27,{...rough,priority:7})
  farmTrack(millWay,2.95)
  const lip=[[-21039,-4236],[-21035,-4248],[-21022,-4264],[-21011,-4269]]
  parcel([...lip,[-21010,-4257],[-21026,-4239]],{colour:'#ac9d75',height:.026,priority:3})
  path(lip,3.45,{...rough,priority:4})
  fringe('bent',lip,2.9)
  fieldHedges(g,[
    {points:[[-21037,-4288],[-21019,-4278],[-21004,-4269]],management:'trimmed',height:.96},
    {points:[[-21045,-4179],[-21020,-4215],[-20991,-4257],[-20935,-4357]],management:'laid',height:1.18,brush:-1},
    {points:[[-20928,-4367],[-20885,-4437],[-20842,-4475]],management:'wall',height:1.05},
    {points:[[-20842,-4475],[-20758,-4559],[-20719,-4584]],management:'bank',height:.38,brush:-1}
  ])
  plantStand(g,[['ash',-21034,-4251,9.9],['hazel',-21031,-4255,3.2],
    ['blackthorn',-21038,-4246,2.7],['blackthorn',-21036,-4248,2.2]]
    .map(([species,a,b,height])=>({species,a,b,height,seed:fieldSeed(a,b)})))
}

export function worshamPastures(g){
  for(const p of outfall)workedField(p)
  pit(g)
  footpath(g)
  plantStand(g,causeway.map(([species,a,b,height])=>({species,a,b,height,seed:fieldSeed(a,b)})))

  // Patches of sharp rush behind the trees at the wet foot of the
  // raised road. The openings between them look back up the drains.
  for(const [a,b,x,z] of [[-21155,-4021,-21147,-4044],[-21140,-4059,-21130,-4090],
    [-21125,-4101,-21119,-4116],[-21075,-4108,-21074,-4086]]){
    path([[a,b],[x,z]],3.8,{...rush,priority:3})
    fringe('rush',[[a,b],[x,z]],2.21)
  }
  oval(-21153,-4018,3.8,1.49,-1.19,{colour:'#645e3e',height:.04,priority:5})
  sedges(-21058,-4046,-20965,-4064,-4.14)
  sedges(-20903,-4097,-20859,-4167,4.24)
  sedges(-20806,-4243,-20678,-4381,-4.18)
  fringe('rush',[[-21043,-4055],[-20989,-4065],[-20967,-4071]],2.43)
  fringe('bent',[[-20992,-4023],[-21026,-4011],[-21069,-4006]],1.7)
}
