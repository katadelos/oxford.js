import {gardenWall} from '../districts/west/newRoadEdges.js'
import {streetRange} from '../architecture/stoneRange.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {material} from '../architecture/materials.js'
import {groundLevel,run} from '../architecture/range.js'
import {ivy} from '../landscape/shoots.js'
import {standard,shrub} from '../landscape/trees.js'
import {world} from '../survey/southRoads.js'
import {queensBack} from './queensBack.js'
import {queensNorth} from './queensNorth.js'
import {queensWilliamson} from './queensWilliamson.js'
import {queensLibrary} from './queensLibrary.js'
import {hall} from './queensHall.js'
import {wing} from './queensWings.js'
import {queensGate} from './queensGate.js'
import {bed,surround} from '../landscape/cover.js'
import {site} from '../core/site.js'
import {highRanges} from './queensHigh.js'

// 1910, after the Portland stone cupola rebuild of 1909 (HE 1183496).
// Front Quad is laid out on the centre of the High Street entrance. The
// 1791 Universal British Directory gives 140 by 130 feet between the ranges.
// Bearings are taken from the 25-inch plan, roof levels from the EA DSM.
export function queensCollege(ground){
  const s=site(0,0,792.81,225.12,.0612)
  queensGate(s)
  highRanges(s)
  wing(s,-1)
  wing(s,1)
  hall(s)
  queensBack(ground,s)
  queensLibrary()
  laneGarden(ground)
  queensNorth()
  queensWilliamson()
  const flags={colour:'#a89a85',height:0,priority:21}
  for(const side of [-1,1])bed(s,side*21.46,-23.28,3.26,45.06,flags)
  bed(s,0,-2.94,40.16,4.24,flags)
  bed(s,0,-2.64,3.24,5.42,flags)
  bed(s,0,-50.97,2.88,11.29,flags)
  bed(s,0,-25.47,40.05,40.66,surround)
  for(const k of [-1,1])bed(s,k*9.61,-24.73,17.26,35.63)
}

function laneGarden(ground){
  // The eastern end of the Warden's garden wall meets this return.
  // OS east inset: narrow outbuilding behind the lane boundary.
  // Erith's rusticated Provost's Lodging is post-war (Heritage Walks
  // III p.34). Assume a low slate roof and openings into the yard.
  gardenWall([[766.96,125.29],[759.97,125.31],[703.49,115.01]],3.02)
  const {front}=streetRange({id:'queens/lane-outbuilding',period:1910,
    from:[704.12,120.88],to:[722.21,124.18],depth:5.2,eaves:3.42,
    wall:material('rubble','#ac9979'),roof:{kind:'pitched',rise:1.561,cover:'#5c5954'},
    source:'OS east 25-inch, north-west of the Queen’s garden.',
    inferred:'Yard side, walling, roof shape and height, use unknown.'})
  for(const x of [-7.16,-3.58,0,3.58,7.16]){
    if(x===-3.58||x===7.16)front.door({id:'door-'+x,x,sill:.11,width:1.28,height:2.216,kind:'boarded'})
    else front.opening({id:'light-'+x,x,y:1.782,width:1.27,height:1.16,kind:'casement',lights:2,rows:3})
  }
  eavesGutter(front,front.w,3.367)
  fallPipe(front,front.w/2-.245,3.367,groundLevel(front,front.w/2-.245))
  // POX0411014 (1987–89) checks the return at the Library only.
  // Earlier planting inferred. Leave the view to All Souls over the
  // west end, with climbers concentrated at the garden end.
  const f=run(759.97,125.31,703.49,115.01)
  ivy(f,[[-22.46,2.946,.063,3.14,.426],[-20.16,2.26,.021,1.33,.823],
    [-18.14,2.945,.05,1.51,.68],[-12.6,2.888,.056,2.83,.443],
    [-10.91,2.321,.045,.634,1.054],[3.14,2.851,.058,1.61,.556]])
  for(const [x,z,h] of [[749.24,128.34,6.15],[753.61,129.07,5.51],[736.9,124.22,4.87]])
    standard(ground,...world(x,z),h,'maple',{spread:.76})
  for(const [x,z,h] of [[731.34,121.8,2.17],[734.92,122.94,2.76],[744.11,124.86,2.94],
    [748.62,126.37,3.19],[750.34,126.85,2.47],[756.63,127.39,2.97]])
    shrub(ground,...world(x,z),h)
}
