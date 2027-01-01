// West front on Hanley's turning yard. The set-out is from the OS
// plot and Kinder's elevation. The stair and deck levels are inferred.
export const towerWidth=Math.hypot(1.3,9.3),towerDepth=9.4,towerBearing=Math.atan2(9.3,1.3)
const c=1.3/towerWidth,s=9.3/towerWidth
export const towerPoint=(x,z)=>[237.15+c*x-s*z,431.55+s*x+c*z]
export const towerLocal=(east,south)=>{
  const a=east-237.15,b=south-431.55
  return [a*c+b*s,b*c-a*s]
}

export const floors=[.16,4,7.6,11.65,15.84]
export const stair={axis:-3.12,flight:1.16,start:4.75,going:.26,count:11,back:9.05}
const {axis,flight,start,going,count,back}=stair
export const turn=start+count*going
export const loading={centre:1.99,width:3.44,head:3.58,leaf:1.71}
const riser={x:3.6,d:8.56,w:.48},chute={x:2.3,d:5.8,w:.6}
export const slots=[[],[riser],[riser,chute],[riser,chute],[riser,chute]]

// Treads rise away from the yard on the north flight, then return on
// the south one. Carry the last rise onto the half landing itself.
export function towerLevel(east,south,feet,snap=false){
  const [x,z]=towerLocal(east,south),d=-z
  if(Math.abs(x)>towerWidth/2||d<0||d>towerDepth)return
  if(Math.abs(x)>towerWidth/2-.59||d>towerDepth-.59)return null
  const u=x-axis
  if(Math.abs(u)<flight+.23&&d>=start){
    if(Math.abs(u)>flight-.23||d>back-.23||Math.abs(u)<.23&&d<turn+.23)return null
    for(let i=1;i<floors.length;i++){
      const low=floors[i-1],high=floors[i],rise=(high-low)/(2*count)
      const step=Math.floor((d-start)/going)
      const h=d>=turn?(low+high)/2:u<0?low+(step+1)*rise:high-step*rise
      if(Math.abs(h-feet)<.31)return h
    }
    return null
  }
  let n=0
  while(n+1<floors.length&&feet>(floors[n]+floors[n+1])/2)n++
  if(!snap&&Math.abs(floors[n]-feet)>.31)return null
  if(d<.59&&(n||Math.abs(Math.abs(x)-loading.centre)>loading.width/2-.29))return null
  if(!n&&d<loading.leaf+.41&&Math.abs(Math.abs(Math.abs(x)-loading.centre)-loading.width/2)<.32)return null
  if(d>start-.24&&Math.abs(u)<flight+.2){
    if(Math.abs(u)<.2||Math.abs(u)>flight-.2||(!n&&u>0)||(n===floors.length-1&&u<0))return null
  }
  for(const hole of slots[n]){
    if(Math.abs(x-hole.x)<hole.w/2+.23&&Math.abs(d-hole.d)<hole.w/2+.23)return null
  }
  if(n===floors.length-1&&Math.min(towerWidth/2-Math.abs(x),d,towerDepth-d)<.82)return null
  return floors[n]
}
