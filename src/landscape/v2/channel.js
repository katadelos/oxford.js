import {spatialIndex} from '../../core/spatial.js'
import {upperChannels,upperLevel} from '../../survey/windrush.js'

const clamp=t=>Math.max(0,Math.min(1,t))
const mix=(a,b,t)=>a+(b-a)*t
const dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])

// Survey stations in downstream order, heights relative to the scene datum.
// Interpolate by chainage, never northing: a bend can turn upstream on plan.
// Each control fixes a water level and optionally resets the discharge (m³/s)
// downstream of a branch. Flow and cross-sections are inferred, not gauged.
export function channel([points,width],controls){
  let station=0
  const sections=points.map(([a,b,w=width],i)=>{
    if(i)station+=dist(points[i-1],points[i])
    return {a,b,width:w,station}
  })
  const knots=controls.map(([a,b,y,q])=>{
    const section=sections.find(s=>s.a===a&&s.b===b)
    if(!section)throw Error('Missing channel control at '+a+','+b)
    return {...section,y,q}
  })
  if(knots[0].station!==0||knots.at(-1).station!==station)throw Error('Missing channel endpoint')
  let q=knots[0].q
  for(let i=1;i<knots.length;i++){
    const u=knots[i-1],v=knots[i]
    if(v.station<=u.station||v.y>u.y||!(q>0))throw Error('Invalid downstream profile at '+v.a+','+v.b)
    for(const s of sections)if(s.station>=u.station&&s.station<=v.station){
      s.y=mix(u.y,v.y,(s.station-u.station)/(v.station-u.station))
      s.q=q
    }
    if(v.q!==undefined)q=v.q
  }
  const segments=[]
  for(let i=1;i<sections.length;i++){
    const s=sections[i-1],e=sections[i],length=e.station-s.station
    if(!length)throw Error('Zero length channel segment')
    segments.push({s,e,length,dx:(e.a-s.a)/length,dz:(e.b-s.b)/length,slope:(s.y-e.y)/length})
  }
  for(let i=0;i<sections.length;i++){
    const s=sections[i],u=segments[Math.max(0,i-1)],v=segments[Math.min(i,segments.length-1)]
    const norm=Math.hypot(u.dx+v.dx,u.dz+v.dz)
    s.dx=(u.dx+v.dx)/norm
    s.dz=(u.dz+v.dz)/norm
    s.mitre=1/Math.max(.72,norm*.5)
    s.bend=u.dx*v.dz-u.dz*v.dx
    // Quieter pools deepen, a steeper sill accelerates the current.
    const slope=Math.max(u.slope,v.slope)
    s.depth=(.28+.062*s.width)/Math.sqrt(1+Math.min(3,42*slope))
    s.speed=Math.min(2.5,s.q/(.72*s.width*s.depth))
    s.turbulence=clamp(9*slope+.21*Math.abs(s.bend)+.18*s.speed)
  }
  function level(b,a){
    let best=Infinity,y
    for(const {s,length,dx,dz,slope} of segments){
      const x=a-s.a,z=b-s.b,t=length*clamp((x*dx+z*dz)/length)
      const d=(x-t*dx)**2+(z-t*dz)**2
      if(d<best){best=d;y=s.y-slope*t}
    }
    return y
  }
  return {points,width,sections,segments,level}
}

// 25-inch SP3311, SP3411 and SP3410. Hold the old upper pool at the
// bridge, match the EA-based lower pool below the wheel, and tie both
// branches back to the main stem at identical head and tail levels.
const split=upperLevel(-4988),quarry=upperLevel(-4897)
const head=upperLevel(-4550),spill=18.445,tail=18.39
const main=upperChannels[1],outlet=upperChannels.at(-1),last=outlet[0].at(-1)
export const reachesV2=[
  channel(main,[
    [-17374,-5325,20.1,3.7],[-17037.5,-5272.8,20.1,4.3],
    [-16865,-4988,split,2.9],[-16888,-4897,quarry,3.35],
    [-16800,-4550,head,1.25],[-16793,-4534,19.825],
    [-16783,-4519,18.48]
  ]),
  channel(outlet,[[-16809,-4491,tail,4.3],[-16737,-4411,upperLevel(-4411)],
    [-16600,-4356,upperLevel(-4356)],[-16521,-4333,upperLevel(-4333)],
    [last[0],last[1],upperLevel(last[1])]
  ]),
  channel(upperChannels[4],[[-16865,-4988,split,.95],[-16833,-4537,spill]]),
  channel(upperChannels[5],[[-16800,-4550,head,2.1],[-16806.25,-4541,19.824],
    [-16807.95,-4540.065,18.46],[-16833,-4537,spill,3.05],[-16809,-4491,tail]]),
  channel(upperChannels[6],[[-16865,-4988,split,.45],[-16888,-4897,quarry]])
]

const cells=spatialIndex(24)
for(const reach of reachesV2)for(const segment of reach.segments){
  const {s,e}=segment,r=Math.max(s.width,e.width)*.5+6
  cells.add(segment,Math.min(s.a,e.a)-r,Math.min(s.b,e.b)-r,Math.max(s.a,e.a)+r,Math.max(s.b,e.b)+r)
}

// Signed normal distance to the nearest bank, including intersecting arms.
// Positive depths are below water. Outside bends scour more deeply.
export function channelAt(a,b,grading=false){
  const nearby=cells.at(a,b)
  if(!nearby)return null
  let best=null,distance=6
  for(const {s,e,length,dx,dz,slope} of nearby){
    const x=a-s.a,z=b-s.b,t=clamp((x*dx+z*dz)/length)
    const offset=x*dz-z*dx,radius=Math.max(grading?3:0,mix(s.width,e.width,t)*.5)
    const d=Math.hypot(x-t*length*dx,z-t*length*dz)-radius
    if(d>=distance)continue
    distance=d
    const w=clamp(-d/radius)
    const scour=1+.29*mix(s.bend,e.bend,t)*offset/radius
    const depth=mix(s.depth,e.depth,t)*w*(2-w)*scour
    best={distance,y:s.y-slope*t*length,depth,speed:mix(s.speed,e.speed,t),dx,dz,station:s.station+t*length}
  }
  return best
}
