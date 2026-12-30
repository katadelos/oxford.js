import {clearSites,freeYards} from '../world/obstacles.js'
import {inValleyWater} from '../water/valley.js'
import {inChannel} from '../water/channelLevels.js'

const {PI,cos,sin,hypot}=Math
const fraction=n=>(Math.imul(n,0x9e3779b1)>>>0)/4294967296
const stride=.92

// The same circuits go into the street tiles and the native actor survey.
// Vary the resting place on each circuit by counting whole strides between
// pauses. Companions in a pen keep their order, leaving room for a late start.
function circuit(x,z,yaw,a,b,seed,market,index=0,count=1){
  const steps=(market?3:5)+Math.floor(fraction(37*seed+5)*(market?3:6))
  const beat=1.14+.36*fraction(19*seed+6)
  const period=(steps+1)*beat+(market?4:9)+fraction(23*seed+1)*(market?6:12)
  const shift=period*fraction(17*seed+11)+1.55*fraction(7*index)
  const start=fraction(31*seed+2)+index/count
  const lap=(fraction(seed+2)<.5?1:-1)*PI*(a+b)*(1+.25*((a-b)/(a+b))**2)
  return {x,z,yaw,a,b,lap,start,steps,beat,period,shift,market}
}

export function penCircuit(x,z,yaw,width,depth,seed,index,count){
  return circuit(x,z,yaw,width/2-1.34,depth/2-1.34,seed,true,index,count)
}

function place(route,turn){
  const {x,z,yaw,a,b,lap}=route
  // First correction for nearly uniform distance around the ellipse.
  const t=turn*2*PI,angle=t+.5*(a-b)/(a+b)*sin(2*t)
  const c=cos(yaw),s=sin(yaw),u=a*cos(angle),v=b*sin(angle)
  return {x:x+c*u-s*v,z:z+s*u+c*v,
    yaw:yaw+Math.atan2(b*cos(angle),-a*sin(angle))+(lap<0?PI:0)}
}

export function cattleStep(route,time){
  const {shift,period,steps,beat,lap,start}=route
  const cycle=Math.floor((time+shift)/period)
  const t=(time+shift-cycle*period)/beat
  const weight=Math.max(0,Math.min(t,1,steps+1-t))
  const distance=t<1?.5*t*t:t<steps?t-.5:steps-.5*weight*weight
  const turn=start+stride*(cycle*steps+distance)/lap
  return {...place(route,turn),weight,phase:distance}
}

function fieldClear(route){
  const n=Math.ceil(Math.abs(route.lap)/.45)
  for(let i=0;i<n;i++){
    const {x,z,yaw}=place(route,i/n)
    const c=cos(yaw),s=sin(yaw)
    for(const u of [-.95,0,1.47])for(const v of [-.41,.41]){
      const a=x+c*u-s*v,b=z+s*u+c*v
      if(!freeYards(a,b)||!clearSites(a,b)||inChannel(a,b)||inValleyWater(a,b))return false
    }
  }
  return true
}

export function fieldCircuit([x,z,yaw,seed],herd){
  let gap=14
  for(const [a,b] of herd){
    if(x!==a||z!==b)gap=Math.min(gap,hypot(a-x,b-z))
  }
  let radius=Math.min(3.6+2.5*fraction(seed),Math.max(1.04,gap*.5-.84))
  // Keep short loops round tightly grouped animals almost circular.
  // Test the swept body against hedge, trough and water on both banks.
  for(;radius>=1;radius=Math.max(.99,radius-.5)){
    const span=Math.max(1,radius*(.7+.27*fraction(seed*3)))
    const route=circuit(x,z,yaw,radius,span,seed,false)
    if(fieldClear(route))return route
  }
  for(const distance of [1.5,3,4.5])for(let i=0;i<12;i++){
    const a=x+distance*cos(i*PI/6),b=z+distance*sin(i*PI/6)
    if(herd.some(([u,v])=>(u!==x||v!==z)&&hypot(u-a,v-b)<4))continue
    const route=circuit(a,b,yaw,1.1,1.1,seed,false)
    if(fieldClear(route))return route
  }
  throw Error('No safe cattle circuit at '+[x,z])
}
