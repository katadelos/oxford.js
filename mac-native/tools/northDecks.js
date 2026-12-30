import {villageStationDeck,hand,eyn} from '../../src/districts/north/villageStationLevels.js'
import {windrushCrossing,spans as windrush} from '../../src/districts/north/windrushCrossingLevels.js'
import {burfordDeck,bridges as burford} from '../../src/districts/north/burfordBridgeLevels.js'
import {minsterLovellDeck,spans as minster} from '../../src/districts/north/minsterBridgeLevels.js'
import {burfordLevel} from '../../src/survey/burfordRiver.js'
import {crawleyDeck,fullingPlan,newMillPlan} from '../../src/districts/north/crawleyMillLevels.js'
import {duckRoadDeck} from '../../src/districts/north/duckRoadLevels.js'
import {duckMillDeck,duckSpans} from '../../src/districts/north/ducklingtonLevels.js'
import {marketDeck,hill} from '../../src/districts/north/witneyHillLevels.js'
import {stationDeck,yardCrossings} from '../../src/districts/north/witneyStationLevels.js'
import {witneyDeck} from '../../src/districts/north/witneyBridgeLevels.js'
import {blenheimSteps,stairs} from '../../src/districts/north/blenheimPalaceLevels.js'
import {blenheimDeck} from '../../src/districts/north/blenheimBridgeLevels.js'
import {troutDeck} from '../../src/districts/north/godstowLevels.js'
import {wolvercotDeck,crossings as wolvercot,fieldSteps,bankLevel} from '../../src/districts/north/wolvercotBridgeLevels.js'
import {crossingDeck,spans as kidlington} from '../../src/districts/north/kidlingtonCrossingLevels.js'
import {crossings as sparsey} from '../../src/districts/north/sparseyLevels.js'
import {kidlingtonStationDeck} from '../../src/districts/north/kidlingtonStationLevels.js'
import {thruppDeck} from '../../src/districts/north/thruppLevels.js'
import {aristotleDeck} from '../../src/districts/north/aristotleLevels.js'

// Keep the order paired with NorthDecks.level. The registration bounds
// and first-hit priority are shared with every other street surface.
export const northSamplers=new Map([
  [villageStationDeck,0],[windrushCrossing,1],[burfordDeck,2],[minsterLovellDeck,3],
  [crawleyDeck,4],[duckRoadDeck,5],[duckMillDeck,6],[marketDeck,7],[stationDeck,8],
  [witneyDeck,9],[blenheimSteps,10],[blenheimDeck,11],[troutDeck,12],[wolvercotDeck,13],
  [crossingDeck,14],[kidlingtonStationDeck,15],[thruppDeck,16],[aristotleDeck,17]
])

function span({a,b,c,s},r,w,top,flat=0){
  return {a,b,c,s,r,w,top,flat}
}
function axis(a,b,t){
  return {a,b,c:Math.cos(t),s:Math.sin(t)}
}
export function northDecks(){
  return {
    villages:[hand,eyn].map(({a,b,angle,base,platforms})=>({...axis(a,b,angle),base,platforms})),
    windrush:windrush.map(p=>span(p,p.r,p.w/2,p.deck(0),p.flat)),
    burford:burford.map(({a,b,c,s,half,w,landing,y})=>({
      a,b,c,s,half,w,landing,top:y(0),ends:[y(-half),y(half)],banks:[y(-half-landing),y(half+landing)]
    })),
    minster:minster.map((p,i)=>span(p,p.r,p.w/2,burfordLevel(p.b,p.a),i?p.r-4:18.5)),
    crawley:[fullingPlan,newMillPlan].map(({from:[a,b],to:[A,B],width,depth,level,doors})=>({
      a:(a+A)/2,b:(b+B)/2,c:(A-a)/width,s:(B-b)/width,width,depth,level,doors
    })),
    duck:duckSpans.map(p=>span(p,p.r,p.w/2,p.level)),hill:hill.levels,
    yard:yardCrossings.map(({x,z,u,v})=>[x,z,u,v]),
    stairs:stairs.map(({side,z,w,plan:{landing,rise,step,stages:[{end,tread,lip}]}})=>
      ({side,z,w,landing,rise,step,end,tread,lip})),
    wolvercot:wolvercot.map(p=>span(p,p.length,p.width/2+.08,p.top,p.flat)),lockBank:bankLevel(-1),
    fields:fieldSteps.map(({point:[a,b],bearing,head,offset})=>{
      const flat=offset.at(-1)+1.46
      return span(axis(a,b,bearing),flat+1.65,.79,head-.035,flat)
    }),
    kidlington:kidlington.map(p=>span(p,p.r,p.w,p.top,p.r*.6)),
    sparsey:sparsey.map(p=>span(axis(p.a,p.b,p.angle),p.end,p.half,p.level,p.span))
  }
}
