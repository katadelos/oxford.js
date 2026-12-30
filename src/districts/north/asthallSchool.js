import {run,face,pi,sides} from '../../architecture/range.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {material} from '../../architecture/materials.js'
import {wall,gate} from './asthallWalls.js'
import {parcel,path,gravel,clay,lawn} from '../../landscape/cover.js'
import {pad,room,range,entry,light,glazed,stone,dress,timber,cream,chimney} from './asthallFabric.js'

// Elford, 3 July 1904. POX0007623 gives 35' x 17' inside, 3 groups
// of desks, a curtain and a single door into the west cloakroom.
// POX0580696 fixes the entrances and the splay between the two yards.
const source='OS SP2811 plot 67. Elford POX0007623, 0580696, 0163150–54, 0163156–58 (1904)'
const tile='#73665a'
function schoolRoof(f){
  roofPlanes(f,{wings:[
    {width:f.w+.27,depth:6.21,z:-2.94,y:3.36,rise:3.31},
    {width:2.37,depth:3.43,z:-.989,y:3.39,rise:2.03,yaw:pi/2}
  ],colour:tile,lining:'#cfc5ac',thickness:.14})
  f.gable(0,3.48,-.09,.26,1.886,3.17,stone,pi/2)
  for(const k of sides){
    f.beam(0,5.42,.224,k*1.738,3.37,.224,.122,cream)
    for(const z of [0,-5.88])f.beam(k*5.78,6.63,-2.94,k*5.78,3.35,z+(z?-.18:.18),.142,cream)
  }
  for(let j=-13;j<=13;j++)if(Math.abs(j)>4)
    f.box(j*.412,3.294,.034,.078,.12,.29,timber)
}

export function school(){
  // The block plan separates the teacher’s garden from the lane.
  // Reserve its depth inside the small-scale hatch at the fork.
  const f=run(-22161.52,-4825.49,-22172.25,-4829.22)
  pad(f,5.88,f.datum,2.2)
  const {front,ends}=room('asthall/school',f,5.88,3.48,3.11,source,
    'Height from gable plate, colours and roof framing inferred',{roof:schoolRoof})
  glazed(front,'centre',0,1.99,2.42,2.06,4,2.38)
  for(const k of sides)front.box(k*1.49,1.47,.061,.201,4.13,.18,stone)
  front.box(0,3.84,.063,.55,.52,.133,dress)
  for(let j=-6;j<=6;j++){
    const t=j*.104
    front.box(2.08*Math.sin(t),3.03+2.08*(Math.cos(t)-.79),.038,.18,.32,.09,material('rubble','#b39d81'),0,-t)
  }
  glazed(ends[-1],'east',0,4.392,1.78,1.603,3,4.695)
  for(const k of sides)glazed(front,'class'+k,k*3.37,1.99,1.82,2.06,3,2.38)
  glazed(ends[1],'loft',0,4.392,1.78,1.603,3,4.695)
  ends[1].aperture({width:1.01,base:.04,top:2.19,through:true})
  ends[1].box(0,2.264,-.099,1.36,.144,.316,timber)
  // Short west extension. The two side walls meet the end wall of
  // the classroom. A single door opens towards the teacher's garden.
  const lobby=face(f,f.w/2+.895,-1.12)
  lobby.w=1.79
  const annex=room('asthall/cloakroom',lobby,3.64,2.44,1.28,source,
    'Door swing and eaves inferred',{roof:g=>{
      const r=face(g,0,-1.82)
      roofPlanes(r,{wings:[{y:2.365,width:2.03,depth:3.89,rise:1.33}],colour:tile,thickness:.11})
    }})
  entry(annex.front,'garden',0,1.04,2.04,'left')
  annex.ends[-1].aperture({width:1.01,base:.04,top:2.19,through:true})
  glazed(annex.ends[1],'peg-rail',0,1.54,.79,1.04,2,1.72)
  // Elford 153: benches facing across the room, wall pictures above
  // the timber dado. The plan's curtain runs between the first two banks.
  for(let i=0;i<3;i++){
    const x=(i-1)*2.84
    for(let j=0;j<3;j++){
      const z=-.87-.75*j
      f.box(x,.719,z,2.47,.066,.371,timber,0,0,.093)
      f.box(x,.443,z+.309,2.47,.064,.227,'#805f42')
      for(const k of sides)f.box(x+k*1.03,.38,z+.114,.073,.68,.532,'#4e4338')
    }
    f.obstacle(x,-1.542,2.47,2.08)
  }
  f.beam(1.19,3.22,-.31,1.19,3.22,-5.56,.041,timber)
  for(const x of [-3.22,0,3.22]){
    f.box(x,3.18,-2.94,.142,.171,5.37,timber)
    for(const k of sides)f.beam(x,3.22,-2.94+k*2.64,x,6.43,-2.94,.128,timber)
  }
  for(const x of [-4.14,-2.14,2.14,4.14]){
    f.box(x,1.95,-5.506,1.18,.839,.057,timber)
    f.box(x,1.95,-5.472,1.112,.778,.021,'#beb698')
  }
  f.box(0,.58,-5.51,10.66,1.13,.078,timber)
  f.box(0,2.04,-5.38,1.67,4.19,.45,stone)
  f.box(0,.57,-5.14,1.08,1.1,.082,'#393430')
  f.box(0,1.21,-5.11,1.56,.14,.27,dress)
  f.obstacle(0,-5.34,1.67,.53)
  f.box(0,2.67,-5.99,1.53,6.36,.75,stone)
  chimney(f,0,5.67,-5.93,2)
  f.cyl(0,7.06,-2.94,.147,.209,1.04,timber,8)
  f.ball(0,7.49,-2.94,.241,.32,.241,'#4b4844')
  // The western corner of the play enclosure turns toward the old
  // boundary. Preserve the two separate doors in the sanitary block.
  const p=f.survey
  const A=p(-8.1,1.43),B=p(-8.1,-17.74),C=p(-1.4,-17.74),D=p(4.96,-14.39),E=p(8.86,-1.22)
  parcel([A,B,C,D,E,p(8.8,1.52)],clay)
  wall([A,B,C,D,E],1.33)
  wall([p(0,-6.24),p(-4.02,-16.56)],1.47,true)
  const privy=range('asthall/playgrounds',[...p(-6.03,-16.44),...p(-1.81,-16.44)],1.3,1.96,.68,{source})
  for(const k of sides)entry(privy.front,'privy'+k,1.04*k,.81,1.69)
  const house=range('asthall/teacher',[...p(3.77,4.82),...p(8.18,4.82)],3.32,4.71,2.09,{source})
  for(const x of [-1.15,1.15])for(const y of [1.41,3.83])light(house.front,'room'+x+y,x,y,.89,1.17,2)
  entry(house.ends[-1],'side',.61,.96)
  chimney(house.front,1.74,6.72,-1.96)
  parcel([p(-7.97,1),p(-7.97,3.91),p(3.71,4.58),p(3.71,1)],lawn)
  wall([A,p(-8.1,3.92),p(1.3,4.45)],1.06,true)
  wall([p(2.84,4.54),p(3.81,4.62)],1.03,true)
  gate(p(1.3,4.45),p(2.84,4.54),{picket:true,height:1.06})
  path([p(2.06,6.55),p(2.06,.82),p(3.42,.75),p(6.58,.75),p(6.58,-1.13)],1.28,gravel)
}
