import {retain} from '../core/placement.js'
import {Color} from 'three'
import {jointedPassage} from '../architecture/masonry/jointedPassage.js'
import {arch,face,gradedSill,pediment,pi,run,sides} from '../architecture/range.js'
import {streetRange,stoneLight} from '../architecture/stoneRange.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {rosette} from '../architecture/ornament/relief.js'
import {ironwork} from '../architecture/railings.js'

// Taunt POX0098045, POX0098056 and POX0097990 (1885), Minn
// POX0109344 (1890s). The little gables over the downpipes are blind
// at the sides. The enriched double end predates the modern link.
const wall=material('ashlar','#c7b38f'),trim='#e0cba6',shade='#aa916d',pipe='#4b4940'
const cover=material('slate','#706b63'),stone=new Color(trim)
const record={period:1910,source:'OS 25-inch, POX0098045, POX0098056, POX0097990, POX0109344. POX0563743 and Earth for surviving south end.',
  inferred:'Rear lights, stack depths, crest profiles and stair pitch scaled from obliques.'}
const string=profile(-.018,0).projection(.096).ovolo(.062,.071).fillet(.035).projection(.04)
  .fillet(.065).weather(.18,.053).points
function mould(f,y,a=-f.w/2,b=f.w/2){
  course(f,stone,[[a,y,0],[b,y,0]],string)
}
function windows(f,id,x,y,n,height=1.92,step=.602){
  // Group the lights in pairs. Each pair shares a head and a transom.
  for(let j=0;j<n;j++){
    const u=x+(j-(n-1)/2)*(step*2+.162)
    stoneLight(f,id+'-'+j,u,y,step*2,height,2,1)
    for(const k of sides)arch(f,u+k*step/2,y+height/2-.196,step/2-.037,.138,.035,.054,trim)
  }
}
function finial(host,x,y,z,r){
  const g=retain(host,'jackson-crest')
  g.box(x,y+.08,z,r*1.6,.16,r*1.6,trim)
  g.cyl(x,y+.215,z,r*.54,r,.19,shade,8)
  g.ball(x,y+.279+r,z,r,r*1.27,r,trim)
  g.cyl(x,y+.271+r*2.8,z,.012,r*.33,r*1.68,shade,8)
}
// One cut silhouette, returned into the slope. The shoulders have a
// reverse curve before the square die and the little round shell.
function crown(host,y,w,h){
  const f=retain(host,'jackson-gable')
  const half=[[-.5,0],[-.5,.085],[-.438,.085],[-.399,.12],[-.374,.216],[-.329,.264],
    [-.297,.268],[-.297,.55],[-.266,.55],[-.232,.655],[-.183,.682],[-.183,.772]]
  const cap=Array.from({length:15},(_,i)=>[-.18*Math.cos(i*pi/14),.772+.228*Math.sin(i*pi/14)])
  const rim=[...half,...cap,...half.slice().reverse().map(([x,v])=>[-x,v])].map(([x,v])=>[w*x,y+h*v])
  const trace=stoneTrace(mouldings(f,1200))
  trace.plane(stone,.085,rim)
  trace.bevel(stone,rim,.085,rim,-.22)
  trace.plane(new Color(shade),-.22,rim.slice().reverse())
  function boss(x,v,r){
    const loop=radius=>Array.from({length:12},(_,j)=>[x+radius*Math.cos(j*pi/6),v+radius*Math.sin(j*pi/6)])
    trace.bevel(new Color(shade),loop(r),.081,loop(.73*r),.151)
    trace.plane(stone,.151,loop(.73*r))
  }
  const line=rim.map(([x,v])=>[x,v,.105])
  for(let i=1;i<line.length;i++)f.beam(...line[i-1],...line[i],.091,shade)
  for(const k of sides){
    const x=k*.283*w
    f.box(x,y+h*.29,.134,.115,h*.56,.164,trim)
    finial(f,x,y+h*.55,.07,.09)
    boss(k*w*.17,y+h*.317,.109)
  }
  f.box(0,y+h*.71,.1,.416*w,.1,.19,shade)
  for(let j=1;j<8;j++)f.beam(0,y+h*.772,.12,.17*w*Math.cos(j*pi/8),y+h*(.772+.204*Math.sin(j*pi/8)),.12,.033,trim)
  boss(0,y+h*.416,.17)
  f.ball(0,y+h*.416,.153,.107,.107,.061,trim)
  finial(f,0,y+h,0,.129)
}
function dormer(f,wings,id,x,w,z,base,grand=false,reverse=false){
  const h=grand?2.34:1.81,top=base+h,rise=grand?2.13:1.52
  const g=f.elevation(id,face(f,x,z),{width:w,base,top,skin:true,wall})
  stoneLight(g,'attic',0,base+h*.5,w*(grand?.605:.686),h-.32,grand?3:w>1.94?3:2,1)
  for(const k of sides){
    g.box(k*(w/2-.112),base+h/2,-(z+2.42)/2,.224,h,z+2.42,wall)
    g.box(k*(w*.39),base+h/2,.075,.156,h,.221,trim)
    g.box(k*w*.39,base+.11,.093,.243,.22,.29,shade)
  }
  mould(g,top-.064)
  crown(g,top+.048,w,rise)
  const depth=z+4.67
  wings.push({x:reverse?-x:x,z:reverse?-9.77+depth/2:z-depth/2,width:depth,depth:w-.13,y:top,rise:rise*.77,yaw:pi/2})
}
function doorcase(f,x,y){
  f.door({id:'entrance',x,width:1.4,height:2.35,sill:y,trim,paint:'#422e25',paired:true})
  for(const k of sides){
    const u=x+k*.884
    f.box(u,y+1.24,.116,.25,2.54,.34,wall)
    for(const v of [.2,2.29,2.51])f.box(u,y+v,.162,.386,.169,.417,trim)
    f.ball(x+k*.119,y+1.07,.018,.046,.053,.072,'#ad8954')
  }
  arch(f,x,y+2.27,.747,.226,.122,.139,trim)
  mould(f,y+2.585,x-1.16,x+1.16)
}
function roof(wings,stacks){
  return (f,{width,depth,eaves,rise})=>{
    wings.push({width:width+.18,depth:depth+.24,z:-depth/2,y:eaves,rise})
    stacks.forEach(x=>roofStack(f,{x,z:-depth/2,width:1.48,depth:.72,flues:3,base:eaves+1,
      shoulder:eaves+2.06,sill:eaves+3.31,top:eaves+rise+1.38,pots:false,colour:stone}))
  }
}
function finish(f,wings){
  roofPlanes(f,{wings,colour:cover,thickness:.087})
}
function drain(host,x,h){
  const f=retain(host,'jackson-drain')
  f.cyl(x,h/2,.196,.049,.061,h,pipe,8)
  f.box(x,h-.151,.159,.301,.259,.351,pipe)
  for(let i=1;i<h;i+=2)f.box(x,i,.139,.145,.083,.19,pipe)
}
function staircase(f,wings,x,i){
  const bay=facetedBay(f,face(f,x,0),{id:'stair-'+i,plan:[[-2.02,0],[-2.02,1.42],[2.02,1.42],[2.02,0]],
    base:-.8,top:9.56,wall})
  f.obstacle(x,.71,4.04,1.42)
  const p=bay.front
  doorcase(p,0,gradedSill(p,0,1.56))
  windows(p,'landing',0,3.99,1,1.38,.648)
  for(const k of [-1,0,1])p.cyl(k*.783,3.99,.123,.092,.126,1.56,trim,10)
  arch(p,0,4.91,.976,.314,.131,.116,trim)
  rosette(p,{y:5.059,size:.34,z:.097})
  windows(p,'study',0,6.999,2,1.97,.639)
  for(const y of [2.83,4.73,5.49,8.13])bay.band(y,stone,string)
  dormer(f,wings,'great-'+i,x,4.04,1.42,8.39,true)
}
function eastRange(){
  const wings=[],s=run(428.55,-41.35,440.43,8.81)
  const {front:f,rear,ends}=streetRange({...record,id:'trinity/jackson',wall,eaves:8.22,depth:9.52,
    roof:{cover,rise:4.91},gableEnds:sides},s,roof(wings,[-15.7,3.98,20.35]))
  // Three stairs. The first interval has six then eight lights,
  // the second inserts a narrow pair of rooms ahead of the eight.
  const stairs=[-23.66,-4.95,14.57]
  for(const [i,x] of stairs.entries())staircase(f,wings,x,i)
  for(const [i,[x,n]] of [[-18.49,3],[-12.05,4],[-1.24,1],[5.09,5],[18.21,1],[22.74,3]].entries()){
    windows(f,'lower-'+i,x,1.85,n,2.05)
    windows(f,'upper-'+i,x,4.89,n,1.61)
  }
  for(const [i,x] of [-21.04,-18.44,-13.41,-9.64,-7.61,-1.17,3.04,7.02,10.97,18.22,22.76].entries()){
    const small=[0,4,5,8,9].includes(i)
    dormer(f,wings,'gable-'+i,x,small?1.46:2.46,.072,6.36)
  }
  for(const y of [.52,3.01,6.03])mould(f,y)
  for(const x of [-15.69,.26,9.61,19.88])drain(f,x,8.19)
  for(const [i,x] of [-24,-20.81,-17.37,-14.19,-10.82,-7.72,-4.31,-1.2,2.41,5.74,8.88,12.62,15.75,19.02,22.76].entries()){
    for(const [j,y] of [1.88,4.89,7.11].entries())stoneLight(rear,'rear-'+i+'-'+j,x,y,1.37,j===2?1.32:1.65,2)
  }
  for(const y of [.53,3.02,6.01])mould(rear,y)
  for(const x of [-18.8,-6.08,6.78,19.97])drain(rear,x,8.19)
  // The end overlooking Kettell Hall, two carried bays and the
  // narrow stair lights. Left basement blank in the surviving view.
  const end=ends[1]
  for(const k of sides){
    const x=k*1.72-.64
    const bay=facetedBay(end,face(end,x,0),{id:'south-'+k,plan:[[-1.46,0],[-1.06,.631],[1.06,.631],[1.46,0]],
      base:1.94,top:7.83,wall,support:{strips:[[[1.37,.66,.14],[1.65,.86,.59],[1.88,1],[1.94,1]]]}})
    for(const p of bay.leaves)for(const [i,y] of [3.46,6.49].entries())stoneLight(p,'oriel-'+i,0,y,p.w-.26,1.94,p===bay.front?3:1)
    for(const y of [1.94,4.83,7.58])bay.band(y,stone,string)
    pediment(end,x,7.81,3.26,.98,trim)
    crown(face(end,x,.025),8.39,3.41,2.72)
    for(const y of [3.42,6.46])stoneLight(end,'slit-'+k+'-'+y,k*4.17,y,.37,.83,1,0)
  }
  windows(end,'basement',1.92,.81,2,1.12)
  for(const y of [1.79,4.83,7.6])mould(end,y)
  for(const y of [2.28,5.61,8.52])windows(ends[-1],'north-'+y,0,y,2,1.54)
  finish(f,wings)
}
function lodgings(){
  const wings=[],s=run(399.78,-40.23,419.42,-45.11)
  const {front:f,rear,ends}=streetRange({...record,id:'trinity/lodgings',depth:9.77,eaves:9.02,wall,
    roof:{cover,rise:4.52},gableEnds:sides},s,roof(wings,[-4.32,4.52]))
  for(const k of sides){
    const x=k*7.26
    const bay=facetedBay(f,face(f,x,0),{id:'wing-'+k,base:-.86,top:9.06,wall,
      plan:[[-2.73,0],[-1.84,1.61],[1.84,1.61],[2.73,0]]})
    f.obstacle(x,.78,4.49,1.56)
    for(const p of bay.leaves){
      const n=p===bay.front?4:2
      for(const [i,y] of [3.55,7.32].entries())stoneLight(p,'rooms-'+i,0,y,p.w-.79,2.56,n)
      if(n===4)windows(p,'cellar',0,.82,2,.75,.54)
    }
    for(const y of [1.43,5.24,8.77])bay.band(y,stone,string)
    dormer(f,wings,'wing-top-'+k,x,3.89,1.61,9.02,true)
    drain(f,k*4.35,9)
    const g=ends[k]
    for(const x of [-2.74,2.74])for(const y of [3.53,7.27])stoneLight(g,'side-'+x+'-'+y,x,y,1.36,2.1,2)
    for(const y of [1.43,5.24,8.77])mould(g,y)
  }
  for(const [i,x] of [-3.65,-1.73,.19,2.1,3.88].entries()){
    if(i!==3)stoneLight(f,'study-'+i,x,3.47,i%4===0?.65:1.26,2.22,i%4===0?1:2)
    stoneLight(f,'upper-'+i,x,7.26,i%4===0?.65:1.28,2.63,i%4===0?1:2)
  }
  for(const y of [1.43,5.24,8.77])mould(f,y)
  dormer(f,wings,'centre',0,5.06,.103,9.02,true)
  doorcase(f,2.1,1.79)
  pediment(f,2.1,4.62,2.57,.557)
  f.box(2.1,.78,.883,2.47,1.99,1.82,wall)
  f.block(2.1,.883,2.47,1.82)
  for(let i=0;i<10;i++){
    const y=1.75-i*.175,z=1.927+i*.284
    f.box(2.1,y/2-.307,z,1.84,y+.466,.284,wall)
    f.box(2.1,y-.037,z,1.92,.074,.337,trim)
    for(const k of sides)retain(f,'stair-balusters').cyl(2.1+k*.88,y+.38,z,.046,.085,.766,trim,8)
  }
  f.obstacle(2.1,3.206,1.87,2.84)
  for(const k of sides){
    f.beam(2.1+k*.88,2.61,1.78,2.1+k*.88,.897,4.6,.139,stone)
    f.box(2.1+k*.88,.463,4.62,.265,1.02,.265,wall)
    finial(f,2.1+k*.88,1,4.62,.14)
    f.box(2.1+k*.954,2.19,.89,.175,.92,1.81,wall)
  }
  for(const [i,x] of [-8.53,-5.63,-2.99,0,3.12,5.84,8.62].entries()){
    windows(rear,'bed-'+i,x,7.24,1,2.36)
    if(i===3)doorcase(rear,x,.14)
    else windows(rear,'parlour-'+i,x,3.41,1,2.19)
    if(i%2===1)dormer(rear,wings,'roof-'+i,x,2.36,0,9.02,false,true)
  }
  for(const y of [1.43,5.24,8.77])mould(rear,y)
  finish(f,wings)
}
export function jackson(){
  lodgings()
  eastRange()
  const a=run(419.42,-45.11,428.55,-41.35)
  const b=building(a,{...record,id:'trinity/garden-arch',width:a.w,depth:.68,eaves:5.27,wall})
  jointedPassage(b,a,{id:'arch',wall,depth:.68,eaves:5.27,width:4.06,spring:2.64,rise:2.03,ring:{band:.28,depth:.33,base:-.42,rows:8}})
  for(const g of [a,face(a,0,-.68,pi)]){
    mould(g,5.16,-a.w/2,a.w/2)
    for(const k of sides){
      g.box(k*2.64,2.66,.074,.46,5.48,.262,wall)
      g.cyl(k*1.91,4.51,.114,.292,.292,.139,shade,20,0,pi/2)
      rosette(g,{x:k*1.91,y:4.51,z:.19,size:.483})
    }
  }
  for(const x of [-2.62,0,2.62])finial(a,x,5.25,-.34,.226)
  for(const k of sides)ironwork(a,{x:k*1.91,z:-.22,width:1.93,fold:1,height:2.51,rails:[.18,.49,2.21,2.46]})
}
