import {Color} from 'three'
import {material} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {run,groundLevel,sides} from '../../architecture/range.js'
import {site} from '../../core/site.js'
import {oval,path,parcel} from '../../landscape/cover.js'
import {current} from '../../landscape/v2/season.js'
import {random} from '../../landscape/v2/wood.js'
import {villageHedge} from './duckHedges.js'

// West Oxfordshire Landscape Assessment (1998), character area 8
// pp.52–53 and Burford A p.84. Habitat analogue only. Read the long
// bare high divisions as stone, the close-set pasture lines as thorn,
// with occasional ash standards west of Westhall Hill. Gate positions
// and condition of the stone are inferred from access and topography.
const rubble=material('rubble','#ac9f82'),cap=material('rubble','#c2b69a')
const edge={colour:'#808547',height:.28*current.growth,priority:4}
const tones=['#b9aa8e','#af9f7e','#c7ba9d','#c2b495'].map(x=>new Color(x))

// Quarried ledges on edge. Resolve the face and high points in shared
// close cells, keep a continuous low cap when viewed across a field.
export function fieldWall(points,h=1.04){
  path(points,1.56,edge)
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i]),n=Math.ceil(f.w/3.1)
    const rand=random(Math.imul(points[i][0],4347)+points[i][1])
    f.obstacle(0,0,f.w,.43)
    let last=groundLevel(f,-f.w/2,0)
    for(let j=0;j<n;j++){
      const d=f.w/n,u=d*j-f.w/2,v=u+d,x=(u+v)/2
      const next=groundLevel(f,v,0),y=h+(next+last)*.5
      const slope=Math.atan2(next-last,d),w=Math.hypot(next-last,d)
      f.box(x,y-h*.5-.209,0,w+.078,h+.24,.418,rubble,0,slope)
      f.box(x,y-.069,0,w+.035,.139,.351,cap,0,slope)
      const sec=site(0,0,...f.point(x,0),-f.yaw)
      const draw=mouldings(sec,48),count=Math.round(d/.29)
      const station=a=>y+f.datum-sec.datum+a*(next-last)/d
      for(let k=0;k<count;k++){
        const l=d*(k/count-.5),r=l+d/count-.012,rise=.067*rand()+.026
        const tone=tones[Math.floor(4*rand())]
        const heel=(x,s)=>[x,station(x)-.14,.19*s]
        const top=(x,s)=>[x+.022,station(x)+rise,.168*s]
        draw(tone,top(l,-1),top(l,1),top(r,1),top(r,-1))
        for(const s of sides)draw(tone,heel(l,s),heel(r,s),top(r,s),top(l,s))
      }
      last=next
    }
  }
}

export function quick(points,h=1.1,w=1.03){
  path(points,w+1.2,edge)
  villageHedge(points,h,w)
}

// Irregular, well separated clumps. A few seedheads stand above the
// crop or the short turf. Keep the stems and folded flags in one draw
// within each close cell. Use long bending blades at the wet margins.
const grass=['#7f813b','#989844','#78893f','#9b9553'].map(c=>new Color(c))
const rush=['#576332','#758341','#647438','#718545'].map(c=>new Color(c))
const seedhead=new Color('#bcb482'),flower=new Color('#e5dfbd')
export function clumps(from,to,kind='verge'){
  const f=run(...from,...to),r=random(Math.imul(from[0],73856093)^from[1])
  const wet=kind==='rush',grain=kind==='corn'
  const palette=wet?rush:grass
  const season=grain?current.grain:current.growth
  if(season<.1)return
  for(let d=.15;d<f.w;d+=grain?.34+r()*.42:1.24+r()*3.23){
    const b=(r()-.5)*(wet?1.52:.83)
    const foot=site(0,0,...f.point(d-f.w/2,b))
    const draw=mouldings(foot,48)
    const h=(grain?.91:wet?.74:.48)*season*(.76+.41*r())
    const count=wet?22:grain?11:8
    for(let j=0;j<count;j++){
      const t=j*2.4,c=Math.cos(t),s=Math.sin(t),x=c*r()*.32,z=s*r()*.29
      const y=groundLevel(foot,x,z),height=h*(.61+.47*r()),bend=wet?.27:grain?.065:.14
      const colour=palette[j%4],w=wet?.021:.013
      const p=(u,v)=>[x+c*bend*u*u-s*v,y-.032+height*u,z+s*bend*u*u+c*v]
      draw(colour,p(0,-w),p(0,w),p(.59,w*.63),p(.59,-w*.63))
      draw(colour,p(.59,-w*.63),p(.59,w*.63),p(1,0))
      if(grain){
        draw(seedhead,p(.87,-.017),p(1,.019),p(1.09,.005),p(.96,-.023))
        draw(colour,p(.36,0),p(.61,-.062),p(.65,-.225),p(.54,-.105))
      }else if(!wet&&j===0&&r()<current.bloom*.52){
        for(let k=0;k<6;k++){
          const tip=p(1,0),a=k*1.0472
          draw(flower,tip,[tip[0]+Math.cos(a)*.046,tip[1]+.024,tip[2]+Math.sin(a)*.046],
            [tip[0]+Math.cos(a+1)*.046,tip[1]+.016,tip[2]+Math.sin(a+1)*.046])
        }
      }
    }
  }
}

// SP2412, 159 Watercress Beds, below the quarry. There is a sharp
// cross-fall even on the 4 m ground grid. Keep the wet run narrow,
// at the foot of the slope. The breaks for cutting and the short
// timber checks are choices. No separate level or excavation.
const damp={colour:'#677d47',height:.34*current.growth,priority:3}
const loam={colour:'#71684c',height:.056,priority:5}
const runnel={colour:'#425349',height:0,priority:6}
const leaves=['#417445','#62883c','#567e3f','#668f43'].map(c=>new Color(c))
const banks=['#695538','#66593d','#83724e','#867b53'].map(c=>new Color(c))

function cressBed(p,q){
  const f=run(...p,...q),r=random(p[0]*35+p[1]),draw=mouldings(f,48)
  // A narrow lip of trampled soil on each side of the cut. Bring its
  // crest down at the transverse check for access with the knife.
  const n=Math.ceil(f.w/.72)
  for(const side of sides){
    let prev
    for(let i=0;i<=n;i++){
      const x=f.w*(i/n-.5),h=i===0||i===n?.026:.11+r()*.119
      const point=(u,v)=>[x,groundLevel(f,x,u*side)+v,u*side]
      const z=.897+.102*Math.sin(x*2.34)
      const row=[point(z-.27,-.029),point(z,h),point(z+.21,.93*h),point(z+.65,-.031)]
      if(prev)for(let k=0;k<3;k++)draw(banks[k+Math.floor(2*r())],prev[k],row[k],row[k+1],prev[k+1])
      prev=row
    }
  }
  for(let x=-f.w/2+.6;x<f.w/2-.5;x+=.22+.24*r()){
    if(Math.cos(x*.84)+.4*r()<-.59)continue
    const offset=.26*Math.sin(x*1.46)
    for(let j=0;j<8;j++){
      const z=offset+.91*r()-.455,y=groundLevel(f,x,z)
      const u=x+r()*.23,v=z+.24*r()-.12,h=y+(.075+.12*r())*current.growth
      draw(leaves[0],[x-.017,y-.025,z],[x+.017,y-.025,z],[u,h,v])
      for(const k of sides){
        const dx=k*.076*Math.cos(j+x),dz=k*.076*Math.sin(j+x)
        draw(leaves[1+j%3],[u,h-.02,v],[u+dx-dz*.72,h,v+dz+dx*.72],
          [u+1.74*dx,h+.014,v+1.74*dz],[u+dx+dz*.72,h+.018,v+dz-dx*.72])
      }
    }
  }
  for(const s of sides){
    f.box(-f.w/2,groundLevel(f,-f.w/2,.86*s)+.12,.86*s,.117,.59,.13,'#604d36')
  }
  f.box(-f.w/2,groundLevel(f,-f.w/2,0)+.043,0,.067,.203,1.83,'#78664d')
}

export function cressBeds(){
  const bed=[[-26628,-6332],[-26612,-6327],[-26593,-6320],[-26574,-6314],
    [-26554,-6308],[-26537,-6303],[-26509,-6297]]
  parcel([[-26630,-6371],[-26502,-6321],[-26510,-6295],[-26630,-6334]],damp)
  path([[-26700,-6326],[-26684,-6327],[-26631,-6338],bed[0]],2.35,loam)
  path([[-26700,-6326],[-26684,-6327],[-26631,-6338],bed[0]],1.26,runnel)
  path(bed,4.76,loam)
  path(bed,2.32,runnel)
  path(bed,.84,{colour:'#528039',height:.12*current.growth,priority:7})
  for(let j=1;j<bed.length;j++)cressBed(bed[j-1],bed[j])
  clumps([-26625,-6334],[-26580,-6319],'rush')
  clumps([-26579,-6313],[-26509,-6293],'rush')
  clumps([-26688,-6326],[-26639,-6336],'rush')
  oval(-26477,-6300,6.2,2.37,-.26,damp)
  path([bed.at(-1),[-26499,-6292],[-26477,-6287],[-26471,-6291],[-26476,-6301]],1.32,runnel)
  clumps([-26498,-6291],[-26475,-6286],'rush')
}

// North edge of 134a. The main spring run and race below the wood are
// in Swinbrook. The OS shows three short feeds ending in the hillside.
export function springHeads(){
  for(const [a,b,c,d] of [[-22971,-6361,-22971,-6348],[-22968,-6362,-22969,-6347],
    [-22939,-6363,-22946,-6341],[-22931,-6355,-22935,-6342]]){
    const p=[a,b],q=[c,d]
    path([p,q],4.2,damp)
    path([p,q],1.2,loam)
    path([p,q],.63,runnel)
    oval(a,b,.97,.83,0,runnel)
    clumps([a-1,b],[c-1,d],'rush')
  }
  path([[-23011,-6362],[-22998,-6357],[-22989,-6352]],8.7,damp)
  clumps([-23010,-6364],[-22990,-6356],'rush')
}
