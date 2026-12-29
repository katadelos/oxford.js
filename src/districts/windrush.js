import {buildEvenlodeUplands} from './north/evenlodeUplands.js'
import {buildEvenlodeSouth} from './north/evenlodeUplandsSouth.js'
import {buildEvenlodeNorth} from './north/evenlodeUplandsNorth.js'
import {buildWilcote} from './north/evenlodeUplandsWilcote.js'
import {witneyRoadFarms} from './north/witneyRoadFarms.js'
import {westEndYards} from './north/westEndYards.js'
import {woodGreen} from './north/woodGreen.js'
import {crawleyMill} from './north/crawleyMill.js'
import {crawleyMeadows} from './north/crawleyMeadows.js'
import {buryCroft} from './north/buryCroft.js'
import {coggesGardens} from './north/coggesGardens.js'
import {witneyGardens} from './north/witneyGardens.js'
import {witneyBacks} from './north/witneyBacks.js'
import {windrushFields} from './north/windrushFields.js'
import {coggesVillage} from './north/coggesVillage.js'
import {coggesFarm} from './north/coggesFarm.js'
import {witneyMills} from './north/witneyMills.js'
import {coggesRiver} from './north/coggesRiver.js'
import {duckRoad} from './north/duckRoad.js'
import {windrushChurches} from './north/windrushChurches.js'
import {windrushCrossings} from './north/windrushCrossings.js'
import {swinbrook} from './north/swinbrook.js'
import {leafieldForest} from './north/leafieldForest.js'
import {leafieldFields} from './north/leafieldFields.js'
import {leafieldSouth} from './north/leafieldSouth.js'
import {leafieldVillage} from './north/leafieldVillage.js'
import {asthall} from './north/asthall.js'
import {worsham} from './north/worsham.js'
import {fulbrook} from './north/fulbrook.js'
import {fulbrookUplandsWest} from './fulbrookUplandsWest.js'
import {fulbrookUplandsEast} from './fulbrookUplandsEast.js'
import {fulbrookUplandsShipton} from './north/fulbrookUplandsShipton.js'
import {fulbrookUplandsFields} from './north/fulbrookUplandsFields.js'
import {towerFields} from './north/towerFields.js'
import {windrushOutskirts} from './north/windrushOutskirts.js'
import {curbridge} from './north/curbridge.js'
import {crawleyNorth} from './north/crawleyNorth.js'
import {haileyUplands} from './north/haileyUplands.js'
import {haileyVillage} from './north/haileyVillage.js'
import {haileyNorthVillages} from './north/haileyNorthVillages.js'
import {ducklingtonOuter} from './north/ducklingtonOuter.js'
import {burfordFarms} from './north/burfordFarms.js'
import {burford} from './north/burford.js'
import {burfordLanes} from './north/burfordLanes.js'
import {minsterLovell} from './north/minsterLovell.js'
import {minsterFarm} from './north/minsterFarm.js'
import {minsterChurch} from './north/minsterChurch.js'
import {minsterHall} from './north/minsterHall.js'
import {charterville} from './north/charterville.js'
import {towerHill} from './north/towerHill.js'
import {witneyUnion} from './north/witneyUnion.js'
import {witneyPark} from './north/witneyPark.js'
import {witneyMeadows} from './north/witneyMeadows.js'
import {witneySouth} from './north/witneySouth.js'
import {witneyMount} from './north/witneyMount.js'
import {witneyWestEnd} from './north/witneyWestEnd.js'
import {witneyStation} from './north/witneyStation.js'
import {witneyNewland} from './north/witneyNewland.js'
import {witneyApproaches} from './north/witneyApproaches.js'
import {witneyBridge} from './north/witneyBridge.js'
import {witneyGreen} from './north/witneyGreen.js'
import {ducklington} from './north/ducklington.js'
import {witneyCorn} from './north/witneyCorn.js'
import {duckWest} from './north/duckWest.js'
import {witneyMarket} from './north/witneyMarket.js'
import {district} from './district.js'

// The staged valley and the full outskirts survey run the same builders in order.
export const windrushBuilders=[
  buildEvenlodeUplands,buildWilcote,buildEvenlodeNorth,buildEvenlodeSouth,
  witneyRoadFarms,
  towerFields,curbridge,crawleyNorth,ducklingtonOuter,windrushOutskirts,
  haileyUplands,haileyVillage,haileyNorthVillages,
  leafieldFields,leafieldForest,leafieldSouth,leafieldVillage,
  fulbrook,swinbrook,asthall,worsham,burfordFarms,
  fulbrookUplandsWest,fulbrookUplandsEast,fulbrookUplandsShipton,fulbrookUplandsFields,
  windrushCrossings,windrushChurches,burford,burfordLanes,minsterLovell,minsterFarm,minsterChurch,minsterHall,charterville,
  westEndYards,woodGreen,crawleyMill,crawleyMeadows,buryCroft,
  windrushFields,witneyBacks,witneyGardens,coggesGardens,
  coggesRiver,witneyMills,coggesFarm,coggesVillage,
  witneySouth,witneyMeadows,towerHill,witneyUnion,witneyPark,duckRoad,
  witneyMount,witneyStation,witneyNewland,witneyWestEnd,witneyCorn,witneyApproaches,witneyBridge,witneyGreen,witneyMarket,ducklington,duckWest
]
export function* buildWindrush(s){
  const {lots,finish}=district()
  for(const build of windrushBuilders)build(lots)
  yield* finish(s)
}
