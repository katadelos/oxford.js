// St Peter-in-the-East, 1910. POX0096135 (Taunt, 1907) for the footprint,
// diagonal buttresses and open porch. POX0026516 and POX0102265 for the
// louvres before the conversion to a library. The SEH Visitors' Guide
// dates the portrait grotesques to that conversion, after our period.
import {Color} from 'three'
import {face,pi,sides} from '../architecture/range.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {placed} from '../core/placement.js'
import {facingDepth,panels} from '../core/facade.js'
import {mouldings} from '../architecture/nearby.js'
import {diamondQuarries} from '../architecture/craft/leaded.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {loft,samples,revolve,sweep} from '../architecture/geometry/surfaces.js'
import {sill} from '../architecture/classical/portico.js'
import {course} from '../architecture/geometry/moulding.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {vault} from '../architecture/gothic/vaults.js'
import {carving} from '../architecture/ornament/relief.js'
import {figureRelief} from '../architecture/ornament/figureRelief.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {archPath,section} from '../architecture/profiles.js'

const rubble=material('rubble','#b29978'),dress=material('ashlar','#cbb79a')
const ash=new Color('#c5b193'),shade=new Color('#937e63'),pale=new Color('#decca9')
const width=6.38,depth=6.45,top=20.87
const span=4.55,length=3.96,eaves=7.69

const wood=new Color('#503a29'),dark=new Color('#322a20')
const rect=(x,b,t,w)=>[[x-w/2,b],[x-w/2,t],[x+w/2,t],[x+w/2,b]]
const foil=(x,y,r,n=4)=>samples(n*8,t=>{
  const a=t*2*pi,d=r*(.794+.206*Math.cos(n*a))
  return [x+d*Math.cos(a),y+d*Math.sin(a)]
},true)

// The trefoil dies into straight jambs. The horns of the two side
// lobes return under the crown instead of crossing the clear opening.
function light(x,y,r,head,rise){
  const curve=[[-1,0],[-.965,.273],[-.79,.463],[-.539,.523],[-.397,.462],
    [-.48,.604],[-.429,.76],[-.276,.9],[0,1]]
  return [[x-r,y],...[...curve,...curve.slice(0,-1).reverse().map(([u,v])=>[-u,v])]
    .map(([u,v])=>[x+r*u,head-rise+rise*v]),[x+r,y]]
}

function plate(f,w,bottom,head,holes,{z=0,depth=.147,glass=true}={}){
  const trace=stoneTrace(mouldings(f,960))
  trace.plane(ash,z,rect(0,bottom,head,w),holes)
  for(const hole of holes){
    const cut=insetContour(hole,.024)
    trace.bevel(pale,hole,z,cut,z-.043)
    trace.bevel(shade,cut,z-.043,cut,z-depth)
    if(glass){
      stoneTrace(glassFaces(f,960)).plane(new Color('#64777c'),z-depth,cut)
      diamondQuarries(f,cut,{z:z-depth+.012,pitch:.193,range:110})
    }else trace.plane(dark,z-depth,cut)
  }
}

function hood(f,path,r=.086){
  sweep(f,pale,path.map(([u,v])=>[u,v,.008]),
    [[-r,0],[-r,.056],[-.031,.064],[-.008,.114],[r,.114],[r,-.017]],
    {up:[0,0,1],caps:true})
}

// The double belfry openings in Taunt POX0096091 and POX0096146
// have pale horizontal louvres, unlike the modern glazed openings.
function belfry(f){
  const bottom=14.968,head=18.922,w=1.846
  f.opening({id:'bell',kind:'tracery',lights:2,x:0,y:(bottom+head)/2,
    width:w,height:head-bottom,rise:1.05},()=>{
    const cuts=[...sides.map(k=>light(k*.329,bottom+.121,.288,18.091,.536)),foil(0,18.282,.279)]
    plate(f,w,bottom,head,cuts,{glass:false})
    const path=archPath(0,17.669,.824,1.107,true,10)
    hood(f,path)
    for(const k of sides){
      const x=k*.329
      f.box(k*.828,17.597,.059,.208,.162,.186,dress)
      for(let i=0;i<10;i++)f.box(x,15.216+i*.252,-.075,.548,.071,.184,'#9b907b',0,0,-.392)
    }
    sill(f,{width:1.626,y:bottom-.103,height:.114,style:'plain'})
  })
}

function parapet(f,w,base,rise,count,r){
  const slope=x=>rise*(1-Math.abs(x)/(w/2))
  const xys=[-w/2,0,w/2]
  const band=xys.map(x=>[x,base+slope(x),0])
  const holes=samples(count,t=>{
    const x=(t-.5+.5/count)*w
    return foil(x,base+slope(x)+r+.079,r)
  },true)
  const trace=stoneTrace(mouldings(f,640))
  const face=[...xys.map(x=>[x,base+slope(x)]),...xys.reverse().map(x=>[x,base+slope(x)+2*r+.16])]
  trace.plane(ash,.041,face,holes)
  for(const hole of holes){
    const inner=insetContour(hole,.028)
    trace.bevel(pale,hole,.041,inner,.017)
    trace.bevel(shade,inner,.017,inner,-.061)
    trace.plane(shade,-.06,inner)
  }
  trace.bevel(ash,face,.041,face,-.28)
  trace.plane(ash,-.28,face)
  course(f,pale,band,[[-.28,-.17],[.029,-.17],[.115,-.09],[.15,-.076],[.15,-.017],[.072,.027]])
  course(f,pale,band.map(([x,y,z])=>[x,y+2*r+.158,z]),
    [[-.31,-.024],[.126,-.024],[.138,.036],[.053,.097]])
}

function angleButtress(f,w,d,h){
  const station=(y,r,z)=>[[-r,y,0],[-r,y,z],[r,y,z],[r,y,0]]
  const rows=[[-.892,w/2,d],[.45,w/2,d],[.472,w/2+.035,d+.054],
    [.552,w/2+.035,d+.054],[.704,w*.47,d-.083],[h*.423,w*.47,d-.083],
    [h*.423+.035,w*.5,d],[h*.423+.136,w*.5,d],[h*.423+.554,w*.426,d*.77],
    [h-.514,w*.426,d*.77],[h-.471,w*.459,d*.81],[h-.365,w*.459,d*.81],[h,w*.38,.21]]
  for(const [a,b] of [[0,4],[5,8],[9,12]])
    loft(f,ash,rows.slice(a,b+1).map(row=>station(...row)),{smooth:false,caps:true})
  // The two straight stages retain dressed faces under the weatherings.
  for(const [a,b] of [[4,5],[8,9]]){
    const [base,r,z]=rows[a],height=rows[b][0]-base
    f.box(0,base+height/2,z/2,2*r+.013,height,z+.016,dress)
  }
  f.block(0,d/2,w,d)
}

function towerDetail(faces){
  for(const [j,f] of faces.entries()){
    const w=j%2?depth:width
    belfry(f)
    course(f,pale,[[-w/2,10.816,0],[w/2,10.816,0]],
      [[-.073,0],[.046,0],[.123,.098],[.123,.146],[-.006,.219]])
    parapet(f,w,19.923,0,12,.209)
    for(const k of sides){
      for(let i=0;i<21;i++){
        const d=i%2?.331:.531
        f.box(k*(w-d)/2,11.109+i*.414,.009,d,.399,.052,dress)
      }
      f.box(k*1.728,19.723,.079,.274,.239,.323,dress)
    }
  }
  const north=faces[2]
  angleButtress(face(north,width/2-.349,-.349,pi/4),1.22,1.822,10.692)
  angleButtress(face(north,-width/2+.311,-.206,-pi/4),.937,1.34,8.02)
  downpipe(north,{path:[[-2.449,19.65,.217],[-2.449,10.652,.217],[-2.449,10.483,.12],[-2.449,.126,.12]]})
}

// The church plan shows the east and south arches. The west door is
// visible in RIjk90DKHl9IPq_YZKlJRQ but absent on Taunt's plan.
// Keep the west wall continuous at ground level.
const thickness=.65,deck=7.194

function openOak(f,w,h){
  const g=carving(f,{colour:'#54402e',range:110})
  g.block(0,h/2+.12,-.076,w,h,.091,.012)
  const n=Math.round(w/.158)
  for(let i=0;i<n;i++)g.block(w*((i+.5)/n-.5),h/2+.12,.014,w/n-.008,h-.016,.022,.006)
  const strap=carving(f,{colour:'#352f29',range:85})
  for(const y of [.463,h-.239]){
    strap.block(0,y,.037,w-.091,.068,.022,.008)
    for(let j=-2;j<=2;j++)strap.oval(j*w*.171,y,.063,.017,.017,.013,6)
  }
  strap.tube(samples(14,t=>[w*.348+.065*Math.cos(t*pi*2),1.174+.075*Math.sin(t*pi*2),.097],true),
    .012,{loop:true})
  strap.block(w*.348,1.264,.041,.064,.069,.064)
}

function archWall(f,w,x,r,sy,rise){
  const a=-w/2,b=w/2
  const path=archPath(x,sy,r,rise,true)
  const boundary=[[a,-1.12],[x-r,-1.12],...path,[x+r,-1.12],[b,-1.12],[b,deck],[a,deck]]
  const trace=stoneTrace(mouldings(f,960))
  for(const z of [0,-thickness])trace.plane(ash,z,boundary)
  trace.bevel(shade,boundary,0,boundary,-thickness)
  for(const [l,u] of [[a,x-r],[x+r,b]])f.block((l+u)/2,-thickness/2,u-l,thickness)
  for(const z of [0,-thickness]){
    const rail=[[x-r,.121],...path,[x+r,.121]]
    const sign=z===0?1:-1
    sweep(f,pale,rail.map(([a,y])=>[a,y,z]),
      [[0,-.01],[.043,.084],[.132,.084],[.151,.041],[.191,.041],[.219,-.023]]
        .map(([u,v])=>[u,v*sign]),{up:[0,0,1],caps:true})
    for(const k of sides)f.box(x+k*(r+.126),sy-.104,z,.247,.133,.252,dress)
  }
}

// Full-depth masonry between rectangular cuts, including the returns
// through narrow lights. Both faces use the same bond and course size.
function wallWithCuts(f,centre,w,base,h,d,cuts,material){
  const a=face(f,centre,0)
  panels(w,base,h,cuts.map(([[x,y],,[u,v]])=>({left:x-centre,right:u-centre,bottom:y,head:v})),
    (x,y,width,height)=>a.box(x,y,-d/2,width,height,d,material))
}

function towerRoom(s,model){
  const inner=depth-2*thickness
  const wall=(name,g,w)=>model.elevation('lower-'+name,g,{width:w,base:-1.12,top:deck})
  const south=wall('south',s,width)
  const north=wall('north',face(s,0,-depth,pi),width)
  const east=wall('east',face(s,width/2,-depth/2,pi/2),inner)
  const west=wall('west',face(s,-width/2,-depth/2,-pi/2),inner)
  archWall(south,width,0,1.27,4.44,1.93)
  archWall(east,inner,-1.27,1.275,4.44,1.93)
  for(const [f,x,w] of [[south,0,2.54],[east,-1.27,2.55]])
    f.part('passage',{kind:'passage',x,y:3.185,width:w,height:6.37})
  for(const [f,w,loops] of [[north,width,[rect(.92,3.51,4.732,.612),rect(1.547,2.492,2.945,.169)]],
    [west,inner,[rect(-1.982,5.89,6.607,.167)]]]){
    wallWithCuts(f,0,w,-1.12,deck,thickness,loops,rubble)
    for(const loop of loops){
      stoneTrace(glassFaces(f,640)).plane(new Color('#555d5a'),-.312,loop)
      diamondQuarries(f,loop,{z:-.293,pitch:.174})
    }
    f.block(0,-thickness/2,w,thickness)
  }
  south.box(0,.071,-depth/2,width,.098,depth,dress)
  const inside=face(south,0,-depth/2)
  // Timber ringing floor with an open centre for the bell ropes.
  for(const k of sides)inside.box(1.43*k,7.072,0,2.087,.24,inner,'#654d37')
  for(let i=-3;i<=3;i++)if(i)inside.box(i*.69,6.853,0,.181,.267,inner,'#5a422d')
  for(const k of sides)inside.box(0,6.626,k*1.52,width-2*thickness,.196,.229,'#4b3727')
  for(let i=0;i<3;i++){
    const x=(i-1)*.273,z=i%2?.263:-.106
    revolve(inside,new Color('#ae916e'),[[1.227,.014],[1.563,.016],[1.594,.039],
      [2.106,.039],[2.139,.015],[7.24,.014]],{x,z,steps:8,range:85})
  }
}

function tower(root){
  const s=face(root,width/2,-8.36)
  const model=building(s,{id:'st-peter-east/tower',period:1910,width,depth,eaves:top,wall:rubble,base:-1.12,
    source:'POX0096135 (1907), POX0026516 (1870–80), POX0102265 (c.1890s). Queen’s Lane 3jfuMqpjLYSMApeFXC6vdQ and RIjk90DKHl9IPq_YZKlJRQ, July 2022.',
    inferred:'Ringing floor, louvres and upper ornament.'})
  const rear=face(s,0,-depth,pi)
  const faces=[
    model.elevation('front',s,{skin:true,base:deck}),
    model.elevation('east',face(s,width/2,-depth/2,pi/2),{width:depth-2*facingDepth,skin:true,base:deck}),
    model.elevation('north',rear,{skin:true,base:deck}),
    model.elevation('west',face(s,-width/2,-depth/2,-pi/2),{width:depth-2*facingDepth,skin:true,base:deck}),
  ]
  faces[0].box(0,(top+deck)/2,-depth/2,width-2*facingDepth,top-deck,depth-2*facingDepth,rubble)
  s.footprint(0,-depth/2,width,depth)
  towerRoom(s,model)
  towerDetail(faces)
}

// CRSBI 7077 describes continuous orders of chip-cut crosses,
// beakheads and chevron. Carry the orders straight down the jambs.
function normanDoor(f){
  const frame=carving(f,{range:85})
  const head=archPath(0,2.25,.9,.9,false,12)
  const path=[[-.9,.171],...head,[.9,.171]]
  const trace=mouldings(f,640)
  section(path,[[0,0],[0,.064],[.03,.09],[.148,.09],[.173,.105],[.187,.168],
    [.232,.209],[.289,.206],[.324,.168],[.332,.126],[.519,.126],[.561,.153],[.592,0]],
    (...p)=>trace(ash,...p))
  const point=(radius,t)=>{
    const run=2.025,arc=radius*pi,d=t*(run*2+arc)
    if(d<run)return [-radius,.225+d,pi/2]
    if(d>run+arc)return [radius,2.25-(d-run-arc),-pi/2]
    const a=(d-run)/radius
    return [-radius*Math.cos(a),2.25+radius*Math.sin(a),pi/2-a]
  }
  const zig=samples(68,(t,i)=>{
    const [x,y,a]=point(1.319,t),d=i%2?.082:-.082
    return [x-d*Math.sin(a),y+d*Math.cos(a),.15]
  })
  sweep(f,pale,zig,[[-.031,0],[0,.056],[.031,0],[.029,-.035],[-.029,-.035]],
    {closed:true,up:[0,0,1],range:185})
  for(let i=0;i<43;i++){
    const [x,y,a]=point(.989,(i+.5)/43)
    const g=frame.child(x,y,.088,1,a)
    for(const k of sides)g.tube([[-.054,k*.047,0],[.054,-k*.047,0]],.019,{steps:4})
  }
  for(let i=0;i<33;i++){
    const [x,y,a]=point(1.176,(i+.5)/33)
    const g=frame.child(x,y,.149,1,a)
    g.oval(0,.06,.019,.101,.085,.061,7)
    g.tube([[0,.066,.059],[0,.008,.111],[0,-.062,.109],[0,-.128,.024]],.046,
      {steps:5,scale:t=>1-.867*t})
    for(const k of sides){
      g.child(0,0,0,1,0,.43).oval(k*.051,.051,.074,.022,.024,.015,5)
      g.tube([[k*.083,.011,.031],[k*.063,.084,.064],[k*.013,.066,.09]],.018,{steps:4})
    }
  }
  for(const k of sides){
    const leaf=face(f,k*.988,-1.119,-k*pi/2)
    openOak(leaf,.876,2.127)
    // Each leaf carries half the circular head. Its high meeting edge
    // swings furthest from the hinge.
    const cap=[[k*.438,2.24],...samples(12,t=>[k*(.438-.876*Math.sin(pi*t/2)),2.25+.876*Math.cos(pi*t/2)])]
    const board=stoneTrace(mouldings(leaf,185))
    board.plane(wood,.024,cap)
    board.plane(wood,-.076,cap)
    board.bevel(wood,cap,.024,cap,-.076)
    leaf.obstacle(0,0,.876,.112)
  }
}

// POX0108531/2: small figures in crocketed niches beside the parvise.
// The books, posture and surviving heads are modelled in low relief.
function saint(f,k){
  const g=carving(f,{range:110})
  const opening=[[-.194,5.157],...archPath(0,6.633,.194,.289,true,6),[.194,5.157]]
  stoneTrace(mouldings(f,185)).plane(shade,.021,opening)
  for(const j of sides){
    revolve(f,pale,[[5.016,.054],[5.16,.043],[6.693,.043],[6.744,.058],[7.05,.03],[7.143,.007]],
      {x:j*.227,z:.124,steps:7,range:185})
  }
  revolve(f,pale,[[5.013,.174],[5.109,.178],[5.167,.121],[5.327,.108],[5.383,.178],
    [5.434,.189]],{z:.089,steps:8,range:185,faceted:true,caps:true})
  const canopy=archPath(0,6.64,.226,.37,true,8)
  sweep(f,pale,canopy.map(([u,v])=>[u,v,.196]),[[-.018,-.176],[-.018,.09],
    [.029,.109],[.06,.074],[.069,-.176]],{up:[0,0,1],closed:true,range:185})
  for(let i=2;i<16;i+=2){
    const [u,v]=canopy[i]
    g.oval(u,v+.071,.265,.034,.046,.038,6)
  }
  g.oval(0,7.152,.21,.054,.101,.056)
  figureRelief(f,{x:0,y:6.471,z:.142,scale:.654,yaw:-k*.079,compression:.71,
    hands:[[-.157,1.124,.252],[.154,1.218,.251]],range:110,dress:({joint,loft,line})=>{
      joint(0,.99)
      loft([[.012,.234,.183],[.271,.219,.149],[.724,.192,.141],
        [1.084,.175,.14],[1.338,.218,.139],[1.442,.079,.071]],'white',48,
        (p,t,i)=>{p[2]+=.037*Math.cos(t*7+.51*i)})
      for(let i=0;i<3;i++)line('white',.033,[[-.173*k,1.352,.073],[.057*k,.967-i*.084,.17],
        [.186*k,.849-i*.087,.136],[.227*k,.351,.026]])
    }})
  g.block(k*.077,6.273,.293,.136,.181,.039,.008)
}

function parvise(f){
  const w=1.69,b=5.108,h=7.264
  f.opening({id:'parvise',kind:'tracery',x:0,y:(h+b)/2,width:w,height:h-b,lights:2,rise:.418},()=>{
    const holes=sides.map(k=>light(.342*k,5.171,.306,6.659,.367))
    for(let j=-1.5;j<=1.5;j++)holes.push(light(j*.348,6.713,.134,7.16-.091*Math.abs(j),.173))
    plate(f,w,b,h,holes)
    for(const k of sides)for(let j=0;j<4;j++){
      const g=face(f,k*.342,0)
      g.box(0,5.398+j*.269,-.081,.578,.027,.041,'#342e29')
    }
    const arc=samples(18,t=>[-.868*Math.cos(pi*t),6.962+.346*Math.sin(pi*t)])
    hood(f,arc)
  })
  for(const k of sides){
    saint(face(f,k*1.276,0),k)
    f.part(k<0?'left-niche':'right-niche',{kind:'niche',x:1.276*k,y:6.071,width:.602,height:2.171})
  }
}

function stair(root){
  const g=face(root,7.364,.368)
  revolve(g,ash,[[-.754,.806],[.339,.806],[.458,.747],[5.819,.747],[5.883,.818],
    [5.988,.818],[6.026,.779]],{steps:8,faceted:true,caps:true,start:pi/8})
  revolve(g,new Color('#575853'),[[6.026,.795],[6.941,.042]],{steps:8,start:pi/8,faceted:true})
  for(const y of [1.306,3.092,4.994]){
    g.box(0,y,.694,.119,.584,.018,'#3e3930')
    for(const k of sides)g.box(k*.113,y,.692,.097,.673,.049,dress)
  }
  g.block(0,0,1.495,1.495)
}
// POX0108822 west return: a small square-headed twin light into
// the porch itself, a narrow single light above and a stone stair.
function returnWall(a,k){
  const side=length-.53,centre=(length+.53)/2
  const frame=stoneTrace(mouldings(a,640))
  const low=rect(-1.911*k,1.053,3.07,1.473),high=rect(-1.59*k,5.287,6.824,.698)
  wallWithCuts(a,-centre*k,side,-.83,eaves,.77,[low,high],rubble)
  const lights=[light(-2.248*k,1.136,.294,2.831,.319),light(-1.574*k,1.136,.294,2.831,.319)]
  frame.plane(pale,-.037,low,lights)
  for(const hole of [...lights,high]){
    const inner=insetContour(hole,.034)
    frame.bevel(shade,hole,-.037,inner,-.19)
    stoneTrace(glassFaces(a,640)).plane(new Color('#475252'),-.185,inner)
    diamondQuarries(a,inner,{z:-.173})
  }
  for(const [x,w,y] of [[-1.911*k,1.68,3.081],[-1.59*k,.823,6.856]])
    a.box(x,y,.076,w,.096,.214,dress)
  a.block(-centre*k,-.385,side,.77)
  parapet(face(a,-k*length/2,0),length,eaves,0,8,.209)
}
function porch(root){
  const s=face(root,10.48,length)
  const model=building(s,{id:'st-peter-east/porch',period:1910,width:span,depth:length,eaves,wall:dress,base:-.83,
    source:'POX0096135, POX0079254, POX0108842, POX0108822, POX0108531/2. St Edmund Hall Visitors’ Guide and CRSBI 7077.',
    inferred:'Proportions, small figures, jamb and beakhead carving.'})
  const f=model.elevation('front',s,{top:eaves+.67})
  const r=.861,sy=1.962,rise=1.374,cap=4.968
  const arch=archPath(0,sy,r,rise,true)
  const trace=stoneTrace(mouldings(f,960))
  wallWithCuts(f,0,span,-.83,cap,.53,[rect(0,-.83,sy+rise,2*r)],dress)
  const mid=(arch.length-1)/2
  trace.plane(ash,0,[...arch.slice(0,mid+1),[-r,sy+rise]])
  trace.plane(ash,0,[...arch.slice(mid),[r,sy+rise]])
  trace.plane(ash,-.53,[...arch.slice(0,mid+1),[-r,sy+rise]])
  trace.plane(ash,-.53,[...arch.slice(mid),[r,sy+rise]])
  loft(f,shade,[0,-.53].map(z=>arch.map(([x,y])=>[x,y,z])),{closed:false})
  f.part('passage',{kind:'passage',x:0,y:(sy+rise)/2,width:2*r,height:sy+rise,spring:sy})
  for(const k of sides){
    f.block(k*(span/2+r)/2,-.265,span/2-r,.53)
    const side=face(f,k*span/2,0,k*pi/2)
    returnWall(side,-k)
    angleButtress(face(f,k*1.949,-.249,k*pi/4),.57,.997,7.193)
    f.box(k*1.095,sy-.049,.109,.466,.137,.329,dress)
    f.box(k*1.331,.363,-2.105,.351,.491,2.427,dress)
    f.box(k*1.331,.661,-2.105,.378,.117,2.477,dress)
    f.obstacle(k*1.331,-2.105,.378,2.477)
  }
  const rail=[[-r,.123],...arch,[r,.123]]
  const draw=mouldings(f,640)
  section(rail,[[0,0],[.067,.082],[.092,.083],[.098,.029],[.172,.018],[.202,.084],
    [.244,.109],[.259,.144],[.281,.14],[.336,.073],[.344,0]],(...p)=>draw(pale,...p))
  hood(f,archPath(0,sy,1.258,1.781,true))
  s.footprint(0,-length/2,span,length)
  f.box(0,-.206,.193,1.905,.382,.386,dress)
  f.box(0,-.154,-length/2,span,.548,length,dress)
  for(let i=0;i<3;i++)f.box(0,.12,-i*.844-.819,2.992,.004,.013,'#897861')
  const inside=face(f,0,-length)
  const door=model.elevation('norman',inside,{width:3.01,top:4.96})
  door.part('beakheads',{kind:'passage',x:0,y:1.872,width:2.966,height:3.744,spring:2.25})
  door.part('crown',{kind:'carving',x:0,y:3.421,width:1.562,height:.812})
  normanDoor(door)
  vault(face(f,0,-(length+.53)/2),{style:'quadripartite',y:2.842,rise:1.553,width:3.01,depth:length-.53,ribWidth:.11})
  const upper=model.elevation('chamber',f,{base:cap,top:eaves,skin:true})
  upper.box(0,(eaves+cap)/2,-(length+.16)/2,3.01,eaves-cap,length-.16,dress)
  for(const k of sides)upper.box(k*1.89,(eaves+cap)/2,-.349,.77,eaves-cap,.37,dress)
  parvise(upper)
  sill(f,{width:span,y:cap-.082,height:.137,style:'continuous'})
  parapet(f,span,eaves,.173,9,.209)
  f.box(0,eaves+.014,-length/2,span,.067,length,'#717676')
  stair(root)
}

export function stPeterTower(root){
  tower(root)
  porch(root)
}
