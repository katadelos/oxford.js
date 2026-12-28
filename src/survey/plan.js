import {recorder} from '../core/inspection.js'
import {wallingfordRoads} from './wallingford.js'
import {canalBanksRoads} from './canalBanks.js'
import {northCanalRoads} from './northCanal.js'
import {highRoads as kidlingtonHighRoads} from './kidlingtonHigh.js'
import {begbrokeRoads} from './begbroke.js'
import {cassingtonRoads,cassingtonPaths} from './cassington.js'
import {yarntonRoads} from './yarnton.js'
import {townRoads} from './abingdonApproach.js'
import {marketPlaceRoads} from './abMarket.js'
import {abbeyRoads} from './abAbbey.js'
import {helenRoads} from './abHelen.js'
import {abWestRoads} from './abWest.js'
import {wortonRoads} from './worton.js'
import {kidlingtonRoads} from './kidlington.js'
import {eatonRoads} from './eatonRoads.js'
import {gosfordLaneRoads,cherwellBoatsRoads,coteFarmRoads,cuttesloweRoads,southfieldFarmRoads,oxfordRoadCopseRoads,northOxfordRoads} from './northStreetSurvey.js'
import {churchRoads as kidlingtonChurchRoads} from './kidlingtonChurch.js'
import {greenRoads} from './kidlingtonGreen.js'
import {wolvercotRoads} from './wolvercot.js'
import {westEndRoads} from './westEndYards.js'
import {woodGreenRoads} from './woodGreen.js'
import {crawleyNorthTracks} from './crawleyNorth.js'
import {towerTracks} from './towerFields.js'
import {curbridgeRoads,outskirtsPaths} from './curbridge.js'
import {ducklingtonTracks} from './ducklingtonOuter.js'
import {crawleyRoads} from './crawleyMill.js'
import {upperWindrushRoads} from './upperWindrush.js'
import {burfordRoadLinks,burfordWalks} from './burfordRoad.js'
import {burfordRoads} from './burford.js'
import {burfordLanes} from './burfordLanes.js'
import {minsterLovellRoads,minsterLovellPaths} from './minsterLovell.js'
import {towerHillRoads} from './towerHill.js'
import {windrushPaths} from './windrushFields.js'
import {witneyBackRoads} from './witneyBacks.js'
import {witneyMillRoads} from './witneyMills.js'
import {coggesRoads} from './cogges.js'
import {witneySouthRoads} from './witneySouth.js'
import {eynshamRoads} from './eynsham.js'
import {hanboroughFarmRoads} from './hanboroughFarms.js'
import {evenlodeFarmRoads} from './evenlodeFarms.js'
import {eynshamFarmRoads} from './eynshamFarms.js'
import {cassingtonValeRoads} from './cassingtonVale.js'
import {freelandRoads} from './freeland.js'
import {northLeighRoads} from './northLeigh.js'
import {leighFieldRoads} from './leighFields.js'
import {eynshamParkRoads} from './eynshamPark.js'
import {barnardGateRoads} from './barnardGate.js'
import {longHanboroughRoads} from './longHanborough.js'
import {churchHanboroughRoads} from './churchHanborough.js'
import {hanboroughRoads} from './hanborough.js'
import {witneyRoads} from './witney.js'
import {ducklingtonRoads,ducklingtonLanes} from './ducklington.js'
import {woodstockTownRoads} from './woodstockTown.js'
import {bladonSouthRoads} from './bladonSouth.js'
import {blenheimFringeRoads} from './blenheimFringe.js'
import {blenheimRoads} from './blenheim.js'
import {thruppPaths} from './thruppCanal.js'
import {bladonRoads} from './bladon.js'
import {villageRoads} from './southHinkseySurvey.js'
import {horspathRoads} from './horspath.js'
import {cowleyVillageRoads} from './cowleyVillage.js'
import {iffleyRoads} from './iffley.js'
import {forestHillRoads} from './forestHill.js'
import {southeastRoads} from './southeast.js'
import {valeRoads} from './vale.js'
import {standlakeRoads} from './standlake.js'
import {bamptonRoads} from './bampton.js'
import {southmoorRoads} from './southmoor.js'
import {quarryRoads} from './quarry.js'
import {elsfieldRoads} from './elsfield.js'
import {woodeatonRoads} from './woodeaton.js'
import {oldHeadingtonRoads} from './oldHeadington.js'
import {headingtonRoads} from './headingtonSurvey.js'
import {clementRoads,cowleyRoads,hallRoads,linkRoads,churchRoads,ferryRoads,plainWestRoads} from './eastStreetSurvey.js'
import {hinkseyRoads,grandpontRoads,abingdonRoads,southPaths} from './southStreetSurvey.js'
import {ebbesRoads,backboneRoads,jerichoRoads,friarsRoads} from './westStreetSurvey.js'
import {crossRoads} from './stCrossSurvey.js'
import {manorRoads} from './manorRoads.js'
import {mansfieldRoads,norhamRoads,queensWalk,highNorthRoads,highSouthRoads} from './centralStreetSurvey.js'
import {osneyRoads} from '../districts/west/osneyStreets.js'
import {marstonRoads,marstonLink} from './marstonSurvey.js'
import {parksRoads} from './parksSurvey.js'
import {waterRoads,isisPaths} from './canalSurvey.js'
import {gilesRoads} from './gilesSurvey.js'
import {stPeterWalks} from '../colleges/stPeterWalks.js'
import {grovePaths} from './magdalenSurvey.js'
import {eastRoads} from './eastSurvey.js'
import {plainRoads} from './plainSurvey.js'
import {botanicRoads} from './botanicSurvey.js'
import {radcliffeRoads} from './radcliffeSurvey.js'
import {marketRoads,crownGrid} from './marketSurvey.js'
import {castleRoads,northRoads} from './castleSurvey.js'
import {thomasRoads} from './thomasSurvey.js'
import {world,southRoads} from './southRoads.js'

// The survey is the common space for road surfaces, footprint exclusion,
// walking and the printed sheet.
export const streets=[...backboneRoads,...villageRoads,...headingtonRoads,...hallRoads,...clementRoads,...cowleyRoads,...southPaths,...grandpontRoads,...hinkseyRoads,...abingdonRoads,...friarsRoads,...ebbesRoads,...crossRoads,...northOxfordRoads,...manorRoads,...mansfieldRoads.slice(0,2),...norhamRoads,...osneyRoads,...parksRoads,...marstonRoads,...marstonLink,...linkRoads,...churchRoads,...ferryRoads,...marketRoads,...gilesRoads,...waterRoads,...canalBanksRoads,...northCanalRoads,...jerichoRoads,...castleRoads,...northRoads,...thomasRoads,...radcliffeRoads,...eastRoads,...highSouthRoads,...highNorthRoads,...botanicRoads.slice(0,2),...plainRoads,...plainWestRoads,...bladonRoads,...wolvercotRoads,...witneyRoads,
  ...begbrokeRoads,
  ...cassingtonRoads,
  ...yarntonRoads,
  ...townRoads,...marketPlaceRoads,...abbeyRoads,...helenRoads,...abWestRoads,
  ...wortonRoads,
  ...kidlingtonRoads,...kidlingtonChurchRoads,...kidlingtonHighRoads,...greenRoads,
  ...eatonRoads,...gosfordLaneRoads,...cherwellBoatsRoads,...coteFarmRoads,
  ...cuttesloweRoads,...southfieldFarmRoads,...oxfordRoadCopseRoads,
  ...horspathRoads,
  ...cowleyVillageRoads,
  ...iffleyRoads,
  // West bank towpath, OS SP5203 parcels 35, 33 and 31, to Iffley Halt.
  [[[1486,3257],[1479,3298],[1472,3340],[1468,3385],[1468,3420],[1467,3446],
    [1457,3470],[1438,3500],[1417,3535],[1406,3554],[1404,3591],[1413,3636],
    [1419,3704],[1404,3730],[1380,3713]],2.2,false],
  ...forestHillRoads,
  ...southeastRoads,
  ...valeRoads,...standlakeRoads,...bamptonRoads,...southmoorRoads,
  ...quarryRoads,...elsfieldRoads,...woodeatonRoads,...oldHeadingtonRoads,
  ...hanboroughFarmRoads,...evenlodeFarmRoads,...eynshamFarmRoads,...cassingtonValeRoads,
  ...freelandRoads,...northLeighRoads,...leighFieldRoads,...eynshamParkRoads,
  ...barnardGateRoads,
  ...eynshamRoads,...longHanboroughRoads,...churchHanboroughRoads,...hanboroughRoads,
  ...curbridgeRoads,...ducklingtonTracks,...towerTracks,...crawleyNorthTracks,
  ...burfordRoadLinks,...burfordRoads,...burfordLanes,...minsterLovellRoads,
  ...witneySouthRoads,...witneyMillRoads,...witneyBackRoads,...westEndRoads,...woodGreenRoads,...crawleyRoads,...upperWindrushRoads,...windrushPaths,...towerHillRoads,...coggesRoads,...woodstockTownRoads,...wallingfordRoads,...ducklingtonRoads,...bladonSouthRoads,...thruppPaths,...blenheimRoads,
  // Bulwarks Lane between the high school and the coal wharf (OS 1900).
  [[[41,227],[42.09,245.12],[59,252.02],[66,254.94],[80,263.5],[93,275],[102,288],[109,303],[111.8,326],[112,343.5]],2.5,true],
  [[[140.8,218],[133,220],[97,235],[78,243],[66.5,247.1],[59,252.02]],2.1,false],
  [[[146.9,234],[131,239]],2.1,true],
  [[[151.7,246],[137,250],[111,263],[103,266],[113,285],[140,273],[150,268],[158.7,266]],1.65,false],
  [[[174.4,306.8],[156,311.8],[142,317.4],[126,323]],2.7,true],
  // Brewery, Victoria Place and the Pembroke Street entries.
  [[[207.9,422.1],[223.6,416.7],[230.2,415.4]],3.4,true],
  [[[253.86,362.97],[256.21,374.1],[256.44,375.15],[262.4,405]],1.3,true],
  [[[277.1,462.5],[277.9,450.8]],2.2,true],
  [[[334.1,467.7],[335.8,450.4]],3.4,true],
  // Three Cups and the Clarendon carriageway.
  [[[294.9,344],[292.72,337.87],[288.7,326.56],[286.88,321.02]],1.85,true],
  [[[300,237.65],[293.98,239.88],[277.14,246.11],[259,252.5],[242.2,258.25]],2.34,'coach-setts'],
  // Shoe Lane narrows past the garden wall. Two yards run back from it.
  ...[
    [[[-137,-27.4],[-117,-27],[-95,-26.2],[-77,-27.1]],3.36],
    [[[-77,-27.1],[-66,-28],[-33,-28.7]],2.38],
    [[[-115.53,-27],[-116.8,-7.3]],3.85],
    [[[-91.5,-26.3],[-93.7,-3.7],[-93.5,10],[-93.98,17.67]],2.31],
    [[[-92.21,-9.7],[-82.1,-9.39],[-80.36,-12.84],[-73.1,-12.4]],1.79]
  ].map(([path,width])=>[path.map(p=>crownGrid(...p)),width,true]),
  [[[146.2,232],[154,226.8],[163,223.4],[167,221]],2.95,true],
  [[[164,181],[168.44,194.5],[169.35,197.75],[165.5,200.5],[167.5,206],[165.5,216.5]],2.1,true],
  [[[291,205.25],[282.4,208.5],[264,215.5],[244,224],[222,231.34],[220,231]],3.4,true],
  [[[239.24,210.13],[240.46,209.71],[242.04,214.26],[242.33,217.78],[242.15,220.26],[242.8,224]],2.1,true],
  [[[214.8,161.5],[219.6,177.5],[222.6,191.4],[221,203],[212,209],[214.5,213.33],[217,214.2]],2.25,false],
  [[[177,174],[181,182],[194,186],[210,182],[219,175]],1.85,false],
  [[[210,182],[201,190],[197.3,191.27]],2,false],
  [[[210,182],[211,194],[213,202],[217,206]],1.55,false],
  [[[153.1,250],[180,241],[190,244],[195,245]],2.6,false]
]
southRoads(street=>{
  recorder?.mark(street[0])
  streets.push(street)
})
const projectRoad=([line,w,stone,sections])=>[line.map(p=>world(...p)),w,stone,sections]
export const roadSurfaces=streets.map(projectRoad)
// Gravel walks have their own ground cover, without carriageway shoulders.
const walks=[...mansfieldRoads.slice(2),...botanicRoads.slice(2),...blenheimFringeRoads,...outskirtsPaths,...burfordWalks,...minsterLovellPaths,...isisPaths,...grovePaths,...cassingtonPaths,...ducklingtonLanes,queensWalk,...stPeterWalks]
streets.push(...walks)
export const roads=[...roadSurfaces,...walks.map(projectRoad)]
export const outlines=[]

export function traceBuildings(scene,blocks){
  function trace(rects,transform){
    for(const footprint of rects){
      let corners=footprint
      if(!Array.isArray(footprint[0])){
        const [x,z,w,d]=footprint
        if(w<.7||d<.7)continue
        corners=[[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]]
      }
      const polygon=transform?corners.map(([x,z])=>[
        transform[0]*x+transform[8]*z+transform[12],
        transform[2]*x+transform[10]*z+transform[14]
      ]):corners
      recorder?.project(footprint,polygon)
      outlines.push(polygon)
    }
  }
  trace(blocks)
  scene.traverse(o=>{
    if(!o.userData.footprints)return
    o.updateWorldMatrix(true,false)
    trace(o.userData.footprints,o.matrixWorld.elements)
  })
}
