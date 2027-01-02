// Golden Cross, 1907. Coordinates along and across the yard from the
// carriage entrance. Pantin figs 15–16. Fit the subdivided rooms to the
// five west oriels and little square light beside the first. The sixth
// oriel lights the room over the cross passage.
export const hotelFloor=.15,bedFloor=3.35
export const hotelStair={x:21.95,width:1.36,start:-5.905,going:.22,count:18}
export const chamberPlan=[
  // west, east, door, bed centre, dressing stand
  [6.36,10.58,8.36,7.219,10.27],
  [10.58,13.38,11.342,12.587,10.903],
  [13.38,16.51,14.284,15.729,13.707],
  [16.51,21.27,17.845,20.438,16.833],
  [22.63,25.86,24.30,23.38,25.51],
  [25.86,31.25,26.7,28.71,26.21]
]
export const diningBays=[[9.50,12.30,-4.82],[15.60,18.40,-4.58]]
// Fig. 15, 650 px / 100 ft. Inside of west gable (303) to screens
// (584) = 13.18 m. j (443) is the line of the former division.
export const screens=19.598,joint=12.93
export const gallery=x=>x<21.27?-9.07:-9.627
export const chimneys=[
  // back centre, aspect, hearth width, depth, shaft width, pots
  {x:9.695,z:-10.96,yaw:0,w:2.91,d:.975,width:.988,n:2},
  {x:17.491,z:-10.96,yaw:0,w:2.698,d:.975,width:1.305,n:3},
  {x:31.25,z:-7.953,yaw:-Math.PI/2,w:1.97,d:.476,width:1.305,n:3}
]
export function inNorth(x,z){
  if(x<6.11||x>31.5||z< -11.25)return false
  if(x<9.1)return z<=-5.14
  if(x>=19.4)return z<=(x>=27.75?Math.min(-3.35,-4.3+(31.5-x)*.95/1.09):-4.3)
  return z<=-5.6||diningBays.some(([a,b,face])=>x>=a&&x<=b&&z<=face)
}

// The stair has no traversable undercroft. Keep the stair-head out
// of the swept corridor so a walker can turn before the first nosing.
export function northLevel(x,z,y){
  const {x:axis,width,start,going,count}=hotelStair,end=start-(count-1)*going
  const at=h=>Math.abs(y-h)<.29?h:null
  if(Math.abs(x-axis)<width/2&&z<=start&&z>end){
    if(Math.abs(x-axis)>width/2-.27)return null
    const i=1+Math.floor((start-z)/going)
    return at(hotelFloor+(bedFloor-hotelFloor)*i/count)
  }
  if(y<bedFloor-.29)return
  if(z< -10.76||z> -5.69||x<6.63||x>31&&Math.abs(z+10.42)>.30)return null
  if(z<=end&&z> -9.88&&Math.abs(x-axis)<=width/2)
    return Math.abs(x-axis)<width/2-.27?bedFloor:null
  if(x<21.27&&z< -9.81&&chimneys.some(c=>!c.yaw&&Math.abs(x-c.x)<c.w/2+.235))return null
  const wall=gallery(x)
  if(z<=wall-.293)return bedFloor
  for(const [west,east,door,bed,stand] of chamberPlan){
    if(x<=west+.28||x>=east-.28)continue
    if(z<wall+.297&&Math.abs(x-door)>.27)return null
    if(x>29.94&&z< -7.05&&z> -9.25)return null
    if(Math.abs(x-bed)<.76&&Math.abs(z+(west<21?7.167:7.38))<1.25)return null
    if(Math.abs(x-stand)<.45&&Math.abs(z+6.4)<.67)return null
    if(Math.abs(x-(door-.48))<.27&&z<wall+1.297)return null
    if(x>18.69&&x<20.08&&z< -8.21||x<7.15&&z> -6.14)return null
    return bedFloor
  }
  return null
}
