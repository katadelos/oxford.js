import {material} from '../../architecture/materials.js'
import {site} from '../../core/site.js'
import {gradeTerrain,heightAt} from '../../landscape/terrain.js'
import {broadleaf} from '../../landscape/trees.js'
import {angle,grid,world} from '../../survey/southRoads.js'
import {recordFlag} from '../../survey/streetProfile.js'
import {lamp} from '../central/pavement.js'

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

export function witneyHill(g){
  const wall=material('rubble','#948572'),cap='#c3b79f'
  const flags=['#b9ac94','#c1b6a3','#b5a994','#c4b7a4','#c2b39c']
  for(let b=-3229.5;b< -3130;b++){
    const a=edge(b),f=site(0,0,a,b)
    const stair=Math.abs(b-steps)<1
    function slab(l,r,depth,colour,recess=0){
      const d=(l+r)/2,y=surface(b,d)-f.height-recess
      const along=surface(b+.49,d)-surface(b-.49,d)
      const across=(surface(b,l+.01)-surface(b,r-.01))/(r-l-.02)
      f.box(-d,y-depth/2,0,r-l+.003,depth,1.006,colour,0,Math.atan(across),-Math.atan(along))
    }
    if(stair){
      for(let i=0;i<risers;i++)slab(i*run/risers,(i+1)*run/risers,1.23,cap)
      f.obstacle(-run/2,Math.sign(b-steps)*.5,run,.07)
    }else{
      slab(.035,.4,1.52,wall,.13)
      slab(0,.41,.131,cap)
      if(interpolate(b,2)>.2)f.obstacle(-.09,0,.18,1)
    }
    const end=width(b)
    if(!stair)slab(.41,run,.27,flags[Math.abs(b-.5)%5])
    const start=stair?run:.41
    recordFlag?.(...world(a-(end+start)/2,b),-angle-Math.PI/2,1,end-start,0,levels)
    for(let i=0;i<6;i++){
      const span=(end-run)/6,d=run+i*span
      slab(d,d+span,.28,flags[Math.abs(b-.5+3*i)%5])
    }
  }
  for(const [b,h] of [[-3219,12.4],[-3202,13.8],[-3180,15.3],[-3166,13.4],[-3148,14.2]]){
    const a=edge(b)-1.28
    broadleaf(g,a,b,h,true)
    site(0,0,a,b).obstacle(0,0,.61,.61)
  }
  lamp([edge(-3190)-.76,-3190],surface(-3190,.76)-ground(edge(-3190)-.76,-3190))
}
