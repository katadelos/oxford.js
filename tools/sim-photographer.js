import {world} from '../src/survey/southRoads.js'
import {stations} from '../src/activity/taunt.js'
import {mm,survey} from './sim-survey.js'

// Link all three tripod sites by the same surveyed links used by walkers.
// Keep the few steps between tripod and path in the trip mileage.
export function photographersRound({plots,elevation,streetClear}){
  const [vertices,edges]=plots.index.walks,nodes=[]
  for(let i=0;i<vertices.length;i+=6)
    nodes.push({x:vertices[i],z:vertices[i+1],links:[]})
  for(let i=0;i<edges.length;i+=3){
    const a=nodes[edges[i]],b=nodes[edges[i+1]]
    a.links.push(b);b.links.push(a)
  }
  const sites=stations.map(([point,subject,pitch])=>{
    const [x,z]=world(...point),[a,b]=world(...subject)
    const distance=p=>(p.x-x)**2+(p.z-z)**2
    // A revised paving edge can leave an old tripod point on a wall.
    // Pick the nearest open station with both feet and camera on the walk.
    const candidates=nodes.filter(p=>p.links.length&&distance(p)<20**2)
      .sort((a,b)=>distance(a)-distance(b))
    for(const node of candidates){
      const steps=Math.max(1,Math.ceil(Math.sqrt(distance(node))*4))
      for(let i=steps;i>=0;i--){
        const u=node.x+(x-node.x)*i/steps,v=node.z+(z-node.z)*i/steps
        const yaw=Math.atan2(a-u,b-v)
        if(!streetClear(u,v)||!streetClear(u+.68*Math.sin(yaw),v+.68*Math.cos(yaw)))continue
        let open=true
        for(let j=0;j<i;j++)if(!streetClear(node.x+(x-node.x)*j/steps,node.z+(z-node.z)*j/steps))open=false
        if(open)return {x:u,z:v,node,yaw,pitch}
      }
    }
    throw Error('No walking approach to tripod at '+point)
  })
  const points=[],lengths=[],stops=[]
  plots.tripods=sites.map(({x,z,yaw,pitch})=>({x,z,yaw,pitch}))
  let at=0,time=0
  function step({x,z}){
    const [a,b]=survey(x,z),last=points.at(-1)
    if(last){
      const d=Math.round(Math.hypot(a-last[0],b-last[1]))
      if(!d)return
      at+=d
    }
    points.push([a,b,mm(elevation(x,z))])
    lengths.push(at)
  }
  for(const [i,from] of sites.entries()){
    const to=sites[(i+1)%sites.length]
    const queue=[from.node],previous=new Map([[from.node,null]])
    for(let k=0;k<queue.length&&!previous.has(to.node);k++){
      const p=queue[k]
      for(const q of p.links)if(!previous.has(q)){
        previous.set(q,p)
        queue.push(q)
      }
    }
    if(!previous.has(to.node))throw Error('Disconnected photographer stations '+i)
    step(from)
    const stop={at,name:String(i),wait:90*60,arrive:time,depart:time+90*60}
    stops.push(stop)
    const path=[]
    for(let p=to.node;p;p=previous.get(p))path.push(p)
    for(const p of path.reverse())step(p)
    step(to)
    time=stop.depart+Math.round((at-stop.at)*60/1200)
  }
  return {kind:'photographer',name:'Henry Taunt',points,lengths,stops,period:time,speed:1200}
}
