import {millWalk} from '../survey/canalSurvey.js'
import {canalLevel} from '../survey/lockSites.js'
import {run,sides} from '../districts/central/highSouthStone.js'
import {works} from '../districts/west/thomasFabric.js'
import {broadleaf,tree} from '../landscape/trees.js'
import {parcel,clay} from '../landscape/cover.js'

// OS 25-inch SP5006, F.B. beside BM 189.8. The crossing doglegs
// along the shoulder of the upper pound. Timber trestles, plank pitch
// and interpolated rise above Castle Mill Stream are reconstructions.
const levels=[canalLevel+.48,-5.89,-5.87,-6.59]
const spans=millWalk.slice(1).map(([A,B],i)=>{
  const [a,b]=millWalk[i],w=Math.hypot(A-a,B-b)
  return {a,b,A,B,w,c:(A-a)/w,s:(B-b)/w,y:levels[i],rise:levels[i+1]-levels[i]}
})
export function millWalkDeck(a,b){
  for(const p of spans){
    const x=(a-p.a)*p.c+(b-p.b)*p.s,z=(b-p.b)*p.c-(a-p.a)*p.s
    if(x>=-.24&&x<=p.w+.24&&Math.abs(z)<.89)return p.y+p.rise*x/p.w
  }
  return null
}
export function isisApproach(g){
  const oak='#70523c',iron='#413c35'
  for(const {a,b,A,B,w,y,rise} of spans){
    const f=run(a,b,A,B),h=y-f.height,tilt=Math.atan2(rise,w),l=Math.hypot(rise,w)
    const n=Math.ceil(w/.28)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      f.box((t-.5)*w,h+rise*t-.06,0,l/n-.007,.12,1.8,i%4===1?'#998162':'#928061',0,tilt)
    }
    for(const k of sides){
      f.box(0,h+rise/2-.24,k*.67,l+.08,.29,.19,oak,0,tilt)
      for(const v of [.51,1.04])f.box(0,h+rise/2+v,k*.84,l+.11,.077,.079,iron,0,tilt)
      const bays=Math.ceil(w/1.87)
      for(let i=0;i<=bays;i++){
        const t=i/bays,x=(t-.5)*w,u=h+t*rise
        f.box(x,u+.47,.84*k,.086,1.18,.088,iron)
        if(i%3===0){
          f.box(x,u-1.58,.67*k,.21,2.87,.22,oak)
          f.beam(x,u-.29,.69*k,x,u-1.2,-.65*k,.111,oak)
        }
      }
    }
  }
  // L-shaped shed at the foot of the siding. The plan fixes each
  // return, while the dark brick, lights and loading doors are inferred.
  works(-502,-90.94,-489.85,-99.44,9.34,4.83,4,'#92543c')
  works(-495.35,-107.14,-501.18,-115.43,6.78,4.19,3,'#87503a')
  parcel([[-526,-137],[-500,-115],[-489,-99],[-483,-88],[-511,-86],[-535,-105]],clay)
  for(const [a,b,h] of [[-486.8,-176,9],[-472.4,-155.8,7.7],[-462.2,-144.3,9.4],
    [-449,-132,8.3],[-438.8,-123,6.2],[-426.8,-112,8.7]])broadleaf(g,a,b,h,true)
  for(const p of [[-477,-162,6],[-466.5,-149,5],[-457,-139,5],[-445,-127.6,5.1],
    [-435,-119,5.5],[-423,-109,5.2]])tree(g,...p)
}
