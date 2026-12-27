import {farmlandV2} from '../../landscape/v2/parcels.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {fieldTrees} from '../../landscape/v2/fieldTrees.js'
import {fieldSeed} from '../../landscape/v2/fieldEcology.js'
import {habits} from '../../landscape/v2/stand.js'
import {workedField} from '../../landscape/v2/cultivation.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {path,oval} from '../../landscape/cover.js'
import {millCloses,witneyRoadFruit,millFruit,rectoryFruit} from '../../survey/duckCloses.js'

// Between the clipped gardens and the open water meadows. The brush
// faces the field, leaving a rider or cart the full worn width.
export function fieldEdge(g,points,height=1.21,brush=1,management='laid',width=.751){
  laidHedge(g,points,height,{management,width,brush,species:management==='overgrown'?
    {hawthorn:4,blackthorn:4,hazel:2}:{hawthorn:8,blackthorn:1,hazel:1}})
}

function stems(points,species){
  return points.map(([a,b,height,kind=species])=>({a,b,height,species:kind,
    seed:fieldSeed(a,b,1913),width:height*habits[kind].width*2}))
}

// Keep individual trunks solid, including the timber in the old
// orchard closes. The county batch seats each root in the graded field.
export function standards(g,points,species='ash'){
  const records=stems(points,species)
  for(const {a,b,height,species} of records){
    const d=height*habits[species].diameter
    g.block(a,b,d,d,false)
  }
  fieldTrees(g,records,[],{worldSpace:false})
}

// OS SP3408, 204, west of the F.B. above the guidepost. The triangle
// has both spires and round crowns. Keep the two clear tracks along
// the west and south edges. Species, underwood and sizes inferred.
export function pitCovert(g){
  workedField({use:'wood',points:[[-15955,-2096],[-15919,-2084],[-15867,-2071],
    [-15869,-2019],[-15879,-2008],[-15894,-2024]]})
  standards(g,[
    [-15947,-2088,8],[-15939,-2084,10,'pine'],[-15929,-2083,7,'pine'],
    [-15915,-2075,8,'oak'],[-15909,-2070,6,'pine'],[-15899,-2068,9,'pine'],
    [-15870,-2066,11],[-15919,-2065,4.8,'hazel'],[-15911,-2059,6,'birch'],
    [-15903,-2055,9,'pine'],[-15895,-2054,5,'hazel'],[-15885,-2050,9,'oak'],
    [-15874,-2042,10,'pine'],[-15893,-2043,7,'birch'],[-15886,-2038,6],
    [-15893,-2033,4.7,'hazel'],[-15877,-2030,8,'pine'],[-15879,-2017,6]
  ])
}

// Elford POX0164548–9, October 1904. A short, pale diagonal worn
// through the grass from the school side, with a broad exposed foot.
// Water, the reeds in the foreground and the bank obstacle stay put.
export function wateringPlace(){
  const turf={colour:'#909253',height:.036,priority:6}
  const chalk={colour:'#b8a581',height:0,priority:8}
  const mud={colour:'#92805d',height:0,priority:9}
  path([[-15154,-1081],[-15151.5,-1076],[-15149,-1071.5]],6.2,turf)
  path([[-15154,-1081],[-15151,-1075],[-15149,-1071.5]],2.26,chalk)
  oval(-15149,-1072.35,4.4,2.4,-.13,chalk)
  oval(-15148,-1071.6,3.7,1.66,-.13,mud)
}

export function orchardCloses(g){
  farmlandV2(g,millCloses)
  // The planting opens southwards from 179. Across the village the
  // Rectory's fruit stands in the lee of the hedge. At the mill the
  // willows follow the separate channels rather than the orchard rows.
  plantStand(g,stems(witneyRoadFruit,'orchard'))
  standards(g,rectoryFruit,'orchard')
  standards(g,millFruit,'orchard')
  plantStand(g,[
    ...stems([[-14876,-875,8],[-14864,-877,8],[-14842,-876,9.24],[-14808,-892,7.16],
      [-14766,-839,7.26]],'pollard'),
    ...stems([[-14911,-865,9],[-14912,-834,8],[-14871,-831,6],[-14886,-805,7.63],
      [-14875,-792,5.23]],'willow')
  ])
}
