import {BufferGeometry,DoubleSide,Float32BufferAttribute,Mesh,MeshLambertMaterial} from 'three'
import {face,stack} from '../../architecture/range.js'
import {crossGable} from '../../architecture/gable.js'
import {dormer} from '../../architecture/roofs/assembly.js'
import {courtSteps} from './canalWharfLevels.js'
import {tree} from '../../landscape/trees.js'
import {parcel,path} from '../../landscape/cover.js'
import {plot,range,sash,door,pipe,service,fence,red,brown,lime,rubble,stone,slate,iron,oak,green} from './hytheBuildings.js'

const upper='Oxford Heritage Walks 4 pp 18–19; POX0202402 (1972 surviving gablets), POX0112512 (1880–90), POX0102667 (1890)'
const stein='Minn POX0102693–95, POX0135867 (23–27 April 1914), POX0112512'
const middle='POX0102671 (15 April 1912), POX0102674 (1894), backs POX0144933–34 (1923)'
const nag='POX0103922 (31 July 1913); Oxford Heritage Walks 4 p.19'
const brownRoof='#716055',wash='#ddd1b9'

// Each gablet rises from the jambs below the eaves. Its short cheeks
// cover the boxed ends of the fascia at either side of the opening.
function gablet(f,id,x,wall,h,w=2.16){
  const base=h-1.08
  const g=crossGable(f,id,{x,z:.26,width:w,base,eaves:h,rise:1.42,depth:2.37,wall,cover:slate,coping:oak})
  for(const k of [-1,1])f.box(x+k*(w/2-.074),h-.51,.122,.141,1.18,.248,wall)
  g.box(0,base,-.073,w,.1,.36,stone)
  return g
}

function kerby(s){
  // No. 1 and the little hoist gable beside the rear of the pub.
  const barn=plot(s,[-196.47,140.82],[-199.39,137.94])
  const {front:store}=range(barn,'upper-loft',4.29,4.72,1.57,brown,upper)
  door(store,0,'cart',oak,2.45,2.47,0,'boarded')
  const loft=crossGable(store,'hoist',{x:0,width:3.74,eaves:4.72,rise:1.62,base:3.03,depth:2.29,z:.217,wall:brown,cover:slate,coping:iron})
  loft.door({id:'upper-door',x:0,width:1.18,height:1.46,sill:3.14,paint:green,
    fanlight:'round',fanHeight:.57,kind:'boarded'})
  const first=plot(s,[-199.39,137.94],[-202.7,134.67])
  const cottage=range(first,'upper-1',6.32,5.72,2.33,red,upper)
  for(const k of [-1,1])sash(cottage.front,'light-'+k,k*1.05,4.21,.93,1.34)
  door(cottage.front,1.04,'door',oak)
  sash(cottage.front,'front',-1.02,1.54,.92,1.5)
  stack(cottage.front,-1.23,8.02,-3.15,2,brown)
  sash(cottage.rear,'loft',0,4.17,.83,1.21)
  door(cottage.rear,.71,'yard',green)
  // Kerby's six houses (1884). A shared stack over each pair of
  // fireplaces, paired doorways alternating with the parlours.
  const f=plot(s,[-202.7,134.67],[-220.98,116.68]),w=f.w/6
  const {front,rear,ends}=range(f,'upper-2-7',7.33,7.25,2.82,red,upper,[-1,1])
  for(let i=0;i<6;i++){
    const x=w*(i-2.5),k=i%2?1:-1,u=x+k*.42
    sash(front,'parlour-'+i,u,1.47,.94,1.54)
    sash(front,'bed-'+i,u,4.34,.99,1.46)
    for(const y of [2.35,5.16])front.box(u,y,.034,1.2,.17,.129,brown)
    door(front,x-k*1.01,'entrance-'+i,[green,oak,'#732f29'][Math.floor(i/2)],.91,1.99,.246)
    const g=gablet(front,'gable-'+i,u,red,7.25)
    sash(g,'sash',0,7,.84,1.37)
    sash(rear,'back-'+i,-x,4.36,.89,1.34)
    sash(rear,'upper-'+i,-x,6.42,.79,.98)
    door(rear,-x+.85,'yard-'+i,oak,.88,1.92,0,'boarded')
    if(i%2){
      stack(front,x-w/2,10.1,-3.66,5,brown)
      pipe(front,x-w/2,7.15)
    }
    if(i===1||i===4)service(f,'upper-scullery-'+i,x+1.05,-7.33,2.06,3.26,2.53,brown,upper,-1)
  }
  for(const k of [-1,1])sash(ends[k],'attic',0,8.04,.85,1.16)
}

function oldRow(s){
  // Before Ashley's 1908 and 1909–12 rebuilding. Two high, shallow
  // bays divide the low ranges at the north end. The old entrances
  // under the dormers open through to small back courts.
  // A short return at no.8. The long tail on the 1900 plan belongs
  // to the innermost Kerby plot. Keep the little yard beside it clear.
  const run=plot(s,[-221.66,115.46],[-265.98,87.88])
  const frame=(a,b)=>{
    const f=face(run,(a+b-run.w)/2,0)
    f.w=b-a
    return f
  }
  const steep=frame(0,5.54)
  const eight=range(steep,'upper-8',3.71,5.39,2.15,lime,upper)
  door(eight.front,1.22,'door',green,.87,1.93,0,'boarded')
  for(const y of [1.3,3.98])sash(eight.front,'small-'+y,-1.08,y,1.04,1.13,3)
  dormer(eight.front,{x:-.21,y:5.59,z:-.228,pitch:4.3/3.71,opening:1.62,lift:1.08,rise:.84})
  door(eight.rear,-.79,'back',oak)
  stack(steep,1.53,7.46,-1.86,2,brown)
  path([run.survey(6.26-run.w/2,.34),run.survey(6.26-run.w/2,-5.79),[-226,118],[-228.14,122.13]],1.33)
  const p=courtSteps
  const flags=face(s.level(p.x,p.z),p.x,p.z,p.yaw)
  const top=p.top-flags.datum
  flags.box(0,top-.53,p.landing/2,p.width,1.06,p.landing,rubble)
  for(let j=0;j<p.count;j++){
    const z=-(j+.5)*p.tread,y=top-(j+1)*p.rise
    flags.box(0,y-.51,z,p.width,1.02,p.tread,rubble)
    flags.box(0,y-.042,z-.019,p.width,.084,p.tread+.039,stone)
  }
  const high=frame(6.99,12.36)
  const nine=range(high,'upper-9',7.17,8.38,2.47,brown,upper,[-1,1])
  const court=nine.ends[-1]
  for(const y of [3.21,6.25])sash(court,'stair-'+y,-2.27,y,.84,1.39,2,true)
  pipe(court,-3.43,8.21)
  for(const y of [4.05,6.96])for(const x of [-1.24,1.24])sash(nine.front,'room-'+x+'-'+y,x,y,1.02,1.51,2,true)
  sash(nine.front,'front',1.14,1.71,1.33,1.75)
  door(nine.front,-1.24,'house',green)
  for(const y of [4.1,6.89])sash(nine.rear,'room-'+y,-.87,y,1.07,1.51)
  door(nine.rear,.53,'yard',oak)
  stack(high,.96,10.76,-3.58,3,brown)
  service(high,'upper-stable',.31,-8.64,4.33,3.58,3.05,brown,upper,-1)
  // The upper light steps out over the lower frame. Glazing, casement
  // returns and sloping bay cap all stop clear of the shared opening.
  for(const [i,[a,b,h,wall]] of [[12.36,21.04,4.98,lime],[22.62,27.58,7.47,lime],
    [27.58,37.09,5.31,lime],[38.93,45.72,5.54,brown],[45.72,run.w,5.62,red]].entries()){
    const f=frame(a,b),d=i===1?6.38:6.1,r=i<3?2.68:1.94
    const {front,rear}=range(f,'upper-old-'+i,d,h,r,wall,upper)
    const half=f.w/2
    if(i<2){
      front.bay({id:'box-bay',x:i?0:-1.75,width:2.11,frontWidth:2.11,projection:.47,base:2.57,top:4.47,
        lights:3,columns:2,rows:3,joinery:'casement',returnLights:0,surround:wash,
        tiers:[{y:3.58,height:1.32}],brackets:true,
        roof:{rise:.26,y:4.54,out:.104,ridge:[[0,4.89,0]],colour:brownRoof}})
      if(i===1)sash(front,'attic',.26,6.12,1.24,1.51,3)
      else sash(front,'landing',2.35,3.65,1.21,1.42,3)
      door(front,half-1.02,'front',oak,.86,1.94,0,'boarded')
      sash(front,'window',i?-.84:-1.92,1.32,1.41,1.12,3)
    }else for(const k of [-1,1]){
      const x=k*half*.54
      door(front,x-k*.73,'entry-'+k,k<0?oak:green,.85,1.93,0,'boarded')
      sash(front,'light-'+k,x+k*.51,1.42,.94,1.28,3)
      sash(front,'room-'+k,x,3.97,.9,1.24,3)
      if(i===2)dormer(front,{x,z:-.294,y:h+.26,pitch:2*r/d,opening:1.86,lift:1.19,rise:.71})
    }
    pipe(front,-half+.12,h)
    door(rear,.93,'back',oak,.91,1.99,0,'boarded')
    sash(rear,'chamber',-.81,3.83,1.04,1.29)
    stack(front,i===1?1.14:0,h+r-.12,-d/2,i===2?3:2,brown)
  }
  // Stein's Yard survived until spring 1914. The two lower lights in
  // the water face are unequal. Only one chamber looks over the water.
  const back=plot(s,[-249.12,113.3],[-241.73,118.99])
  const pair=range(back,'stein',4.71,5.27,1.83,rubble,stein,[-1,1])
  for(const k of [-1,1]){
    pair.front.opening({kind:'casement',id:'low-'+k,x:k*2.1,y:1.44,width:k<0?.99:1.16,height:1.1,lights:2,rows:3})
    door(pair.rear,k*2.11,'cottage-'+k,oak,.91,2,0,'boarded')
  }
  sash(pair.front,'chamber',1.98,4.02,.79,1.22,3)
  sash(pair.rear,'landing',-.53,3.91,.94,1.21)
  stack(pair.front,0,7.05,-2.36,2,brown)
  pipe(pair.front,.12,5.17)
  parcel([[-250.38,111.26],[-244.7,102.3],[-228.69,113.81],[-235.69,122.33]],
    {height:0,priority:18,colour:'#92816d'})
}

// The old Nag's Head faced Middle Fisher Row. Three irregular sash
// axes and two adjacent ground entries show on the road return in
// 1913. Retain the projecting storeys and featureless west gable.
function nagsHead(s){
  const f=plot(s,[-181.64,167.39],[-195.06,171.37]),h=8.79,d=7.52
  const {front,rear,ends,model}=range(f,'nags-head',d,h,3.16,lime,nag,[-1,1],
    'Fisher Row entrance joinery, sign, stabling plan, heights and paint inferred. Rebuilt facing Hythe in 1939.')
  const over=model.elevation('jetty',face(front,0,.31),{base:2.74,top:h,skin:true})
  front.box(0,2.76,.153,f.w,.26,.35,oak)
  front.box(0,h-.058,.189,f.w,.124,.41,slate)
  for(const k of [-1,1])front.box(k*(f.w/2-.05),5.751,.08,.11,5.94,.28,lime)
  for(const [i,x] of [-5.32,1.41,4.38].entries()){
    sash(front,'street-'+i,x,1.49,1.08,1.5,3)
    sash(over,'street-'+i,x,4.37,1.16,1.71,3)
    sash(over,'attic-'+i,x,7.27,1.04,1.39,3)
    sash(rear,'court-'+i,-x,4.4,1.03,1.43,3)
    sash(rear,'roof-'+i,-x,7.32,.96,1.17,3)
  }
  for(let j=0;j<12;j++){
    const x=f.w*((j+.5)/12-.5)
    front.beam(x,2.31,.012,x,2.69,.292,.117,oak)
  }
  for(const x of [-2.77,-1.48])door(front,x,'street-door-'+x,oak,.9,1.97,0,'boarded')
  const bar=ends[-1]
  for(const x of [-2.42,2.42]){
    sash(bar,'lower-'+x,x,1.5,1.46,1.56,3)
    sash(bar,'upper-'+x,x,4.42,1.05,1.54,3)
  }
  sash(bar,'loft',0,7.23,1.08,1.52,3)
  door(bar,0,'tap',green,1.16,2.18,.34)
  bar.box(0,3.02,.092,7.22,.64,.16,green)
  bar.sign('NAG’S HEAD',0,3.03,.181,6.49,.541,green,wash)
  pipe(bar,-3.48,8.66)
  door(rear,-1.04,'stable-yard',oak,1.02,2.09,0,'boarded')
  stack(front,3.76,11.86,-3.76,4,brown)
  // Roadside pent roof under the tall west gable.
  const lean=plot(s,[-195.06,171.37],[-199.49,172.68])
  const shed=range(lean,'nag-shed',4.7,2.42,1.37,brown,nag)
  door(shed.front,.32,'store',oak,1.21,2.02,0,'boarded')
  service(f,'nag-stable',3.62,-7.52,4.86,6.85,3.47,rubble,nag,-1)
  const wing=face(f,-4.55,-7.52)
  wing.w=4.86
  const back=range(wing,'nag-wing',5.93,5.12,2.11,lime,nag,[-1])
  for(const k of [-1,1])sash(back.ends[-1],'east-'+k,k*1.44,3.82,1.05,1.34,3)
  door(back.ends[-1],0,'tap-room',oak)
  sash(back.rear,'bed',.17,3.88,.97,1.12,3)
  fence(s,f.survey(-2.03,-13.4),f.survey(.98,-13.4),1.79,rubble)
}

function middleRow(s){
  const run=plot(s,[-162.99,223.81],[-176.4,181.48])
  function frame(a,b){
    const f=face(run,(a+b-run.w)/2,0)
    f.w=b-a
    return f
  }
  // POX0102671 looking south. Low hip against Pacey's, a lower
  // cottage row, two narrow dormers, then two deep jettied gables.
  const groups=[[0,7.52,4.91,5.71,2.08],[7.52,22.9,6.35,5.65,2.3],
    [24.13,32.56,5.41,5.96,2.49],[32.56,41.51,5.48,6.31,2.73],[41.51,run.w,5.04,5.87,2.49]]
  for(const [i,[a,b,h,d,r]] of groups.entries()){
    const f=frame(a,b),n=[2,4,2,2,1][i],w=f.w/n
    const {front,rear,right,left}=range(f,'middle-'+i,d,h,r,lime,middle,i?undefined:'hip')
    const over=i===3?front.elevation('jetty',face(front,0,.38),{width:f.w,base:2.28,top:h,wall:lime,skin:true}):front
    if(over!==front){
      front.box(0,2.3,.182,f.w,.16,.465,oak)
      for(const k of [-1,1])front.box(k*(f.w/2-.078),3.85,.168,.157,3.23,.361,lime)
    }
    for(let j=0;j<n;j++){
      const k=j%2?-1:1,x=(j+.5)*w-f.w/2
      door(front,x+k*.98,'door-'+j,oak,.84,1.93,0,'boarded')
      if(i===2||i===3)front.opening({kind:'casement',id:'kitchen-'+j,x:x-k*.79,
        y:1.43,width:1.42,height:1.07,lights:3,rows:3})
      else sash(front,'kitchen-'+j,x-k*.73,1.5,.97,1.39,3)
      sash(over,'room-'+j,x+(i>1?0:-k*.45),h-(i===3?1.78:1.37),1,1.28,3)
      if(i===2)dormer(front,{x,z:-.334,y:h+.28,pitch:2*r/d,opening:2.13,lift:1.35,rise:.91})
      if(i===3){
        const g=crossGable(over,'attic-'+j,{x,width:w-.4,eaves:h,rise:1.58,base:h-1.11,
          z:.028,depth:2.56,wall:lime,cover:brownRoof,coping:oak})
        g.opening({kind:'casement',id:'pair',x:0,y:h+.01,width:1.32,height:1.18,lights:2,rows:3})
        g.box(0,h-1.06,-.051,w-.4,.145,.23,oak)
      }
      door(rear,-x-.83,'back-'+j,oak,.86,1.95,0,'boarded')
      sash(rear,'yard-'+j,-x+.81,h-1.32,.89,1.29)
      if(j%2===0)stack(f,x+w*.37,h+r-.12,-d/2,3,brown)
    }
    if(!i){
      sash(left,'return',-.42,3.47,.93,1.17,3)
      pipe(right,2.26,4.8)
    }
    pipe(front,-f.w/2+.11,h-.11)
  }
  for(const [j,u] of [9.15,19.34,28.12].entries()){
    const p=frame(u-1.41,u+1.41)
    service(p,'middle-yard-'+j,0,-6.27,2.82,3.56,2.53,j===2?red:rubble,middle)
  }
  for(const u of [11.25,15.29,24.21,32.51]){
    const p=frame(u-.15,u+.15)
    fence(s,p.survey(0,-6.41),p.survey(0,-10.07),1.14,rubble)
  }
}

// Little Hythe crosses the backwater independently of the two large
// bridges. Follow the shallow Bookbinders' Stream through the garden
// plots. As in the continuation below Park End its narrow surface
// follows the terrain. Stop at the brick abutments on both pavements.
function backwater(s){
  const vertices=[]
  const bank=(p,q,width,offset)=>{
    const yaw=Math.atan2(p[1]-q[1],q[0]-p[0])
    const f=face(s,(p[0]+q[0])/2,(p[1]+q[1])/2,yaw)
    const length=Math.hypot(q[0]-p[0],q[1]-p[1])
    f.block(0,0,length,width)
    for(const k of [-1,1]){
      const z=k*width/2
      f.box(0,.03,z,length+.58,.675,.37,rubble)
      f.box(0,.427,z,length+.29,.126,.39,stone)
      if(offset)f.beam(-length/2,.21,z-.23*k,length/2,.21,z-.23*k,.173,oak)
    }
  }
  function course(points,width){
    let previous
    const normal=([x,z],[X,Z])=>Math.atan2(Z-z,X-x)
    for(const [i,p] of points.entries()){
      const q=points[i-1],r=points[i+1]
      const a=q?normal(q,p):normal(p,r),b=r?normal(p,r):a
      const angle=(a+b)/2,w=width*.5/Math.cos((a-b)/2)
      const edge=[-1,1].map(k=>[p[0]-k*w*Math.sin(angle),.092,p[1]+k*w*Math.cos(angle)])
      if(q){
        const n=Math.ceil(Math.hypot(p[0]-q[0],p[1]-q[1])/1.81)
        let [u,v]=previous
        for(let j=1;j<=n;j++){
          const [a,b]=edge.map((end,m)=>end.map((v,k)=>previous[m][k]+(v-previous[m][k])*j/n))
          vertices.push(...u,...v,...a,...a,...v,...b)
          u=a;v=b
        }
        bank(q,p,width,i%2)
      }
      previous=edge
    }
  }
  course([[-286.5,73.9],[-289.7,82.2],[-286.2,94.08],[-275.73,98.58],
    [-259.6,108.68],[-246.44,119.91],[-227.56,137.76],[-216.43,151.77],[-211.35,161.32]],4.37)
  course([[-205.26,175.69],[-198.16,187],[-186.36,201.72],[-181.9,210],[-181.11,216.77]],4.78)
  const river=new BufferGeometry()
  river.setAttribute('position',new Float32BufferAttribute(vertices,3))
  river.computeVertexNormals()
  s.add(new Mesh(river,new MeshLambertMaterial({color:'#415953',side:DoubleSide})))
  // A solid parapet is visible behind Middle Fisher Row in POX0144933.
  for(const [a,b] of [[[-214.78,162.74],[-208.6,160.42]],[[-208.42,176.8],[-201.88,174.45]]]){
    const f=plot(s,a,b)
    f.box(0,.32,0,f.w,1.53,.443,red)
    f.box(0,1.14,0,f.w+.08,.167,.55,stone)
    for(const k of [-1,1])f.box(k*f.w/2,.52,0,.68,1.61,.66,brown)
    f.obstacle(0,0,f.w,.49)
  }
  for(const [x,z,h] of [[-282.3,91.2,8],[-268.59,106.14,11],[-254.37,108.04,7],
    [-234.85,126.14,6],[-209.02,180.44,9],[-198.5,193.34,12],[-186.4,207.62,9]])tree(s,x,z,h,1897)
}

export function fisher(s){
  kerby(s)
  oldRow(s)
  nagsHead(s)
  middleRow(s)
  backwater(s)
}
