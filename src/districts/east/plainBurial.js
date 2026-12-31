import {site} from '../../core/site.js'
import {standard,shrub} from '../../landscape/trees.js'
import {parcel,oval} from '../../landscape/cover.js'
import {ivy} from '../../landscape/shoots.js'
import {world} from '../../survey/southRoads.js'
import {pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {carving} from '../../architecture/ornament/relief.js'
import {samples} from '../../architecture/geometry/surfaces.js'
import {course} from '../../architecture/geometry/moulding.js'
import {churchyard} from '../../survey/plainSurvey.js'
import {plainRails} from './plainRails.js'
import {victoriaFountain} from './plainFountain.js'

// The Plain, 1900. Insall, Waynflete 2.11–14, 2.23–24. Use POX0121008
// for the low wall, stones in groups at the edges and largely clear centre.
// No later war memorial. Positions and forms of individual graves inferred.
// Keep the chest tomb below the southern trees, visible between the pales.
const stone=material('weatheredAshlar','#aa9b83'),dress=material('ashlar','#c3b298')
const shade={colour:'#6d7841',height:.111},rough={colour:'#646b37',height:.227}
function headstone(x,z,h,w,scrolled,trail=false){
  const f=site(0,0,x,z,-pi/2+.116)
  const panel=carving(f,{colour:stone}),r=w/2
  const shoulder=scrolled?[[r,h-.212],[r-.024,h-.185],[r-.099,h-.184],
    [r-.122,h-.16],[r-.117,h-.125],[r-.079,h-.102],[r-.091,h-.07]]:[[r,h-.19]]
  const crown=samples(16,t=>[(r-(scrolled?.091:0))*Math.cos(pi*t),
    h-(scrolled?.07:.19)*(1-Math.sin(pi*t))])
  panel.slab([[r,-.274],...shoulder.slice(0,-1),...crown,
    ...shoulder.slice(0,-1).reverse().map(([u,v])=>[-u,v]),[-r,-.274]],-.075,.15,.009)
  panel.block(0,.086,0,w+.12,.233,.291,.014)
  for(const k of sides)panel.block(k*(r-.048),h*.482,.077,.021,h-.533,.019,.004)
  if(trail)ivy(f,[[-r+.069,.281,.092,.095,.225],[.104,.094,.159,.235,.07]])
  f.obstacle(0,0,w+.09,.26)
}
function tomb(x,z){
  const f=site(0,0,x,z,.124)
  f.box(0,.033,0,2.166,.384,1.052,stone)
  f.box(0,.537,0,1.943,.633,.849,dress)
  const path=[[-.974,.836,.429],[.974,.836,.429],[.974,.836,-.429],[-.974,.836,-.429]]
  course(f,stone,path,[[-.023,0],[.021,.022],[.021,.029],[.035,.029],
    [.052,.057],[.092,.057],[.092,.096],[.086,.104],[-.023,.104]],{loop:true})
  f.box(0,.981,0,2.146,.083,1.064,dress)
  for(const k of sides){
    f.box(0,.526,k*.431,1.67,.446,.026,stone)
    f.box(0,.528,k*.45,1.614,.39,.018,dress)
    for(const t of sides)f.box(t*.904,.535,k*.423,.107,.598,.109,dress)
  }
  f.obstacle(0,0,2.17,1.072)
  ivy(f,[[-.817,.223,.516,.23,.203],[-.874,.52,.489,.092,.268]])
}

export function oldBurialGround(s){
  victoriaFountain()
  plainRails(churchyard)
  parcel(churchyard,shade)
  // POX0066453 and POX0135595. Two tall branching trees and a smaller
  // dark evergreen behind the fountain. Species and spread estimated
  // except for the large surviving plane on the bridge side.
  for(const [x,z,h,species,spread] of [
    [1265.14,511.02,16.35,'plane',1.09],[1264.58,517.08,11.47,'ash',.88],
    [1273.87,524.81,14.18,'elm',1.11],[1282.42,512.67,12.79,'ash',1.01],
    [1283.31,521.67,8.41,'yew',.83],[1289.07,525.19,11.26,'lime',.86]
  ]){
    standard(s,...world(x,z),h,species,{spread})
    oval(x,z,h*.105,h*.092,.126,{colour:'#65573d',height:.038,priority:2})
  }
  for(const [x,z,w,d] of [[1277,527.25,4.23,1.68],[1289.24,516.5,1.32,3.97],
    [1267.7,519.25,2.68,1.04],[1272.2,510.21,4.1,1.57]])oval(x,z,w,d,.123,rough)
  for(const [x,z,h] of [[1263.09,515.7,.61],[1265.39,519.4,.78],[1266.31,519.6,.54],
    [1269.52,510.22,.72],[1271.06,510.01,.47],[1279.62,526.15,.69],[1280.17,526.53,.37],
    [1285.19,519.88,1.055],[1286.54,521.34,.77],[1289.94,515.98,.83],[1289.57,516.6,.56]])
    shrub(s,...world(x,z),h)
  for(const grave of [[1267.12,517.15,.906,.676,true],[1267,518.6,.72,.609,false],
    [1271.77,510.21,1.072,.775,true,true],[1274.23,510.97,.924,.658,false],
    [1274.09,512.07,.783,.538,false],[1279.29,511.99,1.085,.69,true],
    [1276.13,525.87,.849,.566,false],[1275.96,527.04,1.156,.844,true],
    [1278.81,527.41,.798,.56,false,true],[1284.77,527.76,.889,.72,false],
    [1288.55,513.24,1.101,.771,true],[1288.38,514.59,.91,.633,false],
    [1288.08,517.33,.809,.572,false],[1287.9,518.81,.916,.734,true]])headstone(...grave)
  tomb(1271.09,524.12)
  tomb(1281.64,527.81)
}
