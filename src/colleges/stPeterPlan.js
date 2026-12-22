import {angle,world} from '../survey/southRoads.js'

export const churchOrigin=[837.61,149.56],bearing=.25445
export const churchBase=world(...churchOrigin)
const [X,Z]=churchBase,yaw=bearing-angle,c=Math.cos(yaw),s=Math.sin(yaw)
const view=(name,x,z,h,y,p)=>['St Peter’s '+name,X+c*x+s*z,Z+c*z-s*x,h-yaw*180/Math.PI,y,p]
export const churchViews=[
  view('nave',2.25,-4.18,90,.12,15),
  view('Lady Chapel',24.45,-9.84,37,.12,13),
  view('chancel',25.18,-4.18,90,.42,13),
  view('crypt',25.49,-4.37,90,-2.77,6)
]
export const nearChurch=(x,z)=>Math.abs(x-X-18)<21&&Math.abs(z-Z+5)<12
export const stairTop=1.75,tread=.27,steps=16,cryptFloor=-2.77
export const stairLevel=i=>.1+(cryptFloor-.1)*i/steps

// Above ground, keep the street's actual wall and furniture collisions.
// The stair and the undercroft instead have their own plan below the choir.
export function churchLevel(x,z,feet,base,clear){
  const u=c*(x-X)-s*(z-Z),v=c*(z-Z)+s*(x-X)
  const below=feet<base-.18
  if(u>31.87&&u<32.72&&v<=stairTop&&v>stairTop-steps*tread&&(below||v>-.36)){
    const y=base+stairLevel(1+Math.floor((stairTop-v)/tread))
    return Math.abs(feet-y)<.29?y:null
  }
  if(below){
    if(u<25.01||u>35.94||v< -7.53||v> -1.21||Math.abs(feet-base-cryptFloor)>.29)return null
    const i=Math.round((u-24.84)/2.254),dx=Math.abs(u-24.84-i*2.254)
    const dz=Math.min(Math.abs(v+3.08),Math.abs(v+5.66))
    if(dx<.445&&dz<.445||dx<.41&&(v< -7.30||v> -1.44))return null
    return base+cryptFloor
  }
  const h=deck(u,v)
  if(h!==undefined)return clear(x,z)?base+h:null
}
export function churchDeck(x,z){
  return deck(c*(x-X)-s*(z-Z),c*(z-Z)+s*(x-X))
}
function deck(u,v){
  if(u>31.72&&u<32.87&&v>stairTop&&v<2.53)return v<2.148?.1:-.06
  if(Math.abs(u-10.48)<.9525&&v>=3.96&&v<4.346)return -.015
  if(u>8.205&&u<12.755&&v>=0&&v<3.96)return .12
  let h
  if(u>0&&u<24.34&&v<0&&v> -8.36||
    u>0&&u<29.86&&v<=-8.36&&v>-(u<6.38?14.81:u<19.56?12.34:14.92))h=.12
  if(u>=24.34&&u<36.21&&v>=-7.7&&v< -1.03)h=u<24.61?.27:.42
  if(u>27.33&&u<28.68&&v>=-8.92&&v< -7.7)h=v< -8.528?.272:.42
  return h
}

export const cryptCut=`
  {
    vec2 q=mat2(${c},${s},${-s},${c})*(site.xz-vec2(${X},${Z}));
    if(mapOpacity<1. && ((abs(q.x-30.475)<5.69 && abs(q.y+4.37)<3.38)
      || (abs(q.x-32.295)<.59 && q.y<1.75 && q.y> -1.84)))discard;
  }
`
