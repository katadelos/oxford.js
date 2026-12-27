import {bed,lawn,gravel,path} from '../landscape/cover.js'
import {gardenTree,shrub} from '../landscape/trees.js'
import {placed} from '../core/placement.js'
import {norhamPoint as point,norhamYaw as yaw} from '../survey/centralStreetSurvey.js'
import {oldHall} from './ladyMargaretOldHall.js'
import {newHall} from './ladyMargaretNewHall.js'
import {wordsworthCourt} from './ladyMargaretCourt.js'
import {wordsworth} from './ladyMargaretWordsworth.js'

// Wright & Wright, 17 Norham Gardens p.12, 1898 OS inset. The longer
// western footprint includes both parts of Old Hall. HE 1046698 and
// 1046693 grid references, Taunt POX0110480 looking west along the walk
// and LMH Open Doors site plan (2025) fix the order independently.
// Keep the later Eleanor Lodge site open. The slight change of bearing
// comes from the garden wall lines on the registered Cherwell sheet.
export function ladyMargaret(s){
  // One level through the stair joint. The garden falls nearly a metre
  // below the villa steps, exposing the basement in the Benson plate.
  // The inset cannot resolve the stair aprons. Set their feet back
  // from the four existing path ends, allowing for the hedge returns.
  const halls=placed(s.level(...point(-33.94,-7.15)),...point(-21.73,-.09),yaw+.024,0)
  oldHall(placed(halls,-10.9,0,0,0))
  newHall(placed(halls,7.1,0,0,0))
  const east=placed(s.level(...point(43.85,.91)),...point(58.55,.91),yaw,0)
  wordsworth(east)
  wordsworthCourt(east)
  grounds(s)
}

// Taunt POX0089595 and POX0110480 show the borders flanking the walk.
// Thomas POX0316099 (c.1900) shows standards out on the lawn and a
// narrow gravel strip turning the garden corner. Planting, the width
// of the service yard and the routes inside the two gates are estimates.
function grounds(s){
  const plot=placed(s,...point(0,0),yaw,0)
  bed(plot,13,14,113,43,lawn)
  bed(plot,50.1,-12.2,12.9,10.7,gravel)
  function walk(width,...line){path(line.map(p=>point(...p)),width)}
  walk(1.16,[-15.86,-8.6],[-15.86,-8.05],[-25,-7.93],[-33.94,-7.8],[-33.94,-7.12])
  walk(1.23,[47.26,-9],[47.26,-6.73],[43,-6.73],[39.25,-4.11],[38,-1.4],[40.4,.91])
  walk(1.62,[-40,9],[-2,8.19],[1,5.8],[1,-1.2])
  walk(1.85,[34.6,-1.35],[34.6,6.1],[39.8,11.65],[76.2,11.65],[78.15,8.16],[78.15,.91],[76.2,.91])
  walk(2.7,[56,10.57],[56,11.76])
  for(const z of [-3.94,1.41]){
    bed(plot,17.87,z,29.7,1.25,{colour:'#796241',height:.05,priority:3})
    for(let i=0;i<12;i++)shrub(s,...point(4.15+2.5*i,z),i%3===1?1.04:.64)
  }
  for(const [x,z,h] of [[-29,9,4.1],[-25,9.3,3.5],[-21,10,2.8],[-14,16,2.43],[-7,14,2.14]])
    gardenTree(s,...point(x,z),h)
  for(const x of [-22,-17.72,-13.5,-9.3,-4.9])shrub(s,...point(x,6.67),1.83)
}
