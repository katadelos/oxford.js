import {northLocks,northPounds,dukesPounds} from '../survey/northCanal.js'
import {kidlingtonChannels} from '../survey/kidlingtonRiver.js'
import {thruppCut,thruppLevel} from '../survey/thruppCanal.js'
import {isis,wolvercot,mouth,along,canalLevel,halfLength} from '../survey/lockSites.js'
import {wolvercotUpper} from '../survey/godstow.js'
import {summertownCut} from '../survey/canalBanks.js'
import {pound,isisHead,isisTail,sheepwash} from '../survey/canalSurvey.js'

// Downstream chart and initial placements. Movement, passing, lock
// reservation and changes of head all belong to the canal service.
function route(pounds,sites,level){
  const line=[],locks=[],boats=[]
  let length=0
  for(const [i,points] of pounds.entries()){
    for(const [a,b,width=10] of points){
      const p=line.at(-1)
      const d=p?Math.hypot(p.a-a,p.b-b):0
      if(p&&d<.001)continue
      length+=d
      line.push({a,b,width,s:length})
    }
    if(sites[i])locks.push({site:sites[i],distance:length+halfLength})
  }
  for(const p of line){
    p.y=level
    for(const {site,distance} of locks){
      if(p.s<=distance)break
      p.y=site.low
    }
  }
  function add(s,direction){
    const boat={s,direction,pace:1.57+.16*Math.sin(boats.length*4)}
    boats.push(boat)
    return boat
  }
  return {line,length,locks,boats,add}
}

// The Oxford wharf and the Duke's Cut lighter work separately from
// through traffic. Hold short of the closed lift bridge at Thrupp and
// the railway at Sheepwash. Loads and sailing intervals are illustrative.
export function canalTraffic(){
  const [roundham,green,duke,stop]=northLocks
  const junction=pound.findIndex(([a])=>a===-482)
  const wharf=thruppCut.findIndex(([a])=>a===-2752)
  const main=route([
    [...thruppCut.slice(0,wharf+1).reverse(),...kidlingtonChannels[0][0],...northPounds[0]],
    northPounds[1],northPounds[2],[...northPounds[3],...wolvercotUpper],
    [mouth(wolvercot,1),...summertownCut,...pound.slice(0,junction),...isisHead],
    [...isisTail,...sheepwash.slice(1,3)]
  ],[roundham,green,duke,wolvercot,isis],thruppLevel)
  const cut=route([[[...along(stop,-65),12],...dukesPounds[0].slice(1)],dukesPounds[1]],[stop],stop.high)
  const wharfBoat=route([pound.slice(junction+1)],[],canalLevel)
  wharfBoat.add(wharfBoat.length-72,-1)
  for(const r of [main,cut]){
    for(const [i,lock] of r.locks.entries()){
      const direction=i%2?-1:1
      lock.boat=r.add(lock.distance-1.18,direction)
    }
    // Further traffic on the open pounds, including approaches to the
    // next locks. Leave enough room for a boat coming out in reverse.
    let last=0
    for(const limit of [...r.locks.map(l=>l.distance),r.length]){
      const count=Math.floor((limit-last)/430)
      for(let j=1;j<=count;j++)r.add(last+(limit-last)*j/(count+1),j%2?-1:1)
      last=limit
    }
  }
  const routes=[main,cut,wharfBoat]
  return {routes,locks:routes.flatMap(r=>r.locks)}
}
