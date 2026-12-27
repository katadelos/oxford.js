import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'

function crossing(id,a,b,dx,dz,width,y,apron,water,piers,fall){
  const length=Math.hypot(dx,dz)
  return {id,a,b,c:dx/length,s:dz/length,angle:Math.atan2(dz,dx),width,y,water,apron,r:length/2,piers,fall}
}
export const river=crossing('thames',-10637.2,5101,-4,42,4.9,2.16,6,-1.89,[-14.65,-7.57,-.19,7.33,14.48],[.37,.56])
export const flood=crossing('flood',-10640.25,5163.5,-.5,37,5.4,1.26,7,-1.17,[-12.54,-6.29,0,6.29,12.54],[.19,.13])
export const bridges=[river,flood,
  crossing('relief',-10851,4707,12,4.5,5.3,1.34,8,-1.18,[],[.11,.12]),
  crossing('mill-tail',-10803,4725,14,5.25,5.3,1.28,8,-1.24,[],[.11,.13])]

// The upstream wing follows the last turn from Standlake on SP4001.
// Keep the outside wheel line inside it as the approach straightens.
export const splay=1.63
export const camber=(q,z)=>.036*Math.min(1,(2*z/q.width)**2)

export function grade(q,x){
  const u=Math.abs(x),drop=q.fall[x<0?0:1]
  if(u<=q.r)return q.y-drop*u/q.r
  const end=Math.sign(x)*(q.r+q.apron)
  const h=heightAt(...world(q.a+q.c*end,q.b+q.s*end))+.048
  return q.y-drop+(h-q.y+drop)*(u-q.r)/q.apron
}

// The bend is already under way at the end of the upstream parapet.
// Bring the gravel round with it. The river bed cuts under the outer
// wheel track on the coarse terrain grid, particularly at the last yard.
// t is the distance back from the landing along the bridge axis.
export const approachEnd=-river.r-river.apron
export const axis=t=>splay/2+1.073*t
export const half=t=>river.width/2+splay/2+Math.min(1,t/3.5)*1.66
function bankHeight(t,z){
  const x=approachEnd-t,{a,b,c,s}=river
  return heightAt(...world(a+c*x-s*z,b+s*x+c*z))
}
export function approachHeight(t,z){
  const offset=z-axis(t),u=Math.min(1,t/3.5)
  const at=i=>i?bankHeight(i,axis(i))+.025:grade(river,approachEnd)
  const i=Math.floor(t),start=at(i),y=start+(at(i+1)-start)*(t-i)
  const fall=camber(river,z)*(1-u)+camber(river,offset*.65)*u
  const fade=Math.min(1,Math.max(0,Math.abs(offset)-half(t),(t-11)/3))
  const ground=bankHeight(t,z)
  return Math.max(y-fall,ground+.052*Math.min(1,t))*(1-fade)+(ground-.085)*fade
}
// Spread the end of the metalling back into the verges. The shoulders
// on each side meet the ground at different heights.
export const runout=1.86
export function toe(q,x,z){
  const end=Math.sign(x)*(q.r+q.apron),u=(x-end)*Math.sign(x)/runout
  const bank=heightAt(...world(q.a+q.c*x-q.s*z,q.b+q.s*x+q.c*z))
  return (grade(q,end)-camber(q,z))*(1-u)+(bank-.018)*u
}
function bridgeDeck(a,b){
  if(a< -10869||a> -10626||b<4696||b>5192)return null
  for(const q of bridges){
    const u=a-q.a,v=b-q.b,x=u*q.c+v*q.s,z=v*q.c-u*q.s
    if(q===river&&x<approachEnd){
      const t=approachEnd-x
      if(t<14&&Math.abs(z-axis(t))<half(t)+1)
        return Math.max(approachHeight(t,z),heightAt(...world(a,b)))
    }
    const t=Math.abs(x)-q.r-q.apron
    if(t>0){
      if(t<runout&&Math.abs(z)<q.width/2+.4)return Math.max(toe(q,x,z),heightAt(...world(a,b)))
      continue
    }
    const extra=q===river&&z>0&&x< -q.r?splay*(-q.r-x)/q.apron:0
    const offset=Math.abs(z)-q.width/2-extra
    if(offset>.05&&(q!==river||!q.piers.some(p=>Math.abs(x-p)+offset<=1.12)))continue
    return Math.max(grade(q,x)-camber(q,z),heightAt(...world(a,b)))
  }
  return null
}

function plot(a,b,A,B,d,y){
  const w=Math.hypot(A-a,B-b),c=(A-a)/w,s=(B-b)/w
  return {a,b,A,B,w,c,s,d,y}
}
export const rose=plot(-10624.95,5061.38,-10621.87,5077.58,10.06,.215)
export const bush=plot(-10645.73,5143.31,-10643.62,5124.59,6.77,1.055)
// The river end of the Rose stands on appreciably lower ground.
// Two stone treads below each sill, set out from the respective floors.
export const northDoor={x:5.47,rise:.075},tapDoor={x:12.6,rise:.144},barDoor={x:8.3,rise:.153}
rose.doors=[northDoor,tapDoor]
bush.doors=[barDoor]

// Use the same two surveyed baselines for the ground floors, steps,
// interior collisions and silhouettes. The forecourt is several feet
// below the bridge crest, particularly on the Rose side.
function innFloor(a,b){
  if(a< -10656||a> -10609||b<5057||b>5146)return null
  for(const p of [rose,bush]){
    const u=a-p.a,v=b-p.b,x=u*p.c+v*p.s,z=v*p.c-u*p.s
    if(x<0||x>p.w||z< -p.d)continue
    if(z<=.014)return p.y
    if(z<.73)for(const door of p.doors){
      const n=z>.375?2:1
      if(Math.abs(x-door.x)<.715+.09*n)return p.y-door.rise*n
    }
  }
  return null
}

// POX0063971, August 1898. A narrow flight between the hedge and
// the pollard comes down almost end-on to the viewer. Position by
// the projected front wall. Lower treads and summer waterline inferred.
export const stairA=-10622.58,stairB=5081.34,tread=.344
export const landingLevel=i=>-.245-i*.159
export const bankB=5076.4
export const bankLevel=()=>heightAt(...world(-10624.64,bankB))+.046
function landingDeck(a,b){
  if(b>=bankB&&b<stairB&&a>=-10625.77&&a<=-10621.29){
    const u=(b-bankB)/(stairB-bankB)
    return Math.max(heightAt(...world(a,b)),bankLevel()*(1-u)+landingLevel(0)*u)
  }
  if(Math.abs(a-stairA)>.668||b<stairB||b>=stairB+10*tread)return null
  return landingLevel(Math.floor((b-stairB)/tread))
}

export const mill={a:-10819.55,b:4643.35,angle:-.291,w:15.94,d:8.26,floor:.405}
const c=Math.cos(mill.angle),s=Math.sin(mill.angle)

// One datum across the meal floor and the house sill. Only the
// dry gallery beside the wheel pit has a walking surface in the mill.
function millFloor(e,n){
  const {a,b,w,d,floor}=mill
  const x=(e-a)*c+(n-b)*s,z=(n-b)*c-(e-a)*s
  if(x>=10.65&&x<=25.1&&z>=-15.35&&z<=-d)return floor
  if(x>=10.65&&x<=w&&z>=-d&&z<=0)return floor
  if(x>=w&&x<=28&&z>=-6.92&&z<=0)return floor
  if(x>=w&&x<=25.1&&z>=-d&&z< -6.92)return floor
  if(Math.abs(x-23.32)<.81&&z>0&&z<.52)return floor-.09
  if(Math.abs(z+11.64)<1.17&&x>25.1&&x<26.48)return floor-.12*(x-25.1)
  return null
}

// Existing Hardwick crossing belongs to the Vale assembly. Keep its
// surveyed axis, deck and approach recipe independent of the Thames.
export const hardwickBridges=[
  [-11676.6,1043.65,15,-.1,4.6,6.09,1,7,4.72]
].map(([a,b,da,db,width,y,n,apron,bed])=>{
  const length=Math.hypot(da,db)
  return {a,b,c:da/length,s:db/length,angle:Math.atan2(db,da),width,y,n,apron,bed,r:length/2}
})

export function hardwickGrade({a,b,c,s,r,y,apron},x){
  if(Math.abs(x)<=r)return y
  const end=Math.sign(x)*(r+apron)
  const h=heightAt(...world(a+c*end,b+s*end))+.05
  return y+(h-y)*(Math.abs(x)-r)/apron
}

export function valeDeck(a,b){
  if(b>4400){
    if(a>=-10823&&a<=-10790&&b>=4620&&b<=4647)return millFloor(a,b)
    return bridgeDeck(a,b)??innFloor(a,b)??landingDeck(a,b)
  }
  if(a< -11695||a> -11660||b<1038||b>1049)return null
  for(const q of hardwickBridges){
    const u=a-q.a,v=b-q.b,x=u*q.c+v*q.s,z=v*q.c-u*q.s
    if(Math.abs(x)<=q.r+q.apron&&Math.abs(z)<=q.width/2+.05)
      return Math.max(hardwickGrade(q,x),heightAt(...world(a,b)))
  }
  return null
}
