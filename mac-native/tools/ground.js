import {motteBank,motteLevel} from '../../src/districts/west/motteLevels.js'
import {laneIndex} from '../../src/landscape/carriageway.js'
import {puntRoutes} from '../../src/water/puntRoutes.js'
import {channels,level} from '../../src/water/channelLevels.js'
import {reachesV2,bankRows} from '../../src/landscape/v2/channel.js'
import {countrySurvey} from '../../src/survey/coverage.js'
import {millRace,millRooms,millPath} from '../../src/survey/witneyMill.js'
import {gardenBank} from '../../src/survey/botanicSurvey.js'
import {fords} from '../../src/survey/signet.js'
import {frames,lockDeck} from '../../src/water/lockLevels.js'
import {iffleyDeck,iffleyBridges,ferryDeck,ferryStages,lockHead} from '../../src/survey/iffley.js'
import {plainWestDeck} from '../../src/districts/east/plainWestLevels.js'
import {deck as bampton,bridges as bamptonBridges,crossings as bamptonBoards} from '../../src/survey/curbridgeValeRail.js'
import {waterSegments,turn,canalLevel,worcesterLake,lakeLevel,hinkseyLake,hinkseyLevel,
  coolingPond,pondLevel,ducklingtonPond,ducklingtonPondLevel,minsterPond,minsterPondLevel} from '../../src/water/valley.js'
import {parkLakes} from '../../src/survey/eynshamPark.js'
import {blenheimLake} from '../../src/data/blenheimLake.js'
import {tow,hayfieldTow,collegeWalk} from '../../src/survey/canalSurvey.js'
import {towpath} from '../../src/survey/canalBanks.js'
import {world} from '../../src/survey/southRoads.js'
import {schoolsPoint,schoolsOrigin} from '../../src/survey/radcliffeSurvey.js'
import {roads,roadSurfaces} from '../../src/survey/plan.js'
import {mitres} from '../../src/survey/streetProfile.js'
import {survey} from '../../src/survey/levels.js'
import {millTriangles,waterStairs} from '../../src/districts/west/castleMillMargins.js'
import {millBridges} from '../../src/districts/west/castleMillBridgeLevels.js'
import {landings,aprons as wharfAprons} from '../../src/districts/west/canalWharfLevels.js'
import {canalDeck,bridges,spans} from '../../src/water/canalLevels.js'
import {railHeight,roadCoordinates} from '../../src/districts/west/railStationLevels.js'
import {botleyWalk} from '../../src/survey/canalSurvey.js'
import {osneyDeck,decks as botley,millSpans,spans as osney,upper,lower,deckLevel} from '../../src/districts/west/osneyLevels.js'
import {cherwellDeck} from '../../src/districts/east/magdalenLevels.js'
import {parksBridgeHeight} from '../../src/university/parksLevels.js'
import {bridgeHeight} from '../../src/survey/botanicSurvey.js'
import {marketPaving} from '../../src/survey/marketSurvey.js'
import {stockRelief} from '../../src/survey/stockYard.js'
import {broadHeight} from '../../src/districts/radcliffe/broadLevels.js'
import {oldAshHeight,origin,yaw,flights,stepWidth,stepLevel} from '../../src/university/oldAshPlan.js'
import * as gate from '../../src/survey/theatreGate.js'
import {heightAt} from '../../src/landscape/terrain.js'
import {kebleHeight} from '../../src/colleges/kebleLawnLevels.js'
import {follyFloor,islandBanks} from '../../src/survey/folly.js'
import {coggesDeck,coggesSpans} from '../../src/districts/north/coggesRiverLevels.js'
import {hanboroughDeck,crossings as hanborough} from '../../src/districts/north/hanboroughLevels.js'
import {swinfordDeck,crossings as swinford,chil} from '../../src/districts/west/swinfordLevels.js'
import {northDeck} from '../../src/rail/northStationLevels.js'
import {haltDeck} from '../../src/rail/haltLevels.js'
import {arches,northCanalDeck,landings as approaches,turf} from '../../src/water/northCanalLevels.js'
import {hayfieldDeck,canalBanksDeck,lifts,waltonReturns} from '../../src/water/canalBankLevels.js'
import {bridgeSite} from '../../src/districts/west/valeBridgeLevels.js'
import {brookBridges} from '../../src/districts/west/berkshireLevels.js'
import {bridges as thamesBridges} from '../../src/survey/southmoorValeWater.js'
import {deck as alvescotDeck,bridges as shillBridges,railBridges} from '../../src/survey/burfordValeLevels.js'
import {boards,stones,spur} from '../../src/survey/burfordValeWater.js'
import {uplandDeck,uplandSpans} from '../../src/survey/evenlodeUplandsWater.js'
import {crossings} from '../../src/rail/crossings.js'
import {littlemoreDeck} from '../../src/rail/littlemoreLevels.js'
import {littlemoreStop} from '../../src/rail/wycombe.js'
import {westDeck,stations} from '../../src/rail/westStationLevels.js'
import {radleyDeck,platforms as radleyPlatforms} from '../../src/rail/radleyLevels.js'
import {radley} from '../../src/rail/radley.js'
import {horspathDeck,garsington,horsepath,butts} from '../../src/districts/east/horspathLevels.js'
import {landingHeight} from '../../src/districts/east/marstonLevels.js'
import {citySamplers,cityBounds,cityDecks} from './cityDecks.js'
import {northSamplers,northDecks} from './northDecks.js'
import {southSamplers,southDecks} from './southDecks.js'

// Identify direct samplers by reference. Anonymous closures and the
// strict-interior wrappers in survey/levels own specific survey bounds.
const samplers=new Map([[motteLevel,'motte'],[canalDeck,'canal'],[railHeight,'station'],
  [osneyDeck,'osney'],[cherwellDeck,'cherwell'],[parksBridgeHeight,'parks'],
  [bridgeHeight,'magdalen'],[marketPaving,'market'],[broadHeight,'broad'],[oldAshHeight,'steps'],
  [kebleHeight,'keble'],[follyFloor,'folly'],[northDeck,'north'],[haltDeck,'halt'],
  [coggesDeck,'cogges'],[hanboroughDeck,'hanborough'],[swinfordDeck,'swinford'],
  [lockDeck,'lock'],[northCanalDeck,'northCanal'],[hayfieldDeck,'hayfield'],[canalBanksDeck,'canalBanks'],
  [alvescotDeck,'alvescot'],[uplandDeck,'upland'],[littlemoreDeck,'littlemore'],[westDeck,'west'],
  [radleyDeck,'radley'],[horspathDeck,'horspath'],[landingHeight,'marston'],
  [iffleyDeck,'iffley'],[ferryDeck,'ferry'],[plainWestDeck,'plain'],[bampton,'bampton']])
const enclosed=new Map([
  ['-270,60,-45,496','mill'],['-162,128,12,254','wharf'],['-230,110,-225,115','wharf'],
  ['-565,-112,-531,-48','sheepwash'],['-23,50,79,112','stock'],['327,319,330,323','refuge'],
  ['400,445,528,559','tom'],['588,210,613,251','mary'],['860,259,868,267','examination'],
  ['500,68,556,122','schools'],['828,122,882,161','church'],
  ['-15665,-3910,-15465,-3788','witney']])
function floors(){
  const vale=[...brookBridges,...shillBridges,...thamesBridges.map(bridgeSite)]
  const closures=new Map()
  // Carry the front steps that project into the street as measured
  // treads. The gate has segmental nosings on its street side.
  const frame=([a,b],angle,treads)=>({a,b,c:Math.cos(angle),s:Math.sin(angle),treads})
  const museum=flights.flatMap(stair=>Array.from({length:stair.count},(_,i)=>{
    const going=(stair.foot-stair.head)/stair.count
    const high=stair.wall-stair.foot+going*(i+1)
    return {axis:-stair.axis,half:stepWidth(stair,i),low:high-going,high,y:stepLevel(stair,i)}
  }).reverse())
  const base=heightAt(...world(...gate.axis))
  const entry=Array.from({length:5},(_,i)=>({axis:0,half:gate.treadWidth(i),
    low:-.31,high:-3,radius:gate.treadRadius(i),y:base+gate.treadTop(i)}))
  for(let i=1;i<=4;i++)entry.push({axis:0,half:1.38,low:-.31-i*gate.going,
    high:-.31-(i-1)*gate.going,y:base+gate.treadTop(i)})
  const steps=[frame(origin,yaw+Math.PI/2,museum),frame(gate.axis,gate.yaw,entry)]
  closures.set('508,31,516,38',['steps',1])
  const centred=(a,b,r)=>[a-r,b-r,a+r,b+r].join(',')
  vale.forEach(({a,b,east,west,w},id)=>closures.set(centred(a,b,Math.max(east,west)+w/2),['vale',id]))
  fords.forEach(([line,width],id)=>{
    const x=line.map(p=>p[0]),z=line.map(p=>p[1]),r=width/2
    closures.set([Math.min(...x)-r,Math.min(...z)-r,Math.max(...x)+r,Math.max(...z)+r].join(','),['ford',id])
  })
  const gates=[]
  for(const {a,b,x,z,c,s,head,width,deck,reach,foot} of crossings)if(!foot){
    closures.set(centred(a,b,Math.hypot(width/2,deck+2)),['gate',gates.length])
    gates.push({x,z,c,s,head,width,deck,reach})
  }
  const decks=Array.from(survey.bounds()).sort((a,b)=>a.stage-b.stage||a.order-b.order).map(p=>{
    const box=[p.west,p.north,p.east,p.south]
    const key=box.join(',')
    let kind=samplers.get(p.sample)??enclosed.get(key),id=0
    if(citySamplers.has(p.sample)||cityBounds.has(key)){
      kind='city'
      id=citySamplers.get(p.sample)??cityBounds.get(key)
    }else if(northSamplers.has(p.sample)){
      kind='countryside'
      id=northSamplers.get(p.sample)
    }else if(southSamplers.has(p.sample)){
      kind='south'
      id=southSamplers.get(p.sample)
    }else if(closures.has(key)){
      [kind,id]=closures.get(key)
    }
    if(!kind)throw new Error(`Unknown walking surface ${p.sample.name} at ${key}`)
    return {box,kind,id,stage:p.stage,water:p.water}
  })
  const triangles=[]
  millTriangles(tri=>triangles.push(tri))
  const stairs=waterStairs.map(({x,z,c,s,width,run,step,count})=>({
    x,z,c,s,width,run,levels:Array.from({length:count},(_,i)=>step(i))}))
  const wharf=landings.flatMap(line=>line.slice(1).map(([u,v],i)=>{
    const [x,z]=line[i],length=Math.hypot(u-x,v-z)
    return {x,z,length,c:(u-x)/length,t:(v-z)/length}
  }))
  const foot=[roadCoordinates(-580,261.8),roadCoordinates(-559,258.45),
    [-10,6.54],[10,6.54],...botleyWalk.slice(2).map(q=>roadCoordinates(...q))]
  const span=([x,z,t,w,d,y])=>({x,z,c:Math.cos(t),s:Math.sin(t),w,d,y})
  const road=botley.map(([x,z,t,w,,y,,,d=6.55])=>span([x,z,-t,w,2*d,y]))
  const rooms=Object.entries(millRooms).map(([name,{from:[a,b],to:[x,z],width,depth,floor,doors}])=>({
    name,a:(a+x)/2,b:(b+z)/2,c:(x-a)/width,s:(z-b)/width,width,depth,floor,doors}))
  const station=({a,b,h,angle})=>({a,b,h,c:Math.cos(angle),s:Math.sin(angle)})
  const rail={gates,radley:station(radley),radleyPlatforms,
    littlemore:station(littlemoreStop),
    west:stations.map(p=>({station:station(p),edge:p.edge,back:p.back,half:p.half})),
    halts:[butts,horsepath,garsington].map(({a,b,bed,turn,road})=>({station:station({a,b,h:bed,angle:turn}),road}))}
  const returns=waltonReturns.map(({landing,dx,dz,length,skew,toe},i)=>{
    const {x,c,t,d}=bridges[0]
    const u=(-605-x-(i?1:-1)*d/2*t)/c,slide=(-dz*c-dx*t+skew*(dx*c-dz*t))/length
    return {landing,dx,dz,length,skew,toe,u,slide}
  })
  return {decks,triangles,stairs,steps,millBridges,bridges,spans,wharf,wharfAprons,foot,islandBanks,
    city:cityDecks(),north:northDecks(),south:southDecks(),rail,vale,railBridges,uplandSpans,
    shilton:[{line:boards,width:1.64},{line:stones,width:6.3},{line:spur,width:3.16}],
    rooms,bamptonBridges,bamptonBoards,
    coggesSpans,swinford,chil,arches,approaches,lifts,returns,
    turf:turf.map(({lock:{a,b,high,low},c,s})=>({a,b,c,s,high,low})),
    hanborough:hanborough.map(p=>({...p,c:Math.cos(p.angle),s:Math.sin(p.angle)})),
    osney:{road,lock:millSpans.map(span),spans:osney.map(span),upper,lower,deckLevel}}
}

// A reach can contain several changes of gradient, or a lock step.
// Split only the non-linear intervals, retaining both sides of each
// transition in the original parameter along the surveyed chord.
function profile(at,y,Y,knots){
  const points=[0,y]
  function divide(a,h,b,H,depth){
    const m=(a+b)/2,M=at(m)
    let split=Math.abs(M-(h+H)/2)>1e-11
    const n=depth?4:16
    for(let i=1;!split&&i<n;i++){
      if(2*i===n)continue
      const f=i/n
      split=Math.abs(at(a+(b-a)*f)-(h+(H-h)*f))>1e-11
    }
    if(split&&depth<50){
      divide(a,h,m,M,depth+1)
      divide(m,M,b,H,depth+1)
    }else points.push(b,H)
  }
  divide(0,y,1,Y,0)
  if(points.length===4)return 0
  const start=knots.length
  knots.push(points.length/2,...points)
  return start+1
}

function banks(){
  const channels=[],rows=[]
  for(const {segments} of reachesV2)for(const segment of segments)for(const side of [-1,1]){
    let start=0
    for(const row of bankRows(segment,side)){
      if(!row){start=0;continue}
      const next=rows.length
      for(const [x,z,y] of row.points)rows.push(x,z,y)
      if(start)channels.push(next)
      start=1
    }
  }
  const locks=frames.map(({a,b,c,s,name,high})=>({a,b,c,s,high,isis:name==='Isis Lock'}))
  const crossings=iffleyBridges.map(([x,z,X,Z,y,w,Y,kind])=>({
    x,z,dx:X-x,dz:Z-z,d:Math.hypot(X-x,Z-z),y,w,Y,quay:kind==='quay',seat:kind==='apron'&&x>1580}))
  const shores={locks,crossings,lockHead,ferryStages,gardenBank,millRace,millPath,
    fords:fords.map(([line,width])=>({line,width}))}
  return {channels,rows,shores}
}

// Preserve the exact chainage, width changes and both surveyed kerbs.
// Keep each lane's insertion order where multiple tracks meet.
export async function streetGround(write){
  await write('motte.bin',motteBank().ys)
  await write('stock.bin',stockRelief())
  const lanes=[],edges=[],water=[],knots=[],country=[]
  const {plots,lanes:tracksides}=countrySurvey()
  for(const p of tracksides)country.push(p.a,p.b,p.dx,p.dz,p.r,p.s,p.margin)
  const {channels:channelRows,rows,shores}=banks()
  function edge(trace){
    const start=edges.length
    if(trace)for(const [d,w] of trace)edges.push(d,w)
    return start
  }
  for(const p of laneIndex().values().sort((a,b)=>a.order-b.order)){
    lanes.push(p.a,p.b,p.c,p.t,p.r,p.s,p.length,p.radius,p.finish,p.seed,p.station,
      Number(p.flat),Number(p.tram),[null,'yard','cart','garden','bridle'].indexOf(p.access),
      edge(p.left),edge(p.right),edges.length)
  }
  const lakes=[
    {bank:worcesterLake,level:lakeLevel},{bank:hinkseyLake,level:hinkseyLevel},
    {bank:coolingPond,level:pondLevel},{bank:ducklingtonPond,level:ducklingtonPondLevel},
    {bank:minsterPond,level:minsterPondLevel},...parkLakes,{bank:blenheimLake,level:12.88}]
  // Store the signed bend and the level along each surveyed chord.
  for(const p of waterSegments()){
    const {x,z,dx,dz,r,dr,managed,margin,bend,end,reverse,quay}=p
    const at=t=>p.level(z+t*dz,x+t*dx)
    const y=at(0),Y=at(1),rise=Y-y
    const special=profile(at,y,Y,knots)
    const edge=['river','masonry','pound','cut','works'].indexOf(margin)
    water.push(x,z,dx,dz,r,dr,managed?2:0,y,rise,bend,end,edge,Number(reverse),quay,special)
  }
  for(const {segments} of reachesV2)for(const {s,e,dx,dz,length,slope} of segments)
    water.push(s.a,s.b,e.a-s.a,e.b-s.b,s.width/2,(e.width-s.width)/2,0,s.y,slope,s.bend,e.bend,5,dx,dz,length)
  for(const [kind,lines] of [[1,channels],[3,[tow,hayfieldTow,collegeWalk,towpath]]]){
    for(const line of lines)for(let j=1;j<line.length;j++){
      const [a,b,r=0]=line[j-1],[u,v,w=0]=line[j]
      water.push(a,b,u-a,v-b,r,w-r,kind,level,0,turn(line,j-1),turn(line,j),0,0,0,Number(line===collegeWalk))
    }
  }
  const tracks=[]
  const punts=puntRoutes(level).routes.map(({count,path,speed,first})=>{
    // Sample equal distances along the original spline. Resolve the
    // heading from the fore and aft chord, including the closing turn.
    const length=path.getLength(),steps=Math.ceil(length*20),base=tracks.length
    for(let i=0;i<steps;i++){
      const p=path.getPointAt(i/steps)
      tracks.push(p.x,p.z)
    }
    return {count,speed,first,base,length,steps,level}
  })
  function perch(x,y,z,w,kind,delay){
    return [...world(...schoolsPoint(x,z-w)),...world(...schoolsPoint(x,z+w)),y,z+y,kind,delay,w*2+8]
  }
  const perches=[
    perch(34.22,10.376,-25.25,1.74,5,.6),
    perch(34.81,5.235,-31.6,1.35,0,4),
    perch(34.81,5.235,-18.9,1.35,7,2.2),
    perch(34.81,10.575,-31.6,1.4,7,7),
    perch(34.81,10.575,-18.9,1.4,0,5)]
  // Both sides meet at the authored mitre. Preserve overlaps in road
  // order so the same foot crossing a junction finds the same gutter.
  const strips=[]
  for(const [id,[line,width,,sections]] of roads.entries()){
    if(!width||line.length<2)continue
    const normals=mitres(line)
    let prev
    for(let i=0;i<line.length;i++){
      const [x,z]=line[i],[u,v]=normals[i],half=(sections?.[i]?.width??width)/2
      const next=[x-u*half,z-v*half,x+u*half,z+v*half]
      if(prev)strips.push(prev[0],prev[1],...next,prev[2],prev[3],
        id<roadSurfaces.length&&width>=3?1:0)
      prev=next
    }
  }
  await write('ground.json',JSON.stringify({lakes,level,still:[canalLevel,lakeLevel,hinkseyLevel,pondLevel],
    country:country.length,plots:Array.from(plots),shores,knots:knots.length,rows:rows.length,channelRows,
    strips:strips.length,punts,tracks:tracks.length,perches,schools:world(...schoolsOrigin),floors:floors(),
    roads:lanes.length,edges:edges.length,water:water.length}))
  for(const values of [lanes,edges,water,tracks,strips,country,knots,rows])await write('ground.bin',new Float64Array(values))
}
