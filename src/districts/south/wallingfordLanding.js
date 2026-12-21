import * as T from 'three'
import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {wallingfordPool} from '../../survey/wallingfordRiver.js'

// OS SU6089SE Landing Stage. Taunt POX0119819, POX0119827 and
// POX0064365 (1903): bridge stair, upper stone quay, central steps,
// low piled stages and boat slip. Deck widths, levels and skiffs
// estimated. The modern curved stairs and restaurant are much later.
const bearing=Math.atan2(-40,29),c=Math.cos(bearing),s=Math.sin(bearing)
const quay=-18.42,stage=wallingfordPool+.46
const stone=material('ashlar','#aea088'),cap='#d5c7af',pile='#463629'
const steps=15,tread=.31,slip=9.7,edge=1.7
const platforms=[
  [1,24,edge+steps*tread,edge+steps*tread+2.2],
  [1,10,edge+.56,edge+steps*tread],
  [19,24,edge+.56,edge+steps*tread],
  [22,24,edge+steps*tread+2.2,edge+slip+2],
  [24,36,edge+slip,edge+slip+2],
  [32,36,edge+.56,edge+slip]
]
function down(y,Y,t,n){
  return y+(Y-y)*Math.min(n,1+Math.floor(t*n))/(n+1)
}
export function landingLevel(a,b){
  const u=a-9981,v=b-17013,x=u*c+v*s,z=v*c-u*s
  if(x>=-1.8&&x<=36&&z>=-7.6&&z<=edge)return quay
  if(x>=12&&x<=15&&z>=edge&&z<=edge+steps*tread)
    return down(quay,stage,(z-edge)/(steps*tread),steps)
  if(x>=25&&x<=31&&z>=edge&&z<=edge+slip)return quay+(stage-quay)*(z-edge)/slip
  for(const [l,r,back,front] of platforms)if(x>=l&&x<=r&&z>=back&&z<=front)return stage
  return null
}

// Measured along the west abutment from the foot of High Street.
export const stair=[22.1,24.9]
export function stairLevel(x,z,level){
  if(x>=stair[0]&&x<=stair[1]&&z<=-4.1&&z>=-9.55)
    return down(level(23.5)+.08,quay,(-z-4.1)/5.45,13)
  return null
}
export function bridgeStair(f,level){
  for(const x of stair){
    f.beam(x,level(23.5)-f.height+.21,-4.1,x,quay-f.height+.19,-9.55,.21,cap)
    f.obstacle(x,-6.825,.19,5.45)
  }
  for(let i=0;i<13;i++){
    const z=-4.1-(i+.5)*5.45/13,y=stairLevel(23.5,z,level)-f.height
    f.box(23.5,y-1.6,z,2.8,3.2,5.45/13,stone)
    f.box(23.5,y-.037,z,2.83,.074,.44,cap)
  }
}

function skiff(f,x,z,paint){
  const boat=placed(f,x,z,0,wallingfordPool-f.height)
  const draw=mouldings(boat),hull=new T.Color(paint),oak=new T.Color('#91603a')
  let last
  for(let i=-7;i<=7;i++){
    const t=i/7,w=.73*(1-t*t),y=.35+.14*t*t
    const row=[[3.24*t,y,-w],[3.1*t,.015,-w*.78],[3.1*t,.015,w*.78],[3.24*t,y,w]]
    if(last){
      for(let j=0;j<3;j++)draw(j===1?oak:hull,last[j],row[j],row[j+1],last[j+1])
      for(const j of [0,3])boat.beam(...last[j],...row[j],.061,'#c09362')
    }
    last=row
  }
  for(const x of [-1.43,0,1.43])boat.box(x,.25,0,.29,.067,1.41-.15*x*x,'#bc905c')
}

export function landing(){
  const f=site(0,0,9981,17013,bearing),y=quay-f.height,h=stage-f.height
  f.box(17.1,y-2.005,edge-4.65,37.8,3.79,9.3,stone)
  f.box(17.1,y-.055,edge-4.65,37.8,.11,9.3,'#b39c7b')
  for(const [l,r] of [[-1.8,12],[15,25],[31,36]]){
    f.box((l+r)/2,y-.062,edge,r-l,.13,.45,cap)
    f.obstacle((l+r)/2,edge,r-l,.24)
    for(let x=l+.18;x<r;x+=3.4){
      f.box(x,y-1.21,edge,.24,2.42,.33,stone)
      f.box(x,y+.09,edge,.34,.21,.39,cap)
    }
  }
  for(const x of [12,15]){
    f.beam(x,y+.073,edge,x,h+.105,edge+steps*tread,.186,cap)
    f.obstacle(x,edge+steps*tread/2,.17,steps*tread)
  }
  for(let i=0;i<steps;i++){
    const top=down(y,h,(i+.5)/steps,steps)
    f.box(13.5,top-1.5,edge+(i+.5)*tread,3,3,tread+.003,stone)
    f.box(13.5,top-.04,edge+(i+.5)*tread,3.04,.08,tread+.02,cap)
  }
  const angle=Math.atan2(y-h,slip)
  f.box(28,(y+h)/2-.13,edge+slip/2,6,.26,Math.hypot(y-h,slip),'#937654',0,0,angle)
  for(const x of [25.09,30.91]){
    f.box(x,(y+h)/2-.32,edge+slip/2,.18,.49,Math.hypot(y-h,slip),pile,0,0,angle)
    f.obstacle(x,edge+slip/2,.14,slip)
  }
  for(const x of [25.14,26.55,29.45,30.86])
    f.beam(x,y,edge,x,h,edge+slip,.096,'#65513c')
  for(const [l,r,back,front] of platforms){
    const w=r-l,d=front-back,n=Math.ceil(w/.29)
    for(let j=0;j<n;j++)f.box(l+w*(j+.5)/n,h-.078,(back+front)/2,w/n-.009,.156,d,
      j%3?'#907451':'#9c805e')
    for(const z of [back+.12,front-.12]){
      f.box((l+r)/2,h-.23,z,w,.22,.2,pile)
      const bays=Math.ceil((w-.28)/3)
      for(let j=0;j<=bays;j++){
        const x=l+.14+(w-.28)*j/bays
        f.cyl(x,h-.9,z,.112,.14,2.2,pile,7)
      }
    }
  }
  for(const [x,z] of [[3,4.9],[20.6,4.9],[34.5,4.5]]){
    f.cyl(x,h+.46,z,.11,.15,1.4,pile,8)
    f.cyl(x,h+1.16,z,.115,.12,.13,cap,8)
    f.obstacle(x,z,.3,.3)
  }
  skiff(f,6,9.53,'#3c493c')
  skiff(f,16,9.59,'#74452a')
  skiff(f,29,14.42,'#533729')
}
