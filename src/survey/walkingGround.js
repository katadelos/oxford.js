import {stationDeck as wallingfordStationDeck} from '../districts/south/wallingfordStation.js'
import {lockDeck} from '../water/canalLocks.js'
import {canalBanksDeck} from '../water/canalBanks.js'
import {northCanalDeck} from '../water/northCanal.js'
import {littlemoreDeck} from '../rail/littlemore.js'
import {westDeck} from '../rail/westStations.js'
import {radleyDeck} from '../rail/radleyStation.js'
import {northDeck} from '../rail/northStations.js'
import {haltDeck} from '../rail/halts.js'
import {abbeyDeck} from '../districts/south/abAbbey.js'
import {bradfordDeck} from '../districts/south/bradfordBridge.js'
import {wallingfordDeck} from '../districts/south/wallingfordRiver.js'
import {abBridgeDeck} from '../districts/south/abBridges.js'
import {abPlatform} from '../districts/south/abStation.js'
import {crossingDeck} from '../districts/north/kidlingtonCrossings.js'
import {kidlingtonStationDeck} from '../districts/north/kidlingtonStation.js'
import {horspathDeck} from '../districts/east/horspathRail.js'
import {iffleyDeck} from './iffley.js'
import {villageStationDeck} from '../districts/north/villageStations.js'
import {hanboroughDeck} from '../districts/north/hanborough.js'
import {lambFloor} from '../districts/north/lambLevels.js'
import {terraceFloor} from '../colleges/worcesterLevels.js'
import {eagleFloor} from '../districts/north/eagleLevels.js'
import {museumFloor} from '../university/ashmoleanLevels.js'
import {millDeck} from './witneyMill.js'
import {nearMill,millClear} from '../activity/millProduction.js'
import {windrushCrossing} from '../districts/north/windrushCrossings.js'
import {burfordDeck} from '../districts/north/burfordLanes.js'
import {minsterLovellDeck} from '../districts/north/minsterLovell.js'
import {crawleyDeck} from '../districts/north/crawleyMill.js'
import {coggesDeck} from '../districts/north/coggesRiver.js'
import {duckRoadDeck} from '../districts/north/duckRoad.js'
import {duckMillDeck} from '../districts/north/ducklington.js'
import {marketDeck} from '../districts/north/witneyHill.js'
import {stationDeck} from '../districts/north/witneyStation.js'
import {witneyDeck} from '../districts/north/witneyBridge.js'
import {blenheimSteps} from '../districts/north/blenheimPalace.js'
import {blenheimDeck} from '../districts/north/blenheimPark.js'
import {troutDeck} from '../districts/north/godstow.js'
import {wolvercotDeck} from '../districts/north/wolvercotBridges.js'
import {thruppDeck} from '../districts/north/thruppBridge.js'
import {kebleHeight} from '../colleges/kebleLawn.js'
import {hayfieldDeck} from '../districts/north/hayfieldCanal.js'
import {aristotleDeck} from '../districts/north/aristotle.js'
import {backboneDeck} from '../districts/west/backbone.js'
import {headingtonDeck} from '../districts/east/headington.js'
import {cherwellDeck} from '../districts/east/magdalenLandscape.js'
import {southDeck} from './grandpontSurvey.js'
import {motteLevel} from '../districts/west/motte.js'
import {castleMillFloor} from '../districts/west/castleMillMargins.js'
import {canalDeck} from '../water/navigation.js'
import {canalWharfLevel} from '../districts/west/canalWharfLevels.js'
import {inValleyWater} from '../water/valley.js'
import {parksBridgeHeight} from '../university/universityParks.js'
import {landingHeight} from '../districts/east/marstonFerry.js'
import {railHeight} from '../districts/west/railStation.js'
import {crossingHeight} from '../rail/gates.js'
import {osneyDeck} from '../districts/west/osney.js'
import {plainWestDeck} from '../districts/east/plainWest.js'
import {bridgeHeight} from './botanicSurvey.js'
import {churchBase,churchDeck,nearChurch} from '../colleges/stPeterPlan.js'
import {broadHeight} from '../districts/radcliffe/radcliffeBroad.js'
import {maryDeck} from './maryDeck.js'
import {examinationDeck} from './examinationPorch.js'
import {schoolsHeight} from './radcliffeSurvey.js'
import {grid} from './southRoads.js'
import {inSouth,clearSouth,walkingHeight} from '../districts/south.js'
import {valeDeck} from '../districts/west/vale.js'
import {standlakeDeck} from '../districts/west/standlake.js'
import {freeYards} from '../districts/west.js'
import {heightAt} from '../landscape/terrain.js'

// Route compilation and live footsteps must agree at thresholds and on decks.
export function walkingGround(s,{inPlot,pavement},sites){
  function streetClear(x,z){
    const [a,b]=grid(x,z)
    if(nearMill(x,z)){
      const hall=millClear(a,b)
      if(hall!==undefined)return hall
    }
    const central=(a>=-800&&a<=0&&b>=-950&&b<=350)||a>=-425&&a<=750&&b>=-640&&b<=(a<255?495:355)
    const east=a>750&&a<=1400&&b>=-120&&b<=588
    const ebbes=a>=-210&&a<255&&b>=495&&b<=960
    const westBank=a>=-1300&&a<=-210&&b>=-780&&b<=900||a>=-3250&&a< -1300&&b>=-200&&b<=1000
    const manor=a>=-650&&a<110&&b>=-1800&&b<=-640
    const parks=a>=110&&a<=1430&&b>=-1650&&b<=-120
    const marston=a>=0&&a<=2520&&b>=-2795&&b<=(a<1050?-1490:150)
    const plain=a>=1083&&a<=1586&&b>=356&&b<=824&&(a<1445||b<835-(a-1445)*.69)
    const villages=a>=1500&&a<=3700&&b>=-4700&&b<=-1900||
      a>=1950&&a<=3050&&b>=-5950&&b<=-4650||
      a>=2400&&a<=4800&&b>=-1900&&b<=-100||
      a>=2950&&a<=5500&&b>=-1500&&b<=600
    const southEast=a>=300&&a<=4300&&b>=2000&&b<=4250||
      a>=950&&a<=2300&&b>=4200&&b<=9460||
      a>=-1340&&a<=950&&b>=8710&&b<=9530||
      a>=5350&&a<=8350&&b>=-2100&&b<=200||
      a>=1200&&a<=4750&&b>=600&&b<=3900||
      a>=3950&&a<=6850&&b>=850&&b<=2850
    const approach=a>=1400&&a<=3000&&b>=-600&&b<=1400
    const southHinksey=b>=1500&&b<=3300&&a>=-1700&&a<=300
    const grandpont=b>=800&&b<=2200&&a>=-600&&a<=1400
    const northRoad=z> -13370&&(b>=-11500&&b<=-1400&&a>=-8100&&a<=1000&&x> -6190||
      b>=-12200&&b<=-8450&&a>=-11100&&a<=-5200)
    const vale=a>=-20600&&a<=-9800&&b>=2000&&b<=4400||
      a>=-15000&&a<=-9900&&b>=-700&&b<2000||
      a>=-12700&&a<=-9100&&b>=4400&&b<=9500
    const windrush=b>=-8500&&b<=350&&(a>=-16500||a>=-18100&&b>=-6100&&b<=-550)&&a<=-2200||
      a>=-26700&&a< -18100&&b>=-6750&&b<=-3050
    const abingdon=b>=3050&&b<7900&&a>=-2150&&a<=1050||
      b>=7900&&b<=10500&&a>=-3300&&a<=300
    const wallingford=a>=9000&&a<=10500&&b>=16500&&b<=18000
    if(!wallingford&&!abingdon&&!southEast&&!villages&&!vale&&!windrush&&!northRoad&&!southHinksey&&!grandpont&&!ebbes&&!approach&&!central&&!plain&&!east&&!westBank&&!parks&&!manor&&!marston&&!inSouth(a,b))return false
    if(inValleyWater(a,b)&&standlakeDeck(a,b)===null&&valeDeck(a,b)===null&&wallingfordDeck(a,b)===null&&bradfordDeck(a,b)===null&&abBridgeDeck(a,b)===null&&abbeyDeck(a,b)===null&&iffleyDeck(a,b)===null&&hanboroughDeck(a,b)===null&&minsterLovellDeck(a,b)===null&&windrushCrossing(a,b)===null&&burfordDeck(a,b)===null&&crawleyDeck(a,b)===null&&coggesDeck(a,b)===null&&duckMillDeck(a,b)===null&&witneyDeck(a,b)===null&&blenheimDeck(a,b)===null&&troutDeck(a,b)===null&&wolvercotDeck(a,b)===null&&crossingDeck(a,b)===null&&thruppDeck(a,b)===null&&canalDeck(a,b)===null&&lockDeck(a,b)===null&&canalBanksDeck(a,b)===null&&northCanalDeck(a,b)===null&&hayfieldDeck(a,b)===null&&aristotleDeck(a,b)===null&&backboneDeck(a,b)===null&&southDeck(a,b)===null&&parksBridgeHeight(a,b)===null&&osneyDeck(a,b)===null&&cherwellDeck(a,b)===null&&plainWestDeck(a,b)===null)return false
    return !inPlot(a,b)&&freeYards(a,b)&&clearSouth(a,b)&&sites(a,b)&&s.free(x,z)
  }
  return {streetClear,elevation:walkingLevel(pavement),blocks:s.blocks}
}

// The surface survey reads the structural deck before any flags are laid.
export function walkingLevel(pavement){
  return function elevation(x,z){
    if(nearChurch(x,z)){
      const h=churchDeck(x,z)
      if(h!==undefined)return heightAt(...churchBase)+h
    }
    const [a,b]=grid(x,z)
    const motte=motteLevel(a,b)
    if(motte!==undefined)return motte
    const museum=museumFloor(a,b)
    if(museum!==undefined)return museum
    const eagle=eagleFloor(a,b)
    if(eagle!==undefined)return eagle
    const lamb=lambFloor(a,b)
    if(lamb!==undefined)return lamb
    const terrace=terraceFloor(a,b)
    if(terrace!==undefined)return terrace
    if(nearMill(x,z)){
      const deck=millDeck(a,b)
      if(deck!==null)return deck
    }
    // Sampled for every walker and axle. Keep the outlying crossings,
    // platforms and bridges out of the central streets' ground queries.
    if(b< -500||b>950){
      const crossing=crossingHeight(x,z)
      if(crossing!==null)return crossing
    }
    if(b>950){
      const deck=wallingfordDeck(a,b)??bradfordDeck(a,b)??wallingfordStationDeck(a,b)??abBridgeDeck(a,b)??abPlatform(a,b)??abbeyDeck(a,b)??iffleyDeck(a,b)??backboneDeck(a,b)??southDeck(a,b)
        ??standlakeDeck(a,b)??valeDeck(a,b)??littlemoreDeck(a,b)??haltDeck(a,b)??radleyDeck(a,b)??horspathDeck(a,b)
      if(deck!==null)return deck
    }
    if(b< -2400){
      const landing=landingHeight(a,b)
      if(landing!==null)return landing
    }
    if(b< -140&&a>940&&a<1800){
      const deck=parksBridgeHeight(a,b)
      if(deck!==null)return deck
    }
    if(b< -500){
      const deck=northDeck(a,b)??westDeck(a,b)??hanboroughDeck(a,b)??villageStationDeck(a,b)
        ??minsterLovellDeck(a,b)??windrushCrossing(a,b)??burfordDeck(a,b)??crawleyDeck(a,b)??coggesDeck(a,b)
        ??marketDeck(a,b)??duckRoadDeck(a,b)??stationDeck(a,b)??duckMillDeck(a,b)??witneyDeck(a,b)??blenheimSteps(a,b)
        ??blenheimDeck(a,b)??troutDeck(a,b)??wolvercotDeck(a,b)??crossingDeck(a,b)??kidlingtonStationDeck(a,b)??thruppDeck(a,b)
      if(deck!==null)return deck
    }
    if(a> -270&&a< -45&&b>60&&b<496){
      const mill=castleMillFloor(a,b)
      if(mill!==null)return mill
    }
    if(b<=222){
      const canal=canalDeck(a,b)??lockDeck(a,b)??canalBanksDeck(a,b)??northCanalDeck(a,b)
      if(canal!==null)return canal
    }
    const h=walkingHeight(a,b,heightAt(x,z))
    if(a> -153&&a<12&&b>128&&b<254||a> -230&&a< -225&&b>110&&b<115){
      const quay=canalWharfLevel(a,b,h)
      if(quay!==null)return quay
    }
    if(Math.abs(.906*(a+548)-.423*(b+80))<2.25){
      const run=Math.abs(.423*(a+548)+.906*(b+80))
      if(run<34)return h+Math.min(2.35,(34-run)*.1175)
    }
    const surface=kebleHeight(a,b,h+pavement(x,z))
    if(a>588&&a<613&&b>210&&b<251)return maryDeck(a,b)??surface
    if(a>860&&a<868&&b>259&&b<267)return examinationDeck(a,b)??surface
    if(a>500&&a<556&&b>68&&b<122)return schoolsHeight(a,b,surface)
    if(a< -350)return hayfieldDeck(a,b)??aristotleDeck(a,b)??osneyDeck(a,b)??railHeight(a,b,surface)
    return a>1050?headingtonDeck(a,b)??cherwellDeck(a,b)??plainWestDeck(a,b)??bridgeHeight(a,b,surface):broadHeight(a,b,surface)
  }
}
