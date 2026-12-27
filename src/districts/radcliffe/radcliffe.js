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
import {catteWalk,cameraCentre,cameraYaw,schoolsPoint} from '../../survey/radcliffeSurvey.js'
import {cameraEnclosure,cameraWalk} from './cameraExteriorFence.js'
import {radcliffeCamera} from './radcliffeCamera.js'
import {radcliffeMary} from './radcliffeMary.js'
import {oldSchools} from '../../university/oldSchools.js'
import {schoolWalks,schoolApproaches} from '../../university/oldSchoolsCourt.js'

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
export function enclosure(){
  cameraEnclosure()
  // Exeter Fellows' Garden raised walk and the wall to Brasenose Lane.
  const edge=[[481.5,123.46],[489.18,147.17],[515.3,142.8],[540.1,139.5],[557.42,136.37],[552.4,117.8],schoolsPoint(-6.14,-.19)]
  for(let i=1;i<edge.length;i++)fence(edge[i-1],edge[i],i===5?3.6:2.79,0)
  for(const p of [edge[4],edge[5],edge[6]])pier(p,3.67,.58)
}
export function schoolsCourt(s){
  const p=schoolsPoint
  schoolApproaches(s)
  fence(p(-41.5,-39.48),p(-41.5,-57.55),2.38,0)
  fence(p(-41.5,-57.55),p(-34.6,-57.55),.56,1.82)
  for(const x of [-41.5,-34.6])pier(p(x,-57.55),2.66,.69)
  fence(p(-6.14,-11.2),p(-6.14,-.19),2.66,0)
}
export function walks(s){
  schoolWalks(s)
  for(const [p,q,w] of [
    [[587.8,35.5],[612.5,36.1],1.88],[[612.5,36.1],[629.5,37.36],1.88],
    [[602.05,45.51],[611.78,43.88],1.88],[[611.78,43.88],[631.61,44.76],1.88],
    [[599.86,49.13],[604.1,75.22],1.89],
    [[442.9,162.94],[477,152.44],.84],[[477,152.44],[560.21,141.31],.84],
    [[557.5,143.4],[571,191.38],1.15],[[571,191.38],[573.93,208.5],1.01],
    [[552.95,118.72],[596.02,107.84],1.6],
    [[578.2,207.3],[621.8,199.37],1.65],[catteWalk[0],catteWalk[1],1.03],
    [catteWalk[1],catteWalk[2],1.03],[[584.49,254.3],[638.27,239.89],1.71],
    [[584.08,58.47],[596.63,106.84],1.56],
    [[602.85,202.9],[604.94,212.45],2.83],cameraWalk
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
