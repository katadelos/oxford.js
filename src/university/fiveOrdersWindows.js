import {Color} from 'three'
import {face,pi,sides} from '../architecture/range.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {mouldings,patch,repeatRelief} from '../architecture/nearby.js'
import {loft,samples,sweep} from '../architecture/geometry/surfaces.js'
import {course} from '../architecture/geometry/moulding.js'
import {carving} from '../architecture/ornament/relief.js'
import {honey,pale,ash} from './schoolsFabric.js'

const stone=new Color(honey),edge=new Color(pale),bed=new Color(ash)
const lead=new Color('#746e60'),glass=new Color('#364043'),blind=new Color('#ae9267')
const silver=new Color('#716851'),ruby=new Color('#493735'),blue=new Color('#334555')
const {cos,sin}=Math

// Clark (1906) III, RCHME pp.1–2. Each tier has its own heads. The
// returns of Jackson's oriel keep ogees where the upper front changes to arcs.
function arch(shape){
  if(shape==='ellipse')return samples(10,t=>[-cos(t*pi),sin(t*pi)])
  const side=shape==='trefoil'?[[1,0],[.98,.24],[.89,.40],[.74,.47],[.53,.45],[.42,.35],[.46,.58],[.407,.78],[.24,.94],[0,1]]:
    [[1,0],[.96,.27],[.84,.48],[.65,.57],[.47,.58],[.26,.69],[.11,.86],[0,1]]
  return [...side.slice(0,-1).map(([u,v])=>[-u,v]),...side.slice().reverse()]
}
function light(f,x,b,t,pitch,shape,bar,paint,station,row){
  const trace=stoneTrace(mouldings(f,640)),a=pitch/2
  const slit=a-bar/2,deep=shape==='trefoil',h=Math.min(.275,slit*(deep?1.09:shape==='ellipse'?.35:.68))
  const spring=t-h-.088,path=arch(shape)
  const hole=(r,lip)=>[[x-r,b+lip],...path.map(([u,v])=>[x+u*r,spring+v*(h+lip)]),[x+r,b+lip]]
  const front=hole(slit+.021,.022),inside=hole(slit-.013,-.013)
  const surround=[[x-a,b-.028],[x-a,t],[x+a,t],[x+a,b-.028]]
  trace.plane(stone,.194,surround,[front])
  trace.bevel(edge,front,.194,inside,.142)
  trace.bevel(bed,inside,.142,inside,.057)
  const panel=shape==='panel'
  trace.plane(panel?blind:glass,.056,surround)
  if(panel)return
  const line=mouldings(f,90)
  const rows=Math.max(2,Math.round((spring-b)/.245)),n=Math.max(2,Math.round(slit*2/.18))
  for(let i=1;i<n;i++){
    const u=x+slit*(i*2/n-1),y=spring+h*(deep?.45:.69)
    line(lead,[u-.007,b,.063],[u+.007,b,.063],[u+.007,y,.063],[u-.007,y,.063])
  }
  for(let j=1;j<=rows;j++){
    const v=b+(spring-b)*j/rows,d=j%4?.007:.014
    line(lead,[x-slit,v-d,.064],[x+slit,v-d,.064],[x+slit,v+d,.064],[x-slit,v+d,.064])
  }
  // Clark p.8 and RCHME: painted quarries in both gallery windows.
  // Positions and colours estimated, individual subjects unresolved.
  if(paint){
    const centre=(spring+b)*.5,r=Math.min(.132,slit*.59,(spring-b)/(paint==='glass'?8:5.4))
    const pane=(c,z,points)=>line(c,...points.map(([u,v])=>[x+r*u,centre+r*v,z]))
    if(paint==='arms'){
      pane(silver,.067,[[-1,-1.26],[1,-1.26],[1,1.26],[-1,1.26]])
      for(const k of sides)for(const j of sides)
        pane((station+row+k*j)%3?blue:ruby,.069,[[0,0],[.85*k,0],[.85*k,1.09*j],[0,1.09*j]])
      pane(silver,.071,[[-.84,-.48],[0,.33],[.84,-.48],[0,.04]])
    }else{
      const count=paint==='glass'?(row===1?[1,2,1,1,2,1]:[1,1,2,2,1,1])[station]:2
      for(let i=0;i<count;i++){
        const y=(i-(count-1)/2)*(paint==='glass'?5.08:2.68)
        for(const k of sides){
          pane(silver,.067,[[0,y-1.32],[k,y],[0,y+1.32]])
          pane((station+i+(k>0?1:0))%3?blue:ruby,.069,[[0,y-1.09],[k*.8,y],[0,y+1.09]])
        }
      }
    }
  }
}

export function lights(f,{b,t,w,n,bars,shape='trefoil',paint,framed=true,label=false}){
  const pitch=w/n,bar=Math.min(.122,pitch*.226),levels=[b,...bars,t]
  for(let j=1;j<levels.length;j++){
    const bottom=levels[j-1]+(j>1?.062:.025),top=levels[j]-(j<levels.length-1?.026:0)
    for(let i=0;i<n;i++)light(f,(i+.5)*pitch-w/2,bottom,top,pitch,shape,bar,paint,i,j)
    if(j===levels.length-1)continue
    const y=levels[j]
    course(f,edge,[[-w/2,y,0],[w/2,y,0]],[[.06,-.064],[.208,-.064],[.243,-.031],[.249,.03],[.18,.075],[.06,.075]])
  }
  for(let i=0;i<=n;i++){
    const x=pitch*i-w/2,r=bar*(i%n===0?.65:n===6&&i%2===0?.515:.306)
    const cross=[[-r,.17],[-r,.208],[-.47*r,.248],[.47*r,.248],[r,.208],[r,.17]]
    loft(f,edge,[b-.025,t].map(y=>cross.map(([u,z])=>[x+u,y,z])),{smooth:false,caps:true})
  }
  if(!framed)return
  const rail=[[-w/2,b-.05,0],[-w/2,t,0],[w/2,t,0],[w/2,b-.05,0]]
  const section=[[0,-.012],[0,.203],[.039,.229],[.079,.21],[.105,.153],[.123,.118],[.167,.102],[.184,.122],[.202,.122],[.206,-.012]]
  sweep(f,stone,rail,section.map(([u,v])=>[-u,v]),{up:[0,0,1],closed:true,caps:true})
  course(f,edge,[[-w/2-.22,b,0],[w/2+.22,b,0]],[[0,-.124],[.156,-.124],[.26,-.072],[.301,-.012],[.284,.029],[0,.029]])
  if(label){
    const l=w/2+.237
    sweep(f,edge,[[-l,t-.102,0],[-l,t+.232,0],[l,t+.232,0],[l,t-.102,0]],
      [[-.07,-.014],[-.07,.244],[-.024,.314],[.024,.304],[.063,.212],[.063,-.014]],{up:[0,0,1],closed:true,caps:true})
    // Conservation Plan fig.21.1: a head over the label, two stops below.
    masks(f,[{x:0,y:t+.311,z:.242},...sides.map(k=>({x:k*l,y:t-.092,z:.237}))])
  }
}

const bay=[[-1.68,0],[-1.23,.81],[1.23,.81],[1.68,0]]
function belt(f,y,section,c=stone){
  course(f,c,bay.map(([x,z])=>[x,y,z]),section)
}

// The lower edge of the block dies back into the ashlar. The cants
// carry round both the foliage courses and the run of head stops.
function corbel(f){
  const ring=(y,l,w,d)=>[[-w,y,-.022],[-l,y,d],[l,y,d],[w,y,-.022]]
  loft(f,bed,[ring(5.15,1.06,1.17,.085),ring(5.19,1.05,1.26,.18),ring(5.34,1.12,1.42,.446),
    ring(5.39,1.14,1.46,.49),ring(5.427,1.14,1.43,.456),ring(5.54,1.15,1.54,.596),
    ring(5.65,1.2,1.66,.754),ring(5.71,1.23,1.68,.81)],{closed:false,smooth:false})
  belt(f,5.71,[[-.065,0],[.092,0],[.132,.054],[.056,.11],[.05,.173],[.179,.201],[.184,.264],[-.068,.278]],edge)
  // Two rolls of leaves above the label. Carry the folds continuously
  // round each cant, bringing the ridge out to meet the turned-over tip.
  const surface=patch(f,90)
  for(const [lower,upper,n] of [
    [ring(5.19,1.05,1.26,.18),ring(5.34,1.12,1.42,.446),11],
    [ring(5.427,1.14,1.43,.456),ring(5.65,1.2,1.66,.754),12]]){
    for(let i=0;i<3;i++){
      const count=i===1?n:3
      const rows=[[0,0,0],[.17,.064,-.068],[.46,.075,.019],[.62,.083,.107],
        [.73,.096,.081],[.88,.045,.055],[1,0,0]].map(([t,depth,lean])=>{
        const [x,y,z]=lower[i].map((a,j)=>a+(upper[i][j]-a)*t)
        const [u,,v]=lower[i+1].map((a,j)=>a+(upper[i+1][j]-a)*t)
        const length=Math.hypot(u-x,v-z)
        return samples(count*8,(q,j)=>{
          const shift=q+lean*Math.sin(q*pi)/count
          const relief=depth*[.28,.85,.62,.35,1,.74,.28,.58][j%8]-.002
          return [x+(u-x)*shift-.59*relief*(v-z)/length,y-.81*relief,z+(v-z)*shift+.59*relief*(u-x)/length]
        })
      })
      surface(stone,rows)
    }
  }
  course(f,edge,ring(5.38,1.135,1.439,.505),[[-.048,-.052],[.012,-.052],[.039,-.022],[.032,.021],[-.078,.057]])
}

function grotesque(f){
  const g=carving(f,{range:185,colour:honey}),cut=mouldings(f,185)
  const shade=bed.clone().multiplyScalar(.51)
  g.skin([[-.145,.045,.09],[-.091,.097,.129],[.025,.131,.158],[.094,.118,.109],[.142,.048,.06]].map(
    ([y,w,d])=>samples(6,t=>[w*sin(2*pi*t),y,d*cos(2*pi*t)],true)),true,true,true)
  for(const k of sides){
    cut(shade,[0,.024,.16],[.088*k,.038,.114],[.049*k,-.016,.144])
    g.skin([[0,.028,.149],[.063*k,.061,.146],[.116*k,.052,.068],[.153*k,.121,0]]
      .map(([x,y,z])=>[[x,y-.023,z],[x,y,z+.026],[x,y+.026,z]]))
    cut(stone,[0,.045,.157],[k*.035,-.053,.11],[0,-.057,.203])
    cut(shade,[0,-.057,.203],[k*.035,-.053,.11],[0,-.061,.135])
    cut(shade,[0,-.073,.155],[.062*k,-.095,.109],[0,-.093,.135])
  }
}
export function masks(f,points){
  repeatRelief(f,points,grotesque)
}

function parapet(f,w,count){
  const trace=stoneTrace(mouldings(f,640))
  const path=[[-w/2,16.14],[w/2,16.14],[w/2,16.602],[-w/2,16.602]]
  const holes=Array.from({length:count},(_,i)=>samples(16,t=>{
    const a=t*2*pi,r=.144+.028*cos(4*a)
    return [(i+.5)*w/count-w/2+r*sin(a),16.37+r*cos(a)]
  },true))
  for(const z of [.026,.17])trace.plane(stone,z,path,holes)
  for(const line of [path,...holes])trace.bevel(bed,line,.17,line,.026)
}

// Minn POX0145325, RCHME pl.54. Projection estimated from the two
// obliques on Catte Street (June 2015 / June 2022) after Jackson's work.
export function oriel(f){
  corbel(f)
  for(const [y,h] of [[5.96,1.13],[7.09,3.27],[10.36,1.29],[11.65,4.16]]){
    const blind=y===5.96||y===10.36,upper=y===11.65
    for(let i=0;i<3;i++){
      const [x,z]=bay[i],[u,v]=bay[i+1],a=Math.atan2(z-v,u-x),w=Math.hypot(u-x,v-z)
      const g=face(f,(x+u)/2,(z+v)/2,a),centre=i===1
      const n=centre?(upper?3:6):1
      lights(g,{b:y+.024,t:y+h,w:w-.126,n,bars:blind?[]:upper?[13.08,14.45]:[8.79],
        shape:blind?'panel':upper&&centre?'ellipse':'ogee',framed:false,paint:upper?'arms':blind?null:'glass'})
      if(upper)parapet(g,w,centre?6:2)
      for(const k of sides){
        const x=k*(w/2-.029)
        g.box(x,y+h/2,.097,.098,h,.228,honey)
        g.box(x,y+h/2,.226,.075,h,.06,pale)
      }
    }
  }
  for(const y of [7.09,10.36,11.65,15.81])
    belt(f,y,[[-.039,-.087],[.161,-.087],[.254,-.055],[.298,-.016],[.294,.05],[.202,.088],[-.039,.088]],edge)
  belt(f,10.48,[[0,-.08],[.233,-.08],[.296,-.015],[.29,.02],[.234,.059],[.216,.123],[0,.123]])
  belt(f,15.87,[[-.028,0],[.153,0],[.245,.07],[.185,.169],[.246,.235],[.236,.286],[-.042,.286]])
  belt(f,16.602,[[-.013,0],[.188,0],[.21,.065],[.178,.109],[-.025,.109]],edge)
  f.box(0,15.843,.479,2.59,.08,.969,'#756e62')
  const stops=[]
  for(const [y,n] of [[5.874,6],[11.643,3],[16.015,3],[16.661,4]]){
    for(let i=0;i<=n;i++)if(y!==16.015||i!==2)stops.push({x:2.52*(i/n-.5),y,z:1.049})
    for(const k of sides)stops.push({x:k*1.694,y,z:.51,yaw:k*1.06})
  }
  masks(f,stops)
  // Clark pp.1–2 explicitly places Bodley's initials among the heads.
  const g=carving(f,{x:.42,y:16.015,z:.992,colour:pale,range:90})
  for(const [x,y,w,h] of [[-.085,.084,.129,.033],[-.085,0,.035,.19],[.017,0,.031,.19]])
    g.block(x,y,0,w,h,.051,.005)
  for(const y of [-.049,.049])g.tube([[.017,y-.047,.032],[.102,y-.047,.032],[.131,y,.032],[.102,y+.047,.032],[.017,y+.047,.032]],.021,{steps:5})
}
