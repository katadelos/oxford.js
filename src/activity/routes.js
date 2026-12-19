import {mitres} from '../survey/streetProfile.js'
import {world} from '../survey/southRoads.js'
import {roads} from '../survey/plan.js'
import {spatialIndex} from '../core/spatial.js'
import {MathUtils} from 'three'

const {smoothstep}=MathUtils

// Both the patrol and the birds pick streets within 55 m. Index the
// individual segments so a long country road doesn't bring the entire
// route into either search. Preserve survey order for the seeded flocks.
const streets=spatialIndex(128)
for(const [line,width] of roads){
  if(width<3.25)continue
  const pad=Math.max(55,38+width/2)
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[u,v]=line[i]
    streets.add({x,z,dx:u-x,dz:v-z,width},
      Math.min(x,u)-pad,Math.min(z,v)-pad,Math.max(x,u)+pad,Math.max(z,v)+pad)
  }
}
export const nearbyStreets=(x,z)=>streets.at(x,z)??[]

// Offset both ends of every segment to the same side of the street.
// Intersect the adjoining kerbs at a bend, limiting the mitre at corners.
export function lane(line,offset){
  const offsets=mitres(line)
  return line.map(([x,z],i)=>{
    const [dx,dz]=offsets[i]
    const d=typeof offset==='function'?offset(z):offset
    return world(x-dx*d,z-dz*d)
  })
}

// Keep both verges parallel to the planks through the gates. A bend in
// the surveyed approach can put a wheel or a shoulder against the post.
export function crossingRoad({road,a,b,angle,reach}){
  const d=reach+2.5,x=d*Math.cos(angle),z=d*Math.sin(angle)
  const middle=road.findIndex(([u,v])=>u===a&&v===b)
  const outside=([u,v])=>Math.hypot(u-a,v-b)>d+.5
  return [...road.slice(0,middle).filter(outside),[a-x,b-z],[a+x,b+z],
    ...road.slice(middle+1).filter(outside)]
}

// Join the outward and return lanes with half circles. On narrow
// roads a cart can take the centre and turn in the wider ends.
export function roundPoints(line,width,turnWidth=width){
  function verge(side){
    const points=lane(line,side*width)
    if(turnWidth!==width){
      const wide=lane(line,side*turnWidth)
      points[0]=wide[0]
      points[points.length-1]=wide.at(-1)
    }
    return points
  }
  const out=verge(1),back=verge(-1).reverse()
  function turn([x,z],[u,v]){
    const dx=(x-u)/2,dz=(z-v)/2,arc=[]
    for(let i=1;i<12;i++){
      const t=i*Math.PI/12,c=Math.cos(t),s=Math.sin(t)
      arc.push([(x+u)/2+dx*c-dz*s,(z+v)/2+dx*s+dz*c])
    }
    return arc
  }
  return [...out,...turn(out.at(-1),back[0]),...back,...turn(back.at(-1),out[0]),out[0]]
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
  function at(d,out={}){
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
    out.x=s.x+d*s.dx
    out.z=s.z+d*s.dz
    out.heading=s.heading
    return out
  }
  return {length,at,left,right,top,bottom}
}

// A little clearance for posts, walls and shop displays. Share the same
// corrected pavement between walkers and only survey it near the camera.
const shifts=[0,.18,-.18,.34,-.34,.5,-.5,.67,-.67,.85,-.85,1.05,-1.05,1.3,-1.3,1.6,-1.6,2,-2]
const widths=[.14,.26,.38,.48]
export function pavement(points,free,onFootway,kerb){
  const route=path(points),cache=new Map()
  const count=Math.ceil(route.length/.52),stride=route.length/count
  function point(i){
    const cached=cache.get(i)
    if(cached)return cached
    const p=route.at(i*stride),c=Math.cos(p.heading),s=Math.sin(p.heading)
    const paved=onFootway?.(p.x,p.z)
    // Find the clear strip beside a projecting shop or post. Where the
    // entire flag is obstructed, take the closest clear point by the kerb.
    const edge=paved&&kerb(p.x,p.z,s,c)
    let best=Infinity,shift=0
    for(const side of shifts){
      const x=p.x+side*c,z=p.z-side*s
      if(!free(x,z))continue
      const outside=paved&&!onFootway(x,z,.12)
      if(outside&&edge&&side*edge<0)continue
      // A clear centre inside a row of obstacles can be a dead end.
      // Require shoulder room and a clear step either side of the sample.
      const narrow=!free(x+.135*c,z-.135*s)||!free(x-.135*c,z+.135*s)
      const corner=!free(x+.43*s,z+.43*c)||!free(x-.43*s,z-.43*c)
      const cost=Math.abs(side)+(outside?1.45:0)+(corner?4:0)+(narrow?3:0)
      if(cost<best){best=cost;shift=side}
      if(!narrow&&!corner&&!outside)break
    }
    p.x+=shift*c;p.z-=shift*s
    p.bypass=!!edge&&!onFootway(p.x,p.z)
    // Cache the usable offset on each side. Interpolating these samples
    // lets walkers ease around a post instead of changing lanes in one frame.
    if(onFootway)for(let sign=-1;sign<=1;sign+=2){
      let width=0
      for(const d of widths){
        const x=p.x+sign*d*c,z=p.z-sign*d*s
        if((paved&&!onFootway(x,z,.14))||!free(x,z))break
        width=d
      }
      p[sign<0?'left':'right']=width
    }
    cache.set(i,p)
    return p
  }
  return {...route,onFootway,free,at(d,eye,out={},skip){
    // The same point can move between surveyed and unsurveyed paths.
    out.left=out.right=out.bypass=undefined
    if(eye){
      route.at(d,out)
      const d2=(out.x-eye.x)**2+(out.z-eye.z)**2
      if(skip&&skip(out,d2))return null
      if(d2>10000)return out
    }
    const i=Math.min(count-1,Math.floor(d/stride)),t=d/stride-i
    const a=point(i),b=point(i+1)
    const turn=b.heading-a.heading
    out.heading=Math.abs(turn)<=Math.PI?a.heading+t*turn:a.heading+t*Math.atan2(Math.sin(turn),Math.cos(turn))
    out.x=a.x+(b.x-a.x)*t
    out.z=a.z+(b.z-a.z)*t
    if(onFootway){
      out.bypass=a.bypass||b.bypass
      out.left=a.left+(b.left-a.left)*t
      out.right=a.right+(b.right-a.right)*t
    }
    return out
  }}
}

// Ease into a stop, wait at the crossing and turn before setting off.
// Absolute travel keeps routes and gait continuous when out of view.
export function journey(p,time,eye,out,skip){
  const {route,pace,wait,offset}=p
  const length=route.length-2,run=length/pace+.8,period=run+wait
  const t=(time+offset)%(2*period),leg=t%period,back=t>=period
  const edge=Math.max(0,Math.min(leg,run-leg,.8))
  const ramp=edge*edge/.8*(1-edge/1.6)
  const travel=pace*(leg<.8?ramp:leg>run-.8?run-.8-ramp:leg-.4)
  const distance=1+(back?length-travel:travel)
  const at=route.at(distance,eye,out,skip)
  if(!at)return null
  at.distance=distance
  at.tangent=at.heading
  at.offset=0
  const turn=smoothstep(leg,period-1.25,period-.11)
  const direction=(back?-1:1)*(1-2*turn)
  const side=direction*(direction<0?at.left??.38:at.right??.38)
  const x=at.x+side*Math.cos(at.heading),z=at.z-side*Math.sin(at.heading)
  const paved=at.left!==undefined&&route.onFootway(at.x,at.z)
  const flag=paved&&route.onFootway(x,z,.12)
  at.onPaving=undefined
  at.clear=false
  if((!paved||flag)&&route.free(x,z)){
    at.offset=side
    at.x=x;at.z=z
    if(flag)at.onPaving=flag
    at.clear=!!flag||!route.onFootway
  }
  at.heading+=Math.PI*(back?1-turn:turn)
  at.gait=smoothstep(edge,0,.8)
  at.phase=(back?length+travel:travel)*Math.PI*Math.round(length/(.57+.11*pace))/length
  return at
}
