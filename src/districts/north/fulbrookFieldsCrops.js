import {Color} from 'three'
import {groundLevel,run} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {parcel,surface,path} from '../../landscape/cover.js'
import {current} from '../../landscape/v2/season.js'
import {random} from '../../landscape/v2/wood.js'

// OS 25-inch SP2412, 2512 and 2613. Kelly's Oxfordshire p.96 gives
// cereals and field roots for the parish. Crop, direction and state at
// each headland are choices. Leave stone and short grass on the turn.
// The low-resolution surface controls the moving near-eye growth too.
const {grain,growth}=current
const crops={
  corn:[grain>.6?'#b4a65e':'#879546',.09+.68*grain,grain>.6?'#aa994e':'#788c44',.08+.55*grain,3.4],
  oats:[grain>.6?'#a6a354':'#839343',.10+.59*grain,grain>.6?'#acaa57':'#8c994e',.12+.66*grain,4.1],
  roots:['#817949',.12*growth,'#67783d',.23*growth,2.38],
  hay:['#a59e58',.41*growth,'#9c9b4e',.33*growth,7.25]
}
const turf={colour:'#868d4b',height:.165*growth,priority:2}
const turn={colour:'#968a56',height:.093*growth,priority:2}

// Follow the survey bearing of a long side. End rows against a
// continuous headland even at the oblique corner of a tapered field.
export function cultivated(points,edge,kind='corn',head=4.3){
  const [colour,height,tint,h,pitch]=crops[kind]
  const [a,b]=points[edge],[x,z]=points[(edge+1)%points.length]
  const angle=Math.atan2(z-b,x-a),c=Math.cos(angle),s=Math.sin(angle)
  const u=points.map(([X,Z])=>(X-a)*c+(Z-b)*s),v=points.map(([X,Z])=>(Z-b)*c-(X-a)*s)
  const e=points.map(p=>p[0]),n=points.map(p=>p[1])
  const bounds=[Math.min(...e),Math.min(...n),Math.max(...e),Math.max(...n)]
  const lo=Math.min(...u)-1,hi=Math.max(...u)+1,start=Math.min(...v),end=Math.max(...v)
  function clipped(g){
    g.beginPath()
    for(const p of points)g.lineTo(...p)
    g.closePath()
    g.clip()
  }
  parcel(points,{colour,height,priority:1})
  surface(bounds,{colour:tint,height:h,priority:1},g=>{
    clipped(g)
    g.translate(a,b)
    g.rotate(angle)
    const rand=random(a*701+z*346)
    for(let d=start;d<end;d+=pitch){
      g.beginPath()
      g.lineWidth=pitch*(.32+.21*rand())
      g.moveTo(lo,d)
      g.quadraticCurveTo(.47*(lo+hi),d+.14*rand()+.19,hi,d+.23*rand())
      g.stroke()
    }
  })
  surface(bounds,kind==='hay'?turf:turn,g=>{
    clipped(g)
    g.lineWidth=2*head
    g.stroke()
  })
}

// The OS gives the access ways, not the allotment divisions. Take
// successive runs off the track. Stop short rows independently on the
// sloping limit, and leave some beds between sowings.
const soil={colour:'#927051',height:0,priority:4}
const low={colour:'#758342',height:.17*growth,priority:5}
const high={colour:'#667738',height:.34*growth,priority:5}
const bedEdge={colour:'#a18d69',height:.022,priority:4}
const blade=['#5b7035','#718344','#889957','#536634'].map(c=>new Color(c))
const bank=['#7b6547','#866446','#927151','#a3815c'].map(c=>new Color(c))
const stake='#877359'

function beanRow(f,x,length,rand){
  const draw=mouldings(f,48)
  for(let i=0;i<length;i+=1.79){
    const u=x+i,y=groundLevel(f,u,0)
    for(const side of [-1,1]){
      f.beam(u,y-.085,.33*side,u+.12,y+1.57,-.083*side,.034,stake)
      const rise=(.72+rand()*.81)*growth
      const vine=t=>[u+.11*t+.034*Math.cos(16*t),y+t,side*(.31-.248*t)+.034*Math.sin(16*t)]
      for(let t=.04;t<rise;t+=.139){
        const p=vine(t),q=vine(t+.139),d=.073+.062*rand()
        draw(blade[1],p,[p[0]-.02,p[1],p[2]],q,[q[0]+.018,q[1],q[2]])
        const [a,b,c]=q,angle=2.42*t*7.2
        for(let j=-1;j<=1;j++){
          const dx=d*Math.cos(angle+j),dz=d*Math.sin(angle+j)
          draw(blade[1+j],q,[a+dx-.36*dz,b+.063,c+dz+.36*dx],
            [a+1.73*dx,b+.01,c+1.73*dz],[a+dx+.37*dz,b+.06,c+dz-.37*dx])
        }
      }
    }
    if(i>0)f.beam(u-1.67,groundLevel(f,u-1.79,0)+1.29,0,u+.12,y+1.29,0,.04,stake)
  }
}

// Creased rosettes in one close geometry batch. Carry separate
// leaves along the worked borders where the track passes.
function rosettes(f,z,x,d,rand){
  const draw=mouldings(f,48)
  for(let u=x;u<x+d;u+=.42+.14*rand()){
    const a=u+.1*rand(),b=z+.14*rand()-.07,h=groundLevel(f,a,b)
    const size=(.12+.115*rand())*growth
    for(let j=0;j<7;j++){
      const angle=j*2.4+a,r=size*(1.12-.082*j)
      const dx=r*Math.cos(angle),dz=r*Math.sin(angle)
      const v=size*(.74+j*.096)
      const heel=[a,h-.018,b],tip=[a+dx,h+.74*v,b+dz]
      const fold=[a+.54*dx,h+v*.76,b+.54*dz]
      for(const k of [-1,1]){
        const p=[a+.68*dx+.29*k*dz,h+.92*v,b+.68*dz-.29*k*dx]
        draw(blade[(j+k+4)%4],heel,p,tip,fold)
      }
    }
  }
}

// Broken ridges between the planted lines. Drop both ends back into
// the bed so the spade path has a continuous tread across the furrows.
function ridge(f,z,x,d,r){
  const draw=mouldings(f,90),n=Math.ceil(d/1.32)
  let left,top,right
  for(let j=0;j<=n;j++){
    const u=x+d*j/n,h=j===0||j===n?-.027:.088+.07*r()
    const p=[u,groundLevel(f,u,z-.19)-.029,z-.19]
    const q=[u,groundLevel(f,u,z)+h,z+.058*r()]
    const t=[u,groundLevel(f,u,z+.19)-.029,z+.19]
    if(j){
      draw(bank[Math.floor(r()*3)],left,p,q,top)
      draw(bank[1+Math.floor(r()*3)],top,q,t,right)
    }
    left=p;top=q;right=t
  }
}

function gardenStrip(from,to,seed){
  const f=run(...from,...to),rand=random(Math.imul(seed,214013))
  const at=(x,z)=>f.point(x-f.w/2,z)
  for(let x=2.25;x<f.w-2;){
    const end=Math.min(f.w-1.3,x+6+16*rand())
    const p=[at(x,-3.41),at(end,-3.41),at(end,3.41),at(x,3.41)]
    parcel(p,soil)
    const space=rand()<.38?.72:1.05
    const offset=rand()*.31,empty=rand()<.155
    for(let z=-3+offset;z<3.12;z+=space){
      const left=x+.13+.39*rand(),length=end-left-.12-.37*rand()
      if(length<.54)continue
      if((x<3||empty&&x<22)&&z<2.4)ridge(f,z+.48*space,left-f.w/2,length,rand)
      if(empty)continue
      const cover=rand()<.46?low:high
      path([at(left,z),at(left+length,z)],space*.66,cover)
      if(x<3&&z<.6&&z>-1.6)rosettes(f,z,left-f.w/2,Math.min(length,7.2),rand)
    }
    if(x<3&&!empty&&seed%7===0&&end-x>8)beanRow(f,x-f.w/2+.6,7.2,rand)
    x=end+.53+rand()*.54
  }
  path([at(1.6,3.84),at(f.w,3.84)],.62,bedEdge)
}

function allotments(points,track,rows,seed){
  parcel(points,{colour:'#8a884e',height:.087*growth,priority:3})
  const [a,b]=track[0],[x,z]=track[1]
  const n=Math.floor(Math.hypot(x-a,z-b)/8)
  // Rows change length as the outer boundary turns away from the
  // ride. Survey both outside limits, with an extra station at a bend.
  for(let j=0;j<n;j++){
    const t=(j+.5)/n,A=a+(x-a)*t,B=b+(z-b)*t
    let k=1
    while(t>rows[k][0])k++
    const r=rows[k-1],s=rows[k],q=(t-r[0])/(s[0]-r[0])
    for(const i of [1,3]){
      const end=[r[i]+q*(s[i]-r[i]),r[i+1]+q*(s[i+1]-r[i+1])]
      if(Math.hypot(A-end[0],B-end[1])>6)gardenStrip([A,B],end,seed+2*j+i)
    }
  }
  path(track,3.37,{colour:'#828944',height:.075,priority:9})
  path(track,1.84,{colour:'#a89572',height:0,priority:10})
}

export function gardenGround(){
  // 148 on the western rise. A cross way above the strips turns west
  // before it reaches the boundary with 149.
  allotments([[-26264,-6418],[-26112,-6394],[-26116,-6351],[-26115,-6286],
    [-26101,-6159],[-26257,-6180],[-26329,-6199]],
    [[-26185,-6399],[-26254,-6176]],
    [[0,-26263,-6411,-26115,-6387],[.27,-26282,-6352,-26119,-6327],
      [.56,-26301,-6292,-26113,-6263],[1,-26327,-6205,-26101,-6164]],148)
  // 89 by the school, on the other side of the village. The OS join
  // lies within the grounds. Don't draw a division at the sheet edge.
  allotments([[-24963,-6531],[-24730,-6615],[-24713,-6469],[-24816,-6487],
    [-24873,-6493],[-24963,-6486]],[[-24827,-6587],[-24820,-6484]],
    [[0,-24958,-6533,-24733,-6611],[.52,-24959,-6513,-24727,-6540],
      [1,-24956,-6489,-24719,-6474]],89)
  // 93, 92. A second set of gardens descends south from the road.
  // Keep the entrance from the high road clear to the last strip.
  allotments([[-24997,-6451],[-24991,-6467],[-24866,-6470],[-24865,-6376],
    [-24999,-6380]],[[-24906,-6472],[-24910,-6378]],
    [[0,-24989,-6464,-24867,-6469],[.21,-24995,-6450,-24868,-6455],
      [1,-24995,-6384,-24868,-6380]],93)
}
