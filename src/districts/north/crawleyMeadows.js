import {site} from '../../core/site.js'
import {tree,willow} from '../../landscape/trees.js'
import {parcel,path,pasture,gravel,clay} from '../../landscape/cover.js'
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
  for(let j=0;j<3;j++)for(let i=0;i<6;i++)
    tree(g,-16729+i*10+j*3,-4512-j*12+i*2,5.2+Math.sin(i+j),i+11*j)
  path([[-16784,-4540],[-16791,-4553]],1.61,gravel)
  path([[-16802,-4528],[-16814,-4520],[-16812,-4504],[-16799,-4489]],1.58,gravel)
  path([[-16816,-4474],[-16835,-4425],[-16855,-4334]],1.67,gravel)
  const gate=run(-16808,-4538,-16796,-4546),y=19.78-gate.height
  for(let i=-2;i<=2;i++){
    gate.box(i*3.45,y-.16,0,.34,4.95,.38,oak)
    if(i<2)gate.box(i*3.45+1.73,y-.94,0,3.36,2.27,.2,'#74624f')
  }
  gate.box(0,y+2.24,0,14.6,.27,.42,oak)
  for(const x of [-5.17,-1.72,1.72,5.17])gate.cyl(x,y+1.49,0,.062,.062,3.16,iron,8)
}

// SP3310–3411. Follow the narrow strips on the floodplain and leave
// breaks through the hedges at field entrances. Planting is illustrative.
export function crawleyMeadows(g){
  newMill(g)
  const fields=[
    [[-16874,-5380],[-16642,-5184],[-16584,-5074],[-16722,-5162]],
    [[-16628,-5185],[-16412,-5464],[-16216,-5398],[-16383,-5086],[-16448,-4994]],
    [[-16831,-5172],[-16763,-5183],[-16634,-5082],[-16546,-5027],[-16671,-4826],[-16800,-4959]],
    [[-16522,-5003],[-16467,-4971],[-16619,-4729],[-16758,-4640]],
    [[-16444,-4950],[-16296,-4853],[-16377,-4743],[-16551,-4813]],
    [[-16561,-4804],[-16380,-4731],[-16215,-4634],[-16221,-4441],[-16495,-4423],[-16506,-4568],[-16629,-4609]],
    [[-17061,-5188],[-16860,-5168],[-16859,-5111],[-17094,-5109]],
    [[-17082,-5052],[-16925,-5064],[-16962,-4909],[-17065,-4912]],
    [[-17066,-4897],[-16970,-4891],[-16926,-4800],[-16942,-4690],[-17060,-4668]],
    [[-17272,-4680],[-17099,-4659],[-16986,-4497],[-17107,-4408],[-17348,-4582]],
    [[-16861,-4917],[-16812,-4959],[-16678,-4804],[-16796,-4587],[-16859,-4731]],
    [[-16888,-4481],[-16792,-4447],[-16701,-4417],[-16833,-4329],[-17016,-4486]],
    [[-16680,-4390],[-16565,-4339],[-16422,-4313],[-16440,-4266],[-16581,-4291],[-16621,-4219],[-16805,-4317]],
    [[-16416,-4311],[-16308,-4332],[-16230,-4237],[-16325,-4184],[-16432,-4189]]
  ]
  fields.forEach((p,i)=>{
    parcel(p,[hay,pasture,pasture,rush,pasture][i%5])
    hedge(p.slice(0,2),1.05+i%3*.21)
    for(const [a,b] of p.slice(1,3))tree(g,a,b,8+i%7,991+i)
  })
  for(const line of [
    [[-16816,-4862],[-16798,-4958],[-16810,-5116],[-16825,-5200]],
    [[-16626,-4617],[-16505,-4572],[-16499,-4434]],
    [[-17118,-5102],[-17173,-4983],[-17249,-4744]],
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
    if(b> -4580&&b< -4450)continue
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
