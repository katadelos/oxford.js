import {cow} from '../../activity/cattle.js'
import {run,face,pi,sides,iron,oak} from '../../architecture/range.js'
import {coggesManor} from './coggesManor.js'
import {coggesYards} from './coggesYards.js'

const lime='#c4b094',ash='#d1bc97',wood='#69513c'

export function coggesFarm(g){
  coggesManor()
  coggesYards(g)
  farmStock(g)
}

// Interpretive farm equipment. Keep the centre of the threshing
// court clear between the two sets of doors and the lower yard.
function farmStock(g){
  const wagon=run(-14783,-3169,-14779,-3171)
  const paint='#75412c'
  for(const k of sides){
    for(const x of [-1.22,1.22]){
      const r=x<0?.69:.56
      const wheel=face(wagon,x,k*1.03)
      const point=t=>[r*Math.cos(t),r+r*Math.sin(t),0]
      for(let i=0;i<24;i++){
        const t=i*pi/12
        wheel.beam(...point(t),...point(t+pi/12),.078,iron)
        if(i%2===0)wheel.beam(0,r,0,...point(t),.056,paint)
      }
      wheel.cyl(0,r,0,.133,.133,.29,wood,10,0,pi/2)
    }
    wagon.box(0,1.33,k*.88,3.73,.66,.1,paint)
    wagon.box(k*1.81,1.33,0,.094,.66,1.76,wood)
    for(let i=-2;i<=2;i++)wagon.box(i*.83,1.36,k*.951,.081,.94,.064,oak)
    wagon.beam(1.39,.87,k*.57,4.62,.33,k*.68,.094,oak)
  }
  wagon.box(0,.93,0,3.73,.15,1.83,oak)
  wagon.obstacle(0,0,3.78,2.19)
  for(let i=0;i<7;i++)wagon.ball(i*.45-1.41,1.61,.33*Math.sin(i),.39,.52,.44,'#b9a37a')
  const trough=run(-14745,-3118,-14741,-3119)
  trough.box(0,.27,0,4,.72,.9,lime)
  trough.box(0,.642,0,3.67,.04,.62,'#52655d')
  for(const k of sides)trough.box(0,.67,k*.4,4,.13,.15,ash)
  trough.obstacle(0,0,4,.94)
  for(const [x,z,t] of [[-14739,-3118,2.8],[-14736,-3121,1.7],[-14730,-3117,4.1],[-14728,-3126,.62]]){
    cow(g,x,z,t,-x,t)
  }
  const churns=run(-14758,-3144,-14755,-3145)
  churns.box(0,.38,0,3,.16,.95,wood)
  for(const k of sides)churns.box(1.24*k,.11,0,.15,.54,.8,oak)
  for(let i=-2;i<3;i++){
    const x=i*.55
    churns.cyl(x,.81,0,.215,.246,.71,'#888983',12)
    churns.cyl(x,1.21,0,.13,.216,.102,'#a4a29a',12)
    churns.cyl(x,1.29,0,.17,.17,.079,iron,12)
    for(const k of sides)churns.box(x+.218*k,1.1,0,.06,.079,.19,iron)
  }
  churns.obstacle(0,0,3,.95)
}
