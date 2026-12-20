import {house,barn,range,dormer,inn,stoneSlate,rubble,brick,thatch,tile,lime} from './wolvercotHouses.js'
import {face,run,opening,sash,door,pitch,pi,slate,sides,oak,trim,iron,stack,arch} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {lancet} from '../../colleges/collegeGothic.js'

// Cassington c.1910. Positions from the OS 25-inch, SP4510 and SP4511.
// WODC Conservation Area Appraisal (2007), plates pp.3–5, and the
// Cassington Design Code (2022), pp.8–12, 36–39. Late openings, signs
// and the mix of Stonesfield slate, thatch and clay tiles are inferred.
// The vicarage, school and smithy still have their pre-war neighbours.
const green='#334b42',stone='#cfbc95',red='#8e503c'

function endStacks(f,d,y,col=brick){
  for(const k of sides)stack(f,k*(f.w/2-.69),y-.14,-d/2,2,col)
}

// Village Appraisal drawing of the Chequers, reproduced in Design Code
// p.8. The old inn looks out across the south fork of the green. Two
// canted front bays under a pair of dormers. Exclude the modern wings.
function chequers(){
  const f=range(-5610.7,-4122.5,-5597.7,-4119.1,8.05,6.04,3.8,rubble,slate)
  endStacks(f,8.05,9.84)
  door(f,0,1.17,2.46,green)
  f.box(0,5.98,0,f.w+.19,.2,.28,trim)
  for(const k of sides){
    const x=k*3.94
    dormer(f,x,6.15,slate)
    sash(f,x,4.55,1.56,1.94)
    sash(f.back,-x,4.51,1.21,1.61)
    sash(f.back,-x,1.48,1.32,1.56)
    const bay=face(f,x,0)
    bay.box(0,.01,.41,2.74,1.68,.92,stone)
    bay.obstacle(0,.41,2.74,.92)
    const centre=face(bay,0,.96)
    opening(centre,0,1.69,1.98,1.79,3,2)
    for(const j of sides){
      const cheek=face(bay,j*1.46,.49,j*.977)
      opening(cheek,0,1.69,.89,1.79,1,2)
      cheek.box(0,.31,0,1.18,.94,.17,stone)
    }
    bay.box(0,2.75,.56,3.76,.17,1.32,trim)
    bay.box(0,3,.6,3.83,.16,1.54,slate,0,0,.33)
  }
  inn(f,'THE CHEQUERS',3.38)
  const end=face(f,-f.w/2,-4,-pi/2)
  opening(end,0,7.34,.94,1.09,2)
  opening(end,0,4.37,1.21,1.49,2)
  house(-5619.3,-4133.5,-5614,-4126,4.03,1,3.08,rubble,stoneSlate)
}

// The Red Lion is at the north end of its terrace. Retain the low
// dormer cottages between it and the two taller houses to the south.
function redLion(){
  house(-5638,-4235.1,-5630.9,-4248.7,6.47,2,4.65,rubble,stoneSlate)
  const close=range(-5630.7,-4249,-5621.9,-4265.8,5.61,3.16,2.56,lime,stoneSlate)
  endStacks(close,5.61,5.72)
  for(const x of [-6.95,0,6.95]){
    dormer(close,x,3.23,stoneSlate)
    opening(close,x,1.29,1.52,1.29,3,1)
    opening(close.back,x,1.3,1.13,1.18,2)
  }
  for(const x of [-3.51,3.51]){
    door(close,x,.91,2.01,green)
    close.box(x,2.29,.29,1.57,.123,.77,stoneSlate,0,0,.29)
  }
  const f=range(-5621.7,-4266.1,-5615.6,-4277.53,6.36,4.7,2.48,rubble,stoneSlate)
  door(f,-.44,1.26,2.15,oak)
  for(const x of [-4.24,.3,4.26]){
    opening(f,x,3.76,1.22,1.13,2,1)
    opening(f.back,-x,1.31,1.46,1.23,3)
  }
  for(const x of [-4.04,3.41]){
    opening(f,x,1.44,2.03,1.41,4,2)
    f.box(x,2.29,.113,2.47,.16,.27,oak)
    f.box(x,.52,.37,2.23,.19,.51,'#69614f')
    for(const k of sides)f.box(x+.89*k,.22,.37,.14,.57,.44,oak)
    f.obstacle(x,.37,2.23,.5)
  }
  endStacks(f,6.36,7.18)
  inn(f,'RED LION',2.71)
  const end=face(f,f.w/2,-3.18,pi/2)
  opening(end,.56,3.61,1.39,1.2,2)
  barn(-5638.9,-4274,-5626.4,-4270.9,3.69,2.57,stoneSlate)
}

// St Peter's school history gives 1853 and confirms the original bell.
// Village Appraisal west view (Design Code p.10), p.38 oblique, EA
// ridge ~7.3 m. The larger 1970s school and village hall are absent.
function school(){
  const f=range(-5576.3,-4264.4,-5567.9,-4271.3,6.9,4.42,2.97,rubble,stoneSlate)
  for(const x of [-3.33,0,3.33]){
    opening(f,x,3.43,1.78,1.26,3,1)
    if(x===0)door(f,0,1.08,2.13,green)
    else opening(f,x,1.24,1.66,1.48,3,2)
    opening(f.back,x,2.34,1.88,2.57,3,3)
  }
  stack(f,3.99,7.27,-3.45,3,rubble)
  const hall=range(-5586.7,-4274.2,-5582.7,-4269,7.21,4.27,3.81,rubble,stoneSlate)
  for(const k of sides){
    const g=face(hall,k*hall.w/2,-3.605,k*pi/2)
    opening(g,0,2.05,2.56,2.51,4,3)
    opening(g,0,5.58,1.03,1.34,2)
    for(const j of sides)g.beam(j*3.75,4.26,.07,0,8.21,.07,.21,trim)
  }
  for(const x of [-1.71,1.62])opening(hall,x,2.26,2.12,2.61,3,3)
  // Open stone bellcote on the projecting gable.
  const bell=face(hall,-hall.w/2,-3.605,-pi/2)
  for(const k of sides){
    masonry(bell,k*.54,8.58,0,.29,1.81,.78,stone)
    bell.beam(k*.76,9.5,0,0,10.4,0,.24,trim)
  }
  bell.box(0,9.48,0,1.48,.18,.95,trim)
  bell.gable(0,9.55,0,.71,.74,1.24,rubble,pi/2)
  bell.box(0,8.04,0,1.53,.22,1,trim)
  bell.cyl(0,8.75,0,.139,.31,.55,'#785739',10)
  bell.cyl(0,8.47,0,.31,.37,.096,'#977453',10)
  bell.box(0,9.24,0,.091,.53,.091,iron)
  bell.ball(0,8.39,0,.084,.1,.084,iron)
  // Letter box at the whitewashed row opposite the school (L.B.).
  const po=house(-5575.4,-4258.4,-5569.8,-4250.2,4.76,1,2.68,lime,tile)
  po.box(-2.97,1.26,.13,.55,.93,.37,'#8d2923')
  po.box(-2.97,1.47,.33,.41,.062,.04,iron)
  po.box(-2.97,1.18,.33,.3,.26,.04,trim)
  po.sign('POST OFFICE',0,2.48,.132,3.12,.41,'#6e3026',trim)
  barn(-5565.05,-4251.7,-5560.7,-4254.2,3.5,2.44,tile)
}

function vicarage(){
  const f=range(-5573.4,-4333.63,-5558.9,-4327.8,11.76,6.37,3.18,rubble,slate)
  for(const x of [-5.35,-2.39,2.39,5.35]){
    for(const y of [1.83,4.96])sash(f,x,y,1.28,1.96)
    sash(f.back,-x,4.93,1.25,1.76)
  }
  door(f,0,1.44,2.66,green)
  for(const k of sides){
    const g=face(f,k*f.w/2,-5.88,k*pi/2)
    for(const x of [-3.67,0,3.67])sash(g,x,4.74,1.22,1.86)
    opening(g,0,7.32,.88,1.18,2)
    stack(f,k*6.27,9.31,-5.88,4,brick)
  }
  house(-5564.8,-4357.2,-5569.1,-4345.5,7.18,1,5.64,rubble,slate)
  barn(-5558,-4375,-5564,-4360,6.6,3.52,slate)
  barn(-5555,-4378,-5545.3,-4373,6.58,3.12,slate)
  house(-5554.7,-4392,-5533.1,-4380,5.98,3,4.35,rubble,stoneSlate)
  barn(-5517,-4355.5,-5499,-4356,5.42)
  barn(-5519.6,-4411,-5509,-4396.3,4.21,2.76)
}

// Small roadside forge, plot 65. The chimney, bank of tools, dressed
// wheel and broad double doors interpret the marked use on the plate.
function forge(){
  const f=barn(-5626.8,-4201.3,-5631.8,-4192,4.36,3.08,stoneSlate)
  stack(f,3.86,5,-2.19,2,red)
  const x=-3.95
  for(let i=0;i<18;i++){
    const t=i*pi/9,u=(i+1)*pi/9
    f.beam(x+.64*Math.cos(t),.68+.64*Math.sin(t),.16,x+.64*Math.cos(u),.68+.64*Math.sin(u),.16,.056,iron)
    if(i%2===0)f.beam(x,.68,.16,x+.64*Math.cos(t),.68+.64*Math.sin(t),.16,.041,oak)
  }
  f.box(2.74,.24,1.01,.46,.68,.49,oak)
  f.box(2.74,.61,1.01,.56,.15,.31,iron)
  f.box(2.74,.76,1.01,.36,.21,.24,iron)
  f.box(2.74,.93,1.01,.78,.14,.26,iron)
  f.obstacle(2.74,1.01,.51,.47)
}

function chapel(){
  // Primitive Methodist meeting house, 1870, on the connecting path.
  // Date and site per Design Code p.9 and the small enclosure 158.
  const f=range(-5480.8,-4275,-5481,-4284,5.54,3.94,2.39,rubble,slate)
  for(const side of [f,f.back])for(const x of [-2.92,0,2.92])lancet(side,x,1.19,.91,2.11,1,.47)
  const front=face(f,-f.w/2,-2.77,-pi/2)
  door(front,0,1.23,2.38,oak)
  for(const k of sides)lancet(front,k*1.72,.93,.65,2.26,1,.37)
  front.sign('PRIMITIVE METHODIST CHAPEL',0,3.29,.15,3.98,.38,trim,oak)
  front.cyl(0,4.47,.07,.53,.53,.14,trim,18,0,pi/2)
  front.cyl(0,4.47,.16,.37,.37,.1,'#3f4846',18,0,pi/2)
  for(const k of sides)front.beam(k*2.88,3.94,.07,0,6.44,.07,.2,trim)
}

export function upperCassington(){
  chequers()
  redLion()
  school()
  vicarage()
  forge()
  chapel()
  // Church Lane almshouses on the north side of the gate.
  const alms=range(-5588.3,-4122,-5551,-4134.36,4.98,3.39,2.52,lime,stoneSlate)
  for(const x of [-15.78,-8.15,-.24,7.8,15.6]){
    door(alms,x-1.5,.93,2.03,green)
    opening(alms,x+1.12,1.34,1.34,1.24,3,1)
    dormer(alms,x+.15,3.43,stoneSlate)
  }
  for(const x of [-18.62,-4.29,11.72,18.57])stack(alms,x,5.67,-2.49,2,brick)
  barn(-5563,-4149,-5557,-4152.5,4.1,2.4)
  house(-5591.3,-4107,-5608.3,-4104,6.13,3,4.93,rubble,slate)
  barn(-5584.1,-4095.5,-5589.3,-4101.9,3.17)
  // Plots 46 and 47, the short lane running south from the Chequers.
  // Preserve the narrow yard, then the two separate runs of buildings
  // straddling the lane. House divisions and outbuilding uses inferred.
  const corner=house(-5625.6,-4095.63,-5613.98,-4089.36,6.8,1,4.72,rubble,stoneSlate)
  const end=face(corner,-corner.w/2,-3.4,-pi/2)
  opening(end,-1.46,1.43,1.45,1.31,3)
  opening(end,1.26,3.76,1.32,1.24,2)
  opening(end,0,5.63,.78,.91,2)
  house(-5625.91,-4093.34,-5627.93,-4075.08,4.48,2,3.49,rubble,tile)
  barn(-5648.3,-4072.48,-5636.46,-4074.33,5.39,2.78,stoneSlate)
  barn(-5637.06,-4100.98,-5633.18,-4100.55,3.56,2.26)
  barn(-5573.4,-4088.48,-5577,-4091.9,3.07,2.3)
  barn(-5591,-4076,-5586,-4072.63,3.05,2.35)
  barn(-5520.46,-4148.45,-5510.72,-4152.18,3.37,2.54)
  barn(-5515.32,-4140.14,-5506.41,-4143.89,2.69,2.21)
  house(-5657.2,-4201.8,-5645.5,-4217.9,6.46,2,4.6)
  barn(-5659,-4214,-5655,-4218.4,4.37)
  barn(-5602.5,-4213,-5598,-4219,3.66,2.4)
  barn(-5620,-4140,-5600,-4149,4.51,2.75)
  // The listed row on the west side, 25/39–41. Osborne Cottage's
  // segmental heads and the older left unit's stone stack survive.
  const row=house(-5599.8,-4301.5,-5588.1,-4323,5.6,3,4.66)
  for(const x of [1.47,6.56,10.49])arch(row,x,2.02,.88,.19,.168,.13,stone)
  house(-5587.9,-4323.4,-5584.6,-4330.5,7.57,1,3.63,rubble,stoneSlate)
  barn(-5606.2,-4315,-5609,-4309.7,4.56)
  // Hampton House and its old bakery return.
  house(-5591.5,-4362.6,-5577,-4356.7,6.41,1,5.62,rubble,stoneSlate)
  barn(-5593.5,-4351,-5588.8,-4360.9,5.75)
  barn(-5618.2,-4297,-5624,-4288,4.72)
  // Yarnton Road and the northern farmstead at the Bell Lane fork.
  house(-5515.4,-4551,-5505.5,-4566.3,4.87,2,4.36)
  barn(-5528.2,-4557.5,-5520.8,-4552.8,3.96)
  barn(-5562,-4561,-5543,-4542,4.43,3.07,stoneSlate)
  house(-5541,-4518,-5536.8,-4527.7,7.19,1,3.38,rubble,thatch)
  barn(-5552.5,-4532,-5553.4,-4523,4.38)
  house(-5480.7,-4515.1,-5469.1,-4502.6,7.61,2,5.31,rubble,slate)
}
