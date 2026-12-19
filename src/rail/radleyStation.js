import {site} from '../core/site.js'
import {grid} from '../survey/southRoads.js'
import {gradeTerrain} from '../landscape/terrain.js'
import {path,parcel,gravel} from '../landscape/cover.js'
import {hedge} from '../districts/north/duckWest.js'
import {face,opening,pitch,stack,iron,slate,brick,trim,sides,pi} from '../districts/central/highSouthStone.js'
import {radley} from './radley.js'

// NLS 25-inch Berkshire SU5298, Radley, c.1910. Compare Radley History
// Club, 185_bttom_cropped_500, looking south before August 1913.
// Covered footbridge, station rooms on the east and island waiting room.
// The rear walls, roof pitches, finishes and bridge structure are inferred.
const {a,b,h,angle}=radley,c=Math.cos(angle),s=Math.sin(angle)
const top=h+.86,clamp=t=>Math.max(0,Math.min(1,t))
const cream='#eee1c2',brown='#533729',boards='#c9ac85',green='#36493e'
const platforms=[[-58,56,-10.7,-3.56],[-37,54,3.56,11.27]]
const local=(u,v)=>[(u-a)*c+(v-b)*s,(v-b)*c-(u-a)*s]
const level=5.03,span=-18,stair=7.23
export function radleyDeck(u,v){
  if(v<7497||v>7750||u<1584||u>1664)return null
  if(Math.abs(v-7504-.018*(u-1626))<3.85&&Math.abs(u-1626)<26)return -.14
  const [x,z]=local(u,v)
  if(Math.abs(x-span)<1.06&&Math.abs(z)<stair+1.05)return top+level
  if(Math.abs(Math.abs(z)-stair)<1.04&&x>=span+1&&x<span+10)
    return top+level*(span+10-x)/9
  for(const [from,to,left,right] of platforms)
    if(z>=left&&z<=right&&x>from-7&&x<to+7)
      return top-1.22*clamp(Math.max(from-x,x-to)/7)
  return null
}
export function gradeRadleyStation(){
  gradeTerrain(1570,7580,1660,7810,(X,Z,y)=>{
    const [x,z]=local(...grid(X,Z))
    const weight=clamp((98-Math.abs(x))/28)*clamp((32-Math.abs(z))/10)
    return y+weight*(h-.36-y)
  })
  // Station Road BM 209.7 ft on the north parapet. Hold the railway
  // in its cutting and ramp up the road at either end of the deck.
  gradeTerrain(1540,7475,1712,7535,(X,Z,y)=>{
    const [u,v]=grid(X,Z),x=Math.abs(u-1626),z=Math.abs(v-7504-.018*(u-1626))
    const weight=clamp((80-x)/30)*clamp((16-z)/9)*clamp((x-6)/8)
    return y+weight*(-.22-.078*Math.max(0,x-26)-y)
  })
  // Farm track in the break in the embankment at the old gravel pit.
  gradeTerrain(1703,5429,1743,5465,(X,Z,y)=>{
    const [u,v]=grid(X,Z),x=u-1723,z=v-5447
    return y+Math.min(0,-6.58-y)*clamp((9-Math.abs(z+.15*x))/4)*clamp((20-Math.abs(x))/7)
  })
}
function bridges(){
  const r=site(0,0,1626,7504,.018),y=-.14-r.height
  r.box(0,y-.139,0,52,.278,7.7,'#97856d')
  r.box(0,y-.354,0,18,.19,7.72,iron)
  const f=site(0,0,1723,5447,Math.atan2(14,2)),q=-1.74-f.height
  f.box(0,q-.61,0,14.4,.46,8.65,iron)
  for(const k of sides){
    r.box(k*9.5,y-3.6,0,3.35,6.92,7.7,brick)
    r.box(k*9.5,y-.59,0,3.76,.27,7.93,trim)
    r.box(0,y+.17,3.73*k,35,1.83,.46,brick)
    r.box(0,y+1.13,3.73*k,35,.16,.6,trim)
    r.obstacle(0,3.73*k,35,.49)
    f.box(k*6.52,q-3.29,0,3.47,5.72,9.14,brick)
    f.obstacle(k*6.52,0,3.47,9.14)
    f.box(k*6.52,q-.94,0,3.77,.27,9.32,trim)
    f.box(0,q-.26,4.18*k,14.6,1.42,.21,iron)
    for(let x=-7;x<=7;x+=1.4)f.box(x,q-.25,4.18*k,.1,1.52,.33,green)
    for(const h of [.53,1.12])f.box(0,q+h,4.18*k,14.6,.078,.078,green)
    for(const x of [-6,-3,0,3,6])f.box(x,q+.79,4.18*k,.078,.73,.078,green)
  }
}
function platform(f,y,[from,to,l,r]){
  const z=(l+r)/2,x=(from+to)/2,w=to-from,d=r-l
  f.box(x,y-.78,z,w,1.31,d,brick)
  f.box(x,y-.071,z,w,.142,d,'#ac957b')
  for(const edge of z>0?[l+.26,r-.26]:[r-.26]){
    for(let u=from+.5;u<to;u++)f.box(u,y-.05,edge,.986,.133,.55,trim)
  }
  for(const k of sides){
    const u=k<0?from-3.5:to+3.5,slope=-k*Math.atan2(1.22,7)
    f.box(u,y-1.32,z,7.1,1.29,d,brick,0,slope)
    f.box(u,y-.69,z,7.11,.16,d,'#ac957b',0,slope)
  }
  for(const u of [from+4,31,to-4]){
    f.cyl(u,y+1.52,z,.047,.094,3.06,green,8)
    f.cyl(u,y+3.33,z,.247,.146,.55,'#f9e7bc',4)
    f.cyl(u,y+3.71,z,.045,.34,.209,iron,4)
    f.obstacle(u,z,.2,.2)
  }
  const board=face(f,41,z,z>0?pi:0)
  for(const k of sides)board.box(k*1.73,y+1.19,0,.12,2.38,.12,cream)
  board.box(0,y+2.13,0,3.92,.77,.164,cream)
  board.sign('RADLEY',0,y+2.13,.09,3.77,.65,brown,cream)
  if(z>0)board.sign('RADLEY',0,y+2.13,-.09,3.77,.65,brown,cream,pi)
  const bench=face(f,18,z,z>0?pi:0)
  for(const k of sides)bench.box(k*1.18,y+.24,0,.14,.46,.4,iron)
  bench.box(0,y+.46,0,3.25,.092,.52,brown)
  bench.box(0,y+.76,-.23,3.25,.43,.086,brown)
  bench.obstacle(0,0,3.25,.55)
}
function footbridge(f,y){
  const t=y+level
  f.box(span,t-.18,0,2.13,.36,2*stair+2.1,iron)
  for(const k of sides){
    const z=k*stair
    f.box(span,t+1.03,k*(stair+1),2.17,2.22,.1,boards)
    for(const j of sides){
      const v=z+j
      f.box(span-.87,y+2.4,v,.17,4.8,.16,green)
      f.box(span+.87,y+2.4,v,.17,4.8,.16,green)
      f.beam(span-1.01,t-.22,v,span+1,t-.22,v,.23,green)
      f.box(span+5.5,y+level/2-.11,v,10.33,.28,.13,brown,0,-Math.atan2(level,9))
      for(let i=0;i<9;i++){
        const x=span+1.5+i,q=t-level*(i+.5)/9
        f.box(x,q+.91,v,.1,2.31,.1,green)
      }
      f.beam(span+1,t+1.03,v,span+10,y+1.03,v,.11,brown)
      f.beam(span+1,t+2.25,v,span+10,y+2.25,v,.13,brown)
      f.obstacle(span+5.5,v,9,.13)
    }
    for(let i=0;i<30;i++)f.box(span+1.15+i*.3,t-(i+.5)*level/30,z,.315,.168,1.99,boards)
    f.box(span+5.5,t-level/2+2.34,z,10.67,.14,2.47,slate,0,-Math.atan2(level,9))
    f.box(span+k,t+.42,0,.13,1.37,2*stair-2,green)
    f.box(span+k,t+1.13,0,.15,.12,2*stair-2,brown)
    f.obstacle(span+k,0,.13,2*stair-2)
    for(let j=-8;j<=8;j+=2)f.box(span+k,t+1.18,j,.109,2.43,.109,brown)
    f.box(span+k*.54,t+2.49,0,1.32,.14,2*stair+2.54,slate,0,-k*.33)
  }
}
function room(f,y,w,d,caption){
  f.box(0,y+1.05,-d/2,w,4.06,d,boards)
  f.block(0,-d/2,w,d)
  pitch(f,0,y+3.1,-d/2,w+.56,d+.5,1.36,slate,boards)
  stack(f,w*.29,y+4.22,-d/2,1,brick)
  for(const k of sides){
    const side=face(f,k*w/2,-d/2,k*pi/2)
    opening(side,0,y+1.68,1.18,1.48,2,3,cream)
    for(const x of [w*.29,w*.48])f.box(k*x,y+1.52,.05,.115,3.12,.12,brown)
  }
  for(const end of [face(f,0,0),face(f,0,-d,pi)]){
    end.box(0,y+1.11,.047,1.17,2.22,.12,brown)
    opening(face(end,0,.12),0,y+1.65,.82,.76,2,2,cream)
    for(const k of sides)for(const x of w>12?[2.4,5.75,8]:[2.49])
      opening(end,k*x,y+1.65,1.19,1.54,2,3,cream)
    end.box(0,y+2.6,.072,3.41,.46,.124,cream)
    end.sign(caption,0,y+2.6,.147,3.28,.39,brown,cream)
  }
}
export function radleyStation(){
  bridges()
  path([[1586,7503],[1600,7504],[1652,7504.5],[1667,7505]],7.6)
  path([[1658,7505],[1649,7512],[1642,7523],[1640,7556],[1637,7616],
    [1636,7665],[1632,7686],[1630,7703]],4.1)
  parcel([[1636,7651],[1636,7695],[1627,7722],[1623,7714],[1628,7650]],gravel)
  hedge([[1643,7592],[1639,7653],[1635,7697],[1626,7753],[1620,7791]])
  hedge([[1585,7624],[1583,7688],[1587,7760],[1594,7814]])
  const f=site(0,0,a,b,angle),y=top-f.height
  for(const p of platforms)platform(f,y,p)
  for(let x=-56;x<=-20;x+=2)f.box(x,y+.5,-10.57,.12,1.13,.12,cream)
  for(const t of [.34,.85])f.box(-38,y+t,-10.57,36,.12,.081,cream)
  f.obstacle(-38,-10.57,36,.17)
  footbridge(f,y)
  room(face(f,4,-6.68),y,17.92,5.11,'BOOKING OFFICE')
  room(face(f,4.5,5.84,pi),y,8.21,3.32,'WAITING ROOM')
  const box=face(f,25.5,-7.53)
  box.box(0,y+.63,-1.76,7.14,4.15,3.52,brick)
  box.block(0,-1.76,7.14,3.52)
  box.box(0,y+3.95,-1.76,7.58,2.71,3.94,boards)
  pitch(box,0,y+5.32,-1.76,7.94,4.38,1.55,slate,boards)
  for(const x of [-2.28,0,2.28])opening(face(box,0,.21),x,y+4.17,2.14,1.51,4,2,cream)
  for(const k of sides)opening(face(box,k*3.79,-1.76,k*pi/2),0,y+4.17,3.17,1.51,6,2,cream)
  box.sign('RADLEY',0,y+3.01,.23,3.22,.52,brown,cream)
  for(const k of sides)f.beam(-34,y+.09,13+k*.75,-32.6,y-.97,13+k*.75,.19,iron)
  f.box(-34,y+.14,13,.26,.35,2.58,'#943e32')
  f.obstacle(-34,13,.29,2.59)
}
