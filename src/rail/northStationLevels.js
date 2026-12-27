import {terminus} from './north.js'
import {world} from '../survey/southRoads.js'
import {heightAt} from '../landscape/terrain.js'

const {a,b,angle,head}=terminus,c=Math.cos(angle),s=Math.sin(angle)
const top=head+.86,clamp=t=>Math.min(1,Math.max(0,t))
const road={a:-2506,b:-5528,angle:Math.atan2(77,86),top:2.66}
const co=Math.cos(road.angle),si=Math.sin(road.angle)
// The station's transverse block opens from Oxford Road straight onto
// the platform. Keep a continuous level through the booking hall.
export function northDeck(u,v){
  if(Math.abs(u-road.a)<66&&Math.abs(v-road.b)<66){
    const dx=u-road.a,dz=v-road.b
    const r=Math.abs(dx*co+dz*si)
    if(r<30&&Math.abs(dz*co-dx*si)<4.72)
      return Math.max(road.top,heightAt(...world(u,v)))
  }
  if(u<a-24||u>a+133||v<b-100||v>b+31)return null
  const x=(u-a)*c+(v-b)*s,z=(v-b)*c-(u-a)*s
  if(x>=-17&&x<0&&z>=-9&&z<=10.9)return top
  if(z>=1.72&&z<=5.69&&x>=0&&x<154)return top-1.22*clamp((x-146)/8)
  return null
}

export {a,b,angle,head,c,s,top,clamp,road,co,si}
