import {waterSegments,worcesterLake,lakeLevel,hinkseyLake,hinkseyLevel,
  coolingPond,pondLevel,minsterPond,minsterPondLevel,ducklingtonPond,ducklingtonPondLevel} from './valley.js'
import {channels,level} from './channelLevels.js'
import {reachesV2} from '../landscape/v2/channel.js'
import {streamLine} from '../survey/castleSurvey.js'
import {radii,water} from '../districts/west/castleMillPlan.js'
import {millPoint} from '../districts/west/castleMillRace.js'
import {millBridges} from '../districts/west/castleMillBridgeLevels.js'
import {onBridge} from '../survey/botanicSurvey.js'
import {onRoad} from '../survey/folly.js'
import {crossesWater} from '../survey/levels.js'
import {parkLakes} from '../survey/eynshamPark.js'
import {blenheimLake} from '../data/blenheimLake.js'
import {along,canalLevel,upperCanal} from '../survey/lockSites.js'
import {northLocks} from '../survey/northCanal.js'
import {troutSill,lowerPool} from '../survey/godstow.js'
import {bletchleyCrossing} from '../survey/canalBanks.js'
import {bayTail} from './thamesLevels.js'
import {pinkhillGates,swinfordPool} from '../survey/swinfordWater.js'

// See ox_sound_water. All coordinates are survey metres. Keep the same
// wet widths as the surface, including the two arms of the Cherwell and
// the separate channel between Castle Mill's retaining walls.
const stream=0,still=1,bridge=2,drop=3
export function waterSurvey(){
  const rows=[]
  function at(kind,x,z,y,r=0){
    rows.push(kind,x,z,y,r,x,z,y,r)
  }
  function reach(kind,x,z,y,r,u,v,h,R){
    const dx=u-x,dz=v-z,len=Math.hypot(dx,dz)
    if(!len)return
    rows.push(kind,x,z,y,r,u,v,h,R)
    // Only short, steep falls get white water. This catches the side
    // spills at Green and Duke's, the two Osney weirs and all three
    // drops at Iffley. The moving chambers use their actual paddles.
    if(kind===stream&&Math.abs(y-h)>Math.max(.25,.07*len))
      at(drop,(x+u)/2,(z+v)/2,Math.min(y,h),(r+R)/2)
    // Sample at most a metre apart to catch narrow footbridges once
    // the survey is loaded. The road over Magdalen and the double
    // crossing at Folly have separate continuous carriageway profiles.
    const n=Math.ceil(len),central=x>300&&x<1300&&z>200&&z<1100
    let start
    for(let i=0;i<=n;i++){
      const t=i/n,a=x+t*dx,b=z+t*dz
      const wet=crossesWater(a,b)||central&&(onBridge(a,b)||onRoad(a,b))
      if(wet)start??=i
      if(start!==undefined&&(!wet||i===n)){
        // Broad rivers should lap at the kerb on either bank. Carry
        // the source across the wetted span, clear of the approaches.
        // Count stations before projecting. A single sample across a
        // narrow span must have zero length even after rounding.
        const end=wet?i:i-1,k=(start+end)*.5/n
        const w=(r+k*(R-r))*.94/len,side=Math.min(6,(end-start)*len*.5/n)
        const e=x+k*dx,s=z+k*dz,Y=y+k*(h-y)
        rows.push(bridge,e-w*dz,s+w*dx,Y,side,e+w*dz,s-w*dx,Y,side)
        start=undefined
      }
    }
  }
  for(const {x,z,dx,dz,r,dr,level,margin} of waterSegments()){
    const y=level(z,x),h=level(z+dz,x+dx)
    const calm=margin==='cut'||margin==='pound'||margin==='masonry'||
      y===h&&(y===canalLevel||y===upperCanal)
    reach(calm?still:stream,x,z,y,r,x+dx,z+dz,h,r+dr)
  }
  for(const {segments} of reachesV2)for(const {s,e} of segments)
    reach(stream,s.a,s.b,s.y,(s.left+s.right)/2,e.a,e.b,e.y,(e.left+e.right)/2)
  for(const line of channels)for(let i=1;i<line.length;i++){
    const [a,b,r]=line[i-1],[u,v,R]=line[i]
    reach(stream,a,b,level,r,u,v,level,R)
  }
  for(let i=1;i<streamLine.length;i++)
    reach(stream,...streamLine[i-1],water,radii[i-1],...streamLine[i],water,radii[i])
  // The three southern crossings are private floor functions. Hythe
  // Bridge is in the public deck index above.
  for(const {x,z} of millBridges.slice(1))at(bridge,x,z,water,4)

  // Pools and ponds lap softly at the rim and against islands.
  function shore(line,y){
    for(let i=0;i<line.length;i++){
      const [a,b]=line[i],[u,v]=line[(i+1)%line.length]
      rows.push(still,a,b,y,0,u,v,y,0)
    }
  }
  shore(worcesterLake,lakeLevel)
  shore(hinkseyLake,hinkseyLevel)
  shore(coolingPond,pondLevel)
  shore(minsterPond,minsterPondLevel)
  shore(ducklingtonPond,ducklingtonPondLevel)
  shore(blenheimLake,12.88)
  for(const {bank,islands,level} of parkLakes){
    shore(bank,level)
    for(const island of islands)shore(island,level)
  }
  // The Grand Bridge across Blenheim Lake, Sheepwash railway crossing,
  // and Bletchley railway over the Summertown pound (OS 25-inch).
  at(bridge,-7109,-9916,12.88,10)
  at(bridge,-548,-80,water,5)
  const [east,south,width]=bletchleyCrossing
  at(bridge,east,south,canalLevel,width/2)

  // Water falls vertically at a seam between level reaches. The two
  // Castle Mill boils and Hythe outfall follow castleMillSpill.js.
  at(drop,-179,124,water,2)
  at(drop,...millPoint(0,5),water,2)
  at(drop,...millPoint(8.5,11),water,2)
  at(drop,1671,-175,-8.97,3) // King's Mill sluice in marston.js
  const [roundham]=northLocks
  at(drop,...along(roundham,-25,-5.32),roundham.high,2) // northCanal.js offtake
  at(drop,...troutSill,lowerPool,6)
  at(drop,-2491,-2432,lowerPool,4) // Godstow
  rows.push(drop,-777.7,-67.3,bayTail,1,-772.4,-46.1,bayTail,1) // Tumbling Bay
  at(drop,-621,615,level,3) // Osney mill
  at(drop,-632.82,648.78,level,3) // lower mitre
  at(drop,...pinkhillGates[1],swinfordPool,3)
  at(drop,-377,9391,-15.72,4) // Abingdon cut
  rows.push(drop,-441,9325,-15.72,2,-401,9349,-15.72,2) // weir in abBridges.js
  at(drop,-7847,4353,-3,4) // Northmoor
  return new Float32Array(rows)
}
