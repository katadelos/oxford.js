import {mm,survey} from './sim-survey.js'
import {world} from '../src/survey/southRoads.js'
import {heightAt} from '../src/landscape/terrain.js'
import {stockRise} from '../src/survey/stockYard.js'
import {roadMargin} from '../src/landscape/carriageway.js'
import {uses} from '../src/activity/walks.js'
import {flockSite,flyingKinds} from '../src/activity/birds.js'
import {homeWalk} from '../src/activity/catTrips.js'
import {walkingSpace} from '../src/activity/walkingSpace.js'

const ticks=t=>Math.round(t*60)

// Recover each authored pen or pasture circuit in survey metres. The
// animal alternates a sequence of strides with a pause to crop the grass.
function circuit([,,,seed,,r]){
  if(!r)throw Error('Missing cattle circuit for '+seed)
  const c=Math.cos(r.yaw),s=Math.sin(r.yaw)
  const points=Array.from({length:65},(_,i)=>{
    const t=2*Math.PI*i/64*Math.sign(r.lap)
    const angle=t+.5*(r.a-r.b)/(r.a+r.b)*Math.sin(2*t)
    const u=r.a*Math.cos(angle),v=r.b*Math.sin(angle)
    const x=r.x+c*u-s*v,z=r.z+s*u+c*v
    return [mm(x),mm(z),mm(heightAt(...world(x,z))+(r.market?stockRise(x,z):0))]
  })
  const stride=.92,profile=[[0,0]]
  for(let i=1;i<=r.steps;i++)profile.push([ticks(r.beat*i),mm((i-.5)*stride)])
  profile.push([ticks(r.beat*(r.steps+1)),mm(r.steps*stride)],[ticks(r.period),mm(r.steps*stride)])
  return {kind:'cattle',name:'Cattle '+seed,points,stops:[],speed:mm(stride/r.beat),profile,
    period:ticks(r.period),phase:ticks(r.shift),start:mm(Math.abs(r.lap)*((r.start*Math.sign(r.lap)%1+1)%1)),
    count:1,vehicle:r.market?'pen':'pasture'}
}

// The same cells used for street feeding and home walks. Enumerate them
// once for the whole city, before a player or camera position exists.
function neighbourhoods({plots}){
  const [v,edges]=plots.index.walks,blocks=new Map(),nodes=[]
  for(let i=0;i<v.length;i+=6){
    const x=v[i],z=v[i+1],id=Math.floor(x/40)+65536*Math.floor(z/40)
    const p={x,z,id:i/6,kind:uses[v[i+3]],width:v[i+2],edges:[],doors:[]}
    if(!blocks.has(id))blocks.set(id,[])
    blocks.get(id).push(p)
    nodes.push(p)
  }
  for(let i=0;i<edges.length;i+=3){
    const a=nodes[edges[i]],b=nodes[edges[i+1]]
    if(edges[i+2]||!a.kind||a.kind!==b.kind||a.kind==='platform')continue
    const d=Math.hypot(a.x-b.x,a.z-b.z)
    if(d<3.6||d>=8)continue
    a.edges.push(b)
    b.edges.push(a)
  }
  return blocks
}

export function wildlife(ground,routes){
  const {elevation,streetClear,fittings}=ground
  const space=walkingSpace(fittings)
  for(const animal of ground.herd)routes.push(circuit(animal))
  for(const [id,nodes] of neighbourhoods(ground)){
    // Keep family and feeding choices stable across different scene extents.
    const seed=Math.imul(id,0x9e3779b1)>>>0
    const kind=seed%5===0?'cat':seed%4===0?'pigeon':null
    if(!kind)continue
    const home=homeWalk(nodes)
    if(!home)continue
    const from=nodes.find(p=>p.x===home.x&&p.z===home.z)
    const to=from.edges[seed%from.edges.length]
    const points=[]
    let last
    for(let i=0;i<=16;i++){
      const t=.12+.76*i/16,x=from.x+(to.x-from.x)*t,z=from.z+(to.z-from.z)*t
      const h=elevation(x,z)
      if(!streetClear(x,z)||!space(x,z)||roadMargin(x,z)<.25||i&&Math.abs(h-last)>.18)break
      const rise=kind==='pigeon'?.66*Math.sin(Math.PI*i/16):0
      points.push([...survey(x,z),mm(h+rise)])
      last=h
    }
    if(points.length===17)routes.push({kind,name:kind+' '+id,points,stops:[],speed:kind==='cat'?900:3150,
      count:1,period:ticks(13+seed%11),phase:seed%600})
  }
}

// The habitat seed is shared with the survey. Bake the closed flight lines
// near public ways, with one height clearance for the entire flock. A bird
// never changes species or loses height when a tile leaves a camera view.
export function flocks({plots},routes,flight){
  const [v]=plots.index.walks,cells=new Set()
  for(let i=0;i<v.length;i+=6){
    const a=Math.round(v[i]/34),b=Math.round(v[i+1]/34)
    cells.add(a+65536*b)
  }
  for(const key of cells){
    const j=Math.round(key/65536),i=key-65536*j
    const {x,z,seed,water,open,ground,kind,radius,count}=flockSite(i,j)
    const driver=flyingKinds.indexOf(kind)
    const r=driver===5?radius*1.7:radius
    const speed=kind.speed*(1+.12*Math.cos(seed))
    const heading=Math.sin(3*seed)<0?-1:1
    const c=Math.cos(seed),s=Math.sin(seed)
    const points=[],lengths=[]
    const steps=24
    let length=0,clear=ground+(driver===5?45:open||water?10+seed:18+seed*1.7)
    for(let k=0;k<=steps;k++){
      const u=heading*2*Math.PI*k/steps+3*seed
      const a=r*Math.cos(u),b=.73*r*Math.sin(u)
      const X=x+c*a-s*b,Z=z+s*a+c*b
      clear=Math.max(clear,heightAt(X,Z)+6)
      const [e,n]=survey(X,Z)
      if(k)length+=Math.hypot(e-points[k-1][0],n-points[k-1][1])
      points.push([e,n,1.6*Math.sin(u*2+seed)])
      lengths.push(Math.round(length))
    }
    // The baker adds the roof clearance before rounding to millimetres.
    flight.push(clear)
    for(const p of points){flight.push(p[2]);p[2]=0}
    routes.push({kind:'bird',name:kind.name,points,lengths,stops:[],speed:mm(speed),
      period:ticks(length/1000/speed),phase:ticks(seed),count,driver})
  }
}
