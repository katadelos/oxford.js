import {stockLoft,stockSection} from '../architecture/geometry/stock.js'
import {material} from '../architecture/materials.js'
import {railHead} from './line.js'
import {panelLength,sleeperCentres} from './trackPanel.js'

// Hince, GWR 44' 6" Rail Panels, pp.1,4 (85a.uk/templot/martweb/pdf_files/
// gwr_track_panels.pdf). The pre-war timber is nine feet by ten inches
// by five inches. 97½ lb bullhead, oak keys, two-bolt chairs. Radii and
// exposed depth estimated to suit the survey ballast and running gauge.
export const half=.748,top=railHead-.161,seat=railHead-.146
const sides=[-1,1]
const carried=finish=>({memberBand:6,finish})
const iron=colour=>material('iron',colour)
const timber=stockSection('gwr-sleeper',[
  [-.5,-.5],[-.5,.437],[-.462,.5],[.451,.5],[.5,.417],[.5,-.5]
])
export const creosote=['#534134','#49372c','#5d493b','#493d36','#47392f','#523e30','#534336']
  .map(tint=>timber(material('wood',tint)))

// Draw cross-sections in millimetres and extrude down local Z. Each
// profile shares a single compiled solid across all lengths and gradients.
function extrusion(name,w,h,points){
  return stockLoft('gwr-'+name,[-.5,.5].map(z=>points.map(([x,y])=>[x/w,y/h-.5,z])))
}

// Keep the dirty shoulder under the steel cap. The two inside faces
// at x=±.7175 establish the gauge. The foot has a second, smaller bulb.
const web=carried(extrusion('bullhead',64,133,[
  [-24,0],[-31,5],[-31,22],[-27,28],[-14,34],[-8,40],[-8,91],
  [-12,97],[-27,102],[-30.5,107],[-30.5,133],[30.5,133],[30.5,107],
  [27,102],[12,97],[8,91],[8,40],[14,34],[27,28],[31,22],[31,5],[24,0]
])(iron('#60463a')))
const crown=carried(extrusion('tread',61,14,[
  [-30.5,0],[-30.5,5],[-27,11],[-21,13],[0,14],[21,13],[27,11],[30.5,5],[30.5,0]
])(iron('#adaea7')))

export function railSegment(f,x,y,z,yaw,pitch,length){
  const c=half*Math.cos(yaw),s=half*Math.sin(yaw)
  for(const k of sides){
    runningRail(f,x+c*k,y,z-s*k,yaw,pitch,length)
  }
}

export function runningRail(f,x,y,z,yaw,pitch,length,lap=.023){
  const span=length/Math.cos(pitch)+lap
  f.box(x,y+seat+.0665,z,.064,.133,span,web,yaw,0,pitch)
  f.box(x,y+railHead-.007,z,.061,.014,span,crown,yaw,0,pitch)
}

// A single through casting. Shoulders hold the bulb down, the short
// inner jaw clears the flange, the taller outer jaw receives a driven
// oak wedge. The stepped lands near each end are the bolt seats.
const chair=carried(extrusion('oot-chair',368,109,[
  [-184,0],[-184,15],[-176,22],[-113,22],[-99,32],[-69,88],[-57,94],
  [-16,94],[-10,86],[-12,57],[-36,42],[-36,16],[34,16],[34,42],
  [48,48],[52,103],[60,109],[85,109],[94,102],[116,33],[128,22],
  [176,22],[184,16],[184,0]
])(iron('#494038')))
const key=carried(stockLoft('gwr-oak-key',[-.5,.5].map(z=>[
  [-.5,-.34,z],[-.5,.39,z],[-.36,.5,z],[.43+.105*z,.5,z],
  [.448+.102*z,-.41,z],[-.22,-.5,z]
]))(material('wood','#8d6744')))
const fish=extrusion('fishplate',21,65,[
  [-10,0],[-10,65],[10,65],[10,55],[6,46],[6,18],[10,11],[10,0]
])(iron('#493931'))
const nut=iron('#79695c')

// The outer plate is shorter to leave room to drive the key. Measure
// backwards from the first timber on each panel to its suspended joint.
function joint(f,x,y,z,yaw,pitch,c,s){
  const d=sleeperCentres[0],a=x-d*s,b=z-d*c,h=y+seat+.065+d*Math.tan(pitch)
  for(const k of sides){
    for(const j of sides){
      const u=k*(half+.019*j)
      f.box(a+u*c,h,b-u*s,.021,.065,j<0?.508:.4572,fish,yaw+(k*j<0?Math.PI:0),0,k*j*pitch)
    }
    const u=k*(half+.038)
    for(let i=-3;i<=3;i+=2){
      const v=i*.055
      f.box(a+u*c+v*s,h-v*Math.tan(pitch),b-u*s+v*c,.029,.036,.036,nut,yaw,0,pitch)
    }
  }
}

export function support(f,x,y,z,yaw,pitch,k){
  const angle=k<0?yaw+Math.PI:yaw
  f.box(x,y+top+.0545,z,.368,.109,.19,chair,angle,0,k*pitch)
  f.box(x+k*.031*Math.cos(yaw),y+top+.071,z-k*.031*Math.sin(yaw),.045,.051,.233,key,angle,0,k*pitch)
}

export function sleeper(f,x,y,z,yaw,pitch,index){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  f.box(x,y+top-.0635,z,2.7432,.127,.254,creosote[index%creosote.length],yaw,0,pitch)
  for(const k of sides)support(f,x+k*half*c,y,z-k*half*s,yaw,pitch,k)
  if(index%sleeperCentres.length===0)joint(f,x,y,z,yaw,pitch,c,s)
}

// Carry sleeper phase through surveyed chords and streamed strips.
export function timbers(from,to,place){
  const count=sleeperCentres.length
  let index=Math.floor(from/panelLength)*count
  for(;;index++){
    const s=panelLength*Math.floor(index/count)+sleeperCentres[index%count]
    if(s>=to)return
    if(s>=from)place(s,index)
  }
}
