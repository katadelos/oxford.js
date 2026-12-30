// Keep the walker's floor state through successive flights. A ground mask
// and a horizontal deck can both occupy this point in plan.
import {Ray,Vector3} from 'three'
import {world} from '/src/survey/southRoads.js'
import {floorSites} from '/src/survey/floorSites.js'
import {pieces,metres} from './oxmembers.js'
import {sampleRoute,report,radius,height} from './oxroute.js'

const address=u=>({source:u.file,function:u.key})

// A merged mesh can contain both sides of a stair well. Clip each face to
// the body before measuring its horizontal distance. The centre ray checks
// down to one riser. At the shoulders allow the next two narrow treads to
// pass below the knee (the Selden stair has a going of only 167 mm).
function clip(input,n,out,y,sign){
  let count=0
  for(let i=0,j=n-1;i<n;j=i++){
    const a=input[j],b=input[i],inside=sign*(b.y-y)>=0
    if((sign*(a.y-y)>=0)!==inside)out[count++].lerpVectors(a,b,(y-a.y)/(b.y-a.y))
    if(inside)out[count++].copy(b)
  }
  return count
}
function edgeDistance(x,z,a,b){
  const u=b.x-a.x,v=b.z-a.z
  const t=Math.min(1,Math.max(0,((x-a.x)*u+(z-a.z)*v)/(u*u+v*v||1)))
  return Math.hypot(a.x+t*u-x,a.z+t*v-z)
}

// Put the samples in metre cells and stream the original, unculled pieces
// past them once. This also covers bespoke soffits, curved treads and the
// compact affine instances on touch. No copy of the building stays resident.
function clearance(units,samples){
  if(!samples.length)return
  const key=(i,j)=>i+65536*j,cells=new Map()
  for(const p of samples){
    const k=key(Math.floor(p.x),Math.floor(p.z))
    if(!cells.has(k))cells.set(k,[])
    cells.get(k).push(p)
  }
  const ray=new Ray(),hit=new Vector3()
  ray.direction.set(0,1,0)
  const vectors=n=>Array.from({length:n},()=>new Vector3())
  const tri=vectors(3),lower=vectors(4),body=vectors(5),[a,b,c]=tri
  function measure(p,o,low){
    const {x,z,feet}=p
    ray.origin.set(x,feet+.22,z)
    if(ray.intersectTriangle(a,b,c,false,hit)&&hit.y-feet<p.room){
      p.room=hit.y-feet
      p.overhead=o.owner
    }
    if(p.pose||low>feet+height||!p.gap)return
    const n=clip(tri,3,lower,feet+.45,1)
    const count=clip(lower,n,body,feet+height,-1)
    for(let i=0,j=count-1;i<count;j=i++){
      const gap=edgeDistance(x,z,body[j],body[i])
      if(gap<p.gap){p.gap=gap;p.solid=o.owner}
    }
  }
  function nearby(w,n,e,s,o,low,high){
    for(let j=Math.floor(n-radius);j<=s+radius;j++)for(let i=Math.floor(w-radius);i<=e+radius;i++){
      const group=cells.get(key(i,j))
      if(!group)continue
      if(!o)return true
      for(const p of group){
        if(p.x<w-radius||p.x>e+radius||p.z<n-radius||p.z>s+radius||high<p.feet+.22)continue
        if(low>p.feet+Math.max(height,p.room))continue
        measure(p,o,low)
      }
    }
  }
  for(const o of pieces(units,{drape:true})){
    const {min,max}=o.bounds
    if(!nearby(min.x,min.z,max.x,max.z))continue
    for(let i=o.start;i<o.end;i+=3){
      o.point(i,a);o.point(i+1,b);o.point(i+2,c)
      nearby(Math.min(a.x,b.x,c.x),Math.min(a.z,b.z,c.z),Math.max(a.x,b.x,c.x),Math.max(a.z,b.z,c.z),
        o,Math.min(a.y,b.y,c.y),Math.max(a.y,b.y,c.y))
    }
  }
}

export function indoorRoutes(units,elevation,paths,poses,free){
  const owners=new Map(units.map(u=>[u.key,u]))
  const sites=floorSites(free).filter(site=>owners.has(site.owner))
  const checks=[],routes=new Map(),eyes=new Map()
  function sample(a,b,feet,snap,pose){
    const [x,z]=world(a,b),ground=elevation(x,z)
    const site=sites.find(s=>s.near(x,z,a,b))
    if(pose&&!pose.floor){
      // A saved photograph can use a fixed datum for a raised lens
      // outside the building. Only --floor-eye asserts a standing deck.
      if(!site)return
      feet=(pose.datum??ground)+pose.above-1.65
    }
    const floor=site?.query(x,z,feet,snap,a,b)
    if(pose&&!pose.floor&&floor==null)return
    let blocked
    if(floor===null)blocked={cause:'Floor collision or missing deck',owner:address(owners.get(site.owner))}
    else if(floor!=null)feet=floor
    else if(Math.abs(ground-feet)>.24)blocked={cause:'No reachable floor in selected builders'}
    else{
      feet=ground
      const mask=units.find(u=>!u.free(x,z,a,b))
      if(mask)blocked={cause:'Ground collision',owner:address(mask)}
    }
    const p={x:a,z:b,feet,pose,blocked,gap:radius,room:Infinity}
    checks.push(p)
    return p
  }
  for(const {points,feet} of paths){
    if(feet==null)continue
    routes.set(points,sampleRoute(points,.075,feet,sample))
  }
  for(const pose of poses){
    const p=sample(...pose.at,pose.datum,true,pose)
    if(p)eyes.set(pose,p)
  }
  clearance(units,checks)
  return {
    probe:points=>report(routes.get(points)),
    camera(view){
      const p=eyes.get(view)
      if(!p)return
      const above=(view.datum??(elevation(...world(...view.at))))+view.above-p.feet
      if(!p.blocked&&above>0&&above<p.room)return null
      const reason=above<=0?'Camera below walking surface':'Camera reaches overhead geometry'
      return {kind:'camera',reason:p.blocked?.cause??reason,at:view.at,
        feet_m:metres(p.feet),headroom_m:Number.isFinite(p.room)?metres(p.room):null,
        owner:p.blocked?.owner??p.overhead,solid:above>=p.room?p.overhead:undefined}
    }
  }
}
