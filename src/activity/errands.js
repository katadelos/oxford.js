import {spatialIndex} from '../core/spatial.js'
import {path,pavement} from './routes.js'
import {timetable} from '../rail/timetable.js'

// Stitch surveyed routes where their walking surfaces meet. Index points
// along a street too, since a college gate seldom lies at the street end.
export function errands(mesh,free,paved,kerb){
  const walks=new Map(),links=spatialIndex(16)
  function add(route,points,kind){
    const line=path(points)
    const walk={line,kind,points}
    walks.set(route,walk)
    const n=Math.ceil(line.length/6)
    for(let i=0;i<=n;i++){
      const d=line.length*i/n,{x,z}=line.at(d)
      links.add({x,z,d,walk},x-9,z-9,x+9,z+9)
    }
  }

  function extend(walk,reverse,purpose){
    const points=reverse?walk.points.slice().reverse():walk.points
    const [x,z]=points.at(-1),[u,v]=points.at(-2)
    const options=[]
    for(const q of links.at(x,z)??[]){
      if(q.walk===walk)continue
      const dist=Math.hypot(q.x-x,q.z-z)
      if(dist>9)continue
      const {line,kind}=q.walk
      for(const sign of [-1,1]){
        const reach=sign>0?line.length-q.d:q.d
        if(reach<20)continue
        const end=line.at(q.d+sign*Math.min(reach,16))
        const dot=((end.x-x)*(x-u)+(end.z-z)*(z-v))/Math.max(.01,Math.hypot(x-u,z-v))
        if(dot< -5)continue
        const score=dist-.21*dot-(kind===purpose?6:0)
        options.push({q,sign,score})
      }
    }
    options.sort((a,b)=>a.score-b.score)
    for(const {q,sign} of options.slice(0,2)){
      const join=mesh.connect(x,z,q.x,q.z)
      if(!join)continue
      const {line,kind}=q.walk
      const length=Math.min(180,sign>0?line.length-q.d:q.d)
      const trip=[...points,...join.slice(1)]
      const count=Math.ceil(length/3)
      for(let i=1;i<=count;i++){
        const at=line.at(q.d+sign*length*i/count)
        trip.push([at.x,at.z])
      }
      const route=pavement(trip,free,paved,kerb)
      route.destination=kind
      route.origin=walk.kind
      return route
    }
  }
  function assign(people){
    for(const p of people){
      if(!p.route||p.slot)continue
      const walk=walks.get(p.route)
      if(!walk)continue
      p.purpose=p.scholar||walk.kind==='college'?'college':p.casework?'delivery':p.party?'promenade':
        ['shopping','service','promenade','shopping'][p.id%4]
      if(p.id%6!==1&&walk.kind==='street')continue
      const reverse=walk.kind==='college'||walk.kind==='station'||p.id%3===0
      const key=reverse?'inward':'outward'
      if(walk[key]===undefined)walk[key]=extend(walk,reverse,p.purpose)??null
      const trip=walk[key]
      if(!trip)continue
      const scale=(trip.length-2)/(p.route.length-2)
      for(let i=0;i<(p.party?.size??1);i++){
        const q=people[p.id+i]
        q.route=trip
        q.offset*=scale
      }
    }
    walks.clear()
    mesh.clear()
  }
  return {add,assign}
}

// Small parties leave the forecourt a few seconds apart after a scheduled
// Oxford arrival. A timetable jump does not reset anybody already walking.
const arrivals=timetable.filter(t=>t.origin==='Oxford')
export function stationFlow(passengers){
  let last
  return (clock,time)=>{
    for(const train of arrivals){
      const since=((clock-train.phase)%train.period+train.period)%train.period
      if(since>15||last===train)continue
      last=train
      let slot=0
      for(const p of passengers){
        if(p.release!==undefined&&time-p.delay<p.release+p.duration)continue
        p.release=time+3+slot*2.4
        p.delay=0;p.speed=1;p.target=1
        if(++slot===6)break
      }
    }
  }
}


// Daylight is selected by the viewer. Change the purpose and urgency
// at the next neighbourhood update without moving anyone to a new street.
export function routine(p,day){
  if(!p.purpose||p.purpose==='arrival'||p.slot)return
  const evening=day==='Sunset'||day==='Twilight'
  const morning=day==='Morning'
  p.intent=day==='Night'?'home':evening?p.party?'promenade':'home':
    p.purpose==='college'?day==='Midday'?'meal':'lecture':
    p.purpose==='service'&&morning?'errand':p.purpose
  p.urgency=p.intent==='lecture'||p.intent==='errand'?1.08:
    p.intent==='promenade'&&evening?.86:p.intent==='home'?1.05:1
}
