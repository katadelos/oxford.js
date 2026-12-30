import {world} from '../survey/southRoads.js'
import {yardPoint,stallPitch} from '../survey/newInnYard.js'
import {drivingLine} from './carriageways.js'
import {path,lane} from './routes.js'
import {stableYard} from './stableYard.js'

// The covered way at 108 St Aldate's is private. The road graph ends
// on the carriageway, well outside both gateposts. Keep both axles on
// the same line through the dogleg at the back of the inn.
const passage=[[337.45,405.7],[343.55,403.57],[352.875,400],[357.7,398.13]]
const yard=(u,f)=>world(...yardPoint(u,f))
const gate=passage.map(p=>world(...p))
export const stationStand=path(lane([[-513,135],[-508.7,157],[-503,187]],5.8))
const point=({x,z})=>[x,z]
const rank=d=>point(stationStand.at(d))

// Ease a team into a turn without moving its starting or stopping mark.
function bend(line,control,end){
  const [x,z]=line.at(-1),[u,v]=control,[X,Z]=end
  for(let i=1;i<=12;i++){
    const t=i/12,s=1-t
    line.push([s*s*x+2*s*t*u+t*t*X,s*s*z+2*s*t*v+t*t*Z])
  }
}

// Taylor & Co., Kelly's 1907 p.302, railway agents in 1895 p.258.
// The duty, exact turns, division of the stand and reliefs are inferred.
// Take the far end of the court in one sweep. The three stands face
// outwards with a second lane clear between them and the loose boxes.
function circuit(roads,drivable,berth,seed){
  const stop=(a,b)=>roads.nearest(...world(a,b))
  const town=stop(360,387),head=stop(-515,125),exit=stop(-505,179)
  const outward=drivingLine(roads.trip(town,head,[]),drivable,null,null,seed)
  const home=drivingLine(roads.trip(exit,town,[]),drivable,null,null,seed)
  const line=[yard(berth,8.75),yard(berth+3.1,8.75)]
  bend(line,yard(berth+5,8.75),yard(berth+6.5,6.9))
  bend(line,yard(berth+8,5.05),yard(berth+10,5.05))
  line.push(...gate)
  const clearOfGate=path(line).length+5
  bend(line,world(363,396),outward[0])
  line.push(...outward.slice(1))
  // Turn north of the file and enter it from the tail, driving south.
  const [a,b]=line.at(-1),[x,z]=rank(-10)
  for(let i=1;i<=18;i++){
    const angle=i*Math.PI/18,t=(1-Math.cos(angle))/2,s=Math.sin(angle)/2
    line.push([a+(x-a)*t+(z-b)*s,b+(z-b)*t-(x-a)*s])
  }
  line.push(rank(0),rank(21))
  const front=path(line).length
  line.push(rank(24))
  bend(line,rank(29),world(-505.1,167))
  bend(line,world(-505,170),home[0])
  line.push(...home.slice(1))
  // Set the fare down on the Town Hall side before turning for the arch.
  const destination=path(line).length-13
  bend(line,world(365.39,395.16),gate.at(-1))
  line.push(...gate.slice(0,-1).reverse())
  bend(line,yard(13,4.95),yard(9,3.48))
  bend(line,yard(6.7,2.7),yard(4.9,2.7))
  // Keep the inner wheel south of the iron loft post at (-16.69,3.78).
  // The other two turns must clear the nose of the team standing
  // immediately to the west, even when it too is about to set out.
  const turn=berth-(berth< -10?1.5:.26),inside=berth< -10?1.87:2.7
  const radius=(8.75-inside)/2
  line.push(yard(turn,inside))
  for(let i=1;i<=18;i++){
    const t=i*Math.PI/18
    line.push(yard(turn-radius*Math.sin(t),inside+radius*(1-Math.cos(t))))
  }
  line.push(line[0])
  return {route:path(line),front,destination,clearOfGate}
}

// Belsten, Railway & Canal Historical Society Journal 92, pp.36–38:
// station cabs take their turn. Leave the city brougham's standing
// separate. It remains available for a visitor's booking.
export function stationCircuits(teams,roads,drivable){
  let place=0
  for(const [i,c] of teams.entries()){
    const berth=(2*i-3)*stallPitch-.9
    Object.assign(c,circuit(roads,drivable,berth,c.driver.id),{berth,duty:true,start:0,pace:0})
    c.stage=i===1?'yard':'rank'
    c.travel=i===1?0:c.front-place++*10
  }
}

export function cabDuty(teams,elevation){
  const yard=stableYard(teams,elevation)
  const queue=[]
  let time=0,trainUntil=0,lastFare=-45
  function arrival(){
    trainUntil=time+55
  }
  function start(c,stage,position){
    c.stage=stage
    c.elapsed=0
    c.stopAt=position??c.travel
    c.parked=c.travel>=c.stopAt
    if(c.parked)c.pace=0
  }
  for(const c of teams){
    start(c,c.stage)
    if(c.stage==='yard')yard.receive(c)
    else queue.push(c)
  }
  function advance(dt,night,eye){
    time+=dt
    for(const c of teams){
      c.elapsed+=dt
      const arrived=c.travel>=c.stopAt-.00001
      if(arrived){c.parked=true;c.pace=0}
      const late=night&&c!==teams[0]
      switch(c.stage){
        case 'yard':
          if(yard.tend(c,dt,late,eye)){
            c.travel=0
            start(c,'out',c.front)
          }
          break
        case 'out':
          if(c.travel>c.front-59){
            queue.push(c)
            start(c,'rank',c.front-(queue.length-1)*10)
          }
          break
        case 'rank': {
          const place=queue.indexOf(c)
          c.stopAt=c.front-place*10
          c.parked=c.travel>=c.stopAt-.00001
          // The timetable releases a party together with the walkers.
          // Between arrivals allow occasional private hires. A late cab
          // can go home empty once the last party has been dealt with.
          if(place||!c.parked||c.elapsed<5)break
          if(time<trainUntil&&time-lastFare>8||!late&&time-lastFare>105){
            c.passenger={id:41000+c.driver.id*311+c.trips%11*23,board:0}
            lastFare=time
            trainUntil=0
            start(c,'boarding')
          }else if(late){
            queue.shift()
            start(c,'home',c.route.length)
          }
          break
        }
        case 'boarding':
          c.passenger.board=Math.min(1,c.elapsed/13)
          if(c.elapsed>=14){
            queue.shift()
            start(c,'fare',c.destination)
          }
          break
        case 'fare':
          if(arrived){
            c.passenger.side=-1
            start(c,'alighting')
          }
          break
        case 'alighting':
          c.passenger.board=Math.max(0,1-c.elapsed/13)
          if(c.elapsed>=14){
            c.passenger=null
            start(c,'home',c.route.length)
          }
          break
        case 'home':
          if(c.travel>=c.route.length-.00001){
            start(c,'yard')
            yard.receive(c)
          }
          break
      }
    }
    // One team through the covered way. Wait at the setting-down
    // place or on the standing, never halfway round the turn in the road.
    const leaving=teams.find(c=>c.stage==='out'&&c.travel>0&&c.travel<c.clearOfGate)
    const arriving=teams.find(c=>c.stage==='home'&&c.travel>=c.destination)
    const next=leaving??(arriving?null:teams.find(c=>c.stage==='out'&&!c.travel))
    for(const c of teams){
      const d=c.travel
      c.speed=d<c.clearOfGate||d>=c.destination?1.34:Math.abs(d-c.front)<55?1.16:3.42
      if(c.stage==='home')c.stopAt=leaving&&d<=c.destination?c.destination:c.route.length
      if(c.stage==='out')c.stopAt=(d||c===next)?c.front:0
      if(c.body)c.body.unhitched=!c.attached
      c.parked=c.travel>=c.stopAt-.00001
    }
    yard.advance(dt,night,eye)
  }
  return {yard,advance,arrival}
}
