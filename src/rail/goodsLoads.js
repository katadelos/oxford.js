import {material,reliefColour,boardColour} from '../architecture/materials.js'
import {stockLoft} from '../architecture/geometry/stock.js'
import {mouldings} from '../architecture/nearby.js'
import {loft} from '../architecture/geometry/surfaces.js'

const {sin,cos,PI}=Math,tau=2*PI
const shard=stockLoft('coal-fracture',[
  [[-.36,-.34],[-.24,.41],[.27,.37],[.46,.204],[.356,-.35]],
  [[-.49,-.28],[-.41,.38],[.189,.49],[.475,.08],[.453,-.467]],
  [[-.28,-.178],[-.234,.16],[.063,.297],[.334,.106],[.265,-.21]]
].map((loop,j)=>loop.map(([x,z])=>[x,[-.5,.131,.5][j],z])))
const lumps=['#262528','#323135','#242426','#444041','#302e30'].map(c=>shard(material('iron',c)))

// Two drops from the chute break into one ridge, falling away more
// sharply at the ends. Sink the fractured coal into a continuous bed
// of smaller slack so that no light shows between the pieces.
export function steamCoal(f,end,deck,variant){
  const draw=mouldings(f,640),bed=reliefColour('#211f21','iron')
  const length=end-.038,width=1.152
  if(variant===1){
    f.box(0,deck+.019,0,2*length,.038,2*width,'#242223')
    for(let i=0;i<33;i++)
      f.box((length-.099)*cos(i*3),deck+.056,(width-.088)*sin(i*1.47),
        .147,.067,.11,lumps[i%5],i,.244,.36)
    return
  }
  const fill=variant===3?.37:variant===4?.64:1
  function surface(x,z){
    const pile=variant===2?Math.max(0,.61-.29*Math.abs(x-.28)):
      Math.max(0,.63-.42*Math.abs(x+1.092),.56-.43*Math.abs(x-.944))
    return deck+fill*(1.064+pile*(1-.83*(z/width)**2)-.106*z*z)+.031*sin(6*x+5*z)+.019*sin(17*x-9*z)
  }
  f.box(0,deck+.44*fill,0,2*length,.88*fill,2*width,'#1d1b1c')
  const point=(i,j)=>{
    const x=i*length/10,z=j*width/5
    return [x,surface(x,z),z]
  }
  for(let i=-10;i<10;i++)for(let j=-5;j<5;j++){
    const p=point(i,j),q=point(i,j+1),r=point(i+1,j+1),s=point(i+1,j)
    draw(bed,p,q,r)
    draw(bed,r,s,p)
    const a=i*11.379+j*4.648,b=j*15.373-i*2.94
    const x=(i+.5+.21*sin(a))*length/10,z=(j+.5+.21*cos(b))*width/5
    const w=.261+.088*cos(a+b),h=.191+.058*sin(b)
    f.box(x,surface(x,z)-.019,z,w,h,.282+.071*sin(a),lumps[(i+j*3+30)%5],a,.42*sin(b),.36*cos(a))
    f.box(x-.071,surface(x-.071,z+.041),z+.041,w*.46,h*.68,.129,lumps[(j+5)%5],b,.44*sin(a),-.4)
  }
}

// The load chain lies over the top row. Successive links stand at
// right angles and bear on one another at their round ends.
function links(turned){
  return stockLoft('bolster-chain-'+turned,Array.from({length:13},(_,i)=>{
    const t=i*tau/12
    return [[.5,.5,-.5],[.5,.5,.5],[.205,.33,.5],[.205,.33,-.5]]
      .map(([a,b,z])=>turned?[z,b*cos(t),a*sin(t)]:[a*sin(t),b*cos(t),z])
  }))(material('iron','#312e28'))
}
const cross=links(true),flat=links(false)
function chain(f,x,y,square=false){
  const points=square?[[1.169,.15],[.94,.863],[-.94,.863],[-1.169,.15]]:
    [[1.169,.15],[1.048,.359],[.574,1.165],[.443,1.244],[-.443,1.244],
    [-.574,1.165],[-1.048,.359],[-1.169,.15]]
  let n=0
  for(let j=1;j<points.length;j++){
    const [z,a]=points[j-1],dz=points[j][0]-z,h=points[j][1]-a
    const length=Math.hypot(h,dz),count=Math.round(length/.058),angle=Math.atan2(dz,h)
    for(let i=0;i<count;i++){
      const t=(i+.5)/count,twist=n++%2
      f.box(x,y+a+t*h,z+dz*t,twist?.013:.048,length/count+.023,
        twist?.048:.013,twist?cross:flat,0,0,angle)
    }
  }
}

const sap=reliefColour('#c49c68','wood'),check=reliefColour('#613f2d','wood')
const heart=['#ac784d','#94623f','#b98759','#a47349'].map(c=>reliefColour(c,'wood'))
export function poles(f,axle,deck,variant){
  if(variant===3)return
  if(variant===1){
    for(const x of [-axle,axle])chain(f,x,deck,true)
    for(let row=0;row<4;row++)for(let j=-4;j<=4;j++){
      const z=j*.204,y=deck+.281+row*.164,length=5.23+.12*cos(row*7-j)
      f.box(0,y,z,length,.161,.202,material('wood',['#9f7a53','#99744b','#ac8b64'][(row+j+4)%3]))
      for(const k of [-1,1])f.box(k*length/2,y,z,.005,.151,.195,material('wood','#b28d65'))
    }
    return
  }
  const cut=mouldings(f,185),scar=mouldings(f,90)
  const bark=['#69513c','#5a4535','#7c5b3e','#503c2c','#745138']
  for(const x of [-axle,axle])chain(f,x,deck)
  for(let i=0;i<4;i++)for(let j=0;j<7-i;j++){
    const n=i*7+j,z=(j-3+i*.5)*.287,y=deck+.343+i*.249
    const length=5.129+.153*sin(n*2),x=.075*cos(n*3)
    const grain=boardColour(bark[n%5],([a,b,c])=>[a+.813*n,.141*Math.atan2(c-z,b-y)])
    const outline=(t,r,m)=>{
      const a=m*tau/15,w=r*(1+.043*cos(a*5+2*n)+.023*sin(a*9+8*t+n))
      return [x+t*length,y+cos(a)*w+.011*sin(n+6*t),z+sin(a)*w+.014*cos(4*t+n)]
    }
    const loop=t=>Array.from({length:15},(_,m)=>outline(t,.144+.01*t*(n%2?1:-1),m))
    const rings=[-.5,-.38,-.19,.05,.29,.413,.5].map(loop)
    loft(f,grain,rings,{caps:true,range:640})
    // Scrapes where the poles rolled over one another, and the stubs
    // of trimmed branches just proud of the bark on the outer poles.
    if(i===3||!j||j===6-i){
      const m=i===3?n%3-1:j===0?12:3
      for(const t of [-.36+.12*cos(n),.19+.11*sin(n)]){
        const r=.15+.01*t*(n%2?1:-1)
        scar(heart[n%4],outline(t-.075,r,m),outline(t,r,m+.34),
          outline(t+.107,r,m+.04),outline(t,r,m-.22))
      }
      const [u,v,w]=outline(.266*cos(n),.146,m)
      f.cyl(u,v,w,.041,.068,.069,material('wood',bark[n%5]),10,0,m*tau/15)
      f.cyl(u,v+.036*cos(m*tau/15),w+.036*sin(m*tau/15),.038,.039,.006,material('wood','#a87b4d'),9,0,m*tau/15)
    }
    for(const k of [-1,1]){
      const a=x+k*(length/2+.002),b=y+.011*sin(n+3*k),c=z+.014*cos(2*k+n)
      const end=(r,t)=>[a,b+r*cos(t)+.007*cos(n),c+k*r*sin(t)+.004*sin(n)]
      const pith=heart[(n+k+4)%4],radius=.094+.014*cos(n+3*k)
      for(let m=0;m<15;m++){
        const t=tau*m/15,u=t+tau/15
        cut(pith,end(0,0),end(radius,t),end(radius,u))
        cut(sap,end(radius,t),end(.127,t),end(.127,u),end(radius,u))
      }
      const tear=t=>end(.122,t).map((v,i)=>i===0?v+k*.001:v)
      const tip=end(.042,n)
      tip[0]+=k*.001
      scar(check,tip,tear(n-.056),tear(n+.028))
    }
  }
}

// Tarred sheet over the Williams bar. Fix the hems at the cleats,
// leaving bellies between them, and tuck the end corners in under
// the last tying ropes. The sheet folds and tie spacing are inferred.
export function covered(f,end,top){
  const tar=reliefColour('#514b3e','paint'),hem=reliefColour('#3a362f','paint')
  const cord=material('wood','#a48460'),draw=mouldings(f,185)
  const section=(x,t)=>{
    const fold=sin(t*5*PI)**2,wave=.012*sin(43*x)+.007*cos(27*x)
    const z=1.292+.063*fold
    const left=[[x,-.34-.097*fold,-z],[x,.009,-z],[x,.056,-1.234],
      [x,.161+wave,-1.03],[x,.35+.022*fold,-.721],
      [x,.614+wave,-.366],[x,.87,-.055],[x,.898,-.022]]
    return [...left,...left.toReversed().map(([x,y,z])=>[x,y,-z])].map(([x,y,z])=>[x,y+top,z])
  }
  const width=end+.161,rows=Array.from({length:41},(_,i)=>section(width*(i/20-1),i/40))
  loft(f,tar,rows,{closed:false,range:640})
  for(const k of [-1,1]){
    const a=rows[k<0?0:40]
    for(let i=1;i<a.length;i++){
      const p=a[i-1],q=a[i]
      const point=[k*width,top-.327,0]
      draw(i%4===1?hem:tar,point,...(k>0?[p,q]:[q,p]))
    }
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1][k>0?15:0],b=rows[i][k>0?15:0]
      f.beam(...a,...b,.022,material('paint','#3a362f'))
    }
    for(let i=0;i<6;i++){
      const x=(end-.089)*(i/2.5-1),tie=rows[8*i][k>0?15:0]
      f.beam(...tie,x,top-1.069,k*1.142,.018,cord)
      f.beam(...tie,x+.112,top-1.067,k*1.142,.015,cord)
    }
  }
}
