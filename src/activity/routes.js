import {world} from '../survey/southRoads.js'
import {MathUtils} from 'three'

const {smoothstep}=MathUtils

// Offset both ends of every segment to the same side of the street.
// Intersect the adjoining kerbs at a bend, limiting the mitre at corners.
export function lane(line,offset){
  const points=line.map(([a,b])=>world(a,b))
  const normals=points.slice(1).map(([x,z],i)=>{
    const dx=x-points[i][0],dz=z-points[i][1],length=Math.hypot(dx,dz)
    return [dz/length,-dx/length]
  })
  return points.map(([x,z],i)=>{
    const [a,b]=normals[i-1]??normals[0],[c,d]=normals[i]??normals.at(-1)
    const k=offset/Math.max(.85,1+a*c+b*d)
    return [x+(a+c)*k,z+(b+d)*k]
  })
}

export function path(points){
  let length=0
  const segments=[]
  let [left,top]=points[0],right=left,bottom=top
  for(let i=1;i<points.length;i++){
    left=Math.min(left,points[i][0]);right=Math.max(right,points[i][0])
    top=Math.min(top,points[i][1]);bottom=Math.max(bottom,points[i][1])
    const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z
    const l=Math.hypot(dx,dz)
    if(l<.01)continue
    segments.push({x,z,start:length,dx:dx/l,dz:dz/l,heading:Math.atan2(dx,dz)})
    length+=l
  }
  function at(d){
    // Booked cabs sample the whole journey at 1.5 m intervals. Find
    // the last start at or before d, including at an exact junction.
    let lo=0,hi=segments.length
    while(hi-lo>1){
      const mid=(lo+hi)>>>1
      if(segments[mid].start<=d)lo=mid
      else hi=mid
    }
    const s=segments[lo]
    d-=s.start
    return {x:s.x+d*s.dx,z:s.z+d*s.dz,heading:s.heading}
  }
  return {length,at,left,right,top,bottom}
}

// A little clearance for posts, walls and shop displays. Share the same
// corrected pavement between walkers and only survey it near the camera.
export function pavement(points,free){
  const route=path(points),cache=new Map()
  const count=Math.ceil(route.length/1.15),stride=route.length/count
  function point(i){
    if(cache.has(i))return cache.get(i)
    const p=route.at(i*stride),c=Math.cos(p.heading),s=Math.sin(p.heading)
    for(const side of [0,.46,-.46,.93,-.93,1.4,-1.4]){
      const x=p.x+side*c,z=p.z-side*s
      if(free(x,z)){p.x=x;p.z=z;break}
    }
    cache.set(i,p)
    return p
  }
  return {...route,at(d,eye){
    const raw=route.at(d)
    if((raw.x-eye.x)**2+(raw.z-eye.z)**2>10000)return raw
    const i=Math.min(count-1,Math.floor(d/stride)),t=d/stride-i
    const a=point(i),b=point(i+1)
    return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,heading:Math.atan2(b.x-a.x,b.z-a.z)}
  }}
}

// Ease into a stop, wait at the crossing and turn before setting off.
// Absolute travel keeps routes and gait continuous when out of view.
export function journey(p,time,eye){
  const {route,pace,wait,offset}=p
  const length=route.length-2,run=length/pace+.8,period=run+wait
  const t=(time+offset)%(2*period),leg=t%period,back=t>=period
  const edge=Math.max(0,Math.min(leg,run-leg,.8))
  const ramp=edge*edge/.8*(1-edge/1.6)
  const travel=pace*(leg<.8?ramp:leg>run-.8?run-.8-ramp:leg-.4)
  const at=route.at(1+(back?length-travel:travel),eye)
  const turn=smoothstep(leg,period-1.25,period-.11)
  const direction=(back?-1:1)*(1-2*turn)
  at.x+=.31*direction*Math.cos(at.heading)
  at.z-=.31*direction*Math.sin(at.heading)
  at.heading+=Math.PI*(back?1-turn:turn)
  at.gait=smoothstep(edge,0,.8)
  at.phase=(back?length+travel:travel)*Math.PI*Math.round(length/(.57+.11*pace))/length
  return at
}
