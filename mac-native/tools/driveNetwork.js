import {eachOutline} from '../../src/survey/plan.js'
import {world} from '../../src/survey/southRoads.js'
import {motorRoads} from '../../src/activity/cabRoads.js'

// Town cabs use the continuous network from Carfax. A car can start on a
// narrower drive or in an outlying village with no route back to Oxford.
export function driveNetwork(){
  const {edges}=motorRoads(),nodes=new Map(),links=new Map()
  const data=[edges.length,0]
  for(const [i,e] of edges.entries()){
    const {a,b,first,last,cost,length,width}=e
    for(const p of [a,b])if(!nodes.has(p))nodes.set(p,nodes.size)
    links.set(e,i)
    data.push(nodes.get(a),nodes.get(b),first,last,cost,length,width)
  }
  // The original link order resolves ties at junctions.
  for(const p of nodes.keys())data.push(p.x,p.z,p.links.length,...p.links.map(e=>links.get(e)))
  // The chauffeur allows full throttle away from town only if there is
  // no plot within the approach. Do this after the atlas loads outlines.
  data[1]=data.length
  const [cx,cz]=world(336,326)
  eachOutline(shape=>{
    let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity
    for(const [x,z] of shape){
      l=Math.min(l,x-40); t=Math.min(t,z-40)
      r=Math.max(r,x+40); b=Math.max(b,z+40)
    }
    if(shape.length&&Math.hypot(Math.max(cx-l,r-cx),Math.max(cz-t,b-cz))>=2400)data.push(l,t,r,b)
  })
  return new Float64Array(data)
}
