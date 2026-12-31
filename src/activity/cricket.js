import * as T from 'three'
import {character,cricketer,umpire} from './people/palette.js'
import * as rig from './people/rig.js'

// Illustrative college matches, c.1905. University College, Fyffe album
// catalogue ff.14r and 18r (Seniors match and college XI). The flannels,
// caps, field settings and play are interpretations, not named teams.
const {sin,cos,atan2,PI:pi}=Math
const {lerp,clamp,smoothstep}=T.MathUtils
const field=[[-5,14],[7,15],[-17,5],[21,4],[-25,-14],[25,-14],[-12,-32],[11,-34],[33,21]]
export const teamCount=20
export function lineup(index){
  const team=index%5,used=new Set()
  let id=index*71
  return Array.from({length:15},(_,slot)=>{
    let person
    if(slot>=13)person=character(id++,umpire)
    else{
      // Keep each eleven in matching caps, with the batting pair in
      // their opponents' colours. Retain the faces as they swap ends.
      const colour=slot<2?(team+2)%5:team
      do person=character(id++,cricketer)
      while(person.style%5!==colour||used.has(person.style))
      used.add(person.style)
    }
    person.playing=true
    if(slot<3)person.kit=slot===2?1:0
    return person
  })
}

// Relative to the pitch centre, seconds from release. Native samples
// this same play at the service tick rate. A carried ball always takes
// its position from the two actual blended atlas keys of its holder.
export function delivery(t,hit,side,player,ball,held){
  const motion=(a,b)=>smoothstep(t,a,b)
  const run=hit?motion(1.04,5.83):0
  const crossing=hit?motion(1,1.56)-motion(5.39,6.4):0
  const change=hit?motion(5.6,6.56):0
  const swing=hit?-.77*motion(.17,.55)+1.98*motion(.55,.882)-1.21*motion(1,1.77):-.46*(motion(.1,.6)-motion(1.2,1.7))
  const step=18.46*run/(2*rig.stepLength[rig.batRun])
  const striker=+(hit===(side<0))
  player(striker,-.32+1.6*crossing-1.3*change,9.23-18.46*run,pi*(1-change),
    rig.batRun,step,crossing,rig.batting,(swing+1)/2.5)
  player(1-striker,-1.62+1.3*change,-9.23+18.46*run,pi*change,
    rig.batRun,step+.32,crossing,rig.batting,.4)
  const gather=motion(.63,1.01)-motion(1.23,1.8)
  const toss=motion(1.14,1.72)-motion(1.72,2.22)
  const keeping=hit?.35*gather:.5*(motion(.63,1.01)-motion(1.72,2.22))+.25*toss
  player(2,.48,13.4,pi,rig.keeping,keeping,1,rig.keeping,keeping)

  const bowling=.5*(motion(-.64,0)+motion(0,.63))
  const approach=clamp((t+3)/3,0,1),back=clamp((t-7.1)/8.9,0,1)
  const forward=13.6*approach+4.6*motion(0,1.55)
  const bowlerZ=-22+forward-18.2*back
  const turn=motion(6.65,7.35)-motion(15.5,16.5)
  const pace=t<2?motion(-3,-2.73)-motion(-.62,-.19)+motion(.19,.67)-motion(1.25,1.55):
    motion(7,7.4)-motion(15.7,16.09)
  const gait=t<2?rig.bowlRun:rig.walk
  const cycle=(t<2?forward:back*18.2)/(2*rig.stepLength[gait])
  player(3,.4,bowlerZ,pi*turn,gait,cycle,pace,rig.bowling,bowling)

  const ready=motion(-.92,-.12)-motion(1,2)
  const watch=hit?motion(.73,1.72)-motion(5.1,6.82):0
  player(13,0,-11.95,0,rig.observe,t*.2,.52,rig.idle,t*.295,side*.68*watch)
  player(14,-26,9,pi/2,rig.observe,t*.2+.23,.35,rig.idle,t*.295+.43,.48*watch)
  const pickup=motion(1,3.86)-motion(5.7,9.3)
  const scoop=atan2(-side*.4,.45),release=atan2(-side*28.6,4.2)
  for(let i=0;i<field.length;i++){
    const [a,b]=field[i]
    const home=atan2(-a,9-b),collecting=hit&&a===side*25
    if(!collecting||t<.78||t>9.69){
      const glance=atan2(side*28.6-a,-7.55-b)-home
      player(4+i,a,b,home,rig.fielding,5/rig.samples,ready*(collecting?1:.82+.17*sin(i)),
        rig.idle,t*.295+i*.71,watch*atan2(sin(glance),cos(glance)))
      continue
    }
    const x=a+side*4*pickup,z=b+6*pickup
    const chase=atan2(side*4,6)
    let facing=lerp(home,chase,motion(.78,1.36))
    facing=lerp(facing,scoop,motion(3.1,3.94))
    facing=lerp(facing,release,motion(4.15,4.65))
    facing=lerp(facing,chase-side*pi,motion(5.14,5.94))
    facing=lerp(facing,home,motion(9.02,9.69))
    const distance=Math.hypot(4,6)*(t<5?pickup:2-pickup)
    const stride=distance/(2*rig.stepLength[rig.brisk])
    const weight=motion(.96,1.36)-motion(3.37,3.85)+motion(5.68,6.1)-motion(8.91,9.32)
    const frame=t<2?5:clamp(12+10*(t-4.15)/.61,0,rig.samples-.001)
    player(4+i,x,z,facing,rig.brisk,stride,weight,t<8?rig.fielding:rig.idle,t<8?frame/rig.samples:t*.295+i*.71)
  }
  if(t<0){
    held(3,0)
  }else if(t<.74){
    const u=t/.74,v=t/.52
    const h=v<1?lerp(1.99,.037,v)+1.32*v*(1-v):.037+3.26*(t-.52)-4.9*(t-.52)**2
    ball(lerp(.154,hit?-.03:.48,u),lerp(-8.29,8.73,u),h)
  }else if(hit&&t<4.15){
    const u=(t-.74)/3.41
    // Local centres from the packed forearm at keys 12 and 22.
    const endX=side*29+.017*cos(scoop)+.561*sin(scoop)
    const endZ=-8-.017*sin(scoop)+.561*cos(scoop)
    ball(lerp(-.03,endX,u),lerp(8.73,endZ,u),.046+.48*(1-u)*Math.abs(cos(5*pi*u))+.048*motion(4.04,4.15))
  }else if(hit&&t<4.76){
    held(side<0?8:9,1)
  }else if(!hit&&t<1.02){
    ball(.48,lerp(8.73,12.88,(t-.74)/.28),.53)
  }else if(!hit&&t<1.72){
    ball(.48,12.88,lerp(.53,1.5,toss))
  }else{
    const start=hit?4.76:1.72,u=clamp((t-start)/2,0,1)
    if(u===1)return held(3,0)
    const startX=side*29+.131*cos(release)+.489*sin(release)
    const startZ=-8-.131*sin(release)+.489*cos(release)
    ball(lerp(hit?startX:.48,.154,u),lerp(hit?startZ:12.88,bowlerZ+.113,u),lerp(hit?1.631:1.5,.73,u)+9*u*(1-u))
  }
}

export function matchRig(elevation){
  const bounds=new T.Sphere(new T.Vector3(),2),teams=new WeakMap(),hands=[]
  let X,Z,C,S,yaw,eye,view,crowd,players,pitch
  function place(x,z){
    const a=X+C*x+S*z,b=Z+C*z-S*x
    return bounds.center.set(a,elevation(a,b),b)
  }
  function player(slot,x,z,facing,clip,cycle,weight,rest,restCycle,look=0){
    const person=players[slot],p=place(x,z)
    bounds.radius=slot<4?2.3:1.45
    p.y+=.9
    person.visible=view.intersectsSphere(bounds)
    if(!person.visible)return
    person.distance=eye.distanceTo(p)
    person.x=p.x;person.z=p.z;person.y=p.y-.9
    person.facing=yaw+facing
    person.look=look
    person.rest=rest;person.restCycle=restCycle
    person.clip=clip;person.cycle=cycle;person.weight=weight
    crowd.pose(person)
    if(slot===3||slot===8||slot===9){
      const i=+(slot!==3)
      hands[slot]??=crowd.attachment(rig.forearm+i,i?[.192,.696,.103]:rig.palm(-1))
      hands[slot].update()
    }
  }
  function ball(x,z,h){
    const p=place(x,z)
    p.y+=h
    crowd.ball(pitch,p)
  }
  function held(slot){
    if(players[slot].visible)crowd.ball(pitch,hands[slot].point)
  }
  return function play(ground,phase,hit,side,camera,frustum,pedestrians){
    eye=camera;view=frustum;crowd=pedestrians;pitch=ground
    X=ground.x;Z=ground.z
    if((eye.x-X)**2+(eye.z-Z)**2>300**2)return
    bounds.center.set(X,elevation(X,Z),Z)
    bounds.radius=46
    if(eye.distanceToSquared(bounds.center)>300**2||!view.intersectsSphere(bounds))return
    yaw=ground.yaw;C=cos(yaw);S=sin(yaw)
    if(!teams.has(ground))teams.set(ground,lineup(Math.abs(Math.round(X))%5+5*(Math.abs(Math.round(Z))%4)))
    players=teams.get(ground)
    delivery(phase-3,hit,side,player,ball,held)
  }
}
