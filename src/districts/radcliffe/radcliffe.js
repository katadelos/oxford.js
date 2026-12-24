import {hertfordWest} from '../../colleges/hertfordWest.js'
import {prepareGlass} from './maryGlass.js'
import {passageLamp} from './marysPassage.js'
import {flags,lamp} from '../central/pavement.js'
import {hertfordBridge} from '../../colleges/hertfordBridge.js'
import {hertfordNorth} from '../../colleges/hertfordNorth.js'
import {radcliffeHertford} from '../../colleges/radcliffeHertford.js'
import {radcliffeBroad} from './radcliffeBroad.js'
import {radcliffeColleges} from '../../colleges/radcliffeColleges.js'
import {site} from '../../core/site.js'
import {world} from '../../survey/southRoads.js'
import {tree} from '../../landscape/trees.js'
import {catteWalk,lawn,cameraCentre,cameraYaw,schoolsPoint,schoolsAngle} from '../../survey/radcliffeSurvey.js'
import {radcliffeCamera} from './radcliffeCamera.js'
import {radcliffeMary} from './radcliffeMary.js'
import {oldSchools} from '../../university/oldSchools.js'

// Crossing of the two passage axes in Old Schools, looking at the Five Orders.
export const bodleianView=['Bodleian',564.34,88.77,72.6]

// These close views need the pedestrian field of view and an unrestricted
// upward look, especially under the pendants and at the foot of the tower.
export const schoolsWalkViews=[
  ['Tower of Five Orders',...schoolsPoint(4.35,-25.25),76,1.65,22],
  ['Arts End',...schoolsPoint(24.9,-25.25),256,1.65,15],
  ['Proscholium',...schoolsPoint(-2.38,-14.8),346,1.65,14],
  ['Divinity School',...schoolsPoint(-8.45,-25.25),256,1.65,9],
  ['Divinity School vault',...schoolsPoint(-24.31,-25.25),76,1.65,63],
  ['Divinity School north door',...schoolsPoint(-18.7,-44.5),167,1.65,22],
  ['Duke Humfrey’s Library exterior',...schoolsPoint(-19.37,-6),346,1.65,24],
  ['Great Gate',...schoolsPoint(52.53,-25.25),256,1.65,24]
]
export const radcliffeViews=[
  ['Radcliffe Camera',581.4,205.7,9.5,1.68,20.8],
  ['Camera steps',572.24,114.81,158,1.7,21],
  ['St Mary’s west roof',575.2,242.45,67,17.8,-19],
  ['St Mary’s south porch',598.42,258.57,332,1.69,17],
  ['St Mary’s Madonna',594.68,253.6,342,1.67,46],
  ['St Mary’s porch vault',593.03,248.59,347.5,1.87,73],
  ['St Mary’s north entrance',604.83,197.86,175,1.68,14],
  ['St Mary’s Passage',578.51,240.93,351,1.58,6],
  ['St Mary’s lamp',576.56,219,170,1.65,16],
  ['St Mary’s Entry',580.82,237.16,261.35,1.53,0],
  ['St Mary’s tower',605.9,215.9,344,32.45,-9.5],
  ['Radcliffe Square',619.1,187.7,309,1.68,19.8],
  ['Brasenose Lane',541,143.17,82,1.7,9],
  ['All Souls',612.91,170.75,28,1.7,16],
  ['All Souls Great Quad',629.58,153.73,75,1.7,17],
  ['All Souls Cloister',657.13,147.95,255,1.7,10],
  ['All Souls Codrington',654.01,165.18,345,1.7,12],
  ['All Souls Chapel',642.15,131.75,164,1.7,10],
  ['All Souls Front Quad',650.94,194.55,166,1.7,10],
  ['All Souls High Gate',661.51,251.6,347,1.7,16],
  ['Old Schools',578.45,145.4,346,1.7,12],
  ['Schools passage',571.53,117.4,346,1.7,2],
  ...schoolsWalkViews,
  ['Proscholium west door',...schoolsPoint(-15.18,-37.27),85,1.7,12],
  ['Theatre court',...schoolsPoint(36.6,-60.7),250,1.7,9],
  ['Catte Street gates',...schoolsPoint(50.88,-61.55),255,1.7,6],
  ['Exeter Fellows’ Garden',...schoolsPoint(-31,-4.85),44,1.7,13],
  ['Bodleian from above',...schoolsPoint(6,37),346,69,-42],
  ['Catte Street',597.2,104.4,342,1.7,14],
  ['Bridge of Sighs',591.8,39.65,92,1.7,13.5],
  ['Hertford Bridge east',625,41.8,264,1.7,11],
  ['Hertford Old Quad',621,67,150,1.7,12],
  ['Hertford Chapel',627.8,76,151,1.7,19],
  ['Hertford Hall',630,83,292,1.7,17],
  ['Hertford North Range',627,89,349,1.7,9],
  ['Hertford New Quad',594.3,10.1,145,1.7,20],
  ['Smith Gate',569.8,31.5,78,1.7,19],
  ['Hertford from above',552,55,78,60,-41],
  ['Hertford College',592,82,80,1.7,16],
  ['Clarendon Building',541.92,3.2,166,1.7,19],
  ['Sheldonian Theatre',519.32,85.72,356,1.7,25],
  ['Sheldonian from Broad Street',505.62,39.65,147,1.7,27],
  ['Sheldonian from above',483.14,29.82,130,27,-15],
  ['University Church',570.5,165.3,146,1.7,25],
  ['Radcliffe Square from above',624,246,340,105,-46],
  ['Radcliffe plan',589.5,156.9,0,254,-89.95]
]
const iron='#32322c',plinth='#94846d',cap='#d1c3a4'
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
  const edge=[[481.5,123.46],[489.18,147.17],[515.3,142.8],[540.1,139.5],[557.42,136.37],[552.4,117.8],schoolsPoint(-6.14,-.19)]
  for(let i=1;i<edge.length;i++)fence(edge[i-1],edge[i],i===5?3.6:2.79,0)
  for(const p of [edge[4],edge[5],edge[6]])pier(p,3.67,.58)
}
// OS 25-inch north and city sheets, the court seen from Catte Street
// and the 2013 conservation plan. Keep the central gravel and the two
// straight crossings before the 1972 repaving. Iron profiles, lanterns
// and planting within the garden wall are interpreted.
function schoolsCourt(s){
  const p=schoolsPoint
  // Return to the Clarendon along the old Catte Street boundary.
  // The centre gate stands open between a pair of narrower leaves.
  const piers=[-73.4,-65.79,-63.57,-58.69,-56.47,-50.65]
  for(const z of piers)pier(p(40.45,z),2.63,.64)
  for(const [a,b] of [[-73.4,-65.79],[-56.47,-50.65]])fence(p(40.45,a),p(40.45,b),.54,1.89)
  for(const z of [-63.57,-58.69]){
    fence(p(40.45,z),p(38.3,z),.09,2.25)
    lamp(p(39.64,z+(z< -60?-1:1)*.39))
  }
  fence(p(40.45,-73.4),p(35.38,-77.02),.54,1.89)
  fence(p(-41.5,-39.48),p(-41.5,-57.55),2.38,0)
  fence(p(-41.5,-57.55),p(-34.6,-57.55),.56,1.82)
  for(const x of [-41.5,-34.6])pier(p(x,-57.55),2.66,.69)
  flags(s,p(-19.1,-31.26),p(-18.76,-49.58),2.01)
  flags(s,p(-6.1,-35.93),p(-10.3,-35.93),1.83)
  for(const x of [12.04,25.23]){
    flags(s,p(x,-10),p(x,-11.29),1.92)
    flags(s,p(x,-40.5),p(x,-39.21),1.92)
  }
  // Old garden wall returns behind the south end of the vestibule.
  fence(p(-6.14,-11.2),p(-6.14,-.19),2.66,0)
  for(const [x,z,h] of [[-46,-11.9,8],[-33,-5,6.9],[-7.98,-9.71,4.9],[-25,-14.8,3.8],[-13.2,-14.36,4.37]]){
    tree(s,...world(...p(x,z)),h)
  }
  for(const x of [-29.5,-24.3,-19.1,-13.9,-8.7]){
    const bed=site(0,0,...p(x,-17.38),-schoolsAngle)
    bed.box(0,-.08,0,4.14,.31,2.62,'#534632')
    for(let i=0;i<8;i++){
      const t=i*2.41,h=.39+.17*Math.cos(t)
      bed.ball((i-3.5)*.48,h*.51,.57*Math.cos(t),.57,h,.74,i%2?'#526138':'#435532')
    }
    bed.obstacle(0,0,4.14,2.61)
  }
}
function walks(s){
  for(const [p,q,w] of [
    [[587.8,35.5],[612.5,36.1],1.88],[[612.5,36.1],[629.5,37.36],1.88],
    [[602.05,45.51],[611.78,43.88],1.88],[[611.78,43.88],[631.61,44.76],1.88],
    [[599.86,49.13],[604.1,75.22],1.89],
    [[442.9,162.94],[477,152.44],.84],[[477,152.44],[560.21,141.31],.84],
    [[557.5,143.4],[571,191.38],1.15],[[571,191.38],[573.93,208.5],1.01],
    [[552.95,118.72],[596.02,107.84],1.6],
    [[578.2,207.3],[621.8,199.37],1.65],[catteWalk[0],catteWalk[1],1.03],
    [catteWalk[1],catteWalk[2],1.03],[[584.49,254.3],[638.27,239.89],1.71],
    [[540.21,67.58],[583.49,56.94],1.42],[[584.08,58.47],[596.63,106.84],1.56],
    [schoolsPoint(18.65,-50.5),schoolsPoint(18.65,0),1.84],[schoolsPoint(1.51,-25.25),schoolsPoint(44.5,-25.25),1.94],
    [[602.85,202.9],[604.94,212.45],2.83],[lawn(0,-39.32),lawn(0,-20.8),2.51]
  ])flags(s,p,q,w)
  // Full-width staggered flags between the Brasenose walls and the
  // church, running up to the west porch at the south end.
  for(let j=0;j<7;j++){
    const a=j*.77
    flags(s,[572.8+a,208.76+(j%2)*.4],[579.49+a,253.84-a*.22],.749)
  }
  // Return the pavement around the rounded corner of Hertford.
  const [x,z]=world(602.72,48.46)
  s.cyl(x,-.064,z,2.97,2.97,.26,'#b9af97',24)
}
export function* radcliffe(s){
  radcliffeBroad(s);yield
  radcliffeHertford(s);yield
  hertfordWest(s);yield
  hertfordNorth(s);yield
  hertfordBridge();yield
  oldSchools();yield
  yield* radcliffeCamera(s,...cameraCentre,cameraYaw)
  yield
  yield* prepareGlass()
  radcliffeMary();yield
  passageLamp();yield
  radcliffeColleges(s);yield
  enclosure();yield
  schoolsCourt(s);yield
  walks(s);yield
  for(const p of [[613,43.12],[555.8,135.72],[596.91,107.53],[614.12,150.71],[570.2,186.63]])lamp(p)
  // Planting inferred from the Fellows' Garden and early views of the High.
  for(const [x,z,h] of [[503,135,12],[511,130,14],[524,126,10],[540,123,8],
    [588.8,249.2,4.9],[601.63,246.29,5.78],[610.25,244.4,5.16],[631,237,4.3],[585.14,218.6,5]]){
    tree(s,...world(x,z),h)
  }
}
