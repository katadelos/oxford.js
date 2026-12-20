import {site} from '../../core/site.js'
import {house,range,barn,dormer,stoneSlate,rubble,brick,tile,inn,thatch} from './wolvercotHouses.js'
import {run,face,pitch,opening,door,sash,stack,trim,iron,oak,pi,sides,slate} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'

// Cassington House, plot 50. Design Code p.36, Manor Farmhouse.
// Stone quoins and two gabled outer bays on the red-brick range,
// seen across the turning circle. The rear service plan is uncertain.
function manorFarm(){
  const f=range(-5749.6,-4121.7,-5736,-4130.3,8.27,6.81,3.09,brick,slate)
  for(const k of sides){
    stack(f,k*7.13,9.82,-4.14,3,rubble)
    const g=face(f,k*5.18,.94)
    masonry(g,0,2.98,-.43,4.33,7.99,1.12,brick,0,'brick')
    pitch(face(g,0,-1.38,pi/2),0,6.94,0,2.99,4.51,1.88,slate,brick)
    for(const y of [1.76,4.91]){
      opening(g,0,y,2.82,2.18,3)
      g.box(0,y+1.28,.07,3.26,.24,.4,trim)
      sash(f.back,k*5.19,y,1.22,1.87)
    }
    for(const j of sides)for(let i=0;i<=14;i++)
      g.box(j*1.98,.26+i*.46,.17,i%2?.34:.5,.435,.21,trim)
    const end=face(f,k*f.w/2,-4.14,k*pi/2)
    for(const y of [1.66,4.72])for(const x of [-1.97,1.97])opening(end,x,y,1.17,1.79,2)
    opening(end,0,7.76,1.13,.93,2)
  }
  door(f,0,1.54,2.77,oak)
  for(const k of sides){
    f.box(k*1.06,1.14,.088,.38,3.17,.39,trim)
    f.beam(k*1.35,2.72,.089,0,3.51,.089,.38,trim)
  }
  opening(f,0,4.93,1.43,1.68,2,1)
  sash(f.back,0,4.76,1.22,1.96)
  barn(-5758,-4126.3,-5744.9,-4136,4.9,3.32)
  barn(-5770,-4139,-5752.3,-4151.7,4.77,3.54,stoneSlate)
  barn(-5752.4,-4152.6,-5746.7,-4146.5,3.67,2.66)
  const circle=[]
  for(let i=0;i<=22;i++)circle.push([-5736.4+7.09*Math.cos(i*pi/11),-4110.5+7.43*Math.sin(i*pi/11)])
  path(circle,3.37)
  path([[-5722,-4104],[-5729.4,-4110.5]],3.25)
  path([[-5736.4,-4118],[-5742,-4126]],2.1)
  // Hollow Furlong farm courts, along the west side of the green.
  // Design Code p.37: the domestic conversions are late C20.
  for(const row of [[-5698,-4148,-5664,-4173,6.31,3.83],[-5663,-4181,-5644,-4157,4.5,3.17],
    [-5678,-4160,-5661,-4140,4.3,3.6],[-5679,-4124,-5662,-4135,8.8,3.92],
    [-5660,-4133,-5649,-4119,5.5,3.1]])barn(...row,stoneSlate)
  parcel([[-5658,-4173],[-5641,-4151],[-5659,-4137],[-5675,-4158]],gravel)
  path([[-5629,-4142],[-5645,-4142],[-5657,-4156]],3.47)
}

// Reynolds, plot 34, after the c.1900 alterations. NHLE Reynolds
// Farmhouse, and 25/37. The projection in the middle of the three bays
// and the separate square dovecote are visible on the OS. The low
// cart shed and the surviving parts of the moat are much less certain.
function reynolds(){
  const f=range(-5454.6,-4069.2,-5448.3,-4056.9,7.46,5.43,3.26,rubble,stoneSlate)
  for(const k of sides){
    const x=k*4.7
    for(const h of [1.44,4.26]){
      opening(f,x,h,1.84,1.29,3,1)
      opening(f.back,-x,h,1.31,1.32,2,1)
    }
    stack(f,x+.81,8.36,-3.73,3,rubble)
    opening(face(f,k*f.w/2,-3.73,k*pi/2),0,6.17,1.12,1.11,2,1)
  }
  masonry(f,0,2.11,2.1,4.46,6.73,4.2,rubble)
  f.block(0,2.1,4.46,4.2)
  pitch(face(f,0,1.68,pi/2),0,5.46,0,5.35,4.66,2.52,stoneSlate,rubble)
  const g=face(f,0,4.2)
  for(const h of [1.61,4.24])opening(g,0,h,2.38,1.79,4)
  opening(g,0,6.31,1.1,.94,2)
  door(face(f,2.23,2.26,pi/2),0,1.12,2.27,oak)
  barn(-5496.3,-4039.9,-5485,-4045.3,5.33,3.25)
  barn(-5490,-4070.7,-5485.6,-4073.3,4.96,2.68,stoneSlate)
  const dove=site(0,0,-5490.6,-4085.65,-.474)
  masonry(dove,0,1.71,0,5.61,5.67,5.61,rubble)
  dove.block(0,0,5.61,5.61)
  dove.cyl(0,6.19,0,.19,4.29,3.42,stoneSlate,4,0,0,pi/4)
  for(let i=0;i<4;i++){
    const r=face(face(dove,0,0,i*pi/2),0,2.82)
    for(let j=-3;j<=3;j++)r.box(j*.627,4.02,0,.24,.22,.083,iron)
    r.box(0,3.85,.081,4.67,.104,.34,trim)
    r.beam(2.86,4.62,.06,.11,7.9,-2.7,.1,trim)
    if(i===3)door(r,0,.96,1.9,oak)
  }
  path([[-5472,-4059],[-5462,-4065],[-5452,-4061]],2.49)
  path([[-5512,-4068],[-5498,-4077],[-5493,-4084]],1.5)
}

function bellInn(){
  // WODC Design Code p.36. Low separate shop-side building, three
  // windows over two larger lights, brown tiles and paired end stacks.
  const f=range(-5370.1,-4340.8,-5361.5,-4327.9,5.82,4.78,2.28,rubble,tile)
  door(f,-.65,1.11,2.17,'#464537')
  for(const x of [-4.78,-.26,4.67]){
    opening(f,x,3.74,x===-.26?.84:1.52,1.36,2,1)
    opening(f.back,-x,3.84,1.23,1.29,2)
  }
  for(const k of sides){
    opening(f,k*4.43,1.4,2.47,1.53,4,1)
    f.box(k*4.43,2.29,.11,2.85,.18,.25,oak)
    stack(f,k*6.89,6.93,-2.91,2,brick)
  }
  inn(f,'THE BELL',2.72)
  barn(-5374.6,-4352.5,-5370.5,-4347.2,3.67,2.47,tile)
  barn(-5360.5,-4343.2,-5356.9,-4337.6,6.71,3.41,tile)
}

export function cassingtonFarms(){
  manorFarm()
  reynolds()
  bellInn()
  // East-end hamlet, plots 155 and 157, and the long range by
  // Horsemere Lane. Corners, doors and roof divisions conjectural.
  house(-5441,-4421,-5436,-4413.1,6.78,1,4.54)
  house(-5435.8,-4412.8,-5426.4,-4396.1,7.46,2,5.13,rubble,slate)
  barn(-5440,-4403,-5442.3,-4402.2,2.38,2.13)
  barn(-5350.9,-4302.4,-5341.4,-4289.4,4.09,2.94,stoneSlate)
  barn(-5350,-4303.9,-5332,-4313.9,4.28,2.57)
  barn(-5331,-4314.5,-5313.6,-4324.5,3.33,2.31)
  house(-5371.8,-4270.1,-5371,-4286.1,7.4,2,4.61)
  barn(-5391,-4281.5,-5379.7,-4283.1,3.52)
  barn(-5390,-4270,-5391.6,-4281.2,3.24)
  // Old Manor, 25/23, L plan with keyed window heads and lateral stack.
  const old=range(-5343.5,-4277.8,-5338.9,-4263.4,6.38,5.07,3.01,rubble,stoneSlate)
  for(const x of [-4.56,3.82]){
    for(const h of [1.48,3.99]){
      sash(old,x,h,1.43,1.62)
      old.box(x,h+.98,.14,.39,.37,.31,trim)
    }
    stack(old,x*1.4,7.89,-3.19,2,brick)
  }
  door(old,-.76,1.25,2.39,oak)
  dormer(old,-.76,5.18,stoneSlate)
  barn(-5330.7,-4258,-5325.2,-4249,8.13,4.13,stoneSlate)
  house(-5319.7,-4271.8,-5300.6,-4278.9,5.1,2,3.71,rubble,stoneSlate)
  barn(-5297,-4295,-5291.2,-4287,3.63)
  house(-5258.3,-4304,-5270.7,-4299.3,8.21,1,4.58)
  // Willow Dene, Lyme Regis, Bell Cottage (dated 1727) and Thames Mead,
  // WODC 25/25–27. No.27 is the terminal pair overlooking the fields.
  house(-5381.7,-4210.4,-5385.5,-4221,5.26,1,4.45)
  house(-5388.4,-4200.7,-5397,-4212,6.33,1,4.95,rubble,stoneSlate)
  barn(-5360,-4204.1,-5354.3,-4196.4,4.53)
  house(-5364.4,-4187.4,-5374,-4198.1,5.14,2,3.28)
  const pair=house(-5343,-4164,-5364.1,-4187.1,6.43,3,4.75,rubble,stoneSlate)
  pair.sign('1727',8,3.18,.099,1.14,.46,rubble,oak)
  house(-5341,-4163.5,-5334,-4156,4.26,1,3.17,rubble,thatch)
  barn(-5344.6,-4148,-5336,-4132,4.5)
  barn(-5369.7,-4150.5,-5358.2,-4142,4.46)
  barn(-5335,-4229,-5330,-4222.3,3.14)
}

// Enclosure farm of 1804 (Cassington Parish Council, Local History).
// OS 25-inch SP45/46 11, parcels 128–130, two adjoining courts behind
// the orchard. Farmhouse identification, openings and cart lodge
// construction are interpreted from the plan and local farm buildings.
export function jerichoFarm(){
  const f=range(-5130,-5070.5,-5108.7,-5076.9,6.52,5.06,2.72,rubble,stoneSlate)
  for(const x of [-8.6,-4.31,0,4.31,8.6]){
    sash(f,x,4.01,1.22,1.44)
    if(x===0)door(f,x,1.15,2.29,'#425747')
    else opening(f,x,1.52,1.5,1.5,3,1)
    opening(f.back,x,1.54,1.09,1.28,2)
  }
  for(const k of sides){
    stack(f,k*9.73,7.51,-3.26,3,brick)
    const end=face(f,k*f.w/2,-3.26,k*pi/2)
    opening(end,0,4.06,1.02,1.24,2)
    f.beam(k*.69,1.97,.14,k*.69,2.54,.95,.081,oak)
  }
  f.box(0,2.66,.47,1.88,.13,1.32,slate,0,0,.21)
  // Three long sheds around the fold. The west range opens toward
  // the orchard gate, leaving the southern drive clear to both yards.
  barn(-5168,-5076,-5146.5,-5081.8,7.13,3.83,stoneSlate)
  barn(-5151.8,-5055.4,-5157.4,-5060.9,5.39,2.73,tile)
  barn(-5161,-5045,-5164.7,-5059.4,5.15,3.17)
  barn(-5131,-5085.9,-5123.7,-5087.9,8.3,3.84,stoneSlate)
  barn(-5108.6,-5082.5,-5103.4,-5063.2,5.12,3.74,stoneSlate)
  barn(-5095.3,-5065,-5080.5,-5070.1,5.97,2.6)
  const cart=run(-5146,-5082,-5131.8,-5086)
  masonry(cart,0,1.07,-4.19,cart.w,4.26,.51,rubble)
  cart.obstacle(0,-4.19,cart.w,.51)
  for(let i=0;i<=4;i++){
    const x=cart.w*(i/4-.5)
    cart.box(x,1.33,0,.24,3.61,.24,oak)
    cart.obstacle(x,0,.24,.24)
    for(const k of sides)if(i+k>=0&&i+k<=4)cart.beam(x,2.24,0,x+k*.89,3.06,0,.153,oak)
  }
  cart.box(0,3.08,0,cart.w+.39,.19,.24,oak)
  pitch(cart,0,3.17,-2.11,cart.w+.48,4.84,1.97,stoneSlate,rubble)
  parcel([[-5165,-5075],[-5133,-5084],[-5125,-5063],[-5159,-5049]],gravel)
  parcel([[-5119,-5070],[-5106,-5074],[-5104,-5061],[-5115,-5059]],gravel)
  path([[-5142,-5070],[-5132,-5067],[-5121,-5071]],2.26)
}
