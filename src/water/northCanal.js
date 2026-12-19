import * as T from 'three'
import {site} from '../core/site.js'
import {broadleaf,willow} from '../landscape/trees.js'
import {gravel,path,parcel,lawn,pasture} from '../landscape/cover.js'
import {heightAt} from '../landscape/terrain.js'
import {world} from '../survey/southRoads.js'
import {northLocks,northPounds,dukesPounds} from '../survey/northCanal.js'
import {along,isis,wolvercot} from '../survey/lockSites.js'
import {house,barn,lime} from '../districts/north/wolvercotHouses.js'
import {hedge} from '../districts/north/summertownGardens.js'
import {railwayTrack} from '../districts/north/thruppRail.js'
import {slate,sides} from '../districts/central/highSouthStone.js'

const [roundham,green,duke,stop]=northLocks
const brick='#925741',stone='#b09e81',cap='#c5b596',iron='#32322f'
const tar='#342d25',paint='#e4dfca',oak='#806144',earth='#a49276'
const ground=(a,b)=>heightAt(...world(a,b))
const turf=[roundham,green,duke].map(lock=>({
  lock,c:Math.cos(lock.angle),s:Math.sin(lock.angle)
}))

// OS 25 inch SP 48 14, 49 13, 48 11 and 48 10. Cherwell Oxford
// Canal appraisal (2012) §§6.35–38, 7.19–21. Fixed crossings include
// both the stone arches at Yarnton Lane (NHLE 1290142) and King's
// Wharf, and the red brick towpath arch across the Cut (NHLE 1286500).
// Widths at the crown from OS, rises, parapets and approach grades inferred.
const arches=[
  [226,-2624.3,-7494.4,-.431,5.7,roundham.low,23,brick],
  [227,-2282,-7003,-.614,2.33,roundham.low,19,brick],
  [228,-2089.35,-6826,-1.153,5.7,roundham.low,20,stone],
  [230,-2026,-5066,.81,7.8,green.low,30,stone],
  [232,-2215.4,-4130.3,.965,2.35,stop.high,16,brick]
].map(([number,a,b,angle,width,level,length,wall])=>({
  number,a,b,angle,width,level,length,wall,c:Math.cos(angle),s:Math.sin(angle),
  top:level+3.53,ends:[level+.45,level+.45]
}))
function roadHeight(arch,x){
  const t=Math.abs(x)/arch.length
  return arch.top+(arch.ends[Number(x>0)]-arch.top)*t*t*(3-2*t)
}

// At Yarnton the road turns off the axis of the arch before reaching
// the foot of the incline. Splay the earthen approach outside the
// parapets. Use the same section for the visible bank and walking.
const vergeWidth=3.8
function approachHeight(arch,x,z){
  const u=Math.abs(x),edge=arch.width/2+.17
  const beyond=Math.abs(z)-edge
  if(u>=arch.length||beyond>=vergeWidth||beyond>0&&u<=9)return null
  const y=roadHeight(arch,x),tail=Math.min(1,(arch.length-u)/3)
  if(beyond<=0&&tail===1)return y
  const {a,b,c,s}=arch
  const terrain=ground(a+c*x-s*z,b+s*x+c*z)
  const bank=beyond>0?Math.min(1,(u-9)/4)*(1-beyond/vergeWidth):1
  const rise=Math.max(0,y-terrain)
  return terrain+rise*bank*tail
}

// Join the level coping at the ends of each chamber. The retaining
// walls splay out into the wider pounds. At Roundham the tail walk
// drops more rapidly to pass under the arch of Begbroke Lane.
const landings=[]
for(const lock of [...northLocks,wolvercot,isis])for(const end of sides){
  // The tail at Wolvercot has its own steps to the road bridge.
  if(lock===wolvercot&&end>0)continue
  const d=end>0?lock.low:lock.high
  const narrow=lock===roundham&&end>0
  const stations=lock===isis&&end<0?[[16.3,2.41],[19.2,3.55]]:
    lock===isis?[[16.3,2.41],[20,4.08],[25,4.89]]:
    lock===wolvercot?[[16.3,2.5],[24,4.22],[34,4.86]]:
    narrow?[[16.3,2.7],[20,3.89],[28,3.55]]:
    lock===stop?[[16.3,2.7],[25,4.72],[35,5.21]]:
    [[16.3,2.7],[24,5.65],[36,6.94]]
  for(const side of sides)for(let i=1;i<stations.length;i++){
    const point=([x,z])=>along(lock,x*end,z*side)
    const [a,b]=point(stations[i-1]),[A,B]=point(stations[i])
    const h=([x])=>lock.high+.48+(d-lock.high-.08)*(x-16.3)/(stations.at(-1)[0]-16.3)
    const w=Math.hypot(A-a,B-b)
    landings.push({a,b,w,c:(A-a)/w,s:(B-b)/w,h:h(stations[i-1]),H:h(stations[i]),side:side*end})
  }
}

// Splay the banked earth behind each pair of retaining walls. The
// original level of the earthwork is lost under the dredged margins in
// the EA terrain. Keep both coping edges and the side spills clear.
const outerBank=(lock,z)=>lock===green&&z>0||lock===duke&&z<0?7.83:10.9
const innerBank=(lock,x)=>3.41+Math.max(0,Math.abs(x)-16.3)*(lock===roundham&&x>0?.13:.368)
function shoulder(lock,x,z){
  const dx=Math.max(0,Math.abs(x)-16.3)
  const toe=outerBank(lock,z),edge=innerBank(lock,x)
  const t=Math.min(1,Math.max(0,(Math.abs(z)-edge)/(toe-edge)))
  const h=lock.high+.41-(x>0?(lock.high-lock.low)*dx/(lock===roundham?11.7:19.7):0)
  const base=ground(...along(lock,x,z))
  return base+Math.max(0,h-base)*(1-t)*(1-dx/10.7)
}

function lockTurf(){
  const material=new T.MeshLambertMaterial({color:'#818847',side:T.DoubleSide})
  for(const {lock} of turf){
    const f=site(0,0,lock.a,lock.b,lock.angle)
    for(const k of sides){
      const positions=[],faces=[]
      const toe=outerBank(lock,k)
      for(let i=0;i<=36;i++){
        const x=i*1.5-27,start=innerBank(lock,x)
        for(let j=0;j<=4;j++){
          const z=k*(start+(toe-start)*j/4),n=i*5+j
          const edge=j===4||i===0||i===36
          positions.push(x,shoulder(lock,x,z)-f.height-(edge?.23:0),z)
          if(i&&j)faces.push(n-6,n-1,n,n,n-5,n-6)
        }
      }
      const geometry=new T.BufferGeometry()
      geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
      geometry.setIndex(faces)
      geometry.computeVertexNormals()
      const mesh=new T.Mesh(geometry,material)
      mesh.receiveShadow=true
      f.add(mesh)
    }
  }
}

export function northCanalDeck(a,b){
  if(a< -2810||a> -430||b< -7800||b> -85)return null
  for(const arch of arches){
    const u=a-arch.a,v=b-arch.b
    if(Math.abs(u)>34||Math.abs(v)>34)continue
    const x=u*arch.c+v*arch.s,z=v*arch.c-u*arch.s
    const h=approachHeight(arch,x,z)
    if(h!==null)return h
  }
  for(const p of landings){
    const u=a-p.a,v=b-p.b
    if(Math.abs(u)>14||Math.abs(v)>14)continue
    const x=u*p.c+v*p.s,z=v*p.c-u*p.s
    if(x>=-.15&&x<=p.w+.15&&Math.abs(z)<1.08)return p.h+(p.H-p.h)*x/p.w
  }
  for(const {lock,c,s} of turf){
    const u=a-lock.a,v=b-lock.b
    if(Math.abs(u)>30||Math.abs(v)>30)continue
    const x=u*c+v*s,z=v*c-u*s
    if(Math.abs(x)<27&&Math.abs(z)<outerBank(lock,z)&&Math.abs(z)>=innerBank(lock,x))
      return shoulder(lock,x,z)
  }
  return null
}

function lockLandings(){
  for(const {a,b,w,c,s,h,H,side} of landings){
    const f=site(0,0,a,b,Math.atan2(s,c))
    const y=(h+H)/2-f.height,t=Math.atan2(H-h,w),l=Math.hypot(w,H-h)
    f.box(w/2,y-.89,0,l+.14,1.59,2.31,brick,0,t)
    f.box(w/2,y-.06,0,l+.12,.12,2.25,earth,0,t)
    const n=Math.ceil(w/1.14)
    for(let j=0;j<n;j++){
      const u=(j+.5)/n
      f.box(u*w,h+(H-h)*u-f.height-.07,-side*1.07,l/n-.01,.18,.43,j%3?stone:cap,0,t)
    }
    f.cyl(w-.8,H-f.height+.14,-side*.75,.115,.123,.41,iron,10)
    f.cyl(w-.8,H-f.height+.35,-side*.75,.15,.15,.061,iron,10)
  }
}

// The marked weir above Roundham and small sluice (Sl.) above
// Kidlington Green. Interpret the covered offtakes as timber stop
// planks between brick cheeks. Leave the working side of each gate
// open and keep bank fittings beyond the moving balance beams.
function offtake(lock,k){
  const f=site(0,0,lock.a,lock.b,lock.angle),y=lock.high-f.height
  const x=lock===roundham?-25:-32,r=lock===green?4.46:5.32
  f.box(x,y-.338,k*r,4.79,.935,.4,brick)
  f.box(x,y+.101,k*r,4.82,.13,.487,stone)
  for(const side of sides){
    const u=x+side*2.314
    f.box(u,y-.119,k*(r-.76),.48,1.24,2.12,brick)
    f.box(u,y+.54,k*(r-.76),.524,.154,2.193,cap)
    f.box(u,y+.34,k*(r-.136),.145,1.55,.17,tar)
    f.box(u,y+.81,k*r,.19,.107,.22,iron)
  }
  for(let j=0;j<4;j++)f.box(x,y-.16+j*.136,k*(r-.256),4.42,.128,.121,oak)
  for(const h of [.661,1.054])f.box(x,y+h,k*(r+.054),4.621,.074,.086,tar)
  f.box(x,y+.645,k*r,.098,.942,.136,iron)
  if(lock!==roundham){
    for(const side of sides)f.box(x-1.44,y+.06,k*(8.59+side*1.587),
      4.16,.68,.47,brick)
    for(let j=0;j<19;j++)f.box(x-3.42+j*.216,y+.31,k*8.59,.211,.214,3.29,oak)
  }
}

function rails(a,b,A,B){
  const w=Math.hypot(A-a,B-b),n=Math.ceil(w/2.5),step=w/n
  const theta=Math.atan2(B-b,A-a)
  for(let i=0;i<n;i++){
    const f=site(0,0,a+(A-a)*i/n,b+(B-b)*i/n,theta)
    const h=ground(...f.point(step,0))-f.height
    f.box(0,.355,0,.126,1.564,.129,tar)
    for(const y of [.481,.968])f.beam(0,y,0,step,y+h,0,.096,oak)
    f.obstacle(step/2,0,step,.113)
    if(i===n-1)f.box(step,h+.355,0,.126,1.564,.129,tar)
  }
}

function lockPlots(s){
  // OS SP 483140, parcels 206, 218, 219, 220, 288 and 290. The east
  // bank of the canal almost meets the railway embankment at Roundham
  // Crossing. The strip of land between Thrupp Ditch and the spring
  // runs down to a culvert just west of the bridge.
  parcel([[-2866,-7488],[-2824,-7509],[-2726,-7545],[-2694,-7555],[-2689,-7546],
    [-2654,-7507],[-2651,-7495],[-2677,-7517],[-2707,-7530],[-2735,-7535],
    [-2809,-7501]],pasture)
  parcel([[-2734,-7653],[-2660,-7531],[-2631,-7504],[-2595,-7520],
    [-2607,-7582],[-2627,-7684]],{colour:'#91944d',height:.23})
  parcel([[-2635,-7477],[-2618,-7461],[-2580,-7419],[-2569,-7402],
    [-2687,-7222],[-2835,-7331],[-2824,-7393]],{colour:'#8f914a',height:.196})
  // KG: fields 15–17 have a small irregular enclosure beside the
  // lock. Duke's: narrow numbered canal strip 200 and boundary of 33.
  parcel([[-1989,-6371],[-1838,-6310],[-1847,-6220],[-1861,-6136],[-2068,-6207]],pasture)
  parcel([[-1838,-6310],[-1850,-6304],[-1846,-6291],[-1839,-6289]],lawn)
  parcel([[-2199,-4295],[-2204,-4197],[-2229,-4183],[-2305,-4289]],pasture)
  for(const [x,z,X,Z] of [
    [-2858,-7678,-2834,-7653],[-2821,-7646,-2798,-7641],[-2783,-7634,-2754,-7621],
    [-2735,-7607,-2717,-7589],[-2717,-7589,-2705,-7562],[-2701,-7546,-2688,-7529],
    [-2857,-7502,-2795,-7525],[-2795,-7525,-2737,-7546],[-2737,-7546,-2703,-7558],
    [-2686,-7559,-2678,-7562],[-2854,-7481,-2850,-7445],
    [-2795,-7770,-2758,-7705],[-2758,-7705,-2727,-7649],[-2712,-7615,-2685,-7563],
    [-2761,-7747,-2705,-7647],[-2705,-7647,-2677,-7602],[-2677,-7602,-2644,-7546],
    [-2654,-7522,-2636,-7501],[-2611,-7489,-2595,-7466],
    [-2592,-7524,-2599,-7555],[-2599,-7555,-2616,-7627],[-2616,-7627,-2626,-7674],
    [-2563,-7534,-2511,-7564],[-2546,-7426,-2467,-7453],
    [-1988,-6371,-1921,-6344],[-1921,-6344,-1840,-6312],
    [-1841,-6311,-1850,-6306],[-1850,-6306,-1849,-6293],[-1849,-6293,-1841,-6289],
    [-1838,-6349,-1838,-6391],[-1838,-6391,-1840,-6437],[-1843,-6272,-1851,-6212],
    [-1815,-6369,-1817,-6419],[-1816,-6272,-1823,-6211],
    [-2207,-4350,-2204,-4301],[-2204,-4293,-2206,-4198],[-2206,-4198,-2230,-4179],
    [-2209,-4351,-2274,-4356],[-2274,-4356,-2303,-4364],[-2179,-4321,-2105,-4342],
    [-2177,-4275,-2178,-4247],[-2176,-4195,-2172,-4157],
    [-2297,-4081,-2338,-4063],[-2356,-4054,-2417,-4024],[-2360,-4076,-2439,-4038]
  ])hedge(s,x,z,X,Z,0,1.06+Math.abs(X+z)%5*.093)
  for(const pair of [
    [-2644,-7545,-2622,-7512],[-2616,-7507,-2592,-7517],[-2655,-7489,-2674,-7482],
    [-2594,-7463,-2577,-7443],[-1841,-6344,-1841,-6317],[-1841,-6286,-1844,-6275],
    [-1815,-6349,-1815,-6301],[-1815,-6301,-1817,-6273],[-2202,-4263,-2202,-4208],
    [-2203,-4199,-2216,-4190],[-2176,-4244,-2176,-4202],
    [-2284,-4107,-2317,-4092],[-2281,-4093,-2308,-4081]
  ])rails(...pair)
  // Open-grown standards and small willows along wet ditches. The
  // OS hachures locate the banks, not the individual tree positions.
  for(const [x,z,h] of [
    [-2833,-7651,7],[-2793,-7640,8],[-2732,-7609,6],[-2706,-7562,7],
    [-2701,-7553,4.6],[-2674,-7515,6.1],[-2697,-7524,9.3],[-2721,-7530,7],
    [-2759,-7523,6.3],[-2804,-7506,7.4],[-2849,-7480,6.6],[-2632,-7471,5.7],
    [-1843,-6361,7.3],[-1846,-6309,4.4],[-1852,-6297,6.8],[-1846,-6254,7.1],
    [-2174,-4258,6.3],[-2171,-4171,5.1],[-2291,-4106,8],[-2349,-4055,8.2]
  ])willow(s,x,z,h)
  for(const [x,z,h] of [
    [-2803,-7733,11],[-2776,-7698,8.4],[-2724,-7649,9],[-2715,-7621,6.4],
    [-2705,-7603,10.3],[-2668,-7582,6.5],[-2681,-7565,7.9],[-2642,-7546,7.3],
    [-2636,-7534,4.7],[-2620,-7515,8.3],[-2608,-7514,7.8],[-2599,-7547,9.7],
    [-2615,-7614,8.8],[-2633,-7692,12],[-2734,-7547,12],[-2774,-7529,7.9],
    [-2680,-7490,8.9],[-2585,-7467,9],[-2540,-7429,9.4],
    [-1921,-6345,8.6],[-1879,-6330,9.3],[-1845,-6350,9],[-1836,-6386,8.5],
    [-1814,-6344,10],[-1810,-6318,7],[-1815,-6290,6.4],[-1820,-6254,7.5],
    [-2208,-4327,8.6],[-2206,-4277,9.2],[-2207,-4245,6.2],[-2174,-4269,10.5],
    [-2171,-4211,7.1],[-2230,-4186,7.4],[-2313,-4079,5.7],[-2385,-4061,8.4]
  ])broadleaf(s,x,z,h,true)
}
function archBridge(arch){
  const {number,a,b,angle,width,wall,length,level}=arch
  const f=site(0,0,a,b,angle),y=level-f.height
  const rim=wall===brick?'#743f2f':'#cbbb9c'
  for(const k of sides)arch.ends[Number(k>0)]=ground(...f.point(k*length,0))+.04
  const road=(x,z=0)=>(approachHeight(arch,x,z)??ground(...f.point(x,z)))-f.height
  for(let i=-length;i<length;i++){
    const x=i+.5,h=road(x),rise=road(i+1)-road(i)
    const w=Math.hypot(1,rise),tilt=Math.atan(rise)
    f.box(x,h-.111,0,w+.022,.222,width+.34,earth,0,tilt)
    if(Math.abs(x)>5){
      const d=h-y+.79
      if(d>0)f.box(x,h-d/2-.13,0,1.02,d,width+.7,wall)
    }
    if(Math.abs(x)>9)for(const k of sides){
      const z=k*(width/2+.17+vergeWidth/2),r=vergeWidth*.4999
      const near=road(x,z-k*r),far=road(x,z+k*r)
      const slope=road(i+1,z)-road(i,z)
      f.box(x,(near+far)/2-.13,z,Math.hypot(1,slope)+.078,.24,
        Math.hypot(vergeWidth,near-far)+.08,'#888145',0,Math.atan(slope),
        Math.atan2(k*(near-far),vergeWidth))
    }
    if(Math.abs(x)<Math.min(13,length-2))for(const k of sides){
      const z=k*(width/2+.17),end=Math.abs(x)>10
      f.box(x,h+.29,z,w+.024,1.1,.39,wall,0,tilt)
      f.box(x,h+.884,z,w-.008,.14,.466,wall===brick?'#74503e':cap,0,tilt)
      if(end&&Math.abs(x)>12)f.box(x,h+.32,z,.95,1.19,.51,wall,0,tilt)
    }
  }
  for(const k of sides){
    f.obstacle(0,k*(width/2+.17),26,.39)
    f.box(k*4.75,y+.3,0,.53,2.16,width+.83,wall)
    f.box(k*4.77,y+1.14,0,.64,.16,width+.94,rim)
    f.sign(String(number),0,y+3.68,k*(width/2+.38),.77,.34,paint,iron,k<0?Math.PI:0)
  }
  // Circular segment and projecting key. The crown is 2.9 m clear
  // of the pound. Close the spandrels to the curved road surface.
  for(let i=-11;i<=11;i++){
    const t=i*.068,x=6.56*Math.sin(t),h=y+3.136+6.56*(Math.cos(t)-1)
    const gap=road(x)-h-.138
    if(gap>.25)f.box(x,h+gap/2,0,.46,gap,width+.71,wall)
    f.box(x,h,0,.458,i===0?.56:.42,width+(i===0?1.02:.91),i===0?cap:rim,0,-t)
  }
  // Paths to the lane emerge beyond the parapet ends, also giving
  // walkers a way round each bridge at the level of the road.
  if(number!==232)for(const k of sides){
    const edge=k*(width/2+2)
    path([f.point(-5.75,edge*2.1),f.point(-13.8,edge),
      f.point(1.3-length,edge*.86),f.point(1.3-length,0)],1.36)
  }
}

// OS drawbridges 225 and 229. The latter at Stratfield Brake retains
// the counterweighted moving span (NHLE 1192665). Show both raised
// for traffic. The survey calls 231 a swing bridge, before its later
// replacement with the Drinkwater lift bridge. Hardware conjectural.
function farmBridge(number,a,b,angle,level){
  const f=site(0,0,a,b,angle),y=level-f.height
  for(const k of sides){
    f.box(k*3.62,y-.18,0,1.92,2.03,4.52,brick)
    f.box(k*3.62,y+.87,0,1.98,.17,4.65,stone)
    f.box(k*3.42,y+.965,0,1.15,.08,3.04,tar)
  }
  const swing=number===231
  // A swing deck lies along the bank. Profile the lifting spans
  // round the pivot instead of letting the railings foul the cut.
  const tilt=swing?0:1.36,c=Math.cos(tilt),t=Math.sin(tilt)
  const deck=swing?site(0,0,...f.point(4.38,0),angle-Math.PI/2):f
  const u=(x,h)=>(swing?2.95:3.06)+x*c+h*t
  const v=(x,h)=>level-deck.height+1.21-x*t+h*c
  for(let j=0;j<27;j++){
    const x=-(j+.5)*.22
    deck.box(u(x,0),v(x,0),0,.215,.12,2.85,j%4?oak:'#886c4c',0,-tilt)
  }
  for(const k of sides){
    const z=k*1.372
    for(const h of [-.14,.48,.99])
      deck.box(u(-2.97,h),v(-2.97,h),z,6.06,h<0?.22:.095,.128,h<0?tar:paint,0,-tilt)
    for(const x of [-5.84,-2.97,-.13])
      deck.box(u(x,.47),v(x,.47),z,.11,1.17,.127,paint,0,-tilt)
    if(!swing){
      f.cyl(3.05,y+1.17,k*1.55,.153,.153,.54,iron,12,0,Math.PI/2)
      f.beam(3.05,y+1.18,k*1.57,9.14,y+.53,k*1.57,.285,paint)
      f.beam(9.14,y+.53,k*1.57,9.92,y+.445,k*1.57,.32,tar)
      f.beam(u(-5.8,0),v(-5.8,0),k*1.52,9.17,y+.56,k*1.57,.052,iron)
    }
    f.sign(String(number),3.14,y+.51,k*2.28,.59,.29,paint,iron,k<0?Math.PI:0)
  }
  if(swing)f.cyl(4.38,y+.28,-2.4,.35,.45,1.72,iron,12)
}

// Plate spans on the GWR below Roundham and the L&NWR line by
// Drinkwater. The four-track bridge at Duke's Cut belongs to the GWR.
function girder(a,b,angle,head,length,grade){
  const f=site(0,0,a,b,angle),y=head-f.height,slope=Math.atan(grade)
  f.box(0,y-.51,0,length,.45,8.4,iron,0,slope)
  for(const k of sides){
    const x=k*(length/2-1.6),z=k*4.13
    f.box(x,y+x*grade-3.02,0,3.14,4.92,9.37,brick)
    f.box(x,y+x*grade-.79,0,3.45,.28,9.49,stone)
    f.box(0,y-.28,z,length,1.48,.19,iron,0,slope)
    for(const h of [-1.02,.47])f.box(0,y+h,z,length,.095,.38,'#514e43',0,slope)
    for(let u=-length/2;u<=length/2;u+=1.75){
      f.box(u,y+u*grade-.26,z,.109,1.45,.31,'#48483e')
      f.box(u,y+u*grade+.85,z,.063,.86,.061,iron)
    }
    f.box(0,y+1.22,z,length,.066,.076,iron,0,slope)
  }
}

// East-west running lines at the break in the L&NWR hachures,
// OS SP489111. Only the approaches to the crossing are included.
function railway(){
  girder(-2558.55,-7402,-1.744,1.786,52.8,.00265)
  girder(-2118,-4656,-.007,-.17,23,0)
  const f=site(0,0,-2118,-4656,-.007)
  const line=[]
  for(const x of [-78,-28,28,78]){
    const [a,b]=f.point(x,0)
    line.push([a,b,Math.abs(x)<30?-.394:ground(a,b)+.19])
  }
  railwayTrack(line)
  for(const k of sides){
    const h=line[k>0?3:0][2],r=h+.394
    for(let j=0;j<16;j++){
      const x=12+j*4,y=-.394-f.height+r*Math.max(0,x-28)/50
      f.box(k*x,y-2.59,0,4.02,4.58,8.25,'#686441')
      for(const side of sides)f.box(k*x,y-2.23,side*6.43,4.06,.56,6.56,'#777f41',0,0,side*.68)
    }
  }
}

// Narrow working stages along the two wharves. OS 25 inch plots 10
// and 202 show the bank and open yards. Post and chain spacing, piles
// and loose timber are inferred. Leave the boat's approach unobstructed.
function wharf(a,b,A,B,level){
  const w=Math.hypot(A-a,B-b),f=site(0,0,a,b,Math.atan2(B-b,A-a)),y=level-f.height
  f.box(w/2,y-.29,-.14,w,1.38,.44,'#604738')
  f.box(w/2,y+.436,-.56,w,.1,1.29,oak)
  for(let x=.61;x<w;x+=2.19){
    f.cyl(x,y-.02,.13,.143,.163,1.14,tar,8)
    if(x%8<2.4){
      f.cyl(x,y+.73,-.56,.113,.121,.53,iron,10)
      f.cyl(x,y+.979,-.56,.155,.157,.051,iron,10)
    }
  }
  for(let j=0;j<3;j++)for(let k=j;k<4;k++)
    f.cyl(6.2+j*.12,y+.61+j*.19,-2.65+k*.244-j*.122,.118,.128,6.3-.15*k,oak,9,Math.PI/2)
}

// OS SP 488 106, Duke's Lock House, detached outbuilding, garden
// 48 and branch towpath. Also identified in Cherwell appraisal §7.21.
// The elevations, limewash and slates are an interpretation of the plan.
function junction(s){
  parcel([[-2232,-4177],[-2209,-4193],[-2199,-4184],[-2202,-4169],[-2215,-4148],
    [-2220,-4145]],lawn)
  house(-2209.8,-4172.2,-2200.8,-4169.6,6.06,1,4.82,lime,slate)
  barn(-2219.1,-4150.4,-2215.6,-4147.4,4.09,2.51,slate)
  path([[-2205,-4171],[-2206,-4166],[-2201,-4163],[-2199,-4160]],1.27)
  hedge(s,-2230,-4176,-2214,-4187,0,1.17)
  hedge(s,-2230,-4176,-2220,-4153,0,1.28)
  for(const [x,z,h] of [[-2216,-4174,6.1],[-2211,-4183,5.73],[-2219,-4165,4.45],
    [-2220,-4179,6.36],[-2174,-4198,8.6],[-2175,-4229,7.35]])broadleaf(s,x,z,h)
  // The main towpath climbs the brick roving bridge, rather than
  // following the widened junction into the arm.
  path([[-2197,-4180],[-2200,-4161],[-2211,-4149],[-2224.5,-4143.4],
    [-2215.4,-4130.3],[-2206.3,-4117.2],[-2192,-4117],[-2182,-4097]],1.71,gravel)
  path([[-2224.5,-4143.4],[-2230,-4130],[-2241,-4123]],1.54,gravel)
  // NHLE 1370051, stone stage continuing from the lock towards
  // the bridge on the north bank of the Cut.
  const f=site(0,0,stop.a,stop.b,stop.angle)
  for(let j=0;j<6;j++){
    f.box(-35.6-j*1.17,stop.high-f.height-.18,4.43-j*.14,1.16,1.01,1.97,stone)
    f.box(-35.6-j*1.17,stop.high-f.height+.36,4.43-j*.14,1.15,.126,2.02,cap)
  }
}

// OS towing path on the west bank and north of Duke's Cut. Across
// the straight meadows the print shows long hedges and intermittent
// standards, not continuous tree cover. Species and heights inferred.
function banks(s,line,level,cut=false){
  const tow=[]
  for(let i=1;i<line.length;i++){
    const [a,b,w]=line[i-1],[A,B,W]=line[i]
    const length=Math.hypot(A-a,B-b),f=site(0,0,a,b,Math.atan2(B-b,A-a))
    const y=level-f.height
    if(i===1)tow.push(f.point(0,w/2+1.68))
    tow.push(f.point(length,W/2+1.68))
    if(length<19)continue
    const n=Math.ceil(length/17)
    for(let j=0;j<n;j++){
      const seed=37*i+5*j,t=(j+.48)/n,x=length*t,r=(w+(W-w)*t)/2
      const [u,v]=f.point(x,0)
      if(r<4.4||v< -7351&&v> -7463||v< -4610&&v> -4738||
        v< -4010&&v> -4275&&!cut||arches.some(p=>Math.hypot(u-p.a,v-p.b)<33))continue
      if(!cut&&seed%7<2){
        hedge(s,...f.point(x-6,r+4.3),...f.point(x+6,r+4.5),0,.91+seed%8*.086)
      }
      if(seed%6<2){
        const k=seed%3===0?1:-1
        const [X,Z]=f.point(x,k*(r+4.93+seed%5))
        if(seed%5===0)willow(s,X,Z,7+seed%4)
        else broadleaf(s,X,Z,6.61+seed%8,true)
      }
      if(seed%5<2)for(let k=0;k<11;k++){
        const h=.45+.081*((seed+3*k)%7)
        f.cyl(x+k*.174-.8,y+h/2-.15,-r+.23+.14*Math.sin(k),.016,.033,h+.34,
          k%3?'#7f8144':'#676739',5,.21*Math.cos(seed+k))
      }
    }
  }
  path(tow,1.56,{...gravel,colour:'#a29370'})
}

export function northCanal(s){
  for(const arch of arches)archBridge(arch)
  farmBridge(225,-2766,-7735,-.51,roundham.high)
  farmBridge(229,-1891,-5505,.132,green.low)
  farmBridge(231,-2107,-4696,.26,green.low)
  railway()
  lockTurf()
  lockLandings()
  offtake(roundham,-1)
  offtake(green,1)
  offtake(duke,-1)
  lockPlots(s)
  banks(s,northPounds[0],roundham.high)
  banks(s,northPounds[1],roundham.low)
  banks(s,northPounds[2],green.low)
  banks(s,northPounds[3].slice(6),duke.low)
  banks(s,dukesPounds[1],stop.low,true)
  parcel([[-2082,-6837],[-2048,-6817],[-2054,-6804],[-2088,-6821]],gravel)
  wharf(-2080,-6829,-2052,-6817,roundham.low)
  parcel([[-2033,-5051],[-2016,-5031],[-2022,-5025],[-2049,-5018]],gravel)
  wharf(-2033,-5050,-2050,-5026,green.low)
  junction(s)
}
