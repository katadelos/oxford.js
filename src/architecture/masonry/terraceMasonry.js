import {retain} from '../../core/placement.js'
import {material} from '../materials.js'
import {stockLoft,stockSection} from '../geometry/stock.js'
import {sides,pi} from '../range.js'
import {mouldings} from '../nearby.js'

// The two shoulders and the head are one stone. Alexandra Road, east
// side (Street View June 2022 at -1048.60,340.14). Cut through to the
// fanlight, following the stopped chamfer round the quadrant at each end.
const droppedHead=stockLoft('alexandra-door-head',[[-.5,0],[.362,0],[.5,.047]].map(([z,cut])=>{
  const profile=[[.76,.19],[.76,0],[.67,0],[.67,-.152],[.52+cut,-.152]]
  for(let j=1;j<=7;j++){
    const a=j*pi/14,r=.076+cut
    profile.push([.444+r*Math.cos(a),-.152+r*Math.sin(a)])
  }
  profile.push([.444,cut])
  const half=profile.map(([x,y])=>[x/1.52,(y-.019)/.342,z])
  return [...half,...half.slice().reverse().map(([x,y,z])=>[-x,y,z])]
}))

const nosing=stockSection('step-nosing',[
  [-.5,-.5],[.406,-.5],[.406,-.176],[.468,-.14],[.493,-.064],
  [.5,.116],[.491,.347],[.471,.431],[-.5,.5]
])
const tile=stockLoft('quarry-tile',[-.5,.36,.5].map(y=>{
  const r=y===.5?.485:.5
  return [[-r,y,-r],[-r,y,r],[r,y,r],[r,y,-r]]
}))
const quarry=['#a55739','#974c32','#aa6042','#884133'].map(t=>tile(material('tile',t)))
const margin=tile(material('tile','#4c4241'))
const bed=material('render','#766352')

// Stop the landing at the front edge of the fixed doorcase threshold.
// The jointed walk runs on to the first paving flag through the gate.
export function approach(f,{x,sill,stone,width,threshold,nose=.236,gate,level}){
  const p=retain(f,'entrance-landing'),d=nose-threshold
  p.box(x,sill-.066,(threshold+nose)/2,width,.116,d,nosing(stone))
  p.box(x,sill-.241,(threshold+nose)/2-.021,width-.024,.247,d-.056,stone)
  if(gate===undefined)return
  const start=nose-.042,depth=gate-start,w=1.04
  const n=Math.max(1,Math.round(depth/.154)),step=depth/n
  p.box(x,level-.132,(gate+start)/2,w,.36,depth,bed)
  for(let i=0;i<n;i++){
    const z=start+(i+.5)*step
    for(let j=-3;j<=3;j++){
      const edge=Math.abs(j)===3
      p.box(x+j*w/7,level+.058,z,w/7-.004,.03,step-.004,
        edge?margin:quarry[(i*(j+3)+j*(j+1))%4])
    }
  }
}

export function pairedHead(f,{x,top,stone,toBay,hand}){
  // Continue the head to the bay on the outside. Leave the joint
  // between the two stones over the shared pier visible from below.
  f.cut(x,top+.095,1.04,.19)
  // The quadrant ends at the outer face of the casing. The rectangular
  // rear bearing passes over it without penetrating the glass.
  f.box(x,top+.019,-.118,1.514,.342,.34,droppedHead(stone))
  f.box(x,top+.095,-.389,1.04,.19,.202,stone)
  if(toBay>.76)f.box(x-hand*(toBay+.759)/2,top+.095,.004,toBay-.759,.19,.096,lintel(stone))
}

// The chamfer on a plain bay rises only at the opening. Close the
// bed over the jambs right up to each mitre, including unequal cheeks.
export function plainBayHead(stone,height,recess=.03){
  return {height,recess,draw(f,x,y,w,h,width){
    const draw=mouldings(f,900),l=-width/2,r=width/2,a=x-w/2,b=x+w/2
    for(const [u,v] of [[l,a],[b,r]]){
      draw(stone,[u,y,0],[v,y,0],[v,y,-recess],[u,y,-recess])
      draw(stone,[u,y,0],[v,y,0],[v,y+recess,0],[u,y+recess,0])
    }
    draw(stone,[a,y,-recess],[b,y,-recess],[b,y+recess,0],[a,y+recess,0])
    draw(stone,[l,y+recess,0],[r,y+recess,0],[r,y+h,0],[l,y+h,0])
    for(const u of [a,b])draw(stone,[u,y,-recess],[u,y,0],[u,y+recess,0])
  }}
}

// A single continuous seat beneath a group of lights. Keep the
// throat 15–21 mm back from the nose, even through a thick reveal.
const sill=stockSection('shared-sash-sill',[
  [-.5,-.5],[.395,-.5],[.4,-.398],[.422,-.398],[.426,-.5],
  [.491,-.5],[.5,-.462],[.5,.313],[.49,.345],[.154,.5],[-.5,.5]
])
export function weatheredSill(f,x,base,width,stone,{bed=.063,back=.138,nose=.054,horn=.043}={}){
  const tail=.192-nose,y=base+.003-bed/2
  if(back>tail)f.box(x,y,-(tail+back)/2,width+2*horn,bed,back-tail,stone)
  f.box(x,y,nose-.096,width+2*horn,bed,.192,sill(stone))
}
const lintel=stockSection('splayed-soffit',[
  [-.5,-.5],[.307,-.5],[.5,-.293],[.5,.466],[.456,.5],[-.5,.5]
])
const pier=stockLoft('splayed-mullion',[-.5,.5].map(y=>[
  [-.5,y,-.5],[.5,y,-.5],[.5,y,.32],[.285,y,.5],[-.285,y,.5],[-.5,y,.32]
]))
export function sashDressings(f,{x,base,top,width,stone,mullions=[],bearing=.12,height=.19}){
  const p=retain(f,'dressed-opening',380)
  weatheredSill(p,x,base,width,stone)
  p.box(x,top+height/2,-.048,width+2*bearing,height,.19,lintel(stone))
  for(const [u,w] of mullions)p.box(u,(base+top)/2,-.045,w,top-base,.175,pier(stone))
}

// A gauged flat arch, a wider key and a narrow returned hood. The five
// joints converge below the opening. Side cuts finish at its springing.
const voussoirs=Array.from({length:5},(_,i)=>{
  const half=.5
  return stockLoft('five-stone-arch-'+i,[-.5,.5].map(y=>{
    const a=(i-2)*(y>0?.2:.162),w=(y>0?.1:.081)-.002
    return [[a-w,y,-half],[a+w,y,-half],[a+w,y,half],[a-w,y,half]]
  }))
})
export function keyedHead(f,{x,top,width,stone,flush=false}){
  const a=retain(f,'flat-arch',380),w=width+.35
  for(const [i,shape] of voussoirs.entries()){
    const key=i===2&&!flush
    const h=flush?.285:key?.212:.188
    a.box(x,top+h/2-(key?.024:0),-.033,w,h,key?.202:.156,shape(stone))
  }
  if(!flush)a.box(x,top+.222,.017,w+.103,.068,.183,nosing(stone))
}

// A cast ventilator set into a brick apron. Fall the louvres outwards.
const black=material('iron','#322e28'),voidColour=material('iron','#171717')
const louvre=stockSection('ventilator-louvre',[
  [-.5,.265],[.45,-.5],[.5,-.26],[-.5,.5]
])(black)
export function airBrick(f,x,y){
  const vent=retain(f,'subfloor-grille')
  vent.box(x,y,.004,.224,.142,.011,voidColour)
  for(const k of sides){
    vent.box(x+k*.107,y,.019,.013,.146,.028,black)
    vent.box(x,y+k*.066,.02,.204,.013,.028,black)
  }
  for(let i=-3;i<=3;i++)vent.box(x+i*.026,y,.026,.006,.121,.014,black)
  for(let i=-1;i<=1;i++)vent.box(x,y+i*.038,.016,.204,.022,.019,louvre)
}

const roll=stockSection('saddleback-wall-brick',[
  [-.5,-.5],[.5,-.5],...Array.from({length:13},(_,i)=>{
    const a=pi*i/12
    return [.5*Math.cos(a),-.18+.68*Math.sin(a)]
  })
])
const edge=stockSection('brick-on-edge',[
  [-.5,-.5],[.5,-.5],[.5,.417],[.462,.5],[-.462,.5],[-.5,.417]
])
const saddle=stockSection('garden-saddle',[
  [-.5,-.422],[-.476,-.5],[-.42,-.5],[-.409,-.402],[-.36,-.402],[-.35,-.5],
  [.35,-.5],[.36,-.402],[.409,-.402],[.42,-.5],[.476,-.5],[.5,-.422],
  [.5,.159],[.065,.5],[-.065,.5],[-.5,.159]
])
const capping=['#763d30','#894538','#834336','#8e4a39'].map(t=>material('brick',t))

// Dimension across the wall follows the coping, not the pier. Keep the
// last brick whole by sharing the small adjustment along the course.
export function wallCoping(f,{x=0,y,z=0,length,round=false,stone}){
  const p=retain(f,'garden-coping')
  const n=Math.max(1,Math.round(length/(stone?.52:round?.116:.077))),pitch=length/n
  const d=stone?.267:round?.192:.236,h=stone?.091:round?.14:.107
  p.box(x,y+.016,z,length,.032,d-.016,material('render','#8f7965'))
  for(let i=0;i<n;i++){
    const piece=stone?saddle(stone):(round?roll:edge)(capping[(i*5+Math.floor(i/3))%4])
    p.box(x+(i+.5)*pitch-length/2,y+.009+h/2,z,pitch-.008,h,d,piece)
  }
}
