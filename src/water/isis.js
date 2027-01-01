import {along,isis} from '../survey/lockSites.js'
import {retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {spans} from './canalLevels.js'
import {boarding} from './plankWalk.js'
import {run,sides} from '../architecture/range.js'
import {works} from '../districts/west/thomasFabric.js'
import {broadleaf,tree,shrub,willow} from '../landscape/trees.js'
import {parcel,clay} from '../landscape/cover.js'

export function isisApproach(g){
  // POX0106276 (1968) shows the X-braced side trusses all the way
  // round the turn. Street View -474.65,-132.63, Aug 2013: cover
  // flats and twin rivet lines. Transfer that section to the earlier
  // OS walk. Trestle spacing and original paint unconfirmed.
  const oak=material('wood','#70523c'),iron=material('iron','#413c35')
  const paint=material('paint','#b4aa92')
  for(const span of spans){
    const {a,b,A,B,w,y,rise,start,end}=span
    const f=run(a,b,A,B),h=y-f.height
    boarding(f,1.8,h+rise/2,rise,.67,span)
    for(const k of sides){
      const put=(t,z)=>(t-.5)*w+k*z*(start*(1-t)+end*t)
      const length=put(1,.67)-put(0,.67)
      f.box(k*.335*(start+end),h+rise/2-.25,k*.67,Math.hypot(length,rise),.29,.19,oak,0,Math.atan2(rise,length))
      // Stop the left rail beyond the turn onto the towing path.
      const first=span===spans[0]&&k>0?1.16/w:0
      const bays=Math.ceil((1-first)*w/1.32),fix=retain(f,'crossed-rail')
      const station=i=>first+i*(1-first)/bays
      const side=(t,v,r=.84)=>[put(t,r),h+t*rise+v,k*r]
      f.beam(...side(first,1.04),...side(1,1.04),.091,paint)
      f.beam(...side(first,-.038),...side(1,-.038),.119,iron)
      for(let i=0;i<bays;i++){
        const a=station(i),b=station(i+1)
        for(const s of sides){
          const r=.84+s*.029
          fix.beam(...side(a,.498+s*.513,r),...side(b,.498-s*.513,r),.056,paint)
        }
        fix.cyl(...side((a+b)/2,.498,.904),.019,.019,.017,iron,10,0,Math.PI/2)
        fix.box(...side(a,.462),.066,1.187,.048,iron)
        for(const y of [.034,1.014]){
          fix.box(...side(a,y,.903),.139,.165,.016,paint)
          for(const v of [-.049,.049])fix.cyl(...side(a,y+v,.918),.013,.013,.017,iron,9,0,Math.PI/2)
        }
      }
      const posts=Math.ceil(w/1.87)
      for(let i=0;i<=posts;i++){
        if(i===posts&&span!==spans.at(-1))break
        const t=i/posts,x=put(t,.67),u=h+t*rise
        if(i%3===0){
          f.box(x,u-1.58,.67*k,.21,2.87,.22,oak)
          f.beam(x,u-.29,.69*k,put(t,-.65),u-1.2,-.65*k,.111,oak)
        }
      }
    }
  }
  // Leave a clear operating arc on the lock side. The trees behind
  // the towpath bridge in POX0144208 (1924) are a belt, not a screen.
  for(const [x,z,h] of [[-10,7.67,8.1],[-2,6.84,6.1],[8,6.73,7.64]])
    willow(g,...along(isis,x,z),h)
  for(const [x,z,h] of [[-9.7,5.19,1.18],[-8.38,5.46,1.65],[-6.8,5.41,.91],
    [-3.6,5.01,.84],[-1.3,5.04,1.15],[.24,5.22,1.43],[5.4,5.2,1.06],[7.33,5,1.28]])
    shrub(g,...along(isis,x,z),h)
  // L-shaped shed at the foot of the siding. The plan fixes each
  // return, while the dark brick, lights and loading doors are inferred.
  works(-502,-90.94,-489.85,-99.44,9.34,4.83,4,'#92543c')
  works(-495.35,-107.14,-501.18,-115.43,6.78,4.19,3,'#87503a')
  parcel([[-526,-137],[-500,-115],[-489,-99],[-483,-88],[-511,-86],[-535,-105]],clay)
  // SP5006 tree symbols indicate the belt. Set trunks beyond the
  // college walk on the northeast bank, opposite the towing path.
  for(const [a,b,h] of [[-486.8,-176,9],[-472.4,-155.8,7.7],[-460.3,-146,9.4],
    [-447.8,-133.1,8.3],[-438.8,-123,6.2],[-426.8,-112,8.7]])broadleaf(g,a,b,h,true)
  for(const p of [[-477,-162,6],[-465.7,-150.3,5],[-455.4,-140.7,5],[-443.9,-128.6,5.1],
    [-435,-119,5.5],[-423,-109,5.2]])tree(g,...p)
}
