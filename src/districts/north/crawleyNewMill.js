import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {run,sides,slate,brick,pi,face} from '../../architecture/range.js'
import {industrialFlue,blanketBale} from '../../architecture/industrial.js'
import {parcel,path,gravel,clay,lawn} from '../../landscape/cover.js'
import {axle,drum,frameEnds,trestle,hamper} from '../../architecture/textile.js'
import {millWheelRotor} from '../../architecture/millGear.js'
import {broadleaf} from '../../landscape/trees.js'
import {millPlan,millHall,millLight,worksRange,millGarden,palings,handtruck} from './crawleyMillPlots.js'

const wall=material('rubble','#c7bda5'),lime='#bcae90',ash='#d2c29f',oak='#594434',iron='#3c3a34'
const source='OS 25-inch SP3411 New Mill (Woollen), plot 26. POX0115664 (1895), VCH XIV pp.236–47 nn.197–200'
const works=millPlan([-16799,-4493],[-16749,-4528],10.4,20.81,[[-26.7,1.88,5.84],[-19.1,1.72,4.54],[3.8,2.14,4.22]])
export const newMillFloor=works.deck

// The steep three-dormer roof in Early's EAT-10-015B (POX0440518)
// predates the 1883 fire (POX0441079). Use Taunt's rebuilt mill,
// POX0115664, with two pairs of lights in the SW gable. Six broad
// stations give way to closer lights around the race. Tree and stack
// mask two of the eastern bays. Later POX0442704 confirms the bands,
// small-pane ironwork and an upper loading door, its date uncertain.
export function newMill(ground){
  const east=works.width/2,len=east-3.03,centre=east-len/2
  const {front,rear,ends,f}=millHall(works,{id:'crawley-new/mill',eaves:6.92,rise:2.69,ceiling:3.31,
    wall,cover:slate,race:[-6.69,1.62],bays:16,source:source+', POX0442704 (1936–56)',
    inferred:'Stations under foliage, rear lights, working floor, water opening and hoist',
    wings:[{x:centre,z:-15.555,y:6.78,width:len+.21,depth:10.62,rise:2.77}]})
  const stations=[-26.7,-22.88,-19.1,-15.2,-11.24,-7.51,-3.07,-.16,3.8,7.18,10.6,14.08,17.43,20.87,24.47,27.83]
  // Cantwell's replacement front. Brick heads on the eastern face,
  // with stone retained at the gable and exposed end of the return.
  const head=material('brick','#a05f46')
  for(const [i,x] of stations.entries()){
    if(i===3)front.door({id:'loft',x,sill:4.15,width:1.72,height:2.37,kind:'boarded',paint:oak,paired:true})
    else millLight(front,x,5.72,1.59,1.47,true,true,head)
    if(!works.doors.some(d=>d[0]===x))millLight(front,x,1.94,1.61,1.76,false,true,head)
    if(x>2||x< -10.54&&x> -15.72)continue
    millLight(rear,-x,5.56,1.54,1.64,true,true)
    millLight(rear,-x,1.94,1.59,1.64,false,true)
  }
  for(const end of Object.values(ends))for(const x of [-2.03,2.03]){
    millLight(end,x,5.47,1.31,1.78,true,true)
    millLight(end,x,1.86,1.31,1.77,false,true)
  }
  const jib=-15.2
  front.box(jib,6.61,.96,.237,.213,2.51,oak)
  front.beam(jib,5.35,.108,jib,6.54,1.72,.112,oak)
  front.cyl(jib,6.4,1.99,.124,.124,.119,iron,10,pi/2)
  front.box(jib,5.13,2.09,.032,2.58,.032,iron)
  // Back half terminates on the bank. Both slopes die into one
  // lead valley carried past the break in the western gable.
  const r=placed(f,centre,-20.71,pi,0)
  r.w=len
  const back=streetRange({id:'crawley-new/back-mill',period:1904,source,
    inferred:'Shared valley, sill heights and return lights',depth:10.31,eaves:6.78,gableBase:-2.81,wall,
    roof:{rise:2.66,cover:slate},gableEnds:sides},r,()=>{})
  for(const x of [-10.92,-7.41,-3.78,-.23,3.29,8.26]){
    millLight(back.front,x,5.39,1.52,1.64,true,true)
    if(x<4)millLight(back.front,x,1.84,1.59,1.61,true,true)
  }
  for(const end of Object.values(back.ends))for(const x of [-2.02,2.02])for(const y of [1.87,5.4])
    millLight(end,x,y,1.34,1.62,true,true)
  const stack=site(0,0,-16756,-4512,0)
  stack.box(0,1.38,0,3.33,4.44,3.33,brick)
  stack.obstacle(0,0,3.33,3.33)
  stack.cyl(0,12.81,0,.88,1.51,18.56,brick,12)
  for(const y of [7.2,11.23,15.2,19.17]){
    const radius=1.54-.63*(y-3.53)/18.56
    stack.cyl(0,y,0,radius,radius,.103,iron,12)
  }
  for(const y of [3.56,21.43,22.1])stack.cyl(0,y,0,y<4?1.86:1.06,y<4?1.86:1.06,.34,brick,12)
  industrialFlue(stack,22.315,.73,12,iron)
  // Keep the water under the floor. POX0440898 shows a dark
  // opening under the pond side, rather than a broad arch rising
  // through the window band. Grille and sill inferred.
  for(const z of [-10.51,.09]){
    f.box(-2.54,-.337,z,8.46,.254,.211,oak)
    for(let i=-11;i<=11;i++)f.box(-2.54+i*.341,-1.12,z,.052,1.79,.069,iron)
  }
  // VCH XIV n.200 records two breastshot wheels. Parallel channels
  // between common bearings are inferred, as are diameter and float
  // count. Leave the wheel heads clear of the ground-floor joists.
  for(const x of [-4.25,-.73]){
    const rotor=placed(f,x,-4.75,pi/2,19.39-works.level)
    millWheelRotor(rotor,{floats:18,width:2.63,radius:1.09})
  }
  axle(f,-2.49,19.39-works.level,-4.75,.154,8.74,iron)
  cardRoom(f)
  rearPlot(ground)
  sluice()
}

function sluice(){
  // SP3411. Timber stop boards and gearing inferred. The weir cuts the
  // bywash, leaving the wheel stream and its footbridge unobstructed.
  const gate=run(-16809,-4546,-16803.5,-4536),y=19.824-gate.height
  for(const side of [-1,1]){
    // Deep cheeks carry the upper bank round both sides of the fall.
    for(let j=0;j<8;j++)gate.box(side*5.31,y-2.59+j*.419,.22,1.8,.418,5.1,j<5?'#80725d':lime)
    gate.box(side*5.31,y+.646,.22,1.95,.19,5.27,ash)
    gate.box(side*4.95,y+1.043,0,.79,.612,1.12,lime)
    gate.box(side*4.95,y+1.406,0,.89,.13,1.23,ash)
  }
  for(let i=-2;i<=2;i++){
    const x=2.24*i
    gate.box(x,y-.09,0,.24,3.74,.28,oak)
    gate.box(x,y+1.49,0,.29,.11,.31,iron)
    if(i===2)continue
    // Three retained hatches and one lowered to spill. Board ends
    // rebate into the posts so daylight can't show between the leaves.
    const top=i===-1?-.08:.53
    for(let k=0;k<12;k++)gate.box(x+1.12,y+top-.101-.202*k,0,2.06,.202,.18,k%2?oak:'#735c40')
    gate.box(x+1.12,y+top-.052,0,2.06,.112,.23,oak)
    for(const u of [.38,1.86])gate.box(x+u,y+top-.42,-.113,.083,.82,.043,iron)
    gate.box(x+1.12,y+(top+1.91)/2,0,.064,1.91-top,.076,iron)
    gate.box(x+1.12,y+1.79,0,.24,.14,.24,iron)
    gate.cyl(x+1.12,y+1.96,0,.23,.23,.065,iron,10)
  }
  gate.box(0,y+1.6,0,10.4,.26,.34,oak)
  gate.obstacle(0,0,10.89,.44)
}

// POX0441078 (fire debris, 1883) identifies the carding machinery
// at New Mill. The replacement machines follow the paired drums in
// POX0441109 (Witney Mill, 1898). Arrangement and number conjectural.
function cardRoom(f){
  axle(f,0,2.66,-7.61,.062,56.83,iron)
  for(let i=-3;i<=3;i++){
    const x=i*7.61,p=face(f,x,-7.61)
    axle(p,0,2.66,0,.128,.15,iron)
    p.box(0,2.923,0,.109,.528,.102,oak)
    for(const k of sides){
      const u=1.21*k
      frameEnds(p,u,1.017,0,2.14,1.24)
      drum(p,u,1.017,0,.659,1.92,'#675e51')
      drum(p,u,.977,.854,.211,1.98,'#c2b9a1')
      drum(p,u,1.478,.684,.139,1.98,'#b09e83')
      axle(p,u-.86,2.66,0,.14,.136,oak)
      for(const side of sides)p.box(u-.86,1.86,side*.137,.112,1.6,.029,'#614934')
    }
    p.box(0,.709,1.105,4.45,.092,.64,'#866949')
    p.box(0,.795,1.112,4.09,.082,.635,'#d9d0b4')
    p.obstacle(0,.29,4.96,2.42)
  }
  for(const x of [-11.66,10.89,22.58]){
    trestle(f,x,-1.83,3.07,1.34,.88)
    f.obstacle(x,-1.83,3.07,1.34)
    blanketBale(f,x-.65,.89,-1.83)
    hamper(f,x+2.46,-1.83,.45,.81)
    f.obstacle(x+2.46,-1.83,.91,.91)
  }
}

// SP3411 26. Follow the finger of land behind the northern gable
// rather than carrying the second ridge over the channel. The two
// arms end before the plank footbridge and the path above its rails.
function rearPlot(ground){
  const work=(name,ends,d,h,r,bays,options)=>worksRange('crawley-new/'+name,ends,d,h,r,bays,{wall,cover:slate,source,...options})
  const p=works.point
  work('island',[...p(-15.72,-25.91),...p(-15.72,-10.4)],5.18,5.61,2.06,'wdww',{returns:[-1]})
  work('pond',[...p(7.15,-20.71),...p(7.15,-27.31)],3.93,4.8,1.94,'dw',{returns:[1]})
  // The mapped shed reaches the water. Split at the extended deck
  // of coggesRiver so neither parapet nor landing cuts masonry.
  work('upper-pond',[...p(7.15,-32.25),...p(7.15,-37.93)],3.93,3.21,1.69,'dw',{returns:[-1]})
  work('pond-head',[...p(1.27,-37.93),...p(7.15,-37.93)],3.37,3.17,1.49,'dw',{rear:false})
  // Cottage row facing the track. The stepped wash-houses behind
  // follow the drawn subdivisions. Stack positions are estimated.
  work('cottages',[-16785.67,-4554.52,-16756.32,-4548.88],5.24,5.01,2.54,'cdwwdcwdw',
    {stacks:[-13.82,-4.95,4.95,13.93],upper:[0,2,3,5,6,8]})
  work('cottage-wing',[-16782.22,-4560.17,-16771.4,-4558.09],3.22,2.79,1.45,'dcd',{rear:false})
  work('wash-house',[-16768.56,-4557.31,-16761.68,-4555.99],3.06,2.82,1.33,'dc',{rear:false})
  work('north-barn',[-16748.12,-4544.02,-16741.41,-4542.68],5.57,3.27,1.96,'Dw')
  work('yard-house',[-16738.4,-4532.41,-16736.55,-4540.14],5.64,5.4,2.44,'sds',
    {stacks:[-3.18,3.18]})
  work('high-yard',[-16736.64,-4542.19,-16733.41,-4556.54],4.01,3.23,1.74,'dwDw')
  work('high-end',[-16732.85,-4557.05,-16730.78,-4564.1],4.6,3.02,1.64,'dw')
  work('chimney-yard',[-16741.39,-4503.04,-16737.99,-4519.66],6.19,4.21,2.13,'DwwD')
  work('east-porch',[-16737.31,-4510.01,-16736.46,-4514.38],2.05,2.84,1.09,'d',{rear:false})
  work('stream-store',[-16772.89,-4490.61,-16777.76,-4497.2],8.69,3.25,2.24,'Dw')
  work('lane-west',[-16735.86,-4475.13,-16728.76,-4469.58],3.13,3.3,1.69,'wD')
  work('lane-east',[-16726.18,-4467.68,-16713.6,-4460.36],3.29,3.05,1.52,'dww')
  work('orchard-pen',[-16719.56,-4497.89,-16718.83,-4505.37],3.78,2.91,1.16,'dw',{rear:false})
  // The pale strip beside the lane is interrupted by
  // dark ends in POX0115664. Draw enclosed sheds, using POX0441098
  // only for the plain wall, gabled end and single boarded door.
  // The assignment of the sulphur store to this strip is uncertain.
  const shed=work('bleach',[-16743,-4499,-16692,-4479],4.11,3.56,1.39,'-----',{rear:false})
  for(const end of Object.values(shed.ends))end.door({id:'plank',width:1.63,height:2.4,paint:oak,kind:'boarded',paired:true})
  for(const k of [-1,0,1])shed.front.box(k*13.69,1.48,.057,.236,4.06,.228,wall)
  yards(ground)
}

// OS line east of the mill curves round the gable into the smaller
// uphill court. The lane, the orchard and both bridge approaches are
// laid separately. Keep the stones and folds out of their way.
function yards(ground){
  parcel([[-16781,-4550],[-16750,-4545],[-16732,-4544],[-16744,-4523],
    [-16755,-4512],[-16774,-4534],[-16782,-4538]],gravel)
  parcel([[-16775,-4513],[-16748,-4529],[-16742,-4518],[-16748,-4500],
    [-16756,-4497],[-16768,-4503]],gravel)
  parcel([[-16797,-4494],[-16776,-4510],[-16770,-4498],[-16781,-4492]],clay)
  parcel([[-16782,-4573],[-16754,-4567],[-16755,-4551],[-16784,-4555]],lawn)
  millGarden(-16779,-4569,-16772,-4567.7,3)
  millGarden(-16767,-4566.5,-16759,-4565,3)
  path([[-16763,-4502],[-16752,-4506.5],[-16750,-4511],[-16747,-4520],[-16745,-4526],
    [-16748.4,-4533.2],[-16753.6,-4541.3],[-16759,-4546.76]],3.01)
  path([[-16775,-4549.88],[-16776.2,-4545],[-16782.96,-4540.69]],1.64,clay)
  path([[-16763,-4502],works.point(3.8,4.22),[-16776.6,-4503.2],works.point(-19.1,4.54),
    works.point(-26.7,5.84)],2.92)
  path([[-16738.24,-4547.31],[-16732.58,-4551.43],[-16730.62,-4558.8]],1.5,clay)
  path([[-16742,-4487.5],[-16741,-4495],[-16746,-4497.5],[-16748,-4504]],1.87)
  // Gravel pit on the scarp above plot 26. The undulating lip and
  // small spoil heaps follow the pecked edge, behind the orchard.
  parcel([[-16723,-4553],[-16713,-4561],[-16670,-4551],[-16661,-4540],
    [-16681,-4541],[-16703,-4545],[-16719,-4545]],clay)
  for(const [a,b,r] of [[-16719,-4554,2.24],[-16714,-4557,3.3],[-16695,-4551,2.77],[-16673,-4548,3.56]]){
    const heap=site(0,0,a,b,.24)
    heap.ball(0,-.29,0,r,1.16,r*.71,'#b4a184')
    for(const k of sides)heap.ball(k*r*.72,.08,r*.56,r*.36,.43,r*.26,'#c5b395')
  }
  // Gates into the north garden stay open beside the two small
  // rear wings. The orchard fence belongs to the wider field plan.
  palings(-16782,-4573,-16754,-4567)
  palings(-16770,-4570,-16770.82,-4561.74)
  palings(-16754,-4567,-16755.49,-4558.34)
  path([[-16770,-4552],[-16769.21,-4558.53],[-16767.72,-4566.9]],1.08,clay)
  handtruck(-16762.1,-4514.64,-.59)
  handtruck(-16754.6,-4520.41,-.59)
  // The tree obscuring the SE lights in POX0115664 stands between
  // the loading bay and the camera. Its precise planting is inferred.
  if(ground)for(const p of [[-16767,-4496,7.15],[-16722,-4554,5.74],[-16757,-4562,4.73],
    [-16780,-4566,4.29],[-16726,-4503,5.32]])broadleaf(ground,...p)
}
