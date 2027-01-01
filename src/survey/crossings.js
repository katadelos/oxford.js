import {castleMillDeck} from '../districts/west/castleMillBridgeLevels.js'
import {osneyFootbridge,meadowDeck,waltonDeck} from '../districts/west/railStationLevels.js'
import {castleMillFloor} from '../districts/west/castleMillMargins.js'
import {landingHeight} from '../districts/east/marstonLevels.js'
import {stationDeck as wallingfordStationDeck} from '../districts/south/wallingfordStationLevels.js'
import {lockDeck} from '../water/lockLevels.js'
import {canalBanksDeck,hayfieldDeck} from '../water/canalBankLevels.js'
import {northCanalDeck} from '../water/northCanalLevels.js'
import {littlemoreDeck} from '../rail/littlemoreLevels.js'
import {westDeck} from '../rail/westStationLevels.js'
import {radleyDeck} from '../rail/radleyLevels.js'
import {northDeck} from '../rail/northStationLevels.js'
import {haltDeck} from '../rail/haltLevels.js'
import {abbeyDeck} from '../districts/south/abAbbeyLevels.js'
import {bradfordDeck} from '../districts/south/bradfordLevels.js'
import {wallingfordDeck} from '../districts/south/wallingfordRiverLevels.js'
import {abBridgeDeck} from '../districts/south/abBridgeLevels.js'
import {abPlatform} from '../districts/south/abStationLevels.js'
import {crossingDeck} from '../districts/north/kidlingtonCrossingLevels.js'
import {kidlingtonStationDeck} from '../districts/north/kidlingtonStationLevels.js'
import {horspathDeck} from '../districts/east/horspathLevels.js'
import {iffleyDeck,ferryDeck} from './iffley.js'
import {villageStationDeck} from '../districts/north/villageStationLevels.js'
import {uplandDeck} from './evenlodeUplandsWater.js'
import {hanboroughDeck} from '../districts/north/hanboroughLevels.js'
import {windrushCrossing} from '../districts/north/windrushCrossingLevels.js'
import {burfordDeck} from '../districts/north/burfordBridgeLevels.js'
import {minsterLovellDeck} from '../districts/north/minsterBridgeLevels.js'
import {crawleyDeck} from '../districts/north/crawleyMillLevels.js'
import {coggesDeck} from '../districts/north/coggesRiverLevels.js'
import {duckRoadDeck} from '../districts/north/duckRoadLevels.js'
import {duckMillDeck} from '../districts/north/ducklingtonLevels.js'
import {marketDeck} from '../districts/north/witneyHillLevels.js'
import {stationDeck} from '../districts/north/witneyStationLevels.js'
import {witneyDeck} from '../districts/north/witneyBridgeLevels.js'
import {blenheimSteps} from '../districts/north/blenheimPalaceLevels.js'
import {blenheimDeck} from '../districts/north/blenheimBridgeLevels.js'
import {troutDeck} from '../districts/north/godstowLevels.js'
import {wolvercotDeck} from '../districts/north/wolvercotBridgeLevels.js'
import {thruppDeck} from '../districts/north/thruppLevels.js'
import {aristotleDeck} from '../districts/north/aristotleLevels.js'
import {backboneDeck} from '../districts/west/backboneLevels.js'
import {cherwellDeck} from '../districts/east/magdalenLevels.js'
import {southDeck} from './grandpontSurvey.js'
import {canalDeck} from '../water/canalLevels.js'
import {crossings,parksBridgeHeight} from '../university/parksLevels.js'
import {osneyDeck} from '../districts/west/osneyLevels.js'
import {plainWestDeck} from '../districts/east/plainWestLevels.js'
import {bridgeLevel,bridgeSite} from '../districts/west/valeBridgeLevels.js'
import {brookBridges} from '../districts/west/berkshireLevels.js'
import {valeDeck} from '../districts/west/newbridgeLevels.js'
import {deck as bamptonRail} from './curbridgeValeRail.js'
import {deck as alvescotDeck,bridges as shillBridges,railBridges,cartway} from './burfordValeLevels.js'
import {fords} from './signet.js'
import {bridges as thamesBridges} from './southmoorValeWater.js'
import {standlakeDeck} from '../districts/west/standlakeLevels.js'
import {swinfordDeck} from '../districts/west/swinfordLevels.js'
import {swinfordLockDeck} from '../districts/west/swinfordLockLevels.js'
import {hardwickDeck} from '../districts/west/hardwickLevels.js'

// Preserve the surveyed order where a landing intersects a second deck.
// Regional envelopes include the complete walkable map, not only the road.
export function registerCrossings({deck,paved}){
  for(const q of [...brookBridges,...shillBridges,...thamesBridges.map(bridgeSite)]){
    const r=Math.max(q.east,q.west)+q.w/2
    deck((a,b)=>bridgeLevel(q,a,b),[q.a-r,q.b-r,q.a+r,q.b+r],true)
  }
  deck(swinfordDeck,[-7235,-2548,-7040,-2410],true) // Eynsham railway
  deck(swinfordDeck,[-7030,-2430,-6960,-2360],true) // Wharf Stream
  deck(swinfordDeck,[-6825,-2240,-6550,-1950],true) // Toll bridge
  deck(swinfordLockDeck,[-7082,-662,-6905,-552],true) // Pinkhill
  deck(swinfordLockDeck,[-7210,108,-7145,210],true) // Langley Weir
  deck(hardwickDeck,[-14017,-355,-13998,-344],true)
  deck(wallingfordDeck,[9887,17544,9893,17559],true) // Wharf
  deck(wallingfordDeck,[9954,16977,10197,17104],true) // Stairs, landing and spans
  deck(bradfordDeck,[9601,17773,9619,17819],true)
  deck(wallingfordStationDeck,[9170,16933,9230,17010])
  deck(abBridgeDeck,[-2301,9545,-972,9991],true)
  deck(abPlatform,[-1197,9183,-1070,9255])
  deck(abbeyDeck,[-1049,9463,-978,9513],true)
  deck(iffleyDeck,[1155,1794,1600,1820],true)
  deck(iffleyDeck,[1155,2716,1600,2948],true)
  deck(ferryDeck,[1407,1967,1419,1977],true)
  deck(ferryDeck,[1588,2837,1640,2866],true)
  deck(backboneDeck,[48,2039,196,2181],true)
  // Grandpont's diagonal crossing reaches beyond the centreline at both ends.
  deck(southDeck,[-92,961,-39,1012],true)
  deck(southDeck,[187,1293,208,1305],true)
  deck(southDeck,[1135,1782,1161,1798],true)
  deck(southDeck,[270,1847,411,1929],true)
  // Standlake includes the wheel floor and the separate Rack End plank.
  deck(standlakeDeck,[-11968,1644,-11926,1688],true)
  deck(standlakeDeck,[-11376,971,-11293,1047],true)
  deck(standlakeDeck,[-11598,2040,-11138,2920],true)
  deck(standlakeDeck,[-10744,2189,-10501,2591],true)
  deck(standlakeDeck,[-10626,3439,-10501,3620],true)
  deck(valeDeck,[-11597,1038,-11564,1049],true) // Hardwick
  deck(valeDeck,[-10869,4620,-10609,5192],true) // Mill, bridge, inns and landing
  deck.overpass(bamptonRail,[-18457,-755,-18399,-618]) // Lew bridge
  deck.overpass(bamptonRail,[-20642,378,-20355,611]) // Bampton platforms and road bridge
  deck(bamptonRail,[-20884,684,-20781,745]) // Two boarded crossings
  deck(bamptonRail,[-19609,-56,-19597,-44]) // Lew level crossing
  deck(alvescotDeck,[-24300,-2048,-24205,-1998],true) // Shilton ford and boards
  for(const [line,w] of fords){
    const x=line.map(p=>p[0]),z=line.map(p=>p[1]),r=w/2
    deck((a,b)=>cartway(line,w,a,b),[Math.min(...x)-r,Math.min(...z)-r,Math.max(...x)+r,Math.max(...z)+r],true)
  }
  for(const {a,b,west,east} of railBridges){
    const r=Math.max(west,east)+4
    deck.overpass(alvescotDeck,[a-r,b-r,a+r,b+r])
  }
  deck(alvescotDeck,[-23324,2294,-23230,2384]) // Alvescot platform
  deck.overpass(littlemoreDeck,[2494,3885,2686,4055])
  // The halt sampler also owns the detached southern platform and Redbridge.
  deck(haltDeck,[313,1925,361,1973])
  deck.overpass(haltDeck,[635,2680,770,2810])
  deck(haltDeck,[1329,3664,1391,3726])
  deck.overpass(radleyDeck,[1584,7497,1664,7750])
  deck(horspathDeck,[4424,2842,4584,3002])
  deck(horspathDeck,[6190,1736,6350,1896])
  deck(horspathDeck,[6438,1589,6482,1629]) // Butts Road

  deck.overpass(landingHeight,[800,-2485,966,-2467])
  for(const [x,z,X,Z,w] of crossings){
    const r=w/2
    deck(parksBridgeHeight,[Math.min(x,X)-r,Math.min(z,Z)-r,Math.max(x,X)+r,Math.max(z,Z)+r],true)
  }

  // Keep detached approaches in separate cells at the same priority as
  // their station. The Woodstock road bridge is well south of the terminus.
  deck.overpass(northDeck,[-2537,-5559,-2475,-5497])
  deck(northDeck,[-6311,-10254,-6154,-10123])
  deck(westDeck,[-3577,-4899,-3446,-4820])
  deck(westDeck,[-11400,-1730,-11269,-1651])
  // Hanborough's road crowns include the full approaches, the Cassington
  // sluice, the City Farm ford and the timber footbridges.
  for(const bounds of [
    [-7884,-7844,-7784,-7743],[-6980,-7762,-6930,-7712],[-8011,-2492,-7971,-2452],
    [-4268,-5195,-4158,-5085],[-5883,-6109,-5765,-5991],[-5016,-5593,-4916,-5493],
    [-3991,-7407,-3925,-7321],[-6254,-3712,-6136,-3407],[-6604,-3519,-6552,-3467],
    [-7569,-4659,-7535,-4625],[-8878,-4676,-8850,-4648],[-8002,-4869,-7980,-4847],
    [-6652,-6095,-6617,-6060],[-6825,-3971,-6799,-3945]
  ])deck(hanboroughDeck,bounds,true)
  deck(villageStationDeck,[-7761,-7749,-7617,-7649])
  deck(villageStationDeck,[-8076,-2391,-7932,-2290])
  deck(minsterLovellDeck,[-19212,-4847,-18240,-4591],true)
  deck(windrushCrossing,[-23770,-5440,-21080,-4109],true)
  deck(burfordDeck,[-25974,-6038,-25616,-5757],true)
  deck(crawleyDeck,[-17161,-5265,-17123,-5213],true)
  deck(crawleyDeck,[-16813,-4550,-16738,-4480],true)
  deck(crawleyDeck,[-17126,-5669,-17108,-5650],true)
  deck(crawleyDeck,[-17058,-5293,-17017,-5252],true)
  deck(uplandDeck,[-12435,-9061,-12402,-9019],true)
  deck(uplandDeck,[-11685,-9971,-11673,-9923],true)
  deck(coggesDeck,[-16818,-4542,-14717,-3140],true)
  // The steps to the chapel lie beyond the canted market frontage.
  deck(marketDeck,[-15578,-3082,-15574,-3078])
  deck(marketDeck,[-15430,-3230,-15419,-3130])
  deck.overpass(duckRoadDeck,[-15948,-2433,-15886,-2285])
  // Goods yard, Curbridge crown, then both the platform and road ramps.
  deck(stationDeck,[-15224,-2536,-15177,-2490])
  deck.overpass(stationDeck,[-17138,-1822,-16936,-1620])
  deck.overpass(stationDeck,[-15464,-2465,-15316,-2308])
  deck(duckMillDeck,[-15803,-2670,-14842,-780],true)
  deck(witneyDeck,[-15300,-3750,-15170,-3620],true)
  deck(blenheimSteps,[-6934,-9637,-6848,-9518])
  deck(blenheimDeck,[-7170,-9977,-7048,-9855],true)
  deck(troutDeck,[-2548,-2758,-2543,-2725],true)
  // The two field steps use their own local ramps beyond the main group.
  deck(wolvercotDeck,[-4763,-4195,-4750,-4182],true)
  deck(wolvercotDeck,[-2518,-5289,-2505,-5277],true)
  deck(wolvercotDeck,[-1763,-3463,-1195,-3081],true)
  deck(wolvercotDeck,[-3380,-2976,-2323,-2240],true)
  // Sparsey, the Kidlington road and station bridges, and the three
  // intervening watercourses south of the timber span.
  deck(crossingDeck,[825,-5570,1310,-5370],true)
  deck(crossingDeck,[-2795,-8538,-2648,-8422],true)
  deck(crossingDeck,[-1112,-8790,-1080,-8758],true)
  deck(crossingDeck,[-569,-7589,-351,-7280],true)
  deck(kidlingtonStationDeck,[-2697,-8447,-2660,-8251])
  deck(thruppDeck,[-3100,-9600,-2600,-8800],true)

  deck(castleMillDeck,[-196,139,-47,432],true)
  deck.inside(castleMillFloor,[-270,60,-45,496])

  deck.overpass(meadowDeck,[-840,-1358,-680,-1322])
  deck.overpass(osneyFootbridge,[-502,459,-443,475])
  deck(waltonDeck,[-760,-853,-620,-819],true)
  deck(canalDeck,[-616,-829,-554,-797],true)
  deck(canalDeck,[-494,-141,-471,-89],true)
  deck(canalDeck,[-124,186,-84,226],true)
  // Include towpath landings, turf shoulders and the long Green Lock apron.
  // The Roundham and Duke's Cut groups also contain arches 226 and 232.
  const chambers=[
    [-2687,-7568,-2589,-7459],[-1873,-6350,-1782,-6260],
    [-2304,-4262,-2144,-4066],[-1696,-3414,-1605,-3323],[-514,-167,-430,-85]
  ]
  for(const bounds of chambers)deck(lockDeck,bounds,true)
  deck(canalBanksDeck,[-1014,-2539,-992,-2520],true)
  deck(canalBanksDeck,[-849,-2276,-826,-2257],true)
  deck(canalBanksDeck,[-607,-838,-601,-797],true) // Walton Bridge return
  for(const bounds of chambers)deck(northCanalDeck,bounds,true)
  deck(northCanalDeck,[-2316,-7037,-2248,-6969],true)
  deck(northCanalDeck,[-2124,-6860,-2055,-6792],true)
  deck(northCanalDeck,[-2060,-5100,-1992,-5032],true)

  paved(hayfieldDeck,[-570,-1692,-547,-1674],true)
  paved(aristotleDeck,[-543,-1411,-501,-1396],true)
  // Botley causeway and Binsey Lane, Tumbling Bay, the backwaters and
  // the Thames crossing, then the mill and both sides of the lock.
  paved(osneyDeck,[-1967,184,-1273,289],true)
  paved(osneyDeck,[-1198,86,-1168,116],true)
  paved(osneyDeck,[-860,-84,-645,-39],true)
  paved(osneyDeck,[-896,240,-658,475],true)
  paved(osneyDeck,[-718,586,-596,686],true)

  paved(cherwellDeck,[1616,-168,1646,-163],true)
  paved(cherwellDeck,[1170,7,1660,93],true)
  paved(cherwellDeck,[1609,173,1635,186],true)
  paved(cherwellDeck,[1170,263,1527,314],true)
  paved(cherwellDeck,[1385,400,1397,421],true)
  paved(plainWestDeck,[1150,499,1179,508],true)
  paved(plainWestDeck,[1083,704,1121,731],true)
}
