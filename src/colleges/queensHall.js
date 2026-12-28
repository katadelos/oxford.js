import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {dome,finial} from '../architecture/roofs/crowns.js'
import {Color} from 'three'
import {placed} from '../core/placement.js'
import {facingDepth} from '../core/facade.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {jointedArch} from '../architecture/masonry/jointedStone.js'
import {glassFaces,openingContour} from '../architecture/masonry/deepOpening.js'
import {samples,revolve,sweep,loft} from '../architecture/geometry/surfaces.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {repeatColumn} from '../architecture/classical/orders.js'
import {entablature,pediment,sill} from '../architecture/classical/portico.js'
import {carving} from '../architecture/ornament/relief.js'
import {figureRelief} from '../architecture/ornament/figureRelief.js'
import {inscription} from '../architecture/ornament/sculpture.js'

const pi=Math.PI,both=[-1,1],stone='#c6b394',trim='#dccbaa',lead='#62656a'
const stonework=material('ashlar',stone),ash=new Color(stone),pale=new Color(trim)
const shade=new Color('#a48c6d'),iron=new Color('#373733'),roof=new Color(lead)
const centre=3.38,depth=10.84,eaves=16.66
const face=(s,x,z=0,a=0)=>placed(s,x,z,a,0)
const rectangle=(r,b,t)=>[[-r,b],[r,b],[r,t],[-r,t]]

// POX0552693 shows an iron armature across the head too. Clip both sets
// of bars to the same semicircle as the glass, behind the inner rebate.
function glazing(f,outline,base,spring,r,z,tint){
  stoneTrace(glassFaces(f,960)).plane(tint,z,outline)
  const draw=mouldings(f,185)
  for(let i=-5;i<=5;i++){
    const x=r*i/6,g=i%3?.007:.016,y=spring+Math.sqrt(r*r-x*x)
    draw(iron,[x-g,base,z+.01],[x+g,base,z+.01],[x+g,y,z+.01],[x-g,y,z+.01])
  }
  const spacing=(spring-base)/Math.round((spring-base)/.29)
  for(let y=spring+3*spacing;y>base+.02;y-=spacing){
    if(y>spring+r-.02)continue
    const w=Math.sqrt(r*r-Math.max(0,y-spring)**2)
    draw(iron,[-w,y-.019,z+.02],[w,y-.019,z+.02],[w,y+.019,z+.02],[-w,y+.019,z+.02])
  }
}

// A rectangular cut in the facing receives a spandrel, the stepped
// reveal, a glass plate and the external architrave, in that order.
function light(f,id,x,base,width,head,chapel=false){
  const r=width/2,spring=head-r,g=face(f,x)
  f.opening({id,x,y:(head+base)/2,width,height:head-base,kind:'segmental',rise:r,
    lights:1,rows:16,bars:0},()=>{
    const trace=stoneTrace(mouldings(g,960))
    const hole=openingContour({width,sill:base,head,rise:r})
    const arc=hole.slice(1,-1),middle=(arc.length-1)/2
    trace.plane(ash,0,[...arc.slice(0,middle+1),[-r,head]])
    trace.plane(ash,0,[...arc.slice(middle),[r,head]])
    trace.bevel(shade,hole,0,hole,-.146)
    glazing(g,hole,base,spring,r,-.142,new Color(chapel?'#52616c':'#758688'))
    sweep(g,pale,hole.map(([u,y])=>[u,y,0]),[[-.02,-.114],[-.02,.025],[.02,.061],
      [.07,.061],[.07,.087],[.116,.087],[.116,-.015]],{up:[0,0,1],range:640})
  })
  for(const k of both){
    const u=k*(r+.08)
    for(const [y,w,d] of [[0,.39,.28],[-.08,.31,.21],[-.17,.27,.17]])
      g.box(u,spring+y,.075,w,.076,d,trim)
  }
  const key=stoneTrace(mouldings(g,640))
  const wedge=[[-.114,head-.12],[.114,head-.12],[.21,head+.42],[-.21,head+.42]]
  key.plane(pale,.22,wedge)
  key.bevel(ash,wedge,.22,wedge,-.01)
  sill(g,{y:base,width:width+.49,style:'georgian',colour:trim})
}

function passage(s,front,rear){
  const r=1.44,spring=3.54,top=5.47
  // Cut both skins down past ground. The barrel and its two spandrels
  // share vertices, including at the crown of the arch.
  const arc=samples(32,t=>[-r*Math.cos(t*pi),spring+r*Math.sin(t*pi)])
  const trace=stoneTrace(mouldings(s,960))
  for(const z of [0,-depth])trace.plane(ash,z,[...arc,[r,top],[-r,top]])
  loft(s,shade,[0,-depth].map(z=>arc.map(([x,y])=>[x,y,z])),{closed:false,range:960})
  s.box(0,(top+eaves)/2,-depth/2,2*r,eaves-top,depth-2*facingDepth,stonework)
  for(const [f,x] of [[front,-centre],[rear,centre]]){
    f.cut(x,(top-1)/2,2*r,top+1)
    f.part('passage',{kind:'passage',x,y:2.49,width:2*r,height:4.98})
    const g=face(f,x,.17)
    jointedArch(g,{width:2*r,spring,band:.245,base:-.42,depth:.32,count:13,rows:7,scale:'medium'})
    for(const sign of both)g.box(sign*(r+.14),spring-.18,.01,.39,.09,.31,trim)
  }
}

// POX0036764, April 2007, with the catalogue description of Francis
// Frith 26924 (1890). The poses, attributes and robe folds are inferred.
function robes({joint,loft}){
  joint(0,.97)
  loft([[.03,.255,.2],[.42,.29,.22],[.74,.251,.23],[.95,.18,.17],
    [1.16,.154,.132],[1.36,.21,.137],[1.441,.08,.077]],'white',32,(p,t,j)=>{
    p[2]+=.043*Math.cos(t*8+j*.46)
  })
}

function tympanum(s){
  const f=placed(s,0,1.98,0,15.15)
  pediment(f,{width:11.92,rise:2.68,depth:2,colour:trim,stonework:'#ad9273'})
  const g=carving(f,{range:85}),pose={z:.08,compression:.38,bed:-.034,dress:robes}
  const justice=figureRelief(f,{...pose,x:0,y:2.04,scale:1.19,lady:true,
    hands:[[-.416,1.31,.18],[.43,1.466,.234]]})
  const [x,y,z]=justice.hands[1]
  g.tube([[x-.29,y,z],[x+.29,y,z]],.018)
  for(const k of both){
    const u=x+.26*k
    for(const sign of both)g.tube([[u,y,z],[u+sign*.104,y-.33,z]],.008,{steps:4})
    g.oval(u,y-.34,z,.126,.029,.049)
    const figure=figureRelief(f,{...pose,x:k*1.32,y:1.57,scale:1.36,
      yaw:-k*.61,lean:k*.991,lady:k>0,bow:.18,
      hands:k<0?[[-.24,1.11,.31],[.31,1.36,.24]]:[[-.32,1.25,.26],[.29,1.16,.29]]})
    const [a,b,d]=figure.hands[k<0?0:1]
    if(k<0){
      g.tube([[a-.88,b-.44,d],[a+.82,b+.41,d]],.024)
      for(let i=-1;i<=1;i++)
        g.tube([[a+.73,b+.364,d],[a+.83-i*.058,b+.415+i*.118,d],[a+1.04-i*.058,b+.52+i*.118,d]],.018)
    }else{
      g.tube([[a,b,d],[a+.28,b-.05,d],[a+.68,b-.121,d]],.185,{scale:t=>.19+.81*t,steps:10})
      for(let j=0;j<5;j++)g.oval(a+.62+j*.078,b+.04-j*.039,d,.085,.097,.086,7)
    }
    for(let i=0;i<4;i++){
      const p=samples(13,t=>[k*(2.36+t*2.32),.14+(.78-.14*i)*(1-t)+.06*Math.sin(t*8),.063])
      g.tube(p,.087,{scale:t=>1-t*.87})
    }
  }
}

function order(f,positions,radius,height){
  const spec={height,radius,order:'doric',colour:stone,trim,drums:4}
  repeatColumn(f,positions,spec)
}

function portico(s,front){
  light(front,'portal',-centre,7.5,2.08,12.3)
  const positions=[]
  for(const k of both){
    for(const x of [2.23,4.82]){
      positions.push({x:k*x,y:1.74,z:.96})
      s.box(k*x,.64,.82,1.54,2.04,1.81,stonework)
      s.obstacle(k*x,.86,1.54,1.72)
      // The four square plinths sit flush on the projecting caps
      // of the piers (front court, POX0064453). Keep the stair clear.
      s.box(k*x,1.63,.876,1.734,.22,1.965,trim)
    }
    const niche=face(s,k*3.52)
    const hole=openingContour({width:1.68,sill:7.51,head:12.23,rise:.84})
    stoneTrace(mouldings(niche,640)).plane(shade,.012,hole)
    sweep(niche,pale,hole.map(([x,y])=>[x,y,0]),[[0,0],[.024,.072],[.07,.094],
      [.07,.147],[.144,.147],[.144,0]],{up:[0,0,1]})
    niche.box(0,12.3,.11,.25,.41,.29,trim)
    niche.box(0,6.73,.04,1.58,.78,.17,stonework)
    sill(niche,{y:7.51,width:2.04,style:'georgian'})
    sill(niche,{y:5.92,width:2.03,style:'continuous'})
  }
  order(s,positions,.585,11.29)
  // Break the entablature out over the four free-standing columns.
  const path=[[-19.88,13.03,0],[-5.46,13.03,0],[-5.46,13.03,1.31],
    [5.46,13.03,1.31],[5.46,13.03,0],[26.64,13.03,0]]
  entablature(s,{path,height:2.12,depth:.37,colour:trim})
  for(let i=-16;i<=16;i++){
    const x=i*1.19,z=(Math.abs(i)<=4?1.31:0)+.46
    const g=carving(s,{x,y:13.72,z:z-.044,range:185})
    for(const j of [-1,0,1])g.block(j*.13,.25,0,.108,.5,.095,.016)
    g.block(0,.53,0,.48,.091,.128)
    if(i>=-4&&i<4){
      const panel=carving(s,{x:x+.595,y:13.97,z:z-.038,range:85})
      panel.oval(0,0,.032,.19,.185,.085)
      for(let j=0;j<6;j++)panel.child(0,0,.11,1,j*pi/3).oval(0,.093,0,.04,.087,.042,6)
    }
  }
  tympanum(s)
}

function quad(s,front){
  for(const k of both){
    for(let i=0;i<4;i++){
      const x=k*(7.05+i*3.64),pier=x+k*1.82
      light(front,(k<0?'hall-':'chapel-')+i,x-centre,5.91,2.46,12.3,k>0)
      s.box(pier,7.23,.08,1.02,10.73,.43,stonework)
      const cap=profile(0,12.44).projection(.31).fillet(.078).ovolo(.12,.16)
        .projection(.078).fillet(.14).projection(.036).fillet(.22)
      course(s,pale,[[pier-.61,0,0],[pier+.61,0,0]],cap.points)
      s.box(pier,1.96,.11,1.24,.23,.54,trim)
      s.box(pier,15.88,.25,.81,1.54,.66,stonework)
      for(let j=-2;j<=2;j++)revolve(s,pale,[[15.27,.17],[15.44,.17],[15.5,.106],
        [15.73,.18],[15.87,.17],[16.23,.075],[16.29,.145],[16.42,.145]],
        {x:x+j*.53,z:.39,steps:8})
    }
  }
  for(const y of [15.18,16.51])s.box(3.38,y,.21,46.67,.24,.9,trim)
  portico(s,front)
}

// The northern wall is seen across the narrow gap behind the second
// quad. The roof survey resolves its alignment but not every light.
function back(rear){
  for(const k of both)for(let i=0;i<4;i++){
    const u=k*(7.05+3.64*i)
    light(rear,(k<0?'hall-':'chapel-')+i,centre-u,5.91,2.46,12.3,k>0)
  }
  light(rear,'portal',centre,7.5,2.08,12.3)
  sill(rear,{width:46.52,y:5.57,style:'continuous'})
  entablature(rear,{width:46.52,y:15.81,height:.85,depth:.21})
}

export function hall(root){
  const plane=face(root,centre,-45.73)
  const outline=[[-19.88,0],...samples(24,t=>[26.64+depth/2*Math.sin(pi*t),depth/2*(Math.cos(pi*t)-1)]),[-19.88,-depth]]
  const model=building(plane,{id:'queens/hall',period:1910,width:46.52,depth,eaves,base:-1.16,wall:stonework,
    outline:outline.map(([x,z])=>plane.survey(x-centre,z)),
    source:'OS 25-inch, EA DSM. Picture Oxon POX0064453 (1900–10) order, windows and lantern, POX0552693 (c.1963) portal, POX0036764 (2007) pediment, Francis Frith 26924 (1890) catalogue identification of the figures. Earth 794,171 plan and north oblique. Queen’s Lane Street View cFf-w9lM2OTxWvVcDDA_Bw (July 2022) apse.',
    inferred:'Rear fenestration, glazing divisions, figure poses, clock hands and mouldings.'})
  const front=model.elevation('front',plane,{skin:true})
  const rear=model.elevation('rear',face(plane,0,-depth,pi),{skin:true})
  const s=face(front,-centre)
  for(const [x,w] of [[-10.66,18.44],[14.02,25.16]]){
    s.box(x,eaves/2-.58,-depth/2,w,eaves+1.16,depth-2*facingDepth,stonework)
    s.block(x,-depth/2,w,depth)
    for(const [y,h,d] of [[.62,2.1,.25],[1.72,.16,.4],[1.86,.09,.32]])
      s.box(x,y,.04,w,h,d,stonework)
  }
  passage(s,front,rear)
  quad(s,front)
  back(rear)
  apse(s,model)
  roofPlanes(s,{wings:[{x:centre,z:-depth/2,y:eaves,width:46.52,depth:depth+.14,rise:2.34,hip:[5.42,0]}],colour:lead})
  front.part('clock',{kind:'tower',x:-centre,y:24.5,width:5,height:9.9})
  front.part('pediment',{kind:'pediment',x:-centre,y:16.44,width:12,height:3.1})
  clock(s)
}

// The curved wall is continuous except between the cill course and
// the lintels. There the three deep rectangular recesses sit on chords.
function apse(s,model){
  const r=depth/2,g=face(s,26.64,-r),half=1.57
  const chord=Math.sqrt(r*r-half*half),angle=Math.asin(half/r)
  const base=5.28,top=14.16
  const drum=(section,start=0,end=pi)=>revolve(g,ash,section,
    {start,angle:end-start,steps:Math.ceil(20*(end-start)),range:960})
  drum([[-1.16,r],[base-.22,r],[base-.21,r+.12],[base-.08,r+.12],[base,r],[base,chord-.23]])
  drum([[top,chord-.23],[top,r],[15.91,r],[15.94,r+.13],[16.11,r+.13],
    [16.19,r+.27],[16.37,r+.27],[16.4,r],[eaves,r]])
  let previous=0
  for(let i=1;i<=3;i++){
    const a=i*pi/4,b=a-angle
    drum([[base,r],[top,r]],previous,b)
    previous=a+angle
    const aperture=face(face(g,0,0,a),0,chord-.135)
    const f=model.elevation('apse-'+i,aperture,{skin:true,width:2*half,base,top})
    for(const k of both)f.box(k*(half-.012),.5*(base+top),.069,.028,top-base,.14,stone)
    light(f,'east',0,base+.31,2.32,13.08,true)
  }
  drum([[base,r],[top,r]],previous)
  revolve(g,roof,[[eaves,r+.07],[19,.01]],{angle:pi,steps:32,range:1600})
  g.footprintPolygon(samples(24,t=>[r*Math.sin(pi*t),r*Math.cos(pi*t)]))
  for(let i=0;i<10;i++){
    const a=(i+.5)*pi/10
    g.obstacle(r/2*Math.sin(a),r/2*Math.cos(a),2*r*Math.sin(pi/20),r,a)
  }
}

// POX0064453 distinguishes the dark dial on the quadrangle from the
// small recessed roundel on the return. The rear is less certain.
function dial(f,clock){
  const trace=stoneTrace(mouldings(f,960)),y=25.13,r=clock?.782:.52
  const ring=radius=>samples(48,t=>[radius*Math.sin(2*pi*t),y+radius*Math.cos(2*pi*t)],true)
  trace.plane(new Color(clock?'#20202a':'#4a4240'),.054,ring(r))
  sweep(f,pale,ring(r).map(([x,v])=>[x,v,0]),[[0,0],[0,.137],[.043,.161],[.09,.151],
    [.09,.109],[.151,.096],[.151,0]],{loop:true,up:[0,0,1]})
  if(!clock)return
  const gilt=new Color('#ebbe63')
  for(const a of [.51,.735])trace.plane(gilt,.063,ring(a),[ring(a-.014)])
  const hours=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']
  for(const [i,text] of hours.entries()){
    const angle=-i*pi/6
    inscription(f,{text,x:-.54*Math.sin(angle),y:y+.54*Math.cos(angle),z:.067,
      angle,height:.16,advance:.74,colour:'#efce83'})
  }
  for(const [a,length] of [[-.98,.46],[.21,.675]]){
    const g=carving(f,{y,z:.105,angle:a,colour:'#f9d781'})
    g.slab([[-.038,-.114],[.038,-.114],[.017,length-.115],[.051,length-.11],
      [0,length],[-.051,length-.11],[-.017,length-.115]],0,.025,.005)
  }
  f.ball(0,y,.15,.072,.072,.051,'#d6ac54')
}

function clock(s){
  const g=face(s,0,-depth/2),positions=[]
  g.box(0,19.087,0,4.25,2.194,4.25,stonework)
  // One returned bed under all eight feet, including the outer
  // corners beyond the square drum.
  g.box(0,20.247,0,4.648,.126,4.648,stonework)
  g.box(0,26.63,0,4.06,.68,4.06,stonework)
  for(const [y,height,d] of [[25.97,.71,.49],[19.77,.54,.47]]){
    const path=[[0,y,-1.88],[-1.88,y,-1.88],[-1.88,y,1.88],[1.88,y,1.88],[1.88,y,-1.88],[0,y,-1.88]]
    entablature(g,{path,y,height,depth:d,colour:trim})
  }
  for(let i=0;i<4;i++){
    const a=i*pi/2,f=face(face(g,0,0,a),0,1.88)
    for(const sign of both){
      const x=sign*1.52
      positions.push({x:x*Math.cos(a)+1.95*Math.sin(a),z:-x*Math.sin(a)+1.95*Math.cos(a),y:20.31,yaw:a})
    }
    const frame=stoneTrace(mouldings(f,960))
    const opening=openingContour({width:1.41,sill:20.53,head:23.88,rise:.705})
    frame.plane(ash,0,rectangle(1.88,20.28,26.3),[opening])
    frame.bevel(shade,opening,0,opening,-.31)
    frame.plane(iron,-.31,opening)
    sweep(f,pale,opening.map(([x,y])=>[x,y,0]),[[0,0],[0,.052],[.081,.095],[.12,.09],[.12,0]],{up:[0,0,1]})
    for(let j=0;j<15;j++){
      const y=20.66+j*.211
      const w=2*Math.sqrt(.705**2-Math.max(0,y-23.05)**2)
      f.box(0,y,-.17,w,.169,.137,'#625443',0,0,.48)
    }
    sill(f,{y:20.53,width:1.88,style:'georgian'})
    dial(f,i===0)
    f.box(0,26.99,.153,1.74,.79,.33,stonework)
    f.box(0,27.36,.17,1.93,.13,.44,trim)
    for(const k of both){
      f.box(k*.96,26.95,.19,.25,.69,.39,trim)
      f.ball(k*1.5,26.88,.17,.17,.22,.18,trim)
    }
  }
  order(g,positions,.235,5.66)
  dome(g,{y:26.71,style:'ellipse',radius:2.081,rise:2.03,oculus:.168,
    sides:32,seams:8,colour:new Color('#7da195')})
  finial(g,{y:28.72,radius:.151,height:.73,colour:new Color('#b29252')})
}
