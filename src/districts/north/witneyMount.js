import {site} from '../../core/site.js'
import {run,shell,sides,slate,trim,brick,door,opening,stack} from '../central/highSouthStone.js'
import {tree} from '../../landscape/trees.js'
import {parcel,gravel,pasture,path} from '../../landscape/cover.js'

// Mount Mills (Woollen), OS SP3508, parcels 13, 24 and 49.
// Witney & Cogges conservation area appraisal §1.3.12, Marriotts.
// Reconstruct the stepped shed outlines. North lights, engine-house
// height and interpretation of the parallel lines as tenters inferred.
const rubble='#bba78a',timber='#604932',light='#d2c5a1',iron='#453e35'
function shed(a,b,A,B,d,h,n){
  const f=run(a,b,A,B),w=f.w,span=w/n
  f.box(0,h/2-.72,-d/2,w,h+1.44,d,rubble)
  f.block(0,-d/2,w,d)
  for(let i=0;i<n;i++){
    const x=(i+.5)*span-w/2
    f.box(x,h+.81,-d/2,span+.08,.16,Math.hypot(d,1.65),slate,0,0,Math.atan2(1.65,d))
    f.box(x,h+.78,-d,span-.13,1.55,.133,'#627277')
    for(let j=-2;j<=2;j++)f.box(x+span*j/5,h+.78,-d-.08,.066,1.62,.073,light)
    f.box(x,h-.14,.095,span,.26,.33,trim)
    for(const k of sides){
      const u=x+k*span*.235
      opening(f,u,h-1.92,span*.34,2.44,4,2,light)
      f.box(u,h-.64,.115,span*.37,.18,.23,brick)
    }
    f.box(x-span/2,h/2,.11,.38,h,.47,brick)
  }
  for(const k of sides)for(let j=0;j<12;j++){
    const rise=1.64*(j+.5)/12
    f.box(k*(w/2-.1),h+rise/2,-d*(j+.5)/12,.22,rise,d/12+.018,rubble)
  }
}
function range(ends,d,h,n,roof=slate){
  const f=run(...ends)
  const rear=shell(f,d,h,d*.35,rubble,roof)
  for(let i=0;i<n;i++){
    const x=((i+.5)/n-.5)*f.w
    if(i===1)door(f,x,2.11,2.84,timber)
    else opening(f,x,1.92,1.72,2.01,3,2)
    if(h>6){
      opening(f,x,h-1.62,1.74,2.2,3,2)
      opening(rear,x,h-1.62,1.74,2.2,3,2)
    }
  }
  return f
}
export function witneyMount(g){
  parcel([[-15244,-2764],[-15162,-2786],[-15106,-2758],[-15107,-2723],[-15218,-2701]],gravel)
  for(let i=0;i<5;i++){
    const x=-15185.5-i*.98,z=-2739.5-i*8.49
    shed(x,z,x+46,z-5.3,8.48,4.72,6)
  }
  shed(-15139.4,-2744.9,-15114,-2747.8,19.93,4.72,4)
  range([-15205.5,-2709,-15214.4,-2763.7],9.71,7.77,13)
  range([-15194,-2710,-15176,-2712],8.69,6.79,4)
  range([-15186,-2720,-15115,-2726],5.87,4.25,16)
  range([-15163,-2729,-15135,-2732],9.48,5.04,6)
  const stackFrame=site(0,0,-15193,-2726)
  stackFrame.cyl(0,2,0,2.19,2.37,5.5,brick,12)
  stackFrame.cyl(0,16.6,0,1.07,1.98,24,brick,14)
  for(const y of [27.6,28.49])stackFrame.cyl(0,y,0,1.25,1.25,.34,'#694335',14)
  stackFrame.cyl(0,28.65,0,.86,.86,.1,iron,14)
  stackFrame.obstacle(0,0,4.6,4.6)
  const house=range([-15281.5,-2763,-15281.5,-2781],12,7.3,5,'#82786a')
  for(const k of sides)stack(house,k*7.79,10.2,-6,3,brick)
  range([-15241,-2707,-15247,-2740],6.62,3.98,7)
  range([-15314,-2808,-15260,-2810],6.75,5.8,12)
  path([[-15334,-2821],[-15314,-2842],[-15254,-2842],[-15225,-2839],[-15107,-2819],[-15088,-2794],[-15058,-2738]],5.49)
  path([[-15225,-2839],[-15219,-2806],[-15196,-2773],[-15201,-2739],[-15199,-2704]],4.31)
  parcel([[-15287,-2693],[-15080,-2724],[-15079,-2691],[-15245,-2652]],pasture)
  for(let i=0;i<4;i++){
    const f=run(-15282+7*i,-2691+9*i,-15088,-2718+9*i)
    const count=Math.floor(f.w/4)
    for(let j=0;j<=count;j++)f.box(f.w*(j/count-.5),.77,0,.126,2.57,.132,timber)
    for(const h of [.38,1.86])f.box(0,h,0,f.w,.106,.089,timber)
    for(let j=3+i;j<count-4;j+=9){
      const x=f.w*(j/count-.5)
      f.box(x,1.14,.062,3.44,1.49,.047,i%2?'#cec2ab':'#ede4cf')
      for(const k of sides)f.box(x+k*1.42,1.14,.091,.066,1.49,.015,'#825d4c')
    }
  }
  for(const p of [[-15300,-2795,10],[-15272,-2753,8],[-15257,-2778,11],
    [-15185,-2801,8],[-15132,-2808,12],[-15106,-2787,9],[-15088,-2759,8]])tree(g,...p)
}
