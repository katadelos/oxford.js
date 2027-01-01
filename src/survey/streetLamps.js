import {grandpontRoads,abingdonRoads,hinkseyRoads} from './southStreetSurvey.js'
import {aldatesStreet} from './southRoads.js'
import {mitres} from './streetProfile.js'
import {plainStreets} from './plainSurvey.js'
import {eastStreets,holywellLine} from './eastSurvey.js'
import {banbury,gilesRoads,woodstock} from './gilesSurvey.js'
import {castleMillDeck} from '../districts/west/castleMillBridgeLevels.js'
import {placed} from '../core/placement.js'
import {site} from '../core/site.js'
import {arcStandard,gasStandard} from '../architecture/lampStandards.js'
import {northRoads,broadCarriageway} from './castleSurvey.js'
import {marketRoads} from './marketSurvey.js'

// A standard set off the tram axis can land in the middle of a path.
// Keep the estimated station along the street, but measure the socket
// from the closest segment of the traced kerb, towards the thresholds.
function onFlags(points,x,z){
  let nearest=Infinity,post
  for(let j=1;j<points.length;j++){
    const [[l,p],[a,b]]=points[j-1],[[r,q],[u,v]]=points[j]
    const dx=u-a,dz=v-b
    if(!dx&&!dz)continue
    const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
    const e=a+dx*t,s=b+dz*t,d=Math.hypot(e-x,s-z)
    if(d>=nearest)continue
    const i=l+(r-l)*t-e,k=p+(q-p)*t-s,f=.42/Math.hypot(i,k)
    post=[e+f*i,s+f*k]
    nearest=d
  }
  return post
}

export function streetLamps(){
  function lamp(x,z,arc=false,dx=0,dz=0) {
    // Hythe's canal bed is three metres below the flags.
    const ground=site(0,0,x,z),level=castleMillDeck(x,z)
    const s=level==null?ground:placed(ground,0,0,0,level-ground.datum)
    // The post stands on the flags. A building footprint here would
    // trim the entire slab back to the lamp and bend its walking line.
    s.obstacle(0,0,.38,.38)
    if(arc)arcStandard(s,0,0,dx,dz)
    else gasStandard(s,{post:'#242824'})
  }
  // Minn POX0066232, Taunt POX0106100: long drop on the west at
  // Carfax and a second standard amongst the bays. POX0107720 shows
  // the pedestal below the library turret. Seat these on the traced
  // flags, keeping the New Inn carriage entrance unobstructed.
  lamp(334.75,335.12,true,.947,-.321)
  lamp(344.52,360.97,true,.925,-.38)
  lamp(369.93,394.42,true,-.933,.36)
  // The remaining stations are estimates. Measure to the mitred kerb
  // on each side. POX0107599 and POX0107723 give the shorter gas lights
  // on the east side below Speedwell and Thames Street.
  const [line,,,sections]=aldatesStreet,normals=mitres(line)
  for(const station of [-427,452,-483,506,536,-558,580,-606,622,-659,682,-703,
    733,-764,787,-814,845,-874,898]){
    const z=Math.abs(station),k=Math.sign(station)
    const j=line.findIndex(([,b])=>b>=z)
    function foot(i){
      const [x,b]=line[i],[u,v]=normals[i],d=k*(sections[i].width/2+.41)
      return [x+d*u,b+d*v]
    }
    const [a,b]=foot(j-1),[A,B]=foot(j),t=(z-b)/(B-b)
    lamp(a+t*(A-a),z)
  }
  // The centre line and the two traced kerbs part company alongside
  // the theatre. Set the inferred standards in the outer course of
  // flags. The pair either side of the theatre door belongs to its bay.
  for(const [x,z] of [[118.31,140.674],[149.03,134.654],[168.78,119.372],
    [185.76,125.658],[201.61,110.898],[216.59,115.345],[227.92,100.521]])lamp(x,z)
  // Assign the documented 1893 scheme to the closest available posts.
  // Carfax and the High (including the Mitre), Cornmarket, Magdalen
  // Street and St Aldate's. Three more standards are in queen.js.
  const electric=new Map([
    [marketRoads[2][0],[4,6,10]],
    [marketRoads[0][0],[3,7,11,14]],
    [northRoads[14][0],[3,4,7]]
  ])
  for(const [line,width,,sections] of [marketRoads[0],marketRoads[2],marketRoads[4],marketRoads[6],northRoads[4],
    ...grandpontRoads,...abingdonRoads,...hinkseyRoads.slice(0,6),northRoads[1],northRoads[2],northRoads[3],northRoads[13],northRoads[14],broadCarriageway,...eastStreets,...plainStreets,...gilesRoads.slice(0,5)]){
    for(let j=1;j<line.length;j++){
      const [a,b]=line[j-1],dx=line[j][0]-a,dz=line[j][1]-b
      const length=Math.hypot(dx,dz)
      if(length<14)continue
      // Worcester Street's lights sit on the coping of the bridge.
      if(line===northRoads[2][0]&&a===-103)continue
      if(line===northRoads[3][0]&&a>=109&&a<240)continue
      // Only the two carriage-canopy lanterns beside the Randolph door
      // (Taunt POX0146872). The churchyard arc follows the traced kerb.
      if(line===northRoads[13][0]&&a===185)continue
      if(line===northRoads[14][0]&&a===229.5){
        lamp(236.65,-8.18,true,dz/length,-dx/length)
        continue
      }
      const plain=plainStreets.some(([path])=>path===line)
      if(a<1300&&b<559&&plain)continue
      // One standard on the nose of the fork. The first Banbury
      // section is still in the open carriageway, west of No. 20.
      if(line===banbury[0]&&j===1)continue
      if(line===banbury[0]&&a===173.7){
        // POX0560620, the corner of the lane between the two yards.
        lamp(167.84,-472.97)
        continue
      }
      const side=(j%2?1:-1)/length
      // Inferred kerb positions along the surveyed carriageways.
      const count=Math.ceil(length/38)
      for(let i=0;i<count;i++){
        // Stagger lamps away from the middle of each frontage, where
        // courts and schools often have their main entrance.
        // The first High Street light stands on the Carfax refuge.
        if(line===marketRoads[2][0]&&j===1)continue
        let t=(i+(sections?.31:.5))/count
        // Keep the north kerb lamp beside the shops west of Park Passage.
        if(line===holywellLine[0]&&a===759&&i===1)t-=2.45/length
        // Stand beside the Infirmary piers, clear of its gate axis.
        if(line===woodstock[0]&&a===58.3)t=.692
        const w=sections?(1-t)*sections[j-1].width+t*sections[j].width:width
        const k=(i%2?-side:side)*(w/2+.42)
        const arc=i===0&&electric.get(line)?.includes(j)
        const x=a+dx*t-k*dz,z=b+dz*t+k*dx
        const run=plain&&sections[j-1].pavements?.[k>0?'right':'left']
        if(run)lamp(...onFlags(run.points,x,z))
        else lamp(x,z,arc,side*dz,-side*dx)
      }
    }
  }
  // POX0066453 and Insall pl 2.23. One at the nose below the
  // Cape, another along the school fence. POX0626470 (1906) for
  // the position of the lamp west of the piano warehouse door.
  for(const p of [[1248.14,488.02],[1247.04,521.94],[1287.24,559.95],[1262.48,551.27],[1299.49,531.87]])lamp(...p)
}
