import * as T from 'three'
import {figures} from './figures.js'
import {character,carrier,coachman} from './people/palette.js'
import * as rig from './people/rig.js'

const {PI}=Math
const {smoothstep,lerp}=T.MathUtils
const tending={
  lead:rig.holdHorse,hold:rig.holdHorse,brush:rig.rubDown,feed:rig.offerPail,
  tugs:rig.buckle,traces:rig.hookTrace,girth:rig.bellyBand,reins:rig.gatherReins,
  raise:rig.liftShaft,walk:rig.idle,inspect:rig.inspect,step:rig.idle
}
const station=new T.Matrix4(),identity=new T.Matrix4(),frame=new T.Matrix4()
const point=new T.Vector3(),last=new T.Vector3(),middle=new T.Vector3(),end=new T.Vector3()
const size=new T.Vector3()

export function stableHands(batches,crowd,elevation,articulation){
  const {part,rod}=figures(batches,identity)
  const grips=[-1,1].map((s,i)=>crowd.attachment(rig.forearm+i,rig.palm(s)))
  const [right,left]=grips.map(g=>g.point)
  const people=new WeakMap()
  // Run the hemp line through both hands. The droop increases as the
  // head comes down. Leave a loose bight outside the leading leg.
  function rope(a,b,sag,n=7){
    last.copy(a)
    for(let i=1;i<=n;i++){
      const u=i/n
      point.lerpVectors(a,b,u)
      point.y-=4*u*(1-u)*sag
      rod(0xa48960,last.x,last.y,last.z,point.x,point.y,point.z,.009)
      last.copy(point)
    }
  }
  const lead={}
  function line(ring,time){
    if(!articulation.lead(lead,ring.distanceTo(right),time))return
    rope(ring,right,lead.slack)
    rope(right,left,lead.between)
    middle.set(.248,.975,.278).applyMatrix4(frame)
    end.copy(middle)
    end.y-=lead.drop
    rope(left,middle,lead.bight,10)
    rope(middle,end,.016,2)
  }
  function brush(){
    frame.setPosition(right)
    // Horsehair, beech back and leather hand strap.
    part(frame,0,0x533825,0,0,.054,.112,.051,.038)
    part(frame,0,0xbc8348,0,0,.026,.109,.053,.016)
    part(frame,3,0x54311f,0,0,-.026,.049,.084,.015)
    for(const k of [-1,1])part(frame,3,0x54311f,0,k*.038,-.002,.049,.009,.052)
  }
  function pail(){
    frame.setPosition(middle.lerpVectors(left,right,.5))
    part(frame,2,0x865331,0,-.152,0,.169,.284,.169,PI)
    for(const h of [-.043,-.266])part(frame,1,0x49433a,0,h,0,.18+.285*h,.023,.18+.285*h)
    part(frame,1,0xac834b,0,-.01,0,.157,.009,.157)
    part(frame,1,0x584937,0,-.006,0,.177,.012,.177)
    part(frame,0,0xc8a260,0,.001,0,.158,.028,.158)
  }
  // The driver boards from the off side behind the wheel. Climb the
  // irons first, then turn across the tread and settle onto the box.
  function climb(p,cab,t,time){
    const up=smoothstep(t,.024,.742),turn=smoothstep(t,.614,.884),sit=smoothstep(t,.762,.995)
    const reach=smoothstep(t,.024,.35),over=smoothstep(t,.531,.755)
    station.makeRotationY(PI-PI/2*turn)
      .setPosition(-1.04+.347*over-.43*sit,1.654*up+.0315*sit+.073*(over-sit),
        .99-.106*reach-.177*up-.707*turn)
    p.clip=rig.climbBox
    p.cycle=up*2+.25
    p.rest=t<.4?rig.idle:rig.rank
    p.restCycle=time*(.095+.005*(p.id%7))+p.phase
    p.weight=smoothstep(t,0,.142)-sit
    p.sit=sit
    crowd.mounted(p,cab,station)
  }
  function groom(worker,horse,time,shade,cab){
    let p=people.get(worker)
    if(!p){
      p=character(worker.id,worker.role==='driver'?coachman:carrier)
      if(worker.driver)p.style=worker.driver.style
      people.set(worker,p)
    }
    const {action,x,z,heading,distance}=worker
    if(action==='climb')return climb(p,cab,worker.progress,time)
    const leading=action==='lead'||action==='hold'
    const y=elevation(x,z)
    frame.makeRotationY(heading).setPosition(x,y,z)
    p.rest=tending[action]
    p.clip=leading?rig.leadHorse:action==='feed'?rig.carry:rig.walk
    p.cycle=distance/(2*rig.stepLength[p.clip])
    p.weight=action==='walk'?smoothstep(worker.pace,0,.49):worker.moving
    p.sit=0
    p.look=leading?-.241:0
    const rate=action==='brush'?.89:leading?.159:action==='feed'?.125:action==='inspect'?.117:.49
    const lift=worker.lift??horse?.lift
    p.restCycle=action==='raise'?(lift<0?(1+lift)/6:1/6+lift/3):time*rate+p.phase
    crowd.mounted(p,identity,frame,grips)
    if(p.distance>52)return
    shade(x,y,z,.438,.527,heading)
    if(leading&&horse?.lead&&!horse.away&&!horse.tie)
      line(horse.lead,time)
    if(action==='brush')brush()
    if(action==='feed')pail()
  }

  // West of the Oxford rank, walk alongside the file and wait beside
  // the wheel. The first fare steps across to the far end of the seat.
  // On the return the opposite doorside leads, so no one changes seats.
  function party(id){
    const riders=[]
    for(const lady of [true,false]){
      let p
      do p=character(id++)
      while(p.lady!==lady||p.scholar)
      p.scale=lady?.881:.891
      riders.push(p)
    }
    const porter=character(id+100,carrier)
    porter.scale=.946
    return [...riders,porter]
  }
  function alongside(p,cab,x,z,yaw,travel,pace,time,shade){
    point.set(x,0,z).applyMatrix4(cab)
    const y=elevation(point.x,point.z)
    const angle=Math.atan2(cab.elements[8],cab.elements[0])+yaw
    station.makeRotationY(angle).scale(size.set(p.build*p.scale,p.scale,p.scale))
      .setPosition(point.x,y,point.z)
    p.clip=p.lady?rig.dress:rig.walk
    p.cycle=travel/(2*p.scale*rig.stepLength[p.clip])
    p.weight=pace
    p.rest=rig.idle
    p.restCycle=time*.19+p.phase
    p.sit=0
    crowd.mounted(p,identity,station)
    if(p.distance<52)shade(point.x,y,point.z,.42,.54,angle)
  }
  function board(p,cab,t,side,seat,time){
    const across=smoothstep(t,.411,.71),turn=smoothstep(t,.68,.889),sit=smoothstep(t,.799,.999)
    const up=Math.min(1,t/.506),step=rig.cabStep(up)
    const yaw=PI/2+side*(PI/2+PI*across/2+PI*turn)
    const x=1.43-.906*across-.236*turn-.432*sit
    const y=step.y+.151*across+.015*sit
    const z=lerp(side*step.z,seat,across)
    station.makeRotationY(yaw).scale(size.set(p.build*p.scale,p.scale,p.scale)).setPosition(x,y,z)
    // Crouch beneath the hood and turn in the doorway. The seated
    // feet stay on the footwell as the skirts open over the knees.
    p.clip=t<.175?rig.idle:rig.stoop
    p.cycle=t
    p.sit=sit
    p.weight=1-smoothstep(t,0,.163)+smoothstep(t,.383,.544)-sit
    p.rest=t<.55?rig.boardCab:rig.seated
    p.restCycle=t<.55?up*.9999:time*.144+p.phase
    crowd.mounted(p,cab,station)
  }
  function fare(passenger,cab,time,shade){
    let group=people.get(passenger)
    if(!group)people.set(passenger,group=party(passenger.id))
    const {board:t,side=1}=passenger
    const pass=.484
    if(side===1&&t<.994){
      // The porter presents the case by the handle, then doubles back
      // on the outside of the party without entering the moving lane.
      const porter=group[2],u=Math.min(t/.427,1),leave=smoothstep(t,.55,.994)
      const turn=smoothstep(t,.366,.464),away=smoothstep(t,.539,.643)
      porter.casework=t<pass
      alongside(porter,cab,-4.46+4.835*u-5.31*leave,2.315-.217*u+.205*leave,
        PI/2+.798*turn+2.31*away,4.84*u+5.318*leave,
        1-smoothstep(t,.39,.45)+smoothstep(t,.54,.619),time,shade)
    }
    for(let i=0;i<2;i++){
      const p=group[i],second=side>0?i:1-i
      const start=second?.731:.47
      p.casework=i===1&&(side<0||t>=pass)
      if(t>=start){
        board(p,cab,Math.min(1,(t-start)/.234),side,i?.255:-.255,time)
        continue
      }
      const u=Math.min(1,t/.424),wait=second?smoothstep(t,.582,.727):smoothstep(t,.342,.465)
      const x=-4.51-.782*second+(5.605-.262*second)*u+(.335+1.044*second)*wait
      const z=side*(1.624-.515*wait)
      const receive=second&&side>0?smoothstep(t,.36,.443)-smoothstep(t,.502,.609):0
      const heading=side<0?-PI/2*(1-smoothstep(t,start-.072,start)):PI/2+PI/2*wait-2.4*receive
      const pace=second?1-smoothstep(t,.389,.438)+smoothstep(t,.574,.637)-smoothstep(t,.679,.73):
        1-smoothstep(t,.413,.47)
      alongside(p,cab,x,z,heading,side*((5.605-.262*second)*u+(.651+.853*second)*wait),pace,time,shade)
    }
  }
  return {groom,fare}
}
