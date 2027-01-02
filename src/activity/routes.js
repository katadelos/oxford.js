import {mitres} from '../survey/streetProfile.js'
import {world} from '../survey/southRoads.js'
import {roads} from '../survey/plan.js'
import {spatialIndex} from '../core/spatial.js'

// The patrol looks for long streets and rooks need open ground.
// Index individual segments so a long country road doesn't bring the
// entire route into either search.
let segments
function streetSegments(){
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
  return streets
}
export const nearbyStreets=(x,z)=>(segments??=streetSegments()).at(x,z)??[]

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

// The carriage rounds alone contain almost 200,000 segments. Keep the
// original double precision without a separate object per steering sample.
const stride=6,start=0,east=1,south=2,alongX=3,alongZ=4,yaw=5
export function path(points){
  let length=0,count=0
  const data=new Float64Array((points.length-1)*stride)
  let [left,top]=points[0],right=left,bottom=top
  for(let i=1;i<points.length;i++){
    left=Math.min(left,points[i][0]);right=Math.max(right,points[i][0])
    top=Math.min(top,points[i][1]);bottom=Math.max(bottom,points[i][1])
    const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z
    const l=Math.hypot(dx,dz)
    if(l<.01)continue
    const k=count++*stride
    data[k+start]=length
    data[k+east]=x;data[k+south]=z
    data[k+alongX]=dx/l;data[k+alongZ]=dz/l
    data[k+yaw]=Math.atan2(dx,dz)
    length+=l
  }
  const segments=count*stride===data.length?data:data.subarray(0,count*stride)
  let cursor=0
  function at(d,out={}){
    // Braking probes alternate between two axles a few segments apart.
    // Walk nearby starts, then bisect on a jump or a wrap around the route.
    let steps=0
    if(d<segments[cursor+start]){
      while(cursor&&d<segments[cursor+start]&&steps++<6)cursor-=stride
    }else{
      while(cursor+stride<segments.length&&d>=segments[cursor+stride+start]&&steps++<6)cursor+=stride
    }
    if(d<segments[cursor+start]||cursor+stride<segments.length&&d>=segments[cursor+stride+start]){
      let lo=0,hi=count
      while(hi-lo>1){
        const mid=(lo+hi)>>>1
        if(segments[mid*stride+start]<=d)lo=mid
        else hi=mid
      }
      cursor=lo*stride
    }
    d-=segments[cursor+start]
    out.x=segments[cursor+east]+d*segments[cursor+alongX]
    out.z=segments[cursor+south]+d*segments[cursor+alongZ]
    out.heading=segments[cursor+yaw]
    return out
  }
  return {length,at,left,right,top,bottom,segments}
}
