import {site} from '../../core/site.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'

// OS SU6088, Bradford's Bridge. The brook turns abruptly alongside the
// road, leaving a longer west parapet. Masonry and span profile inferred.
const a=9614,b=17774,A=9605.6,B=17818,len=Math.hypot(A-a,B-b)
const c=(A-a)/len,s=(B-b)/len
function level(x){
  const left=heightAt(...world(a,b)),right=heightAt(...world(A,B))
  return left+(right-left)*x/len+.06
}
export function bradfordDeck(u,v){
  if(u<9601||u>9619||v<17773||v>17819)return null
  const t=(u-a)*c+(v-b)*s
  return t>=0&&t<=len&&Math.abs((v-b)*c-(u-a)*s)<3.9?level(t):null
}
export function bradfordBridge(){
  const f=site(0,0,a,b,Math.atan2(s,c)),y=x=>level(x)-f.height
  const angle=Math.atan2(y(len)-y(0),len)
  const course=(l,r,z,w,h,top,col)=>f.box((l+r)/2,y((l+r)/2)+top-h/2,z,
    (r-l)/Math.cos(angle),h,w,col,0,angle)
  course(0,len,0,7.8,.53,0,'#aa957c')
  for(const [l,r] of [[0,10],[19,len]])course(l,r,-.21,7.32,4,-.5,'#91765a')
  for(const [z,end] of [[-3.64,23],[3.64,37]]){
    course(7,end,z,.46,1.49,.93,'#904e3d')
    course(7,end,z,.56,.15,1.08,'#cbbca0')
    f.obstacle((7+end)/2,z,end-7,.46)
    for(const x of [7,end]){
      f.box(x,y(x)+.52,z,.65,1.22,.65,'#955442')
      f.box(x,y(x)+1.2,z,.75,.14,.75,'#d5c6ab')
    }
  }
}
