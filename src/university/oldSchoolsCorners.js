import {Color} from 'three'
import {building} from '../architecture/building.js'
import {course} from '../architecture/geometry/moulding.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {cuspedHead} from '../architecture/gothic/tracery.js'
import {material} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {face,pi,sides} from '../architecture/range.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {facade} from '../core/facade.js'
import {placed} from '../core/placement.js'
import {door} from './oldSchoolsGates.js'
import {schoolParapet,schoolWindow} from './oldSchoolsWindows.js'

// c.1905. RCHME Oxford, Bodleian ground and first floor plans, Schools
// Quadrangle looking NW and Staircase SW Angle. Both library entrances
// face east. The lights in the returns sit between the door-side lights.
// Cornell, A.D. White collection 15/5/3090.00899 (c.1865–85) shows the
// plainer eastern towers, with the two main strings broken by the windows.
const wall=material('ashlar','#bea988'),stone=new Color('#cfb589')
const levels=[1.52,4.95,8.37,11.83,15.42]
const bed=[[-.025,-.092],[.07,-.092],[.084,-.053],[.16,-.035],
  [.184,-.043],[.184,.014],[.032,.097],[-.025,.097]]
// Plinth and string from the Arts End section. Only the exposed
// part of the upper moulding projects beyond the ashlar below.
const foot=[[-.014,-.54],[.2435,-.54],[.2435,.8435],[-.014,.8435]]
const table=bed.map(([z,h])=>[z+.123,h])
const near=10.325,far=15.25,span=far-near,centre=(far+near)/2

// The blind arcading continues from Arts End round both elbows. A short
// trefoiled head, shared by all the complete cells, sits on splayed
// fillets. The shaft ends against each sill and starts again on the hood.
function head(g,pitch){
  const draw=mouldings(g,185),trace=stoneTrace(draw),r=pitch/2
  const cut=cuspedHead(0,-.32,r-.016,.292)
  const back=cut.map(([x,y])=>[x*(r-.037)/(r-.016),-.32+(y+.32)*.26/.292])
  trace.plane(stone,.065,[[-r,-.32],[-r,0],[r,0],[r,-.32],...cut.slice().reverse()])
  for(let i=1;i<cut.length;i++)
    draw(stone,[...cut[i-1],.065],[...cut[i],.065],[...back[i],-.003],[...back[i-1],-.003])
}

function panelling(order,f,count,cuts){
  const draw=mouldings(f,185),pitch=(f.w-.184)/count
  const at=i=>pitch*(i-count/2)
  function shaft(x,bottom,top){
    if(top<=bottom)return
    const s=[[-.037,-.003],[-.016,.065],[.016,.065],[.037,-.003]]
    for(let j=1;j<s.length;j++){
      const [a,b]=s[j-1],[u,v]=s[j]
      draw(stone,[x+a,bottom,b],[x+u,bottom,v],[x+u,top,v],[x+a,top,b])
    }
  }
  for(let j=1;j<levels.length;j++){
    const lo=levels[j-1]+.08,hi=levels[j]-(j===4 ? .317 : .08)
    const stops=cuts.filter(c=>c.top>lo&&c.bottom<hi)
    const heads=[]
    for(let i=0;i<count;i++){
      const x=at(i+.5)
      if(stops.some(c=>c.top>hi-.32&&Math.abs(c.x-x)<(c.width+pitch)/2))continue
      order.repeat(f,x,hi,0,['head',pitch],g=>head(g,pitch))
      heads[i]=true
    }
    for(let i=0;i<=count;i++){
      const x=at(i),top=hi-((heads[i]||heads[i-1]) ? .32 : 0)
      if(heads[i]!==heads[i-1]){
        const a=x+(heads[i]?-.021:.021)
        draw(stone,[x,top,.065],[x,hi,.065],[a,hi,-.003],[a,top,-.003])
      }
      let y=lo
      for(const cut of stops){
        if(Math.abs(x-cut.x)>cut.width/2+.025)continue
        shaft(x,y,Math.min(top,cut.bottom))
        y=Math.max(y,cut.top)
      }
      shaft(x,y,top)
    }
  }
}

// Clark's window ledges (1906, pp.33–34). Return the sill into
// the stair, with the nosing clear of the strings of the wood flights.
function ledge(f,x,y,w,depth){
  const r=w/2+.05
  course(f,stone,[[x+r,y,-depth],[x-r,y,-depth]],
    [[-.022,-.135],[.045,-.135],[.069,-.092],[.118,-.069],
      [.118,-.017],[.102,-.003],[-.022,-.003]],{range:48})
}

// Clark pp.67–68, green copper on the Schools roofs. The small
// falls within the parapets and positions of the rolls are inferred.
function roof(f,depth,eaves,corner,west){
  const bearing=west ? .31 : 0
  const width=span-.42-bearing,a=corner*(span/2-.42),b=a-corner*width
  const fall=.236,metal='#758c80'
  const z=-(.42+depth)/2
  f.box((a+b)/2,eaves-.102,-(.38+depth)/2,width,.202,depth-.38,'#665f58')
  f.box((a+b)/2,eaves+.085,z,Math.hypot(width,fall),.14,depth-.42,
    metal,0,Math.atan2(-corner*fall,width))
  for(let j=1;j<7;j++){
    const u=-.42-(depth-.42)*j/7
    f.beam(a,eaves+.164-fall/2,u,b,eaves+.164+fall/2,u,.032,'#83998a')
  }
  const apron=bearing+.41
  f.box(b-corner*apron/2,eaves+.12,z,apron,.298,depth-.42,metal)
  if(west){
    // The Arts end wall stops at 14.05, short of the Schools range.
    f.box(-corner*(span/2-.6),(eaves-.54)/2,-depth-.21,1.2,eaves+.54,.42,wall)
    f.block(-corner*(span/2-.6),-depth-.21,1.2,.42)
    f.box(-corner*(span/2-.395),eaves+.097,-depth-.21,1.61,.194,.42,metal)
  }
}

function tower(s,order,k,west){
  const id=(k<0?'N':'S')+(west?'W':'E')
  const depth=west?5.59:4.97,eaves=west?levels[4]:15.96
  const sign=west?1:-1,corner=k*sign
  const g=face(s,west?7.1:30.03,k*centre,sign*pi/2)
  const model=building(g,{id:'old-schools/stair-'+id.toLowerCase(),width:span,depth,
    wall,base:-.54,eaves,period:1905,source:'RCHME Bodleian plans and Schools Quadrangle NW, Cornell 15/5/3090.00899',
    inferred:'Window heights from the strings, roof falls behind parapets.'})
  function elevation(name,plane,width,t){
    plane.cut=facade(plane,width,eaves,-.54,wall,t)
    return model.elevation(name,plane,{width})
  }
  const court=elevation('front',g,span,.38)
  const side=elevation('return',face(g,corner*span/2,-depth/2,corner*pi/2),depth,.42)
  // The front wall runs through. Stop the return on its inner face.
  // At the west end the wing's back wall projects to |Z| = 14.94.
  side.cut(-corner*(depth-.38)/2,(eaves-.54)/2,.38,eaves+.54)
  if(west)court.cut(-corner*(span-.31)/2,(eaves-.54)/2,.31,eaves+.54)
  // Western door positions are approximate. Retain clear headroom
  // beneath the fourth flight where it returns across the doorway.
  const axis=corner*(centre-(west?12.42:13.29))
  court.aperture({x:axis,width:1.8,top:3,part:'door'})
  court.part('door',{kind:'door',x:axis,y:1.5,width:1.8,height:3,
    courseContour:[[-1.17,-.54],[1.17,-.54],[1.17,3.23],[-1.17,3.23]]})
  door(court,axis,id,west,.38)
  const frontCuts=[{x:axis,width:2.34,bottom:-.54,top:3.23}],sideCuts=[]
  function lights(f,cuts,x,rows){
    for(const [sill,height,hood] of rows){
      const width=2.08,clear=west&&sill<11
      f.opening({id:'landing-'+cuts.length,x,y:sill+height/2,kind:'tracery',rise:.23,
        lights:3,bars:0,width,height},()=>schoolWindow(f,{x,sill,height,width,lights:3,head:hood,clear}))
      if(clear)ledge(f,x,sill,width,f===court ? .38 : .42)
      cuts.push({x,width:width+.07,bottom:sill-.099,top:sill+height+(hood ? .115 : 0)})
    }
  }
  if(west){
    // Stone footing under the well inferred. Leave out the oak floor
    // of the entrance landing and its continuation into the reveal.
    const grade=k<0 ? 0 : -.136
    s.box(3.38,grade-.136,k*12.8425,3.74,.272,4.195,'#8c7d69')
    s.box(5.985,grade-.136,k*14.13,1.47,.272,1.62,'#8c7d69')
    lights(court,frontCuts,axis,[[3.75,1.3,true]])
    lights(court,frontCuts,0,[[9.62,1.3,true],[13.21,1.3,true]])
    lights(side,sideCuts,corner*.39,[[1.72,1.24,true],[6.92,1.3,false],[12.04,1.3,true]])
    panelling(order,court,13,frontCuts)
    panelling(order,side,14,sideCuts)
  }else{
    lights(court,frontCuts,axis,[[4.31,1.45,true],[9.45,1.45,true],[14.05,1.45,true]])
    lights(side,sideCuts,corner*.37,[[2.07,1.45,true],[7.15,1.45,true],[12.33,1.45,true]])
  }

  const faces=corner>0?[court,side]:[side,court]
  if(west){
    const belt=perimeter(faces,{closed:false})
    belt.moulding({y:0,colour:'#c1a985',profile:foot})
    belt.moulding({y:.77,colour:'#cfb589',profile:table})
    for(const y of levels.slice(0,4))
      belt.moulding({y,colour:'#cfb589',profile:bed,clearance:.021})
  }
  // The inner range owns the other pinnacle, over the rainwater head.
  schoolParapet(court,-span/2,span/2,[corner*(span/2-.21)],eaves,{left:corner<0,right:corner>0})
  schoolParapet(side,-depth/2,depth/2,[],eaves,{left:corner>0,right:corner<0})
  roof(g,depth,eaves,corner,west)
  // The upper floors of the library are reached on libraryPlan's decks.
  g.block(0,-depth/2,span,depth)
  return faces
}

export function oldSchoolsCorners(s){
  const library=placed(s,0,-25.25,0,.46-s.height)
  const ranges=face(s,0,-25.25)
  const order=gothicOrder(library)
  const east=new Map()
  for(const k of sides){
    tower(library,order,k,true)
    east.set(k,tower(ranges,order,k,false))
  }
  order.finish()
  return east
}
