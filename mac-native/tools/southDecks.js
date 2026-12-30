// Bake fixed bank levels from the same survey as the walking surface.
// Preserve each bridge's own axis, width, approaches and order of tests.
import {swinfordLockDeck,skinners,lockWalk,weirWalk,gardenWalk} from '../../src/districts/west/swinfordLockLevels.js'
import {level as bridgeLevel} from '../../src/districts/west/valeBridgeLevels.js'
import {hardwickDeck,span,fordHeight} from '../../src/districts/west/hardwickLevels.js'
import {wallingfordDeck,sections,width,foot,span as length,dx,dz,wharfLevel} from '../../src/districts/south/wallingfordRiverLevels.js'
import {bearing,quay,stage,steps,tread,slip,edge,platforms,stair} from '../../src/districts/south/wallingfordLandingLevels.js'
import * as bradford from '../../src/districts/south/bradfordLevels.js'
import * as station from '../../src/districts/south/wallingfordStationLevels.js'
import {abBridgeDeck,spans,level} from '../../src/districts/south/abBridgeLevels.js'
import * as platform from '../../src/districts/south/abStationLevels.js'
import * as abbey from '../../src/districts/south/abAbbeyLevels.js'
import {backboneDeck,bridges} from '../../src/districts/west/backboneLevels.js'
import {southDeck,fieldBridge,fieldBridgeHeight} from '../../src/survey/grandpontSurvey.js'
import {backboneAngle} from '../../src/survey/southStreetSurvey.js'
import * as lake from '../../src/districts/west/standlakeLevels.js'
import {heightAt} from '../../src/landscape/terrain.js'
import {world} from '../../src/survey/southRoads.js'
import * as vale from '../../src/districts/west/newbridgeLevels.js'

export const southSamplers=new Map([
  [swinfordLockDeck,0],[hardwickDeck,1],[wallingfordDeck,2],[bradford.bradfordDeck,3],
  [station.stationDeck,4],[abBridgeDeck,5],[platform.abPlatform,6],[abbey.abbeyDeck,7],
  [backboneDeck,8],[southDeck,9],[lake.standlakeDeck,10],[vale.valeDeck,11]
])

const axis=({a,b,c,s})=>[a,b,c,s]
const rotated=(a,b,yaw)=>[a,b,Math.cos(yaw),Math.sin(yaw)]
function grade(axis,length,width,at){
  return {axis,length,width,start:at(0),end:at(length)}
}
function plank(axis,width,r,west,east,at){
  return {axis,width,r,west,east,top:at(0),left:at(-west),right:at(east)}
}
function bridge(p){
  return plank(axis(p),p.w,p.r,p.west,p.east,x=>bridgeLevel(p,x))
}
function metalling(p){
  const at=p.fall?vale.grade:vale.hardwickGrade,d=p.r+p.apron
  return {axis:axis(p),width:p.width,r:p.r,y:p.y,apron:p.apron,fall:p.fall??[0,0],
    piers:p.piers??[],left:at(p,-d),right:at(p,d)}
}
export function southDecks(){
  const q=fieldBridge,d=q.length/2,[a,b]=station.stop,[x,z]=station.fork
  const n=Math.hypot(a-x,b-z),y=station.platformHeight(),m=vale.mill
  return {
    locks:[skinners,lockWalk,weirWalk,gardenWalk].map(bridge),
    ford:plank([-14007.5,-349.41,17/span,-8.36/span],1.72,5.85,span/2,span/2,fordHeight),
    wharf:grade([foot[0],foot[1],dx,dz],length,1.84,wharfLevel),
    river:sections.map(p=>grade(axis(p),p.length,width,p.level)),
    landing:{axis:rotated(9981,17013,bearing),quay,stage,steps,tread,slip,edge,platforms,stair},
    bradford:grade(axis(bradford),bradford.len,7.8,bradford.level),
    station:{axis:[a,b,(a-x)/n,(b-z)/n],height:y,rise:y-station.rail(station.ramp)+.14},
    abingdon:spans.map(p=>grade(axis(p),p.d,p.width,x=>level(p,x))),
    platform:{axis:rotated(platform.a,platform.b,platform.yaw),height:platform.deck},
    abbey:abbey.decks.map(p=>grade(rotated(p.a,p.b,p.angle),2*p.r,2*p.w,x=>abbey.level(p,x-p.r))),
    backbone:bridges.map(p=>grade([p.a,p.b,p.c,-p.t],p.length,p.width,()=>p.y)),
    field:plank(rotated(q.a,q.b,-q.angle),q.width,d-4,d,d,fieldBridgeHeight),
    spur:rotated(309,1907,-backboneAngle),
    crossings:lake.crossings.map(bridge),
    wheel:{axis:[...lake.origin,lake.c,lake.s],height:lake.floor(),
      start:lake.height(7.19,1.37)+.033,end:lake.height(25.68,1.37)+.033},
    rack:plank([...lake.west,lake.rackCos,lake.rackSin],2.04,6.3,lake.half,lake.half,lake.rackLevel),
    vale:vale.bridges.map(metalling),hardwick:vale.hardwickBridges.map(metalling),
    inns:[vale.rose,vale.bush].map(p=>({axis:axis(p),w:p.w,d:p.d,y:p.y,doors:p.doors})),
    mill:{axis:rotated(m.a,m.b,m.angle),w:m.w,d:m.d,floor:m.floor},
    bank:{x:vale.stairA,z:vale.stairB,tread:vale.tread,b:vale.bankB,y:vale.bankLevel(),
      levels:Array.from({length:10},(_,i)=>vale.landingLevel(i))},
    splay:vale.splay,runout:vale.runout,
    approach:Array.from({length:15},(_,i)=>{
      const {a,b,c,s}=vale.river,x=vale.approachEnd-i,z=vale.axis(i)
      return i?heightAt(...world(a+c*x-s*z,b+s*x+c*z))+.025:vale.grade(vale.river,x)
    })
  }
}
