import {museumFloor} from '../../src/university/ashmoleanLevels.js'
import {lambFloor} from '../../src/districts/north/lambLevels.js'
import {passageSections} from '../../src/districts/north/lambPassagePlan.js'
import {eagleFloor,yardLine} from '../../src/districts/north/eagleLevels.js'
import {terraceFloor} from '../../src/colleges/worcesterLevels.js'
import {headingtonDeck,profile} from '../../src/districts/east/headingtonLevels.js'
import {randolphPorch} from '../../src/survey/randolph.js'
import {foot,treads,libraryLine} from '../../src/survey/townHallSteps.js'
import {hallStair} from '../../src/survey/balliolSteps.js'
import {orielApproach,orielYardStair,hallFrom,hallTo} from '../../src/survey/orielPorch.js'

export const citySamplers=new Map([
  [museumFloor,0],[lambFloor,1],[eagleFloor,2],[terraceFloor,3],[headingtonDeck,4]
])
export const cityBounds=new Map([
  ['194,-25,198,-20',5],['375,393,381,398',6],['316,-67,322,-61',7],
  ['630,383,636,390',8],['645,382,648,388',9]
])

export function cityDecks(){
  function approach({sections,rise,width,front,landing}){
    return {rise,width,front,landing,noses:sections.slice(0,-1).map(pair=>pair[0][1])}
  }
  const [[a,b],[u,v]]=libraryLine
  const angle=Math.atan2(hallTo[1]-hallFrom[1],hallTo[0]-hallFrom[0])
  return {
    lane:[...passageSections.map(p=>p[0]),...passageSections.map(p=>p[1]).reverse()],
    yardLine,profile,randolph:randolphPorch,
    library:{foot,a:(a+u)/2,b:(b+v)/2,c:(u-a)/Math.hypot(u-a,v-b),s:(v-b)/Math.hypot(u-a,v-b),
      treads:treads.map(({nose,depth,height})=>[depth,height,nose(0),nose(depth)])},
    balliol:approach(hallStair),oriel:approach(orielApproach),yard:approach(orielYardStair),
    hall:[(hallTo[0]+hallFrom[0])/2,(hallTo[1]+hallFrom[1])/2,Math.cos(angle),Math.sin(angle)]
  }
}
