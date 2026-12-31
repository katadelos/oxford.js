import {cabTypes,isPair} from '../src/activity/cabSeats.js'
import {broadShelter} from '../src/survey/castleSurvey.js'
import {stationCircuits,stationStand} from '../src/activity/cabDuty.js'
import {cabRoads} from '../src/activity/cabRoads.js'
import {journeys,motorRoute} from '../src/activity/motorRoutes.js'
import {lane,path} from '../src/activity/routes.js'
import {spatialIndex} from '../src/core/spatial.js'
import {broadCabs,gilesCabs,stationCabs} from '../src/activity/cabs.js'
import {wharfRounds} from './sim-wharf.js'

// The model index fixes the horse coat, driver and clip in both viewers.
// Only the rank cabs and scheduled services have a specific street here.
// The dispatcher assigns the remaining teams a succession of calls.
export function roadFleet(){
  const fleet=[]
  function add(row){
    fleet.push({id:fleet.length,...row})
  }
  for(const kind of broadCabs)add({kind})
  for(const kind of gilesCabs)add({kind})
  for(const kind of stationCabs)add({kind,duty:true})

  // Seven through-service cohorts, nine carriers and 232 local rounds.
  // Fleet size and pace are illustrative. Keep the pairs on through work.
  const through=[null,'hansom','victoria','landau',null,'brougham','hansom','wagonette',
    null,'victoria','brougham','hansom']
  for(const [count,speed] of [[34,2.3],[9,2.1],[36,2.5],[26,2.2],[32,2.6],[19,2.45],[20,2.5]]){
    for(let i=0;i<count;i++){
      const kind=through[i%through.length]
      add({kind,speed:speed*(kind?1+.08*(i%3):.8)})
    }
  }
  for(let i=0;i<9;i++)add({kind:null,speed:2})
  const singles=Object.keys(cabTypes).filter(kind=>!isPair(kind))
  for(let i=0;i<232;i++){
    const id=fleet.length,kind=id%3?singles[id%4%singles.length]:null
    add({kind,speed:kind?2.3+(id*.61803398875%1)*.65:1.95})
  }
  for(const [seed,motor] of journeys.entries())add({motor,seed})
  // The last standing at Oxford station is available for hire.
  add({kind:'brougham',stationHire:true})
  for(const wharf of wharfRounds)add({wharf,consignment:wharf.vehicle,speed:wharf.speed})
  return fleet
}

export function trafficPlan(free,paved){
  const fleet=roadFleet(),stands=[],ranks=spatialIndex(8)
  function rank(drive,carts,spacing=13){
    for(let d=-1.5;d<=(carts.length-1)*spacing+5;d+=1){
      const p=drive.at(d)
      ranks.add(p,p.x-1.48,p.z-1.48,p.x+1.48,p.z+1.48)
    }
    for(const [i,cart] of carts.entries()){
      cart.stand=drive.at(i*spacing)
      stands.push(cart.stand)
    }
  }
  // Oxford Chronicle, 25 July 1885 (Broad Street shelter opposite Turl);
  // 1890s St Giles cabstand photograph and Jesse Barguss's station trade,
  // St Sepulchre’s Cemetery, Jesse & Eliza Barguss. Individual standings
  // and carriage types are illustrative. Leave room to pull out between cabs.
  const {a,b}=broadShelter
  const broad=path(lane([[a-33,b+4.2],[a-15,b+2.1],[a,b]],0))
  // Inside the west line of tree guards, keeping the outer drive open.
  const giles=path(lane([[212,-109],[208,-122],[200,-144]],0))
  const station=fleet.filter(c=>c.duty)
  rank(broad,fleet.slice(0,broadCabs.length),11)
  rank(giles,fleet.slice(broadCabs.length,broadCabs.length+gilesCabs.length))
  rank(stationStand,[...station,fleet.find(c=>c.stationHire)])
  const drivable=(x,z)=>!paved(x,z)&&free(x,z)&&
    !ranks.at(x,z)?.some(p=>(p.x-x)**2+(p.z-z)**2<1.48**2)
  const roads=cabRoads()
  stationCircuits(station,roads,drivable)
  for(const cart of fleet)if(cart.motor){
    cart.route=motorRoute(roads,drivable,cart.motor.via,cart.seed)
    cart.start=cart.motor.start
  }
  return {fleet,stands}
}
