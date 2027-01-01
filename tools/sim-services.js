import {mm,survey,axis} from './sim-survey.js'
import {wharfRoute} from './sim-wharf.js'
import {beerRounds} from './sim-breweries.js'
import {trafficPlan} from './sim-traffic.js'
import {motorData} from './sim-motors.js'
import {morris} from '../src/activity/bullnose.js'
import {motorCentre,motorEye} from '../src/activity/motorSeats.js'
import {journeys} from '../src/activity/motorRoutes.js'
import {teams,teamDimensions} from '../src/viewer/horseTeam.js'
import {envelope} from '../src/activity/vehicleSpacing.js'
import {cabTypes,driverSeat,rearAxle} from '../src/activity/cabSeats.js'
import {yardOrders} from '../src/rail/shunting.js'
import {railHead} from '../src/rail/line.js'
import {timetable,position} from '../src/rail/timetable.js'
import {coachLength,coachCount,trainEnds} from '../src/rail/dimensions.js'
import {coachLayout,coachFloor} from '../src/rail/coachLayout.js'
import {motorLayout} from '../src/rail/motorLayout.js'
import {canalTraffic} from '../src/water/canalRoutes.js'
import {halfLength,halfWidth} from '../src/survey/lockSites.js'
import {puntRoutes} from '../src/water/puntRoutes.js'
import {level} from '../src/water/channelLevels.js'
import {freightLines,freightLeg} from '../src/activity/witneyFreightRoute.js'
import {world} from '../src/survey/southRoads.js'
import {towpath} from '../src/survey/canalBanks.js'
import {tow,hayfieldTow} from '../src/survey/canalSurvey.js'
import {photographersRound} from './sim-photographer.js'
import {wildlife} from './sim-wildlife.js'

const ticks=t=>Math.round(t*60)
const point=({x,z,y})=>[...survey(x,z),mm(y)]

// Estimates for the drawn weight including the driver, possible load,
// weight per horse (kg), wheel brake force (N) and comfortable upper
// trot / rein-back (m/s). The shafts, axles and pairing follow the rigs.
const teamsAtWork={
  hansom:  [365, 75,520,  0,5.35,.85],
  victoria:[495, 75,560,510,4.85,.73],
  brougham:[630, 75,585,620,4.42,.68],
  landau:  [785, 75,555,840,5.15,.72],
  wagonette:[720,75,580,760,4.76,.65],
  cart:    [390,220,625,  0,3.78,.62],
  'coal-cart': [445,820,740,570,2.62,.51],
  'goods-cart':[410,480,680,450,3.14,.58],
  dray:    [805,520,780,950,3.24,.49]
}

function draught(kind){
  const [mass,cargo,horse,brake]=teamsAtWork[kind]
  const rear=kind==='dray'?-1260:mm(rearAxle(kind))
  const pivot=kind==='dray'?1260:rear?1380:0
  return {mass,cargo,horse,brake,rear,pivot,count:cabTypes[kind]?.pair?2:1}
}

function teamDiscs(kind){
  // The dray bed is centred between axles, with a single horse on
  // long shafts. Other turntables and the rigid carts share their
  // measured envelopes with the cab dispatcher.
  if(kind==='dray')return [[-1260,1060],[-420,1060],[420,1060],[1260,1060],
    [2120,790],[2980,640],[3800,690],[4550,650],[5300,550]]
  const {offsets,radii}=envelope({kind})
  return offsets.map((at,i)=>[mm(at),mm(radii[i])])
}

export function gateRoute({x,z},{period,enter,span,destination}){
  // The keeper clocks the leading and trailing ends of the consist.
  // Its timetable datum is on this approach at the midpoint.
  const candidates=timetable.filter(train=>{
    if(train.period!==period)return false
    const {leg,road,s}=position(train,enter+span/2)
    const p=road.sample(s)
    return leg.trip.calls.at(-1).name===destination&&Math.hypot(p.x-x,p.z-z)<40
  })
  if(candidates.length!==1)throw Error('Ambiguous crossing service for '+destination+' at '+enter)
  return timetable.indexOf(candidates[0])
}

function streetServices(routes,{elevation,streetClear,plots}){
  const {fleet,stands}=trafficPlan(streetClear,plots.pavement)
  const ranks=stands.map(({x,z})=>survey(x,z))
  const seats=Object.entries(cabTypes).map(([kind,spec])=>({
    kind,seat:spec.seat.map(mm),driver:driverSeat(kind).elements.slice(12,15).map(mm),
    axle:mm(rearAxle(kind)),pair:!!spec.pair
  }))
  function service({route,stand,motor,speed,start,clearOfGate,front,destination,wharf}){
    if(wharf){
      const index=routes.length
      routes.push(wharfRoute(wharf,(a,b)=>elevation(...world(a,b))))
      return {wharf:index}
    }
    if(!route){
      if(!stand)return {work:mm(speed)}
      const {x,z,heading}=stand
      return {hire:{point:survey(x,z),axis:axis(Math.sin(heading),Math.cos(heading))}}
    }
    const points=[],lengths=[],s=route.segments
    for(let i=0;i<s.length;i+=6){
      const x=s[i+1],z=s[i+2]
      points.push([...survey(x,z),mm(elevation(x,z))])
      lengths.push(mm(s[i]))
    }
    const end=route.at(route.length)
    points.push(point({...end,y:elevation(end.x,end.z)}))
    lengths.push(mm(route.length))
    const index=routes.length
    routes.push({kind:motor?'motor':'yard',name:motor?.name??'Oxford station',points,lengths,
      speed:mm(motor?.speed??2.5),start:mm(start%route.length)})
    return motor?{motor:index}:
      {yard:{route:index,clear:mm(clearOfGate),front:mm(front),destination:mm(destination)}}
  }
  const vehicles=fleet.map(cart=>{
    const {offsets,radii}=envelope(cart)
    return {id:cart.id,vehicle:cart.motor?.spec.make??cart.kind??cart.consignment??'carrier',service:service(cart),
      ...cart.motor?{power:motorData(cart.motor.spec,cart.motor.passengers.length)}:
        {draft:draught(cart.kind??cart.consignment??'cart')},
      discs:offsets.map((at,i)=>[mm(at),mm(radii[i])])}
  })
  // Use the atlas order for portable drive commands. Selectable rigs share a
  // single driver slot and never enter the list of working street services.
  const motors=[morris,...journeys.map(j=>j.spec).sort((a,b)=>a.make.localeCompare(b.make,'en'))]
  for(const spec of [...motors,...teams]){
    const {make,width,length,kind,drive}=spec
    const draft=kind?draught(kind):null
    let wheelbase,track,centre,eye
    if(kind){
      const rig=teamDimensions(kind)
      wheelbase=draft.pivot?(draft.pivot-draft.rear)/1000:2.91
      track=rig.track
      centre=rig.setback
      eye=[centre-rig.view[2],rig.view[1],rig.view[0]]
    }else{
      const rig=spec.driver?spec:spec.build()
      wheelbase=rig.wheelbase
      track=rig.track
      centre=motorCentre
      eye=motorEye(rig.driver)
    }
    const span=length-width,count=Math.ceil(span/(width*.4))
    const discs=kind?teamDiscs(kind):Array.from({length:count+1},(_,i)=>[mm(centre+span*(i/count-.5)),mm(width/2)])
    // Road speeds at the same engine speed in every gear, including reverse.
    const speed=ratio=>mm(drive.top*drive.gears.at(-1)/ratio)
    vehicles.push({id:vehicles.length,vehicle:make,discs,...kind?{draft}:{power:motorData(spec)},
      service:{drive:{team:!!kind,centre:mm(centre),eye:eye.map(mm),width:mm(width),length:mm(length),
        track:mm(track),wheelbase:mm(wheelbase),radius:mm(kind?kind==='dray'?.52:.73:spec.radius),
        top:mm(kind?teamsAtWork[kind][4]:drive.top),gears:kind?[]:drive.gears.map(speed),
        reverse:kind?mm(teamsAtWork[kind][5]):speed(drive.reverse)}}})
  }
  return {ranks,vehicles,seats}
}

// A round trip uses both running lines. Clip at the actual stopping
// marks, keeping the extension beyond the platform out of the mileage.
function railService({outTrip,backTrip,number,origin,destination,kind,speed,phase,period,schedule}){
  const points=[],lengths=[],stops=[],profile=[],loops=[]
  let distance=0
  for(const trip of [outTrip,backTrip]){
    const {road,calls,dir,loop}=trip
    const from=calls[0].s,to=calls.at(-1).s
    const chainage=s=>mm(distance+dir*(s-from))
    if(loop)loops.push({at:mm(distance),points:loop.route.line.map(point),
      low:mm(loop.low),high:mm(loop.high),clear:ticks(loop.clear),pass:ticks(loop.pass),couple:ticks(loop.couple)})
    for(const leg of schedule)if(leg.trip===trip){
      const arrive=ticks(leg.start),depart=ticks(leg.depart)
      stops.push({name:leg.stop.name,at:chainage(leg.stop.s),wait:depart-arrive,
        arrive,depart,side:leg.stop.side,direction:dir})
      // The authored traction curve includes the gradient and braking
      // restrictions at pointwork. Store absolute times to avoid drift.
      profile.push([arrive,chainage(leg.stop.s)])
      for(let t=0;t<leg.end-leg.depart;t++)
        profile.push([depart+ticks(t),chainage(leg.at(t).s)])
    }
    const line=road.line.filter(p=>dir*(p.s-from)>0&&dir*(to-p.s)>0)
    if(dir<0)line.reverse()
    if(!points.length){
      points.push(point(road.sample(from)))
      lengths.push(0)
    }
    for(const p of line){
      const at=chainage(p.s)
      if(at<=lengths.at(-1)||at>=chainage(to))continue
      points.push(point(p))
      lengths.push(at)
    }
    points.push(point(road.sample(to)))
    lengths.push(chainage(to))
    distance+=dir*(to-from)
  }
  profile.push([ticks(period),mm(distance)])
  const count=coachCount(kind)
  const cars=Array.from({length:count},(_,i)=>{
    if(kind==='motor'){
      const {entry,rows,benches}=motorLayout(number)
      return {doors:[mm(entry)],rows:rows.map(({x,z,dir})=>[mm(x),mm(z),dir]),
        benches:benches.map(({x,a,b,count})=>[mm(x),mm(a),mm(b),count])}
    }
    const {bays,doorZ,firstClass,brake}=coachLayout(i,count,kind==='local')
    return {bays:bays.map(mm),doors:doorZ.map(mm),firstClass:firstClass.map(mm),brake}
  })
  // The platform camera stands 9 m behind the timetable datum. Select
  // the actual vestibule that serves this waiting point on each consist.
  const entry=cars.flatMap((car,i)=>car.doors.map(d=>d+mm((i+.5-count/2)*coachLength)))
    .sort((a,b)=>Math.abs(a+9000)-Math.abs(b+9000))[0]
  return {kind:'train',name:origin+' – '+destination,points,lengths,speed:mm(speed),stops,vehicle:kind,number,entry,
    period:ticks(period),phase:ticks(phase),profile,loops,cars,coachLength:mm(coachLength),floor:mm(coachFloor),
    ends:[1,-1].map(dir=>trainEnds({kind,number},dir).map(mm))}
}

// The length column stays monotone over reversals. At a switch the
// engine also needs the signed mileage along the selected running line.
function shunt({duty,path},driver){
  const points=[],lengths=[],stops=[],profile=[],ends=[]
  let distance=0
  function mark(s,diverging,d){
    const at=mm(d)
    if(at<=lengths.at(-1))return
    const [a,b,y]=path(s,diverging)
    points.push([mm(a),mm(b),mm(y+railHead)])
    lengths.push(at)
  }
  for(const leg of duty.legs){
    const {from,end,dir,wait,diverging,loaded,task,at,duration}=leg
    const length=Math.abs(end-from),n=Math.ceil(length)
    const arrive=ticks(at),depart=ticks(at+wait)
    stops.push({at:mm(distance),name:task??'',direction:dir,side:diverging?1:-1,arrive,depart,wait:depart-arrive})
    ends.push([mm(from),+loaded])
    for(let i=0;i<n;i++)mark(from+dir*length*i/n,diverging,distance+length*i/n)
    mark(end,diverging,distance+length)
    profile.push([arrive,mm(distance)])
    for(let t=depart;t<ticks(at+wait+duration);t+=12){
      const time=Math.max(at+wait,t/60)
      profile.push([t,mm(distance+Math.abs(duty(time).s-from))])
    }
    distance+=length
  }
  profile.push([ticks(duty.period),mm(distance)])
  return {kind:'shunt',name:driver?'Cripley transfer':'Oxford pilot',vehicle:driver?'2163':'1474',
    points,lengths,stops,profile,ends,speed:4950,period:ticks(duty.period),phase:ticks(driver?17:0),count:1,driver}
}

function canalServices(routes){
  const locks=[]
  const names=['Oxford Canal','Duke’s Cut','Oxford Wharf']
  for(const [i,channel] of canalTraffic().routes.entries()){
    const {line,boats}=channel
    const points=line.map(({a,b,y})=>[mm(a),mm(b),mm(y)])
    const stops=[]
    for(const {distance,site,boat} of channel.locks){
      const {name,number,a,b,angle,high,low}=site,at=mm(distance)
      locks.push({name,number,x:mm(a),z:mm(b),dx:Math.round(Math.cos(angle)*1e6),dz:Math.round(Math.sin(angle)*1e6),
        width:mm(2*halfWidth),length:mm(2*halfLength),high:mm(high),low:mm(low),route:routes.length,at,
        boat:boats.indexOf(boat)})
      stops.push({name,at,wait:0})
    }
    routes.push({kind:'boat',name:names[i],points,lengths:line.map(p=>mm(p.s)),speed:mm(boats[0].pace),stops,
      widths:line.map(p=>mm(p.width)),boats:boats.map(({s,direction,pace})=>({at:mm(s),direction,speed:mm(pace)}))})
  }
  return locks
}

function freight({elevation}){
  const [out,back]=freightLines()
  const up=freightLeg(out),down=freightLeg(back),profile=[]
  for(const [leg,t,d] of [[up,0,0],[down,720,up.length]]){
    profile.push([ticks(t),mm(d)])
    for(let j=0;j<690;j++)profile.push([ticks(t+30+j),mm(d+leg.distance(j))])
  }
  profile.push([ticks(1440),mm(up.length+down.length)])
  const points=[...out,...back.slice(1)].map(([a,b])=>[mm(a),mm(b),mm(elevation(...world(a,b)))])
  return {kind:'dray',name:'Witney Mill – Witney Goods',points,speed:2460,profile,
    stops:[{at:0,name:'Witney Mill',wait:ticks(30)},{at:mm(up.length),name:'Witney Goods',wait:ticks(30)}],
    period:ticks(24*60),count:12}
}

export function services(ground){
  const routes=timetable.map(railService)
  const locks=canalServices(routes)
  const streets=streetServices(routes,ground)
  routes.push(freight(ground),...beerRounds(ground),...yardOrders.map(shunt))
  for(const {path,count,speed,first} of puntRoutes(level).routes){
    const points=path.getSpacedPoints(Math.ceil(path.getLength())).map(point)
    routes.push({kind:'punt',name:'Punts '+first,points,speed:mm(speed),stops:[],start:first,count})
  }
  routes.push(photographersRound(ground))
  for(const line of [towpath,tow,hayfieldTow]){
    const points=line.map(([x,z])=>[mm(x),mm(z),mm(ground.elevation(...world(x,z)))])
    routes.push({kind:'towpath',name:'Oxford Canal',points,speed:0,stops:[]})
  }
  wildlife(ground,routes)
  for(const route of routes)if(!route.lengths){
    let length=0
    route.lengths=route.points.map(([x,z],i)=>{
      if(i)length+=Math.hypot(x-route.points[i-1][0],z-route.points[i-1][1])
      return Math.round(length)
    })
  }
  return {routes,locks,...streets}
}
