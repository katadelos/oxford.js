// Freely grouped lights cut out of a rectangular dress or a single arch.
// The drawing is relative to the sill. A flat head can have a row of
// pierced panels above the principal cusps. The intervening stone remains
// continuous, even where a transom would run into the top of a cusp.
import {placed,retain} from '../core/placement.js'
import {stockSection} from './geometry/stock.js'
import {archPath,section} from './profiles.js'
import {reliefColour,material} from './materials.js'
import {insetContour,stoneTrace} from './stoneTrace.js'
import {cuspedHead,traceryLayout} from './gothic/tracery.js'
import {diamondQuarries} from './craft/leaded.js'
import {mouldings} from './nearby.js'
import {glassFaces} from './masonry/deepOpening.js'

const iron=material('iron','#3d3936')
const came=material('lead','#4b4946')
const arris=[[-.005,-.016],[-.005,.023],[.006,.04],[.014,.043],[.027,.031],[.031,.021],[.041,.021],[.041,-.014]]

// Millimetres relative to the cut. The glass beds into the high end.
// Cut the throat into the soffit 15 mm back from the nose, leaving a
// sharp 4 mm arris on the face. One wash spans the whole set of lights.
const wash=stockSection('dressed-tracery-wash',[
  [-145,-34],[52,-34],[54,-28],[56,-26],[60,-26],[62,-28],[63,-34],
  [72,-34],[76,-30],[76,8],[72,12],[16,34],[-38,54],[-139,76],[-145,76]
].map(([z,y])=>[(z+34.5)/221,(y-21)/110]))

export function stoneWash(f,{x=0,sill,width,stone,ear=.018}){
  f.box(x,sill+.021,-.0345,width+ear*2,.11,.221,wash(material('ashlar',stone)))
}

// Keep the widths and curves of a measured tracery layout. Seat only
// the bottom tier in the sloping stone, leaving the transoms untouched.
export function traceriedLights(f,{design,width,height,rise,...spec}){
  const {holes}=traceryLayout({width,height,rise,design})
  cutLights(f,{...spec,width,height,rise,holes})
}

export function archedLight(x,foot,width,spring,rise,{cusps=0,round=false,glass}={}){
  const r=width/2
  const head=cusps?cuspedHead(x,spring,r,rise,cusps):archPath(x,spring,r,rise,!round)
  return {mouth:[[x-r,foot],...head,[x+r,foot]],maxBevel:.027,glass,x,foot,width,spring}
}

// Rectangular quarries. Intersect each lead with the true sides of the
// splay, including any separate intervals inside a cusped head.
function grid(f,throat,pitch,z){
  for(const axis of [0,1]){
    const values=throat.map(p=>p[axis]),a=Math.min(...values),b=Math.max(...values)
    const n=Math.max(1,Math.round((b-a)/(axis?pitch*1.24:pitch)))
    for(let i=1;i<n;i++){
      const u=a+(b-a)*i/n,cuts=[]
      for(let j=0;j<throat.length;j++){
        const p=throat[j],q=throat[(j+1)%throat.length]
        if((p[axis]<u)===(q[axis]<u))continue
        const t=(u-p[axis])/(q[axis]-p[axis])
        cuts.push(p[1-axis]*(1-t)+t*q[1-axis])
      }
      cuts.sort((a,b)=>a-b)
      for(let j=1;j<cuts.length;j+=2){
        const v=(cuts[j-1]+cuts[j])/2,d=cuts[j]-cuts[j-1]
        if(d>.009)f.box(axis?v:u,axis?u:v,z+.005+axis*.002,axis?d:.009,axis?.009:d,.011,came)
      }
    }
  }
}

export function cutLights(f,{id,x=0,sill,width,height,rise=0,holes,lights,stone,trim=stone,glass='#42484f',
    pitch=.162,square=false,shutter=false,depth=.139,lancet=false,sharedSill=false}){
  const r=width/2
  const foot=Math.min(...holes.flatMap(h=>h.mouth.map(p=>p[1])))
  const cuts=holes.map(h=>({...h,mouth:h.mouth.map(([x,y])=>[x,y===foot?.027:y])}))
  f.opening({id,x,y:sill+height/2,width,height,rise,kind:rise?'tracery':'square',lights,bars:0},(_,wall)=>{
    const g=placed(f,x,0,0,sill)
    const panel=retain(g,shutter?'sound-boards':'quarry-bars')
    const draw=mouldings(g,1150),trace=stoneTrace(draw)
    const glaze=shutter?trace:stoneTrace(glassFaces(g,1151))
    const face=reliefColour(stone,'ashlar'),edge=reliefColour(trim,'ashlar')
    const head=rise?archPath(0,height-rise,r,rise,true,22):[[-r,height],[r,height]]
    const border=[[-r,0],...head,[r,0]]
    trace.plane(face,.016,border,cuts.map(h=>h.mouth))
    if(rise)for(const k of [-1,1]){
      const cheek=head.filter(([x])=>k*x>=0)
      trace.plane(reliefColour(wall,'ashlar'),0,[...cheek,[k*r,height]])
    }
    const path=lancet?cuts[0].mouth:border
    section(path,arris,(...q)=>draw(edge,...q))
    for(const hole of cuts){
      const {mouth}=hole,throat=insetContour(mouth,Math.min(.022,hole.maxBevel))
      trace.bevel(edge,mouth,.016,throat,-.038)
      trace.bevel(face,throat,-.038,throat,-depth)
      glaze.plane(reliefColour(shutter?'#242421':hole.glass??glass),-depth,throat)
      if(!shutter&&!square)diamondQuarries(g,throat,{z:.012-depth,pitch,range:135})
    }
    for(const {x:u,foot,width:w,spring,mouth,maxBevel} of cuts){
      if(square)grid(g,insetContour(mouth,Math.min(.022,maxBevel)),pitch,-depth)
      if(!w)continue
      if(shutter){
        const n=Math.round((spring-foot)/.151)
        for(let i=0;i<n;i++){
          const y=foot+(spring-foot)*(i+.5)/n
          panel.box(u,y,-.069,w-.041,.041,.176,iron,0,0,.84)
          panel.box(u,y-.068,-.009,w-.041,.017,.018,came)
        }
        continue
      }
      const n=Math.ceil((spring-foot)/.61)
      for(let i=1;i<n;i++){
        const y=foot+(spring-foot)*i/n
        panel.box(u,y,.031-depth,w-.031,.024,.022,iron)
        for(const k of [-1,1])panel.box(u+w*k*.25,y,.045-depth,.009,.043,.011,came)
      }
    }
    if(!sharedSill)stoneWash(g,{width,sill:0,stone})
  })
}

export function squareLights(f,{width,height,lights,panels=false,cusps=3,round=false,
    arch=.32,jamb=.115,bar=.126,shutter=false,...options}){
  const holes=[],w=(width-2*jamb-(lights-1)*bar)/lights
  const top=height-jamb,head=panels?top-.221*height:top
  for(let i=0;i<lights;i++){
    const x=(i-(lights-1)/2)*(w+bar)
    holes.push(archedLight(x,jamb,w,head-arch,arch,{cusps,round}))
    if(panels)for(const k of [-1,1]){
      const a=(w-.071)/2
      holes.push(archedLight(x+k*(a+.071)/2,head+.092,a,top-.19,.19,{cusps:3}))
    }
  }
  cutLights(f,{...options,width,height,lights,holes,shutter})
}
