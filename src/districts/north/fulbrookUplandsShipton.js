import {site} from '../../core/site.js'
import {face,run,pitch,passage,arch,opening,sides,pi,iron,oak,trim,lead} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {path,parcel,lawn,gravel,clay} from '../../landscape/cover.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {stoneRoof,ashlar,rubble} from './burfordStone.js'
import {light,step,house,shed,fabric} from './fulbrookPlots.js'
import {dryWall} from './duckWalls.js'

// 1913. OS 25-inch SP2717 (NLS mosaic, later revision, compare
// NHLE 1001276 citing 1921). Preserve the pre-development orchard,
// stable court and plots off Church Street. Plot divisions suggest
// dwellings, not their elevations or precise occupancies.
const evidence='OS 25-inch SP2717, Shipton-under-Wychwood'
const estimate='Thresholds, opening schedules, roof heights and back ranges'
const wall=fabric(rubble)

// NHLE 1052592. After Perkins and Bulmer, 1903–06. Two single-bay
// gables step out from three broader ones. The central window replaces
// a door; enter in the return on the south. East service levels, gable
// widths and the tower plan are inferred, the east outline simplified.
function court(){
  const f=site(0,0,-23249.8,-11025.9,pi/2+.074)
  for(const [j,x] of [-12,-6,0,6,12].entries()){
    const forward=j%2===1,w=forward?4.2:7.8,z=forward?3.25:0
    const rise=w*.49,h=forward?7.53:7.2
    const length=z+(forward?18:26.4)
    const g=face(f,x+w/2,z-length/2,pi/2)
    g.w=length
    const {ends,rear,front}=streetRange({id:'shipton/court/'+j,period:1913,
      source:evidence+', NHLE 1052592',inferred:estimate,depth:w,eaves:h,
      wall,gableEnds:sides,gableBase:-4.3,roof:{rise,cover:stoneRoof}},g)
    const west=ends[-1]
    for(const [i,u] of (forward?[0]:[-2.48,0,2.48]).entries()){
      const span=forward?2.35:i===1?1.95:1.56
      light(west,'hall-'+i,u,1.84,span,2.27,'m',forward?4:3)
      light(west,'chamber-'+i,u,5.34,span,2.11,'m',forward?4:3)
    }
    if(!forward){
      light(west,'attic',0,h+1.08,1.52,1.63,'m',2)
      for(const u of [-2.37,0,2.37]){
        for(const y of [1.76,5.33])light(ends[1],u+'-'+y,u,y,1.76,2.07,'m',3)
      }
      light(ends[1],'attic',0,h+1.02,1.32,1.46,'m')
      for(const k of sides){
        const side=k===1?front:rear
        if(j!==k*2+2)continue
        for(const u of [-10,-6,-2,2,6,10]){
          light(side,'lower-'+u,u,1.83,1.79,2.1,'m',3)
          light(side,'upper-'+u,u,5.36,1.63,1.98,'m',3)
        }
      }
    }else{
      const side=x>0?rear:front,u=(g.w/2-1.58)*Math.sign(x)
      if(x>0)step(side,'entry',u,1.52,oak,2.29,'panelled')
      else side.box(u,1.19,.035,1.52,2.38,.085,rubble)
      arch(side,u,2.26,.82,.46,.15,.155,ashlar)
      light(side,'stair',u,5.32,1.49,1.93,'m',2)
      for(const u of [-5,-12]){
        f.box(x,9,u,1.86,.42,.84,ashlar)
        for(const v of [-.56,0,.56])f.box(x+v,10.42,u,.46,3,.53,ashlar)
        for(const y of [11.8,12.06])f.box(x,y,u,1.76,.16,.73,trim)
      }
    }
    for(const k of sides){
      west.beam(k*w/2,h,.058,0,h+rise+.13,.058,.187,ashlar)
      west.box(k*(w/2-.099),h-.082,.06,.259,.34,.33,trim)
    }
    west.cyl(0,h+rise+.32,0,.106,.16,.49,ashlar,8)
    west.ball(0,h+rise+.647,0,.151,.184,.151,trim)
  }
  const tower=face(f,-18.26,-4)
  tower.box(0,4.17,0,4.72,13.1,5,wall)
  tower.block(0,0,4.72,5)
  tower.box(0,10.71,0,4.98,.22,5.24,trim)
  for(const k of sides)for(let j=-2;j<=2;j++){
    tower.box(k*2.2,11.12,j*1.16,.32,.7,.62,ashlar)
    if(Math.abs(j)<2)tower.box(j*1.1,11.12,k*2.32,.58,.7,.36,ashlar)
  }
  for(const y of [2,5.54,8.85])opening(face(tower,0,2.5),0,y,1.49,1.64,2)
}

// NHLE 1001276. Two open gates on the same axis across the forecourt.
// The square plinth and overhanging cap mark the break in the low wall.
function grounds(g){
  const axis=run(-23298.5,-11032.05,-23298.95,-11026.05)
  const trees=[]
  for(const k of sides){
    for(const z of [0,-22]){
      const pier=face(axis,k*2.54,z)
      pier.block(0,0,.81,.81)
      pier.box(0,1.01,0,.8,3.12,.8,ashlar)
      for(const [y,w] of [[.18,.97],[2.35,.86],[2.57,.99],[2.74,.74]])
        pier.box(0,y,0,w,.173,w,trim)
      pier.ball(0,3,0,.248,.248,.248,ashlar)
      for(const y of [.27,1.91])pier.box(-k*.41,y,-1.02,.069,.082,2.1,iron)
      for(let i=0;i<16;i++)pier.cyl(-k*.41,1.16,-.13*i,.019,.019,2.07,iron,6)
    }
    for(let i=0;i<5;i++){
      const [a,b]=axis.survey(k*3.63,-3.6-3.82*i)
      trees.push({species:'yew',a,b,height:3.2,seed:1701+k*10+i})
    }
  }
  plantStand(g,trees)
  path([axis.survey(0,13.5),axis.survey(0,-45)],3.83)
  parcel([[-23276,-11040],[-23251,-11038],[-23253,-11013],[-23278,-11015]],gravel)
  dryWall([[-23298.51,-11031.64],[-23296,-11059],[-23284,-11077]],1.7)
  dryWall([[-23299,-11026.6],[-23304,-10963],[-23305,-10940]],1.7)
  for(const k of sides)dryWall([axis.survey(k*2.6,-22),axis.survey(k*12.3,-22)],.89)
  parcel([[-23266,-11008],[-23233,-11006],[-23238,-10933],[-23267,-10935]],lawn)
  path([[-23217,-11048],[-23225,-10934]],2.05)
  path([[-23228,-10990],[-23155,-10984]],2.44)
  // Lily canal and upper swimming pond. Ground colour marks the water
  // footprint only; pool depth and retaining levels are not surveyed.
  for(const points of [
    [[-23178,-11087],[-23157,-11086],[-23166,-10988],[-23189,-10990]],
    [[-23190,-10982],[-23172,-10981],[-23184,-10940],[-23193,-10941]]
  ]){
    parcel(points,{colour:'#556863',height:0,priority:23})
    for(let i=0;i<4;i++){
      const edge=run(...points[i],...points[(i+1)%4])
      edge.obstacle(0,0,edge.w,.28)
    }
  }
}

// St Mary, NHLE 1182700 and Taunt BB73/00133 catalogue. Keep the
// clasping upper stage, four lucarnes and heavy octagon. Heights and
// bay stations are estimates; porch sculpture and chapels unresolved.
function church(){
  const s=site(0,0,-23048.1,-11482.4,-.173)
  const nave=face(s,13.28,0),choir=face(s,29.4,0)
  for(const [f,w,d,h,r,c] of [[nave,19.6,7.9,10.2,1.18,lead],[choir,12.7,6.33,6.8,3.68,stoneRoof]]){
    f.box(0,h/2-1,0,w,h+2,d,wall)
    f.block(0,0,w,d)
    pitch(f,0,h,0,w,d,r,c,wall)
  }
  lancet(face(choir,6.35,0,pi/2),0,1.5,4,5.72,5,1.76)
  for(const k of sides){
    const out=k===1?0:pi
    const aisle=face(s,12.03,5.98*k,out)
    aisle.box(0,2.26,0,22.1,6.86,4.18,wall)
    aisle.block(0,0,22.1,4.18)
    aisle.box(0,5.64,2.08,22.24,.187,.46,trim)
    const slope=Math.atan2(1.73,4.18)
    aisle.box(0,6.22,0,22.07,.16,4.53,lead,0,0,slope)
    for(let i=0;i<4;i++){
      const x=-7.35+4.9*i
      lancet(face(nave,0,k*3.95,out),x,7.49,2.16,1.96,3,.51)
      if(k===1&&i===1)continue
      lancet(face(aisle,0,2.09),x+1.25*k,1.31,2.42,3.38,3,1.02)
    }
    for(const x of [-3.96,0,3.96])lancet(face(choir,0,k*3.165,out),x,1.58,2.21,3.77,3,1.13)
  }
  const porch=face(s,10.83,12.29)
  porch.box(0,2.6,-2.11,4.75,7.18,4.22,wall)
  porch.block(0,-2.11,4.75,4.22)
  pitch(face(porch,0,-2.11,pi/2),0,6.19,0,4.24,4.75,2.36,stoneRoof,wall)
  porch.box(0,1.24,.05,2.28,2.58,.14,oak)
  arch(porch,0,2.17,1.19,.95,.23,.18,ashlar)
  lancet(porch,0,4.19,1.36,1.74,2,.51)
  s.box(0,8.76,0,7,20.92,7,wall)
  s.block(0,0,7,7)
  for(const h of [6.1,12.68,19.12])s.box(0,h,0,7.44,.22,7.44,ashlar)
  for(let j=0;j<4;j++){
    const f=face(s,0,0,j*pi/2)
    for(const [i,r] of [.86,.66,.45].entries()){
      f.box(3.03+r/2,2.57+6.54*i,3.03+r/2,r+.84,7.14,r+.84,wall)
    }
    lancet(face(f,0,3.5),0,13.82,2.01,3.81,2,1.11,true)
    f.cyl(3,20.25,3,.09,.52,2.16,ashlar,4,0,0,pi/4)
    f.ball(3,21.39,3,.21,.21,.21,ashlar)
    const dormer=face(f,0,3.16)
    dormer.box(0,22.71,-.81,1.47,2.44,1.62,wall)
    pitch(face(dormer,0,-.81,pi/2),0,23.93,0,1.62,1.49,.84,stoneRoof,wall)
    lancet(dormer,0,21.78,.96,1.92,2,.46,true)
  }
  s.cyl(0,28.91,0,.092,3.81,19.41,ashlar,8,0,0,pi/8)
  s.ball(0,38.72,0,.28,.28,.28,'#71937f')
  s.cyl(0,39.35,0,.036,.052,1.52,iron,8)
  s.box(0,39.68,0,1.3,.065,.065,iron)
  const west=face(s,-3.5,0,-pi/2)
  lancet(west,0,7.03,2.31,3.76,2,1.08)
  arch(west,0,2.62,1.28,1.04,.27,.24,ashlar)
  west.box(0,1.39,.052,2.32,2.86,.14,oak)
  path([[-23034,-11448],[-23035,-11461],porch.survey(0,0)],2.03)
}

// The Crown, NHLE 1052553 and Taunt BB73/00131 catalogue. The
// projecting wings take different bearings. Leave the yard open
// through both faces of the passage beside the hall.
function crown(){
  const gate=run(-23156.7,-11343,-23155.3,-11348.4)
  passage(gate,6,5.62,1.71,2.55,.88,wall)
  opening(gate,0,4.55,1.66,1.28,2)
  pitch(gate,0,5.62,-3,gate.w,6,3.12,stoneRoof,wall)
  path([gate.survey(0,9),gate.survey(0,-14)],3.13)
  const opts={evidence:evidence+', NHLE 1052553',estimate}
  house('shipton/crown/hall',[-23159,-11333.9,-23156.7,-11343],6,5.62,3.12,'mdmm','m--m',opts)
  function wing(id,coords,length,h){
    const end=run(...coords)
    const side=face(end,end.w/2,-length/2,pi/2)
    side.w=length
    const {ends,front,rear}=streetRange({id:'shipton/crown/'+id,period:1913,
      source:opts.evidence,inferred:estimate,depth:end.w,eaves:h,
      wall,gableEnds:sides,roof:{rise:2.81,cover:stoneRoof}},side)
    const g=ends[-1]
    light(g,'below',0,1.36,2.14,1.56,'m',3)
    light(g,'above',0,4.08,1.62,1.53,'m',2)
    for(const k of sides)g.beam(k*end.w/2,h,.057,0,h+2.92,.057,.187,ashlar)
    for(const f of [front,rear])for(const x of [.75,4.62]){
      light(f,'light-'+x,x,1.41,1.26,1.44,'m',2)
      light(f,'bed-'+x,x,4.05,1.23,1.32,'m',2)
    }
    return end
  }
  const south=wing('south',[-23157,-11327.8,-23155.4,-11333.1],13,5.64)
  south.cyl(1.21,8.47,-5,.481,.481,3.6,ashlar,8)
  south.cyl(1.21,10.2,-5,.606,.606,.28,trim,8)
  wing('north',[-23153,-11347.8,-23151.99,-11353.4],13.31,5.29)
  house('shipton/crown/back',[-23178,-11333,-23173,-11355],5.3,4.66,2.45,'cdccdc','c-cc-c',opts)
}

export function fulbrookUplandsShipton(g){
  court()
  grounds(g)
  crown()
  church()
  village()
}

// OS parcels 68, 69, 72, 75, 86–88, 101, 131 and 140–143.
// Leave the gasworks lane open off Church Street. The holder diameter
// follows its circular plan; the lift and guide framing are conjectural.
function village(){
  const opts={evidence,estimate}
  for(const [id,ends,d,h,lower,upper] of [
    ['court-row',[-23296,-11049.8,-23264,-11046.8],5.4,4.8,'cdcdccdccdc','c-c-c-cc--c'],
    ['court-stables',[-23300,-11005,-23268,-11003],5.7,4.47,'mdmmdmm','m-m-m-m'],
    ['plum',[-23297,-10938,-23272,-10937],6.4,4.53,'cdccdc','c-cc-c'],
    ['court-farm',[-23129,-11113,-23101,-11104],8,5.47,'mdmmdmm','mmmm-mm'],
    ['lodge',[-23326,-11183,-23296,-11182],9.2,6.06,'sspss','sssss'],
    ['75',[-23242,-11180,-23234,-11170],6.18,4.69,'cdc','c-c'],
    ['76',[-23257,-11137,-23267,-11129],7,4.86,'mdm','m-m'],
    ['76-back',[-23270,-11132,-23282,-11129],8.3,5.13,'cdc','ccc'],
    ['grove',[-23189,-11303,-23167,-11296],5.94,4.93,'cdccdc','c-cc-c'],
    ['87',[-23150,-11361,-23150,-11381],6.16,4.91,'cdccdc','cc-ccc'],
    ['87-north',[-23150,-11382,-23153,-11395],6.4,5.1,'mdm','mmm'],
    ['post',[-23155,-11407,-23160,-11418],6.27,4.5,'cdc','c-c'],
    ['holmwood',[-23318,-11459,-23304,-11468],8.1,5.9,'sspss','sssss'],
    ['rectory-road',[-23182,-11438,-23194,-11453],6.7,4.82,'cdccdc','c-cc-c'],
    ['green',[-23155,-11433,-23143,-11419],7.7,5.4,'mdmm','mmmm'],
    ['church-lane',[-23050,-11424,-23040,-11434],5.6,4.9,'cdcc','c-cc'],
    ['68',[-23111,-11348,-23137,-11324],5.8,4.72,'cdccdccdc','c-cc-cc-c'],
    ['68-return',[-23129,-11301,-23137,-11313],6.64,5.25,'mdm','mmm'],
    ['65',[-23076,-11377,-23102,-11355],5.68,4.92,'cdccdccdc','c-cc-cc-c'],
    ['65-back',[-23093,-11350,-23079,-11334],5.37,4.46,'cdccdc','c-cc-c'],
    ['64',[-23062,-11392,-23075,-11381],6.24,5.12,'mdmm','mm-m'],
    ['vicarage',[-22946,-11381,-22920,-11375],10,6.17,'sspss','sssss'],
    ['upper',[-22972,-10905,-22983,-10917],8.4,5.2,'mdmm','mmmm']
  ])house('shipton/'+id,ends,d,h,d*.435,lower,upper,opts)
  for(const [id,ends,d,h] of [
    ['stable-yard',[-23294,-10951,-23291,-11004],5.4,3.6],
    ['stable-yard-end',[-23270,-10950,-23295,-10951],4.3,3.2],
    ['lodge-wing',[-23321,-11157,-23321,-11180],6.22,3.56],
    ['grove-fold',[-23200,-11264,-23219,-11267],5,3.31],
    ['grove-barn',[-23204,-11304,-23207,-11273],6.6,4.32],
    ['court-barn',[-23118,-11096,-23070,-11081],5.2,4.12],
    ['court-fold',[-23131,-11091,-23111,-11084],7.52,3.45],
    ['upper-barn',[-23058,-10926,-23036,-10921],6.46,4.41],
    ['upper-byre',[-23035.8,-10921,-23017,-10917],5.28,3.22],
    ['upper-east',[-23016.8,-10917,-22994,-10912],4.16,2.83],
    ['upper-fold',[-23066,-10912,-23086,-10914],5.8,3.28],
    ['newbarn',[-22887,-10913,-22851,-10931],5.72,4.22],
    ['newbarn-fold',[-22835,-10916,-22838,-10936],7.15,3.24],
    ['gasworks',[-23101,-11293,-23109,-11307],6.54,3.65]
  ])shed('shipton/'+id,ends,d,h,d*.45,opts)
  // The long eastern yard and the shorter fold meet at a change of
  // roof and a cross-wall. Gate positions are estimated from the pens.
  parcel([[-23060,-10926],[-22995,-10911],[-22996,-10898],[-23064,-10894]],clay)
  dryWall([[-23060,-10928],[-23064,-10915],[-23062,-10897]],1.28)
  dryWall([[-23018,-10915],[-23019,-10904]],1.14)
  dryWall([[-23061,-10894],[-23045,-10895]],1.11)
  dryWall([[-23039,-10895],[-22998,-10898]],1.07)
  path([[-23041,-10885],[-23042,-10900],[-23046,-10920]],3.71,clay)
  parcel([[-22882,-10914],[-22852,-10929],[-22842,-10914],[-22874,-10897]],clay)
  dryWall([[-22883,-10913],[-22876,-10900]],1.42)
  dryWall([[-22873,-10894],[-22843,-10909],[-22842,-10914]],1.16)
  path([[-22899,-10884],[-22876,-10897],[-22854,-10911]],3.61,clay)
  parcel([[-23290,-11003],[-23270,-11002],[-23271,-10951],[-23294,-10952]],clay)
  path([[-23111,-11356],[-23106.5,-11351.5],[-23090,-11330],[-23071,-11305],[-23055,-11271]],3.36)
  const holder=site(0,0,-23097,-11313)
  holder.cyl(0,1.41,0,4.32,4.32,4.32,'#535658',32)
  holder.block(0,0,8.7,8.7)
  for(let i=0;i<8;i++){
    const post=face(holder,0,0,i*pi/4)
    post.cyl(0,3.2,4.56,.094,.131,7,iron,8)
    for(const y of [3.65,6.47])post.beam(0,y,4.56,3.224,y,3.224,.086,iron)
  }
}
