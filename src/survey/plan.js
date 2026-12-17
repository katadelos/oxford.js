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
import {eastRoads} from './eastSurvey.js'
import {plainRoads} from './plainSurvey.js'
import {plainWestRoads} from '../districts/east/plainWest.js'
import {botanicRoads} from './botanicSurvey.js'
import {radcliffeRoads} from './radcliffeSurvey.js'
import {marketRoads} from './marketSurvey.js'
import {castleRoads,northRoads} from './castleSurvey.js'
import {thomasRoads} from './thomasSurvey.js'
import {world,southRoads,grid} from './southRoads.js'

// The survey is the common space for road surfaces, footprint exclusion,
// walking and the printed sheet.
export const streets=[...backboneRoads,...villageRoads,...headingtonRoads,...hallRoads,...clementRoads,...cowleyRoads,...southPaths,...grandpontRoads,...hinkseyRoads,...abingdonRoads,...friarsRoads,...ebbesRoads,...crossRoads,...northOxfordRoads,...manorRoads,...mansfieldRoads,...norhamRoads,...osneyRoads,...parksRoads,...marstonRoads,...marstonLink,...linkRoads,...churchRoads,...ferryRoads,...marketRoads,...gilesRoads,...waterRoads,...jerichoRoads,...castleRoads,...northRoads,...thomasRoads,...radcliffeRoads,...eastRoads,...highSouthRoads,...highNorthRoads,...botanicRoads,...plainRoads,...plainWestRoads,
  [[[41,227],[44,244],[66,254],[80,263.5],[93,275],[102,288],[109,303],[111.8,326],[112,343.5]],2.5,true],
  [[[140,218],[133,220],[97,235],[78,243],[59,250]],2.1,false],
  [[[144,234],[131,239]],2.1,true],
  [[[149,246],[137,250],[111,263],[103,266],[113,285],[140,273],[150,268],[157,266]],1.65,false],
  [[[169,306.8],[156,311.8],[142,317.4],[126,323]],2.7,true],
  [[[291,205.25],[282.4,208.5],[264,215.5],[244,224],[220,232]],3.4,true],
  [[[239.3,211.4],[242.8,224]],3,true],
  [[[214.8,161.5],[219.6,177.5],[222.6,191.4],[221,203],[212,209],[214.5,213.33],[217,214.2]],2.25,false],
  [[[177,174],[181,182],[194,186],[210,182],[219,175]],1.85,false],
  [[[210,182],[201,190],[197.3,191.27]],2,false],
  [[[210,182],[211,194],[213,202],[217,206]],1.55,false],
  [[[152,250],[180,241],[190,244],[195,245]],2.6,false]
]
southRoads((points,width,stone)=>streets.push([points.map(p=>grid(...p)),width,stone]))
export const roads=streets.map(([line,w,stone])=>[line.map(p=>world(...p)),w,stone])
export const outlines=[]

export function traceBuildings(scene,blocks){
  outlines.length=0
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
