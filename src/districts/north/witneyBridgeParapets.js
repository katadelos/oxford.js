import {placed} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {stoneBalustrade} from '../../architecture/balustrade.js'

// Witney c.1912. Retain the solid approaches seen in POX0069736.
// Use the requested reading of the open sections as flared masonry
// balusters (POX0170253, POX0170214, POX0442762). These views may
// show the 1924 rebuild, so the profile and its transfer to the three
// earlier spans are inferred. Early lamp fittings are uncertain.
const stone=material('ashlar','#bbaa8f'),cap=material('ashlar','#cfbea2')
const body=material('rubble','#b4a488')

function approach(f,bed,z,a,b){
  const count=Math.ceil(b-a),dx=(b-a)/count
  for(let i=0;i<count;i++){
    const u=a+i*dx,v=u+dx,x=(u+v)/2,y=(bed(u)+bed(v))/2
    const slope=Math.atan2(bed(v)-bed(u),dx),w=Math.hypot(dx,bed(v)-bed(u))
    f.box(x,y+.43,z,w+.012,1.04,.47,body,0,slope)
    f.box(x,y+1.011,z,w+.006,.148,.556,'#8b7e6a',0,slope)
    f.box(x,y+1.022,z,w-.013,.155,.584,cap,0,slope)
  }
  f.obstacle((a+b)/2,z,b-a,.58)
}

// POX0442762 shows a ball globe on a burner above an open tapered
// iron pedestal. The cross bracing is approximate.
function standard(f,x,z,y){
  const p=placed(f,x,z,0,y),iron='#363831',brace={ornament:iron}
  p.box(0,.032,0,.45,.07,.45,iron)
  p.box(0,.09,0,.385,.053,.385,iron)
  for(const sign of [-1,1])for(const side of [-1,1]){
    p.beam(sign*.155,.105,side*.155,sign*.104,.91,side*.104,.049,brace)
    p.beam(sign*.15,.12,side*.15,-sign*.105,.895,side*.105,.026,brace)
    p.beam(sign*.15,.12,side*.15,sign*.105,.895,-side*.105,.026,brace)
  }
  p.box(0,.92,0,.29,.091,.29,iron)
  p.box(0,.982,0,.34,.043,.34,iron)
  p.cyl(0,1.064,0,.059,.14,.13,brace,8)
  p.cyl(0,1.20,0,.051,.052,.16,brace,8)
  p.cyl(0,1.347,0,.121,.067,.159,brace,10)
  p.ball(0,1.565,0,.17,.175,.17,{gas:'#f4ecda'})
}

export function bridgeParapets(f,level,edge){
  const bed=x=>level(x)+.085-f.height
  for(const z of [-5.49,5.49]){
    const stations=[-10.65,-4.45,4.45]
    if(z<0)stations.push(10.65)
    const {start,end}=stoneBalustrade(f,{stations,z,bed,stone,cap,endFitting:standard,edge})
    approach(f,bed,z,-15,-11.01)
    approach(f,bed,z,stations.at(-1)+.36,z<0?15:5.1)
    edge?.(-15,start,z,.278)
    edge?.(end,z<0?15:5.1,z,.278)
  }
  // Turn the coping over the masonry apron to meet Bridge House.
  const y=bed(5.15)
  f.box(5,y+.397,6.25,.43,1.10,1.08,body)
  f.box(5,y+1.022,6.28,.54,.155,1.01,cap)
  f.obstacle(5,6.25,.43,1.08)
  edge?.(5.1,5.27,5.71,0)
  return 5.27
}
