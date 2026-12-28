import {windrushLevel} from './windrush.js'
import {world} from './southRoads.js'

// Early's works, OS SP3510. Local +x along each frontage, +z out.
// Floor and foot of apron in world height units. Rear bays numbered
// in the same order as the front, looking through the building.
function room(a,b,A,B,depth,levels,bays,rise,floor,entries){
  const dx=A-a,dz=B-b,width=Math.hypot(dx,dz),yaw=Math.atan2(dz,dx)
  const c=dx/width,s=dz/width,a0=(a+A)/2,b0=(b+B)/2,pitch=width/bays
  const point=(x,z)=>[a0+c*x-s*z,b0+s*x+c*z]
  function local(a,b){
    const u=a-a0,v=b-b0
    return [u*c+v*s,v*c-u*s]
  }
  const doors=entries.map(([bay,level,length=2,rear=false,w=2.53,x=(bay+.5-bays/2)*pitch])=>
    ({bay,x,z:rear?-depth:0,width:w,length,level,rear}))
  const lamps=[]
  const count=Math.max(1,Math.round(width/10))
  for(let i=0;i<count;i++)lamps.push([(i-(count-1)/2)*Math.min(width/count,2*pitch),2.45,-depth/2])
  return {from:[a,b],to:[A,B],width,depth,levels,bays,rise,floor,yaw,point,local,
    world:(x,z)=>world(...point(x,z)),doors,lamps}
}

export const millRooms={
  'south-return':room(-15608.1,-3861.1,-15553.4,-3831.3,11.16,2,15,3.42,19.61,
    [[1,19.54,1.95],[7,19.62,1.4],[13,19.47,3]]),
  stores:room(-15595.54,-3833.55,-15578.185,-3824.701,7.34,1,3,2.13,21.44,[[0,21.57],[2,21.54]]),
  main:room(-15569.8,-3878.7,-15539.5,-3860.6,10.31,4,6,2.56,17.96,[[1,17.61,2,true],[4,17.8,2,true]]),
  // A through bay opposite the mapped island footbridge is inferred.
  upper:room(-15599.8,-3893.1,-15570.6,-3879,8.83,2,8,2.57,18.12,[[2,17.92,2,true],[6,17.77,2,true],[6,16.36,5.4]]),
  east:room(-15539.3,-3860.4,-15528.1,-3854.1,9.75,2,3,2.31,17.83,[[1,17.76,2,true]]),
  south:room(-15655.4,-3884.4,-15608.2,-3861.2,14.91,2,13,3.74,19.84,[[0,19.71],[6,19.5],[11,20.07]]),
  drying:room(-15653.6,-3873.9,-15624.27,-3860.31,4.31,1,8,1.71,20.57,[[1,20.63],[5,20.15,3]]),
  'drying-return':room(-15624.27,-3860.31,-15596.4,-3847.4,4.31,1,7,1.71,20.94,[[1,21.15],[5,20.63,3]]),
  furnace:room(-15538.41,-3832.38,-15527.76,-3827.29,24.33,1,3,2.18,19.04,[[1,18.89]]),
  leat:room(-15510.6,-3849.6,-15477.8,-3830,9.47,2,10,3.31,17.62,[[0,17.54],[5,17.45]]),
  street:room(-15542.85,-3811.3,-15508.77,-3797.8,11.36,3,9,3.04,19.92,[[0,19.89],[3,18.32,6,true]]),
  cross:room(-15504.58,-3808.56,-15493.65,-3832.34,17.28,3,6,3.17,18.48,[[1,17.89,3],[4,17.58,5]]),
  office:room(-15560.69,-3815.68,-15567.88,-3822.98,7.24,2,3,3.91,21.71,[[1,21.75,2,true,1.25]])
}
export const {from:millFrom,to:millTo,width:millWidth,depth:millDepth,floor:millFloor,
  yaw:millYaw,point:millPoint,local:millLocal,world:millWorld,bays:millBays,doors:millDoors,lamps:millLamps}=millRooms['south-return']

const rooms=Object.values(millRooms)
export function millDeck(a,b){
  if(a< -15665||a> -15465||b< -3910||b> -3788)return null
  for(const room of rooms){
    const [x,z]=room.local(a,b)
    if(Math.abs(x)>room.width/2)continue
    if(z<=0&&z>=-room.depth)return room.floor
    for(const door of room.doors){
      const t=(door.rear?door.z-z:z)/door.length
      if(t>=0&&t<=1&&Math.abs(x-door.x)<door.width/2+.12)return room.floor+(door.level-room.floor)*t
    }
  }
  return null
}

// West drying ground. Stations advance by one pair of uprights.
// Both the scaffold and the tenter hands use these survey points.
export const workingTenter=[-15755,-3870,-15663,-3835.4]
export const tenterPitch=4.2,tenterWalk=2.488

// The two surveyed race points locate the pit and fix downstream +X.
// No measured speed survives here. Five rpm gives 1.26 m/s at the rim.
const from=[-15573.1,-3872.2],to=[-15565.2,-3867.7]
const a=(from[0]+to[0])/2,b=(from[1]+to[1])/2
export const millRace={
  from,to,a,b,yaw:Math.atan2(to[1]-from[1],to[0]-from[0]),water:windrushLevel(b),
  radius:2.41,width:1.81,floats:24,dip:.56,drive:7.18,radians:Math.PI/6
}
// Inferred service walk in the race frame. Turn behind the end post
// of the island F.B. at (-12.11,9.95) before descending to the wheel.
export const millPath=[[-16,11.64],[-14,11.38],[-11,11.1],[-9,10.31],[-4,6.72],
  [4,6.84],[14,7.57],[29,8.55],[43,8.94]]
