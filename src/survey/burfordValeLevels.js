import {bridgeSite} from '../districts/west/valeBridgeLevels.js'
import {heightAt} from '../landscape/terrain.js'
import {world} from './southRoads.js'
import {boards,stones,spur} from './burfordValeWater.js'
import {local} from './burfordValeRail.js'

// SP2606, 2804, 2802, 2403, 2503 and 2602. Clear way, bearing
// and length include the oblique crossings. Heights are estimates
// relative to 64 m OD. Keep the old ford and its dry footway separate.
export const bridges=[
  [-23753,151,-.316,5.1,5.32,22.16],
  [-22603,2538,.084,6.2,5.23,12.65],
  [-22664,2106,-.62,4.96,5.84,14.55],
  [-22676,2062,-.224,2.84,4.8,14.62],
  [-22602,2725,1.584,6,5.65,12.25],
  [-26283,3367,1.855,5.15,4.68,13.56,11,7],
  [-22518,4110,1.19,5.6,4.96,7.76],
  [-26222.5,2836,.828,1.81,4.6,15.48,3.5],
  [-25039,3928,-.394,5.22,5.3,10.66]
].map(bridgeSite)

// The East Gloucestershire branch passes under the roads. Give each
// embankment its own surveyed landings. Do not block the old line with
// an obstacle extending up through the deck.
export const railBridges=[
  [-22324,1634,1.303,6.6,78,79,15.81,20.42,16.11],
  [-23240,2293.6,.612,6.58,51,63,16.48,19.86,15.94],
  [-23985,3027,1.144,5.75,49,56,15.16,18.85,13.77],
  [-24897,3906,.224,5.85,63,69,11.83,16.34,11.9]
].map(([a,b,angle,w,west,east,start,y,end])=>({a,b,w,angle,west,east,start,y,end,
  c:Math.cos(angle),s:Math.sin(angle)}))
export function crown(q,x){
  const n=x<0?q.west:q.east
  return q.y+((x<0?q.start:q.end)-q.y)*Math.max(0,Math.abs(x)-7)/(n-7)
}

function surface(line,width,a,b){
  let nearest=(width/2)**2,level=null
  for(let i=1;i<line.length;i++){
    const [x,z,h]=line[i-1],[X,Z,H]=line[i],u=X-x,v=Z-z
    const along=((a-x)*u+(b-z)*v)/(u*u+v*v)
    // The two dry tips end flush with the rising bank. A round
    // extension there would cut a level step into the next slope.
    if(along>1&&i===line.length-1||along<0&&i===1)continue
    const t=Math.max(0,Math.min(1,along))
    const d=(a-x-u*t)**2+(b-z-v*t)**2
    if(d<nearest){
      nearest=d
      level=h+(H-h)*t
    }
  }
  return level
}

export function deck(a,b){
  if(a> -24300&&a< -24205&&b> -2048&&b< -1998)
    return surface(boards,1.64,a,b)??surface(stones,6.3,a,b)??surface(spur,3.16,a,b)
  for(const q of railBridges){
    const u=a-q.a,v=b-q.b,x=u*q.c+v*q.s,z=v*q.c-u*q.s
    const end=Math.min(q.west+x,q.east-x),side=q.w/2-Math.abs(z)
    if(end<0||side<0)continue
    // Beyond the wing walls the road can bend off the embankment
    // before the end of the straight, especially west of Broadwell.
    const t=Math.abs(x)<17?1:Math.min(1,end/4,side/.9)
    const y=crown(q,x)
    return t===1?y:y+(1-t)*(heightAt(...world(a,b))-y)
  }
  if(a< -23324||a> -23230||b<2294||b>2384)return null
  const [x,z]=local(a,b)
  if(Math.abs(x-51)<=1.32&&z>=6.15&&z<=14)return 14.34+1.06*(14-z)/7.85
  if(x>=-24&&x<=76&&z>=1.6&&z<=6.15)return 14.6+.8*Math.min(1,(x+24)/6,(76-x)/6)
  return null
}
