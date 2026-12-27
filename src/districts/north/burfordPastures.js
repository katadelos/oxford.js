import {groundLevel,oak,run,sides} from '../../architecture/range.js'
import {oval,parcel,path} from '../../landscape/cover.js'
import {current} from '../../landscape/v2/season.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {fieldTrees} from '../../landscape/v2/fieldTrees.js'
import {fieldSeed} from '../../landscape/v2/fieldEcology.js'
import {recordWalk} from '../../landscape/v2/groundRegion.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {meadowPath,springfieldStocks} from '../../survey/burfordPastures.js'
import {clumps,fieldWall} from './fulbrookFieldsBanks.js'

// 1913. Burford OS SP2511 and SP2611. The footpath follows the
// concave bank, leaving the meander at 53 and returning at 93.
// The map gives the divisions and the dotted F.P. Stocking, hay
// cutting, gate fittings and individual tree heights are estimates.
const grass=current.growth
const bite={colour:'#89964f',height:.118*grass,priority:2}
const wet={colour:'#6d8349',height:.363*grass,priority:3}
const bank={colour:'#7b8545',height:.288*grass,priority:4}
const wear={colour:'#9a885e',height:.026*grass,priority:11}

function stock(species,a,b,height){
  return {species,a,b,height,seed:fieldSeed(a,b)}
}

// 47 has irregular broadleaf symbols. 50 has ruled rows at quite a
// different spacing; in between lie the two springs and yard of 48.
// Keep the grass high in the wet hollow and close under the apples.
function springfield(g){
  parcel([[-25179,-5243],[-25153,-5270],[-25128,-5248],[-25111,-5248],
    [-25104,-5255],[-25090,-5311],[-25072,-5298],[-25076,-5207],
    [-25076,-5195],[-25069,-5180],[-25025,-5130],[-25052,-5114],
    [-25067,-5095],[-25073,-5094],[-25132,-5163]],bite)
  const records=[]
  for(const [a,b,height] of springfieldStocks){
    records.push({...stock('orchard',a,b,height),width:height*1.08})
    const d=.064*height
    g.block(a,b,d,d,false)
    oval(a,b,.83,.64,.06,bank)
  }
  fieldTrees(g,records,[],{worldSpace:false})
  parcel([[-25206,-5334],[-25182,-5332],[-25140,-5328],[-25161,-5287],
    [-25158,-5273],[-25185,-5262]],wet)
  parcel([[-25274,-5450],[-25238,-5418],[-25252,-5418],[-25281,-5436]],wet)
  oval(-25191,-5307,5.3,2.7,-.48,wet)
  oval(-25205,-5341,3.2,1.83,.54,wet)
  clumps([-25192,-5318],[-25173,-5283],'rush')
  clumps([-25273,-5443],[-25255,-5431],'rush')
  // The sharp turn below the yard leaves just a tapering breast of
  // meadow beside the road. Give the hedge a short stone return here.
  const cheek=[-25175,-5230]
  fieldWall([[-25153,-5270],[-25180,-5242],cheek],.92)
  farmlandV2(g,{boundaries:[
    {id:'50',kind:'hedge',management:'laid',points:[[-25171,-5224.8],[-25134,-5165],
      [-25070,-5089]],gaps:[[80,3.53]]},
    {id:'48',kind:'fence',points:[[-25208,-5316],[-25179,-5331]],gaps:[[12,3.61]]}
  ]})
  const cart=[[-25181,-5227],[-25173,-5227.5],[-25165,-5233],[-25155,-5235]]
  recordWalk(cart,2.63,'cart')
  path(cart,2.63,wear)
}

// A worn tread beside the clear opening. Seat each leg separately
// below the rough rail. The step belongs to the fence, off the path.
function step(p,q){
  const f=run(...p,...q)
  const y=Math.max(...sides.map(k=>groundLevel(f,0,k*.46)))+.37
  for(const k of sides){
    const floor=groundLevel(f,0,k*.46)
    f.box(0,(y+floor)/2-.11,k*.46,.148,y-floor+.22,.138,oak)
  }
  f.box(0,y,0,.311,.082,1.267,'#8b7556')
  f.obstacle(0,0,.318,1.26)
  const u=-.36,base=groundLevel(f,u,0)
  f.box(u,base+.604,0,.138,1.732,.138,oak)
  f.box(u,base+1.485,0,.117,.046,.129,'#8b7556')
  f.obstacle(u,0,.138,.138)
  oval(...f.survey(0,0),.79,1.42,-f.yaw,wear)
}

function meadows(g){
  // SP2611, liable-to-floods meadows and the narrow triangle at
  // the guide post. The double rule in 212 is a drain, not a hedge.
  farmlandV2(g,{parcels:[
    {id:'53',use:'pasture',points:[[-25040,-5077],[-24996,-5084],[-24917,-5043],
      [-24946,-4983],[-25014,-5040]]},
    {id:'56',use:'hay',edge:3,points:[[-24945,-4986],[-24907,-5044],[-24848,-5045],
      [-24749,-5005],[-24736,-4974],[-24667,-4951],[-24696,-4849],[-24872,-4922]]},
    {id:'93',use:'pasture',points:[[-24694,-4844],[-24654,-4942],[-24624,-4934],
      [-24592,-4941],[-24550,-4906],[-24501,-4947],[-24491,-4943],[-24489,-4767]]},
    {id:'212',use:'pasture',points:[[-24849,-5158],[-24705,-5270],[-24542,-5295],
      [-24482,-5058],[-24609,-4998],[-24736,-5026],[-24845,-5068]]}
  ],boundaries:[
    {id:'212',kind:'ditch',points:[[-24755,-5137],[-24612,-5008],[-24587,-4997],
      [-24566,-4992],[-24514,-4991],[-24482,-4997]],gaps:[[122,3.3]]},
    {id:'56',kind:'hedge',management:'laid',height:1.08,points:[[-25044,-5061],
      [-24994,-5011],[-24896,-4934],[-24744,-4862],[-24698,-4844]],gaps:[[117,3.61]]},
    {id:'93',kind:'wall',width:.48,height:.89,
      points:[[-24698,-4844],[-24594,-4800],[-24507,-4770]],gaps:[[153,3.91]]},
    {id:'53',kind:'fence',points:[[-24946,-4983],[-24920.8,-5035.4]]},
    {id:'53b',kind:'fence',points:[[-24919.4,-5038.4],[-24917,-5043]]}
  ]})
  step([-24921.6,-5033.7],[-24920.8,-5035.4])
  recordWalk(meadowPath,1.36)
  path(meadowPath,2.31,{colour:'#8d9454',height:.067*grass,priority:8})
  path(meadowPath,.89,wear)
  path([[-24619,-4999],[-24588,-4989],[-24557,-4987],[-24489,-4992]],5.45,wet)
  clumps([-24638,-4959],[-24615,-4953],'rush')
  clumps([-24574,-4923],[-24555,-4912],'rush')
}

// Whitehill Farm 102. Fold and lane margins belong to burfordFarms
// and swinbrookWalls. Leave the apron open between them. The long
// hachures on White Hill are on the far bank of the turnpike.
function whitehill(g){
  farmlandV2(g,{parcels:[
    {id:'99',use:'pasture',points:[[-24468,-4754],[-24355,-4772],[-24313,-4751],
      [-24239,-4783],[-24230,-4783],[-24151,-4863],[-24042,-4676],[-24073,-4539],
      [-24180,-4607],[-24325,-4673]]},
    {id:'103',use:'arable',edge:1,points:[[-24709,-4801],[-24614,-4790],
      [-24488,-4748],[-24399,-4697],[-24451,-4532],[-24753,-4658]]},
    {id:'107',use:'hay',edge:1,points:[[-24393,-4694],[-24215,-4618],
      [-24187,-4605],[-24196,-4534],[-24440,-4535]]}
  ],boundaries:[
    {id:'102',kind:'wall',height:1.04,points:[[-24352,-4773],[-24313,-4753],
      [-24277,-4765]],gaps:[[52,3.46]]},
    {id:'100a',kind:'hedge',management:'trimmed',points:[[-24257,-4772],[-24239,-4783],
      [-24229,-4784],[-24154,-4860]],gaps:[[41,3.68]]},
    {id:'99',kind:'wall',height:.91,points:[[-24469,-4753],[-24322,-4670],[-24207,-4616],
      [-24177,-4602],[-24077,-4540]],gaps:[[68,4.32],[304,4.04]]}
  ],paths:[
    {width:2.83,points:[[-24324,-4778],[-24320,-4774],[-24312,-4766],
      [-24305.6,-4756],[-24301,-4747],[-24264,-4745]]}
  ]})
  clumps([-24443,-4735],[-24381,-4700])
}

export function burfordPastures(g){
  springfield(g)
  meadows(g)
  whitehill(g)
  plantStand(g,[
    stock('alder',-25183,-5327,9.7),stock('ash',-25167,-5326,13.3),
    stock('hazel',-25177,-5321,3.9),stock('pollard',-25148,-5312,6.5),
    stock('alder',-25164,-5290,8.7),stock('willow',-25159,-5279,7.3),
    stock('pollard',-24633,-4962,6.1),stock('alder',-24616,-4953,8.3),
    stock('pollard',-24598,-4956,7.1),stock('pollard',-24581,-4951,5.8),
    stock('ash',-24480,-4998,12.8),stock('willow',-24454,-4972,8.9),
    stock('alder',-24426,-4965,9.4)
  ])
}
