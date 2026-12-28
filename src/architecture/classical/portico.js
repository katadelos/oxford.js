import {stairApproach} from '../circulation/approach.js'
import {stairs} from '../circulation/stairs.js'
import {datums} from '../geometry/datums.js'
import {placed} from '../../core/placement.js'
import {ionicPilaster} from './pilaster.js'
import {cofferedBarrel} from '../gothic/vaults.js'
import {gutter,downpipe,flashing} from '../roofs/rainwater.js'
import {reliefColour} from '../materials.js'
import {face,pi,sides} from '../range.js'
import {course,profile} from '../geometry/moulding.js'
import {column} from './orders.js'
import {samples,distribute,loft,sweep} from '../geometry/surfaces.js'
import {mouldings} from '../nearby.js'
import {stoneTrace} from '../stoneTrace.js'

const stone=c=>reliefColour(c,'ashlar')
const limestone='#d1bc99'

// The rear of the section is local z=0. Width includes the two exposed
// ends. A supplied path may turn around a bay or continue across a range.
export function sill(f,{x=0,y=0,width=2,style='plain',colour=limestone,path,
    projection=.2,height=.155,returns=0}={}){
  const r=width/2,p=profile(-.06,0,.004),c=stone(colour)
  switch(style){
    case 'gothic':p.projection(.186).beak(.074,.037).fillet(.042).weather(.27,.302);break
    case 'victorian':p.projection(.13).cavetto(.084,.069).fillet(.015).ovolo(.071,.031).fillet(.087).weather(.285,.043);break
    case 'georgian':p.projection(.138).fillet(.035).cymaReversa(.09,.077).astragal(.013).projection(.054).fillet(.062).weather(.282,.047);break
    case 'bracketed':p.projection(.134).ovolo(.078,.089).fillet(.027).projection(.146).fillet(.107).weather(.358,.048);break
    case 'continuous':p.projection(.092).ogee(.119,.103).fillet(.091).weather(.211,.066);break
    case 'plain':p.projection(projection-.017).drip(.033,.016).projection(.044).fillet(height*.74).weather(projection+.06,height*.26);break
    default:throw Error('Unknown sill '+style)
  }
  const h=p.points.at(-1)[1]
  const run=path??[[x-r,y,0],[x+r,y,0]]
  const rail=returns?[[run[0][0],y,-returns],...run,[run.at(-1)[0],y,-returns]]:run
  course(f,c,rail,p.points.map(([d,v])=>[d,v-h]))
  if(style==='bracketed')for(const side of sides){
    const g=face(f,x+side*(r-.181),0)
    const shape=profile(0,0).projection(.064).fillet(.087).cymaReversa(.174,.26).fillet(.087)
    course(g,c,[[-.105,y-h-.434,0],[.105,y-h-.434,0]],shape.points)
  }
}

// Follow a particular arris of a swept section. The offsets at each
// mitre change the usable length of the run, especially on short returns.
// Each band names its section point and receives local +Z facing out.
export function profiledCornice(f,{path,section,colour=limestone,bands=[]}){
  const rows=course(f,stone(colour),path,section,{range:1600})
  for(const {edge,spacing,emit,margin=spacing/2} of bands){
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1][edge],b=rows[i][edge]
      const yaw=Math.atan2(a[2]-b[2],b[0]-a[0])
      if(Math.hypot(b[0]-a[0],b[2]-a[2])<2*margin)continue
      distribute([a,b],{spacing,margin},({point:[x,y,z]})=>emit(face(f,x,z,yaw),y))
    }
  }
}

// The architrave and frieze share the column bearing. The cornice is
// carried independently around the outer returns and through the bed mould.
export function entablature(f,{path,width=8,y=0,depth=1,height=1.4,colour=limestone,
    dentils=0,modillions=0,joints=[],joint=.012}={}){
  const c=stone(colour),rail=path??[[-width/2,y,0],[width/2,y,0]]
  const p=profile(0,0,.004).projection(1).fillet(.088).projection(.025).fillet(.082)
    .projection(.023).fillet(.079).astragal(.019).cavetto(.053,.056)
    .line(-.105,.012).fillet(.284).projection(.055).ovolo(.057,.044)
    .fillet(.038).projection(.073).beak(.055,.025).drip(.043,.025).projection(.047)
    .fillet(.092).line(-.023,.009).cymaRecta(.089,.096).fillet(.04).weather(.201,.044)
  const scale=height/p.points.at(-1)[1]
  const section=p.points.map(([d,v],i)=>[i?depth+height*(d-1):0,v*scale])
  // Run the corner stones through both mitres. Stop the intermediate
  // spans over their supports and recess the mortar inside each joint.
  const span=[rail[0]]
  for(let j=1;j<rail.length;j++){
    const [x,h,z]=rail[j-1],[u,b,v]=rail[j]
    if(joints.length&&v===z&&u>x&&b===h){
      for(const at of joints){
        if(at-joint/2<=span.at(-1)[0]||at+joint/2>=u)throw Error('Misplaced beam joint')
        const left=[at-joint/2,h,z],right=[at+joint/2,h,z]
        course(f,c,[...span,left],section,{range:1600})
        course(f,stone(c).multiplyScalar(.75),[left,right],
          section.map(([d,y])=>[d*.99,y]),{caps:false,range:1600})
        span.splice(0,span.length,right)
      }
    }
    span.push(rail[j])
  }
  course(f,c,span,section,{range:1600})
  function repeat(spacing,block){
    if(!spacing)return
    for(let i=1;i<rail.length;i++){
      const [x,,z]=rail[i-1],[u,,v]=rail[i]
      const length=Math.hypot(u-x,v-z)
      if(length<spacing)continue
      distribute([rail[i-1],rail[i]],{spacing,margin:spacing/2},({point:[a,b,d]})=>{
        block(face(f,a,d,Math.atan2(z-v,u-x)),b)
      })
    }
  }
  repeat(dentils,(g,b)=>g.box(0,b+.654*scale,depth+.133*height,dentils*.57,.113*scale,.17*height,colour))
  repeat(modillions,(g,b)=>{
    const run=modillions*.19
    const shape=profile(depth,b+.514*scale,.006).projection(.094*height)
      .cymaReversa(.172*height,.15*scale).fillet(.06*scale)
    course(g,c,[[-run,0,0],[run,0,0]],shape.points)
  })
}

export function pediment(f,{x=0,y=0,z=0,width=6,rise=1.5,depth=.38,
    round=false,colour=limestone,stonework='#baa584'}={}){
  const r=width/2,c=stone(colour),g=face(f,x,z)
  const path=round?samples(24,t=>[-r*Math.cos(t*pi),y+rise*Math.sin(t*pi),0]):
    [[-r,y,0],[0,y+rise,0],[r,y,0]]
  const draw=mouldings(g,640),trace=stoneTrace(draw)
  const panel=path.map(([x,v])=>[x,v])
  trace.plane(stone(stonework),-.035,panel)
  trace.bevel(c,panel,-.035,panel,-depth)
  trace.plane(c,-depth,panel)
  const k=Math.min(.25,width/25)
  const section=profile(-depth,0,.012).projection(depth+.13*k).fillet(.22*k)
    .cavetto(.32*k,.26*k).projection(.28*k).fillet(.32*k).cymaRecta(.23*k,.31*k).fillet(.101*k)
  course(g,c,path,section.points)
  course(g,c,[[-r-k,y-.85*k,0],[r+k,y-.85*k,0]],profile(-depth,0,.004)
    .projection(depth+.31*k).ovolo(.52*k,.4*k).fillet(.45*k).points)
  if(!round){
    const slope=rise/r,offset=section.points.at(-1)[1]*Math.hypot(1,slope)
    return {rake:u=>y+rise+offset-Math.abs(u-x)*slope}
  }
}

// Soffit recesses share their edge beams. The inner panels close against
// the underside of the slab above and the steps face downwards.
export function coffers(f,{width=6,depth=3,rows=3,columns=6,y=2.8,colour=limestone}={}){
  const c=stone(colour),w=width/columns,d=depth/rows,a=Math.min(w,d)
  for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
    const x=(i+.5)*w-width/2,z=(j+.5)*d
    const ring=(h,t)=>sides.flatMap(k=>[[x+k*(w/2-t*a),y+h*a,z+k*(d/2-t*a)],
      [x-k*(w/2-t*a),y+h*a,z+k*(d/2-t*a)]])
    const bands=[ring(0,0),ring(0,.065),ring(.047,.109),ring(.059,.109),ring(.059,.144),ring(.13,.184)]
    for(let k=1;k<bands.length;k++)loft(f,c,bands.slice(k-1,k+1),{smooth:false})
    mouldings(f,640)(c,...bands.at(-1))
  }
}

export function porchSteps(f,approach,{colour=limestone,trim=colour,deck}={}){
  const {sections,rise,width,landing}=approach
  stairs(f,{sections,rise,guards:[],colour:trim,foundation:-.176,deck})
  f.box(0,rise/2-.088,landing/2,width,rise+.176,landing,colour)
  deck?.([[-width/2,0],[width/2,0],...sections.at(-1).slice().reverse()],rise)
}

// Front plane at zero. The vault, spandrel and archivolt share the exact
// intrados including the coffer lip, even for an elliptical rise.
export function porchArch(f,{width,depth,spring,opening,rise=opening/2,top,
    count=10,rows=4,recess=.051,colour=limestone,trim='#decba7'}){
  if(!(opening>2*recess&&width>opening+.5&&top>=spring+rise+.25))throw Error('Arch exceeds its bearings')
  const arc=cofferedBarrel(face(f,0,-depth/2),{width:opening+2*recess,depth,y:spring,rise:rise+recess,
    count,rows,recess,colour,trim,range:900}).map(([x,y])=>[x,y,0])
  const r=width/2,facePath=[...arc.map(([x,y])=>[x,y]),[r,spring],[r,top],[-r,top],[-r,spring]]
  const trace=stoneTrace(mouldings(f,900)),bed=stone(colour),pale=stone(trim)
  trace.plane(pale,0,facePath)
  trace.plane(bed,-depth,facePath)
  const rim=[...facePath.slice(arc.length-1),facePath[0]]
  loft(f,bed,[0,-depth].map(z=>rim.map(([x,y])=>[x,y,z])),{closed:false,smooth:false,range:900})
  sweep(f,pale,arc,[[0,0],[0,.129],[-.041,.154],[-.092,.154],[-.12,.094],[-.177,.094],
    [-.204,.158],[-.25,.175],[-.25,0]],{up:[0,0,1],caps:true})
}

export function portico(f,{columns=[-4.5,-1.5,1.5,4.5],returns=[1.1],width=10.6,depth=4,
    podium=.72,steps=4,tread=.31,splay=.7,height=7.6,order='ionic',radius=.44,flutes=24,
    beam=1.35,rise=2.29,colour=limestone,trim='#dfcba9',options={},arch,responds=true,
    drain=true,deck,dentils=.256,modillions=.64}={}){
  const projection=depth+1.5*radius,a=width/2-1.36*radius
  if(!(columns.length>=2&&columns.every((x,i)=>Math.abs(x)+radius<=width/2&&(!i||x-columns[i-1]>=2*radius))
    &&returns.every(z=>z>0&&z<depth)&&width>3*radius&&beam>0&&rise>0))
    throw Error('Invalid portico support layout')
  const levels=datums({podium,bearing:['podium',height],spring:['bearing',beam],
    eave:['spring',arch?arch.rise+.37:0],ridge:['eave',rise]})
  const {bearing,eave}=levels
  const approach=stairApproach({width,rise:podium,count:steps,tread,front:projection+steps*tread,splay})
  porchSteps(f,approach,{colour,trim,deck})
  f.footprint(0,projection/2,width,projection)
  for(const x of columns){
    const outer=x===columns[0]||x===columns.at(-1)
    for(const z of outer?[depth,...returns]:[depth]){
      column(f,{x,z,y:podium,height,radius,order,flutes,colour,trim,...options})
      f.obstacle(x,z,2.86*radius,2.86*radius)
    }
    if(responds){
      ionicPilaster(placed(f,x,0,0,podium),{width:2*radius,height,depth:radius*.92,colour})
      f.obstacle(x,radius*.46,2*radius,radius*.92)
    }
  }
  const rail=[[-a,bearing,0],[-a,bearing,depth],[a,bearing,depth],[a,bearing,0]]
  const bays=Math.max(1,Math.round(2*a)),rows=Math.max(1,Math.round(depth))
  if(arch){
    const half=arch.opening/2
    if(columns.some(x=>Math.abs(x)<half+radius*.75))throw Error('Column in arch opening')
    porchArch(face(f,0,projection),{width,depth:projection,spring:levels.spring,top:eave,colour,trim,...arch})
    for(const k of sides){
      const w=width/2-half
      f.box(k*(half+w/2),bearing+beam/2,projection/2,w,beam,projection,colour)
      coffers(face(f,k*(half+w/2),0),{width:w,depth,y:bearing-.14,columns:Math.ceil(w),rows,colour:trim})
      const side=[[k*half,bearing,depth],[k*a,bearing,depth],[k*a,bearing,0]]
      entablature(f,{path:k>0?side:side.reverse(),
        depth:projection-depth,height:beam,colour,dentils,modillions})
    }
  }else{
    entablature(f,{path:rail,depth:projection-depth,height:beam,colour,dentils,modillions,joints:columns.slice(1,-1)})
    const slab=.13*Math.min(2*a/bays,depth/rows)+.012
    f.box(0,bearing+slab+.09,depth/2,2*a,.18,depth,colour)
    coffers(f,{width:2*a,depth,y:bearing,columns:bays,rows,colour:trim})
    const bed=bearing+slab+.18
    f.box(0,(bed+eave)/2,depth/2,2*a,eave-bed,depth,colour)
  }
  const leaf=Math.min(projection*.37,.32),rear=projection-leaf
  pediment(f,{y:eave,z:projection,width,rise,depth:leaf,colour:trim})
  const roof=mouldings(f,640),slate=reliefColour('#676a6c','slate')
  const ridge=[0,levels.ridge,0]
  roof(stone(colour),[-width/2,eave,0],[width/2,eave,0],ridge)
  for(const k of sides){
    const x=k*width/2,edge=[x,eave,0]
    roof(slate,ridge,edge,[x,eave,rear],[0,levels.ridge,rear])
    if(!drain)continue
    flashing(f,{path:[edge,ridge]})
    const run=[[x,eave,0],[x,eave,rear]]
    gutter(f,{path:k<0?run:run.reverse()})
    const u=x+k*.115
    downpipe(f,{path:[[u,eave-.335,.17],[u,eave-.55,.17],[u,podium+.14,.17],[u,podium+.05,.32]]})
  }
  return {levels,approach}
}
