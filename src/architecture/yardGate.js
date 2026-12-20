import {ironwork} from './railings.js'
import {ash,iron,sides,stone} from './range.js'

// Measure the whole boundary left to right from the street. The clear
// opening runs between the piers, with both leaves folded into the yard.
export function yardGate(f,{clear,x=0,height=1.4,pier=.56,postHeight=height+.49,
  wall=stone,cap=ash,leaves=true,colour=iron}){
  const edge=clear/2+pier
  if(Math.abs(x)+edge>f.w/2)throw Error('Gate piers exceed the boundary')
  for(const k of sides){
    const u=x+k*(clear+pier)/2
    const length=f.w/2-edge-k*x
    if(length>0){
      const mid=k*(f.w-length)/2
      f.box(mid,height/2-.39,0,length,height+.78,.38,wall)
      f.box(mid,height+.055,0,length,.11,.47,cap)
      f.obstacle(mid,0,length,.38)
    }
    f.box(u,postHeight/2-.42,0,pier,postHeight+.84,pier,wall)
    f.box(u,postHeight-.125,0,pier+.052,.083,pier+.052,cap)
    f.box(u,postHeight+.034,0,pier+.144,.12,pier+.144,cap)
    f.box(u,postHeight+.137,0,pier+.039,.088,pier+.039,cap)
    f.obstacle(u,0,pier,pier)
    if(!leaves)continue
    const hinge=x+k*(clear/2+.055)
    const h=postHeight-.23
    for(const y of [.19,h-.16])f.box(hinge,y,-pier/2,.109,.104,.174,colour)
    ironwork(f,{x:hinge,z:-pier/2-.04,width:clear/2-.035,height:h,
      rails:[.14,h-.22,h-.09],fold:1,colour})
  }
}
