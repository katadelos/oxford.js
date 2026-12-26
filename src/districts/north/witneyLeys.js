import {lamp} from '../central/pavement.js'
import {retain} from '../../core/placement.js'
import {ironwork} from '../../architecture/railings.js'
import {run,sides} from '../../architecture/range.js'
import {parcel,path} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'
import {leysWalk as walk} from '../../survey/witney.js'
import {hedge} from './duckWest.js'

// The Leys c.1912–13. OS 25-inch SP3508, plot 12 (12.612 acres).
// Packer POX0170187 and POX0170154 (both 1920–30) looking north
// from Station Road. Infer the earlier gate, iron returns and clipped
// verges from these later views. Tree heights and hedge type estimated.
const grass={colour:'#88964f',height:.12,priority:3}
const verge={colour:'#738444',height:.07,priority:5}

function avenue(g){
  path(walk.slice(0,-1),10.4,verge)
  // Follow the paired symbols at roughly twelve metre intervals.
  // Leave the diagonal clear between the last west trunk and gate.
  let distance=7,index=0
  for(let i=1;i<walk.length-1;i++){
    const f=run(...walk[i-1],...walk[i]),end=i===walk.length-2?f.w-6:f.w
    for(;distance<end;distance+=11.8,index++){
      for(const k of sides){
        const x=distance-f.w/2,z=k*4.3
        broadleaf(g,...f.point(x,z),13.8+1.35*Math.sin(index*1.76+k))
        f.obstacle(x,z,.44,.44)
      }
    }
    distance-=f.w
  }
}

function entrance(g){
  // Open both leaves against the sides of the walk. The wicket has
  // a low row of pales and a crossed upper panel in POX0170187.
  const f=retain(run(-15366.1,-2475.9,-15356.9,-2477.1),'leys-gate')
  // Packer's lamp is on the wicket side. The first two trees
  // stand closer together than the rest of the avenue.
  lamp(f.survey(-1.937,-2.62))
  for(const k of sides){
    broadleaf(g,...f.survey(k*3.213,-.587),15.827)
    f.obstacle(k*3.213,-.587,.741,.741)
  }
  hedge([f.survey(3.615,-.43),f.survey(7.39,-.93),f.survey(18.1,-4.67)],1.152)
  const wood={ornament:'#b8a484'},iron={ornament:'#43443b'}
  for(const k of sides){
    const x=k*2.32,d=k<0?1.12:3.38,n=k<0?7:21
    f.box(x,.55,0,.2,1.58,.2,wood)
    f.gable(x,1.34,0,.2,.08,.2,wood)
    f.obstacle(x,-d/2,.22,d+.2)
    for(const y of [.18,.7,1.22]){
      f.box(x,y,-d/2,.085,.095,d,wood)
      if(y!==.7)f.box(x,y,-.12,.095,.056,.23,iron)
    }
    for(const z of [-d,-.13])f.box(x,.7,z,.1,1.17,.11,wood)
    const h=k<0?.46:.98
    for(let i=1;i<n;i++)f.box(x,.21+h/2,-.13-(d-.13)*i/n,.046,h,.076,wood)
    if(k<0)for(const y of [.74,1.18])f.beam(x,y,-.17,x,1.92-y,-d,.064,wood)
    ironwork(f,{x:k*3.42-1.02,width:2.04,height:1.12,spacing:.17,rails:[.2,1],colour:iron.ornament})
  }
}

export function witneyLeys(g){
  const west=[[-15579,-2619],[-15554,-2521],[-15525,-2413]]
  parcel([[-15581,-2627],...west,[-15472,-2415],[-15422,-2427],
    [-15361,-2474],[-15263,-2528],[-15331,-2687],walk[0]],grass)
  hedge(west,1.03)
  avenue(g)
  entrance(g)
}
