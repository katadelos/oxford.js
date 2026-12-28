import {millBridges,castleMillLanding} from './castleMillBridgeLevels.js'
import {canalLevel} from '../../survey/lockSites.js'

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
const strips=landings.flatMap(line=>line.slice(1).map(([X,Z],i)=>{
  const [x,z]=line[i],length=Math.hypot(X-x,Z-z)
  return {x,z,length,c:(X-x)/length,t:(Z-z)/length}
}))

// Inferred returns where the tail of the apron otherwise ends
// square at the island store and beside the warehouse wicket.
export const aprons=[
  [-142.93,181.81,-.34,1.28,2.36,4.85,.88],
  [-83.38,173.86,.97,.243,2.19,2.63,.57]
].map(([x,z,u,v,width,run,drop])=>{
  const length=Math.hypot(u,v)
  return {x,z,c:u/length,t:v/length,width,run,drop}
})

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
  for(const s of aprons){
    const a=x-s.x,b=z-s.z,u=a*s.c+b*s.t
    if(u>=(s.head?0:-1.26)&&u<s.run&&Math.abs(a*s.t-b*s.c)<s.width/2)
      return Math.max(ground,canalLevel+(s.head??.503)-s.drop*Math.max(0,u)/s.run)
  }
  return null
}
