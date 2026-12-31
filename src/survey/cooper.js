// Quinton's April 1902 plan, CEDBP 206 NS (Woolley fig. 20). Read it
// from the station. x increases westwards, d back from Park End Street.
// The stair, three partitions round its landing and the hoist line up
// through the three upper plans. Heights and tread count are inferred.
import {plantBlocks} from './cooperPlant.js'

export const cooperFront=[-353.26,259.86,-371.78,261.06]
const [a,b,A,B]=cooperFront
const worksWidth=Math.hypot(A-a,B-b)
const c=(A-a)/worksWidth,s=(B-b)/worksWidth,east=(a+A)/2,south=(b+B)/2
export const cooperPoint=(x,d)=>[east+c*x+s*d,south+s*x-c*d]
export const cooperFloors=[.16,3.79,7.12,10.89]
export const worksDepth=13.74,backWall=23.11,endWall=28.42,returnWall=worksWidth/2-5.12
export const well={x:-3.55,width:1.34,start:9.37,going:.275,steps:10,back:13.42}
const {x:axis,width,start,going,steps,back}=well
export const turn=start+going*steps

// Each screen carries its clear openings. The same piers stop a
// shoulder in the assembled scene and support the door linings.
export const worksPlan=cooperFloors.map(()=>({screens:[],blocks:[],fittings:[]}))
function screen(n,across,line,left,right,gaps=[],thickness=.16){
  const {screens,blocks}=worksPlan[n]
  const piers=[]
  let edge=left
  function fill(to){
    if(to<=edge)return
    const centre=(edge+to)/2,length=to-edge
    piers.push([centre,length])
    blocks.push(across?[centre,line,length,thickness]:[line,centre,thickness,length])
  }
  for(const [u,w] of gaps){
    fill(u-w/2)
    edge=u+w/2
  }
  fill(right)
  screens.push({across,line,piers,gaps,thickness})
}
const cross=(n,...args)=>screen(n,true,...args)
const along=(n,...args)=>screen(n,false,...args)
function stock(n,kind,x,d,w,l,yaw=0){
  const {blocks,fittings}=worksPlan[n]
  const long=Math.abs(Math.sin(yaw))>.5
  fittings.push({kind,x,d,w,l,yaw})
  blocks.push([x,d,long?l:w,long?w:l])
}
const half=Math.PI/2
const {blocks:ground}=worksPlan[0]
for(const k of [-1,1]){
  along(0,k*1.98,.16,worksDepth,[[4.55,1.62],[8.15,1.76]],.28)
  cross(0,6.86,k<0?-8.96:2.12,k<0?-2.12:8.96,[[k*3.04,1.34]])
  for(const d of [4.55,8.15])for(const j of [-1,1]){
    const w=d<6?1.62:1.76
    ground.push([k*(1.98+w/4),d+j*(w/2-.033),w/2,.087])
  }
  ground.push([k*1.548,12.98,.17,1.48],[k*5.56,.16,7.44,.32],[k*5.4,13.9,7.78,.32])
}
along(0,-5.03,6.94,13.74,[[8.14,1.38]])
// Card pockets and the projecting handle of the recorder.
ground.push([-1.767,6.12,.146,1.14],[-1.708,6.12,.265,.44])
cross(0,19.65,4.32,8.96,[[6.6,1.74]])
ground.push([returnWall,14.25,.34,1.02],[returnWall,19.74,.34,6.72],
  [-5.18,backWall,8.2,.6],[5.18,backWall,8.2,.6],[-8.54,27.65,2.2,2.2],...plantBlocks)
stock(0,'desk',-5.18,3.19,1.67,1.54,Math.PI)
stock(0,'seats',-8.39,3.17,2.21,.76,half)
stock(0,'files',-7.3,6.43,2.89,.61)
stock(0,'counter',6,4.43,4.5,.72)
stock(0,'radiator',8.79,2.56,1.18,.27,-half)
stock(0,'shop',6.4,6.46,4.62,.56)
stock(0,'display',6.1,.69,4.92,.61,Math.PI)
stock(0,'dispatch',7.68,10.35,3.86,1.04,-half)
stock(0,'cases',4.58,12.82,4.37,1.1)
stock(0,'flatcart',4.25,10.09,2.47,1.14)
stock(0,'orange',-7.03,12.84,3.49,1.05)
stock(0,'fruitcart',-7.35,10.11,2.47,1.14)
stock(0,'sugar',8.04,16.84,3.32,1.69,half)
stock(0,'orange',-5.41,27.4,3.49,1.05)
stock(0,'sugar',-5.35,24.37,3.32,1.69)
stock(0,'empty',4.04,27.63,6.76,.67)
stock(0,'empty',5.03,24.12,5.19,.67)

const stations=[-5.07,0,5.07],rows=[2.1,4.8]
for(const n of [1,2,3]){
  cross(n,6.86,-8.96,8.96,n===3?[[-3.66,1.37],[.06,1.52]]:[[-3.55,1.68],[5.82,1.51]])
  along(n,-5.03,6.94,13.42,[[8.15,1.41]])
  along(n,-2.07,9.1,13.42)
  cross(n,9.1,-2.15,3.7,[[-.67,1.61]])
  along(n,3.7,6.94,9.18)
  stock(n,'hoist',2.53,8,1.63,1.8)
  // Jar racks leave a longitudinal aisle to the link above the boiler.
  for(const x of [.59,2.83,5.09,8.49])stock(n,n===2?'large':'small',x,11.72,2.91,.65,half)
  if(n===3)continue
  for(const x of [-2.4,2.4])stock(n,'radiator',x,.47,1.18,.27,Math.PI)
  for(const x of stations)for(const d of rows){
    stock(n,n===1?'tie':'cut',x,d,4.04,.94)
    if(n===2)for(const u of [-1.53,-.51,.51,1.53])for(const k of [-1,1])
      worksPlan[n].blocks.push([x+u,d+.74*k,.415,.43])
  }
  for(const x of [-2.54,2.54])worksPlan[n].blocks.push([x,3.45,.26,.26])
}
worksPlan[1].blocks.push([-1.9,13.74,14.74,.65],[8.54,13.74,1.5,.65],
  [returnWall,18.42,.33,9.37],[-1.9,23.11,14.74,.65],[8.54,23.11,1.5,.65],[-8.54,27.65,2.2,2.2])
stock(1,'desk',-7.02,11.48,1.67,1.54,Math.PI)
stock(1,'files',-7.06,13.06,3.21,.61)
stock(1,'seats',-8.48,9.21,2.21,.76,half)
for(const x of [4.86,8.44])stock(1,'empty',x,18.37,7.38,.65,half)
for(const d of [23.92,27.57])stock(1,'empty',-.73,d,12.1,.65)
stock(2,'sieve',-6.79,6.38,3.35,.74)
stock(2,'tubs',7.86,6.36,1.81,.74)
stock(2,'sieve',-7.16,12.86,3.12,.83)
stock(2,'orange',-8.19,9.37,3.49,1.05,half)
along(3,-2.56,.32,6.78)
cross(3,10.58,-8.96,-5.11,[[-6.84,1.26]])
stock(3,'basins',-7,12.91,3.32,.82)
worksPlan[3].blocks.push([axis-width/2,start,width,.1])
stock(3,'pegs',-8.56,8.71,3.19,.55,half)
for(const d of rows)stock(3,'meal',-5.72,d,4.56,1.91)
for(const x of [1.8,4.56,7.32])stock(3,'cases',x,3.35,4.77,1.13,half)

function stairs(x,d,y){
  const dx=x-axis
  if(Math.abs(dx)>width+.12||d<start||d>back+.12)return
  if(Math.abs(dx)>width-.21||d>back-.2||d<turn+.18&&Math.abs(dx)<.2)return null
  const t=Math.min(steps,1+Math.floor((d-start)/going))
  for(let i=0;i<3;i++){
    const low=cooperFloors[i],high=cooperFloors[i+1],rise=(high-low)/(2*steps)
    const h=dx<0?low+t*rise:high-(d>=turn?steps:t-1)*rise
    if(Math.abs(h-y)<.31)return h
  }
  return null
}

function cooperLocal(a,b){
  const u=a-east,v=b-south
  return [c*u+s*v,s*u-c*v]
}
export function worksInside(a,b){
  const [x,d]=cooperLocal(a,b)
  return d>=0&&d<=endWall&&Math.abs(x)<=worksWidth/2
}
export function cooperLevel(a,b,y){
  const [x,d]=cooperLocal(a,b)
  if(Math.abs(x)>8.72||d>endWall-.56)return null
  const stair=stairs(x,d,y)
  if(stair!==undefined)return stair
  const n=cooperFloors.findIndex(level=>Math.abs(level-y)<.31)
  if(n<0||n>1&&d>worksDepth-.55)return null
  if(d<.56&&(n||Math.abs(x)>1.47))return null
  if(n===1&&d>worksDepth&&d<backWall&&x<returnWall+.42)return null
  for(const [u,v,w,l] of worksPlan[n].blocks)
    if(Math.abs(x-u)<w/2+.23&&Math.abs(d-v)<l/2+.23)return null
  return cooperFloors[n]
}
