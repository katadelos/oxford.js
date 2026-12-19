import {loadOutlines} from '../core/districts.js'
import {MathUtils,Vector3} from 'three'
import {outlines} from '../survey/plan.js'
import {nearbyStreets} from './routes.js'
import {angle} from '../survey/southRoads.js'
import {deckHeight,topSpeed} from './aerialScrew.js'

const {clamp,lerp,smoothstep,randFloat}=MathUtils

// Sample the actual plots around the walker, including later-loaded districts.
function inspection(eye,roof,ground){
  const plots=[]
  for(const corners of outlines){
    const [a,b]=corners[0]
    if(Math.abs(a-eye.x)>120||Math.abs(b-eye.z)>120)continue
    let x=0,z=0
    for(const [u,v] of corners){x+=u;z+=v}
    x/=corners.length;z/=corners.length
    if(Math.hypot(x-eye.x,z-eye.z)<65)plots.push({x,z,corners})
  }
  while(plots.length){
    const [{x,z,corners}]=plots.splice(Math.floor(Math.random()*plots.length),1)
    const base=ground(x,z),height=roof(x,z,0)-base
    if(height<2.4)continue
    const radius=clamp(Math.max(...corners.map(([u,v])=>Math.hypot(u-x,v-z)))+6,10,32)
    const start=Math.atan2(eye.z-z,eye.x-x)-Math.PI
    const arc=2*Math.PI*radius
    // Enter and leave on the tangent. Face the building during the circuit.
    return {length:360+arc,sample(d){
      const along=clamp(d-180,0,arc),tail=d-180-along
      const a=start+along/radius,c=Math.cos(a),s=Math.sin(a)
      const inspect=1-smoothstep(Math.abs(tail),0,48)
      const y=base+lerp(38,clamp(height*.8,9,30)+5*Math.sin(2*a),inspect)
      return {x:x+radius*c-tail*s,z:z+radius*s+tail*c,y,
        heading:a+Math.PI+inspect*Math.PI/2,speed:lerp(24,radius*.38,inspect)}
    }}
  }
}

function streetPass(eye){
  let best=55,run
  for(const {x,z,dx:u,dz:v,width} of nearbyStreets(eye.x,eye.z)){
    if(width<5)continue
    const len=Math.hypot(u,v)
    if(len<48)continue
    const dx=u/len,dz=v/len
    const t=clamp((eye.x-x)*dx+(eye.z-z)*dz,24,len-24)
    const a=x+t*dx,b=z+t*dz,dist=Math.hypot(a-eye.x,b-eye.z)
    if(dist>=best)continue
    best=dist
    const sign=Math.random()<.5?-1:1
    run={length:420,sample(d){
      const offset=(d-210)*sign
      const edge=Math.max(0,-offset-t,offset+t-len)
      return {x:a+dx*offset,z:b+dz*offset,heading:Math.atan2(dx*sign,-dz*sign),
        speed:topSpeed,altitude:6+Math.min(32,edge*.42)}
    }}
  }
  return run
}

// One metre samples give the rotor room between frames even at full speed.
// Limit climb and descent in both directions before committing to a low run.
function plan(run,ground,roof){
  const points=[]
  let low=0
  for(let i=0;i<=Math.ceil(run.length);i++){
    const p=run.sample(i),floor=ground(p.x,p.z)+deckHeight
    p.y=Math.max(p.y??floor+p.altitude,floor+4,roof(p.x,p.z,3)+1.5)
    p.slope=Math.min(.65,15/p.speed)
    p.clearance=p.y
    points.push(p)
  }
  // Protect both ends of each interpolated segment at the roof line.
  for(let i=1;i<points.length;i++){
    const p=points[i],prev=points[i-1]
    prev.y=Math.max(prev.y,p.clearance)
    p.y=Math.max(p.y,prev.clearance,prev.y-p.slope)
  }
  for(let i=points.length-2;i>=0;i--){
    const p=points[i]
    p.y=Math.max(p.y,points[i+1].y-p.slope)
    if(p.altitude===6&&p.y<ground(p.x,p.z)+deckHeight+7)low++
  }
  if(points[0].altitude&&low<32)return
  return points
}

export function patrol(machine,ground,roof){
  let wait=randFloat(45,105),path,distance,craft
  const next=new Vector3()
  const motion={phase:0}
  function stop(){
    if(!path)return
    craft.frame.visible=false
    path=null
    wait=randFloat(120,270)
  }
  function update(dt,time,eye,walking){
    if(!walking||path&&distance>=path.length-1){
      return stop()
    }
    if(!path){
      if(wait>5&&wait-dt<=5)loadOutlines()
      wait-=dt
      if(wait>0)return
      const run=Math.random()<.32&&streetPass(eye)
      if(run)path=plan(run,ground,roof)
      if(!path){
        const orbit=inspection(eye,roof,ground)
        if(!orbit){wait=20;return}
        path=plan(orbit,ground,roof)
      }
      craft=machine()
      craft.frame.visible=craft.head.visible=true
      distance=0
    }
    const {frame,card,animate}=craft
    const i=Math.floor(distance),a=path[i],b=path[i+1],t=distance-i
    const speed=lerp(a.speed,b.speed,t),heading=lerp(a.heading,b.heading,t)
    frame.position.set(a.x,a.y,a.z).lerp(next.set(b.x,b.y,b.z),t)
    frame.rotation.set(-speed*.003,-heading,-(b.heading-a.heading)*speed*.15,'YXZ')
    card.rotation.z=heading-angle
    motion.spin=animate(dt,time,speed,(b.y-a.y)*speed,false,frame.position.y-ground(frame.position.x,frame.position.z)-deckHeight)
    distance+=speed*dt
    motion.phase+=dt*motion.spin
    motion.source=frame.position
    return motion
  }
  return {update,stop}
}
