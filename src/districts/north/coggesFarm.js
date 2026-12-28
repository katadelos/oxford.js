import {dairyStage,sacks,stoneTrough} from '../../architecture/farmStock.js'
import {cow} from '../../activity/cattle.js'
import {run,pi,sides,groundLevel} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {spokedWheel} from '../../architecture/freight.js'
import {coggesManor} from './coggesManor.js'
import {coggesYards} from './coggesYards.js'

const paint=material('paint','#86462f')
const wood=material('wood','#86603c')
const oak={...material('wood','#503524'),ornament:'#503524'}
const iron={...material('iron','#393634'),ornament:'#393634'}

export function coggesFarm(g){
  coggesManor()
  coggesYards(g)
  farmStock(g)
}

// Interpretive farm equipment. Keep the centre of the threshing
// court clear between the two sets of doors and the lower yard.
function farmStock(g){
  const wagon=run(-14783,-3169,-14779,-3171)
  // Read each bearing off the court surface. Keep the smaller
  // forecarriage under its turning bolster, behind the shafts.
  for(const x of [-1.22,1.22]){
    const radius=x<0?.69:.56
    const bearing=k=>radius+groundLevel(wagon,x,k*1.03)
    wagon.beam(x,bearing(-1),-1.062,x,bearing(1),1.062,.102,iron)
    for(const k of sides){
      const y=bearing(k),z=1.033*k
      spokedWheel(wagon,{x,y,z,radius,spokes:'#8c4e32'})
      wagon.cyl(x,y,k*1.17,.11,.11,.036,iron,14,0,pi/2)
      wagon.cyl(x,y,k*1.204,.048,.066,.043,oak,10,0,pi/2)
      wagon.beam(x,y-.012,k*1.23,x,y+.084,k*1.23,.012,iron)
      const seat=(bearing(-1)+bearing(1))*.5+k*(bearing(1)-bearing(-1))*.316
      wagon.box(x,(seat+.855)/2,k*.649,.156,.855-seat,.174,wood)
      for(const j of sides)wagon.box(x+j*.084,(seat+.817)/2,k*.65,.021,.893-seat,.042,iron)
    }
    if(x>0)wagon.cyl(x,.761,0,.372,.372,.169,oak,14)
    wagon.box(x,.822,0,.187,.078,1.698,oak)
  }
  for(const k of sides){
    const board={...paint,ornament:paint.tint}
    for(let i=0;i<4;i++){
      wagon.box(0,1.084+i*.165,k*.88,3.73,.16,.099,paint)
      wagon.box(k*1.81,1.084+i*.165,0,.094,.16,1.669,wood)
    }
    wagon.box(0,1.672,k*.88,3.748,.057,.121,board)
    for(let i=-2;i<=2;i++){
      wagon.box(i*.83,1.344,k*.951,.081,.94,.064,oak)
      for(const h of [1.084,1.576])wagon.cyl(i*.83,h,k*.987,.014,.014,.021,iron,6,0,pi/2)
    }
    wagon.box(0,.831,k*.512,3.59,.132,.106,oak)
    wagon.beam(1.39,.87,k*.57,4.62,.33,k*.68,.094,oak)
    wagon.beam(4.51,.344,k*.676,4.62,.33,k*.68,.101,iron)
  }
  wagon.box(0,.93,0,3.73,.15,1.83,oak)
  wagon.obstacle(0,0,3.78,2.19)
  sacks(wagon)
  const trough=run(-14745,-3118,-14741,-3119)
  stoneTrough(trough,4,.94,.735,.662,'#c4b094','#52655d')
  trough.obstacle(0,0,4,.94)
  for(const [x,z,t] of [[-14739,-3118,2.8],[-14736,-3121,1.7],[-14730,-3117,4.1],[-14728,-3126,.62]]){
    cow(g,x,z,t,-x,t)
  }
  dairyStage(run(-14758,-3144,-14755,-3145))
}
