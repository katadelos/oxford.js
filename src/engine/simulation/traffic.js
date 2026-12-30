import {cabTypes,isPair} from '../../activity/cabSeats.js'
import {character,carrier,coachman} from '../../activity/people/palette.js'
import {marketRoads} from '../../survey/marketSurvey.js'
import {northRoads,broadCarriageway,broadShelter,castleRoads} from '../../survey/castleSurvey.js'
import {thomasRoads} from '../../survey/thomasSurvey.js'
import {stationDrive} from '../../survey/canalSurvey.js'
import {aldatesLine} from '../../survey/southRoads.js'
import {upperHigh,lowerHigh} from '../../survey/eastSurvey.js'
import {cowley} from '../../survey/plainSurvey.js'
import {gilesAvenue,woodstock,banbury} from '../../survey/gilesSurvey.js'
import {abingdonRoads} from '../../survey/southStreetSurvey.js'
import {advanceTraffic,body,clearOfCab,gateLane} from '../../activity/vehicleSpacing.js'
import {rightOfWay} from '../../activity/rightOfWay.js'
import {cabService} from '../../activity/cabs.js'
import {cabDuty,stationCircuits,stationStand} from '../../activity/cabDuty.js'
import {cabRoads} from '../../activity/cabRoads.js'
import {centreline,round,neighbourhoods} from '../../activity/carriageways.js'
import {crossingRoad,lane,path,roundPoints} from '../../activity/routes.js'
import {crossings} from '../../rail/crossings.js'
import {spatialIndex} from '../../core/spatial.js'
import {stationMount} from '../../survey/newInnYard.js'

const broadCabs=['hansom','victoria','brougham']
const gilesCabs=['brougham','hansom','landau']
const stationCabs=['hansom','hansom','hansom']

export function stationHorse(model){
  const i=model-broadCabs.length-gilesCabs.length
  if(i>=0&&i<stationCabs.length)return stationMount(i)
}

// Local carriers turn short of the ends of the walked road. Narrow
// approaches take just one cart, with room for people by each gatepost.
function carrierRound(p){
  const line=crossingRoad(p)
  for(const i of [0,line.length-1]){
    const [a,b]=line[i],[u,v]=line[i?i-1:1]
    const t=7/Math.hypot(u-a,v-b)
    line[i]=[a+(u-a)*t,b+(v-b)*t]
  }
  const route=path(roundPoints(line,gateLane(p),1.85))
  // Stagger the inbound carrier a short way up the lane. Space any
  // other teams evenly around the rest of the round.
  let distance=-7
  for(let i=1;i<p.road.length;i++){
    const [a,b]=p.road[i],[u,v]=p.road[i-1]
    distance+=Math.hypot(u-a,v-b)
    if(a===p.a&&b===p.b)break
  }
  return {route,start:route.length-distance-p.reach-42}
}

// Build in the same order on every client. The vehicle IDs bind a
// driver's route to the corresponding artwork on web and Metal.
export function trafficPlan(free,paved,motors,installRounds){
  // Reserve the big pairs for the through roads. Most passing cabs
  // and all the short neighbourhood rounds are single-horse vehicles.
  const singles=Object.keys(cabTypes).filter(kind=>!isPair(kind))
  const through=[null,'hansom','victoria','landau',null,'brougham','hansom','wagonette',
    null,'victoria','brougham','hansom']
  const carts=[]
  function add(cart){
    const id=carts.length
    if(cart.driver)cart.driver.id=id
    else cart.driver=character(id,cart.kind?coachman:carrier)
    cart.odometer=id*1.323
    carts.push(cart)
  }
  // Oxford Chronicle, 25 July 1885 (Broad Street shelter opposite Turl);
  // 1890s St Giles cabstand photograph and Jesse Barguss's station trade,
  // St Sepulchre’s Cemetery, Jesse & Eliza Barguss. Individual standings
  // and carriage types are illustrative. Leave room to pull out between cabs.
  const ranks=spatialIndex(8)
  function rank(name,drive,kinds,spacing=13){
    for(let d=-1.5;d<=(kinds.length-1)*spacing+5;d+=1){
      const p=drive.at(d)
      ranks.add(p,p.x-1.48,p.z-1.48,p.x+1.48,p.z+1.48)
    }
    return kinds.map((kind,i)=>{
      const {x,z,heading}=drive.at(i*spacing)
      const route=path([[x,z],[x+8*Math.sin(heading),z+8*Math.cos(heading)]])
      return {name,route,kind,parked:true,start:0,travel:0,speed:0,pace:0}
    })
  }
  // Broad Street photographs show a file of cabs beside the shelter.
  // Keep the last horse clear of its wheels and room to pull into a lane.
  const {a,b}=broadShelter
  const broad=path(lane([[a-33,b+4.2],[a-15,b+2.1],[a,b]],0))
  const giles=path(lane([[216,-110],[208.8,-144],[203.7,-167.2]],7.6))
  rank('Broad Street',broad,broadCabs,11).forEach(add)
  rank('St Giles',giles,gilesCabs).forEach(add)
  const station=rank('Oxford station',stationStand,[...stationCabs,'brougham'])
  const hire=station.pop()
  station.forEach(add)
  const stands=[...carts,hire].map(c=>body(c))
  function walkable(x,z){
    if(!free(x,z))return false
    for(const b of stands)if(!clearOfCab(b,x,z))return false
    return true
  }
  // Leave the entire stand clear, including the gaps for pulling out.
  function unobstructed(x,z){
    if(!free(x,z))return false
    const rank=ranks.at(x,z)
    if(rank)for(const p of rank)if((p.x-x)**2+(p.z-z)**2<1.48**2)return false
    return true
  }
  const drivable=(x,z)=>!paved(x,z)&&unobstructed(x,z)
  const roads=cabRoads()
  // Share exact wide-road clearance samples across through services
  // and local rounds. Never grow the survey during a later diversion.
  const survey={rows:new Map(),record:true}
  function service(line,count,speed,name,carrierStart){
    const carrier=carrierStart!==undefined
    const build=carrier?()=>line:round(centreline(line),drivable,survey)
    for(let i=0;i<count;i++){
      const route=build(carts.length)
      const kind=carrier?null:through[i%through.length]
      const cruise=speed*(kind?1+.08*(i%3):.8)
      const start=(carrierStart??(.18+.45*(i*.754878%1))*route.length/count)+i*route.length/count
      add({route,kind,name,speed:cruise,pace:cruise,start,travel:0})
    }
  }
  function railwayTraffic(){
    for(const p of crossings){
      if(p.foot)continue
      const {route,start}=carrierRound(p)
      service(route,p.width>7?3:1,2.5,p.id,start)
    }
  }
  function cityTraffic(){
    service([...northRoads[1][0].slice(0,-1),...northRoads[3][0].slice(0,-1),
      ...marketRoads[0][0],...aldatesLine.filter(([,b])=>b<=543)],34,2.3,'Hythe Bridge to St Aldate’s')
    service(broadCarriageway[0],9,2.1,'Broad Street')
    // Turn short of Carfax on either side so the north-south round has
    // a clear crossing. The High continues over Magdalen Bridge to the Plain.
    service([...marketRoads[2][0].slice(1,-1),...upperHigh[0].slice(0,-1),
      ...lowerHigh[0],...cowley[0]],36,2.5,'The High to Cowley Road')
    service([...stationDrive.slice(0,-1).reverse(),...thomasRoads[4][0].slice(1,-1).reverse(),
      ...castleRoads[0][0].slice(0,-1),...castleRoads[1][0].slice(0,-1),
      ...marketRoads[8][0].slice(1).reverse()],26,2.2,'Oxford station to Queen Street')
    service([...northRoads[14][0].slice(2),...gilesAvenue[0].slice(2,-1),...woodstock[0]],32,2.6,'St Giles to Woodstock Road')
    service([...northRoads[16][0].slice(1),...gilesAvenue[0].slice(2,-1),...banbury[0]],19,2.45,'Balliol to Banbury Road')
    service([...aldatesLine.filter(([,b])=>b>=640&&b<1095),...abingdonRoads[0][0].slice(0,-1),
      ...abingdonRoads[1][0]],20,2.5,'Folly Bridge to New Hinksey')
    railwayTraffic()
    const anchors=installRounds&&new Map()
    const rounds=neighbourhoods(roads.edges,drivable,(line,next,place,edge,reverse)=>{
      const id=carts.length,kind=id%3?singles[id%4%singles.length]:null
      const speed=kind?2.3+place*.65:1.95
      const build=points=>round(points,drivable,survey)(id)
      const route=build(line)
      if(route.length<80)return
      if(anchors)anchors.set(id,{edge,reverse})
      add({route,kind,name:'Local round',speed,pace:speed,
        start:place*route.length,travel:0,renew:()=>build(next())})
    })
    installRounds?.({...rounds,anchors})
    survey.record=false
  }
  cityTraffic()
  motors?.join(roads,drivable,add)
  // Register the extra cab last to preserve the other drivers' IDs.
  add(hire)
  stationCircuits(station,roads,drivable)
  return {fleet:carts,roads,ranks,stands,walkable,station,drivable,unobstructed}
}

export function streetTraffic(elevation,free,paved,motors,space){
  const {fleet:carts,roads,walkable,station,drivable,unobstructed}=trafficPlan(free,paved,motors)
  const cabs=cabService(carts,elevation,roads,drivable)
  cabs.kerbClear=(x,z)=>unobstructed(x,z)&&(!space||space(x,z))
  cabs.paved=paved
  carts.push(cabs.vehicle)
  const duty=cabDuty(station,elevation)
  const street=rightOfWay(carts,cabs,elevation,free)
  const {nearby,interact,publish,predict,quiet,clear}=street
  function advance(dt,eye,night,walking){
    duty.advance(dt,night,walking?eye:null)
    advanceTraffic(carts,cabs,dt,eye,night,walking)
    street.advance(eye,dt)
  }
  // Use the live poses, even between frames or when entering Walk from
  // a distant orbit. The render list belongs to the previous camera.
  function clearForWalker(x,z){
    if(!duty.yard.clear(x,z))return false
    for(const {body:b} of carts){
      if(b&&Math.abs(b.x-x)<5&&Math.abs(b.z-z)<5&&!clearOfCab(b,x,z))return false
    }
    return true
  }
  // When a neighbourhood first enters detailed simulation, join it
  // outside occupied wheel tracks. A tracked walker keeps their own feet.
  function besideTeam(p){
    if(p.tracked)return
    const x=p.baseX,z=p.baseZ
    for(const {body:b} of nearby){
      if(clearOfCab(b,x,z))continue
      const side=(x-b.x)*b.v-(z-b.z)*b.u
      const sign=side<0?-1:1
      for(const d of [1.62,2.1,-1.62,-2.1]){
        const shift=sign*d-side,X=x+b.v*shift,Z=z-b.u*shift
        if(free(X,Z)&&clearForWalker(X,Z))return [X,Z]
      }
    }
  }
  function disturbance(x,y,z){
    for(let i=0;i<nearby.length;i++){
      const c=nearby[i]
      if((x-c.rear.x)**2+(y-c.y)**2+(z-c.rear.z)**2<4.5**2||
         (x-c.horse.x)**2+(y-c.h)**2+(z-c.horse.z)**2<4.5**2)return true
    }
    return false
  }
  return {fleet:carts,interact,publish,predict,advance,walkable,besideTeam,clearForWalker,cabs,disturbance,clear,quiet,
    roads,yard:duty.yard,stationArrival:duty.arrival}
}
