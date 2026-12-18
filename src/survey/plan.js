import {northOxfordRoads} from '../districts/north/northOxford.js'
import {backboneRoads} from '../districts/west/backbone.js'
import {villageRoads} from './southHinkseySurvey.js'
import {headingtonRoads} from './headingtonSurvey.js'
import {clementRoads} from '../districts/east/stClements.js'
import {cowleyRoads} from '../districts/east/cowley.js'
import {hallRoads} from '../districts/east/headingtonHall.js'
import {hinkseyRoads} from '../districts/west/hinksey.js'
import {grandpontRoads} from '../districts/west/grandpont.js'
import {abingdonRoads} from '../districts/west/abingdon.js'
import {southPaths} from './grandpontSurvey.js'
import {ebbesRoads} from '../districts/west/ebbes.js'
import {friarsRoads} from '../districts/west/friars.js'
import {crossRoads} from './stCrossSurvey.js'
import {manorRoads} from './manorRoads.js'
import {mansfieldRoads} from '../colleges/mansfield.js'
import {norhamRoads} from '../districts/north/norham.js'
import {linkRoads} from '../districts/east/clemLink.js'
import {churchRoads} from '../districts/east/clemChurch.js'
import {ferryRoads} from '../districts/east/marstonFerry.js'
import {osneyRoads} from '../districts/west/osney.js'
import {marstonRoads,marstonLink} from './marstonSurvey.js'
import {parksRoads} from '../university/universityParks.js'
import {jerichoRoads} from '../districts/west/jericho.js'
import {waterRoads} from './canalSurvey.js'
import {gilesRoads} from './gilesSurvey.js'
import {highNorthRoads} from '../districts/central/highNorth.js'
import {highSouthRoads} from '../districts/central/highSouth.js'
import {grovePaths} from './magdalenSurvey.js'
import {eastRoads} from './eastSurvey.js'
import {plainRoads} from './plainSurvey.js'
import {plainWestRoads} from '../districts/east/plainWest.js'
import {botanicRoads} from './botanicSurvey.js'
import {radcliffeRoads} from './radcliffeSurvey.js'
import {marketRoads,crownGrid} from './marketSurvey.js'
import {castleRoads,northRoads} from './castleSurvey.js'
import {thomasRoads} from './thomasSurvey.js'
import {world,southRoads,grid} from './southRoads.js'

// The survey is the common space for road surfaces, footprint exclusion,
// walking and the printed sheet.
export const streets=[...backboneRoads,...villageRoads,...headingtonRoads,...hallRoads,...clementRoads,...cowleyRoads,...southPaths,...grandpontRoads,...hinkseyRoads,...abingdonRoads,...friarsRoads,...ebbesRoads,...crossRoads,...northOxfordRoads,...manorRoads,...mansfieldRoads,...norhamRoads,...osneyRoads,...parksRoads,...marstonRoads,...marstonLink,...linkRoads,...churchRoads,...ferryRoads,...marketRoads,...gilesRoads,...waterRoads,...jerichoRoads,...castleRoads,...northRoads,...thomasRoads,...radcliffeRoads,...eastRoads,...highSouthRoads,...highNorthRoads,...botanicRoads,...plainRoads,...plainWestRoads,
  [[[41,227],[44,244],[66,254],[80,263.5],[93,275],[102,288],[109,303],[111.8,326],[112,343.5]],2.5,true],
  [[[140.8,218],[133,220],[97,235],[78,243],[59,250]],2.1,false],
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
  [[[300,237.65],[293.98,239.88],[277.14,246.11],[259,252.5],[242.2,258.25]],2.34,true],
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
southRoads((points,width,stone)=>streets.push([points.map(p=>grid(...p)),width,stone]))
const projectRoad=([line,w,stone,sections])=>[line.map(p=>world(...p)),w,stone,sections]
export const roadSurfaces=streets.map(projectRoad)
// Gravel walks have their own ground cover, without carriageway shoulders.
streets.push(...grovePaths)
export const roads=[...roadSurfaces,...grovePaths.map(projectRoad)]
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
      outlines.push(transform?corners.map(([x,z])=>[
        transform[0]*x+transform[8]*z+transform[12],
        transform[2]*x+transform[10]*z+transform[14]
      ]):corners)
    }
  }
  trace(blocks)
  scene.traverse(o=>{
    if(!o.userData.footprints)return
    o.updateWorldMatrix(true,false)
    trace(o.userData.footprints,o.matrixWorld.elements)
  })
}
