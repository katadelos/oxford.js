import {site} from '../../core/site.js'
import {tree,willow} from '../../landscape/trees.js'
import {parcel,path,pasture,gravel,clay} from '../../landscape/cover.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {windrushLandscape} from '../../landscape/v2/windrush.js'
import {parcels,paths,boundaries,cropAngle} from '../../survey/crawleyLandscape.js'
import {upperWindrush} from '../../survey/windrush.js'
import {industrialFlue} from '../../architecture/industrial.js'
import {run,face,opening,door,shell,arch,slate,brick,iron} from '../../architecture/range.js'
import {hedge} from './duckWest.js'
import {house,barn,boundary} from './ducklington.js'
import {cow} from '../../activity/cattle.js'

const lime='#bcae90',oak='#594434',ash='#d2c29f'
const hay={colour:'#a59e58',height:.42},rush={colour:'#728446',height:.51}

// OS SP3411, New Mill (Woollen), plot 26, Chy., Sl., FB and gravel pit.
// EA DSM minus DTM over the surviving diagonal range gives 8–10 m.
// The cross wing, bay rhythm, hoist, stack height and colours are inferred.
function newMill(g){
  parcel([[-16789,-4555],[-16735,-4543],[-16742,-4512],[-16723,-4474],
    [-16766,-4499],[-16783,-4525]],gravel)
  const f=run(-16799,-4493,-16749,-4528)
  const back=shell(f,10.4,6.88,2.91,lime,slate)
  // Second ridge on the uphill half. The earlier narrow wing
  // belongs to the opposite bank, clear of the open headrace.
  const rear=face(f,15.48,-20.71,Math.PI)
  rear.w=29.86
  shell(rear,10.31,6.72,2.85,lime,slate)
  // Step the foundations down to the bed where the two ranges meet
  // the race. Both courses terminate below the barred arch.
  f.box(-2.5,-2.02,-8.2,13,1.24,4.4,'#938366')
  f.box(3.15,-2.02,-15.555,5.3,1.24,10.31,'#938366')
  for(let i=-4;i<=4;i++)for(const h of [1.74,4.94])opening(rear,i*3.12,h,1.42,1.97,4,3)
  for(const s of [f,back]){
    for(let i=-9;i<=9;i++){
      if(s===back&&i<0)continue
      const x=i*3
      if(i===4&&s===f){
        for(const y of [0,3.25])door(s,x,2.12,2.73,oak)
        s.box(x,6.4,1,.27,.31,2.72,oak)
        s.beam(x,5.48,.12,x,6.29,1.79,.14,oak)
        s.box(x,4.67,2.18,.034,3.36,.034,iron)
        continue
      }
      if(i===-1||i===0||i===1){
        if(!i){
          arch(s,0,.93,3.52,1.36,.27,.29,ash)
          s.box(0,-.46,.06,6.99,2.95,.14,'#282827')
          for(let j=-12;j<=12;j++)s.box(j*.267,.2,.15,.061,2.95,.082,iron)
        }
      }else opening(s,x,1.74,1.43,1.92,4,3)
      opening(s,x,4.97,1.43,2.03,4,3)
    }
  }
  const wing=run(-16793.54,-4509.67,-16802.21,-4522.36)
  shell(wing,4.33,5.62,2.09,lime,slate)
  for(const x of [-6,-3,0,3,6]){
    opening(wing,x,4.26,1.44,1.79,3,3)
    if(x===0)door(wing,x,2.14,2.62,oak)
    else opening(wing,x,1.46,1.44,1.69)
  }
  const stack=site(0,0,-16756,-4512,0)
  stack.box(0,1.38,0,3.33,4.44,3.33,brick)
  stack.cyl(0,12.81,0,.88,1.51,18.56,brick,12)
  for(const y of [3.56,21.43,22.1])stack.cyl(0,y,0,y<4?1.86:1.06,y<4?1.86:1.06,.34,brick,12)
  industrialFlue(stack,22.315,.73,12,iron)
  barn([-16751.85,-4546.95,-16741.35,-4544.39],7.81,3.34,2.1,slate)
  house([-16784,-4557,-16756,-4551],6.1,4.92,2.5,'wdwwdwwdw','wwwwww',slate)
  house([-16737.17,-4532.9,-16734.42,-4542.12],5.83,5.43,2.65,'wsdws','sss')
  barn([-16741.39,-4503.04,-16737.99,-4519.66],6.81)
  barn([-16772.89,-4490.61,-16777.76,-4497.2],8.69,3.25,2.24,slate)
  barn([-16735.86,-4475.13,-16728.76,-4469.58],3.13)
  barn([-16726.18,-4467.68,-16713.6,-4460.36],3.29)
  boundary([[-16743,-4499],[-16692,-4479],[-16694,-4475],[-16745,-4495]],1.54)
  parcel([[-16723,-4553],[-16713,-4561],[-16657,-4547],[-16661,-4538],[-16727,-4548]],clay)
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

// SP3310–3411. Follow the narrow strips on the floodplain and leave
// breaks through the hedges at field entrances. Planting is illustrative.
export function crawleyMeadows(g){
  newMill(g)
  farmlandV2(g,{parcels,paths,boundaries,cropAngle})
  windrushLandscape(g)
  // Beyond the surveyed reach keep the original fields and planting IDs.
  const fields=[
    [0,[[-16874,-5380],[-16642,-5184],[-16584,-5074],[-16722,-5162]]],
    [1,[[-16628,-5185],[-16412,-5464],[-16216,-5398],[-16383,-5086],[-16448,-4994]]],
    [4,[[-16444,-4950],[-16296,-4853],[-16377,-4743],[-16551,-4813]]],
    [5,[[-16561,-4804],[-16380,-4731],[-16215,-4634],[-16221,-4441],[-16495,-4423],[-16506,-4568],[-16629,-4609]]],
    [9,[[-17272,-4650],[-17100,-4629],[-17018,-4488],[-17107,-4408],[-17348,-4582]]],
    [12,[[-16680,-4390],[-16565,-4339],[-16422,-4313],[-16440,-4266],[-16581,-4291],[-16621,-4219],[-16805,-4317]]],
    [13,[[-16416,-4311],[-16308,-4332],[-16230,-4237],[-16325,-4184],[-16432,-4189]]],
  ]
  for(const [i,p] of fields){
    parcel(p,[hay,pasture,pasture,rush,pasture][i%5])
    if(i!==9&&i!==12)hedge(p.slice(0,2),1.05+i%3*.21)
    for(const [a,b] of p.slice(1,3))if(i!==9)tree(g,a,b,8+i%7,991+i)
  }
  for(const line of [
    [[-16593,-4606],[-16505,-4572],[-16499,-4434]],
    [[-17349,-4571],[-17265,-4491],[-17041,-4251],[-16918,-4243]],
    [[-16621,-4201],[-16615,-4237],[-16534,-4222],[-16416,-4215],[-16428,-4165]]
  ])hedge(line)
  // SP3410, Apley Barn. Reed symbols in 194a enclose a wet field
  // with a small dry plot beside the western bridge. Leave the
  // marked path and both deck approaches outside the field hedge.
  parcel([[-16621,-4216],[-16615,-4237],[-16416,-4215],[-16428,-4165],
    [-16482,-4171],[-16481,-4190],[-16517,-4194],[-16520,-4176],[-16588,-4191]],rush)
  parcel([[-16517,-4194],[-16481,-4190],[-16482,-4171],[-16520,-4176]],pasture)
  for(const [x,z] of [[-16610,-4224],[-16574,-4200],[-16522,-4189],[-16459,-4191],[-16435,-4179]])
    willow(g,x,z,5.61+Math.sin(z))
  barn([-16644.41,-4186.06,-16630.06,-4181.87],4.46,3.98,2.23,slate)
  barn([-16619.08,-4177.53,-16599.41,-4170.53],4.72)
  barn([-16629.35,-4132.49,-16619.92,-4131.91],10.69,3.96,2.68,slate)
  path([[-16624,-4192],[-16625,-4177],[-16624,-4161],[-16614,-4139],
    [-16599,-4134],[-16591,-4100],[-16584,-4069]],3.18,gravel)
  const pump=run(-16578,-4046,-16584,-4069)
  shell(pump,9.5,5.25,2.96,brick,slate)
  for(const x of [-9,-5,0,5,9]){
    if(x===0)door(pump,x,2.85,3.74,oak)
    else opening(pump,x,2.79,1.68,3.12,3,4)
  }
  for(let i=13;i<upperWindrush.length-1;i++){
    const [a,b,w=13]=upperWindrush[i],[x,z]=upperWindrush[i+1]
    if(b< -4400)continue
    const d=Math.hypot(x-a,z-b),k=(i%3?1:-1)*(w/2+3.8)/d
    const u=(x+a)/2+(z-b)*k,v=(z+b)/2-(x-a)*k
    if(i%3)willow(g,u,v,6+i%6)
    else tree(g,u,v,11+i%5,624+i)
    const bank=run(u-(x-a)*.24,v-(z-b)*.24,u+(x-a)*.24,v+(z-b)*.24)
    for(let n=0;n<14;n++){
      const h=.31+.38*Math.abs(Math.sin(n+i))
      bank.ball((n/14-.5)*bank.w,h*.22,(i%3?1:-1)*(2.34+.7*Math.sin(n*5)),.52,h,.39,n%2?'#858748':'#788045')
    }
  }
  for(const [x,z,n] of [[-17045,-4826,8],[-16546,-4646,6],[-16716,-4338,5]])
    for(let i=0;i<n;i++)cow(g,x+i*9,z+Math.sin(i*7)*14,i*2.1,1450+i,.4*i)
}
