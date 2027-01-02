import {hotelInside,hotelFloor} from './goldenLevels.js'
import {surfaces} from '../world/surfaces.js'
import {stepRise} from './bulwarks.js'
import {registerCrossings} from './crossings.js'
import {lambFloor} from '../districts/north/lambLevels.js'
import {terraceFloor} from '../colleges/worcesterLevels.js'
import {eagleFloor} from '../districts/north/eagleLevels.js'
import {roebuckFloor} from '../districts/central/roebuckLevels.js'
import {museumFloor} from '../university/ashmoleanLevels.js'
import {houseCentre,houseRise,sheafPoint,barFloor,inSheaf,doorstep} from './wheatsheaf.js'
import {publicHouses} from './publicHouses.js'
import {cooperPoint,cooperFloors,worksInside} from './cooper.js'
import {lionPlantDeck} from './lionPlant.js'
import {lionYardFloor} from '../districts/west/lionYardLevels.js'
import {cityDeck} from './cityBrewery.js'
import {millDeck} from './witneyMill.js'
import {nearMill} from './millLevels.js'
import {kebleHeight} from '../colleges/kebleLawnLevels.js'
import {headingtonDeck} from '../districts/east/headingtonLevels.js'
import {motteLevel} from '../districts/west/motteLevels.js'
import {canalWharfLevel,storeFloor} from '../districts/west/canalWharfLevels.js'
import {newRoadWharfFloor} from '../districts/west/newRoadWharfLevels.js'
import {goodsLevel} from '../districts/west/goodsLevels.js'
import {railHeight,botleyFootway} from '../districts/west/railStationLevels.js'
import {crossingHeight} from '../rail/crossingLevels.js'
import {crossings} from '../rail/crossings.js'
import {bridgeHeight} from './botanicSurvey.js'
import {fountain,fountainRise} from './victoriaFountain.js'
import {capeOrigin,capeRise,insideCape} from './cape.js'
import {churchBase,churchDeck,nearChurch} from '../colleges/stPeterPlan.js'
import {oldAshHeight} from '../university/oldAshPlan.js'
import {axis,gateRise} from './theatreGate.js'
import {broadHeight} from '../districts/radcliffe/broadLevels.js'
import {maryDeck} from './maryDeck.js'
import {examinationDeck} from './examinationPorch.js'
import {schoolsHeight} from './radcliffeSurvey.js'
import {grid,world} from './southRoads.js'
import {randolphPorch,randolphRise,randolphBounds,randolphEntrance,randolphFloor} from './randolph.js'
import {deckStart,deckEnd,follyFloor} from './folly.js'
import {balliolFloor} from './balliolSteps.js'
import {foot as libraryFoot,bedRise,libraryRise} from './townHallSteps.js'
import {orielFloor,orielYardFloor} from './orielPorch.js'
import {tomHeight} from './tomSurvey.js'
import {heightAt,carriagewayHeight} from '../landscape/terrain.js'
import {bankHeight} from '../water/bankSurface.js'
import {marketPaving,refuge} from './marketSurvey.js'
import {stockRise} from './stockYard.js'

export const survey=surfaces(grid,heightAt)
const {deck,grade,landing,paved,crossesWater}=survey
export {crossesWater}

// Mask the cut at the very same abutments and landings that the walker
// uses. This query deliberately has no road, bank or pavement finish.
carriagewayHeight.separate=survey.walkingLevel(()=>0)
function finish(x,z,h,a,b){
  const road=carriagewayHeight(x,z,h)
  return road!==h?road:bankHeight(x,z,h,a,b,heightAt,carriagewayHeight)
}
export function walkingLevel(pavement){
  return survey.walkingLevel(pavement,finish)
}

// Absolute floors take priority over the grade, even in a paved street.
deck((a,b,h,x,z)=>{
  if(!nearChurch(x,z))return
  const rise=churchDeck(x,z)
  if(rise!==undefined)return heightAt(...churchBase)+rise
},[828,122,882,161])
landing((a,b,h)=>{
  const rise=stepRise(a,b)
  if(rise)return h+rise
},[110,320,116,330])
deck(motteLevel,[-68,266,4,338])
deck(newRoadWharfFloor,[19,273,68,306])
deck(goodsLevel,[-109,163,-82,181],true)
deck(storeFloor,[-132,151,-71,217])
deck(storeFloor,[3,248,54,288])
deck(museumFloor,[143,-68,211,-30])
for(const {origin,rise,bounds,inside,stepHeight} of publicHouses){
  const base=world(...origin)
  deck((a,b)=>{
    if(inside(a,b))return heightAt(...base)+rise
    const step=stepHeight?.(a,b)
    if(step!==undefined)return heightAt(...base)+step
  },bounds)
}
const hotel=world(327,278.5)
deck((a,b)=>{
  if(hotelInside(a,b))return heightAt(...hotel)+hotelFloor
},[329,252,372,282])
const sheaf=world(...sheafPoint(houseCentre,0))
deck((a,b)=>{
  if(inSheaf(a,b))return heightAt(...sheaf)+houseRise+barFloor
  if(doorstep(a,b))return heightAt(...sheaf)+houseRise+barFloor-.203
},[422,325,436,355])
const works=world(...cooperPoint(0,0))
deck((a,b)=>{
  if(worksInside(a,b))return heightAt(...works)+cooperFloors[0]
},[-372,259,-351,290])
deck(lionPlantDeck,[-183,361,-134,401])
deck(lionYardFloor,[-218,322,-123,428])
deck(cityDeck,[225,410,250,461])
const porch=world(randolphPorch.east,randolphPorch.south)
export const randolphThreshold={...randolphEntrance,level:()=>heightAt(...porch)+randolphFloor}
deck((a,b)=>{
  const step=randolphRise(a,b)
  if(step!==undefined)return heightAt(...porch)+step
},randolphBounds)
deck(eagleFloor,[118,-264,154.1,-241])
deck(roebuckFloor,[314,240,326,257])
const cape=world(...capeOrigin)
deck((a,b)=>{
  if(insideCape(a,b))return heightAt(...cape)+capeRise
},[1288,557,1311,578])
const libraryBase=world(...libraryFoot)
deck((a,b)=>{
  const step=libraryRise(a,b)
  if(step!==undefined)return heightAt(...libraryBase)+bedRise+step
},[375,393,381,398])
deck(lambFloor,[206,-289,264,-274])
deck(terraceFloor,[-132,-24,-66,19])
deck((a,b,h,x,z)=>nearMill(x,z)?millDeck(a,b):null,[-15665,-3910,-15465,-3788])
for(const p of crossings){
  if(p.foot)continue
  const r=Math.hypot(p.width/2,p.deck+2)
  deck((a,b,h,x,z)=>b< -500||b>950?crossingHeight(x,z):null,[p.a-r,p.b-r,p.a+r,p.b+r])
}

// Grade changes still receive any paving laid over the new bed.
grade.inside(balliolFloor,[316,-67,322,-61])
grade.inside(orielFloor,[630,383,636,390])
grade.inside(orielYardFloor,[645,382,648,388])
grade.inside((a,b,h)=>{const rise=tomHeight(a,b);if(rise)return h+rise},[400,445,528,559])
grade(follyFloor,[354,deckStart-1,480,deckEnd+1],true)

// The market floors, wharf and Sheepwash crossing replace the pavement.
landing(marketPaving,[366,180,441,300])
const fountainFoot=world(fountain.east,fountain.south)
landing((a,b)=>{
  const rise=fountainRise(a,b)
  if(rise)return heightAt(...fountainFoot)+rise
},[1254,499,1261,506])
const refugeBase=world(refuge.east,refuge.south)
landing((a,b)=>{
  if((a-refuge.east)**2+(b-refuge.south)**2<=refuge.radius**2)return heightAt(...refugeBase)+refuge.rise
},[327,319,330,323])
landing((a,b,h)=>{
  const rise=stockRise(a,b)
  if(rise)return h+rise
},[-23,50,79,112])
landing.inside(canalWharfLevel,[-162,128,14,254])
landing.inside(canalWharfLevel,[-230,110,-225,115])
landing((a,b,h)=>{
  if(Math.abs(.906*(a+548)-.423*(b+80))>=2.25)return
  const run=Math.abs(.423*(a+548)+.906*(b+80))
  if(run<34)return h+Math.min(2.35,(34-run)*.1175)
},[-565,-112,-531,-48])

// These steps and bridges meet the finished flags. At Osney the
// causeway takes precedence over the station's road and platform ramps.
paved(kebleHeight,[270,-525,370,-425])
paved.inside(maryDeck,[588,210,613,251])
paved.inside(examinationDeck,[860,259,868,267])
paved(oldAshHeight,[475,49,505,74])
paved.inside(schoolsHeight,[500,68,556,122])
paved(headingtonDeck,[2084,-60,2381,123])
registerCrossings(survey)
// The raised way below the railway runs outside the half-metre city
// survey. Give it the same close contact samples as the stair at Osney.
paved.overpass(botleyFootway,[-576,249,-470,265])
paved(railHeight,[-610,-15,-360,229])
paved(bridgeHeight,[1103,376,1226,483],true)
const gateFoot=world(...axis)
paved((a,b,h)=>{
  const rise=gateRise(a,b)
  if(rise)return Math.max(h,heightAt(...gateFoot)+rise)
},[508,31,516,38])
paved(broadHeight,[540,14,561,42])
