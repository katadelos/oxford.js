import {duckRoadEnds} from '../districts/north/duckRoadLevels.js'
import {millLevels,duckSpans} from '../districts/north/ducklingtonLevels.js'
import {coggesSpans} from '../districts/north/coggesRiverLevels.js'
import {witneyEnds} from '../districts/north/witneyBridgeLevels.js'
import {crawleyEnds} from '../districts/north/crawleyMillLevels.js'
import {aristotleEnds} from '../districts/north/aristotleLevels.js'
import {hayfieldEnds} from '../water/canalBankLevels.js'
import {bridges as canalBridges} from '../water/canalLevels.js'
import {arches as northCanalArches} from '../water/northCanalLevels.js'
import {thruppEnds,sparrowgapBanks} from '../districts/north/thruppLevels.js'
import {cherwellDecks} from '../districts/east/magdalenLevels.js'
import {plainCrossings} from '../districts/east/plainWestLevels.js'
import {broadLevels} from '../districts/radcliffe/broadLevels.js'
import {parksDecks} from '../university/parksLevels.js'
import {libraryBlocks,librarySteps,libraryAisles} from '../university/libraryPlan.js'
import {theatreDecks,deck} from '../university/sheldonianPlan.js'

// Keep live span and stair identities. Approaches refer to these arrays
// before the decoded survey arrives. Only the measured profiles need to
// travel, independent of the parent meshes and device detail bands.
function rows(collections){
  return Object.entries(collections).map(([key,values])=>({
    key,read:()=>values,write:rows=>values.splice(0,values.length,...rows)
  }))
}
function spanEnds(key,spans){
  return {key,read:()=>spans.map(p=>p.ends),
    write:values=>spans.forEach(({ends},i)=>ends.splice(0,ends.length,...values[i]))}
}
const valley=[
  ...rows({duckRoadEnds,witneyEnds,crawleyEnds}),
  {key:'duckMill',read:()=>[millLevels.sill,...millLevels.landing],
    write:([sill,...landing])=>Object.assign(millLevels,{sill,landing})},
  spanEnds('duckSpans',duckSpans),
  {key:'cogges',read:()=>coggesSpans.map(({west,east})=>[west,east]),
    write:values=>coggesSpans.forEach((p,i)=>{[p.west,p.east]=values[i]})}
]
const oxford=[
  ...rows({broadLevels,parksDecks,aristotleEnds,hayfieldEnds,thruppEnds,sparrowgapBanks,
    cherwellDecks,plainCrossings,librarySteps}),
  spanEnds('canalEnds',canalBridges),
  spanEnds('northCanalEnds',northCanalArches),
  {key:'libraryBlocks',read:()=>libraryBlocks,write:(rows,make)=>libraryAisles(make(rows))},
  {key:'theatreDecks',read:()=>theatreDecks,write:rows=>{for(const [points,y] of rows)deck(points,y)}}
]
export function captureLevels(western){
  return Object.fromEntries((western?valley:oxford).map(({key,read})=>[key,read()]))
}
export function restoreLevels(state,western,make){
  for(const {key,write} of western?valley:oxford)write(state[key],make)
}
