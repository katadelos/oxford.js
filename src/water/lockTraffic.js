// A boat reserves one chamber from its approach until its stern clears
// the gate. Manual and unattended lock working use the same interlocks.
// Timings are compressed. The change of head slows the paddle flow as
// the two surfaces approach one another.
import {halfLength} from '../survey/lockSites.js'

const berth=-1.18,clear=halfLength+10.6+3.1
const halfChord=8.7,passingOffset=1.22
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
export class Chamber{
  constructor(site,distance){
    this.site=site
    this.distance=distance
    this.level=1
    this.gates=[0,0]
    this.paddles=[0,0]
    this.wait=0
  }
  get water(){
    return this.site.low+(this.site.high-this.site.low)*this.level
  }
  get entry(){return this.boat.direction>0?0:1}
  get passage(){
    return this.boat&&(this.departing||!this.inside&&this.gates[this.entry]===1)
  }
  // 0 and 1 toggle the head and tail gates. 2 and 3 wind the upstream
  // and downstream paddles respectively. Shut paddles at equal water.
  blocked(action){
    if(this.motion)return 'Wait for the gear to stop'
    if(this.passage)return 'Wait for the boat to clear the gate'
    if(action>=2){
      if(this.gates[0]||this.gates[1])return 'Close the gate first'
      if(this.level===3-action)return action===2?'Already full':'Already empty'
    }else if(this.level!==1-action)return action?'Empty the chamber first':'Fill the chamber first'
  }
  start(action){
    const reason=this.blocked(action)
    if(reason)return reason
    const open=action<2&&!this.gates[action]
    const duration=action<2?2.2:5+3*(this.site.high-this.site.low)
    this.motion={action,open,duration,time:0}
  }
  next(){
    if(this.motion||this.passage)return
    if(!this.boat){
      if(this.gates[0])return 0
      if(this.gates[1])return 1
      return
    }
    const gate=this.inside?1-this.entry:this.entry
    if(this.gates[1-gate])return 1-gate
    if(this.level!==1-gate)return gate+2
    if(!this.gates[gate])return gate
  }
  update(dt){
    if(this.motion){
      const m=this.motion,i=m.action
      m.time+=dt
      const t=Math.min(1,m.time/m.duration)
      if(i<2){
        const sweep=t*t*(3-2*t)
        this.gates[i]=m.open?sweep:1-sweep
      }else{
        const flow=clamp((t-.08)/.84,0,1)
        this.paddles[i-2]=Math.min(1,t*9,(1-t)*9)
        const remaining=(1-flow)**2
        this.level=i===2?1-remaining:remaining
      }
      if(t===1){
        this.motion=null
        this.wait=1
      }
    }
    if(this.inside&&this.gates[1-this.entry]===1)this.departing=true
    this.wait-=dt
    if(!this.manual&&this.wait<=0){
      const action=this.next()
      if(action!==undefined)this.start(action)
    }
  }
  admit(boat,inside=false){
    this.boat=boat
    this.inside=inside
    this.departing=false
    if(inside){
      boat.s=this.distance+berth
      this.level=1-this.entry
      this.wait=7
    }
  }
  limit(boat){
    const delta=(this.distance-boat.s)*boat.direction
    if(!this.boat&&delta>0&&delta<62)this.admit(boat)
    if(this.boat!==boat)return delta>0?Math.max(0,delta-56):Infinity
    if(this.departing){
      if(delta<=-clear){
        this.boat=null
        this.inside=this.departing=false
      }
      return Infinity
    }
    if(this.inside)return 0
    if(!this.gates[this.entry]||this.gates[this.entry]<1)return Math.max(0,delta-clear)
    const left=delta+berth*boat.direction
    if(left<.001){
      this.inside=true
      this.wait=1
      return 0
    }
    return left
  }
}

// A route is a sequence of pounds in downstream order. Use distance
// along the chart, not the number of survey vertices, as the speed axis.
export function route(pounds,sites,level){
  const line=[],locks=[],boats=[]
  let length=0
  for(const [i,points] of pounds.entries()){
    for(const [a,b,width=10] of points){
      const p=line.at(-1)
      const d=p?Math.hypot(p.a-a,p.b-b):0
      if(p&&d<.001)continue
      length+=d
      line.push({a,b,width,s:length})
    }
    if(sites[i])locks.push(new Chamber(sites[i],length+halfLength))
  }
  function at(s){
    let lo=0,hi=line.length-1
    while(hi-lo>1){
      const mid=(lo+hi)>>1
      if(s<line[mid].s)hi=mid
      else lo=mid
    }
    const p=line[lo],q=line[hi],t=clamp((s-p.s)/(q.s-p.s),0,1)
    return {a:p.a+(q.a-p.a)*t,b:p.b+(q.b-p.b)*t,width:p.width+(q.width-p.width)*t}
  }
  // Bound each 128 m stretch in survey space. The midpoint of the bow
  // and stern samples lies inside the same circle as both ends. At a
  // lock include the rigid axis as well as the bend into the pound.
  const span=128,stretches=[]
  for(let start=0;start<length;start+=span){
    const mid=start+span/2,{a,b}=at(mid)
    let radius=span/2+halfChord
    for(const lock of locks)if(Math.abs(lock.distance-mid)<=span/2+clear)
      radius=Math.max(radius,Math.hypot(lock.site.a-a,lock.site.b-b)+clear)
    stretches.push({a,b,radius:radius+passingOffset})
  }
  function near(boat,a,b,reach){
    const p=stretches[Math.floor(boat.s/span)]
    return (a-p.a)**2+(b-p.b)**2<=(reach+p.radius)**2
  }
  function add(s,direction){
    const boat={s,direction,pace:1.57+.16*Math.sin(boats.length*4),speed:0,side:0,wait:0}
    boats.push(boat)
    return boat
  }
  function position(boat){
    const {s,direction}=boat
    const fore=at(s+halfChord),aft=at(s-halfChord)
    let angle=Math.atan2(fore.b-aft.b,fore.a-aft.a)
    let a=(fore.a+aft.a)/2,b=(fore.b+aft.b)/2,y=level
    for(const lock of locks){
      const d=s-lock.distance,p=lock.site
      if(Math.abs(d)<clear){
        // Project onto one rigid axis until both ends are clear. Blend
        // into the curved channel outside the mouth of the chamber.
        const t=clamp((clear-Math.abs(d))/4,0,1)
        a+=(p.a+d*Math.cos(p.angle)-a)*t
        b+=(p.b+d*Math.sin(p.angle)-b)*t
        const turn=p.angle-angle
        angle+=Math.atan2(Math.sin(turn),Math.cos(turn))*t
        y=lock.boat===boat&&(lock.inside||lock.passage)?lock.water:d>0?p.low:p.high
        break
      }
      if(d>0)y=p.low
    }
    return {a:a-Math.sin(angle)*boat.side,b:b+Math.cos(angle)*boat.side,y,angle:angle+(direction<0?Math.PI:0)}
  }
  function update(dt){
    for(const lock of locks)lock.update(dt)
    for(const boat of boats){
      if(boat.wait>0){
        boat.wait-=dt
        if(boat.wait<=0)boat.direction*=-1
        continue
      }
      const {s,direction}=boat
      const end=(direction>0?length-s:s)-12
      let left=end,passing=0,pace=boat.pace
      for(const lock of locks){
        left=Math.min(left,lock.limit(boat))
        if(Math.abs(lock.distance-s)<34)pace=1.12
      }
      for(const other of boats){
        if(boat===other)continue
        const d=(other.s-s)*direction
        if(direction===other.direction){
          if(d>0)left=Math.min(left,Math.max(0,d-28))
        }else if(Math.abs(d)<57){
          passing=Math.max(passing,clamp((57-Math.abs(d))/30,0,1))
        }
      }
      const room=passing?Math.min(at(s-9).width,at(s).width,at(s+9).width)/2-1.1:0
      const side=direction*passing*clamp(room,0,passingOffset)
      boat.side+=clamp(side-boat.side,-.45*dt,.45*dt)
      const speed=Math.min(pace,Math.sqrt(1.4*left))
      boat.speed+=clamp(speed-boat.speed,-.7*dt,.35*dt)
      boat.s+=direction*Math.min(left,boat.speed*dt)
      if(left<.001)boat.speed=0
      // Lay over at the end wharf between outward and return journeys.
      if(end<.001)boat.wait=32
    }
  }
  return {length,line,locks,boats,add,position,near,update}
}
