import './sim-preload.js'
import {physicalSurvey,walkingGraph,mm,survey} from './sim-survey.js'
import {motorRoads} from '../src/activity/cabRoads.js'
import {services,gateRoute} from './sim-services.js'
import {gatekeeper} from '../src/rail/gatekeeper.js'
import {crossings} from '../src/rail/crossings.js'
import {access} from './sim-access.js'
import {decks} from './sim-decks.js'
import {pavement} from './sim-pavement.js'
import {flocks} from './sim-wildlife.js'
import {bakeRoofs,roofQuery} from './sim-roofs.js'
import {compactRoofs} from './sim-skyline.js'
import {sectionSites} from '../src/landscape/surfacePages.js'
import {grid,C,S} from '../src/survey/southRoads.js'

// Keep the sub-millimetre origin and rotation of the rendered sections.
// The rotated survey bounds only select candidate pages for a contact.
function physicalBanks(){
  const banks=[]
  for(const site of sectionSites()){
    const page=site.build()
    if(!page)continue
    const {x,z,recipe,bounds:[l,,t,r,,b]}=page
    const corners=[survey(l,t),survey(r,t),survey(l,b),survey(r,b)]
    const east=corners.map(p=>p[0]),south=corners.map(p=>p[1])
    const bounds=[Math.min(...east),Math.min(...south),Math.max(...east),Math.max(...south)]
    banks.push({bounds,origin:grid(x,z),axis:[C,S],recipe:Array.from(recipe)})
  }
  return banks
}

function roadGraph({elevation}){
  const nodes=[],edges=[],ids=new Map(),widths=[]
  function id(p){
    if(!ids.has(p)){
      const [x,z]=survey(p.x,p.z)
      const width=Math.max(...p.links.map(e=>e.a===p?e.first:e.last))
      ids.set(p,nodes.length)
      nodes.push({x,z,y:mm(elevation(p.x,p.z)),width:mm(width),kind:'road',demand:0})
    }
    return ids.get(p)
  }
  for(const {a,b,first,last} of motorRoads().edges){
    edges.push([id(a),id(b),0])
    widths.push([mm(first),mm(last)])
  }
  return {nodes,edges,widths}
}

const ticks=t=>Math.round(t*60)
function crossingPlan(){
  gatekeeper()
  return crossings.map(({id,a,b,x,z,reach,width,angle,warning,events,foot,head,deck})=>({
    name:id,x:mm(a),z:mm(b),reach:mm(reach),width:mm(width),
    dx:Math.round(Math.cos(angle)*1e6),dz:Math.round(Math.sin(angle)*1e6),
    warning:ticks(warning),foot,head:mm(head),deck:mm(deck),
    events:events.map(({enter,span,period,destination})=>({
      enter:ticks(enter),span:ticks(span),period:ticks(period),destination,
      route:gateRoute({x,z},{enter,span,period,destination})
    }))
  }))
}

const ground=await physicalSurvey()
const {doors,thresholds}=ground
const walk=walkingGraph(ground),road=roadGraph(ground),gates=crossingPlan()
const {routes,...service}=services(ground)
const raw=await bakeRoofs()
const roof=roofQuery(raw)
const space=await access(ground,roof,road)
flocks(ground,routes,roof)
const roofs=compactRoofs(raw,walk,road,space.landings)
const world={walk,road,doors,thresholds,gates,routes,...service,...space,roofs,decks:decks(ground),
  banks:physicalBanks(),pavement:pavement()}
// Chromium can echo the entire POST body in a single DevTools message.
// Bound each transfer and slice bytes so a name can span two requests.
const surveyBytes=new Blob([JSON.stringify(world)]),chunk=32*1024*1024
for(let offset=0;offset<surveyBytes.size;offset+=chunk){
  const body=surveyBytes.slice(offset,offset+chunk)
  const result=await fetch('/world',{method:'POST',body,
    headers:{'X-Survey-Offset':String(offset),'X-Survey-Size':String(surveyBytes.size)}})
  if(!result.ok)throw Error('Could not save simulation world at byte '+offset)
}
export const stats={walk:walk.nodes.length,road:road.nodes.length,doors:doors.length,decks:world.decks.length,
  banks:world.banks.length,
  activities:space.activities.length,roofs:roofs.length,landings:space.landings.length,obstacles:space.obstacles.length,lamps:space.lamps.length,
  gates:gates.length,events:gates.reduce((n,g)=>n+g.events.length,0),routes:routes.length}
