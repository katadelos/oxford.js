import {spans} from './canalLevels.js'
import {boarding} from './plankWalk.js'
import {run,sides} from '../architecture/range.js'
import {works} from '../districts/west/thomasFabric.js'
import {broadleaf,tree} from '../landscape/trees.js'
import {parcel,clay} from '../landscape/cover.js'

export function isisApproach(g){
  const oak='#70523c',iron='#413c35'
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
      for(const v of [.51,1.04])
        f.beam(put(first,.84),h+rise*first+v,k*.84,put(1,.84),h+rise+v,k*.84,.079,iron)
      const bays=Math.ceil(w/1.87)
      for(let i=0;i<=bays;i++){
        if(i===bays&&span!==spans.at(-1))break
        const t=i/bays,x=put(t,.67),u=h+t*rise
        const t0=i===0?first:t
        f.box(put(t0,.84),h+t0*rise+.47,.84*k,.086,1.18,.088,iron)
        if(i%3===0){
          f.box(x,u-1.58,.67*k,.21,2.87,.22,oak)
          f.beam(x,u-.29,.69*k,put(t,-.65),u-1.2,-.65*k,.111,oak)
        }
      }
    }
  }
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
