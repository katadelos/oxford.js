import {parcel,path,clay} from '../../landscape/cover.js'
import {run,oak,pitch,sides} from '../central/highSouthStone.js'
import {brick,tile} from './wolvercotHouses.js'
import {hedge} from './summertownGardens.js'

// NLS OS 25-inch, SP 492 111, Peartree Hill Brick Works, plot 82.
// Read the hatched strip against the clay face as a drying shed and
// the three unhatched squares as open clamps. The firing method, roof
// and stacks are conjectural. Trace the pit lip without changing grade.
function brickworks(){
  parcel([[-1699,-4620],[-1692,-4634],[-1682,-4635],[-1659,-4630],
    [-1648,-4623],[-1647,-4607],[-1661,-4575],[-1678,-4572],
    [-1680,-4590],[-1699,-4608]],clay)
  path([[-1766,-4622],[-1754,-4626],[-1737,-4624],[-1722,-4618],[-1707,-4615]],3.1,clay)
  path([[-1754,-4626],[-1753,-4636],[-1757,-4639]],2.4,clay)
  path([[-1737,-4624],[-1740,-4607],[-1733,-4593]],2.6,clay)
  const shed=run(-1704.5,-4623,-1704.5,-4607)
  shed.footprint(0,-2.47,shed.w,4.94)
  pitch(shed,0,3,-2.47,shed.w,4.94,1.46,tile,oak)
  for(const z of [0,-4.94]){
    shed.box(0,2.89,z,16,.23,.19,oak)
    for(const x of [-7.8,-4,0,4,7.8]){
      shed.box(x,1.13,z,.19,3.61,.19,oak)
      shed.obstacle(x,z,.19,.19)
    }
  }
  for(const x of [-6,-2,2,6]){
    shed.obstacle(x,-2.47,3.72,1.65)
    shed.box(x,2.77,-2.47,.16,.19,5.08,oak)
    for(const y of [.35,.98,1.61]){
      shed.box(x,y,-2.47,3.72,.12,1.65,oak)
      shed.box(x,y+.26,-2.47,3.54,.4,1.57,'#b68157')
    }
    for(const k of sides)shed.box(x,1.02,-2.47+k*.72,.15,3.46,.15,oak)
  }
  for(const [a,b,A,B,d] of [[-1763,-4640,-1755,-4639,5.6],
    [-1752,-4614,-1744,-4613,5.3],[-1735,-4598,-1727,-4596,8.5]]){
    const f=run(a,b,A,B)
    f.box(0,-.22,-d/2,f.w,2,d,brick)
    f.block(0,-d/2,f.w,d)
    for(let i=0;i<5;i++)f.box(0,.96+i*.36,-d/2,f.w-i*.47,.37,d-i*.47,i===4?'#604c40':brick)
    for(const x of [-2.6,-1.3,0,1.3,2.6])f.box(x,.32,.025,.42,.71,.08,'#382c26')
  }
}

// OS 25-inch Kidlington inset SP 47–48 10–11. The West Mead F.P.
// runs below the sinuous enclosure bank to the stone at the Thames.
// Follow the double line south from Oxford Road Junction to the gap
// at Oxey Mead, then the dotted path along the south side of plot 18.
// Worn turf and rut widths are inferred. Keep the broad common open.
function meadPaths(){
  const turf={colour:'#989555',height:.05,priority:15}
  path([[-3900,-3938],[-3816,-3925],[-3703,-3914],[-3602,-3903],
    [-3544,-3906],[-3439,-3934],[-3321,-3971],[-3215,-4007],[-3165,-4041]],1.04,turf)
  const marker=run(-3167,-4043,-3166.5,-4043)
  marker.box(0,.15,0,.41,.89,.32,'#afa893')
  path([[-3326,-4760],[-3335,-4733],[-3343,-4672],[-3327,-4615],
    [-3307,-4532],[-3286,-4458],[-3273,-4418]],3.14,turf)
  path([[-3273,-4418],[-3255,-4417],[-3180,-4441],[-3076,-4476],
    [-2994,-4506],[-2909,-4533],[-2876,-4532],[-2846,-4538]],1.15,turf)
}

export function dukesMeadows(g){
  meadPaths()
  brickworks()
  // Kidlington inset SP 494 107, Red Barn Farm. Join the existing
  // court to the lane through the road-facing break south of the barn.
  path([[-1575,-4206],[-1584,-4205],[-1592,-4208],[-1593,-4216]],2.9)
  hedge(g,-1578,-4200,-1609,-4192,0,1.04)
  hedge(g,-1614,-4191,-1648,-4187,0,.94)
}
