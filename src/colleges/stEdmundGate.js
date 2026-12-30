import {retain} from '../core/placement.js'
import {facingDepth} from '../core/facade.js'
import {face,gradedSill,pi,sides} from '../architecture/range.js'
import {material,reliefColour,boardColour} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {wallOpening} from '../architecture/masonry/deepOpening.js'
import {stoneBed} from '../architecture/masonry/jointedStone.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {sweep,samples,revolve,loft} from '../architecture/geometry/surfaces.js'

const dress=reliefColour('#d0b997','ashlar'),lip=reliefColour('#dfcca9','ashlar')
const iron=reliefColour('#3e3b35','iron'),nail=reliefColour('#635849','iron')
const oak=material('wood','#66422b'),plaster=reliefColour('#cbbda6','render')
const half=.96,spring=2.25,rise=.579,base=-.86

// RCHME Oxford pp.101–2, three centres at both mouths. Choose a
// short radius at each shoulder. Internal tangency then determines
// the centre under the crown. Carry the very same bed into the oak.
function basket(a,y,h,r){
  const dx=a-r,d=h-r,R=r+(dx*dx+d*d)/(2*d),drop=R-h
  const angle=Math.atan2(drop,dx)
  const side=samples(12,t=>[dx+r*Math.cos(t*angle),y+r*Math.sin(t*angle)])
  for(const [x,v] of samples(15,t=>{
    const u=angle+(pi/2-angle)*t
    return [R*Math.cos(u),y-drop+R*Math.sin(u)]
  }).slice(1))side.push([x,v])
  const arch=[...side.slice(0,-1).map(([x,y])=>[-x,y]),...side.reverse()]
  const height=(x,out=0)=>x>dx+(r+out)*Math.cos(angle)
    ?y+Math.sqrt((r+out)**2-(x-dx)**2)
    :y-drop+Math.sqrt((R+out)**2-x*x)
  return {arch,cut:[[-a,base],...arch,[a,base]],height}
}

const mouth=basket(half,spring,rise,.348)
const impost=profile(-.009,-.141).projection(.128).line(.007,.007).fillet(.018)
  .cavetto(.036,.047).projection(.009).fillet(.008).projection(.013).fillet(.054)
  .weather(.039,.007).projection(-.163).points
const hood=profile(.003,.08).projection(.092).fillet(.013).cavetto(.033,.038)
  .fillet(.008).projection(.015).fillet(.012).ovolo(.018,.029).fillet(.015).projection(-.158).points

// From the bed outwards. On the north and south jambs these successive
// faces run into the impost. The three-centred upper member starts again
// on its top bed. Keep the two spandrels inside the square frame.
function opening(f,lane){
  const frame=retain(f,'passage'),quad=mouldings(frame,900),draw=stoneTrace(quad)
  const outer=lane?1.438:1.234,head=2.949
  const cheek=[[-half,base],[-outer,base],[-outer,head],[outer,head],[outer,base],[half,base]]
  // The July 2022 lane close view shows two shallow sunk triangles.
  // Leave an even land above the arch, including the turn of the haunch.
  const pockets=lane?sides.map(k=>[[k*1.012,2.89],...samples(11,t=>{
    const x=.608+.404*t
    return [k*x,mouth.height(x,.192)]
  })]):[]
  draw.plane(dress,.078,[...cheek,...mouth.arch.slice().reverse()],pockets)
  for(const cut of pockets){
    const bed=insetContour(cut,.013)
    draw.bevel(lip,cut,.078,bed,.054)
    draw.plane(bedStone,.054,bed)
  }
  for(let i=1;i<4;i++){
    const a=cheek[i],b=cheek[i+1]
    quad(dress,[...a,0],[...a,.078],[...b,.078],[...b,0])
  }
  for(const k of sides){
    const u=k*half,v=k*outer,w=lane?.16:.098
    const {block}=stoneBed(frame,{arris:.004})
    const pilaster=v-k*w
    // The long lower shafts are plain, with fine beds across them.
    for(const [a,b] of [[-.36,.47],[.475,1.298],[1.303,spring-.141]]){
      block([[v,a],[v,b],[pilaster,b],[pilaster,a]],.126,.134,dress)
      block([[u,a],[u,b],[pilaster,b],[pilaster,a]],.092,.1,dress)
    }
    const path=[[u-k*.027,spring,0],[v+k*.035,spring,0]]
    course(f,lip,k>0?path:path.reverse(),impost)
    const plinth=profile(0,-.39).projection(.19).fillet(.808).weather(.044,.048)
      .projection(-.146).points
    course(f,bedStone,[[Math.min(u,v)-.012,0,0],[Math.max(u,v)+.012,0,0]],plinth)
  }
  const arris=lane?[[0,0],[0,.076],[.018,.094],[.155,.094],[.161,.088],[.161,.06]]:
    [[0,0],[0,.071],[.008,.079],[.021,.079],[.025,.075],[.025,.062],[.037,.062],
      [.039,.074],[.048,.086],[.063,.095],[.079,.099],[.114,.099],[.124,.089],[.124,.06]]
  const curve=path=>sweep(f,lip,path.map(([x,y])=>[x,y,0]),arris.map(([d,z])=>[-d,z]),
    {up:[0,0,1],closed:true,caps:true,range:900})
  curve(mouth.arch)
  if(!lane)for(const k of sides){
    const path=[[k*half,.466],[k*half,spring-.141]]
    curve(k<0?path:path.reverse())
  }
  // The wide ears sit one course above the impost. The inside edge
  // returns under each ear before running up to the lintel.
  const a=lane?1.126:1.088,b=lane?1.328:1.194,h=lane?2.638:2.718
  const ear=[[-a,spring],[-a,h],[-b,h],[-b,head],[b,head],[b,h],[a,h],[a,spring]]
  sweep(f,lip,ear.map(([x,y])=>[x,y,0]),hood.map(([z,d])=>[.08-d,z]),
    {closed:true,up:[0,0,1],caps:true,range:800})
  if(!lane)course(f,dress,[[-1.409,3.115,0],[1.409,3.115,0]],
    profile(-.02,-.068).projection(.18).ovolo(.035,.051).fillet(.041).weather(.081,.025).projection(-.114).points)
}

const bedStone=reliefColour('#b0a28a','ashlar')
const round=r=>samples(12,t=>[r*Math.cos(2*pi*t),r*Math.sin(2*pi*t)],true)

// The pin is let into the return of the jamb, with the eye of the
// strap between two collars. The strap tapers from the pin to a palm.
function strap(f,k,y){
  const x=k*.449
  const ironwork=stoneTrace(mouldings(f,185))
  const blade=[[0,-.044],[.092,-.044],[.131,-.033],[.642,-.021],[.715,-.019],
    [.763,-.041],[.806,-.035],[.846,0],[.806,.035],[.763,.041],[.715,.019],
    [.642,.021],[.131,.033],[.092,.044]].map(([u,v])=>[x-k*u,y+v])
  ironwork.plane(iron,.054,blade)
  ironwork.bevel(iron,blade,.054,blade,.039)
  revolve(f,iron,[[-.127,.014],[-.119,.025],[-.096,.025],[-.09,.018],[-.053,.018],
    [-.051,.032],[.05,.032],[.052,.018],[.097,.018],[.105,.026],[.117,.026],[.125,.012]]
    .map(([v,r])=>[y+v,r]),{x,z:.065,steps:16,creases:[2,3,4,5,6,7,8,9,10],caps:true,range:185})
  for(const t of sides){
    f.box(x,y+t*.073,-.067,.046,.034,.268,iron)
    f.cyl(x,y+t*.073,.065,.029,.029,.037,iron,14)
  }
}

function ring(f,k){
  const x=-k*.309,y=1.376
  f.cyl(x,y,.048,.064,.071,.017,iron,20,0,pi/2)
  f.cyl(x,y,.077,.026,.023,.055,nail,14,0,pi/2)
  f.cyl(x,y,.101,.02,.02,.081,iron,12,pi/2)
  // Flat striking face thickens towards the bottom of the forged ring.
  const path=samples(36,t=>[x+.078*Math.sin(2*pi*t),y+.089*(Math.cos(2*pi*t)-1),.101],true)
  sweep(f,iron,path,round(.011),{loop:true,closed:true,smooth:true,up:[0,0,1],
    scale:t=>1+.45*Math.sin(t*pi)**4,range:185})
  f.cyl(x,y-.181,.063,.032,.037,.045,nail,14,0,pi/2)
}

function gateLeaf(s,k,bottom){
  const f=retain(face(s,k*.917,-.893,-k*pi/2),'passage')
  const pitch=.94/7,board=stoneTrace(mouldings(f,380))
  // Upright boards, their upper ends cut at the closed arch. A 3 mm
  // bevel meets the square shoulder of the next tongue.
  for(let i=0;i<7;i++){
    const a=i*pitch+.001,b=(i+1)*pitch-.001
    const pt=(t,h)=>[k*(t-.47),h]
    const cut=[pt(a,bottom),pt(b,bottom),...samples(7,t=>{
      const u=b+(a-b)*t
      return pt(u,mouth.height(u+.016)-.029)
    })]
    const colour=boardColour(i%2?'#65432e':'#60402d',([x,y,z])=>[y,x+z])
    const front=insetContour(cut,.003)
    board.plane(colour,.04,front)
    board.bevel(colour,front,.04,cut,.037)
    board.bevel(colour,cut,.037,cut,-.016)
    board.plane(colour,-.016,cut)
    if(i<6){
      const h=mouth.height(b+.018)-.041-bottom
      f.box(k*(b+.001-.47),bottom+h/2,.01,.018,h,.014,oak)
    }
    for(const y of [.31,.987,1.614,2.047]){
      const u=k*((a+b)/2-.47),z=y===.31||y===2.047?.054:.04
      // Five millimetres of faceted crown above the square shank.
      const rows=[[.014,z-.003],[.016,z+.002],[.009,z+.007]].map(([r,w])=>
        samples(8,t=>[u+r*Math.sin(2*pi*t),y+r*Math.cos(2*pi*t),w],true))
      loft(f,nail,rows,{caps:true,smooth:false,range:185})
    }
  }
  for(const y of [.31,.987,1.614,2.047]){
    f.box(0,y,-.041,.934,.153,.05,oak)
    if(y===.31||y===2.047)strap(f,k,y)
  }
  if(k===1)ring(f,k)
  f.obstacle(0,0,.94,.118)
}

export function passage(model,s,{wall,depth,eaves}){
  // OS 25-inch, axis across the lane to the grass. The long tunnel
  // behind the dressed mouths is an inference. Give the taller meeting
  // stiles their own pocket before springing the lime-plastered vault.
  const top=3.151,bearing=(s.w-2*half)/2
  const inner=basket(1.041,2.341,.553,.31),pocket=basket(1.111,2.822,.201,.117)
  const layer=(depth,profile,colour)=>({depth,cut:profile.cut,colour})
  wallOpening(s,{width:s.w,base,top,depth,front:wall,back:wall,endCaps:false,layers:[
    layer(0,mouth),layer(.338,mouth,dress),layer(.37,pocket,bedStone),layer(1.436,pocket,plaster),
    layer(1.494,inner,bedStone),layer(depth-.412,inner,plaster),
    layer(depth-.349,mouth,dress),layer(depth,mouth,dress)]})
  s.box(0,(eaves+top)/2,-depth/2,s.w,eaves-top,depth-2*facingDepth,wall)
  const faces=[s,face(s,0,-depth,pi)].map((plane,i)=>{
    const f=model.elevation(i?'court':'front',plane,{base:top,skin:true})
    const edge=i?1.246:1.45
    f.part('passage',{kind:'passage',x:0,y:(spring+rise)/2,z:-depth/2,width:2*half,
      height:spring+rise,spring,rise,depth,intrados:mouth.arch,
      courseContour:[[-edge,base],[-edge,top],[edge,top],[edge,base]]})
    opening(f,!i)
    return f
  })
  const bottom=gradedSill(s,0,half*2,.101,-.865)
  for(const k of sides){
    s.block(k*(half+bearing/2),-depth/2,bearing,depth)
    gateLeaf(s,k,bottom)
    const side=face(s,k*1.041,0,-k*pi/2)
    const line=[-1.494,-depth+.412].map(z=>[k*z,0,0])
    if(k>0)line.reverse()
    course(side,oak,line,[[-.005,-.23],[.024,-.23],[.024,.183],[.019,.191],[.019,.201],[0,.217]])
    course(side,dress,line.map(([x])=>[x,2.341,0]),[[-.001,-.089],[.018,-.089],[.018,-.071],
      [.026,-.071],[.047,-.036],[.051,-.036],[.051,-.012],[.045,-.006],[0,0]])
  }
  return faces
}
