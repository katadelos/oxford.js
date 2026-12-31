import {millBridges,castleMillLanding} from './castleMillBridgeLevels.js'
import {canalLevel} from '../../survey/lockSites.js'

// Local x along the front, z out into the yard. The doors, the timber
// deck and the grading of the apron all take their levels from here.
function store(a,b,A,B,d,level){
  const w=Math.hypot(A-a,B-b),c=(A-a)/w,t=(B-b)/w,x=(A+a)/2,z=(B+b)/2
  return {a,b,A,B,w,d,level,c,t,x,z}
}
export const wharfBays={
  coal:store(-92.79,206.77,-73.39,215.19,8.21,canalLevel+.689),
  office:store(-72.57,179.53,-72.72,153.99,5.41,-4.988),
  stables:store(-129.77,161.58,-99.76,157.9,5.64,canalLevel+.987),
  landing:store(-120.93,173.54,-108.26,171.14,3.34,canalLevel+.683),
  'end-store':store(13.83,252.06,6.49,249.69,7.15,canalLevel+.974),
  'weigh-house':store(46.83,283.38,48.79,279.65,3.54,-3.348)
}
const rooms=Object.values(wharfBays)
// Infer a single flight behind the east bin. Trim it on two board
// joints. Leave both through aisles clear under the loading doors.
const pitch=(wharfBays.coal.d-.64)/37
export const coalStair={x:6.953,z:-.32-30*pitch,w:1.108,h:3.32,n:18,tread:24*pitch/18}
export function coalWalk(a,b,feet,snap,clear){
  const p=wharfBays.coal,s=coalStair
  const u=a-p.x,v=b-p.z,x=u*p.c+v*p.t,z=v*p.c-u*p.t
  const run=z-s.z,dx=Math.abs(x-s.x)
  if(run>=0&&run<s.n*s.tread&&dx<s.w/2+.194){
    if(dx>s.w/2-.197)return null
    const step=p.level+s.h*(1+Math.floor(run/s.tread))/s.n
    return snap||Math.abs(step-feet)<.28?step:null
  }
  if(feet<p.level+s.h/2)return clear?p.level:null
  if(z>-.612||z<.612-p.d||Math.abs(x)>p.w/2-.612)return null
  if(run<0&&run>-.24&&dx<s.w/2+.194)return null
  // The upper cases stand along the back wall and in the blank bay
  // between the hoists. The column bases below do not cross this floor.
  for(const [X,Z] of loftCases)if(Math.abs(x-X)<.82&&Math.abs(z-Z)<.802)return null
  return p.level+s.h
}
export const loftCases=[[-7.914,-6.843,2],[-6.702,-6.843,1],[-5.49,-6.843,1],
  [-.667,-1.354,2],[.563,-1.354,1],[4.891,-6.814,2],[3.664,-6.814,1]]

// New Road WM. A level timber bed on bearers, with short paved
// runs up to the two irons. Leave the narrow pit joint open.
export const scaleDeck={x:50.09,z:282.67,bearing:.482,level:-3.283,width:3.14,half:3.52,run:1.187,drop:.121}
const along=Math.sin(scaleDeck.bearing),across=Math.cos(scaleDeck.bearing)
function scaleLevel(a,b){
  const {x,z,level,width,half,run,drop}=scaleDeck,u=a-x,v=b-z
  if(Math.abs(u*across+v*along)>width/2)return
  const d=Math.abs(v*across-u*along)-half
  if(d<=run)return level-drop*Math.max(0,d)/run
}
// At the basin head the short slope between the sill and quay
// follows the handcart. At the office it takes out the lower yard
// grade. Positive distance runs away from either door.
export const yardRamps=[
  {bay:wharfBays['end-store'],x:0,back:false,width:1.942,run:2.58,drop:.483},
  {bay:wharfBays.office,x:8.72,back:true,width:1.582,run:1.986,drop:.152},
  {bay:wharfBays.office,x:-8.72,back:true,width:1.582,run:1.86,step:.124,drop:.549}
]
export function storeBed(a,b,h){
  for(const p of rooms){
    const x=a-p.x,z=b-p.z
    const r=Math.max(Math.abs(x*p.c+z*p.t)-p.w/2,Math.abs(z*p.c-x*p.t+p.d/2)-p.d/2)
    if(r>5.5)continue
    const weight=Math.max(0,Math.min(1,(5.5-r)/3.5))
    h+=(p.level-.119-h)*weight*weight*(3-2*weight)
  }
  return h
}
export function storeFloor(a,b){
  if(a>46&&b>277){
    const top=scaleLevel(a,b)
    if(top!==undefined)return top
  }
  for(const {bay:p,x,back,width,run,drop,step=0} of yardRamps){
    const u=a-p.x,v=b-p.z
    if(Math.abs(u*p.c+v*p.t-x)>width/2)continue
    const z=v*p.c-u*p.t,d=back?-z-p.d:z
    if(d>=0&&d<=run)return p.level-step-drop*d/run
  }
  for(const p of rooms){
    const u=a-p.x,v=b-p.z
    if(Math.abs(u*p.c+v*p.t)>p.w/2)continue
    const z=v*p.c-u*p.t
    if(z<=.042&&z>=-p.d-.042)return p.level
  }
}

// OXWOCPBA figs 8–10. Left bank looking out from Bridge 244. Follow
// the turn into the shorter arm on both sides of the tongue. Widths
// include a small bedding allowance behind the face of the coping.
const northern=[[-140,157.62],[-130.29,171.41],[-122.42,174.12],[-108.04,171.79],[-85.8,166.85]]
const tongue=[[-84.4,173.14],[-106.8,178.13],[-122.18,180.78],[-124.13,180.97],
  [-121.02,184.26],[-100.49,202.49],[-85.81,210.8],[-58.54,221.81],[-36.13,226.96],[-29.07,227.31],[7.46,239.89]]
const south=[[4.3,249.07],[-30.93,236.93],[-37.47,236.6],[-61.46,231.09],[-90.19,219.5],
  [-105.51,209.51],[-128.18,191.84],[-141.38,180.32],[-148.8,162.38]]
const terminal=[tongue.at(-1),[7.37,242.75],[6.04,246.64],south[0]]
const dock=[northern.at(-1),tongue[0]]

export const landings=[northern,tongue,south,terminal,dock]
// Keep the bed and all five rows of flags going round the four
// outer corners. The timber fender ends with the south face.
export const quayCorners=[[northern,dock],[dock,tongue],[tongue,terminal],[terminal,south]]
const returns=quayCorners.map(([first,second])=>{
  const [x,z]=second[0],[a,b]=first.at(-2),[A,B]=second[1]
  const u=Math.hypot(x-a,z-b),v=Math.hypot(A-x,B-z)
  return {x,z,c:(x-a)/u,t:(z-b)/u,C:(A-x)/v,T:(B-z)/v}
})
const strips=landings.flatMap(line=>line.slice(1).map(([X,Z],i)=>{
  const [x,z]=line[i],length=Math.hypot(X-x,Z-z)
  return {x,z,length,c:(X-x)/length,t:(Z-z)/length}
}))

// Inferred returns where the tail of the apron otherwise ends
// square at the island store and beside the warehouse wicket.
export const aprons=[
  [-142.93,181.81,-.34,1.28,2.36,4.85,.88],
  [-84.78,165.721,.976,-.217,2.09,3.07,.56],
  [-83.38,173.86,.97,.243,2.19,2.63,.57]
].map(([x,z,u,v,width,run,drop])=>{
  const length=Math.hypot(u,v)
  return {x,z,c:u/length,t:v/length,width,run,drop}
})

// Fall away from the last course of flags at the two blind ends.
// Wheels cross these joints obliquely on the turn into the stores.
for(const [line,station,width,run,drop] of [[dock,3.22,6.42,1.76,.258],[terminal,.368,5.84,2.34,.302]]){
  const [[a,b],[A,B]]=line,length=Math.hypot(A-a,B-b)
  const c=(B-b)/length,t=(a-A)/length
  aprons.push({x:a+3.34*c-station*t,z:b+3.34*t+station*c,c,t,width,run,drop,head:.51})
}

// Pacey's south kerb to the Tidmarsh coal merchant's gate.
const paceys=millBridges[1],station=17.95
aprons.push({
  x:paceys.x+station*paceys.c-paceys.t*paceys.edge,
  z:paceys.z+station*paceys.t+paceys.c*paceys.edge,
  c:-paceys.t,t:paceys.c,width:3.62,run:5.35,drop:.99,
  head:castleMillLanding(1,station)-canalLevel
})

// Two approaches from the north pavement of Hythe Bridge. The western
// one leads out onto the towing path, the eastern to the F.P. alongside
// Worcester (OS 1900, OXWOCPBA fig. 10). Grades and handrails inferred.
export const canalRamps=[
  {station:4.89,width:2.22,side:1},{station:22.14,width:2.22,side:-1}
]
export const rampRun=12
export function rampHeight(u,run){
  const top=castleMillLanding(0,u)
  return top+(canalLevel+.18-top)*run/rampRun
}

// Upper Fisher Row. The high flags follow the bank. Five inferred
// risers turn down into the 1.45 m passage between nos. 8 and 9.
export const courtSteps={x:-226.977,z:112.151,width:1.44,yaw:Math.atan2(27.58,-44.32),
  tread:.34,rise:.16,top:-6.224,count:5,landing:1.44}

// Deck applied only on the real coping or apron. Test the bridges
// first, since the side walls continue beneath the decks.
export function canalWharfLevel(x,z,ground){
  if(x< -200){
    const p=courtSteps,a=x-p.x,b=z-p.z,c=Math.cos(p.yaw),t=Math.sin(p.yaw),run=-a*t-b*c
    if(Math.abs(a*c-b*t)<=p.width/2&&run>=-p.landing&&run<p.tread*p.count)
      return Math.max(ground,p.top-Math.max(0,1+Math.floor(run/p.tread))*p.rise)
    return null
  }
  if(z<156){
    const b=millBridges[0],a=x-b.x,d=z-b.z,u=a*b.c+d*b.t,run=a*b.t-d*b.c-b.edge
    if(run>=0&&run<rampRun)for(const {station,width} of canalRamps)
      if(Math.abs(u-station)<width/2)return Math.max(ground,rampHeight(u,run))
    return null
  }
  for(const s of strips){
    const a=x-s.x,b=z-s.z,v=a*s.t-b*s.c
    if(v<-.16||v>3.34)continue
    const u=a*s.c+b*s.t
    if(u>-.39&&u<s.length+.39)return Math.max(ground,canalLevel+(v<.59?.54:.51))
  }
  for(const s of returns){
    const a=x-s.x,b=z-s.z
    if(a*s.c+b*s.t<0||a*s.C+b*s.T>0)continue
    const v=Math.max(a*s.t-b*s.c,a*s.T-b*s.C)
    if(v>=0&&v<=3.34)return Math.max(ground,canalLevel+(v<.59?.54:.51))
  }
  for(const s of aprons){
    const a=x-s.x,b=z-s.z,u=a*s.c+b*s.t
    if(u>=(s.head?0:-1.26)&&u<s.run&&Math.abs(a*s.t-b*s.c)<s.width/2)
      return Math.max(ground,canalLevel+(s.head??.503)-s.drop*Math.max(0,u)/s.run)
  }
  return null
}
