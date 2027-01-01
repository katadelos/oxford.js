import {mm} from './survey-units.js'
import {hanley} from './sim-hanley.js'
import {Unit} from '../src/engine/simulation/protocol.js'
import {round} from '../src/activity/witneyFreightRoute.js'
import {thomasRoads} from '../src/survey/thomasSurvey.js'
import {northRoads,castleRoads} from '../src/survey/castleSurvey.js'
import {mitres} from '../src/survey/streetProfile.js'
import {world} from '../src/survey/southRoads.js'

// Left of the surveyed centreline. Give back some of the offset at
// Worcester bridge and where the two pavements close in on St Thomas.
function lane(line,offset=1.42){
  const normals=mitres(line)
  return line.map(([x,z],i)=>[x-offset*normals[i][0],z-offset*normals[i][1]])
}

// Minn POX0149536 and POX0103923, 1913, and the painted Morrell's
// bands on these two inns in hythe.js. The calls, quantities and times
// are an inferred round. Return via the bridge and the Park End shops
// instead of turning in the narrow street outside the Running Horses.
function lion(){
  const [east,west,,,park,holly]=thomasRoads
  const [rewley,hythe,worcester]=northRoads
  const thomas=[...east[0].slice(3),...west[0].slice(1,8)]
  const row=holly[0].slice(1,9)
  const yard=[-153.25,395.5],gate=[-154.04,364.43],through=[-153.94,376.1]
  const robin=[-327,198.84],horses=[-193.65,157.98]
  const toRobin=[yard,[-153.44,386],through,[-154.23,361.74],...lane(thomas,1.24),
    [-322.38,351.36],...lane(row.toReversed()),[-338.8,246.7],
    [rewley[0][1][0]-1.64,202],robin]
  const toHorses=[robin,...lane(hythe[0].slice(1,4),2.47),horses]
  const returnRoad=[...lane(hythe[0].slice(5,-1)),[-64.24,140.12],
    ...lane(worcester[0].slice(2,-1),1.29),[-111.4,236.24],
    ...lane([...castleRoads[0][0].slice(0,4).reverse(),...park[0].slice(1,7)],2.17),
    [-335.38,248.65],...lane(row),[-319.76,348.52],...lane(thomas.reverse(),1.24)]
  // Roll right round in the open east yard before drawing alongside
  // the brewing shed. The near side faces the loading hand.
  const back=[horses,...returnRoad,[-154.57,359.26],gate,through,[-152.1,385.8],
    [-147.88,392.8],[-143.52,400.85],[-144.41,404.15],[-147.61,405.76],
    [-151.48,405.21],[-153.25,402.25],yard]
  return {name:'Morrell’s Lion Brewery',rounds:[480,780],
    legs:[[toRobin,'Robin Hood',3],[toHorses,'Running Horses',0],[back]]}
}

const ticks=seconds=>Math.round(seconds*Unit.HZ)
function delivery({elevation},{name,rounds,legs}){
  const points=[],lengths=[],profile=[[0,0]],stops=[],ends=[]
  let distance=0,clock=0,load=0
  function call(at,place,after){
    const wait=ticks(Unit.CASK_SECONDS*Math.abs(after-load))
    const arrive=ticks(at),depart=arrive+wait
    ends.push([load,after])
    load=after
    stops.push({at:Math.round(distance),name:place,arrive,depart,wait})
    if(wait)profile.push([depart,Math.round(distance)])
    clock=depart/Unit.HZ
  }
  function travel(line){
    const origin=distance,first=points.length
    for(const [e,s] of round(line,6)){
      const x=mm(e),z=mm(s),prev=points.at(-1)
      if(prev){
        const delta=Math.hypot(x-prev[0],z-prev[1])
        if(!delta)continue
        distance+=delta
      }
      points.push([x,z,mm(elevation(...world(e,s)))])
      lengths.push(Math.round(distance))
    }
    // Timetable, in metres per second. Walk at the two ends and take
    // a slower pace through the brewery throat. The horse's effort and
    // any traffic holds in play further limit its progress.
    for(let i=Math.max(first,1);i<points.length;i++){
      const a=lengths[i-1],b=lengths[i]
      const near=Math.min(a-origin,distance-b)
      const speed=near<8000?1.22:near<26000?1.67:2.38
      clock+=(b-a)/(1000*speed)
      profile.push([ticks(clock),b])
    }
  }
  for(const minute of rounds){
    profile.push([ticks(minute*60),Math.round(distance)])
    call(minute*60,name,6)
    for(const [line,pub,remaining] of legs){
      travel(line)
      call(clock,pub??name,remaining??0)
    }
  }
  const period=ticks(86400)
  profile.push([period,Math.round(distance)])
  return {name,kind:'dray',vehicle:'beer',count:1,points,lengths,stops,ends,profile,period,speed:2380}
}

export function beerRounds(ground){
  const {name,rounds,pub,out,back}=hanley
  return [lion(),{name,rounds,legs:[[out,pub,0],[back]]}].map(plan=>delivery(ground,plan))
}
