import * as T from 'three'
import {aisle as corridor,bays,coachFloor} from './coachLayout.js'
import {stepLength,stroll,travel as footTravel,trackOffset} from '../activity/people/rig.js'

// Up to six pairs exchange at each stop. Three more travellers per car
// stay aboard, and one walks between compartments during the run.
export const riderCount=22

const {smoothstep,lerp,clamp}=T.MathUtils
const seatX=.81,hip=.503
// The short walking clips (stroll and dress) have the same pitch.
const stride=stepLength[stroll]
// Each bench occupied by a through passenger still has a place towards
// the corridor. Reserve the window end even while its occupant is walking.
const regular=[2,4,7],van=[1,2]
const steady=car=>car.brake?van:regular
function side(i,n){return (i+n)%2?-1:1}
export function seatPosition(car,i,bay,bench,x){
  const n=bays.indexOf(bay)
  const used=(steady(car).includes(n)||car.doorZ.includes(bay))&&bench===side(i,n)||
    n===3&&(i===0||car.brake)&&bench===-1
  if(car.firstClass.includes(bay))return used||x<=.05?.04:.79
  return used?.145:x>.05?.78:.36
}

// C8 compartment doors, saloon and seat spacing follow coach.js. The
// numbers, movements and patterns of boarding are illustrative.
export function passengers(cars,centre,carPoint,elevation){
  const platform=new T.Group(),motor=cars[0].saloon,aisle=motor?0:corridor
  let hand,rise
  const riders=Array.from({length:riderCount},(_,i)=>({
    x:0,y:0,z:0,heading:0,gait:0,step:i*2.13,sit:0,hidden:true
  }))
  const world=new T.Vector3()
  let exchange=0,boarding=1,trip=0
  function arrive(stop,since){
    hand=stop.side
    platform.position.set(stop.x,stop.y,stop.z)
    platform.rotation.y=stop.angle
    platform.updateMatrixWorld()
    world.set(hand*2.65,0,0).applyMatrix4(platform.matrixWorld)
    rise=elevation(world.x,world.z)-stop.y
    exchange=Math.min(12,Math.max(0,since-1))
    boarding=1-boarding
  }

  // A raised footboard between the platform coping and the sill.
  function floor(x){
    x=-Math.abs(x)
    const step=Math.max(rise,.608),sill=Math.max(step,.854)
    return rise+(step-rise)*smoothstep(x,-2.065,-1.86)+(sill-step)*smoothstep(x,-1.75,-1.49)
      +(coachFloor-sill)*smoothstep(x,-1.46,-1.12)
  }

  function step(dt,doors,moving,player){
    if(doors||exchange>0)exchange=Math.min(12,exchange+dt)
    if(player?.cab)player=null
    let index=0
    function pose(x,z,yaw,sit=0,gait=0,crossing=false){
      const person=riders[index++]
      const outside=x*hand>=1.91
      person.outside=outside
      // Turn sideways to pass in the corridor, taking the opposite edge
      // from the observer. Leave their view clear at the narrow threshold.
      if(player&&!sit&&!outside&&!player.seat){
        const dz=Math.abs(player.z-z)
        if(dz<1.32&&Math.abs(player.x-x)<.64){
          const away=player.x>aisle?-1:1
          const give=1-smoothstep(dz,.25,1.32)
          if(Math.abs(x-aisle)<.025){
            x+=away*.197*give
            // Turn a quarter-turn in either direction of travel.
            yaw-=away*Math.cos(yaw)*Math.PI/2*give
          }
        }
      }
      person.hidden=!!player&&!sit&&Math.hypot(x-player.x,z-player.z)<.26
      let angle
      const level=floor(x)
      if(outside){
        world.set(x,level,z).applyMatrix4(platform.matrixWorld)
        angle=platform.rotation.y
      }else angle=carPoint(world,x,level,z)
      person.x=world.x;person.y=world.y;person.z=world.z
      // Ease a traveller's own turns, never the coach's rotation beneath them.
      const facing=person.facing??yaw,turn=yaw-facing
      person.facing=facing+Math.atan2(Math.sin(turn),Math.cos(turn))*(dt?1-Math.exp(-12*dt):1)
      person.heading=angle+person.facing
      // Measure steps in the carriage. Ignore the rise from the seat
      // and jumps between platforms when the doors reopen.
      if(dt&&gait&&!person.sit&&person.localX!==undefined){
        const distance=Math.hypot(x-person.localX,z-person.localZ)
        if(distance<2*dt+.04)person.step+=Math.PI*distance/stride
      }
      person.localX=x;person.localZ=z
      person.sit=sit
      person.gait=gait
      person.leftRise=person.rightRise=0
      if(crossing&&gait){
        // On the sill one boot may still be down on the footboard.
        const phase=person.step/(2*Math.PI)%1
        const along=Math.sin(person.facing)*gait,across=trackOffset*Math.cos(person.facing)
        person.leftRise=floor(x+along*footTravel(phase,stride)-across)-level
        person.rightRise=floor(x+along*footTravel((phase+.5)%1,stride)+across)-level
      }
    }

    // On alternate arrivals the pair trade roles. Alighters clear the open
    // leaf before the queue advances. Complete the crossing even on the
    // short dwell when the viewer boards immediately.
    for(let i=0;i<cars.length;i++){
      for(const door of cars[i].doorZ){
        const z=centre(i)+door,bench=side(i,bays.indexOf(door))
        for(let j=0;j<2;j++){
          const enter=j===boarding
          const elapsed=exchange-.39*i-(door>0?.53:0)
          const t=enter?8.49-elapsed:elapsed
          const sit=1-smoothstep(t,0,.7)
          const cross=clamp((t-.65)/3.03,0,1)
          const walk=clamp((t-3.68)/1.62,0,1)
          // Walk round the saloon screen before turning onto the step.
          const reach=clamp((t-.65)/1.04,0,1),turn=clamp((t-1.69)/.7,0,1)
          const x=motor?motor.exchange.x*(1-reach)+hand*2.75*clamp((t-2.39)/1.29,0,1):
            lerp(seatX,hand*2.75,cross)
          const localZ=(motor?lerp(motor.exchange.z,z,turn):z+bench*hip*sit)+(j?1:-1)*walk*1.94
          let yaw=hand*(enter?-Math.PI/2:Math.PI/2)
          if(motor&&t<2.39)yaw=t<.66||t<1.69&&!enter?-Math.PI/2:t<1.69?Math.PI/2:enter?Math.PI:0
          else if(t<.66)yaw=bench>0?Math.PI:0
          if(t>3.68)yaw=t>5.3?-hand*Math.PI/2:(j===1)!==enter?0:Math.PI
          pose(x,localZ,yaw,sit,smoothstep(t,.7,.92)*(1-smoothstep(t,5.16,5.46)),cross>0&&cross<1)
        }
      }
      if(motor){
        for(const {x,z,yaw} of motor.occupied)pose(x,z,yaw,1)
        return
      }
      for(const n of steady(cars[i])){
        const k=side(i,n)
        pose(seatX,centre(i)+bays[n]+hip*k,k===1?Math.PI:0,1)
      }
    }

    // Walk the length of the rake between two seats. The waiting interval
    // is spent seated. A station stop never strands a walker in a doorway.
    const from=centre(0)+bays[3],to=centre(cars.length-1)+bays[3]
    const span=(to-from)/1.12,travel=4.3+span,leg=travel+18
    if(moving||trip%leg<travel&&trip>0)trip+=dt
    const forward=Math.floor(trip/leg)%2===0,t=trip%leg
    const edge=Math.min(t,travel-t)
    const sit=1-smoothstep(edge,0,.66)
    const x=lerp(seatX,aisle,clamp((edge-.66)/1.49,0,1))
    const z=lerp(from,to,clamp(((forward?t:travel-t)-2.15)/span,0,1))
    const yaw=edge<.66?0:edge<2.15?(t<travel/2?-Math.PI/2:Math.PI/2):forward?0:Math.PI
    pose(x,z-hip*sit,yaw,sit,smoothstep(edge,.66,.87))
  }
  return {riders,step,arrive}
}
