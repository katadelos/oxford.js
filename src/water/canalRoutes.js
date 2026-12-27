import {northLocks,northPounds,dukesPounds} from '../survey/northCanal.js'
import {kidlingtonChannels} from '../survey/kidlingtonRiver.js'
import {thruppCut,thruppLevel} from '../survey/thruppCanal.js'
import {isis,wolvercot,mouth,along,canalLevel} from '../survey/lockSites.js'
import {wolvercotUpper} from '../survey/godstow.js'
import {summertownCut} from '../survey/canalBanks.js'
import {pound,isisHead,isisTail,sheepwash} from '../survey/canalSurvey.js'
import {route} from './lockTraffic.js'

// The Oxford wharf and the Duke's Cut lighter work separately from
// through traffic. Hold short of the closed lift bridge at Thrupp and
// the railway at Sheepwash. Loads and sailing intervals are illustrative.
function canalRoutes(){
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
      lock.admit(r.add(lock.distance,direction),true)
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
  return [main,cut,wharfBoat]
}

// Keep lock reservations, passing and reversals live on the whole cut.
// A keeper can advance one navigation without changing any other clock.
export function canalTraffic(){
  const routes=canalRoutes()
  const locks=routes.flatMap(route=>route.locks)
  function advance(dt){
    const steps=Math.max(1,Math.ceil(dt/.25))
    for(let i=0;i<steps;i++)for(const route of routes)route.update(dt/steps)
  }
  function nextBoat(lock){
    const route=routes.find(r=>r.locks.includes(lock))
    for(let i=0;i<7200&&!lock.boat;i++)route.update(.25)
  }
  return {routes,locks,advance,nextBoat}
}
