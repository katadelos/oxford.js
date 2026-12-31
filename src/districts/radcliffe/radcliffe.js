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
import {tree,standard,shrub} from '../../landscape/trees.js'
import {mitres} from '../../survey/streetProfile.js'
import {gardenWall} from '../west/newRoadEdges.js'
import {schoolsPoint} from '../../survey/radcliffeSurvey.js'
import {squareGround} from './squareGround.js'
import {cameraEnclosure} from './cameraExteriorFence.js'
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
  // Carry the outer arris through the changes of bearing. The taller
  // stretch facing the square stops at the corner pier. Weathering
  // and the breaks in the covering stones are inferred.
  const outer=mitres(edge).map(([a,b],i)=>[edge[i][0]+.29*a,edge[i][1]+.29*b])
  gardenWall(outer.slice(0,5),2.68,{width:.58})
  gardenWall(outer.slice(4,6),3.49,{width:.58})
  gardenWall(outer.slice(5),2.68,{width:.58})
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
    [[599.86,49.13],[604.1,75.22],1.89]
  ])flags(s,p,q,w)
  squareGround()
  // Keep the standards at the outside of the flags, clear of the
  // gate swings and the carriageway. Exact stations inferred.
  lamp([613,43.12])
  for(const p of [[558.78,145.54],[596.63,107.87],[616.04,154.28],[568.68,180.27]])lamp(p,.085)
  planting(s)
  // Return the pavement around the rounded corner of Hertford.
  const [x,z]=world(602.72,48.46)
  s.cyl(x,-.064,z,2.97,2.97,.26,'#b9af97',24)
}
export function* radcliffe(s){
  radcliffeBroad();yield
  radcliffeHertford(s);yield
  hertfordWest(s);yield
  hertfordNorth(s);yield
  hertfordBridge();yield
  oldSchools();yield
  yield* radcliffeCamera(s)
  yield
  yield* prepareGlass()
  radcliffeMary();yield
  passageLamp();yield
  radcliffeColleges(s);yield
  enclosure();yield
  schoolsCourt(s);yield
  walks(s);yield
}

// Taunt POX0110237 (1901), looking back across the north rail of
// St Mary's. Separate low crowns, a young tree and open stretches
// of grass. Species, heights and the planting behind the rail along
// the High are estimates. Leave the sightline to the tower open.
function planting(s){
  for(const [x,z,h] of [[503,135,12],[511,130,14],[524,126,10],[540,123,8]])tree(s,...world(x,z),h)
  for(const [x,z,h] of [[588.8,249.2,4.9],[601.63,246.29,5.78],[610.25,244.4,5.16],
    [631,237,4.3],[585.14,218.6,5],[592.72,207.18,4.35]]){
    standard(s,...world(x,z),h,'maple',{spread:.76,diameter:.032})
  }
  for(const [x,z,h] of [
    [578.79,209.41,1.32],[579.61,210.55,1.57],[580.4,209.03,.96],
    [583.31,208.45,.88],[584.09,208.41,1.13],[585.17,208.23,1.26],[586.06,207.83,.76],
    [590.94,207.09,1.12],[591.86,206.9,1.42],[593.23,206.58,.95],[594.11,206.38,1.16],
    [598.5,205.72,.83],[599.21,205.66,1.04],[606.19,204.33,.96],[606.98,204.14,.86],
    [619.39,201.99,1.16],[620.42,201.84,1.37],[621.17,202.56,1.04],
    [581.11,216.87,1.32],[581.36,217.93,1.19],[581.45,219.12,1.49],[581.91,220.57,1.25]
  ])shrub(s,...world(x,z),h)
}
