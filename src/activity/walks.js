import {streets as surveyedStreets} from '../survey/plan.js'
import {squareStreets} from '../survey/westStreetSurvey.js'
import {quads} from './quads.js'
import {passages,cattleWalks} from './passages.js'
import {marstonLink,marstonWalks} from '../survey/marstonSurvey.js'
import {eastStreet,bridgeStreet,westStreet,botley,estateStreets} from '../districts/west/osneyStreets.js'
import {grandpontRoads,abingdonRoads,hinkseyRoads} from '../survey/southStreetSurvey.js'
import {crossStreets} from '../survey/stCrossSurvey.js'
import {plainStreets} from '../survey/plainSurvey.js'
import {eastStreets} from '../survey/eastSurvey.js'
import {bridge,bridgeLength} from '../survey/botanicSurvey.js'
import {cameraPaths} from '../survey/radcliffeSquare.js'
import {radcliffeRoads} from '../survey/radcliffeSurvey.js'
import {banburyNorth} from '../survey/manorRoads.js'
import {banburyExtension,lonsdale,portland,woodstockNorth,centreRoads} from '../survey/summertown.js'
import {gilesRoads} from '../survey/gilesSurvey.js'
import {marketRoads} from '../survey/marketSurvey.js'
import {northRoads,broadCarriageway,castleRoads} from '../survey/castleSurvey.js'
import {yardApproaches} from '../survey/breweryCourts.js'
import {thomasRoads,thomasWalks} from '../survey/thomasSurvey.js'
import {botleyWalk,stationDrive} from '../survey/canalSurvey.js'
import {aldatesStreet,broad,newWalk} from '../survey/southRoads.js'
import {path,lane} from './routes.js'
import {footmesh} from './footmesh.js'
import {spatialIndex} from '../core/spatial.js'
import {exposedFittings,walkingSpace} from './walkingSpace.js'

// The old walking survey records which side of a bridge is open, which
// passage goes through, and the districts served by a street. These are
// portal seeds for the public network, never positions imposed on actors.
function survey(footways,add,across){
  const walked=new Set()
  function populate(paths,demand,paved,groups,kind='walk'){
    for(const points of paths)add(points,demand,paved,groups,kind)
  }
  function walkers(line,offset,count){
    populate([lane(line,offset),lane(line,-offset)],count,false,offset>=.5)
  }
  function streetWalkers([line],demand){
    if(walked.has(line))return
    walked.add(line)
    const sides=footways.get(line)
    for(const paths of sides)populate(paths,demand/paths.length,true,true,'street')
    across([sides[0].at(-1),sides[1][0]])
  }
  // Between the canopy posts at 8.95 m and the benches at 13 m.
  for(const u of [-10.66,10.66]){
    const line=[32,178].map(v=>[-571.6+(u+.196*v)/Math.hypot(1,.196),(v-.196*u)/Math.hypot(1,.196)])
    add(lane(line,0),1.5,false,false,'platform')
  }
  for(const i of [0,2,3,4,5,6,8])streetWalkers(marketRoads[i],i===0||i===2?5:3)
  for(const i of [1,3,4,5,13,14,16])streetWalkers(northRoads[i],2)
  for(const road of gilesRoads.slice(0,5))streetWalkers(road,2)
  for(const road of crossStreets)streetWalkers(road,1)
  for(const road of eastStreets)streetWalkers(road,road[1]>9?4:2)
  walkers([bridge(0,0),bridge(bridgeLength,0)],6.14,3)
  for(const road of plainStreets)streetWalkers(road,2)
  // The Catte Street and square kerbs share their survey with the
  // public walking lines. Inside the ironwork use the gravel walk.
  const [catte,catteSouth,collegeLane,brasenose,west,north,south,,schools,court]=radcliffeRoads
  for(const road of [catte,catteSouth,collegeLane,west,north,south])streetWalkers(road,road===catte?3:1)
  walkers(brasenose[0],1.29,2)
  walkers(schools[0],.53,2)
  walkers(court[0],.66,2)
  for(const [line] of cameraPaths)populate([lane(line,0)],.58,false,false,'college')
  // The forecourt, Osney pavements, gravel walks and village lanes.
  populate([lane(stationDrive,3.9),lane(stationDrive,-3.9)],2,false,true,'station')
  streetWalkers(thomasRoads[4],2)
  // The churchyard forks and court passages have no raised pavements.
  // Seed the physical foot mesh from their surveyed centre lines.
  for(const [line,width] of thomasWalks)populate([lane(line,0)],width>2?.32:.18,false,width>1.9)
  for(const [line] of yardApproaches)populate([lane(line,0)],.134,false,false)
  walkers(castleRoads[0][0],6.36,2)
  streetWalkers(castleRoads[1],2)
  streetWalkers(marketRoads[10],1)
  for(const road of squareStreets)streetWalkers(road,1)
  for(const road of castleRoads.slice(-2))streetWalkers(road,2)
  // The retaining wall is less than a metre south of the walk at
  // the station. Use the surveyed bend, leaving room to pass in file.
  walkers([[-559,258.45],...botleyWalk.slice(0,-1)],.24,2)
  for(const road of estateStreets)streetWalkers(road,.55)
  for(const road of [bridgeStreet,eastStreet,westStreet])streetWalkers(road,.94)
  // Keep the narrow F.B. single file.
  streetWalkers(botley,.55)
  populate([lane([[-767,297.7],[-735,296],[-710,294.8],[-700,294.4],[-699,300]],-.74)],.8,false,false)
  populate([lane([[-726,277.6],[-716.6,276.86],[-713.2,276.55],[-713,277.3],
    [-709,294.35],[-706.9,295.25],[-700.8,294.85]],0)],1.25,false,false)
  walkers([[-595.1,302.4],[-590.1,338],[-584,365.9]],3.99,1)
  walkers([[334,-575],[376,-596],[414,-623],[463,-650],[509,-676],[554,-701],[592,-720]],.48,1)
  walkers([[556,-974],[569,-940],[591,-900],[615,-860],[638,-818],[662,-778]],.52,1)
  streetWalkers(marstonLink[0],2)
  walkers([[1755,297],[1761,269],[1778,232],[1798,191],[1814,150]],2.51,1)
  for(const street of marstonWalks)streetWalkers(street,.48)
  streetWalkers(broadCarriageway,3)
  streetWalkers(aldatesStreet,2)
  for(const road of [...grandpontRoads,...abingdonRoads,...hinkseyRoads.slice(0,6)])streetWalkers(road,1)
  walkers([[20,2259],[3,2278]],1.2,1)
  walkers([[-65,2382],[-43,2404]],1.46,1)
  walkers([[-31,2497],[-9,2542]],1.12,1)
  walkers([[90,2132],[109,2109]],.24,1)
  walkers([[226,1964],[249,1946]],.28,1)
  walkers([[317,1902.39],[401,1854.01]],.32,1)
  walkers([[587,1107],[650,1156],[718,1207],[774,1248],[849,1315]],.57,1)
  walkers(newWalk,1.06,2)
  walkers(broad,.98,3)
  walkers([[589,414],[629,412]],.61,2)
  populate(cattleWalks(),.74,false,false,'shopping')
  populate(passages(),.84,true,false,'shopping')
  populate(quads(),.72,true,false,'college')
  streetWalkers(banburyNorth,.5)
  streetWalkers(banburyExtension,.86)
  streetWalkers(woodstockNorth,.45)
  for(const road of [lonsdale,portland,...centreRoads])if(road[3])streetWalkers(road,.54)
  // Quieter residential streets share the same pavement and crossing rules.
  for(const street of surveyedStreets){
    const [line,width,stone]=street,[a,b]=line[0]
    if(walked.has(line))continue
    if(footways.has(line))streetWalkers(street,.38)
    else if(width>1&&width<4.5&&stone&&Math.hypot(a-333,b-323)<4300)
      populate([lane(line,0)],.21,false,false)
  }
}

export function walkingSurvey(footways){
  const lines=[],crossings=[]
  survey(footways,(...args)=>lines.push(args),pair=>crossings.push(pair))
  return {lines,crossings}
}

// The mobile and desktop viewers read the same sections and openings.
// A vertex stores a clear station, measured width, use, group access and
// a demand per metre. A link records both ends and exposed road length.
export const uses=['walk','street','shopping','college','station','platform']
export function compileWalks(plots,{streetClear,elevation,blocks},plan=walkingSurvey(plots.footways)){
  const {pavement,index}=plots
  const {lines,crossings}=plan
  const fittings=exposedFittings(blocks.fittings,streetClear,lines.map(run=>run[0]))
  const space=walkingSpace(fittings)
  const clear=(x,z)=>space(x,z)&&streetClear(x,z)
  index.fittings=fittings;index.space=space
  const mesh=footmesh(clear,elevation,index,blocks)
  const nodes=[],edges=[],runs=new Map(),nearby=spatialIndex(12)
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
  function addNode(x,z,run,d=0,width=0,demand=0){
    const q={id:nodes.length,x,z,run,d,width,demand,links:[]}
    nodes.push(q)
    return q
  }
  function join(a,b,exposure=0){
    if(a===b||a.links.includes(b))return
    edges.push(a.id,b.id,exposure)
    a.links.push(b);b.links.push(a)
  }
  function link(a,b,detour){
    if(!a||!b||a===b||a.links.includes(b))return
    const gap=distance(a,b)
    if(!mesh.straight(a.x,a.z,b.x,b.z)){
      if(!detour||gap>14)return
      const points=mesh.connect(a.x,a.z,b.x,b.z)
      if(!points||points.length>12)return
      let last=a
      for(let j=1;j<points.length-1;j++){
        const [x,z]=points[j]
        const via=addNode(x,z,a.run)
        join(last,via,pavement(x,z)?0:distance(last,via))
        last=via
      }
      join(last,b)
      return
    }
    let exposure=0
    if(a.run.street||b.run.street){
      const n=Math.ceil(gap/1.4)
      for(let k=0;k<n;k++){
        const t=(k+.5)/n
        if(!pavement(a.x+t*(b.x-a.x),a.z+t*(b.z-a.z)))exposure+=gap/n
      }
    }
    join(a,b,exposure)
  }
  function station(run,d,demand){
    const {x,z,heading}=run.line.at(d),c=Math.cos(heading),s=Math.sin(heading)
    const test=(t,flag)=>clear(x+c*t,z-s*t)&&(!flag||pavement(x+c*t,z-s*t,.12))
    let shift=0
    if(!test(0,run.paved)){
      // Prefer the same flags when a basement area, projecting plinth
      // or gas standard takes part of the width.
      for(let i=1;i<=9&&!shift;i++)for(const t of [.24*i,-.24*i]){
        if(test(t,run.paved)){shift=t;break}
      }
      if(!shift&&!test(0,false))return
    }
    const flag=!!pavement(x+c*shift,z-s*shift)
    let l=shift,r=shift
    while(l>shift-2.3&&test(l-.28,flag))l-=.28
    while(r<shift+2.3&&test(r+.28,flag))r+=.28
    const centre=flag&&test((l+r)/2,true)?(l+r)/2:shift
    const q=addNode(x+c*centre,z-s*centre,run,d,r-l+.24,demand)
    q.flag=flag
    if(run.street&&!flag)q.demand=0
    return q
  }
  function add(points,density,paved,groups,kind){
    if(points.length<2)return
    const line=path(points)
    if(line.length<1)return
    const run={line,kind,groups,paved,street:kind==='street',nodes:[]}
    runs.set(points,run)
    // Keep authored bends, including both jambs of an angled entrance.
    const stations=[0]
    let along=0
    for(let i=1;i<points.length;i++){
      const d=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1])
      if(d<.01)continue
      const n=Math.ceil(d/7)
      for(let k=1;k<=n;k++){
        const at=along+d*k/n
        if(at-stations.at(-1)>1||at>line.length-.01)stations.push(at)
      }
      along+=d
    }
    for(let j=0;j<stations.length;j++){
      const d=stations[j],span=((stations[j+1]??d)-(stations[j-1]??d))/2
      const q=station(run,d,span*density)
      if(!q)continue
      run.nodes.push(q)
    }
    // A centreline ends inside a junction. Keep the through connection
    // on the corner itself, including a shared end like Salter's.
    if(run.street){
      while(run.nodes.length>2&&!run.nodes[0].flag)run.nodes.shift()
      while(run.nodes.length>2&&!run.nodes.at(-1).flag)run.nodes.pop()
    }
    let prev
    for(const q of run.nodes){
      if(prev&&q.d-prev.d<14)link(prev,q,true)
      prev=q
      q.end=q===run.nodes[0]||q===run.nodes.at(-1)
      if(kind!=='platform')nearby.add(q,q.x-12,q.z-12,q.x+12,q.z+12)
    }
  }
  // Crossing locations are choices in the network, never marked lanes.
  // Offset the far end to offer diagonals on a wider thoroughfare.
  function across([a,b]){
    const left=runs.get(a),right=runs.get(b)
    if(!left||!right)return
    let previous=-30,j=0
    for(const q of left.nodes){
      if(!q.flag||!q.end&&q.d-previous<29)continue
      const aim=q.d/left.line.length*right.line.length
      while(j<right.nodes.length-1&&right.nodes[j].d<aim)j++
      const t=right.nodes[j]
      if(!t||!t.flag||distance(q,t)>55)continue
      link(q,t)
      const ahead=right.nodes[j+(q.id%2?2:-2)]
      if(ahead?.flag&&distance(q,ahead)<46)link(q,ahead)
      previous=q.d
    }
  }
  for(const args of lines)add(...args)
  for(const pair of crossings)across(pair)
  for(const run of runs.values())for(const q of run.nodes){
    if(run.kind==='platform')continue
    const neighbours=new Map()
    for(const t of nearby.at(q.x,q.z)??[]){
      if(t.run===run||!q.end&&!t.end&&t.id<q.id)continue
      const d=distance(q,t)
      if(d>(q.end||t.end?12:2.2))continue
      const r=neighbours.get(t.run)
      if(!r||r.d>d)neighbours.set(t.run,{d,t})
    }
    for(const {t} of neighbours.values())link(q,t)
  }
  const vertices=new Float32Array(nodes.length*6)
  for(const q of nodes){
    const {id,x,z,width,run,demand}=q
    vertices.set([x,z,width,run.street&&!q.flag?-1:uses.indexOf(run.kind),+run.groups,demand],6*id)
  }
  return [vertices,new Float32Array(edges),fittings]
}
