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

// Fair the two bank offsets separately. Limit the inward sweep so
// the rendered shore stays within the width of the graded margin.
function bankEnd(s,side){
  const r=side*s.mitre*s.width*.5
  return [s.a+s.dz*r,s.b-s.dx*r]
}
export function bankPoint({s,e,length,slope},side,t){
  const [a,b]=bankEnd(s,side),[u,v]=bankEnd(e,side)
  let x=mix(a,u,t),z=mix(b,v,t)
  if(slope<.02){
    const h=Math.hypot(u-a,v-b)*.87
    const dx=t*(1-t)*((1-t)*(s.dx*h-(u-a))-t*(e.dx*h-(u-a)))
    const dz=t*(1-t)*((1-t)*(s.dz*h-(v-b))-t*(e.dz*h-(v-b)))
    const f=1/Math.max(1,Math.hypot(dx,dz)/.86)
    const station=s.station+length*t
    const drift=side*Math.sin(Math.PI*t)*(.21*Math.sin(station*.493+side)+.1*Math.cos(station*1.167))
    x+=f*dx+drift*mix(s.dz,e.dz,t)
    z+=f*dz-drift*mix(s.dx,e.dx,t)
  }
  return [x,z]
}

// New Mill. The banks of the bywash start behind the masonry returns.
// On the main stream take a separate bite out of the bank at the inlet.
function inSluice(x,z){
  if(Math.abs(x+16806.25)>10||Math.abs(z+4541)>10)return false
  const a=x+16806.25,b=z+4541,w=Math.hypot(5.5,10)
  const u=(5.5*a+10*b)/w,v=(5.5*b-10*a)/w
  return v> -3.3&&v<2.25&&(Math.abs(u)<5.24||v< -2.19&&Math.abs(u)<6.1)
}

// Crawley in Taunt's POX0091306 (1900): grazed turf down to the water,
// with little bites out of the outer edge. Infer a gravel fan inside
// a turn. Where the current cuts the other side, the earth behind
// the wet step recedes under a bound lip of turf.
const strips=new WeakMap()
const faces=spatialIndex(2)
export function bankRows(segment,side){
  let pair=strips.get(segment)
  if(!pair)strips.set(segment,pair={})
  if(pair[side])return pair[side]
  const {s,e,length}=segment,slices=Math.ceil(length/.45),rows=[]
  for(let i=0;i<=slices;i++){
    const t=i/slices,[x,z]=bankPoint(segment,side,t),y=mix(s.y,e.y,t)
    const near=channelAt(x,z)
    if(!near||near.distance< -1.18||Math.abs(near.y-y)>.19||inSluice(x,z)){
      rows.push(null)
      continue
    }
    const dx=mix(s.dx,e.dx,t),dz=mix(s.dz,e.dz,t),k=side/Math.hypot(dx,dz)
    const v=k*dz,w=-k*dx
    const station=mix(s.station,e.station,t)
    const bend=side*mix(s.bend,e.bend,t)
    const fan=clamp(-bend*2.4),scour=clamp(bend*1.8)
    const roll=Math.sin(station*.42+side),seam=Math.cos(station*2.56+side)
    const bite=scour*clamp(.77+.51*roll+.22*seam)
    // The spit tails off into the next pool. Spread cobbles over the
    // blunt upstream end and let the downstream turf run to the water.
    const tongue=fan*clamp(.64+.32*roll+.33*Math.sin(station*.83+side))
    const toe=-.13+.11*seam+.13*Math.sin(station*.72)+.17*bite-.27*tongue
    const gravel=clamp(.21+.76*tongue-.24*bite+.22*roll+.095*seam)
    const ht=Math.max(.183,.31-.11*tongue+.097*scour+.06*roll+.023*seam)
    const foot=.25+.63*tongue+.086*roll-.12*bite
    const crest=foot+.18-.095*bite
    const field=Math.max(crest+.25,1.55+.12*roll+.14*seam)
    // Offsets measured outwards from the actual wet seam, followed by
    // height, gravel and rooted cover. Keep the two buried returns even
    // when the marked width is pinched by a bridge.
    const points=[
      [-.72,-.28,gravel,0],[0,0,gravel,0],[foot*.53,.031+.027*fan,gravel,0],
      [foot,.094,gravel*.72,0],[foot+.09,ht*.57,gravel*.22,0],
      [foot+.13-.17*bite,ht*.76,.06,.07],[crest,ht-.034,.03,.68],
      [crest+.14,ht,.02,.98],[field,ht+.012,0,1],
      [field+.38,ht-.135,0,.88],[field+.85,-.61,0,.32]
    ].map(([d,h,g,turf])=>[x+v*(toe+d),z+w*(toe+d),y+h,d,g,turf])
    const row={x,z,y,station,points},prev=rows.at(-1)
    if(prev){
      const p=prev.points[1],q=points[1]
      faces.add({prev,row,side},Math.min(p[0],q[0])-2.7,Math.min(p[1],q[1])-2.7,
        Math.max(p[0],q[0])+2.7,Math.max(p[1],q[1])+2.7)
    }
    rows.push(row)
  }
  return pair[side]=rows
}

// Stand on the upper skin if the same plumb line cuts both the turf
// and the recess below it. Plants and shoes use this exact triangulation
// whether or not the visible margin has been streamed yet.
export function channelBank(a,b){
  for(const segment of cells.at(a,b)??[]){
    bankRows(segment,-1)
    bankRows(segment,1)
  }
  let sample
  function triangle(p,q,r,y,Y,side){
    const u=q[0]-p[0],v=q[1]-p[1],x=r[0]-p[0],z=r[1]-p[1]
    const area=u*z-v*x
    if(Math.abs(area)<1e-8)return
    const s=((a-p[0])*z-(b-p[1])*x)/area,t=((b-p[1])*u-(a-p[0])*v)/area
    if(s< -1e-7||t< -1e-7||s+t>1.0000001)return
    const at=i=>p[i]+s*(q[i]-p[i])+t*(r[i]-p[i])
    const height=at(2)
    if(sample&&sample.height>=height)return
    const water=mix(y,Y,t)
    sample={height,water,side,distance:at(3),gravel:at(4),turf:at(5),
      moisture:clamp(1-(height-water)/.44),firm:false,tread:0}
  }
  for(const {row,prev,side} of faces.at(a,b)??[]){
    const l=prev.points,r=row.points
    for(let j=1;j<l.length;j++){
      triangle(l[j-1],l[j],r[j-1],prev.y,row.y,side)
      triangle(r[j-1],r[j],l[j],row.y,prev.y,side)
    }
  }
  return sample
}
export function channelFoot(a,b,height){
  return Math.max(height,channelBank(a,b)?.height??height)
}
