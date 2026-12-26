// OCC valuation plan, 5 Oct 1910. The iron gate is off centre, in the
// recess behind the bowed screen. On the c.1910 postcard the matching
// two lamps are legible at the other end. Taunt (POX0091396) shows the
// arc on each gate and the axes crossed under the blades. Leaves folded
// inwards to admit visitors, the carriage gate opens on the east.
import {Color} from 'three'
import {retain} from '../../core/placement.js'
import {site} from '../../core/site.js'
import {building} from '../../architecture/building.js'
import {run,face,pi,sides,groundLevel} from '../../architecture/range.js'
import {carving} from '../../architecture/ornament/relief.js'
import {mouldings} from '../../architecture/nearby.js'
import {solidLoft} from '../../architecture/geometry/solids.js'
import {samples,sweep,sweepSections} from '../../architecture/geometry/surfaces.js'
import {wall,dress,coping,baseStone,iron,loop,masonry,drum} from './countyHallStone.js'

const reference='OCC October 1910 valuation survey, New Road postcard c.1910, Taunt POX0091396'
const east=[84.2,336.55],west=[43.41,310.48],outer=[88.18,338.96]
const gates=[[77.55,332.6],[73.21,330],[53.86,317.01],[49.62,314.36]]

export function fasces(s,x,z,h){
  const a=face(s,x,z),f=retain(a,'fasces')
  f.cyl(0,h+.07,0,.137,.227,.141,iron,10)
  for(let i=0;i<7;i++){
    const t=2*pi*i/7
    f.cyl(.068*Math.sin(t),h+.93,.068*Math.cos(t),.038,.042,1.647,iron,6)
  }
  for(const dy of [.185,.293,.781,1.066,1.524,1.742])f.cyl(0,h+dy,0,.123,.123,.064,iron,10)
  for(const k of sides){
    f.beam(k*.435,h+.542,.117,-k*.362,h+1.022,.117,.067,iron)
    f.cyl(k*.391,h+.995,.117,.055,.073,.069,iron,6)
    const blade=carving(a,{y:h+1.399,z:-.037,colour:iron})
    blade.slab([[.068,-.091],[.216,-.088],[.311,-.227],[.382,-.095],
      [.382,.109],[.311,.261],[.245,.102],[.081,.073]].map(([x,y])=>[x*k,y]),0,.074,.013)
    f.beam(0,h+1.531,0,.158*k,h+1.787,0,.041,iron)
  }
  a.cyl(0,h+2.109,0,.316,.196,.643,{gas:'#ffebbe'},6)
  for(let i=0;i<6;i++){
    const v=face(a,0,0,i*pi/3)
    retain(v,'lantern').beam(0,h+1.776,.197,0,h+2.437,.321,.031,iron)
  }
  f.cyl(0,h+1.778,0,.208,.17,.057,iron,6)
  f.cyl(0,h+2.445,0,.363,.344,.061,iron,6)
  f.cyl(0,h+2.55,0,.034,.363,.162,iron,6)
  f.ball(0,h+2.66,0,.054,.079,.054,iron)
}

function post([x,z],lamp){
  const a=site(0,0,x,z,.55-pi),h=lamp?2.01:4.93,r=lamp?.367:.847
  const b=building(a,{id:'county-hall/'+(lamp?'lamp-':'standard-')+x,
    width:2*r,depth:2*r,eaves:h,period:1907,wall,source:reference,
    outline:samples(12,t=>a.survey(r*Math.sin(t*2*pi),r*Math.cos(t*2*pi)),true)})
  b.elevation('road',face(a,0,r),{width:2*r})
  drum(a,-.64,h,r+.131,r)
  for(const [y,w,d] of [[.13,.137,.32],[h-.433,.069,.097],[h-.073,.132,.144],[h+.053,.109,.123]])
    a.cyl(0,y,0,r+w*.72,r+w,d,coping,24)
  a.obstacle(0,0,2*r+.144,2*r+.144)
  if(lamp){
    fasces(a,0,0,h+.108)
    return
  }
  for(let i=0;i<8;i++){
    const f=face(a,0,0,i*pi/4)
    f.box(0,h+.325,r-.117,.471,.461,.362,wall)
    f.box(0,h+.539,r-.117,.522,.104,.466,coping)
    if(i%2===0)loop(f,0,h-1.68,r+.037,.914)
  }
}

// Use one continuous swept masonry section through the bend. The crenels
// follow the tangent. The obstacle chords are wholly within the coping.
function screen(host,k,end){
  const q=host.survey(k*15.64,-.17),v=host.survey(k*15.84,7.24)
  const s=site(0,0,...q),h=4.362
  const point=t=>[0,1].map(i=>2*t*(1-t)*(v[i]-q[i])+t*t*(end[i]-q[i]))
  const path=samples(14,t=>[point(t)[0],0,point(t)[1]])
  const x=path.at(-1)[0],z=path.at(-1)[2]
  const {rows}=sweepSections(path,[[-.287,-1.46],[.287,-1.46],[.287,h],[-.287,h]])
  const side=i=>rows.map(row=>s.survey(row[i][0],row[i][2]))
  const model=building(s,{id:'county-hall/screen/'+(k<0?'east':'west'),period:1907,source:reference,
    width:Math.hypot(x,z),depth:.574,eaves:h,wall,
    outline:[...side(0),...side(1).reverse()]})
  model.part('battlements',{kind:'screen',x:x/2,y:h,z:z/2,width:Math.hypot(x,z),height:.61,depth:.574})
  masonry(s,solidLoft(rows))
  sweep(s,new Color(coping.tint),path,[[-.344,h-.249],[.344,h-.249],[.344,h-.066],
    [.298,h+.01],[-.298,h+.01],[-.344,h-.066]],{closed:true})
  for(let i=1;i<path.length;i++){
    const [x,,z]=path[i-1],[u,,v]=path[i],w=Math.hypot(u-x,v-z)
    const b=face(s,(x+u)/2,(z+v)/2,Math.atan2(z-v,u-x))
    b.obstacle(0,0,w+.034,.56)
    b.box(0,h+.248,0,w*.55,.527,.456,wall)
    b.box(0,h+.521,0,w*.55+.072,.102,.572,coping)
    for(const d of sides)retain(b,'screen-corbels').box(0,h-.36,.272*d,.162,.237,.158,dress)
  }
  // Back-project each chord into the court so the flags meet the curve.
  const edge=path.map(([x,,z])=>{
    const c=Math.cos(host.yaw),t=Math.sin(host.yaw)
    return [k*15.64+c*x-t*z,-.17+t*x+c*z]
  })
  return z=>{
    const j=edge.findIndex(p=>p[1]>=z)
    if(j<=0)return edge.at(-1)[0]
    const [x0,z0]=edge[j-1],[x1,z1]=edge[j]
    return x0+(x1-x0)*(z-z0)/(z1-z0)
  }
}

function rails(s,w,gate=false,low=0,high=0){
  const count=Math.round(w/.188),paint=retain(s,gate?'gate':'pikes')
  const base=gate?.158:.364
  const angle=Math.atan2(high-low,w),length=Math.hypot(w,high-low)
  const course=(y,H,d,c)=>s.box(0,y+(low+high)/2,0,length,H,d,c,0,angle)
  for(const y of [base,1.13,2.107])course(y,.054,.089,iron)
  for(let i=0;i<=count;i++){
    const x=w*(i/count-.5),upright=i===0||i===count||i%14===0
    const b=upright?.067:.029,fall=low+(high-low)*i/count
    paint.box(x,fall+(base+2.189)/2,0,b,2.189-base,b,iron)
    paint.cyl(x,fall+2.271,0,.003,upright?.088:.062,.207,iron,4)
  }
  if(gate){
    s.beam(-w/2,.693,.011,w/2,.693,.011,.064,iron)
    sweep(s,new Color(iron),samples(15,t=>[w*(t-.5),.694+1.396*Math.sqrt(t*(2-t)),.036]),
      [[-.031,-.042],[.031,-.042],[.031,.042],[-.031,.042]],{up:[0,0,1],closed:true})
  }else{
    course(-.295,1.158,.413,baseStone)
    course(.289,.115,.461,coping)
  }
  s.obstacle(0,0,w,gate?.126:.414)
}

function boundary(id,p,q,depth,eaves){
  const b=run(...p,...q),w=b.w
  const model=building(b,{id:'county-hall/'+id,period:1907,wall,source:reference,width:w,depth,eaves,
    outline:[[-w,depth],[w,depth],[w,-depth],[-w,-depth]].map(([x,z])=>b.survey(x/2,z/2))})
  return model.elevation('road',b)
}

function screenBay(p,q,left,right){
  const b=boundary('rails/'+p[0],p,q,.414,2.38),width=b.w-left-right,n=Math.ceil(width/5.5)
  for(let i=0;i<n;i++){
    const x=-b.w/2+left+(i+.5)*width/n
    rails(face(b,x,0),width/n,false,groundLevel(b,x-width/n/2,0),groundLevel(b,x+width/n/2,0))
  }
}

function gate(p,q,carriage=false){
  const b=boundary('gate/'+p[0],p,q,.172,carriage?3.77:2.38)
  const margin=carriage?.87:.478,w=b.w/2-margin
  b.part('opened-leaves',{kind:'gate',x:0,y:carriage?1.884:1.189,z:-w/2,width:2*w,height:carriage?3.77:2.38,depth:w})
  for(const k of sides){
    const leaf=face(b,k*w,-w/2,k*pi/2)
    if(!carriage)rails(leaf,w,true)
    else{
      // The broad studded timber leaf is open in both New Road plates.
      for(let j=0;j<8;j++){
        const x=w*(j-3.5)/8
        leaf.box(x,1.903,0,w/8-.01,3.746,.089,'#917652')
        for(const y of [.45,1.14,1.83,2.52,3.21])leaf.cyl(x,y,.061,.038,.038,.038,iron,6,0,pi/2)
      }
      for(const y of [.171,3.679])leaf.box(0,y,-.068,w,.139,.11,iron)
      leaf.beam(-w/2,.256,-.061,w/2,3.589,-.061,.098,'#725d49')
      leaf.obstacle(0,0,w,.207)
    }
  }
}

// Surface falls with the survey on both sides of the approach.
function flags(s,x0,x1,z0,z1){
  const draw=mouldings(s,380),shades=['#a79b85','#a49883','#aa9e87'].map(c=>new Color(c))
  const left=typeof x0==='function'?x0:()=>x0,right=typeof x1==='function'?x1:()=>x1
  const n=Math.ceil((right(z1)-left(z1))/1.067),m=Math.ceil((z1-z0)/.901)
  const p=(i,j)=>{
    const z=z0+j*(z1-z0)/m,x=left(z)+i*(right(z)-left(z))/n
    return [x,groundLevel(s,x,z)+.04,z]
  }
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)draw(shades[(i+j*2)%3],p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j))
}

export function enclosure(s){
  for(const p of [east,west,outer])post(p,false)
  for(const p of gates)post(p,true)
  const left=screen(s,-1,east),right=screen(s,1,west)
  gate(outer,east,true)
  gate(gates[0],gates[1])
  gate(gates[2],gates[3])
  screenBay(east,gates[0],.72,.39)
  screenBay(gates[1],gates[2],.39,.39)
  screenBay(gates[3],west,.39,.72)
  flags(s,left,-5.55,0,3.396)
  flags(s,5.55,right,0,3.396)
  flags(s,left,right,3.396,12.648)
  flags(s,-5.55,-3.12,1.098,3.396)
  flags(s,3.12,5.55,1.098,3.396)
  flags(s,-3.12,3.12,3.286,3.396)
  flags(s,-24.055,24.477,12.648,14.469)
  flags(s,-32.08,-13,-23.83,-21.237)
  flags(s,-25.861,-19.196,-21.237,-11.984)
  const a=boundary('carriage-wall',outer,[71.9,372.3],.286,1.93)
  for(let i=0;i<8;i++){
    const w=a.w/8,x=(i-3.5)*w,y=groundLevel(a,x,0)
    a.box(x,y+.458,0,w,2.868,.286,wall)
    a.box(x,y+1.93,0,w+.013,.12,.367,coping)
    a.obstacle(x,0,w,.286)
  }
}
