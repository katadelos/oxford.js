import {grandpontRoads,abingdonRoads,hinkseyRoads} from './southStreetSurvey.js'
import {aldatesLine} from './southRoads.js'
import {plainStreets} from './plainSurvey.js'
import {eastStreets,holywellLine} from './eastSurvey.js'
import {gilesRoads} from './gilesSurvey.js'
import {site} from '../core/site.js'
import {arcStandard} from '../districts/central/pavement.js'
import {northRoads,broadCarriageway} from './castleSurvey.js'
import {marketRoads} from './marketSurvey.js'

export function streetLamps(){
  const iron='#242824',collar={ornament:iron}
  function lamp(x,z,arc=false,dx=0,dz=0) {
    const s=site(x,z,x,z)
    // The post stands on the flags. A building footprint here would
    // trim the entire slab back to the lamp and bend its walking line.
    s.obstacle(x,z,.38,.38)
    if(arc)return arcStandard(s,x,z,dx,dz)
    for(const [y,r,t,h] of [[.09,.21,.21,.18],[.49,.16,.12,.64],[.88,.17,.11,.14],[2,.077,.055,2.16],[3.12,.11,.11,.1],[3.23,.07,.21,.14],[3.56,.19,.28,.54],[3.86,.33,.33,.07],[4,.33,.071,.22],[4.18,.057,.057,.14]])
      // The collars carry the shaft and the lantern even in the compact scene.
      s.cyl(x,y,z,t,r,h,y===3.56?{gas:'#e4dabb'}:y===.88||y===3.12||y===3.23?collar:iron,y>3.17?4:10)
    for(const d of [-1,1]){
      s.beam(x+.19*d,3.29,z,x+.29*d,3.84,z,.03,iron)
      s.beam(x,3.29,z+.19*d,x,3.84,z+.29*d,.03,iron)
    }
    s.box(x,2.83,z,.75,.046,.046,iron)
    s.ball(x,4.27,z,.065,.085,.065,iron)
  }
  // Assign the documented 1893 scheme to the closest available posts.
  // Carfax and the High (including the Mitre), Cornmarket, Magdalen
  // Street and St Aldate's. Three more standards are in queen.js.
  const aldates=aldatesLine.slice(0,15)
  const electric=new Map([
    [marketRoads[2][0],[1,4,6,10]],
    [marketRoads[0][0],[3,7,11,14]],
    [northRoads[14][0],[3,4,7]],
    [aldates,[3,5]]
  ])
  for(const [line,width,,sections] of [marketRoads[0],marketRoads[2],marketRoads[4],marketRoads[6],northRoads[4],
    [aldates,9.2],...grandpontRoads,...abingdonRoads,...hinkseyRoads.slice(0,6),northRoads[1],northRoads[2],northRoads[3],northRoads[13],northRoads[14],broadCarriageway,...eastStreets,...plainStreets,...gilesRoads.slice(0,5)]){
    for(let j=1;j<line.length;j++){
      const [a,b]=line[j-1],dx=line[j][0]-a,dz=line[j][1]-b
      const length=Math.hypot(dx,dz)
      if(length<14)continue
      // Only the two carriage-canopy lanterns beside the Randolph door
      // (Taunt POX0146872). The churchyard arc follows the traced kerb.
      if(line===northRoads[13][0]&&a===185)continue
      if(line===northRoads[14][0]&&a===229.5){
        lamp(236.65,-8.18,true,dz/length,-dx/length)
        continue
      }
      if(a<1300&&b<559&&plainStreets.some(([path])=>path===line))continue
      const side=(j%2?1:-1)/length
      // Inferred kerb positions along the surveyed carriageways.
      const count=Math.ceil(length/38)
      for(let i=0;i<count;i++){
        // Stagger lamps away from the middle of each frontage, where
        // courts and schools often have their main entrance.
        // The first bay on the High starts in Carfax. Set its inferred
        // post back along the kerb, clear of the St Aldate's crossing.
        let t=(i+(line===marketRoads[2][0]&&j===1?.56:sections?.31:.5))/count
        // Keep the north kerb lamp beside the shops west of Park Passage.
        if(line===holywellLine[0]&&a===759&&i===1)t-=2.45/length
        const w=sections?(1-t)*sections[j-1].width+t*sections[j].width:width
        const k=(i%2?-side:side)*(w/2+.42)
        const arc=i===0&&electric.get(line)?.includes(j)
        lamp(a+dx*t-k*dz,b+dz*t+k*dx,arc,side*dz,-side*dx)
      }
    }
  }
  for(const p of [[1239.6,482.8],[1260.1,509.85],[1260.17,550.11],[1242.82,534.44],[1296.8,531.87]])lamp(...p)
}
