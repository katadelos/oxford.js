import {material,reliefColour} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {archPath,section} from '../architecture/profiles.js'
import {line,through,sample} from '../architecture/geometry/sketch.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {cuspedHead,piercedTracery,roundel} from '../architecture/gothic/tracery.js'
import {placed} from '../core/placement.js'
import {sides} from '../architecture/range.js'
import {paintGlass} from './manchesterChapelGlass.js'

// The architect's longitudinal section at HMC, Design & History, gives
// the alternating pairs. The five-light ends DIFFER. Trace from inside
// (Diliff, Chapel Interior 1 & 2, and Commons April 2022 Stained Glass
// 1 & 6), reversed for outside. Harris-47 resolves the bed of the glass,
// bevels and edge around the court rose. Widths of fillets inferred.
const dress=material('ashlar','#dfcaac'),edge=material('ashlar','#b4a081')
const silver='#8b9592',blue='#344461',ruby='#723547',leaf='#425953'
const glassBed=.15,lead=material('lead','#544f48')
const sillSection=profile(-.026,-.182).projection(.17).drip(.024,.009)
  .projection(.025).line(.006,.006).fillet(.047).weather(.19,.114).points
const hood=profile(-.018,-.02).fillet(.064).line(.018,.023).projection(.014)
  .fillet(-.006).projection(.006).fillet(.006).cavetto(.054,.059)
  .ovolo(.022,.016).projection(.026).line(.016,-.017).fillet(-.145).points

// A continuous lead border laps the cement fillet. Turn the cut back
// out behind the glass, so the side of each stone bar has a back arris.
function plate(g,layout,wall){
  piercedTracery(g,layout,{stone:dress,trim:wall,wall,depth:glassBed,pitch:0})
  const stone=stoneTrace(mouldings(g,1150)),came=stoneTrace(mouldings(g,175))
  const cuts=[]
  for(const {mouth,maxBevel} of layout.holes){
    const throat=insetContour(mouth,Math.min(.022,maxBevel))
    const leadWidth=Math.min(.008,maxBevel*.42)
    const lip=insetContour(throat,leadWidth),bead=insetContour(lip,.75*leadWidth)
    came.bevel(edge,throat,-.117,lip,-.136)
    came.bevel(lead,lip,-.136,bead,-.138)
    came.bevel(lead,bead,-.138,bead,-glassBed)
    const back=insetContour(mouth,.005)
    stone.bevel(dress,throat,-glassBed,back,-.205)
    cuts.push(back)
  }
  const {width,height,spring,rise}=layout,r=width/2
  stone.plane(wall,-.205,[[-r,0],[-r,height],[r,height],[r,0]],cuts)
  // The height of the moulded surround follows the same sampled
  // extrusion as the cut, including through the haunch of each spandrel.
  const path=[[-r,0],...archPath(0,spring,r,rise,true,22),[r,0]]
  const draw=mouldings(g,520)
  section(path,[[.01,.075],[.012,.081],[.018,.081],[.021,.077],[.031,.077],
    [.035,.081],[.042,.081],[.048,.075]],(...q)=>draw(dress,...q))
  // A single bar springs into two arches. Retain the small fillet
  // along both sides of its nose and return it down to the sill.
  const stems=layout.holes.filter(h=>h.light).map(h=>h.light)
  const rib=[[-.038,.015],[-.016,.048],[-.014,.054],[-.009,.057],
    [.009,.057],[.014,.054],[.016,.048],[.038,.015]]
  if(stems.length>1)for(const [j,{x,spring}] of stems.entries()){
    const half=(stems[1].x-stems[0].x)/2
    if(j)section([[x-half,.024],[x-half,spring]],rib,(...q)=>draw(dress,...q))
    section(archPath(x,spring,half,half*1.476,true),rib,(...q)=>draw(dress,...q))
  }
  course(g,edge,[[-r-.124,0,0],[r+.124,0,0]],sillSection)
}

function aperture(order,f,id,x,sill,layout,subject){
  const {width,height,spring,rise,holes}=layout
  const lights=holes.filter(h=>h.light).length
  f.opening({id,x,y:sill+height/2,width,height,kind:'tracery',lights,rise,bars:0},(_,wall)=>{
    order.repeat(f,x,sill,0,['chapel',layout],g=>plate(g,layout,wall))
    paintGlass(placed(f,x,0,0,sill),holes,subject)
  })
  order.label(f,{x,spring:sill+spring,width:width+.21,rise:rise+.11,profile:hood,stops:false})
  for(const k of sides){
    const u=x+k*(width/2+.163)
    course(f,edge,[[u-.086,sill+spring,0],[u+.086,sill+spring,0]],
      [[-.018,-.094],[.093,-.094],[.143,-.059],[.143,-.046],[.167,-.043],[.167,.008],[-.018,.008]])
  }
}

function light(x,r,top,h){
  return {mouth:[[x-r,.13],...cuspedHead(x,top-h,r,h,5),[x+r,.13]],
    glass:silver,maxBevel:.022,light:{x,r,spring:top-h}}
}
const hole=(mouth,glass=silver,maxBevel=.017)=>({mouth,glass,maxBevel})
const foil=(x,y,r,n,glass)=>hole(roundel(x,y,r,n),glass,.021)
const mirror=(path,k)=>path.map(([x,y])=>[k*x,y])

// Circular lobes specified by their through-points, separated by a cusp.
// At the foot retain the V splitting around the pointed light below.
function lobes(start,...spans){
  const edges=[]
  for(const [a,b,c,d] of spans){
    const end=c===undefined?[a,b]:[c,d]
    edges.push(c===undefined?line(start,end):through(start,[a,b],end))
    start=end
  }
  return sample(edges,.002)
}
function paired(half){
  return [...half,...mirror(half.slice(1,-1),-1).reverse()]
}

function rose(order,f,x,y,r){
  order.repeat(f,x,y,0,['chapel-rose',r],g=>{
    const ring=roundel(0,0,r)
    const draw=mouldings(g,520)
    section([...ring,ring[0]],[[.026,.012],[.013,.047],[.008,.051],
      [-.008,.051],[-.013,.047],[-.026,.012]],(...q)=>draw(dress,...q))
  })
}

// At Mansfield Road four trefoils point directly outwards. The smaller
// musicians between them and the cinquefoils stand over inverted Vs.
// In the centre only the head and shoulders clear the enclosing ring.
function streetHead(holes){
  holes.push(foil(0,6.94,.32,0,ruby))
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2
    const half=lobes([0,.355],[.131,.33,.207,.289],[.195,.458],
      [.376,.611,.116,.718],[.144,.917,0,.985])
    holes.push(hole(paired(half).map(([x,y])=>[x*Math.cos(a)+y*Math.sin(a),
      6.94+y*Math.cos(a)-x*Math.sin(a)]),leaf))
  }
  for(const k of sides){
    holes.push(foil(k*1.49,6.33,.33,4,ruby))
    for(const path of [
      [[.57,7.762],[.795,7.538],[.627,7.571]],
      [[.56,6.112],[.783,6.318],[.613,6.287]],
      [[.06,5.72],[.395,5.642],[.422,5.218]],
      [[1.337,5.836],[1.643,5.836],[1.49,5.355]]
    ])holes.push(hole(mirror(path,k),leaf,.012))
    for(const i of [1,2]){
      const half=lobes([0,5.123],[.355,4.89],[.314,5.212,.157,5.378],
        [.233,5.563,.097,5.596],[.109,5.723,0,5.949])
      holes.push(hole(paired(half).map(([x,y])=>[k*(i*.96+x),y]),blue))
    }
  }
  holes.push(hole(paired(lobes([0,5.096],[.276,4.927],[.197,5.165,.058,5.229],
    [.093,5.347,0,5.462])),ruby))
}

// HMC Chapel Interior 1894, before the Morris glass. Two long leaves
// rise on either side of each low cross and SIX lobes surround the eye.
// Carry the spiral of each upper leaf back towards the little diamond.
function courtHead(holes){
  holes.push(foil(0,6.94,.389,0,blue))
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3
    const half=lobes([0,.446],[.108,.425,.18,.385],[.16,.507],
      [.256,.631,.113,.69],[.12,.843,0,.919])
    holes.push(hole(paired(half).map(([x,y])=>[x*Math.cos(a)+y*Math.sin(a),
      6.94+y*Math.cos(a)-x*Math.sin(a)]),ruby))
  }
  const cross=paired(lobes([0,-.489],[.165,-.208,.076,-.102],[.079,-.058],
    [.359,0,.079,.058],[.076,.102],[.165,.208,0,.438]))
  for(const k of sides){
    holes.push(hole(cross.map(([x,y])=>[k*(x+1.476),5.364+y]),ruby))
    holes.push(hole(mirror([[1.45,6.764],[1.577,6.609],[1.45,6.478],[1.33,6.609]],k),blue,.013))
    const bud=lobes([.49,4.999],[.536,5.39,.32,5.508],[.527,5.659,.598,5.892],
      [.298,5.805,.071,5.824],[.097,5.654,.228,5.645],[.196,5.324,.49,4.999])
    holes.push(hole(mirror(bud,k),leaf))
    for(const j of sides){
      const side=lobes([.65,4.993],[.477,5.277,.64,5.637],[.74,5.249,.65,4.993])
      const leafCut=lobes([.448,5.732],[.41,5.921,.25,5.999],[.372,6.117,.201,6.37],
        [.078,6.225,.13,6.054],[.152,5.921,.448,5.732])
      for(const path of [side,leafCut])holes.push(hole(path.map(([x,y])=>[k*(1.476+x*j),y]),leaf))
    }
  }
}

export function greatWindow(order,f,east){
  const spring=5.03,rise=3.42,width=5.1,height=spring+rise
  const holes=Array.from({length:5},(_,i)=>light((i-2)*.96,.411,4.912,.612))
  if(east)streetHead(holes)
  else courtHead(holes)
  const sill=east?4.19:3.19
  aperture(order,f,'great-window',0,sill,{spring,rise,width,height,holes},{east})
  rose(order,f,0,sill+6.94,1.075)
  for(const k of sides){
    if(east)rose(order,f,k*1.49,sill+6.33,.423)
    // The secondary arches divide two lights from the centre one.
    const draw=mouldings(f,520)
    section(archPath(k*1.44,sill+4.47,.933,2.472,true),
      [[-.025,.013],[-.009,.055],[.009,.055],[.025,.013]],(...q)=>draw(dress,...q))
  }
}

// HMC section, red crosses: five garden pairs A B A B A. The 1890s
// Tate Quad photograph gives B A B, then two narrower heads opposite
// the organ. April 2022 Stained Glass 4 confirms B over Days 1 and 2.
export function pair(order,f,x,i,north){
  const spring=3.982,rise=1.221,height=spring+rise,width=1.816
  const holes=sides.map(k=>light(k*.394,.342,3.841,.504))
  if(north?i%2===0:i%2===1){
    holes.push(foil(0,4.802,.179,4,ruby))
    const wing=lobes([.064,3.896],[.37,4.113,.5,4.295],[.45,4.415,.365,4.38],
      [.397,4.54,.274,4.657],[.169,4.538,.206,4.41],[.102,4.312,.064,3.896])
    for(const k of sides){
      holes.push(hole(mirror(wing,k),blue,.009))
      holes.push(hole(mirror([[.611,4.176],[.55,4.011],[.724,3.886]],k),silver,.011))
    }
  }else{
    holes.push(hole(paired(lobes([0,3.882],[.105,4.177,.156,4.366],
      [.294,4.531,.101,4.586],[.124,4.79,0,4.895])),leaf))
    const wing=lobes([.133,3.865],[.36,4.025,.583,3.864],[.525,4.102,.438,4.106],
      [.412,4.256,.36,4.331],[.301,4.247,.295,4.102],[.177,4.054,.133,3.865])
    for(const k of sides)holes.push(hole(mirror(wing,k),blue,.009))
  }
  aperture(order,f,(north?'creation-':'garden-')+(i+1),x,3.211,
    {spring,rise,height,width,holes},{north,i})
}

export function choir(order,f,x,id){
  const spring=2.423,rise=.936,width=.808,height=spring+rise
  const holes=[light(0,.291,2.643,.408),foil(0,2.897,.193,3,leaf)]
  aperture(order,f,id,x,4.553,{spring,rise,width,height,holes},{id})
}
