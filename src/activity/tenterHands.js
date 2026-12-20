import {world,angle} from '../survey/southRoads.js'
import {workingTenter,tenterPitch,tenterWalk} from '../survey/witneyMill.js'
import {heightAt} from '../landscape/terrain.js'
import {character,millHand} from './people/palette.js'
import {tend,observe} from './people/rig.js'

// POX0117039–40. One man tensions the bottom hem from the path,
// another reaches over the top rail from the walk on the far side.
// They share the mill work poses but remain visible from below.
export function tenterHands(){
  const [a,b,A,B]=workingTenter,width=Math.hypot(A-a,B-b)
  const c=(A-a)/width,s=(B-b)/width,pitch=width/Math.round(width/tenterPitch)
  const station=(i,z)=>world(a+c*i*pitch-s*z,b+s*i*pitch+c*z)
  const workers=[]
  for(const [i,z,id,rate] of [[18,.672,19044,.251],[19,-.533,19047,.206]]){
    const p=character(id,millHand),[x,Z]=station(i+.5,z)
    p.x=x;p.z=Z
    p.heading=(z>0?Math.PI:0)-Math.atan2(s,c)-angle
    p.scale=p.build=1
    p.passenger=true
    p.clip=tend
    p.rest=observe
    workers.push({p,rate,feet:z>0?()=>heightAt(p.x,p.z):()=>{
      const left=heightAt(...station(i,0)),right=heightAt(...station(i+1,0))
      return (left+right)/2+tenterWalk
    }})
  }
  return (crowd,seconds,eye)=>{
    for(const {p,rate,feet} of workers){
      const d=(p.x-eye.x)**2+(p.z-eye.z)**2
      if(d>52*52)continue
      p.y=feet()
      p.distance=Math.sqrt(d+(p.y+.9-eye.y)**2)
      p.cycle=seconds*rate+p.phase%1
      p.restCycle=seconds*.13+p.phase%1
      p.weight=Math.min(1,Math.max(0,1.15+1.35*Math.cos(seconds*.68+p.phase)))
      crowd.pose(p)
    }
  }
}
