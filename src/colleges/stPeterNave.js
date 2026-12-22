import {naveTimber} from './stPeterTimber.js'
import {Color} from 'three'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides} from '../architecture/range.js'
import {facade} from '../core/facade.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {section,archPath} from '../architecture/profiles.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {diamondQuarries} from '../architecture/craft/leaded.js'
import {downpipe} from '../architecture/roofs/rainwater.js'

const length=24.34,width=8.36,eaves=9.17,rise=1.58
const rubble=material('rubble','#b29978'),ashlar=material('ashlar','#c8b593')
const dress=new Color('#d4c2a1'),stone=new Color('#c8b593'),shade=new Color('#998466')
const glass=new Color('#77838b'),iron=new Color('#464341')
const sill=profile(-.004,0,.004).projection(.101).fillet(.074).weather(.109,.073).points
const drip=profile(-.06,0,.004).projection(.117).fillet(.036).ovolo(.068,.059)
  .projection(.034).drip(.037,.021).fillet(.06).weather(.172,.041).points

// Lower lights taper to cusps on both sides. Keep a finite arris at
// each re-entrant point so the chamfer follows the stone, not the chord.
const five=[[1,0],[.975,.177],[.871,.328],[.738,.389],[.588,.39],
  [.741,.506],[.738,.643],[.621,.731],[.486,.754],[.326,.638],
  [.344,.795],[.267,.908],[.147,.968],[0,1]]
const three=[[1,0],[.967,.177],[.885,.314],[.736,.394],[.498,.367],
  [.55,.534],[.52,.653],[.407,.799],[.238,.91],[0,1]]
function light(x,b,t,r,h,shape=five){
  const half=k=>shape.map(([u,v])=>[x+k*u*r,t-(1-v)*h])
  return [[x-r,b],...half(-1),...half(1).reverse().slice(1),[x+r,b]]
}

// The western cinquefoils carry two paired outer forks and two tiers
// of little central lights. Coordinates above the spring are fractions
// of half span and head rise, traced at 85°/52° in panorama 3jfuMqpjLYSMApeFXC6vdQ.
function westCuts(b,s,r,h){
  const holes=Array.from({length:5},(_,i)=>light((i-2)*.386*r,b+.087,s-.032,.16*r,.46))
  for(const k of sides){
    const p=path=>holes.push(path.map(([x,y])=>[k*x*r,s+y*h]))
    for(const [low,top] of [[.006,.413],[.468,.836]])
      holes.push(light(k*r*.092,s+h*low,s+h*top,r*.068,h*.087,three))
    p([[.236,.102],[.225,.797],[.261,.818],[.297,.803],[.314,.772],[.343,.775],
      [.372,.751],[.367,.444],[.316,.362],[.271,.255]])
    p([[.405,.532],[.405,.724],[.48,.664],[.447,.636]])
    p([[.245,-.097],[.263,-.026],[.287,.071],[.33,.189],[.39,.313],[.391,.02],[.324,.001]])
    p([[.43,.002],[.43,.37],[.477,.482],[.519,.423],[.587,.362],[.587,-.034],[.502,-.001]])
    p([[.624,-.054],[.624,.354],[.691,.406],[.723,.364],[.752,.304],[.752,.011],[.694,.007]])
    p([[.508,.521],[.595,.612],[.66,.513],[.605,.429]])
    p([[.79,.009],[.79,.334],[.847,.244],[.911,.123],[.938,-.04],[.88,.003]])
  }
  return holes
}

// Work inward from the rectangular cut. The splay, quirk and rebate
// follow the same tangent two-centred arch. The interior splay returns to
// the back of the pierced order, without a solid core behind the glass.
function tracery(f,id,x,b,s,r,h,n,cuts,inset=.249){
  const g=face(f,x,0),top=s+h
  f.opening({id,x,y:(b+top)/2,width:2*r,height:top-b,kind:'tracery',lights:n,
    rows:12,bars:n===4?1:0,rise:h},()=>{
    const draw=mouldings(g,900),trace=stoneTrace(draw),glaze=stoneTrace(glassFaces(g,900))
    const path=d=>[[-r+d,b+d*.48],...archPath(0,s,r-d,h-d,true,14),[r-d,b+d*.48]]
    const outer=path(0)
    for(const k of sides){
      const panel=[...outer.slice(1,-1).filter(([u])=>u*k>=0),[k*r,top]]
      trace.plane(stone,0,panel)
      trace.plane(stone,-.65,panel)
    }
    const lips=[[0,0],[.106,.031],[.129,.087],[.225,.116],[.285,.116],[.674,.322],[.748,.349],
      [.748,.414],[.849,.459],[1,.476]]
    for(let i=1;i<lips.length;i++){
      const [u,v]=lips[i-1],[a,z]=lips[i]
      trace.bevel(i===4||i===7?shade:i===5?stone:dress,path(u*inset),-v*.76,path(a*inset),-z*.76)
    }
    const holes=cuts(b+inset*.48,s,r-inset,h-inset)
    trace.plane(dress,-.362,path(inset),holes)
    const main=n===4?8:n
    const panes=holes.map((hole,j)=>insetContour(hole,j<main?.023:.011))
    trace.plane(stone,-.45,path(inset),panes)
    trace.bevel(dress,path(inset),-.45,path(0),-.65)
    const detail=mouldings(g,150)
    for(const [j,hole] of holes.entries()){
      const inner=panes[j]
      trace.bevel(stone,hole,-.362,inner,-.405)
      trace.bevel(shade,inner,-.405,inner,-.45)
      glaze.plane(glass,-.45,inner)
      if(j<main){
        for(const z of [-.443,-.457])diamondQuarries(g,inner,{z,pitch:.181,gauge:.012})
        const [[a,low],[,shoulder]]=inner,c=inner.at(-1)[0]
        for(let y=low+.429;y<shoulder-.12;y+=.54)for(const z of [-.421,-.473])
          detail(iron,[a,y,z],[c,y,z],[c,y+.029,z],[a,y+.029,z])
      }
    }
    section(outer.slice(1,-1),[[0,-.012],[0,.036],[.033,.073],[.044,.122],[.123,.14],
      [.154,.079],[.154,-.006]],(...p)=>draw(dress,...p))
    for(const k of sides)g.box(k*(r+.079),s,.042,.204,.114,.24,ashlar)
    course(g,dress,[[-r-.095,b-.147,0],[r+.095,b-.147,0]],sill)
  })
}

function paired(b,s,r,h){
  const holes=sides.map(k=>light(k*.468*r,b+.037,s+.084,.396*r,.324*h,three))
  holes.push([[0,.193],[-.313,.428],[-.267,.591],[0,.846],[.267,.591],[.313,.428]]
    .map(([u,v])=>[u*r,s+v*h]))
  for(const k of sides)holes.push([[.417,.175],[.612,.164],[.822,.049],[.761,.296],[.571,.493]]
    .map(([u,v])=>[k*u*r,s+v*h]))
  return holes
}

// The four-light south opening has stone through the middle, with
// cusping under the transom as well as under the traceried head.
function southCuts(b,s,r,h){
  const holes=[]
  for(let j=0;j<2;j++)for(const i of [-3,-1,1,3]){
    holes.push(light(i*.235*r,j?3.909:b+.072,j?s-.077:3.744,.198*r,.334,three))
  }
  for(const k of sides){
    for(const [a,t] of [[.123,.838],[.357,.717],[.588,.523]]){
      holes.push(light(k*a*r,s-.012,s+h*t,.084*r,.139,three))
    }
    holes.push([[.738,-.012],[.791,.314],[.874,.22],[.934,.037],[.902,-.042]]
      .map(([u,v])=>[k*r*u,s+h*v]))
  }
  return holes
}

function doorway(f,x){
  const g=face(f,x,0),y=2.25,r=.9
  f.cut(x,1.575,2*r,3.15)
  f.part('south-door',{x,y:1.575,width:2*r,height:3.15,kind:'passage',spring:y,rise:r,depth:.65})
  const path=archPath(0,y,r,r,false,12),draw=mouldings(g,900),trace=stoneTrace(draw)
  for(const k of sides){
    const corner=[...path.filter(([u])=>k*u>=0),[k*r,y+r]]
    trace.plane(stone,0,corner)
    trace.plane(stone,-.65,corner)
  }
  section([[-r,0],...path,[r,0]],[[0,0],[0,-.574],[.041,-.65],[.097,-.65]],
    (...p)=>draw(dress,...p))
}

function southWall(f){
  const mid=(length+.65)/2
  for(const [a,b] of [[.65,9.58],[11.38,length]])f.block((a+b)/2-mid,-.325,b-a,.65,false)
  doorway(f,10.48-mid)
  tracery(f,'west-pair',3.19-mid,3.551,6.046,.773,1.047,2,paired,.144)
  tracery(f,'low-side',5.237-mid,1.051,2.422,.537,.741,2,paired,.105)
  tracery(f,'east-pair',15.56-mid,3.684,6.17,.697,1.03,2,paired,.134)
  tracery(f,'south-four',20.12-mid,1.592,6.235,1.629,1.815,4,southCuts,.194)
  const x=6.177-mid
  downpipe(f,{path:[[x,8.395,.145],[x,.713,.145],[x,.571,.307]]})
}

// The western doorway was blocked in the survey period. Keep the old
// arch orders in front of the recessed rubble infill and solid inside.
function westDoor(f){
  const spring=1.637,r=1.012,head=2.831,b=-1.2
  f.cut(0,(b+head)/2,2*r,head-b)
  f.part('blocked-door',{x:0,y:head/2,width:2*r,height:head,kind:'recess',spring})
  const draw=mouldings(f,900),trace=stoneTrace(draw)
  const arc=archPath(0,spring,r,head-spring,true,14)
  for(const k of sides)trace.plane(stone,0,[...arc.filter(([u])=>k*u>=0),[k*r,head]])
  section([[-r,b],...arc,[r,b]],[[0,0],[0,.014],[-.045,.049],[-.078,.049],[-.11,.012],
    [-.11,-.041],[-.143,-.071],[-.155,-.101],[-.196,-.113],[-.216,-.15],[-.216,-.183],
    [-.257,-.221],[-.276,-.258],[-.276,-.336]],(...p)=>draw(dress,...p))
  f.box(0,(b+head)/2,-.489,2*r,head-b,.322,rubble)
  // Fill only the spandrels at the back of the orders, above the blocking.
  for(const k of sides){
    const a=archPath(0,spring,r-.276,head-spring-.3,true,14)
    trace.plane(shade,-.326,[...a.filter(([u])=>k*u>=0),[k*(r-.276),head-.3]])
  }
  f.box(0,.106,.036,2.082,.113,.447,ashlar)
}

function weatheredButtress(west,k){
  // Diagonal west buttresses on Taunt's 1907 plan. Carry the outer
  // corners back into both returns before stepping them down to grade.
  const f=face(west,k*3.836,-.326,k*pi/4)
  const ring=(y,d,r)=>[[-r,y,-.162],[-r,y,d],[r,y,d],[r,y,-.162]]
  const rows=[[-1.2,2.012,.61],[.483,2.012,.61],[.773,1.824,.557],[2.714,1.824,.557],
    [2.716,1.868,.588],[2.809,1.868,.588],[2.988,1.621,.518],[5.612,1.621,.518],
    [5.615,1.667,.556],[5.708,1.667,.556],[5.927,1.402,.476],[6.877,1.402,.476],
    [8.442,.442,.41],[8.516,.442,.41]]
  const draw=mouldings(f,900)
  for(let i=1;i<rows.length;i++){
    const a=ring(...rows[i-1]),b=ring(...rows[i])
    if([1,3,7,11].includes(i)){
      const [y,d,r]=rows[i],h=y-rows[i-1][0]
      f.box(0,y-h/2,(d-.162)/2,2*r,h,d+.162,rubble)
      continue
    }
    for(let j=0;j<3;j++){
      const colour=i===5||i===9?shade:i===2||i===6||i===10||i===12?dress:stone
      draw(colour,a[j],a[j+1],b[j+1],b[j])
    }
    if(i===rows.length-1)draw(stone,...b)
  }
  f.block(0,.943,1.22,2.134)
}

// The pierced outline is blind against the low wall. Cut four lobes
// through the applied plate and turn their arrises back to the bed.
export function quatrefoil(f){
  const trace=stoneTrace(mouldings(f,185))
  const hole=Array.from({length:32},(_,i)=>{
    const t=i*pi/16,r=.166+.041*Math.cos(t*4)
    return [r*Math.cos(t),r*Math.sin(t)]
  })
  const outer=hole.map(([x,y])=>[x*1.236,y*1.236]),inner=insetContour(hole,.025)
  trace.plane(dress,.044,outer,[hole])
  trace.bevel(stone,outer,.044,outer,-.009)
  trace.bevel(stone,hole,.044,inner,-.017)
  trace.plane(shade,-.017,inner)
}

// Weathered label stops and the projecting drops at the gable ends.
// Retain the mass, brow and open throat rather than assigning portraits.
function spout(f,x,y,projection){
  const draw=mouldings(f,170),r=.143
  const ring=(h,w,z)=>[[-w,h,z],[-w,h,z+.105],[w,h,z+.105],[w,h,z]]
  const bands=[[-.226,.054,-.052],[-.152,.126,.019],[.012,r,.071],[.136,.112,.017],[.209,.056,-.039]]
  for(let i=1;i<bands.length;i++){
    const a=ring(...bands[i-1]),b=ring(...bands[i])
    for(let j=0;j<4;j++)draw(stone,...[a[j],a[(j+1)%4],b[(j+1)%4],b[j]].map(([u,v,z])=>[x+u,y+v,projection+z]))
  }
  f.box(x,y,projection/2,.193,.256,projection+.108,ashlar)
  const dark=new Color('#594434')
  const eye=(u,v,w,h)=>{
    const polygon=Array.from({length:8},(_,i)=>[x+u+Math.cos(i*pi/4)*w,y+v+Math.sin(i*pi/4)*h])
    stoneTrace(draw).plane(dark,projection+.183,polygon)
  }
  eye(0,-.078,.061,.045)
  for(const k of sides){
    eye(k*.061,.017,.032,.018)
    f.beam(x+k*.024,y+.049,projection+.184,x+k*.147,y+.108,projection+.119,.047,ashlar)
  }
}

function parapets(f,west){
  const low=8.813,top=9.7
  f.box(-.325,(low+top)/2,-.137,length,top-low,.334,ashlar)
  const edge=[-length/2-.325,length/2-.325]
  for(const y of [8.745,9.502])course(f,dress,edge.map(x=>[x,y,0]),drip,{range:900})
  repeatRelief(f,Array.from({length:36},(_,i)=>({x:edge[0]+(i+.5)*length/36,y:9.211,z:.032})),quatrefoil)
  const rake=x=>10.01+1.306*Math.max(0,1-Math.abs(x)/3.387)
  const path=[-width/2,-3.387,0,3.387,width/2].map(x=>[x,rake(x),0])
  spout(west,0,rake(0)-.47,.245)
  for(const k of sides){
    spout(west,k*2.32,rake(2.32)-.554,.127)
    spout(west,k*3.973,rake(3.973)-.622,.572)
  }
  const draw=mouldings(west,900)
  for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1],[u,v]=path[i]
    const bottom=a=>eaves+rise*(1-Math.abs(a)/(width/2))
    for(const z of [0,-.34])draw(stone,[x,bottom(x),z],[u,bottom(u),z],[u,v,z],[x,y,z])
    draw(dress,[x,y,-.34],[u,v,-.34],[u,v,0],[x,y,0])
  }
  for(const dy of [-.763,-.115])course(west,dress,path.map(([x,y])=>[x,y+dy,0]),drip,{range:900})
  repeatRelief(west,Array.from({length:14},(_,i)=>{
    const x=(i-6.5)*width/14
    return {x,y:rake(x)-.341,z:.021}
  }),quatrefoil)
}

function roof(s){
  const half=length/2
  roofPlanes(s,{wings:[{width:length,depth:width,z:-width/2,y:eaves,rise}],colour:'#77797b'})
  for(const k of sides){
    const z=(-1+k)*width/2
    for(let i=1;i<34;i++){
      const x=-half+length*i/34
      s.beam(x,eaves+.016,z,x,eaves+rise+.016,-width/2,.037,'#666963')
    }
  }
  s.box(0,eaves+rise+.044,-width/2,length,.111,.228,'#898a89')
}

export function stPeterNave(root){
  const s=face(root,length/2,0)
  const model=building(s,{id:'st-peter-east/nave',period:1910,width:length,depth:width,eaves,base:-1.2,wall:rubble,
    source:'OS east plate. Taunt POX0096135 (1907), POX0096091, POX0096146 (1870–80) south, POX0079247 and POX0077113. St Edmund Hall, St Peter-in-the-East visitor guide pp. 1–3. Queen’s Lane Street View July 2022 (834.68,143.06), west tracery. Earth L22 847,143 south side. Taunt POX0096268 April 1909 seating, POX0108873 roof. CRSBI 7077 font.',
    inferred:'Leadwork, tracery profiles, glass colour and pre-conversion roof covering. Pew counts, lectern, pulpit detail and font placement.'})

  const south=model.elevation('front',face(root,(length+.65)/2,0),{width:length-.65})
  const west=model.elevation('west',face(root,0,-width/2,-pi/2),{width})
  for(const f of [south,west])f.cut=facade(f,f.w,eaves,-1.2,rubble,.65)
  s.footprint(0,-width/2,length,width)
  southWall(south)
  west.block(0,-.325,width,.65,false)
  tracery(west,'great-west',0,3.016,6.92,2.235,2.238,5,westCuts,.293)
  westDoor(west)
  for(const k of sides)weatheredButtress(west,k)
  parapets(south,west)
  roof(s)
  const inside=model.elevation('interior',face(root,21,-4.18,-pi/2),{width:7.06})
  inside.part('pews',{kind:'furniture',x:0,y:1.488,z:5.8,width:6.16,height:1.3})
  inside.part('trusses',{kind:'timber',x:0,y:8.561,z:3.22,width:7.03,height:3.32})
  inside.part('pulpit',{kind:'furniture',x:2.069,y:1.24,z:-1.515,width:1.56,height:2.31})
  const back=model.elevation('western-bay',face(root,.65,-4.18,pi/2),{width:7.06})
  back.part('font',{kind:'furniture',x:-2.079,y:.719,z:2.116,width:1.39,height:1.127})
  back.part('west-reveal',{kind:'tracery',x:0,y:6.021,z:0,width:4.47,height:6.142})
  naveTimber(face(s,-length/2,0))
  west.gable(0,eaves,-.325,.65,rise,width,rubble,pi/2)
}
