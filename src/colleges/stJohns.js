import {johnsForecourt} from './stJohnsForecourt.js'
import {johnsPaving} from './stJohnsPaving.js'
import {johnsChapel} from './stJohnsChapel.js'
import {johnsNorth} from './stJohnsNorth.js'
import {johnsCanterbury} from './stJohnsCanterbury.js'
import {johnsFront} from './stJohnsFront.js'
import {johnsParks} from './stJohnsParks.js'
import {bed,parcel,path} from '../landscape/cover.js'
import {tree as plant} from '../landscape/trees.js'
import {placed} from '../core/placement.js'

// St Bernard's, Laud's Canterbury Quad and Scott's first phase.
// Sources: SJC College Buildings and Fenton photograph (TW 2025 p. 6).
// The later OS north court is corrected from Jackson's Oxford Journal,
// 4 May 1878, as transcribed at oxfordhistory.org.uk/stgiles/tour/east/05_08_stjohns_new.html
export function stJohns(s){
  const warm='#b39970',trim='#e6d5ad'
  const ground=placed(s,242,-137,.195,0)
  const datum=(x,z)=>placed(s.level(...ground.point(x,z)),242,-137,.195,0)
  const p=datum(24,2)
  johnsPaving(p)
  johnsFront(p)
  johnsForecourt(s,p)
  johnsChapel(p)
  johnsCanterbury(p)
  johnsNorth(datum(10,-74))
  johnsParks(s)
  function line(w,pts,isWall=false){
    if(!isWall)return path(pts.map(p=>ground.point(...p)),w)
    for(let i=1;i<pts.length;i++){
      const [x,z]=pts[i-1],[X,Z]=pts[i],a=(x+X)/2,d=(z+Z)/2,l=Math.hypot(X-x,Z-z),r=Math.atan2(z-Z,X-x)
      ground.box(a,1.19,d,l+.15,3.15,w,warm,r)
      ground.box(a,2.81,d,l+.17,.21,w+.14,trim,r)
      ground.obstacle(a,d,l,w,r)
    }
  }
  for(const pts of [
    [[6,-109],[45,-105],[49,-98],[54,-74]],
    // Trinity owns the shared south wall up to Parks Road.
    [[8,-89],[39,-89]],[[8,-81],[32,-81]],[[54,-70],[99,-73],[99,-83],[213,-105]],
    [[105,42],[94,35]],
    [[99,-73],[102,-23],[93,-15]],[[54,-56],[48,-26]]
  ])line(.48,pts,true)
  for(const [x,z,w,d] of [
    [18,-57,27,47],[73,-43,47,54]
  ])bed(ground,x,z,w,d)
  parcel([[94,-22],[100,-22],[100,-83],[213,-105],[240.268,31.72],[105,42],[94,35]]
    .map(p=>ground.point(...p)),{colour:'#77864a',height:.102})
  line(3.12,[[94.2,8.9],[109,8.9]])
  line(2.83,[[21.35,-26],[21.35,-38],[18,-55],[18,-78],[-5.54,-78]])
  line(3.55,[[99,9],[99,-16],[113,-23],[126,-26],[145,-21],[169,-25],[189,-19],[205,-23],[210,-36],[196,-77],[186,-86],[171,-88],[121,-80],[109,-74],[104,-61],[106,-39],[112,-29],[134,-29],[151,-22]])
  line(3.55,[[99,9],[100,32],[108,36],[166,30],[209,27],[219,18],[220,6],[209,-29]])
  line(1.9,[[127,-80],[135,-63],[148,-60],[159,-69],[161,-82]])
  line(2.17,[[136,-29],[143,-48],[155,-53],[170,-41],[173,-25]])
  function tree(x,z,h){
    plant(s,...ground.point(x,z),h)
    ground.obstacle(x,z,.57,.57,0)
  }
  for(const [x,z] of [[26,-70],[109,-59],[112,-38],[114,-72],[136,-53],[144,-36],[143,-78],[168,-51],[163,-42],[190,-34],[200,-37],[156,-77],[159,-62],[162,-19],[174,-17],[206,21],[211,17]])tree(x,z,8+(x*x%7))
  for(let j=0;j<12;j++)tree(116+j*9.5,38-j*.55,8+j%5)
  for(let j=0;j<14;j++)tree(205+j*2.15,-95+j*8.57,11+j%4)
}
