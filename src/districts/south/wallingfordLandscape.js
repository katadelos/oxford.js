import {parcels,boundaries,paths,allotments} from '../../survey/wallingfordLandscape.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {path,parcel,surface} from '../../landscape/cover.js'
import {current} from '../../landscape/v2/season.js'

// SU6088. The few tree marks on the narrow return of Bradford Brook
// contrast with the dense, trained fruit on either side of the way to
// the ferry. Cut willow and alder are interpretations of the wet edge.
// No line of trees along the whole brook or across the bathing place.
const ferryTrees=[
  ['willow',9551,17774,9.4],['alder',9558,17776,7.6],
  ['pollard',9631,17786,6.8],['pollard',9651,17790,5.4],['willow',9679,17790,11.1],
  ['alder',9724,17807,9.2],['pollard',9739,17810,7.8],['pollard',9752,17815,6.5],
  ['alder',9766,17820,8.8],
  // 44 has a step in the north side. Its bottom row follows the path.
  ['orchard',9697,17841,4.9],['orchard',9718,17843,5.7],['orchard',9741,17846,5.1],
  ['orchard',9760,17848,4.3],['orchard',9654,17858,5.2],['orchard',9671,17863,4.7],
  ['orchard',9692,17862,5.6],['orchard',9718,17865,6.1],['orchard',9740,17864,5.2],
  ['orchard',9758,17867,4.8],
  // The south close, 45, runs right out behind the Reading Road houses.
  ['orchard',9614,17873,4.9],['orchard',9638,17876,5.3],['orchard',9663,17882,4.5],
  ['orchard',9688,17881,6.3],['orchard',9717,17889,4.8],['orchard',9742,17890,5.5],
  ['orchard',9643,17898,4.7],['orchard',9664,17899,4.1],['orchard',9701,17904,5.2],
  ['orchard',9727,17907,5.5]
]

// Low drills on friable earth. Follow the long garden edges rather
// than extending the neighbouring cereal bouts through the gardens.
// A rolled margin at the ends takes the barrow. No inferred plot fences.
function garden({points,angle}){
  const x=points.map(p=>p[0]),z=points.map(p=>p[1])
  const bounds=[Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)]
  const reach=Math.hypot(bounds[2]-bounds[0],bounds[3]-bounds[1])
  const green={colour:'#747c40',height:.19*current.growth,priority:3}
  parcel(points,{colour:'#84654c',height:0,priority:2})
  surface(bounds,green,g=>{
    g.beginPath()
    for(const p of points)g.lineTo(...p)
    g.closePath()
    g.clip()
    g.translate(bounds[0],bounds[1])
    g.rotate(angle)
    g.beginPath()
    g.lineWidth=.47+current.growth*.77
    for(let j=0;j*1.87<2*reach;j++){
      if(j%11===0||j%19<2||current.growth<.4&&j%4)continue
      const row=j*1.87-reach
      g.moveTo(-reach,row)
      g.lineTo(reach,row)
    }
    g.stroke()
  })
  path([...points,points[0]],3.25,{colour:'#898449',height:.081,priority:4})
}

export function wallingfordLandscape(g){
  farmlandV2(g,{parcels,boundaries,paths,cropAngle:1.6})
  allotments.forEach(garden)
  plantStand(g,ferryTrees.map(([species,a,b,height])=>({
    species,a,b,height,seed:(Math.imul(a,73856093)^Math.imul(b,19349663))>>>0
  })))

  const growth=current.growth
  const rank={colour:'#828343',height:.36*growth,priority:3}
  const wet={colour:'#72884c',height:.39*growth,priority:4}
  // OS SU6089. The railway reserve widens before the throat. Keep
  // the signal and footpath crossing free of the taller stems.
  path([[9007,17298],[9018,17268],[9049,17201],[9071,17162],[9097,17122],[9110,17103]],3.7,rank)
  path([[9001,17278],[9014,17247],[9039,17196],[9061,17156],[9087,17117],[9102,17094]],3.1,rank)
  path([[9115,17076],[9145,17033],[9160,17014],[9174,16992]],2.7,rank)

  // POX0202284 (1911), rough grass up to the arch. POX0128115
  // (1910), low banks opposite the close-planted gardens. Leave the
  // towing line lighter and the reaches below Crowmarsh without trees.
  path([[10044,17022],[10066,17008],[10093,16981],[10112,16955]],5.7,wet)
  path([[10035,17059],[10034,17078],[10026,17128],[10020,17181],[10010,17235]],3.1,wet)
  path([[9977,17337],[9969,17404],[9959,17474],[9953,17509],[9943,17572],[9940,17665],
    [9925,17745],[9915,17821],[9905,17903],[9900,17998]],3.6,wet)
  parcel([[10055,17825],[10067,17836],[10081,17845],[10078,17864],[10069,17885],[10059,17882],[10048,17870]],wet)
}
