import {lincolnTurl} from './lincolnTurl.js'
import {stoneWindow} from '../core/sash.js'
import {bed,lawn as turf,surround} from '../landscape/cover.js'
import {placed} from '../core/placement.js'
import {masonry} from '../architecture/materials.js'
import {tree} from '../landscape/trees.js'

// NLS town plan, EA surface minus terrain and oblique Earth views. The Grove
// retains the open south side shown on the survey. Lincoln College, Buildings,
// dates the hall to 1437 and the chapel to 1631. Carving and planting inferred.
const buff='#c5ae89',trim='#dcc8a4',shadow='#998366',glass='#394347',slate='#656565',oak='#533b2a'
const D=[-1,1],P=Math.PI
function roof(f,w,d,h,r){
  f.gable(0,h,0,w,r,d,buff)
  for(const k of D){
    f.box(0,h+r/2,k*d/4,w+.13,.14,Math.hypot(d/2,r)+.21,slate,0,0,k*Math.atan2(2*r,d))
    f.box(0,h,k*d/2,w+.14,.21,.39,trim)
  }
  f.box(0,h+r,0,w+.23,.16,.24,shadow)
}
function light(f,x,y,w,h,n,pointed=false){
  const rise=pointed?w*.33:0
  stoneWindow(f,x,y+rise/2,w,h+rise,n,trim,glass,{
    kind:pointed?'pointed':'square',rise,bars:h>1.22?1:0,sill:shadow
  })
}
function portal(f,w,h,open){
  if(!open)f.box(0,h/2,.07,w,h,.17,oak)
  for(const k of D){
    f.box(k*(w/2+.12),h/2-.38,.137,.31,h-.46,.51,trim)
    f.beam(k*(w/2+.12),h-.62,.14,k*w*.35,h-.24,.14,.32,trim)
    f.beam(k*w*.35,h-.24,.14,0,h+.055,.14,.32,trim)
    if(!open)for(const y of [.52,h-.96])f.box(k*w*.316,y,.176,w*.36,.086,.06,'#282526')
  }
  f.box(0,h+.42,.11,w+.96,.17,.55,trim)
}
function range(m,x,z,w,d,h,r,bays,turn=false,gate=null,kind='rooms'){
  const f=placed(m,x,z,turn?-P/2:0,0)
  for(const [a,b] of gate===null?[[-w/2,w/2]]:[[-w/2,gate-1.33],[gate+1.33,w/2]]){
    masonry(f,(a+b)/2,h/2-.52,0,b-a,h+1.04,d,buff,0,'ashlar')
    f.block((a+b)/2,0,b-a,d)
    f.box((a+b)/2,.18,0,b-a,1.08,d+.24,shadow)
  }
  if(gate!==null)f.box(gate,(h+3.28)/2,0,2.66,h-3.28,d,buff)
  roof(f,w,d,h,r)
  const sacred=kind==='chapel'||kind==='hall'
  for(const k of D){
    const front=placed(f,0,k*d/2,k===1?0:P,0)
    front.box(0,h-.32,.05,w,.122,.24,shadow)
    if(gate!==null)portal(placed(front,k*gate,0,0,0),2.65,3.26,true)
    if(!sacred)front.box(0,3.68,.02,w,.153,.25,trim)
    for(let j=0;j<bays;j++){
      const u=(j+.5-bays/2)*w/bays
      if(gate!==null&&Math.abs(u-k*gate)<2.15)continue
      if(sacred){
        light(front,u,5.01,2.05,3.85,3,true)
        const a=u-w/bays/2
        front.box(a,3,.22,.5,6.84,.71,buff)
        front.box(a,6.43,.23,.62,.25,.86,trim,0,0,.29)
        front.box(a,1,.31,.67,2.6,.91,buff)
        continue
      }
      if(j%4===1&&kind!=='grove')portal(placed(front,u,0,0,0),1.3,2.57,false)
      else light(front,u,1.98,1.42,1.52,2)
      light(front,u,5.36,1.72,1.71,3)
      if(kind==='grove')light(front,u,8.73,1.51,1.39,2)
      if(k===1&&j%3===0&&kind!=='grove'){
        front.box(u,h+r-.41,-d/2,.86,2.79,.94,shadow)
        front.box(u,h+r+.99,-d/2,1.06,.23,1.14,trim)
      }
      if(kind!=='grove'||j%2===0){
        front.box(u,h+.53,-.91,1.39,1.19,1.94,buff)
        front.gable(u,h+1.12,-.91,1.94,.87,1.61,slate,P/2)
        front.box(u,h+.61,.082,1.07,.86,.09,glass)
        front.box(u,h+.61,.139,.084,.88,.09,trim)
      }
    }
  }
  return f
}
function lawn(g,x,z,w,d,border){
  g.footprint(x,z,w,d)
  bed(g,x,z,w,d,surround)
  const a=w-border*2,b=d-border*2
  bed(g,x,z,a+.36,b+.36,{colour:'#d4c39e',height:0,priority:-1})
  bed(g,x,z,a,b,turf,10)
  for(const k of D){
    g.box(x+k*(a/2+.12),.002,z,.084,.095,b+.24,shadow)
    g.box(x,.002,z+k*(b/2+.12),a+.31,.095,.084,shadow)
  }
}
export function lincoln(s){
  const m=placed(s.level(465,179),442.15,166.33,.288,0)
  const g=placed(s,442.15,166.33,.288,0)
  lawn(g,18.7,17.44,23.25,22.61,3.22)
  lawn(g,18.9,44.55,20.62,20.2,3.17)
  m.footprint(20,31.5,40,63)
  lincolnTurl()
  range(m,21.65,3.16,28.7,6.32,8,3.31,8)
  range(m,18.61,31.54,22.62,6.18,7.31,2.93,7,false,0)
  range(m,34.8,7.82,15.64,9.6,9.2,3.24,4,true,.77)
  range(m,34.8,22.29,13.3,9.6,8.97,4.04,3,true,null,'hall')
  range(m,33.84,41.85,25.82,9.64,7.56,3.69,8,true)
  const chapel=range(m,19.11,58.57,20.39,7.62,8.37,3.89,5,false,null,'chapel')
  light(placed(chapel,10.2,0,P/2,0),0,5.02,4.62,4.41,5,true)
  // Grove building, kitchens and projecting service ranges
  const east=placed(s.level(499,168),499,167.16,.245,0)
  range(east,0,0,25.7,8.41,10.66,2.98,8,false,null,'grove')
  range(east,-4.35,-10,16.25,6.35,6.65,2.41,4)
  range(m,43.1,32.13,9,6.38,7.04,3.19,2)
  range(m,43.92,43.81,17.05,5.52,7.1,3.4,5,true)
  lawn(placed(s,500.74,183.32,.24,0),0,0,23.9,22.8,2)
  tree(s,504.4,187.5,13.46)
  const rear=placed(s.level(496,232),495.64,233,0,0)
  range(rear,0,0,24,7.3,7.24,2.89,6,true)
  range(rear,14.09,-22.24,26.47,6.12,5.33,2.09,7,true)
  lawn(placed(s,479.1,235,.077,0),0,0,25.73,24.76,1.64)
  for(const [x,z,h] of [[468.5,241,8],[486,243,7.42],[490,225,6.27],[501.81,210,7.98]])tree(s,x,z,h)
  for(const [x,z,w,a] of [[479.41,248.5,27,.039],[464.12,237.55,22,-1.38],[503.24,220.78,8,.097],[502.38,244,7.4,0]]){
    const f=placed(s.level(x,z),x,z,a,0)
    masonry(f,0,.91,0,w,3.16,.49,shadow)
    f.box(0,2.53,0,w+.15,.18,.64,trim)
    f.block(0,0,w,.49)
  }
}
