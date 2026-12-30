import {world,grid} from '../survey/southRoads.js'
import {mainLines,railNorth,railHead,centre} from './line.js'
import {west,north,east,south,abingdon} from './formation.js'
import {witneyLoop} from './west.js'

// Convert between a platform frame and world coordinates.
export const local=(p,x,z)=>{
  const c=Math.cos(p.angle),s=Math.sin(p.angle)
  return [(x-p.x)*c-(z-p.z)*s,(x-p.x)*s+(z-p.z)*c]
}
export function platformPoint(p,x,z){
  const c=Math.cos(p.angle),s=Math.sin(p.angle)
  return [p.x+c*x+s*z,p.z-s*x+c*z]
}

// A route follows the actual running rails in both directions. Keep
// chainage increasing from the origin, even for the return journey, so
// carriages don't turn end for end when the driver changes ends.
export const pointwork=[]
function path(points){
  const line=[]
  let length=0
  for(const [a,b,y] of points){
    const [x,z]=world(a,b),p=line.at(-1)
    if(p){
      const d=Math.hypot(x-p.x,z-p.z,y-p.y)
      if(d<.05)continue
      length+=d
    }
    line.push({x,y,z,s:length})
  }
  function nearest(a,b){
    const [x,z]=world(a,b)
    let best=Infinity,s=0
    for(let i=1;i<line.length;i++){
      const p=line[i-1],q=line[i],dx=q.x-p.x,dz=q.z-p.z
      const t=Math.min(1,Math.max(0,((x-p.x)*dx+(z-p.z)*dz)/(dx*dx+dz*dz)))
      const d=(p.x+t*dx-x)**2+(p.z+t*dz-z)**2
      if(d<best){s=p.s+(q.s-p.s)*t;best=d}
    }
    return s
  }
  function sample(s,offset=0){
    let i=0,j=line.length-1
    while(j-i>1){
      const mid=(i+j)>>1
      if(s<line[mid].s)j=mid
      else i=mid
    }
    const p=line[i],q=line[j],t=(s-p.s)/(q.s-p.s)
    const dx=q.x-p.x,dz=q.z-p.z,w=offset/Math.hypot(dx,dz)
    return {x:p.x+t*dx+w*dz,y:p.y+(q.y-p.y)*t,z:p.z+t*dz-w*dx}
  }
  return {nearest,sample,length,line}
}
const ease=t=>t*t*(3-2*t)
// The positions of individual switch blades and the run-round moves
// at the boundaries of the simulated services are interpretive.
function crossover(from,to,start,end){
  const link=[]
  for(let i=start;i<=end;i++){
    const t=ease((i-start)/(end-start))
    link.push(from[i].map((v,k)=>v+(to[i][k]-v)*t))
  }
  pointwork.push(link)
  return [...from.slice(0,start),...link,...to.slice(end+1)]
}
const trunk=mainLines.slice(0,4).map(line=>line.map(([a,b,h])=>[a,b,h+railHead]))
const northward=trunk.map(line=>line.slice(0,(244-railNorth)/2+1).reverse())
const at=b=>(244-b)/2
const [down,relief,fast,up]=northward
const toKidlington=crossover(down,fast,at(-3530),at(-3710))
const fromKidlington=crossover(down,up,at(-218),at(-420))
const fromYarnton=crossover(down,relief,at(-104),at(-189))
const southward=trunk.map(line=>line.slice(-railNorth/2))
const toHinksey=crossover(southward[3],southward[1],185,265)
const fromHinksey=crossover(southward[3],southward[0],156,261)
const [yarnton,handborough,witney]=west
const [kidlington,woodstock,,returnPoints]=north
const [kennington,wycombe,didcot]=east
const [radley,bay]=south
const radleyUp=crossover(radley.up,radley.down,radley.up.findIndex(p=>p[1]>=7470),
  radley.up.findIndex(p=>p[1]>=7565))
function branchReturn(section){
  const {up,down}=section
  return crossover(up,down,up.length-12,up.length-1)
}
const rejoin=returnPoints.down.at(-1)
const kidUp=kidlington.up.filter(([,b])=>b>rejoin[1]+.1)
const northReturn=[...kidUp,...returnPoints.down.toReversed()]
const handUp=crossover(handborough.up,handborough.down,
  handborough.up.length-100,handborough.up.length-84)
const oxford={name:'Oxford',a:centre(0)+103*Math.sin(Math.atan(.196)),b:103*Math.cos(Math.atan(.196)),side:-1,single:true}
const wolvercot={name:'Wolvercot Platform',a:-1716,b:-3372.5,side:-1}
const southStops=[{name:'Hinksey Halt',a:336.6,b:1949,side:-1},
  {name:'Abingdon Road Halt',a:731,b:2771,side:-1}]
function calls(section){return section.stops.map(p=>({...p,single:section.tracks===1}))}

// West running line to the west platform, east to the east platform.
// Lateral offsets in the vehicle frame are the opposite of the
// geographical hand given in the survey notes.
function service(kind,number,speed,out,back,stops,origin=oxford){
  const outward=path(out.flat()),inward=path(back.flat())
  const stations=[origin,...stops]
  function journey(road,dir){
    const calls=stations.map(({name,a,b,side,single},i)=>{
      const s=road.nearest(a,b)
      const hand=single||i===stations.length-1?1:dir
      const p=road.sample(s),q=road.sample(s+1)
      const angle=Math.atan2(q.x-p.x,q.z-p.z)
      return {name,s,side:-side*hand,angle,...p}
    })
    return {road,calls:dir===1?calls:calls.reverse(),dir}
  }
  const outTrip=journey(outward,1),backTrip=journey(inward,-1)
  return {kind,number,speed,outTrip,backTrip,origin:origin.name,destination:stations.at(-1).name}
}

export const services=[
  service('motor','93',16,[toKidlington,kidlington.down,woodstock.down],
    [fromKidlington,northReturn,woodstock.down],[wolvercot,...calls(kidlington),...calls(woodstock)]),
  service('prairie','2161',21,[down,yarnton.down,handborough.down],
    [fromYarnton,yarnton.up,handUp],[...calls(yarnton),...calls(handborough)]),
  service('local','1475',18,[down,yarnton.down,witney.down],
    [fromYarnton,branchReturn(yarnton),witney.down],[...calls(yarnton),...calls(witney)]),
  service('motor','76',16,[toHinksey,kennington.down,wycombe.down],
    [fromHinksey,branchReturn(kennington),wycombe.down],[...southStops,...calls(wycombe)]),
  service('motor','94',10.5,[toHinksey,kennington.down,didcot.down,radley.down],
    [fromHinksey,kennington.up,didcot.up,radleyUp],[...southStops,...calls(radley)]),
  service('motor','82',14,[bay.down,abingdon.down],[bay.down,abingdon.down],
    calls(abingdon),calls(bay)[0])
]

// A tank clears the coaches, reverses along the adjacent line and
// couples at the other end. The Witney loop is already laid in the
// station builder. Oxford and Handborough need two short crossovers.
function loop(road,s,width){
  const line=[]
  for(let j=-84;j<=84;j+=2){
    const w=width*ease(Math.min(1,Math.max(0,(76-Math.abs(j))/38)))
    const {x,y,z}=road.sample(s+j,-w)
    line.push([...grid(x,z),y])
  }
  pointwork.push(line.slice(4,24),line.slice(-24,-4))
  return {route:path(line),low:-84,high:84,clear:25,pass:48,couple:25}
}
const [,express,localTrain]=services
express.outTrip.loop=localTrain.outTrip.loop=loop(express.outTrip.road,express.outTrip.calls[0].s,3.7)
express.backTrip.loop=loop(express.outTrip.road,express.outTrip.calls.at(-1).s,3.66)
function witneyRunRound({road,calls}){
  const s=calls[0].s
  const low=road.nearest(...witneyLoop[0])-s-10,high=road.nearest(...witneyLoop.at(-1))-s+10
  function end(offset){
    const {x,y,z}=road.sample(s+offset)
    return [...grid(x,z),y]
  }
  return {route:path([end(low),...witneyLoop,end(high)]),low,high,clear:50,pass:70,couple:30}
}
localTrain.backTrip.loop=witneyRunRound(localTrain.backTrip)
