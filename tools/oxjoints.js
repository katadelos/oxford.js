// Inspect source dimensions before batching. All contacts use survey
// metres, including parts emitted in a repeated relief's local frame.
import {Vector3} from 'three'
import {solid,checkSolids} from './oxsolids.js'

const labels=new WeakMap()
export function label(f,owner){
  labels.set(f,owner)
  f.solid=(id,spec)=>solids?.push(solid(f,owner,id,spec))
}
let boxes,loads,ends,braces,solids
export function beginJoints(){
  boxes=[];loads=[];ends=[];braces=[];solids=[]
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
export function pattern(f,places,local,recipe){
  if(!loads)return recipe(local)
  const first=loads.length
  recipe(local)
  for(const sample of loads.splice(first)){
    for(const {x=0,y=0,z=0,yaw=0} of places){
      const v=sample.p.clone().applyAxisAngle(new Vector3(0,1,0),yaw)
      loads.push({...sample,...item(f,point(f,x+v.x,y+v.y,z+v.z),f.yaw+yaw+sample.yaw)})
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
function margin(b,p){
  const x=p.x-b.p.x,z=p.z-b.p.z,c=Math.cos(b.yaw),s=Math.sin(b.yaw)
  return Math.min(b.w/2-Math.abs(c*x-s*z),b.d/2-Math.abs(s*x+c*z))
}
function bearing(load,report){
  const {p,r,yaw,kind}=load
  const near=boxes.filter(b=>b.bottom<p.y-.005&&b.top>=p.y-.45&&margin(b,p)>=-r*1.5)
  const beds=near.filter(b=>b.top>=p.y-.002)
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
    const base=below.bottom
    const seat=boxes.filter(b=>b.bottom<base-.005&&b.top>=base-.45&&margin(b,p)>=0)
    const gap=base-Math.max(...seat.map(b=>b.top))
    if(gap>.002)report(load,'statue plinth missing support',gap)
  }
  let over=0
  for(const u of [-r,0,r])for(const v of [-r,0,r]){
    const q=at(u,v)
    over=Math.max(over,-Math.max(...beds.map(b=>margin(b,q))))
  }
  if(over>.002)report(load,kind+' overhang',over)
}

export function checkJoints(models,issues,partial){
  const seen=new Map()
  function report(a,reason,distance){
    const building=a.owner?.id??a.owner?.centre??models[0]?.id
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
  for(const a of loads)bearing(a,report)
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
  boxes=loads=ends=braces=solids=null
}
