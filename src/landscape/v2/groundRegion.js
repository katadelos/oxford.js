// A sparse survey of what was actually planted. Two ground atlases can
// arrive in succession (Windrush, then Oxford including the Windrush).
// Replace the regional index as a unit. The two detailed sites stay put.
import {spatialIndex} from '../../core/spatial.js'
import {habits} from './stand.js'
import {world,C,S} from '../../survey/southRoads.js'

const clamp=x=>Math.max(0,Math.min(1,x))
const types=Object.keys(habits),tau=2*Math.PI
const kinds=['walk','track','cart','gate','ditch','bank','fence','wall','mortared','laid','trimmed','overgrown']
const fixedWalks=new WeakSet(),fixedStands=new WeakSet()
export let habitatRevision=0

// Free leaves travel in world X,Z. Project the same displacement per
// metre of descent back onto the east/south survey used by both soil passes.
export const driftA=.26*C+.12*S,driftB=.12*C-.26*S

function cellNoise(x,y){
  // Same lattice as billow in the two ground shaders. The darker,
  // longer grass under a clump survives its last resolved blade.
  let h=Math.imul(x,0x27d4eb2d)+Math.imul(y,0x165667b1)
  h=Math.imul(h^(h>>>16),0x85ebca6b)
  return ((h^(h>>>13))>>>0)/2147483648-1
}
export function soilNoise(x,y){
  const a=Math.floor(x),b=Math.floor(y)
  let u=x-a,v=y-b
  u*=u*(3-2*u);v*=v*(3-2*v)
  return (cellNoise(a,b)*(1-u)+cellNoise(a+1,b)*u)*(1-v)+
    (cellNoise(a,b+1)*(1-u)+cellNoise(a+1,b+1)*u)*v
}

// OWLS River Meadowlands and Vale Farmland: impede drainage on the
// alluvial flats, with a more gradual change across the clay vale. The
// assumed river plain rises upstream. These are relative affinities.
export function siteSoil(a,b,height,distance=6,terrain){
  const valley=Math.max(-16,-.00125*b-.00105*a-4)
  const rise=clamp((height-valley)/33)
  const wash=clamp(1-distance/6)
  const patch=Math.sin(a*.034+b*.021)*Math.cos(b*.049-a*.007)
  let slope=0,hollow=0
  if(terrain){
    // Compare both opposing pairs on the streamed ground. A bank dries,
    // a scoop between the track and the field collects surface water.
    const [x,z]=world(a,b)
    const w=terrain(x-8,z),e=terrain(x+8,z),n=terrain(x,z-8),s=terrain(x,z+8)
    slope=clamp(Math.sqrt((e-w)**2+(s-n)**2)/2.4)
    hollow=Math.max(-1,Math.min(1,(w+e+n+s)*.25-height))
  }
  const drainage=clamp(.39+.41*rise-.29*wash-.105*patch+(.18*slope-.23*hollow)*(1-wash))
  const moisture=clamp(.85-.78*drainage+.19*wash+.053*patch)
  const organic=clamp(.22+.34*moisture+.08*patch)
  return {moisture,drainage,organic,fertility:.38+.32*organic+.15*moisture,
    acidity:.2+.29*organic+.17*moisture,exposure:.33+.38*rise-.14*wash}
}

// Only materialise the 24 m point index around the eye. A sparse
// directory of 192 m pages travels with the atlas. A crown or hedgerow
// crossing a page line has one stored transform and two references.
const span=24,page=8*span
export const standSpan=page*8
const index=()=>({trees:spatialIndex(span),lines:spatialIndex(span)})
const fixed=index(),resident=new Map()
let region={stems:[],specimens:[],edges:[],pages:new Map()}

function register(ref,a,b,u,v,r){
  for(let j=Math.floor((b-r)/page);j<=Math.floor((v+r)/page);j++){
    for(let i=Math.floor((a-r)/page);i<=Math.floor((u+r)/page);i++){
      const key=i+65536*j
      let list=region.pages.get(key)
      if(!list)region.pages.set(key,list=[])
      list.push(ref)
      resident.delete(key)
    }
  }
}

function localIndex(a,b){
  const key=Math.floor(a/page)+65536*Math.floor(b/page)
  const cached=resident.get(key)
  if(cached)return cached
  const source=region.groups?region.groups.get(Math.floor(a/standSpan)+65536*Math.floor(b/standSpan)):region
  const list=source?.pages.get(key)
  if(list===undefined)return
  const data=index(),refs=source.refs
  const n=refs?refs[list]:list.length
  let ref=0
  for(let i=0;i<n;i++){
    ref=refs?(ref+refs[list+i+1])>>>0:list[i]
    const id=source.ids?.get(ref)??ref
    if(ref&1)edge(data,source.edges,ref>>>2,id>>>2)
    else if(ref&2)specimen(data,source.specimens,ref>>>2,id)
    else fieldStem(data,source.stems,ref>>>2,id)
  }
  if(resident.size===48)resident.delete(resident.keys().next().value)
  resident.set(key,data)
  return data
}

function treeIndex(data,t){
  const {a,b,height,radius,aspect,angle,lean}=t
  const form=habits[t.species]
  const high=height*(.55+.45*form.low)
  const breadth=radius*Math.max(1,aspect)
  const r=high*(Math.abs(lean)+.59)+1.18*breadth
  const c=Math.cos(angle),s=Math.sin(angle)
  data.trees.add({...t,c,s,high,reach:r,shift:high*Math.sin(lean),bole:height*form.diameter/2},
    a-r,b-r,a+r,b+r)
}
export function surveyStand(records,stand){
  fixedStands.add(records)
  for(const t of stand)treeIndex(fixed,t)
  habitatRevision++
}

// A specimen retains its exact survey doubles: falling leaves join the
// live shoot tips by position. For the field batches keep the final ellipse
// in 20 bytes. Source and archive read back the same quantised transform.
function fieldStem(data,v,i,ref){
  const d=v[i+2],p=v[i+3]
  treeIndex(data,{ref,a:(v[i]|0)/1000,b:(v[i+1]|0)/1000,height:(d&65535)/1000,
    radius:(d>>>16)/1000,species:types[p&63],angle:(p>>>6&1023)*tau/1024,
    aspect:(p>>>16&255)/128,lean:(p>>>24)/512-.25,seed:v[i+4]>>>0})
}
function specimen(data,v,i,ref){
  treeIndex(data,{ref,a:v[i],b:v[i+1],height:v[i+2],radius:v[i+3],species:types[v[i+4]],
    angle:v[i+5],aspect:v[i+6],lean:v[i+7],seed:v[i+8]})
}
const mm=x=>Math.round(x*1000)
export function recordTrees(stand,records){
  if(fixedStands.has(records))return
  for(const {a,b,height,radius,species,angle,aspect,lean,seed} of stand){
    const id=types.indexOf(species)
    if(id<0||!(radius>0&&height>0)||!Number.isFinite(a+b+angle+aspect+lean+seed))
      throw Error('Invalid ground crown at '+a+','+b)
    const r=height*.73+radius*1.64
    if(records){
      const i=region.specimens.push(a,b,height,radius,id,angle,aspect,lean,seed)-9
      register(i<<2|2,a,b,a,b,r)
    }else{
      const p=id|(Math.round(angle*1024/tau)&1023)<<6|Math.round(aspect*128)<<16|Math.round(lean*512+128)<<24
      const i=region.stems.push(mm(a),mm(b),mm(height)|mm(radius)<<16,p,seed)-5
      register(i<<2,a,b,a,b,r)
    }
  }
  habitatRevision++
}

function lineIndex(data,a,b,u,v,r,kind,brush,start,end,ref,raised){
  const x=u-a,z=v-b,d=Math.sqrt(x*x+z*z)
  if(!d)return
  const pad=r+(kind==='ditch'?6:3)
  const item={ref,a,b,x,z,length:d,c:x/d,s:z/d,r,kind,brush,start,end,raised}
  // Bound the index even on a long diagonal track.
  const n=Math.ceil(d/(span*2))
  for(let i=0;i<n;i++){
    const A=a+x*i/n,B=b+z*i/n,U=A+x/n,V=B+z/n
    data.lines.add(item,Math.min(A,U)-pad,Math.min(B,V)-pad,Math.max(A,U)+pad,Math.max(B,V)+pad)
  }
}
function edge(data,v,i,ref){
  const p=v[i+4]|0
  lineIndex(data,(v[i]|0)/1000,(v[i+1]|0)/1000,(v[i+2]|0)/1000,(v[i+3]|0)/1000,
    (p>>>8&0x7fffff)/2000,kinds[p&15],(p>>4&3)-1,!!(p&64),!!(p&128),ref,p<0)
}
function trace(data,points,width,kind,brush=0,raised=false){
  const id=kinds.indexOf(kind)
  if(id<0||!(width>0))throw Error('Invalid ground line '+kind+' '+width)
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[u,v]=points[i],start=i===1,end=i===points.length-1
    if(data===fixed)lineIndex(data,a,b,u,v,width*.5,kind,brush,start,end,undefined,raised)
    else{
      // Keep the bank with the hedge across stand pages. The top bit
      // distinguishes a raised quickset from a level district hedge.
      const p=id|(brush+1)<<4|Number(start)<<6|Number(end)<<7|mm(width)<<8|Number(raised)<<31
      const n=data.edges.push(mm(a),mm(b),mm(u),mm(v),p)-5
      register(n<<2|1,Math.min(a,u),Math.min(b,v),Math.max(a,u),Math.max(b,v),width/2+6.01)
    }
  }
}
export function surveyWalk(points,width,kind){
  trace(fixed,points,width,kind)
  fixedWalks.add(points)
}
export function recordWalk(points,width,kind='walk'){
  if(kind==='bottom'||fixedWalks.has(points))return
  trace(region,points,width,kind)
  habitatRevision++
}
export function recordMargins(runs,local=false){
  for(const {points,width,kind,management,brush,lift} of runs){
    const type=kind&&kind!=='hedge'?kind:management
    if(type==='formal'||type==='open')continue
    const raised=(local||!!lift)&&(type==='laid'||type==='trimmed'||type==='overgrown')
    trace(local?fixed:region,points,type==='ditch'?.55:width,type,brush,raised)
  }
  habitatRevision++
}
export function captureHabitat(partition,store,regional){
  return partition(region,store,regional)
}
export function restoreHabitat(groups,replace){
  if(replace){
    resident.clear()
    region={groups}
  }
  habitatRevision++
}

function at(key,a,b){
  const x=fixed[key].at(a,b),y=localIndex(a,b)?.[key].at(a,b)
  return x&&y?x.concat(y):x??y
}
export const crownsAt=(a,b)=>at('trees',a,b)
export const marginsAt=(a,b)=>at('lines',a,b)
function around(a,b,r,visit){
  for(let j=Math.floor((b-r)/span);j<=Math.floor((b+r)/span);j++)
    for(let i=Math.floor((a-r)/span);i<=Math.floor((a+r)/span);i++)
      if(visit(i*span,j*span))return true
  return false
}
export const nearWood=(a,b,r)=>around(a,b,r,crownsAt)
// A paved line alone does not turn an urban courtyard into habitat.
const rural=line=>line.kind!=='walk'
export const nearRegion=(a,b,r)=>around(a,b,r,(x,z)=>crownsAt(x,z)||marginsAt(x,z)?.some(rural))
export function nearbyTrees(a,b,r,overhang=false){
  const trees=new Map()
  around(a,b,r,(x,z)=>{
    for(const t of crownsAt(x,z)??[]){
      const dx=t.a-a,dz=t.b-b
      if(overhang){
        if(Math.max(Math.abs(dx),Math.abs(dz))>r+t.reach)continue
      }else if(dx*dx+dz*dz>r*r)continue
      trees.set(t.ref??t,t)
    }
  })
  return [...trees.values()]
}
export function nearbyLines(a,b,r){
  const lines=new Map()
  around(a,b,r,(x,z)=>{
    for(const line of marginsAt(x,z)??[])lines.set(line.ref??line,line)
  })
  return lines.values()
}
