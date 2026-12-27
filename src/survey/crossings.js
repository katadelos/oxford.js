import {surfaces} from '../world/surfaces.js'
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
import {iffleyDeck} from './iffley.js'
import {villageStationDeck} from '../districts/north/villageStationLevels.js'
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
import {parksBridgeHeight} from '../university/parksLevels.js'
import {osneyDeck} from '../districts/west/osneyLevels.js'
import {plainWestDeck} from '../districts/east/plainWestLevels.js'
import {valeDeck} from '../districts/west/newbridgeLevels.js'
import {standlakeDeck} from '../districts/west/standlakeLevels.js'
import {hardwickDeck} from '../districts/west/hardwickLevels.js'

// Preserve the surveyed order where a landing intersects a second deck.
// Regional envelopes include the complete walkable map, not only the road.
const decks=surfaces()
decks.add(hardwickDeck,[-14017,-355,-13998,-344],true)
decks.add(wallingfordDeck,[9887,17544,9893,17559],true) // Wharf
decks.add(wallingfordDeck,[9954,16977,10197,17104],true) // Stairs, landing and spans
decks.add(bradfordDeck,[9601,17773,9619,17819],true)
decks.add(wallingfordStationDeck,[9170,16933,9230,17010])
decks.add(abBridgeDeck,[-2301,9545,-972,9991],true)
decks.add(abPlatform,[-1197,9183,-1070,9255])
decks.add(abbeyDeck,[-1049,9463,-978,9513],true)
decks.add(iffleyDeck,[1155,1794,1600,1820],true)
decks.add(iffleyDeck,[1155,2716,1600,2948],true)
decks.add(backboneDeck,[48,2039,196,2181],true)
// Grandpont's diagonal crossing reaches beyond the centreline at both ends.
decks.add(southDeck,[-92,961,-39,1011],true)
decks.add(southDeck,[187,1293,208,1305],true)
decks.add(southDeck,[1135,1782,1161,1798],true)
decks.add(southDeck,[270,1847,411,1929],true)
// Standlake includes the wheel floor and the separate Rack End plank.
decks.add(standlakeDeck,[-11598,2040,-11138,2920],true)
decks.add(standlakeDeck,[-10744,2189,-10501,2591],true)
decks.add(standlakeDeck,[-10626,3439,-10501,3620],true)
decks.add(valeDeck,[-11695,1038,-11660,1049],true) // Hardwick
decks.add(valeDeck,[-10869,4620,-10609,5192],true) // Mill, bridge, inns and landing
decks.add(littlemoreDeck,[2494,3885,2686,4055])
// The halt sampler also owns the detached southern platform and Redbridge.
decks.add(haltDeck,[313,1925,361,1973])
decks.add(haltDeck,[665,2692,767,2810])
decks.add(haltDeck,[1329,3664,1391,3726])
decks.add(radleyDeck,[1584,7497,1664,7750])
decks.add(horspathDeck,[4424,2842,4584,3002])
decks.add(horspathDeck,[6190,1736,6350,1896])
decks.add(horspathDeck,[6438,1589,6482,1629]) // Butts Road

const north=surfaces()
// Keep detached approaches in separate cells at the same priority as
// their station. The Woodstock road bridge is well south of the terminus.
north.add(northDeck,[-2537,-5559,-2475,-5497])
north.add(northDeck,[-6311,-10254,-6154,-10123])
north.add(westDeck,[-3577,-4899,-3446,-4820])
north.add(westDeck,[-11400,-1730,-11269,-1651])
// Hanborough's road crowns include the full approaches, the Cassington
// sluice, the City Farm ford and the timber footbridges.
for(const bounds of [
  [-7884,-7844,-7784,-7743],[-6980,-7762,-6930,-7712],[-8011,-2492,-7971,-2452],
  [-4268,-5195,-4158,-5085],[-5883,-6109,-5765,-5991],[-5016,-5593,-4916,-5493],
  [-3991,-7407,-3925,-7321],[-6254,-3712,-6136,-3407],[-6604,-3519,-6552,-3467],
  [-7569,-4659,-7535,-4625],[-8878,-4676,-8850,-4648],[-8002,-4869,-7980,-4847],
  [-6652,-6095,-6617,-6060],[-6825,-3971,-6799,-3945]
])north.add(hanboroughDeck,bounds,true)
north.add(villageStationDeck,[-7761,-7749,-7617,-7649])
north.add(villageStationDeck,[-8076,-2391,-7932,-2290])
north.add(minsterLovellDeck,[-19212,-4847,-18240,-4591],true)
north.add(windrushCrossing,[-23770,-5440,-21080,-4109],true)
north.add(burfordDeck,[-25974,-6038,-25616,-5757],true)
north.add(crawleyDeck,[-17161,-5265,-17123,-5213],true)
north.add(crawleyDeck,[-16813,-4550,-16738,-4480],true)
north.add(crawleyDeck,[-17126,-5669,-17108,-5650],true)
north.add(crawleyDeck,[-17058,-5293,-17017,-5252],true)
north.add(coggesDeck,[-16818,-4542,-14717,-3140],true)
// The steps to the chapel lie beyond the canted market frontage.
north.add(marketDeck,[-15578,-3082,-15574,-3078])
north.add(marketDeck,[-15430,-3230,-15419,-3130])
north.add(duckRoadDeck,[-15948,-2433,-15886,-2285])
// Goods yard, Curbridge crown, then both the platform and road ramps.
north.add(stationDeck,[-15224,-2536,-15177,-2490])
north.add(stationDeck,[-17138,-1822,-16936,-1620])
north.add(stationDeck,[-15464,-2465,-15316,-2308])
north.add(duckMillDeck,[-15803,-2670,-14842,-780],true)
north.add(witneyDeck,[-15300,-3750,-15170,-3620],true)
north.add(blenheimSteps,[-6934,-9637,-6848,-9518])
north.add(blenheimDeck,[-7170,-9977,-7048,-9855],true)
north.add(troutDeck,[-2548,-2758,-2543,-2725],true)
// The two field steps use their own local ramps beyond the main group.
north.add(wolvercotDeck,[-4763,-4195,-4750,-4182],true)
north.add(wolvercotDeck,[-2518,-5289,-2505,-5277],true)
north.add(wolvercotDeck,[-1763,-3463,-1195,-3081],true)
north.add(wolvercotDeck,[-3380,-2976,-2323,-2240],true)
// Sparsey, the Kidlington road and station bridges, and the three
// intervening watercourses south of the timber span.
north.add(crossingDeck,[825,-5570,1310,-5370],true)
north.add(crossingDeck,[-2795,-8538,-2648,-8422],true)
north.add(crossingDeck,[-1112,-8790,-1080,-8758],true)
north.add(crossingDeck,[-569,-7589,-351,-7280],true)
north.add(kidlingtonStationDeck,[-2697,-8447,-2660,-8251])
north.add(thruppDeck,[-3100,-9600,-2600,-8800],true)

const channels=surfaces()
channels.add(canalDeck,[-616,-829,-86,222],true)
// Include towpath landings, turf shoulders and the long Green Lock apron.
// The Roundham and Duke's Cut groups also contain arches 226 and 232.
const chambers=[
  [-2687,-7568,-2589,-7459],[-1873,-6350,-1782,-6260],
  [-2304,-4262,-2144,-4066],[-1696,-3414,-1605,-3323],[-514,-167,-430,-85]
]
for(const bounds of chambers)channels.add(lockDeck,bounds,true)
channels.add(canalBanksDeck,[-1014,-2539,-992,-2520],true)
channels.add(canalBanksDeck,[-849,-2276,-826,-2257],true)
channels.add(canalBanksDeck,[-607,-838,-601,-820],true) // Walton Bridge return
for(const bounds of chambers)channels.add(northCanalDeck,bounds,true)
channels.add(northCanalDeck,[-2316,-7037,-2248,-6969],true)
channels.add(northCanalDeck,[-2124,-6860,-2055,-6792],true)
channels.add(northCanalDeck,[-2060,-5100,-1992,-5032],true)

const west=surfaces()
west.add(hayfieldDeck,[-570,-1692,-547,-1674],true)
west.add(aristotleDeck,[-543,-1411,-501,-1396],true)
// Botley causeway and Binsey Lane, Tumbling Bay, the backwaters and
// the Thames crossing, then the mill and both sides of the lock.
west.add(osneyDeck,[-1963,184,-1277,289],true)
west.add(osneyDeck,[-1198,86,-1168,116],true)
west.add(osneyDeck,[-860,-84,-645,-39],true)
west.add(osneyDeck,[-896,240,-658,475],true)
west.add(osneyDeck,[-718,586,-596,686],true)

const east=surfaces()
east.add(cherwellDeck,[1616,-168,1646,-163],true)
east.add(cherwellDeck,[1170,7,1660,93],true)
east.add(cherwellDeck,[1609,173,1635,186],true)
east.add(cherwellDeck,[1170,263,1527,314],true)
east.add(cherwellDeck,[1385,400,1397,421],true)
east.add(plainWestDeck,[1150,499,1179,508],true)
east.add(plainWestDeck,[1083,704,1121,731],true)

export function crossesWater(a,b){
  return decks.height(a,b,true)!=null||north.height(a,b,true)!=null||
    channels.height(a,b,true)!=null||west.height(a,b,true)!=null||
    east.height(a,b,true)!=null||parksBridgeHeight(a,b)!=null
}
export {decks,north,channels,west,east}
