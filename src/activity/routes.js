import {mitres} from '../survey/streetProfile.js'
import {world} from '../survey/southRoads.js'
import {roads} from '../survey/plan.js'
import {spatialIndex} from '../core/spatial.js'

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
  return circuit(verge(1),verge(-1).reverse())
}

export function circuit(out,back){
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
    segments.push({x,z,start:length,length:l,dx:dx/l,dz:dz/l,heading:Math.atan2(dx,dz),index:i-1})
    length+=l
  }
  // Both axles and successive braking probes usually occupy one segment.
  // The cursor is only a hint. Test the half-open interval before reuse.
  let cursor=0
  function at(d,out={}){
    // Booked cabs sample the whole journey at 1.5 m intervals. Find
    // the last start at or before d, including at an exact junction.
    if(d<segments[cursor].start||cursor+1<segments.length&&d>=segments[cursor+1].start){
      let lo=0,hi=segments.length
      while(hi-lo>1){
        const mid=(lo+hi)>>>1
        if(segments[mid].start<=d)lo=mid
        else hi=mid
      }
      cursor=lo
    }
    const s=segments[cursor]
    d-=s.start
    out.x=s.x+d*s.dx
    out.z=s.z+d*s.dz
    out.heading=s.heading
    return out
  }
  return {length,at,left,right,top,bottom,segments}
}

// Positions advance in physical space. Projection only determines which
// opening to seek next. Never jump across a loop or catch up with a clock.
export function corridor(points,onFootway,origin,destination){
  const line=path(points),{segments}=line
  let cursor=0
  function locate(d){
    if(d<segments[cursor].start)while(cursor&&d<segments[cursor].start)cursor--
    else while(cursor+1<segments.length&&d>=segments[cursor+1].start)cursor++
    return cursor
  }
  function at(d,out={}){
    d=Math.max(0,Math.min(line.length,d))
    const q=segments[locate(d)],along=d-q.start
    const w=points[q.index][2]??1.6,v=points[q.index+1][2]??1.6
    out.x=q.x+along*q.dx
    out.z=q.z+along*q.dz
    out.heading=q.heading
    out.left=out.right=Math.max(0,(w+(v-w)*along/q.length)*.5-.14)
    return out
  }
  function project(x,z,d){
    let best=Infinity,at=d
    for(let k=locate(Math.max(0,d-.65));k<segments.length;k++){
      const q=segments[k]
      if(q.start>d+3.5)break
      const dx=x-q.x,dz=z-q.z
      const t=Math.max(0,Math.min(q.length,dx*q.dx+dz*q.dz))
      const cost=(dx-q.dx*t)**2+(dz-q.dz*t)**2+.012*(q.start+t-d)**2
      if(cost<best){at=q.start+t;best=cost}
    }
    return Math.max(d,at)
  }
  return {...line,at,guide:at,project,onFootway,origin,destination,street:origin==='street'||destination==='street'}
}
