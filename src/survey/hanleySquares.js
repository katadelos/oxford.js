// Drinkwater's Pembroke Street front. Local z runs south towards the
// street. Set the working doorsill from the higher ground in the yard.
export const squareDatum=[236.53,440.33],front=[240.94,460.4]
export const width=Math.hypot(10.98,.6),bearing=Math.atan2(.6,10.98)
const c=Math.cos(bearing),s=Math.sin(bearing),half=width/2
export const squarePoint=(x,z)=>[front[0]+c*x-s*z,front[1]+s*x+c*z]
export function squareLocal(east,south){
  const a=east-front[0],b=south-front[1]
  return [a*c+b*s,b*c-a*s]
}

// End wall butts Kinder's older skew range. Carry its line through
// the small ears either side to the eaves and the slating above.
const [u,v]=squareLocal(237.8,436.2),[U,V]=squareLocal(247.1095,434.89865)
export const north=x=>v+(V-v)*(x-u)/(U-u)
export const floors=[.16,4.84],door=-19.8,opening=2.36
export const stair={z:-22.5,width:1.52,steps:26,going:.266}
stair.run=stair.steps*stair.going
stair.rise=(floors[1]-floors[0])/stair.steps
// The eight iron pillars follow the two lines on the 1888 basement
// plan. Continue those bearings through the reconstructed cask store.
export const bents=[-4.19,-8.15,-12.11,-16.07],post=1.78
export const rows=[-6,-10,-14,-17.62],side=2.86,lip=1.1

// The stairs are open to the west at store level and east at vat level.
// A blocked rail and air below the string must never snap to a landing.
export function squareLevel(east,south,feet,snap=false){
  const [x,z]=squareLocal(east,south),a=Math.abs(x)
  const n=feet>(floors[0]+floors[1])/2?1:0
  if(x>=-half-.34&&x<.57-half&&!n&&Math.abs(z-door)<opening/2-.28)return floors[0]
  if(a>half||z>0||z<north(x))return
  if(a>half-.57||z<north(x)+.6||z>-.57)return null
  const d=Math.abs(z-stair.z),run=stair.run/2
  if(d<stair.width/2+.32&&a<=run){
    if(d>stair.width/2-.23)return null
    const t=Math.min(stair.steps,1+Math.floor((x+run)/stair.going))
    const level=floors[0]+stair.rise*t
    return snap||Math.abs(level-feet)<.31?level:null
  }
  if(d<stair.width/2+.32&&a<run+.23&&(d>stair.width/2-.23||(n?x<0:x>0)))return null
  if(!snap&&Math.abs(floors[n]-feet)>.31)return null
  if(n){
    if(a>lip-.25&&a<side+lip+.29&&rows.some(r=>Math.abs(z-r)<side/2+.3))return null
  }else{
    if(z> -2.2)return null
    if(Math.abs(a-post)<.39&&bents.some(b=>Math.abs(z-b)<.39))return null
    if(a>lip-.25&&a<4.81&&rows.some(r=>Math.abs(z-r)<1.45))return null
  }
  return floors[n]
}
