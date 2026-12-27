// Inspect source dimensions before batching. All contacts use survey
// metres, including parts emitted in a repeated relief's local frame.
import {Vector3} from 'three'
import {polygonMargin} from '../src/architecture/geometry/bearings.js'
import {solid,checkSolids} from './oxsolids.js'

const labels=new WeakMap()
export function label(f,owner){
  labels.set(f,owner)
  f.solid=(id,spec)=>solids?.push(solid(f,owner,id,spec))
}
let boxes,beds,strips,loads,ends,braces,solids
export function beginJoints(){
  boxes=[];beds=[];strips=new WeakSet();loads=[];ends=[];braces=[];solids=[]
}
function point(f,x,y,z){
  const [a,b]=f.survey(x,z)
  return new Vector3(a,f.datum+y,b)
}
function item(f,p,yaw=f.yaw){
  return {p,yaw,owner:labels.get(f)}
}
export function capture(f,owner,method,args){
  if(!boxes||!f.survey)return
  const [x,y,z,w,h,d,,turn=0,roll,pitch]=args
  if(method==='beam'){
    if(Math.abs(y-h)>.3&&Math.hypot(x-w,z-d)>.1&&args[6]>.15)
      braces.push({...item(f,point(f,x,y,z)),owner,q:point(f,w,h,d),width:args[6]})
  }else if(!roll&&!pitch&&w>.12&&d>.12&&h>0){
    const p=point(f,x,y,z)
    boxes.push({...item(f,p,f.yaw+turn),owner,w,h,d,top:p.y+h/2,bottom:p.y-h/2})
  }
}
export function load(f,kind,x,y,z,r){
  if(loads&&f.survey)loads.push({...item(f,point(f,x,y,z)),kind,r})
}

function area(row){
  let sum=0
  for(const [i,[x,,z]] of row.entries()){
    const [a,,b]=row.at(i-1)
    sum+=x*b-z*a
  }
  return Math.abs(sum)/2
}

// Closed sections only. Read the whole turning before revolve splits it
// into lofts: a fillet halfway up a bell is neither a bed nor a foot.
export function bed(f,rings,creases){
  if(!beds||!f.survey||rings.length<2||rings[0].length<3)return
  if(strips.delete(rings[0]))return
  if(creases){
    strips.add(rings[0])
    for(const i of creases)strips.add(rings[i])
  }
  const first=rings[0],last=rings.at(-1),rise=last[0][1]-first[0][1]
  if(!(Math.abs(rise)>.005))return
  // Reject tilted rings, pinches and profiles folding back down the
  // inside of a hollow. Its outer envelope cannot carry the centre.
  let previous=first[0][1]
  for(const row of rings){
    const y=row[0][1]
    if((y-previous)*Math.sign(rise)<-1e-7||row.some(p=>Math.abs(p[1]-y)>1e-7)||!(area(row)>1e-10))return
    previous=y
  }
  const plan=row=>row.map(([x,,z])=>[x,z])
  const [upper,lower]=rise>0?[last,first]:[first,last]
  const p=point(f,0,upper[0][1],0)
  beds.push({...item(f,p),top:p.y,bottom:p.y-Math.abs(rise),h:Math.abs(rise),
    plan:plan(upper),foot:plan(lower)})
}

// A distant silhouette can fill an undercut or repeat the same foot.
// Build it, including its deferred batches, without measuring it as a
// second set of load-bearing stones. Nested patterns share this scope.
export function horizon(draw){
  const nearBoxes=boxes,nearBeds=beds,nearLoads=loads
  boxes=beds=loads=null
  try{return draw()}
  finally{boxes=nearBoxes;beds=nearBeds;loads=nearLoads}
}

export function pattern(f,places,local,recipe){
  if(!loads)return recipe(local)
  const first=loads.length,start=beds.length
  recipe(local)
  for(const sample of [...loads.splice(first),...beds.splice(start)]){
    for(const {x=0,y=0,z=0,yaw=0} of places){
      const v=sample.p.clone().applyAxisAngle(new Vector3(0,1,0),yaw)
      const p=point(f,x+v.x,y+v.y,z+v.z)
      const placed={...sample,...item(f,p,f.yaw+yaw+sample.yaw)}
      if(sample.plan)beds.push({...placed,top:p.y,bottom:p.y-sample.h})
      else loads.push(placed)
    }
  }
}
export function course(f,face,y,profile,first,last){
  if(!ends)return
  const reach=Math.max(...profile.map(([d])=>d))
  if(reach<.04)return
  for(const k of [-1,1]){
    const s=k<0?first:last
    if(s&&(k<0?s.left:s.right))continue
    const x=s?(k<0?s.a:s.b):k*face.width/2
    const slope=s?(k<0?s.start:s.end):0
    const p=point(f,x,y,s?.depth??0)
    ends.push({...item(f,p),k,face,slope,profile,ring:profile.map(([d,h])=>
      point(f,x+slope*d,y+h,(s?.depth??0)+d))})
  }
}
function margin(b,p,plan=b.plan){
  const x=p.x-b.p.x,z=p.z-b.p.z,c=Math.cos(b.yaw),s=Math.sin(b.yaw)
  if(plan)return polygonMargin(plan,c*x-s*z,s*x+c*z)
  return Math.min(b.w/2-Math.abs(c*x-s*z),b.d/2-Math.abs(s*x+c*z))
}

// A thin lid and a turned corbel can form one plinth. Check beneath
// the last thin turning as well, including its narrower bottom ring.
function plinthGap(supports,plinth,p){
  const base=plinth.bottom
  if(plinth.foot&&margin(plinth,p,plinth.foot)<-.002)return Infinity
  let gap=Infinity
  for(const b of supports){
    if(b.bottom>=base-.005||b.top<base-.45||b.plan&&b.top>base+.002||margin(b,p)<-1e-7)continue
    if(b.top<base-.002)gap=Math.min(gap,base-b.top)
    else if(b.plan&&b.h<.35)gap=Math.min(gap,plinthGap(supports,b,p))
    else return 0
  }
  return gap
}
function bearing(load,supports,report){
  const {p,r,yaw,kind}=load
  const near=supports.filter(b=>b.bottom<p.y-.005&&b.top>=p.y-.45&&
    (!b.plan||b.top<=p.y+.002)&&margin(b,p)>=-r*1.5)
  const contact=near.filter(b=>b.top>=p.y-.002)
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const at=(x,z)=>new Vector3(p.x+c*x+s*z,p.y,p.z-s*x+c*z)
  const below=near.filter(b=>margin(b,p)>=-.002).sort((a,b)=>b.top-a.top)[0]
  if(!below||below.top<p.y-.002){
    report(load,kind+' missing support',below?p.y-below.top:null)
    return
  }
  // A statue's own thin plinth may be in contact with its feet but
  // sitting across a gap or balanced on the edge of a rail.
  if(kind==='statue'&&below.h<.35&&Math.abs(p.y-below.top)<.002){
    const gap=plinthGap(supports,below,p)
    if(gap>.002)report(load,'statue plinth missing support',gap)
  }
  let over=0
  for(const u of [-r,0,r])for(const v of [-r,0,r]){
    const q=at(u,v)
    over=Math.max(over,-Math.max(...contact.map(b=>margin(b,q))))
  }
  if(over>.002)report(load,kind+' overhang',over)
}

export function checkJoints(models,issues,partial){
  const seen=new Map()
  function report(a,reason,distance){
    // A freestanding load may belong to the host itself. In Old Schools
    // the first registered child is a stair, well away from the tower.
    const load=a.kind==='column'||a.kind==='statue'
    const building=a.owner?.id??a.owner?.centre??(load&&models.length>1?undefined:models[0]?.id)
    const elevation=a.owner?.elevation
    const key=[building,elevation,reason].join('/')
    const mm=Number.isFinite(distance)?Math.round(distance*1000):undefined
    const previous=seen.get(key)
    if(previous){
      previous.count++
      if(!(mm>previous.mm))return
    }
    const row=previous??{kind:'junction',building,elevation,reason,count:1}
    Object.assign(row,{mm,at:[a.p.x,a.p.z],level:a.p.y})
    seen.set(key,row)
  }
  checkSolids(solids,report)
  const supports=boxes.concat(beds)
  for(const a of loads)bearing(a,supports,report)
  // A thin finish on a thicker solid with the same exposed horizontal
  // plane is a depth conflict. Require broad overlap, not edge contact.
  for(const a of boxes)if(a.h<.2&&a.w>1&&a.d>.2){
    for(const b of boxes)if(b.h>a.h*2&&Math.abs(a.top-b.top)<.0005&&
      Math.abs(Math.sin(a.yaw-b.yaw))<.001&&margin(b,a.p)>.08&&
      Math.min(a.w,b.w)>.8*Math.max(a.w,b.w)&&Math.min(a.d,b.d)>.7*Math.max(a.d,b.d)){
      report(a,'coplanar cap and backing')
      break
    }
  }
  // Two crossing raking members on adjacent faces must terminate at a
  // joint. Ignore shared endpoints and parallel members.
  for(const [i,a] of braces.entries())for(const b of braces.slice(i+1)){
    if(Math.abs(Math.sin(a.yaw-b.yaw))<.2)continue
    const u=a.q.clone().sub(a.p),v=b.q.clone().sub(b.p),w=b.p.clone().sub(a.p)
    const n=u.clone().cross(v),den=n.lengthSq()
    if(den<1e-8)continue
    const t=w.clone().cross(v).dot(n)/den,r=w.cross(u).dot(n)/den
    if(Math.min(t,r,1-t,1-r)<.01)continue
    const gap=a.p.clone().lerp(a.q,t).distanceTo(b.p.clone().lerp(b.q,r))
    if(gap<Math.min(a.width,b.width)*.5)report(a,'crossing braces at corner')
  }
  // Pair the projected arrises, including neighbouring ranges in this
  // build. Test the complete section. A mitred end left without its
  // mate has no closing cap even when the wall footprints touch.
  const paired=new Set()
  for(const a of ends)if(a.k===1){
    const matches=ends.filter(b=>b.k===-1&&a.face!==b.face&&
      a.p.distanceTo(b.p)<.21&&Math.abs(a.p.y-b.p.y)<.002&&
      a.profile.length===b.profile.length&&a.profile.every(([d,h],i)=>
        Math.abs(d-b.profile[i][0])<.001&&Math.abs(h-b.profile[i][1])<.001))
    let nearest,gap=Infinity
    for(const b of matches){
      const d=Math.max(...a.ring.map((p,i)=>p.distanceTo(b.ring[i])))
      if(d<gap){nearest=b;gap=d}
    }
    if(!nearest)continue
    paired.add(a)
    paired.add(nearest)
    if(gap>.002)report(a,'profile misses '+nearest.face.id,gap)
  }
  if(!partial)for(const a of ends)if(a.slope&&!paired.has(a))
    report(a,'unmatched '+(a.k<0?'left':'right')+' mitre')
  issues.push(...seen.values())
  boxes=beds=strips=loads=ends=braces=solids=null
}
