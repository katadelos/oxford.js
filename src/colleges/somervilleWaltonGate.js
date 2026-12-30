import {building} from '../architecture/building.js'
import {brickHead,face,gradedSill,pi,run,sides} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {streetRange} from '../architecture/stoneRange.js'
import {gableFace} from '../architecture/gable.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {loft,samples,sweep} from '../architecture/geometry/surfaces.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {westGarden} from './somervilleWest.js'
import {waltonOriel} from './somervilleWestOriel.js'
import {lights} from './somervilleWestLights.js'
import {drip,entry,gutter,peak} from './somervilleWestFabric.js'
import {waltonPassage} from './somervilleGateArch.js'
import {gateStack,waltonApproach} from './somervilleGateLodge.js'

const red=material('brick','#985441'),stone=material('ashlar','#d4bd96'),tile=material('tile','#795247')
const lead=reliefColour('#726d67','lead'),dress=reliefColour(stone)
const source='OXSCW17 §1.3.18, NHLE 1369711, OS 25-inch north. Walton Street, Google March 2026, jd5G4M9141TT2Rq_xQA3mQ and west oblique at -115.60,-418.11.'
const spec={period:1900,source,wall:red,depth:5.5}

// 1900. The lodge belongs to the 1895 completion of West. The first
// scheme (Through the decades pl. 2) cannot settle this later front.
// The crossed square in the OS plan is under a TWO-storey oriel. A
// lighter gable and glazed eye rise over it. The next gable is smaller
// and breaks the lower eave. The surviving lights are the guide to
// the subdivision here. The early finish and street level are estimates.
export function somervilleWaltonGate(){
  const line=run(...westGarden),west=face(line,-line.w/2,0)
  const street=face(west,0,-11.96,-pi/2)
  street.w=4.92
  const depth=spec.depth,eaves=10.21,rise=2.41
  const gate=building(street,{...spec,width:street.w,eaves,id:'somerville/walton-gate',
    inferred:'Arch spring, vault lining, rear lights, chimney position and pitched roof junction with West.'})
  const [front,rear]=waltonPassage(gate,street,{...spec,eaves})
  for(const [y,h] of [[5.31,1.98],[8.54,1.74]])
    front.aperture({part:'chamber',x:0,width:1.78,base:y-h/2,top:y+h/2})
  waltonOriel(front,0,'chamber')
  for(const y of [4.143,6.474,7.502])front.moulding({y,profile:drip,colour:red,stopAt:['chamber']})
  for(const k of sides){
    for(const y of [4.25,5.32,6.32,7.66,8.56,9.47]){
      front.box(k*2.34,y,.014,.227,.144,.047,stone)
    }
    front.box(k*1.85,4.009,.016,.203,.237,.103,stone)
    front.box(k*1.85,3.926,.083,.096,.159,.127,stone)
  }
  const buff=material('brick','#b18663')
  peak(front,street.w,eaves,rise,buff,'glass')
  for(const k of sides){
    front.cyl(k*2.37,eaves+.147,-.021,.039,.061,.226,stone,12)
    front.ball(k*2.37,eaves+.267,-.021,.094,.094,.094,stone)
  }
  // Return the upper chambers over the rear arch. The axial roof
  // drains into the valley against West's hip, clear of the foot of
  // the oriel. The projecting chimney follows the surviving skyline.
  lights(rear,'chamber',0,5.32,2.15,1.98,3,.19,{columns:2})
  lights(rear,'upper',0,8.56,2.15,1.78,3,0,{columns:2})
  for(const y of [4.143,6.474,7.502])rear.moulding({y,profile:drip,colour:red})
  rear.gable(0,eaves,-.116,.232,rise,street.w,red,pi/2)
  for(const k of sides)rear.beam(k*2.46,eaves+.014,.004,0,eaves+rise+.014,.004,.141,stone)
  const stack=gateStack(street,1.67,-2.23,10.185,13.69)
  roofPlanes(street,{wings:[{width:depth-.12,depth:street.w,y:eaves,rise,z:-depth/2,yaw:pi/2}],
    openings:[stack],colour:tile,thickness:.109})
  for(const k of sides){
    const wall=face(street,k*2.46,-depth/2,k*pi/2)
    course(wall,lead,[[-depth/2,10.207,0],[depth/2,10.207,0]],
      [[-.186,.211],[-.167,.214],[-.167,.189],[-.012,.041],[.039,.041],[.05,.092],[.05,.144],[.057,.149],[.062,.142],[.062,-.04],[-.186,-.04]])
  }
  wing(face(street,-4.96,0))
  waltonApproach(street,source)
  scullery(face(west,18.2,-12.82,pi))
}

// The two-light dormer sits ON the wall. A curved relieving arch in
// brick and three pale stones span its square-headed joinery. The
// dining-room photo does not show this end of the college.
function attic(model,s,eaves){
  const w=2.66,a=w/2,y=eaves+1.364,rise=1.22
  const g=face(s,0,0)
  gableFace(g,{width:w,base:eaves,eaves:y,rise,wall:red,thickness:.243})
  const f=model.elevation('dormer',g,{width:w,base:eaves,top:y+rise})
  lights(f,'pair',0,eaves+.763,1.216,1.261,2,.104,{columns:2})
  const arc=samples(22,t=>[1.554*(t-.5),y+.082+.173*Math.sin(t*pi),0])
  sweep(f,reliefColour('#874534','brick'),arc,[[-.215,-.074],[-.215,.018],
    [-.201,.031],[0,.031],[.008,.023],[.008,-.074]],{up:[0,0,1],caps:true,closed:true})
  for(let i=0;i<=22;i++){
    const [x,v]=arc[i],a=(11-i)*.028
    f.box(x-.108*Math.sin(a),v+.108*Math.cos(a),.024,i%11?.006:.117,.215,.027,
      i%11?'#b48b69':stone,0,a)
  }
  for(const k of sides){
    const x=k*(a-.112)
    f.box(x,eaves+.666,.023,.218,1.332,.093,red)
    for(const h of [.365,1.045])f.box(x,eaves+h,.046,.192,.119,.063,stone)
    f.box(x,y-.034,.032,.276,.178,.284,stone)
    f.cyl(x,y+.087,.018,.038,.062,.149,stone,12)
    f.ball(x,y+.199,.018,.087,.087,.087,stone)
    const cheek=x=>[[x,eaves,-.226],[x,y,-.226],[x,y,-1.659],[x,eaves,-1.659]]
    loft(f,reliefColour(red),[cheek(a*k),cheek((a-.16)*k)],{smooth:false,caps:true})
  }
  sweep(f,dress,[[-a,y,0],[0,y+rise,0],[a,y,0]],
    [[-.106,-.24],[-.106,.076],[-.098,.084],[-.082,.084],[-.082,.077],[-.068,.077],
      [-.068,.084],[.009,.084],[.016,.066],[.016,-.24]],{up:[0,0,1],closed:true,caps:true})
  return {width:2.86,depth:w+.127,y:y-.046,rise,z:-1.616,yaw:pi/2}
}

function wing(s){
  s.w=5
  const eaves=7.46,rise=2.67,depth=spec.depth
  const {model,front,rear,ends}=streetRange({...spec,id:'somerville/walton-lodge',eaves,
    inferred:'Ground floor largely hidden by outer lodge. Yard door, stair, watch room and rear lights assumed.',
    joins:[{to:'somerville/walton-gate',straight:true}],gableEnds:[-1],eavesTrim:false,
    roof:{kind:'hipped',rise,cover:tile}},s,()=>{})
  for(const f of [front,rear,ends[-1]]){
    const mitres=f===ends[-1]?[1,1]:f===front?[1,0]:[0,1]
    f.moulding({y:.38,mitres,profile:drip,colour:stone})
    f.moulding({y:4.143,mitres,profile:drip,colour:red})
  }
  for(const f of [front,rear]){
    const x=f===front?1.42:-1.42
    entry(f,x,1.02)
    lights(f,'watch',-x*.58,1.77,2.12,2.18)
    lights(f,'upper',0,5.32,2.56,1.98,3,0,{columns:2})
    f.box(0,6.446,.009,2.794,.155,.075,stone)
    for(const k of sides){
      const u=k*1.065
      f.box(u,4.138,.016,.152,.168,.142,stone)
      f.box(u,4.041,.039,.08,.089,.123,stone)
      for(const y of [4.44,5.43,6.44])f.box(k*1.407,y,.01,.25,.144,.076,stone)
    }
  }
  lights(ends[-1],'stair',0,3.1,1.23,2.17,2)
  // The lower ridge stops in the standing cheek of the gate.
  // Cut back the hip at the school end to a short overhanging eave.
  const dormer=attic(model,s,eaves)
  const w=s.w+.13,d=depth+.26
  roofPlanes(s,{wings:[{x:-.065,z:-depth/2,width:w,depth:d,y:eaves,rise,hip:[2.42,0]},dormer],
    colour:tile,thickness:.101})
  gutter(front,eaves,-2.5,-1.33,-1.637)
  gutter(front,eaves,1.33,2.5,2.221)
  gutter(rear,eaves,-2.5,2.5,-2.212)
  gutter(ends[-1],eaves,-depth/2,depth/2)
  const cheek=face(s,2.5,-depth/2,-pi/2)
  for(const k of sides){
    const path=[[k*2.87,eaves+.019,0],[0,eaves+rise+.019,0]]
    course(cheek,lead,k<0?path:path.reverse(),
      [[-.006,-.044],[.163,-.044],[.17,-.034],[.17,-.024],[.014,-.024],[.014,.108],[.009,.114],[-.006,.114]])
  }
}

// Short spur on the north sheet. Its use as a scullery, rear lighting,
// shallow slate pitch and joinery are inferences. Keep the lane open.
function scullery(s){
  s.w=5.2
  const depth=3.32,eaves=3.21,rise=.75
  const {front,ends}=streetRange({...spec,id:'somerville/scullery',depth,eaves,
    inferred:'Use, end lights and weathering below the West windows.',
    gableEnds:sides,eavesTrim:false,roof:{kind:'hipped',rise,cover:'#575457'}},s,()=>{})
  const sill=gradedSill(front,-1.4,1.19,.113,.29)
  front.door({id:'yard',x:-1.4,width:1.04,height:2.13,sill,kind:'boarded'})
  const step=profile(-.071,-.252).projection(.392).fillet(.194)
    .projection(.037).ovolo(.017,.015).fillet(.037).weather(.234,.006).points
  course(front,dress,[[-2.069,sill,0],[-.731,sill,0]],step)
  brickHead(front,-1.4,sill+2.13,1.04,red)
  front.opening({id:'sink',kind:'casement',x:.82,y:1.75,width:1.83,height:1.32,lights:6,rows:3})
  brickHead(front,.82,2.41,1.83,red)
  front.moulding({y:.38,profile:drip,colour:stone,mitres:[1,1]})
  for(const k of sides){
    const f=ends[k]
    f.moulding({y:.38,profile:drip,colour:stone,mitres:k<0?[-1,1]:[1,-1]})
    const w=1.26,h=.72
    f.opening({id:'vent',kind:'fixed',x:0,y:2.29,width:w,height:h,lights:4,rows:2})
    brickHead(f,0,2.29+h/2,w,red)
    // A single pitch dies into the blank ground-floor bay. The high
    // light on this side stays above the work surface and the yard.
    const edge=x=>[[x,eaves,0],[x,eaves,-depth],[x,eaves+rise,-depth]]
    loft(s,reliefColour(red),[edge(2.6*k),edge(2.43*k)],{smooth:false,caps:true})
  }
  const a=2.706,h=eaves+rise
  roofPlanes(s,{faces:[[[-a,h,-depth],[a,h,-depth],[a,eaves-.028,.125],[-a,eaves-.028,.125]]],
    colour:'#575457',thickness:.111})
  gutter(front,eaves-.028,-a,a,2.31)
  course(s,lead,[[-a,h,-depth],[a,h,-depth]],
    [[-.006,-.022],[.201,-.036],[.208,-.028],[.208,-.016],[.014,.033],[.014,.104],
      [.021,.106],[.021,.119],[.014,.124],[-.006,.124]])
}
