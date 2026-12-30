import {cabTypes,isPair,rearAxle} from '../../src/activity/cabSeats.js'
import {cabRanks} from '../../src/activity/cabs.js'
import {yardPoint,stallPitch,tieRing} from '../../src/survey/newInnYard.js'
import {world} from '../../src/survey/southRoads.js'
import {broadShelter} from '../../src/survey/castleSurvey.js'
import {trafficPlan} from '../../src/engine/simulation/traffic.js'
import {drays} from './drays.js'
import {passingCars} from './motorStreet.js'

export async function exportTraffic(write,{plots,streetClear,routes}){
  const motors=passingCars(routes)
  let rounds
  const service=trafficPlan(streetClear,plots.pavement,motors,plan=>rounds=plan)
  const {fleet}=service
  // The hire cab is added after the scheduled motors. Preserve its
  // original wardrobe index even after its driver boards another cab.
  const teams=new Map()
  for(const cart of fleet)if(!cart.motor)teams.set(cart.driver.id,teams.size)
  const header=64,stride=48
  const state=new Float64Array(header+stride*fleet.length)
  // Preserve the planner's node identity and link order at junctions.
  // Two equal-priced routes must break ties in the same direction.
  const roads=[],nodes=new Map(),links=new Map()
  const graph=[...world(broadShelter.a,broadShelter.b),broadShelter.lane,rounds.seed,rounds.anchors.size]
  for(const [i,edge] of service.roads.edges.entries()){
    const {a,b,first,last,cost,length}=edge
    links.set(edge,i)
    for(const p of [a,b])if(!nodes.has(p))nodes.set(p,nodes.size)
    const open=rounds.eligible.get(edge)
    roads.push(nodes.get(a),nodes.get(b),first,last,cost,length,rounds.use.get(edge)??0,open===undefined?-1:+open)
  }
  for(const [id,{edge,reverse}] of rounds.anchors){
    graph.push(id,links.get(edge),+reverse)
  }
  for(const p of nodes.keys())graph.push(p.x,p.z,p.links.length,...p.links.map(e=>links.get(e)))
  const ranks=Array.from(service.ranks.values(),p=>[p.x,p.z]).flat()
  const stands=service.stands.flatMap(b=>[b.x,b.z,b.u,b.v,b.envelope.back,+b.envelope.pair])
  // The yard reads these same installation rows. Drivers, routes and
  // queue prices stay in Swift after this one-time handoff.
  const kinds=Object.keys(cabTypes)
  for(const [i,c] of fleet.entries()){
    const row=state.subarray(header+i*stride,header+(i+1)*stride)
    row.set([c.start??0,c.travel??0,c.pace??0,c.odometer??0,c.speed??0,kinds.indexOf(c.kind)])
    row[25]=+!!c.parked
    if(c.duty)row.set([c.berth,c.front,c.destination,c.clearOfGate],30)
    row.set([c.driver?.id??0,teams.get(c.driver?.id)??0,rearAxle(c.kind),+isPair(c.kind)],34)
    const m=c.motor
    row.set([m?.id??0,m?.wheelbase??0,c.row??-1,m?.track??0,m?.envelope.halfLength??0,
      m?.envelope.halfWidth??0,+!!c.duty],38)
    row[47]=+(c.stage==='yard')
  }
  state.set([...world(...yardPoint(0,0)),...world(...yardPoint(1,0)),...world(...yardPoint(0,1)),
    stallPitch,tieRing.u,tieRing.f],8)
  // All route distances and segment axes are doubles. Write the actual
  // subarrays, since path() can discard short or coincident points.
  const parts=[]
  let offset=0
  const manifest=JSON.stringify({
    motors:routes.length,edges:new Float64Array(roads),graph:new Float64Array(graph),
    ranks:new Float64Array(ranks),stands:new Float64Array(stands),state,
    dispatch:cabRanks.map(({x,z})=>[x,z]),
    types:kinds.map(name=>{
      const {seat,look,facing=0}=cabTypes[name]
      return {name,seat,look,facing}
    }),
    drivers:fleet.map(({route:{length,segments}})=>({length,segments})),
    ...drays()
  },(_,v)=>{
    if(!(v instanceof Float64Array))return v
    const part={offset,count:v.length}
    parts.push(v)
    offset+=v.length
    return part
  })
  await write('routes.json',manifest)
  await write('routes.bin',new Blob(parts))
}
