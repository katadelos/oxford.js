import {hertfordBridge} from '../../colleges/hertfordBridge.js'
import {hertfordNorth} from '../../colleges/hertfordNorth.js'
import {radcliffeHertford} from '../../colleges/radcliffeHertford.js'
import {radcliffeBroad} from './radcliffeBroad.js'
import {radcliffeColleges} from '../../colleges/radcliffeColleges.js'
import {site} from '../../core/site.js'
import {world,angle} from '../../survey/southRoads.js'
import {tree} from '../../landscape/trees.js'
import {lawn,cameraCentre,cameraYaw} from '../../survey/radcliffeSurvey.js'
import {radcliffeCamera} from './radcliffeCamera.js'
import {radcliffeMary} from './radcliffeMary.js'
import {oldSchools} from '../../university/oldSchools.js'

// Crossing of the two passage axes in Old Schools, looking at the Five Orders.
export const bodleianView=['Bodleian',564.34,88.77,72.6]

export const radcliffeViews=[
  ['Radcliffe Camera',581.4,205.7,9.5,1.68,20.8],
  ['Camera steps',572.24,114.81,158,1.7,21],
  ['St Mary’s tower',605.9,215.9,344,32.45,-9.5],
  ['Radcliffe Square',619.1,187.7,309,1.68,19.8],
  ['Brasenose Lane',541,143.17,82,1.7,9],
  ['All Souls',619.55,157.22,75,1.7,14],
  ['Old Schools',578.45,145.4,346,1.7,12],
  ['Schools passage',571.53,117.4,346,1.7,2],
  ['Tower of Five Orders',551.81,91.11,76,1.7,22],
  ['Catte Street',597.2,104.4,342,1.7,14],
  ['Bridge of Sighs',591.8,39.65,92,1.7,13.5],
  ['Hertford Bridge east',625,41.8,264,1.7,11],
  ['Hertford Old Quad',621,67,150,1.7,12],
  ['Hertford Chapel',623,76,142,1.7,21],
  ['Hertford New Quad',594.3,10.1,145,1.7,20],
  ['Smith Gate',569.8,31.5,78,1.7,19],
  ['Hertford from above',552,55,78,60,-41],
  ['Hertford College',592,82,80,1.7,16],
  ['Clarendon Building',541.92,3.2,166,1.7,19],
  ['Sheldonian Theatre',524.67,84.7,346,1.7,27],
  ['University Church',570.5,165.3,146,1.7,25],
  ['Radcliffe Square from above',624,246,340,105,-46],
  ['Radcliffe plan',589.5,156.9,0,254,-89.95]
]
const iron='#32322c',plinth='#94846d',cap='#d1c3a4',brass='#977c45'
function between(p,q){
  const [a,b]=p,[x,z]=q,w=Math.hypot(x-a,z-b)
  return [site(w/2,0,(x+a)/2,(z+b)/2,Math.atan2(z-b,x-a)),w]
}
// Short sections of stone coping follow the surveyed grade. Each length of
// ironwork sits on one sill. The precise finial profile is conjectural.
function fence(p,q,base=.21,bars=1.14){
  const length=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.ceil(length/2.97)
  const at=i=>p.map((v,k)=>v+(q[k]-v)*i/n)
  for(let i=0;i<n;i++){
    const [s,w]=between(at(i),at(i+1))
    const d=base>1?.58:.36
    s.box(w/2,base/2-.23,0,w+.04,base+.46,d,plinth)
    s.box(w/2,base-.04,0,w+.05,.135,d+.085,cap)
    s.obstacle(w/2,0,w,d)
    if(!bars)continue
    for(const y of [.15,bars-.15])s.box(w/2,base+y,0,w+.04,.043,.066,iron)
    const m=Math.round(w/.149)
    for(let j=0;j<m;j++){
      const x=j*w/m
      s.box(x,base+bars/2,0,j?.026:.068,bars,j?.026:.068,iron)
      if(j)s.cyl(x,base+bars+.022,0,.004,.046,.134,iron,4)
      else s.ball(x,base+bars+.014,0,.068,.095,.068,iron)
    }
  }
}
function pier(p,h=2.48,w=.76){
  const s=site(0,0,...p)
  s.box(0,h/2-.24,0,w,h+.48,w,plinth)
  for(const y of [.19,h-.29,h])s.box(0,y,0,w+.18,.16,w+.18,cap)
  s.cyl(0,h+.21,0,w*.47,w*.71,.27,cap,4,0,0,Math.PI/4)
  s.obstacle(0,0,w,w)
}
function enclosure(){
  // The OS outline has straight sides and two different end curves.
  for(const k of [-1,1]){
    let p=lawn(k*1.53,-38.5)
    pier(p,1.34,.38)
    for(let i=1;i<=14;i++){
      const a=.081+(Math.PI/2-.081)*i/14
      const q=lawn(k*18.79*Math.sin(a),-19.64-18.91*Math.cos(a))
      fence(p,q);p=q
    }
    const end=lawn(k*18.79+.36,20.39)
    fence(p,end);p=end
    for(let i=1;i<=16;i++){
      const a=i*Math.PI/32,q=lawn(.36+k*18.79*Math.cos(a),20.39+18.67*Math.sin(a))
      fence(p,q);p=q
    }
  }
  // Exeter Fellows' Garden raised walk and the wall to Brasenose Lane.
  const edge=[[481.5,123.46],[489.18,147.17],[515.3,142.8],[540.1,139.5],[557.42,136.37],[552.4,117.8],[547,119.15],[544.1,107.8]]
  for(let i=1;i<edge.length;i++)fence(edge[i-1],edge[i],i===5?3.6:2.79,0)
  for(const p of [edge[4],edge[5],edge[6]])pier(p,3.67,.58)
  // Churchyard. Leave the gate on each axis open to its steps.
  const nw=[577.15,208.51],ne=[622.68,200.3],sw=[585.67,252.41],se=[637.99,238.13]
  const north=[[600.87,204.24],[604.8,203.52]],south=[[591.8,250.74],[595.7,249.68]]
  for(const [p,q] of [[nw,north[0]],[north[1],ne],[ne,se],[sw,nw]])fence(p,q,.49,1.26)
  for(const [p,q] of [[sw,south[0]],[south[1],se]])fence(p,q,1.11,.69)
  for(const p of [...north,...south])pier(p)
  for(const p of [nw,ne,sw,se])pier(p,1.57,.53)
}
function flags(s,p,q,width){
  const d=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.round(d/.91)
  const yaw=-angle-Math.atan2(q[1]-p[1],q[0]-p[0])
  for(let i=0;i<n;i++){
    const t=(i+.5)/n,[x,z]=world(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t)
    s.box(x,-.055,z,d/n-.013,.25,width,['#b6aa95','#cabda4','#b8ab91','#b9b09e','#c4b596'][i%5],yaw)
  }
}
function walks(s){
  for(const [p,q,w] of [
    [[587.8,35.5],[612.5,36.1],1.88],[[612.5,36.1],[628.8,37.1],1.88],
    [[602.05,45.51],[611.78,43.88],1.88],[[611.78,43.88],[631.61,44.76],1.88],
    [[599.86,49.13],[604.1,75.22],1.89],
    [[442.9,162.94],[477,152.44],.84],[[477,152.44],[560.21,141.31],.84],
    [[557.5,143.4],[571,191.38],1.15],[[571,191.38],[575.88,222.52],1.01],
    [[575.88,222.52],[579.81,253.2],1.01],[[552.95,118.72],[596.02,107.84],1.6],
    [[578.2,207.3],[621.8,199.37],1.65],[[601.9,118.13],[615.1,159.47],1.03],
    [[615.1,159.47],[625.41,198.37],1.03],[[584.49,254.3],[638.27,239.89],1.71],
    [[540.21,67.58],[583.49,56.94],1.42],[[584.08,58.47],[596.63,106.84],1.56],
    [[558.19,64.28],[570.5,113.2],1.84],[[548.21,92.81],[592.6,81.67],1.94],
    [[602.85,202.9],[604.94,212.45],2.83],[lawn(0,-39.32),lawn(0,-20.8),2.51]
  ])flags(s,p,q,w)
  // Return the pavement around the rounded corner of Hertford.
  const [x,z]=world(602.72,48.46)
  s.cyl(x,-.064,z,2.97,2.97,.26,'#b9af97',24)
}
function lamp(p){
  const s=site(0,0,...p)
  s.cyl(0,.16,0,.143,.21,1.06,iron)
  s.cyl(0,1.95,0,.057,.092,2.82,iron)
  for(const h of [.73,.86,2.81,3.28])s.cyl(0,h,0,.13,.13,.088,iron)
  s.cyl(0,3.62,0,.308,.19,.64,{gas:'#e3dabc'},4)
  for(let k=0;k<4;k++){
    const a=k*Math.PI/2,c=Math.cos(a),t=Math.sin(a)
    s.beam(.19*c,3.3,.19*t,.32*c,3.94,.32*t,.031,iron)
  }
  s.cyl(0,4.03,0,.12,.39,.218,iron,4)
  s.cyl(0,4.17,0,.082,.12,.11,brass)
  s.obstacle(0,0,.36,.36)
}
export function radcliffe(s){
  radcliffeBroad(s)
  radcliffeHertford(s)
  hertfordNorth(s)
  hertfordBridge()
  oldSchools()
  radcliffeCamera(s,...cameraCentre,cameraYaw)
  radcliffeMary()
  radcliffeColleges(s)
  enclosure()
  walks(s)
  for(const p of [[613,43.12],[555.8,135.72],[578.35,207.12],[596.91,107.53],[614.12,150.71],[570.2,186.63]])lamp(p)
  // Planting inferred from the Fellows' Garden and early views of the High.
  for(const [x,z,h] of [[503,135,12],[511,130,14],[524,126,10],[540,123,8],
    [588.8,249.2,4.9],[601.63,246.29,5.78],[610.25,244.4,5.16],[631,237,4.3],[585.14,218.6,5]]){
    tree(s,...world(x,z),h)
  }
}
