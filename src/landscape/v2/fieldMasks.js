import {spatialIndex} from '../../core/spatial.js'
import {extensions} from '../../rail/formation.js'
import {meadMasks,openMead} from '../../survey/wolvercotFields.js'
import {cherwellMargins} from '../../survey/cherwellMeadows.js'
import {minsterMasks} from '../../survey/minsterMeadows.js'
import {curbridgeMargins} from '../../survey/curbridgeCloses.js'
import {masks as coteMargins} from '../../survey/curbridgeValeSouth.js'
import {formation as bamptonLine} from '../../survey/curbridgeValeRail.js'
import {formation as alvescotLine} from '../../survey/burfordValeRail.js'
import {coggesMasks} from '../../survey/coggesBanks.js'
import {ockMasks} from '../../survey/ockMasks.js'
import {upperMasks} from '../../survey/upperMasks.js'
import {millMargins} from '../../survey/millMargins.js'
import {bamptonMasks} from '../../survey/bamptonCloses.js'
import {hanboroughMasks} from '../../survey/hanboroughLandscape.js'
import {rideClearances} from '../../survey/wythamRides.js'
import {yarntonMasks} from '../../survey/yarntonApproach.js'
import {kidlingtonMasks} from '../../survey/kidlingtonMargins.js'
import {headingtonMargins} from '../../survey/headingtonMargins.js'
import {isisMasks} from '../../survey/isisMasks.js'
import {eastMargins} from '../../survey/marstonMargins.js'
import {botleyMasks} from '../../survey/oxfordWestFields.js'
import {evenlodeMasks} from '../../survey/evenlodeLandscape.js'
import {astonMargins} from '../../survey/astonCloses.js'
import {turnpikeMasks} from '../../survey/turnpikeLandscape.js'
import {lowerMasks} from '../../survey/lowerMasks.js'
import {berkshireParcels,commonPaths} from '../../survey/berkshireFields.js'

// Keep ownership in survey space. District geometry may be built after
// the western fields, or streamed from an archive in a different order.
// A polygon reserves the interior, a width in metres reserves a corridor
// (including its ends). An unqualified cut reserves all three layers.
// Use auto:true on an inset where a hand survey replaces the raster.
const margins=[
  {points:bamptonLine,width:16},{points:alvescotLine,width:16},
  ...commonPaths.map(({points,width})=>({points,width:width+5})),
  // Clear the court where the lodge and the manor meet Colliers Wood.
  {points:[[-5756,5421],[-5701,5465]],width:37},
  ...upperMasks,...minsterMasks,...curbridgeMargins,...coggesMasks,...millMargins,...bamptonMasks,
  ...astonMargins,...coteMargins,...lowerMasks,...turnpikeMasks,
  ...hanboroughMasks,...rideClearances,...meadMasks,...yarntonMasks,...kidlingtonMasks,...cherwellMargins,
  ...eastMargins,...headingtonMargins,...isisMasks,...ockMasks,...botleyMasks,...evenlodeMasks,
  // OS Thrupp. Lower Farm orchard 30 and the separate strip in 43.
  {points:[[-3174,-9204],[-3093,-9255],[-3040,-9217],[-3113,-9150]]},
  {points:[[-2913,-9351],[-2822,-9425],[-2789,-9396],[-2875,-9313]]},
  // Woodstock inset. Bladon 19 and orchard 15b, then the Withy Clump ride.
  {points:[[-6112,-8418],[-6053,-8586],[-5903,-8602],[-5843,-8512],[-5695,-8467],[-5748,-8334],[-5944,-8360]]},
  {points:[[-5800,-7926],[-5790,-7940],[-5670,-7897],[-5540,-7857],[-5450,-7838],[-5220,-7783],
    [-4900,-7725],[-4650,-7643],[-4578,-7612],[-4464,-7557],[-4373,-7509],[-4339,-7494],[-4233,-7441]],width:7},
  // Ducklington 340, 179–180 and the mill race at orchards 136 and 51.
  {points:[[-14854.9,-1510],[-14840.3,-1462],[-14825.6,-1413],[-14801,-1340],[-14790,-1292],[-14778,-1267]],width:13},
  {points:[[-15302,-1107],[-15283,-1151],[-15241,-1134],[-15212,-1183],[-15205,-1178],[-15230,-1118],[-15250,-1074]]},
  {points:[[-15109,-968],[-15048,-960],[-15003,-942],[-14919,-948],[-14761,-906],[-14694,-877],
    [-14689,-826],[-14813,-779],[-14902,-790],[-14945,-872],[-15053,-888],[-15108,-905]]}
]

// Hand traces on the insets replace the mosaic in these plots. Keep
// their cut gates, individual rows of fruit trees and perimeter fences.
const automatic=[
  ...berkshireParcels.map(({points})=>points),
  // Elsfield SP5310, c.1904. The raster follows the lettering of
  // Bayswater Brook east into 99 and the acreage of 1 west into 6.
  // Retain the hand-set western bank and the splay just north of 1.
  {points:[[2119,-3139],[2149,-3153],[2179,-3038],[2268,-2890],[2244,-2841],
    [2229,-2842],[2159,-2988]]},
  {points:[[2081,-3103],[2117,-3120],[2137,-3072],[2093,-3065]]},
  // Clementsfield Farm, SP3709. The name, mile cottage garden and
  // two farm courts north of the turnpike. The return is in fields.js.
  {points:[[-13822,-3250],[-13777,-3242],[-13765,-3282],[-13722,-3279],[-13703,-3228],
    [-13665,-3220],[-13666,-3172],[-13726,-3153],[-13824,-3192]]},
  {points:[[-13632,-3196],[-13587,-3201],[-13565,-3163],[-13567,-3115],[-13629,-3130]]},
  // Longworth Lodge, 1907. Printed name, brace in 196, double pecks
  // of the track, and acreage below 190 caught by the Vale contours.
  {points:[[-12257,8281],[-12216,8265],[-12061,8259],[-12059,8451],
    [-12085,8451],[-12120,8385],[-12264,8370]]},
  {points:[[-12065,8211],[-12063,8489]],width:14},
  {points:[[-11926,8073],[-11886,8074],[-11881,8167],[-11928,8201],
    [-11892,8210],[-11804,8213],[-11804,8239],[-11919,8279],[-12009,8243]]},
  {points:[[-11788,7975],[-11812,8069],[-11795,8106],[-11801,8209],[-11800,8227],
    [-11773,8272],[-11753,8336],[-11730,8377]],width:7},
  // Shotoverpark Common, Horspath 89 and the two banks of the lane.
  {points:[[7023,682],[7146,344],[7269,492],[7138,684]]},
  {points:[[5122,1771],[5296,1754],[5421,1803],[5375,1870],[5416,1999],[5124,2014]]},
  {points:[[3908,1708],[4214,1805],[4430,1881],[4590,1938],[4800,2010],[5253,2018],
    [5520,1992],[5774,2006],[5897,1991],[5987,1958],[6055,1916]],width:32},
  // Heath waste at Shotover 50, open face of Eyehill Quarry 69–70.
  {points:[[5409,451],[5452,326],[5665,346],[5840,444],[5904,499],[5739,763]]},
  {points:[[8035,-310],[8112,-380],[8160,-295],[8180,-221],[8150,-221]]},
  // Littleworth 31, 70–71, Orchard Mill and its approach.
  {points:[[7330,839],[7486,819],[7554,929],[7430,1092]]},
  {points:[[7640,1092],[7727,1042],[8214,1174],[8119,1287],[7875,1256],[7764,1378],[7650,1215]]}
]

function inside(points,a,b){
  let hit=false
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [x,z]=points[i],[u,v]=points[j]
    if((z>b)!==(v>b)&&a<x+(b-z)*(u-x)/(v-z))hit=!hit
  }
  return hit
}

// Key the plan by the actual protected strip. Changes to road finishes
// or to a narrower footway inside the same margin have no effect here.
export function fieldMargins(streets){
  return streets.map(([line,width,,sections])=>line.map(([x,z],i)=>{
    // On an unmade verge the bank may come within 2 m of the carriageway.
    if(!sections)return [x,z,width/2+2]
    const {width:w,left,right}=sections[i]
    return [x,z,w/2+Math.max(2,left+.9,right+.9)]
  }))
}

export function fieldMasks(corridors){
  const index=spatialIndex(48)
  // Look ahead by one survey step. Only the approach to an exclusion
  // needs fine samples, including when a run grazes a rounded end.
  const approach=4
  function strip([x,z],[u,v],r,s,mask){
    const dx=u-x,dz=v-z,pad=Math.max(r,s)+approach
    index.add({x,z,dx,dz,k:1/(dx*dx+dz*dz||1),r,dr:s-r,mask},
      Math.min(x,u)-pad,Math.min(z,v)-pad,Math.max(x,u)+pad,Math.max(z,v)+pad)
  }
  for(const line of corridors)for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i]
    strip(a,b,a[2],b[2])
  }
  // onRailway tests the extensions at individual stations. A long
  // hedge skirting the cutting can enter between two samples. Reserve
  // the continuous chord plus the half-width of a bank of thorn.
  for(const {down,tracks} of extensions){
    const r=tracks===2?11:8
    for(let i=1;i<down.length;i++)strip(down[i-1],down[i],r,r)
  }
  for(const group of [margins,automatic])for(const item of group){
    const points=item.points??item,r=item.width/2
    const mask={targets:item.targets,auto:group===automatic||item.auto}
    if(r){
      for(let i=1;i<points.length;i++)strip(points[i-1],points[i],r,r,mask)
      if(points.length===1)strip(points[0],points[0],r,r,mask)
    }else{
      const x=points.map(p=>p[0]),z=points.map(p=>p[1])
      index.add({points,mask},Math.min(...x)-approach,Math.min(...z)-approach,
        Math.max(...x)+approach,Math.max(...z)+approach)
    }
  }
  function blocked(a,b,target,auto){
    if(auto&&openMead(a,b))return true
    const local=index.at(a,b)
    if(!local)return false
    for(const line of local){
      const mask=line.mask
      if(mask&&(mask.auto&&!auto||mask.targets&&!mask.targets.includes(target)))continue
      if(line.points){
        if(inside(line.points,a,b))return true
      }else{
        const u=a-line.x,v=b-line.z,t=Math.max(0,Math.min(1,(u*line.dx+v*line.dz)*line.k))
        if((u-t*line.dx)**2+(v-t*line.dz)**2<(line.r+t*line.dr)**2)return true
      }
    }
    return false
  }
  blocked.near=(a,b)=>!!index.at(a,b)
  return blocked
}
