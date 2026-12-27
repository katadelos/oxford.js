import {wortonBridge,burleighBridge,farmBridge,brookBridge,pondBridge,
  riverBridge,floodBridge,sluice} from '../../survey/worton.js'

// OS SP4314 BM 277.3 (railway), SP4414 BM 230.0 (Evenlode) and
// SP4308 Chilmore Bridge. Interpolate the road crowns from the bench
// marks and EA DTM beyond the banks. Widths inside the parapets.
// Share the OS axis and both landings with the highway centre line.
// RAIB 01/2024 §19 describes the single skew arch of the 1853 Yarnton
// Road bridge. The other two rail crossings follow their own GWR
// chords. Rises and wing walls inferred from the cutting and EA DTM.
function crossing(axis,width,span,top,left,right,details){
  return {...axis,end:axis.length,width,span,top,left,right,...details}
}
const crossings=[
  {a:-7834,b:-7793.2,angle:-.062,width:6.7,span:24,end:46,top:19.79,left:19.87,right:18.27,rail:.576},
  {a:-6955,b:-7737,angle:.496,width:6.1,span:9,end:21,top:5.49,left:4.52,right:4.56},
  {a:-7991,b:-2472,angle:1.289,width:6.8,span:4,end:16,top:-.69,left:-1.28,right:-1.07},
  crossing(wortonBridge,5.5,13,12.27,7.83,9.04,{rail:.414}),
  crossing(burleighBridge,5.02,16,16.94,12.94,12.15,{rail:.599}),
  crossing(farmBridge,3.1,12,15.92,13.86,10.94,{rail:.519}),
  crossing(brookBridge,7.88,4.1,3.82,3.24,3.44,{radius:2.7,rise:1.13}),
  crossing(pondBridge,5.21,3.4,3.57,3.15,3.24,{radius:2.25,rise:1}),
  crossing(riverBridge,5.62,9.3,1.68,-2.16,1.44,{radius:7.5,rise:4}),
  crossing(floodBridge,6.24,6,-1.51,-2.76,-2.66,{radius:4.3,rise:1.47}),
  crossing(sluice,1.8,2.7,-2.13,-2.18,-2.12,{timber:true}),
  // SP4311 BM 212.8 and SP4309. Keep the three pecked routes on
  // narrow timber spans. Deck levels and trestle construction inferred.
  {a:-7552,b:-4642,angle:1.798,width:5.9,span:3.8,end:13,top:.99,left:.91,right:.82,radius:1.68,rise:.58},
  // The FP west of City Farm crosses on the gravel bed at the ford.
  {a:-8864,b:-4662,angle:-1.249,width:2.64,span:2.4,end:9.49,top:7.48,left:7.98,right:8.04,ford:true},
  {a:-7991,b:-4858,angle:Math.PI/2,width:1.72,span:3.2,end:7,top:3.54,left:3.6,right:3.32,plank:true},
  {a:-6634.5,b:-6077.4,angle:1.914,width:1.5,span:8,end:13.38,top:1.7,left:1.08,right:1.5,plank:true},
  {a:-6812,b:-3958,angle:.359,width:1.56,span:4.4,end:8.54,top:-1.52,left:-1.38,right:-1.69,plank:true,westLanding:true}
]
function crown(p,x){
  const t=Math.max(0,(Math.abs(x)-p.span)/(p.end-p.span))
  return p.top+t*((x<0?p.left:p.right)-p.top)
}
function local(p,a,b){
  const c=Math.cos(p.angle),s=Math.sin(p.angle)
  return [(a-p.a)*c+(b-p.b)*s,(b-p.b)*c-(a-p.a)*s]
}
export function hanboroughDeck(a,b){
  for(const p of crossings){
    if(Math.abs(a-p.a)>p.end+4||Math.abs(b-p.b)>p.end+4)continue
    const [x,z]=local(p,a,b)
    if(Math.abs(x)<=p.end&&Math.abs(z)<=p.width/2+.24)return crown(p,x)
  }
  return null
}

export {crossings,crown,local}
