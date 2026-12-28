import {retain} from '../../core/placement.js'
import {Color} from 'three'
import {mouldings} from '../../architecture/nearby.js'
import {run,sides} from '../../architecture/range.js'
import {pavedApron} from '../../survey/pavedApron.js'

// OS city inset. Separate the narrow passage and service court behind
// the High. Oxford Archaeology, OXMITR19 (2022) §1.2.1 distinguishes
// the Turl and Mitre yards. Slab sizes and gate fittings are inferred.
function apron(f,x,z,w,d,n,m){
  pavedApron(f,x,z-d,w,d,n,m,.061)
}

export function innPaving(s){
  // The delivery lane falls below the main building datum. Keep the
  // recess against the kitchen clear and stop at the row of casks.
  apron(s,29.85,30.38,9.97,2.35,10,3)
  apron(s,33.17,33.55,6.65,3.17,7,4)
  apron(s,37.99,36.97,1.83,3.42,2,4)
}

export function yardMouth(){
  // The gatehouse in marketEast sets both piers and the ellipse of the
  // outer ring. Bed the ring in a masonry throat beneath the chamber.
  const f=run(453.36,230,452.62,227.24),r=f.w/2-.18
  const draw=mouldings(f,640),stone=new Color('#c4b096'),shade=new Color('#8d806d')
  const point=(i,z)=>[r*Math.cos(i*Math.PI/14),2.69+.79*Math.sin(i*Math.PI/14),z]
  for(let i=0;i<14;i++){
    const a=point(i,-.016),b=point(i+1,-.016),c=point(i+1,-4.59),d=point(i,-4.59)
    draw(shade,a,b,c,d)
    for(const [p,q] of [[a,b],[c,d]])draw(stone,p,q,[q[0],3.511,q[2]],[p[0],3.511,p[2]])
  }
  const gate=retain(f,'cart-gate')
  for(const k of sides){
    const x=k*(f.w/2-.314)
    f.box(x,1.377,-1.307,.081,2.681,2.283,'#61402e')
    for(let i=0;i<11;i++)f.box(x-k*.044,1.378,-.291-i*.204,.017,2.633,.181,'#694835')
    for(const y of [.421,2.353]){
      gate.box(x-k*.061,y,-1.307,.029,.112,2.184,'#352e28')
      gate.cyl(x,y,-.218,.062,.062,.192,'#352e28',8)
    }
    f.beam(x-k*.051,.473,-.283,x-k*.051,2.303,-2.313,.083,'#61402e')
  }
  apron(f,-1.001,-.032,2.002,8.04,3,9)
}
