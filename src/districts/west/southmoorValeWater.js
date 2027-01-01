import {bridgeSurface} from '../../architecture/bridgeRoad.js'
import {Color} from 'three'
import {site} from '../../core/site.js'
import {placed,retain} from '../../core/placement.js'
import {run,sides,iron,pi} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {loft,sweep} from '../../architecture/geometry/surfaces.js'
import {stoneBridge} from '../../architecture/stoneBridge.js'
import {brookBridges,tadpole,timber,fords,planks,locks} from '../../survey/southmoorValeWater.js'
import {bridgeSite,level} from './valeBridgeLevels.js'
import {bridge} from './valeBridge.js'

const wall=material('rubble','#ac9c80'),cap=material('weatheredAshlar','#cbb99a')
const oak=material('wood','#796248'),wet=material('wood','#493b2d')
const white=material('paint','#d7d3bd'),path='#9a886f'
const sandstone=['#c2b195','#bbae91','#cdbb9d','#c6b499','#bca888']
const coping=[[-.265,-.072],[-.265,.026],[-.231,.07],[0,.098],[.231,.07],[.265,.026],[.265,-.072]]
const top=new Color('#cabca0')

// A single road profile drives both footing and surface. Each landing
// runs a little into the grass at the far end, as in valeBridgeLevels.
function spans(q,draw){
  const n=Math.ceil(q.west-q.r),m=Math.ceil(q.east-q.r)
  const stations=[-q.west]
  for(let i=1;i<n;i++)stations.push(-q.west+(q.west-q.r)*i/n)
  stations.push(-q.r,q.r)
  for(let i=1;i<=m;i++)stations.push(q.r+(q.east-q.r)*i/m)
  for(let j=1;j<stations.length;j++){
    const x=stations[j-1],X=stations[j]
    const y=level(q,x)-q.y,Y=level(q,X)-q.y
    draw(x,X,y,Y,Math.hypot(X-x,Y-y),Math.atan2(Y-y,X-x))
  }
}

// Tadpole, 1911. NHLE 1181619. The springing is well inside the
// two broached buttresses. HT11925 records the single eye. SP3300
// BM 232.2 ft gives the parapet head. Ring, lunette, approach slope
// and width between the two noses are estimates.
function tadpoleBridge(f,q){
  const half=q.w/2+.42,mid=(q.east-q.west)/2
  bridgeSurface(f,{stations:[-q.west,-q.r,q.r,q.east],half:q.w/2,level:x=>level(q,x)-q.y})
  // Extend the same section into the wing walls. The northern one
  // ends earlier, where the towpath turns on to the road.
  stoneBridge(placed(f,mid,0,0,0),{length:q.east+q.west,width:half*2,base:-6.81,
    bed:x=>level(q,x+mid)-q.y-.16,wall,dress:sandstone,
    arches:[{x:-mid,span:15.72,rise:3.86,spring:-4.86,stones:45}],ringWidth:.565})
  spans(q,(x,X,y,Y,length,slope)=>{
    const course=(h,z,d,w,colour)=>f.box((x+X)/2,(y+Y)/2+h,z,length+.016,d,w,colour,0,slope)
    course(-.148,0,.216,half*2,path)
    for(const k of sides){
      const z=k*(half-.21)
      course(-.19,z,.196,.625,cap)
      course(-.055,z,.094,.544,cap)
      course(.379,z,.91,.42,wall)
      f.obstacle((x+X)/2,z,X-x,.42)
      // A shallow ridge sheds water both ways. Break the run at the
      // stone joints while keeping the bedding course uninterrupted.
      const count=Math.ceil(length/1.01)
      for(let j=0;j<count;j++){
        const at=t=>[x+(X-x)*t,y+(Y-y)*t+.879,z]
        sweep(f,top,[at((j+.003)/count),at((j+.997)/count)],coping,
          {closed:true,caps:true,range:1600})
      }
    }
  })
  for(const k of sides)for(const j of sides){
    const x=j*9.27,z=k*half
    const rib=(y,d)=>[[x-.656,y,z-k*.15],[x+.656,y,z-k*.15],
      [x+.656,y,z+k*d*.71],[x+.49,y,z+k*d],[x-.49,y,z+k*d],[x-.656,y,z+k*d*.71]]
    loft(f,new Color('#bfae90'),[rib(-6.81,.86),rib(-4.55,.86),rib(-4.38,.68),
      rib(-1.14,.68),rib(-.296,.087)],{caps:true,smooth:false,range:1600})
    // Blind lunettes. The darker bed remains in front of the rubble.
    const u=j*6.66,h=-1.81
    const fan=(radius,i,d)=>[u-radius*Math.cos(i*pi/20),h+radius*Math.sin(i*pi/20),z+k*d]
    const outline=d=>Array.from({length:21},(_,i)=>fan(.788,i,d))
    loft(f,new Color('#92816a'),[outline(.005),outline(.019)],{caps:true,smooth:false})
    for(let i=0;i<10;i++){
      const arch=d=>[fan(.756,2*i+.03,d),fan(.756,2*i+1.97,d),
        fan(.97,2*i+1.97,d),fan(.97,2*i+.03,d)]
      loft(f,new Color(sandstone[i%5]),[arch(.012),arch(.121)],{caps:true,smooth:false})
    }
    f.box(u,h-.061,z+k*.072,2.14,.128,.208,cap)
    const end=j<0?-q.west:q.east
    f.box(end,level(q,end)-q.y+.26,k*(half-.21),.72,1.54,.62,wall)
    f.box(end,level(q,end)-q.y+1.08,k*(half-.21),.79,.14,.72,cap)
  }
}

// Harper, Thames Valley Villages (1910), on Old Man's new painted
// timber bridge. Tenfoot and Shifford Cut take the same construction
// on shorter bearings. White rails, bracing, plank sizes and bolts
// inferred. Keep the entire navigation eye clear between the bents.
function highBridge(f,q){
  const rail=retain(f,'Thames footbridge handrail',380),half=q.w/2+.08
  spans(q,(x,X,y,Y,length,slope)=>{
    const centre=(x+X)/2,h=(y+Y)/2
    const n=Math.ceil(length/.231),step=length/n
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      f.box(x+(X-x)*t,y+(Y-y)*t-.043,0,step-.006,.086,q.w+.41,
        i%3===0?'#927959':'#867357',0,slope)
    }
    for(const k of sides){
      const z=k*half
      f.box(centre,h-.245,z*.83,length+.018,.318,.224,oak,0,slope)
      f.obstacle(centre,z,X-x,.125)
      for(const H of [.39,.72,1.077])rail.box(centre,h+H,z,length+.026,H>1?.092:.059,.103,white,0,slope)
      const bays=Math.ceil(length/2.13)
      for(let i=0;i<bays;i++){
        const t=i/bays,u=x+(X-x)*t,v=y+(Y-y)*t
        rail.box(u,v+.376,z,.132,1.514,.131,white)
        for(const H of [.39,.72])rail.cyl(u,v+H,z+k*.076,.018,.018,.032,iron,8,0,pi/2)
      }
      if(X===q.east)rail.box(X,Y+.376,z,.132,1.514,.131,white)
    }
  })
  for(const k of sides){
    const end=k>0?q.east:q.west,n=Math.ceil((end-q.r)/5.6)
    for(let i=0;i<n;i++){
      const x=k*(q.r+(end-q.r)*i/n),h=level(q,x)-q.y
      f.box(x,h-.54,0,.29,.27,q.w+.62,oak)
      for(const j of sides){
        const z=j*half*.81
        f.box(x,h-3.63,z,.284,6.12,.274,wet)
        f.beam(x+.167,h-.68,z,x+.167,h-2.38,-z,.128,oak)
        f.beam(x,h-1.61,z,x+(i?k:-k)*1.51,h-.374,z,.17,oak)
      }
    }
  }
}

// The ford is still wet. Leave the graded shoulders visible behind
// each ramp and take the bank shadows right across the gravel strip.
function ford(f,q){
  spans(q,(x,X,y,Y,length,slope)=>{
    f.box((x+X)/2,(y+Y)/2-.106,0,length+.06,.21,q.w,'#8c8067',0,slope)
    for(const k of sides)f.box((x+X)/2,(y+Y)/2-.035,k*.737,length,.084,.31,'#7c6f5a',0,slope)
  })
}

// Small side drains. Lay the cross planks over longitudinal bearers
// bedded on both banks. No projecting handrail at the turning place.
function drove(f,q){
  spans(q,(x,X,y,Y,length,slope)=>{
    if(x!==-q.r){
      f.box((x+X)/2,(y+Y)/2-.17,0,length+.034,.34,q.w+.16,path,0,slope)
      return
    }
    const n=Math.ceil(length/.246),step=length/n
    for(let i=0;i<n;i++)f.box(x+(i+.5)*step,-.047,0,step-.008,.094,q.w+.36,oak)
    for(const z of [-.44,0,.44])f.box(0,-.231,z*q.w,length+.34,.276,.167,wet)
    for(const k of sides)f.box(k*(q.r-.26),-1.28,0,.56,1.83,q.w+.21,wall)
  })
}

// OS SP29/32 00, EA SP37 01. Closed mitres and a full pound.
// Wing length, leaf bracing, balance beams, ironwork and bollards
// inferred from the surviving chamber widths and Pinkhill Lock.
function chamber({head,tail,upper,lower}){
  const axis=run(...head,...tail),w=axis.w
  const f=placed(axis,0,0,0,upper-axis.datum)
  for(const k of sides){
    f.box(0,-1.24,k*3.11,w+3.6,4.05,1.34,wall)
    const n=Math.ceil((w+4)/1.34)
    for(let i=0;i<n;i++)
      f.box(((i+.5)/n-.5)*(w+4),.874,k*3.13,(w+4)/n-.012,.2,1.48,cap)
    for(let i=-2;i<=2;i++){
      f.cyl(i*w/5.5,1.184,k*3.49,.123,.16,.45,iron,12)
      f.cyl(i*w/5.5,1.405,k*3.49,.19,.19,.065,iron,12)
    }
    for(const j of sides){
      const x=j*w/2
      const leaf=placed(f,x,k*2.45,Math.atan2(-k*2.45,.94),0),length=Math.hypot(2.45,.94)
      const base=j<0?-1.4:lower-upper-1.2
      const n=12
      for(let i=0;i<n;i++)
        leaf.box(-(i+.5)*length/n,(base+.77)/2,0,length/n-.004,.77-base,.145,wet)
      for(const y of [base+.16,base/2,.58])leaf.box(-length/2,y,-k*.145,length,.207,.178,oak)
      leaf.beam(-length+.12,.57,-k*.14,-.14,base+.17,-k*.14,.14,oak)
      leaf.box(0,(base+1.26)/2,0,.279,1.26-base,.28,oak)
      leaf.box(-length+.08,(base+.79)/2,0,.156,.79-base,.262,oak)
      leaf.box(.676,1.04,0,2*length+1.3,.282,.24,oak)
      leaf.box(length+.93,1.04,0,.857,.297,.251,white)
      for(const y of [base/2,.58])leaf.box(-.51,y,k*.082,1.19,.097,.027,iron)
    }
  }
}

// Removable paddles and rymers on the head side. Give the poles
// their own mortices in the beam and let the handles project above it.
function weir(a,b,angle,width,y,n){
  const f=site(0,0,a,b,angle),h=y-f.datum,bay=width/n
  for(let i=0;i<=n;i++){
    const x=i*bay-width/2
    f.box(x,h-1.36,0,.292,4.61,.312,wet)
    if(i===n)break
    f.box(x+bay/2,h+.83,0,bay,.274,.347,oak)
    f.box(x+bay/2,h-1.48,0,bay,.266,.32,wet)
    const count=Math.ceil(bay/.53),p=(bay-.28)/count
    for(let j=0;j<count;j++){
      const u=x+.14+(j+.5)*p
      f.box(u,h-.69,.231,p-.018,1.75,.122,wet)
      f.box(u,h-.078,.33,.082,2.58,.096,oak)
      for(const offset of [-1.1,-.14])f.box(u,h+offset,.392,p*.81,.055,.034,iron)
    }
  }
}

export function build(){
  for(const spec of brookBridges)bridge(bridgeSite(spec))
  for(const [specs,draw] of [[[tadpole],tadpoleBridge],[timber,highBridge],[fords,ford],[planks,drove]]){
    for(const spec of specs){
      const q=bridgeSite(spec),axis=site(0,0,q.a,q.b,q.angle)
      draw(placed(axis,0,0,0,q.y-axis.datum),q)
    }
  }
  for(const lock of locks)chamber(lock)
  weir(-21292,6266,pi,10.4,3.05,4)
  weir(-18735,6471,1.961,15.4,1.77,5)
  weir(-14630,5846,2.53,17.5,.16,6)
  weir(-13912,5440,.81,10.4,.16,4)
}
