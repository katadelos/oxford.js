import {gradeTerrain,heightAt} from '../../landscape/terrain.js'
import {grid,world} from '../../survey/southRoads.js'

// The Hill, west Market Square c.1912. OS SP3509N and POX0170232
// looking north toward the Post Office. EA 1 m road section and drop
// at the outer face, corrected for the local offset of the OS sheet.
// The opening by the lamp is visible but its exact station is inferred.
const levels=[
  [-3230,16.6,0],[-3220,16.8,.31],[-3210,17.1,.59],[-3200,17.4,.72],
  [-3195,17.6,.82],[-3185,18,.86],[-3175,18.4,.59],[-3160,18.8,.72],
  [-3150,19.1,.17],[-3140,19.2,.1],[-3130,19.4,0]
]
const edge=b=>-15419.57-.02125*(b+3220)
const steps=-3185,run=1.75,risers=6
// Flagging steps around the west shops' canted displays and returns
// to the shallower building line by the bank and hotel.
function width(b){
  let front
  if(b< -3224.5)front=-15429.42
  else if(b< -3220.5)front=-15428.72
  else if(b< -3214)front=-15429.2
  else if(b< -3210)front=-15429.15
  else if(b< -3207)front=-15429.3
  else if(b< -3180)front=-15429.97
  else if(b< -3164.5)front=-15429.55+.046*(b+3180)
  else if(b< -3164)front=-15429.09
  else if(b< -3155)front=-15429.5
  else if(b< -3147)front=-15427.89
  else if(b< -3136)front=-15427.89-.059*(b+3147)
  else if(b< -3131.5)front=-15428.58+.054*(b+3136)
  else front=-15427.31+.052*(b+3131.5)
  return edge(b)-front
}
function interpolate(b,i){
  let j=1
  while(j<levels.length-1&&b>levels[j][0])j++
  const a=levels[j-1],c=levels[j]
  return a[i]+(c[i]-a[i])*(b-a[0])/(c[0]-a[0])
}

// Remove the interpolated bank from the lower footway. Leave the
// threshold samples along the shopfronts and the east kerb untouched.
export function gradeMarket(){
  gradeTerrain(-15432,-3235,-15404,-3125,(x,z,h)=>{
    const [a,b]=grid(x,z),u=a-edge(b)
    const weight=Math.max(0,Math.min(1,(u+8)/4,(13-u)/6,(b+3230)/8,(-3130-b)/8))
    return h+weight*(interpolate(b,1)-h)
  })
}

const ground=(a,b)=>heightAt(...world(a,b))
function surface(b,d){
  const a=edge(b),lo=ground(a,b)+.09,drop=interpolate(b,2)
  const top=lo+drop,sill=ground(a-9,b)+.07
  const t=Math.min(1,d/9)
  // The upper pavement falls toward the wall from the higher house plots.
  const y=top+(sill-top)*t
  if(Math.abs(b-steps)<1&&d<run)return lo+(top+(sill-top)*run/9-lo)*Math.ceil(risers*d/run)/risers
  const base=ground(a-d,b)+.055
  return base+Math.max(0,y-base)*Math.min(1,(b+3230)/4,(-3130-b)/4)
}
export const hill={levels,edge,steps,run,risers,width,ground,surface,drop:b=>interpolate(b,2)}

// Corn Street chapel forecourt, Christian Messenger 1904/242.
// The three treads end at the closed door inside the iron fence.
export const chapelSteps={from:[-15580.27,-3080.37],to:[-15572.04,-3080.32],rise:.134,tread:.36}
const {from:[x,z],to:[X,Z],rise,tread}=chapelSteps
const centreX=(x+X)/2,centreZ=(z+Z)/2,bearing=Math.atan2(Z-z,X-x)
const c=Math.cos(bearing),s=Math.sin(bearing)
export function marketDeck(a,b){
  if(Math.abs(a-centreX)<1.1&&Math.abs(b-centreZ)<1.5){
    const x=(a-centreX)*c+(b-centreZ)*s,d=(b-centreZ)*c-(a-centreX)*s
    if(Math.abs(x)<=1.02&&d>=0&&d<4*tread)
      return ground(centreX,centreZ)+rise*Math.min(3,4-Math.floor(d/tread))
  }
  if(b< -3230||b> -3130)return null
  const d=edge(b)-a
  return d>=0&&d<=width(b)?surface(b,d):null
}
