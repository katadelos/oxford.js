import {doorAccess} from './doorAccess.js'
import {corridor} from './routes.js'
import {uses} from './walks.js'
import {timetable} from '../rail/timetable.js'

// An opening is a destination for an errand. A door type suggests a use,
// never an attribution to a named shopkeeper or household.
const use=door=>door.kind==='glazed'?'shopping':door.kind==='boarded'?'service':'home'
const roll=(a,b)=>((Math.imul(a+7,1597334677)^Math.imul(b+19,3812015801))>>>0)/4294967296
export function errands([vertices,edges],doors,paved,clear,air){
  const nodes=[],resolve=import.meta.prebuilt?null:doorAccess([vertices,edges],clear)
  // Both directions share the measured length, cost and exposure. Keep
  // only the link to the next departure and the bookings per direction.
  const links=edges.length/3,next=new Int32Array(links*2),booked=new Int32Array(links*2)
  const lengths=new Float64Array(links),costs=new Float64Array(links)
  const noDoors=[]
  function neighbour(e){return nodes[edges[3*(e>>1)+1-(e&1)]]}
  class Junction{
    constructor(i){
      this.id=i/6
      this.x=vertices[i];this.z=vertices[i+1];this.width=vertices[i+2]
      this.kind=uses[vertices[i+3]];this.groups=vertices[i+4];this.demand=vertices[i+5]
      this.first=-1;this.doors=noDoors
      this.generation=this.expected=this.calls=0
      this.cost=this.length=0;this.from=null;this.arrival=-1
    }
    // Local wildlife and the survey inspect just a few streets at once.
    get edges(){
      const list=[]
      for(let e=this.first;e>=0;e=next[e])
        list.push({to:neighbour(e),d:lengths[e>>1],exposed:edges[3*(e>>1)+2]})
      return list
    }
  }
  for(let i=0;i<vertices.length;i+=6)nodes.push(new Junction(i))
  // Prepend in reverse order to preserve the survey's tie breaking.
  for(let k=links-1;k>=0;k--){
    const i=3*k,e=2*k,a=nodes[edges[i]],b=nodes[edges[i+1]]
    const d=lengths[k]=Math.hypot(a.x-b.x,a.z-b.z)
    costs[k]=d*(1+.09/Math.max(.3,a.width+b.width))+edges[i+2]*.64
    if(Math.min(a.width||Infinity,b.width||Infinity)>=1.15)booked[e]=booked[e+1]=-1
    next[e+1]=b.first;b.first=e+1
    next[e]=a.first;a.first=e
  }
  function add(doors){
    for(const door of doors){
      if(door.walkThrough)continue
      const id=import.meta.prebuilt?door.accessId:resolve(door.x,door.z,door.nx,door.nz)
      if(id===-1)continue
      const access=nodes[id]
      if(access.doors===noDoors)access.doors=[]
      access.doors.push(door)
      door.access=access
    }
  }
  function remove(entries){
    for(const door of entries){
      if(!door.access)continue
      const list=door.access.doors,at=list.indexOf(door)
      if(at>=0)list.splice(at,1)
      door.access=null
    }
  }
  add(doors)

  // One bounded shortest-path tree per departure. Weight possible calls
  // by purpose, distance, time of day and the side just approached.
  // A cul-de-sac really does require leaving by the same mouth.
  let generation=0
  const queue=[]
  function plan(start,intent,seed,previous,goal,size=1){
    generation++
    const wet=air.wetness.value||air.snow.value
    const range=goal?400:75+roll(seed,start.id)*155
    let best=-Infinity,last,door
    let count=1
    start.cost=start.length=0;start.from=null;start.generation=generation
    queue[0]=start
    while(count){
      let j=0,least=queue[0].cost
      for(let i=1;i<count;i++){
        const cost=queue[i].cost
        if(cost<least){least=cost;j=i}
      }
      const q=queue[j]
      queue[j]=queue[--count]
      if(q===goal){last=q;break}
      if(!goal&&q.length>.8&&q.kind&&q.width>0){
        let target=q.doors[0]
        if(q.doors.length>1)for(let k=0;k<q.doors.length;k++){
          const d=q.doors[k]
          if(use(d)===intent){target=d;break}
        }
        const purpose=target?use(target):q.kind
        const match=purpose===intent||intent==='lecture'&&q.kind==='college'||
          intent==='meal'&&purpose==='shopping'||intent==='errand'&&purpose==='service'
        const shelter=wet&&(q.kind==='shopping'||target?.kind==='glazed')
        const score=Math.min(range,q.length)-.35*Math.abs(range-q.length)-(q.length<=8?130:0)+(shelter?12:0)+
          (match?66:target?28:0)+roll(q.id,seed)*35-(q.width<.4?24:0)-.45*(q.cost-q.length)-18*q.calls
        if(score>best){best=score;last=q;door=target}
      }
      for(let e=q.first;e>=0;e=next[e]){
        const k=e>>1
        // Estimate demand at departure only. Once under way, nobody
        // abandons a street because another party chose it too.
        // Every penalty is nonnegative. Skip a beaten approach before
        // pricing crowding, opposing traffic and the weather.
        const t=neighbour(e),base=least+costs[k],seen=t.generation===generation
        if(base>range+26||seen&&t.cost<=base)continue
        const busy=goal?0:Math.max(0,(t.expected+size)/(1+2*t.width)-1)
        // In a one-person entrance, meeting a party coming out can mean
        // waiting for the whole file. Prefer a wider approach when one
        // exists, while still allowing a visit to the yard itself.
        const wait=booked[e]>=0&&!goal?Math.min(22,booked[e^1]*5+(size-1)*3):0
        const cost=base+lengths[k]*Math.min(.68,.072*busy)+wait+(wet?.48*edges[3*k+2]:0)+
          (q===start&&t===previous&&next[q.first]>=0?40:0)
        if(cost>range+26||seen&&t.cost<=cost)continue
        if(!seen)queue[count++]=t
        t.cost=cost;t.from=q;t.arrival=e;t.length=q.length+lengths[k];t.generation=generation
      }
    }
    if(!last)return
    const via=[],passages=[]
    for(let q=last;q;q=q.from){
      via.push(q)
      if(q.from&&booked[q.arrival]>=0)passages.push(q.arrival)
    }
    const route=corridor(via.reverse(),paved,start.kind,door?use(door):last.kind)
    route.end=last;route.approach=last.from;route.door=door
    if(!goal){
      for(const node of via)node.expected+=size
      for(const e of passages)booked[e]+=size
      last.calls++
      route.release=()=>{
        for(const node of via)node.expected-=size
        for(const e of passages)booked[e]-=size
        last.calls--
      }
    }
    return route
  }

  function populate(people,person){
    for(const q of nodes){
      if(q.first<0||!q.demand)continue
      const demand=q.demand/27+q.doors.reduce((n,d)=>n+(use(d)==='shopping'?.33:.095),0)
      const n=Math.floor(demand+roll(q.id,173))
      for(let i=0;i<n;){
        const id=people.length,r=roll(id,q.id),seed=(id+1)*197
        const size=q.groups&&r<.24?(r<.048?3:2):1
        const party=size>1?{id,size,file:0,reverse:1,check:0,squeeze:0}:null
        const purpose=q.kind==='college'?'college':q.kind==='shopping'?'shopping':
          q.kind==='station'?'service':size>1?'promenade':['shopping','service','promenade','home'][id%4]
        const trip=plan(q,purpose,seed,null,null,size)
        if(!trip)break
        const along=trip.length*(.03+.92*roll(q.id,id))
        for(let k=0;k<size;k++){
          const p=person(q.x,q.z,0,false,trip,false,party)
          p.purpose=purpose;p.along=along;p.direction=1
          p.departures=1
        }
        i+=size
      }
    }
  }
  function depart(p){
    const next=plan(p.route.end,p.intent??p.purpose,p.seed+(++p.departures)*103,p.route.approach,null,p.party?.size)
    if(next)p.route.release?.()
    return next
  }
  function arrival([x,z],[u,v]){
    function closest(x,z,kind){
      let dist=11,node
      // Four forecourt endpoints at population time. The city-wide
      // door index belongs to the compiler.
      for(const q of nodes){
        if(Math.abs(q.x-x)>=dist||Math.abs(q.z-z)>=dist||q.kind!==kind||q.first<0)continue
        const r=Math.hypot(q.x-x,q.z-z)
        if(r<dist){dist=r;node=q}
      }
      return node
    }
    const start=closest(x,z,'station'),end=closest(u,v,'street')
    if(start&&end)return plan(start,'arrival',0,null,end)
  }
  return {populate,depart,add,remove,nodes,arrival}
}

// Small parties leave the forecourt a few seconds apart after a scheduled
// Oxford arrival. A timetable jump does not reset anybody already walking.
const arrivals=timetable.filter(t=>t.origin==='Oxford')
export function stationFlow(passengers,callCab){
  let last
  return (clock,time)=>{
    for(const train of arrivals){
      const since=((clock-train.phase)%train.period+train.period)%train.period
      if(since>15||last===train)continue
      last=train
      callCab()
      let slot=0
      for(const p of passengers){
        if(p.release!==undefined&&!p.finished)continue
        p.release=time+3+slot*2.4
        p.restUntil=0;p.along=0;p.finished=false;p.seenAt=undefined;p.speed=1;p.target=1
        if(++slot===6)break
      }
    }
  }
}


// Daylight is selected by the viewer. Change the purpose and urgency
// at the next neighbourhood update without moving anyone to a new street.
export function routine(p,day){
  if(!p.purpose||p.purpose==='arrival'||p.slot||p.daypart===day)return
  p.daypart=day
  const evening=day==='Sunset'||day==='Twilight'
  const morning=day==='Morning'
  p.intent=day==='Night'?'home':evening?p.party?'promenade':'home':
    p.purpose==='college'?day==='Midday'?'meal':'lecture':
    p.purpose==='service'&&morning?'errand':p.purpose
  p.urgency=p.intent==='lecture'||p.intent==='errand'?1.08:
    p.intent==='promenade'&&evening?.86:p.intent==='home'?1.05:1
}
