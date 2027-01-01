// Morrell's, 1907. OS 25-inch with POX0081074. The gallery seen in
// Taunt HT181 fixes a common transfer floor between the two ranges.
// Set the yard thresholds above the setts and leave a full cart below.
export const brew=[[-167.28,400.51],[-157.38,400.6],[-157.82,375.74],[-168.33,376.6]]
export const rack=[[-177.94,400.39],brew[0],brew[3],[-181.75,377.16]]
export const tun=[[-142.36,361.94],[-150.94,363.96],[-145.04,392.18],[-134.13,391.85]]
export const ground=-6.99,upper=-3.26,storey=upper-ground,bridge=388.474
export const steps=21,going=.266,length=steps*going
function stair(x,z,angle){
  const c=Math.cos(angle),s=Math.sin(angle)
  const point=(u,t)=>[x+c*u-s*t,z-s*u-c*t]
  const well=[[-.82,0],[-.82,length],[.82,length],[.82,0]].map(p=>point(...p))
  return {x,z,angle,well,point,c,s}
}
export const dryStair=stair(-159.18,396.54,0)
export const wetStair=stair(-146.65,375.5,Math.PI+Math.atan2(5.9,28.22))
export const slope=4.12/16.04
export const tunAxis=z=>-144.37+(z-372.43)*slope
export const tunYaw=Math.atan(slope)

// Keep work aisles between the castings. The three omitted vessels on
// the west rank leave room for the stair and the gallery landing.
export const squares=[]
for(const z of [367.9,372.12,376.42,380.7,386.46]){
  for(const k of [-1,1]){
    if(k<0&&z>373)continue
    squares.push([tunAxis(z)+k*2.4,z,k])
  }
}
export const maltStacks=[[-165.1,378.14],[-159.91,378.14],[-160.16,382.32]]
export const caskStacks=[[-176.28,381.22],[-170.81,381.22],[-175.86,394.22],[-169.88,394.22]]
export const mill=[-164.7,381.4]
export const copper=[-164.7,395.15]
export const pump=[-159.65,384.8]
const upperBlocks=[
  ...maltStacks.map(([x,z])=>[x,z,3.5,1.6]),
  ...caskStacks.map(([x,z])=>[x,z,2.64,6.3]),
  [...mill,2.86,2.59],[...copper,1.27,1.27],[-165.19,388.12,1.28,3.82],
  [-170.21,388.12,1.36,3.82],[-164.44,398.61,3.61,1.61]
]

function region(plan){
  const sides=plan.map(([x,z],i)=>{
    const [u,v]=plan[(i+1)%4],l=Math.hypot(u-x,v-z)
    return [x,z,(v-z)/l,(x-u)/l]
  })
  return (a,b,inset=0)=>{
    for(const [x,z,c,s] of sides)if((a-x)*c+(b-z)*s<inset)return false
    return true
  }
}
const inBrew=region(brew),inRack=region(rack),inTun=region(tun)
const atBridge=(a,b)=>a>=-158.38&&a<=-144.69&&Math.abs(b-bridge)<.939
const atLoft=(a,b)=>a>=-168.62&&a<=-167.21&&Math.abs(b-385.24)<.795
const inside=(a,b)=>inBrew(a,b)||inRack(a,b)||inTun(a,b)
export function lionPlantDeck(a,b){
  if(inside(a,b))return ground
}

function flight(a,b,y,{x,z,c,s}){
  const u=Math.abs((a-x)*c-(b-z)*s),t=(z-b)*c+(x-a)*s
  if(u>1.04||t<-.25||t>length+.24)return
  if(u>.51&&(t>=0&&t<=length))return null
  if(t<0)return Math.abs(y-upper)<.32?null:undefined
  if(t>length)return Math.abs(y-ground)<.32?null:undefined
  const rise=storey/steps*Math.min(steps,Math.floor(t/going)+1)
  return Math.abs(y-ground-rise)<.32?ground+rise:null
}

export function addLionFloors(add,streetClear){
  function query(x,z,y,snap,a,b){
    const stair=flight(a,b,y,dryStair)
    if(stair!==undefined)return stair
    const wet=flight(a,b,y,wetStair)
    if(wet!==undefined)return wet
    if(Math.abs(y-upper)<.32){
      if(!atBridge(a,b)&&!atLoft(a,b)&&!inBrew(a,b,.565)&&!inRack(a,b,.565)&&!inTun(a,b,.565))return null
      for(const [u,v] of squares){
        const east=a-u,south=b-v
        if(Math.abs(east-slope*south)<1.99&&Math.abs(south+slope*east)<2.02)return null
      }
      for(const [u,v,w,d] of upperBlocks)
        if(Math.abs(a-u)<w/2+.23&&Math.abs(b-v)<d/2+.23)return null
      return upper
    }
    if(!inside(a,b))return
    return Math.abs(y-ground)<.32&&streetClear(x,z)?ground:null
  }
  add('lion',[-158,381.5],25,20,(x,z,a,b)=>inside(a,b)||atBridge(a,b),
    query,ground,upper+.18,.32,321)
}
