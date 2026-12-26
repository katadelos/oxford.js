import {run,sides} from '../../architecture/range.js'
import {path,parcel,gravel,lawn,clay} from '../../landscape/cover.js'
import {broadleaf,willow} from '../../landscape/trees.js'
import {hedge} from './duckWest.js'
import {range,store,light,entry,stone,dress,timber,green} from './asthallFabric.js'
import {cottages} from './asthallVillage.js'
import {wall,gate} from './asthallWalls.js'
import {worshamMill} from './worshamMill.js'
import {worshamFields} from './worshamFields.js'

const source='OS 25-inch SP2910 Worsham Mill 81a, gravel pit 82, cottages and well'
const cover='#56585c'
function yards(){
  // Detached ranges stand close to the tailrace. Doors face the
  // loading way between them and the 1902 extension. Keep the
  // restricted cart turn and the narrower gate at the road.
  for(const [id,line,d] of [
    ['upper',[-21118.1,-4179.6,-21124.11,-4183.81],7.03],
    ['lower',[-21106.92,-4170.33,-21113.29,-4174.85],6.49]]){
    const {front,rear,ends}=range('worsham/'+id,line,d,3.51,1.89,{source,cover})
    entry(front,'loading',-1.43,2.63,2.66,false,green)
    light(front,'office',1.65,1.66,1.61,1.33,3,3,'fixed')
    for(const k of sides){
      light(rear,'river'+k,k*1.63,1.74,1.54,1.29,3,3,'fixed')
      light(ends[k],'loft',0,3.61,1.18,1.09,2,2,'fixed')
    }
  }
  cottages('worsham/yard-house',[-21107.32,-4202.65,-21098.45,-4196.4],7.58,4.91,2.88,4,[2],{source,cover})
  store('worsham/shelter',[-21117.75,-4212.57,-21111.85,-4208.76],2.23,2.87,1.41,source,cover)
  store('worsham/coal',[-21138.72,-4215.62,-21134.41,-4212.55],3.49,3.19,1.19,source,cover)
  store('worsham/gate',[-21084.25,-4161.89,-21087.17,-4157.76],2.98,2.32,1.43,source)
  parcel([[-21129,-4184],[-21114,-4206],[-21096,-4192],[-21101,-4178],[-21115,-4179]],gravel)
  parcel([[-21102,-4179],[-21096,-4192],[-21073,-4186],[-21084,-4168],[-21091,-4154]],clay)
  path([[-21124,-4191.37],[-21113,-4184],[-21102,-4192],[-21102,-4199]],3.04)
  path([[-21089,-4152],[-21095,-4166],[-21103,-4175],[-21110,-4178],[-21118,-4182]],2.38)
  wall([[-21090.7,-4154.88],[-21090.2,-4159.04],[-21088.36,-4161.73]],.93)
  wall([[-21083.14,-4164],[-21075,-4177],[-21072.31,-4186.21],[-21096.41,-4202.71]],1.02)
  wall([[-21111,-4208],[-21113.1,-4208.5],[-21116,-4205.7]],1.15)
  gate([-21094.83,-4154.08],[-21090.7,-4154.88],{piers:true,height:1.11})
  // Loading skids and folded stock under the eaves, clear of the cart
  // line. The print doesn't resolve the position of loose equipment.
  const f=run(-21107,-4199,-21101,-4195)
  for(const k of sides)f.box(k*.91,.212,1.82,.137,.37,1.813,timber)
  for(let j=0;j<4;j++)f.box(0,.459+j*.168,1.76,2.26-j*.054,.151,1.31,j%2?'#968974':'#b5aa91')
  f.obstacle(0,1.76,2.26,1.64)
}

function millCottages(){
  cottages('worsham/pair',[-21056.85,-4202.54,-21057.31,-4191.41],8.31,4.83,3.22,4,[0,3],{source})
  store('worsham/wash',[-21052.91,-4205.43,-21047.51,-4205.27],2.79,2.98,1.47,source)
  path([[-21067.1,-4195],[-21059,-4195],[-21057.2,-4196]],1.59)
  parcel([[-21062,-4218],[-21033,-4201],[-21052,-4181],[-21061,-4185]],lawn)
  hedge([[-21064,-4218],[-21039,-4204],[-21052,-4180],[-21065,-4184]],.98)
  cottages('worsham/well-cottages',[-21067.89,-4281.61,-21053.91,-4282.74],7.53,4.82,2.81,5,[1,4],{source})
  path([[-21070.44,-4278],[-21052.98,-4279.57]],1.67)
  const well=run(-21053.81,-4277.98,-21051.86,-4277.86)
  well.cyl(0,.03,0,.86,.93,1.42,stone,12)
  well.cyl(0,.82,0,.98,.98,.181,dress,12)
  well.cyl(0,.929,0,.67,.67,.056,timber,12)
  for(const k of sides)well.box(k*.74,1.16,0,.125,1.67,.142,timber)
  well.cyl(0,1.72,0,.123,.123,1.93,timber,9,Math.PI/2)
  well.box(1,1.53,0,.079,.42,.083,timber)
  well.obstacle(0,0,1.84,1.84)
  wall([[-21063,-4274],[-21042,-4274],[-21037,-4288]],.97)
}

export function worsham(g){
  worshamMill()
  yards()
  millCottages()
  worshamFields(g)
  // Tree symbols follow the raised road across the flood meadow.
  for(const [a,b,h] of [[21112.4,4125.71,9.61],[21119.14,4109.36,8.12],[21124.53,4092.72,9.44],
    [21129.56,4078.45,8.59],[21135.77,4060.92,8.81],[21143.54,4041.73,8.74],
    [21148.64,4022.92,7.77],[21151.66,4004.25,9.2]])broadleaf(g,-a,-b,h)
  willow(g,-21087.9,-4081.76,7.86)
}
