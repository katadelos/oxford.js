import {reliefColour} from '../materials.js'
// Junctions return the actual plan to remove from the host slate.
// The pitched plane and the bearing are specified in the same frame.
import {Color} from 'three'
import {costs} from '../../core/inspection.js'
import {face} from '../range.js'
import {mouldings} from '../nearby.js'
import {loft,revolve,sweep} from '../geometry/surfaces.js'
import {stoneTrace} from '../stoneTrace.js'
import {diamondQuarries} from '../craft/leaded.js'
import {openingContour,wallOpening,glassFaces} from '../masonry/deepOpening.js'
import {roofPlanes,roofFootprint} from './roofPlanes.js'
import {stagedTower} from './tower.js'
import {gutter,downpipe,saddle,scupper} from './rainwater.js'

const stone=reliefColour('#c9b391','ashlar'),dress=reliefColour('#e4d1aa','ashlar'),brick=reliefColour('#9e5c40','brick')
const metal=reliefColour('#787778','lead'),glass=new Color('#849998')

// Offset is measured from the centre of the breast to the upper flues.
// Pass the spring and crown in building levels, independently of pitch.
export function roofStack(f,{x=0,z=0,yaw=0,width=1.91,depth=.76,flues=3,
    base=0,shoulder=1,sill=3,top=5,offset=0,arcaded=false,colour=stone,pots=true}={}){
  if(!(base<shoulder-.28&&shoulder<sill&&sill<top-.5&&Number.isInteger(flues)&&flues>=1&&
      width/flues>.29&&depth>.28))throw Error('Invalid stack dimensions')
  const frame=face(f,x,z,yaw),spacing=width/flues
  const g=costs?costs.stack(frame,'roofStack',x,z):frame
  const ring=(h,d,u=0)=>roofFootprint({x:u,width:width+2*d,depth:depth+2*d}).map(([a,b])=>[a,h,b])
  loft(g,colour,[ring(base,.12,-offset),ring(shoulder-.28,.12,-offset),ring(shoulder,0),ring(sill,0)],
    {smooth:false,caps:true})
  const gap=arcaded?spacing*.47:0
  for(let i=0;i<flues;i++){
    const u=spacing*(i-(flues-1)/2),left=i?gap/2:0,right=i<flues-1?gap/2:0
    const w=spacing-left-right,v=u+(left-right)/2
    g.box(v,(top+sill)/2,0,w,top-sill,depth,colour)
    for(const k of [-1,1]){
      g.box(v,(top+sill)/2,k*depth/2,w*.69,top-sill,.079,colour)
      g.box(v,top-.227,k*depth/2,w*.81,.093,.13,dress)
    }
    if(i&&arcaded){
      const cut=openingContour({width:gap,sill,head:top-.22,rise:gap/2})
      wallOpening(face(g,u-spacing/2,depth/2),{width:gap+.014,base:sill,top,depth,
        layers:[{depth:0,cut},{depth,cut}],front:colour,back:colour,lining:colour})
    }
    if(pots){
      const r=Math.min(.192,.32*spacing)
      revolve(g,brick,[[.24,1],[.32,1],[.38,.86],[.83,.79],[.85,.97],[.94,.97],[.94,.69],[.44,.69]]
        .map(([h,d])=>[top+h,d*r]),{x:u,steps:16,creases:[1,2,3,4,5,6],range:640})
      g.cyl(u,top+.447,0,.7*r,.7*r,.024,'#42322a',16)
    }
  }
  loft(g,dress,[[-.149,.013],[-.104,.079],[-.056,.079],[0,.124],[.109,.124],[.142,.159],[.217,.159],[.297,-.014]]
    .map(([h,d])=>ring(top+h,d)),{smooth:false,caps:true})
  return {plan:roofFootprint({x,z,yaw,width,depth})}
}

// The back edges of both cheeks and each gable rake terminate on
// the parent plane. The opening is pentagonal even on an offset roof.
export function dormer(f,{x=0,z=0,y,pitch,opening:w=1.78,lift=1.15,rise=w*.32,colour=stone,
    lights=2,headRise=.148,transom}){
  if(!(w>.61&&lift>.56&&pitch>0&&rise>0&&Number.isInteger(lights)&&lights>0&&
    (w-.36)/lights>.156&&headRise>=0&&headRise<lift-.36&&
    (transom==null||transom>.25&&transom<lift-headRise-.25)))throw Error('Invalid dormer')
  const g=face(f,x,z),a=w/2,top=y+lift,run=lift/pitch,end=(lift+rise)/pitch
  const cut=openingContour({width:w-.36,sill:y+.153,head:top-.117,rise:headRise})
  const glassLine=openingContour({width:w-.45,sill:y+.198,head:top-.162,rise:headRise})
  wallOpening(g,{width:w,base:y,top,depth:.145,layers:[{cut,depth:0},{cut:glassLine,depth:.061},
    {cut:glassLine,depth:.145}],front:colour,lining:dress})
  stoneTrace(glassFaces(g,640)).plane(glass,-.123,glassLine)
  diamondQuarries(g,glassLine,{z:-.105,pitch:.123,gauge:.013})
  for(let i=1;i<lights;i++){
    const t=i*2/lights-1,h=lift-.187-headRise*(1-Math.sqrt(1-t*t))
    g.box(t*(w-.36)/2,y+.0935+h/2,-.036,.089,h,.125,dress)
  }
  if(transom!=null)g.box(0,y+transom,-.027,w-.349,.105,.139,dress)
  g.box(0,y+.107,.009,w+.105,.092,.233,dress)
  const draw=mouldings(g,1600)
  draw(colour,[-a,top,0],[a,top,0],[0,top+rise,0])
  const faces=[]
  for(const u of [-a,a]){
    draw(colour,[u,y,0],[u,top,0],[u,top,-run])
    faces.push([[u,top,.135],[u,top,-run],[0,top+rise,-end],[0,top+rise,.135]])
    g.beam(u,top-.063,.091,0,top+rise-.063,.091,.128,dress)
  }
  roofPlanes(g,{faces,thickness:.041})
  return {plan:[[-a,0],[a,0],[a,-run],[0,-end],[-a,-run]].map(([u,v])=>[x+u,z+v]),upstand:.063}
}

export function steppedGable(f,{width,y=0,rise,steps=7,depth=.36,colour=stone}){
  if(!(Number.isInteger(steps)&&steps>1&&width>0&&rise>0))throw Error('Invalid stepped gable')
  const a=width/2,d=a/(steps-.5),h=rise/(steps-.5),line=[[-a,y-.43]]
  for(let i=0;i<steps*2-1;i++){
    const u=-a+i*d,v=y+h*(1+Math.min(i,2*steps-2-i))+.094
    line.push([u,v],[u+d,v])
    sweep(f,dress,[[u,v,0],[u+d,v,0]],[[-depth-.061,0],[.061,0],[.061,.074],
      [-depth/2,.118],[-depth-.061,.074]],{closed:true,caps:true})
  }
  line.push([a,y-.43])
  loft(f,colour,[0,-depth].map(z=>line.map(([u,v])=>[u,v,z])),{smooth:false,caps:true,range:1600})
}

// The trough is 32 cm clear. The rainwater head receives a projecting
// spout through a measured gap in the parapet wall.
export function parapetDrain(f,{width,y,height=1.67,outlet=width*.34,depth=.32,base=0}){
  const a=width/2
  for(const k of [-1,1]){
    const end=outlet+k*.157
    f.box((k*a+end)/2,y+.094,depth/2,Math.abs(k*a-end),.308,depth,stone)
  }
  f.box(0,y+.124+height/2,depth/2,width,height-.248,depth,stone)
  f.box(0,(y-.06+base)/2,depth/2,width,y-.06-base,depth,stone)
  sweep(f,dress,[[-a,y+height,0],[a,y+height,0]],
    [[-.073,0],[depth+.073,0],[depth+.073,.108],[depth/2,.165],[-.073,.108]],{closed:true,caps:true})
  gutter(f,{path:[[-a,y,-.32],[a,y,-.32]],parapet:true})
  scupper(face(f,outlet,0),{length:depth+.213,width:.306})
  downpipe(face(f,outlet,depth),{path:[[0,y-.396,.209],[0,y-.511,.209],[0,y-.594,.105],
    [0,base+.1,.105],[0,base,.25]]})
}

export function roofAssembly(f,{style,width=8,depth=5.6,rise=2.45,offset=0,flues=3,hipLeft=1.42,hipRight=.68,
    crossRise=2.08,opening=1.78,lift=1.15,sides=8,upperSides=6,drum=1.14,glazing=1.35,steps=7,parapet=1.67}={}){
  const y=1.05,b=depth/2,wing={width,depth,y,rise,offset},wings=[wing],openings=[]
  const pitch=rise/(b-offset),ridge=y+rise
  if(style==='valley'){
    wing.hip=[hipLeft,hipRight]
    wings.push({x:-width*.082,z:.7*b,y,width:1.4*b,depth:width*.45,rise:crossRise,yaw:Math.PI/2})
  }else if(style==='dormer'){
    const z=b-.35
    if(lift+opening*.32>pitch*(z-offset))throw Error('Dormer above main ridge')
    openings.push(dormer(f,{z,y:y+.35*pitch,pitch,opening,lift}))
  }else if(style==='lantern'){
    const h=ridge+.163,v=h+drum+.18,t=v+glazing+.168
    openings.push(stagedTower(f,{z:offset,curb:{bottom:y},stages:[
      {y:h,top:h+drum,radius:1.092,sides,mode:'open'},
      {y:v,top:v+glazing,radius:.824,sides:upperSides,mode:'glass',brackets:true}],
      crown:{sides:upperSides,seams:1,section:[[t,.837],[t+.315,.788],[t+.484,.694],[t+.66,.452],
        [t+.822,.215],[t+1,.129],[t+1.25,.089]]}}))
  }else if(style==='crowsteps'){
    Object.assign(wing,{depth:width,width:depth,yaw:Math.PI/2})
    steppedGable(face(f,0,b+.36),{width,y,rise,steps})
  }else if(style==='parapet'){
    parapetDrain(face(f,0,b+.32),{width,y:y-.077,height:parapet})
  }else if(['stack','saddle','arcaded'].includes(style)){
    const x=-.57,z=b*.61,d=.76,w=.688*flues,back=z-d/2,level=y+pitch*(b-back)
    openings.push(roofStack(f,{x,z,width:w,depth:d,flues,offset,base:-.49,shoulder:y,
      sill:level+.34,top:ridge+1.573,arcaded:style==='arcaded'}))
    if(style==='saddle'){
      const run=(back-offset)*.58
      saddle(face(f,x,back),{width:w,depth:run,y:level+.016,rise:run*pitch,colour:metal})
    }
  }else throw Error('Unknown roof assembly '+style)
  return roofPlanes(f,{wings,openings,thickness:.122})
}
