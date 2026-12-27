import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'

const ox=-15415,oz=-2385,yaw=.114,base=14.75
const spur=[[-15119,-2450],[-15156,-2476],[-15196,-2506],[-15222,-2534],[-15263,-2586]]
function railLevel(x,z){
  if(x< -17037)return 16.9+(x+17037)*.00312
  if(x< -16896)return 16.9+(x+17037)*.25/141
  if(x< -16300)return 17.15+(x+16896)*(base+800*.0014-17.15)/596
  return base+Math.max(0,-z-2450)*.008+Math.max(0,-x-15500)*.0014
}
// Station Road's western fork climbs over the loop throat. Model the
// approach separately so the railway remains level beneath the girders.
const turn=1.94,c=Math.cos(turn),s=Math.sin(turn)
function deck(x){
  if(Math.abs(x)<=8)return 20.51
  const end=Math.sign(x)*75
  const ground=heightAt(...world(-15429+end*c,-2386.6+end*s))+.04
  return 20.51+(ground-20.51)*(Math.abs(x)-8)/67
}
// BM 285.6 ft (87.05 m OD) assumed on parapet. The OS hachures
// taper faster to the north-west. Infer girder span, bond and fences.
const crossA=-17037,crossB=-1721,angle=Math.atan(.83),tc=Math.cos(angle),ts=Math.sin(angle)
function curbridgeCrown(x){
  // The hosted terrain is streamed. Sample both bridges' landings
  // when the fine survey is available near the crossing.
  const top=22.08,end=x<0?-60:100
  if(Math.abs(x)<=7)return top
  const ground=heightAt(...world(crossA+tc*end,crossB+ts*end))+.04
  return top+(ground-top)*(Math.abs(x)-7)/(Math.abs(end)-7)
}
// OS SP3508. The siding separates Station Road from the shed.
// Inferred boarded crossings beyond the standing wagons. Leave
// the rail heads and the inside flangeways open to the running line.
const yardCrossings=[[3,11],[2,10.5]].map(([i,distance])=>{
  const [a,b]=spur[i],[A,B]=spur[i-1],span=Math.hypot(A-a,B-b)
  const u=(A-a)/span,v=(B-b)/span
  return {x:a+distance*u,z:b+distance*v,u,v}
})
function crossingHeight(a,b,z){
  const h=railLevel(a,b)+.304
  return h-Math.max(0,Math.abs(z)-1.38)*.113
}
export function stationDeck(a,b){
  if(a> -15224&&a< -15177&&b> -2536&&b< -2490){
    for(const {x,z,u,v} of yardCrossings){
      const lateral=(b-z)*u-(a-x)*v
      if(Math.abs(lateral)<4&&Math.abs((a-x)*u+(b-z)*v)<7.6)return crossingHeight(a,b,lateral)
    }
  }
  if(a< -16940){
    const u=a-crossA,v=b-crossB,x=u*tc+v*ts
    if(x>=-60&&x<=100&&Math.abs(v*tc-u*ts)<=3.7)return curbridgeCrown(x)
    return null
  }
  if(a>ox-3&&a<ox+99&&Math.abs(b-oz)<24){
    const along=(a-ox)*Math.cos(yaw)+(b-oz)*Math.sin(yaw)
    const across=(b-oz)*Math.cos(yaw)-(a-ox)*Math.sin(yaw)
    const stair=-across-13.74
    if(Math.abs(along-16.25)<1.25&&stair>=0&&stair<2.31)return base+(7-Math.floor(stair/.33))*.175
    if(along>-.5&&along<94.5&&Math.abs(across)>=3.72&&across>=-9.77&&across<=7.92)return base+1.2
  }
  const u=a+15429,v=b+2386.6
  if(Math.abs(u)>35||Math.abs(v)>78)return null
  const x=c*u+s*v
  if(Math.abs(x)>75||Math.abs(c*v-s*u)>4.56)return null
  return deck(x)
}

export {ox,oz,yaw,base,spur,railLevel,turn,deck,crossA,crossB,angle,tc,ts,curbridgeCrown,yardCrossings,crossingHeight}
