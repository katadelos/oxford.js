import {valleyBed,reaches,worcesterLake,hinkseyLake,coolingPond,minsterPond,ducklingtonPond} from '../water/valley.js'
import {parkLakes} from '../survey/eynshamPark.js'
import {streamLine} from '../survey/castleSurvey.js'
import {grid,world} from '../survey/southRoads.js'
import {extent,horizon} from '../data/heights.js'

const [left,top,interval,cols,lines]=horizon
const [west,north,step,n,rows]=extent
const width=(n-1)*step,depth=(rows-1)*step,east=west+width,south=north+depth

// Shared by the site packer, local survey tools and terrain tiles.
export function reliefHeight(valley,x,z){
  const u=Math.max(0,Math.min((x-left)/interval,cols-1.00001))
  const v=Math.max(0,Math.min((z-top)/interval,lines-1.00001))
  const i=Math.floor(u)+cols*Math.floor(v)
  const f=u%1,g=v%1
  const a=valley[i]*(1-f)+valley[i+1]*f
  const b=valley[i+cols]*(1-f)+valley[i+cols+1]*f
  return (a*(1-g)+b*g)/100-24
}

const channels=[]
function levelWater(points,width,height){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z
    channels.push({x,z,dx,dz,width,height})
  }
}
levelWater(streamLine,8,-7.18)
function bankMask(){
  // Only grade near the surveyed water and quays. Mark 16×16 sample
  // tiles once, avoiding millions of coordinate conversions on dry land.
  const cols=Math.ceil(n/16),size=16*step
  const wet=new Uint8Array(cols*Math.ceil(rows/16))
  function mark(x,z,X,Z,pad){
    const left=Math.max(0,Math.floor((Math.min(x,X)-pad-west)/size))
    const right=Math.min(cols-1,Math.floor((Math.max(x,X)+pad-west)/size))
    const top=Math.max(0,Math.floor((Math.min(z,Z)-pad-north)/size))
    const bottom=Math.min(Math.ceil(rows/16)-1,Math.floor((Math.max(z,Z)+pad-north)/size))
    for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++)wet[j*cols+i]=1
  }
  for(const {points,width} of reaches){
    for(let i=1;i<points.length;i++){
      const [a,b,w=width]=points[i-1],[c,d,W=width]=points[i]
      mark(...world(a,b),...world(c,d),Math.max(w,W)/2+10)
    }
  }
  for(const lake of [worcesterLake,hinkseyLake,coolingPond,minsterPond,ducklingtonPond,...parkLakes.map(p=>p.bank)]){
    const points=lake.map(([a,b])=>world(a,b))
    const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
    mark(Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs),10)
  }
  for(const {x,z,dx,dz} of channels)mark(...world(x,z),...world(x+dx,z+dz),24)
  for(const [a,b,pad] of [[0,340,120],[-16774,-4510.5,52],[-16655.62,-4821.23,20]]){
    const [x,z]=world(a,b)
    mark(x,z,x,z,pad)
  }
  return wet
}
const wet=bankMask()
const nearBank=(i,j)=>wet[(j>>4)*Math.ceil(n/16)+(i>>4)]
function smooth(value,start,end){
  const t=Math.min(1,Math.max(0,(value-start)/(end-start)))
  return t*t*(3-2*t)
}
const lerp=(a,b,t)=>(1-t)*a+t*b
export function grade(i,j,sample,valley){
  let h=sample?sample/16-24:reliefHeight(valley,west+i*step,north+j*step)
  if(!nearBank(i,j)&&i*step>=80&&j*step>=80&&width-i*step>=80&&depth-j*step>=80)return h
  const x=west+i*step,z=north+j*step
  // Preserve level water, the bridge decks and the plinths on the steep
  // approach from New Road. The intervening streets retain the measured fall.
  const [a,b]=grid(x,z)
  function platform(u,v,w,d,level,blend){
    const dist=Math.max(Math.abs(a-u)-w,Math.abs(b-v)-d)
    h=lerp(level,h,smooth(dist,0,blend))
  }
  if(a> -90&&a<90&&b>270&&b<415){
    platform(2,376,31,20,-4.3,18)
    platform(51,347,18,12,-3.5,14)
    platform(-44,361,26,9,-5.83,19)
    platform(-33,303,17,17,-5.35,14)
  }
  // SP3411, New Mill. Infer the uphill yard cut from the surviving
  // diagonal range and hoist threshold. Leave the low bank and tailrace.
  if(a> -16826&&a< -16722&&b> -4563&&b< -4458){
    const x=a+16774,z=b+4510.5,w=Math.hypot(50,35)
    const u=(50*x-35*z)/w,v=(35*x+50*z)/w
    const outside=Math.max(-u-1,u-33,-v-23,v-3)
    const yard=20.33+.004*Math.max(0,u)-.004*v
    h=lerp(Math.min(h,yard),h,smooth(outside,0,7))
  }
  // Round the cart track over the crest above the mill. Match the
  // measured approaches either side of the abrupt change in slope.
  if(Math.abs(a+16655.62)<20&&Math.abs(b+4821.23)<20){
    const x=a+16655.62,z=b+4821.23,w=Math.hypot(128,212)
    const u=(128*x-212*z)/w,v=(212*x+128*z)/w
    h=lerp(33.24+.076*u-.0028*u*u,h,smooth(Math.max(Math.abs(u)-6,Math.abs(v)),2,9))
  }
  let floor=Infinity
  if(a<35&&a> -710&&b> -965&&b<520)for(const {x,z,dx,dz,width,height} of channels){
    if(Math.abs(a-x)>Math.abs(dx)+22||Math.abs(b-z)>Math.abs(dz)+22)continue
    const t=Math.max(0,Math.min(1,((a-x)*dx+(b-z)*dz)/(dx*dx+dz*dz)))
    const dist=Math.hypot(a-x-t*dx,b-z-t*dz)
    if(dist<=width)floor=Math.min(floor,height)
    h=lerp(height,h,smooth(dist,width,width+12))
  }
  h=Math.min(floor,valleyBed(a,b,h))
  // Blend once at the sample points, before either CPU or GPU interpolation.
  const edge=Math.min(x-west,east-x,z-north,south-z)
  return edge<80?lerp(reliefHeight(valley,x,z),h,smooth(edge,0,80)):h
}

// Encode an entire row of the survey in the units consumed by WebGL.
export function gradeRow(field,to,samples,from,columns,j,valley){
  const edge=Math.min(j,rows-1-j)*step<80
  for(let i=0;i<columns;){
    const stop=Math.min(columns,i+16)
    if(edge||nearBank(i,j)||Math.min(i,n-stop)*step<80){
      for(;i<stop;i++)field[to+i]=Math.round((grade(i,j,samples[from+i],valley)+32)*256)
    }else for(;i<stop;i++){
      const raw=samples[from+i]
      field[to+i]=raw?raw*16+2048:Math.round((reliefHeight(valley,west+i*step,north+j*step)+32)*256)
    }
  }
}
