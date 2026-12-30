import {face,pi,sides} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {roofFootprint} from '../architecture/roofs/roofPlanes.js'
import {revolve,sweep} from '../architecture/geometry/surfaces.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {buff,red,shapedGable} from './somervilleHouseBrick.js'

const pale=material('ashlar','#d8c29e'),bath=reliefColour(pale)
const clay=reliefColour('#b7805b','brick')

// Image-122. A single line runs up from the key of each upper
// sash to the horizontal ledge. The central upright stops short
// below and throws a shadow of its own over the shallow panel.
export function crowningGable(f,x,eaves){
  const g=face(f,x,0)
  const head=shapedGable(g,{half:2.12,y:eaves,neck:1.49,spring:1.27,rise:2.82})
  for(const u of [-1.13,0,1.13]){
    const foot=u?9.07+.985+.107+.239:11.82
    const stem=head-foot
    g.box(u,foot+stem/2,.067,.121,stem,.124,buff)
    for(const k of sides)g.box(u+k*.06,foot+stem/2,.13,.017,stem,.023,pale)
    g.box(u,head-.066,.101,.177,.103,.182,pale)
    g.box(u,head-.139,.08,.142,.044,.133,red)
    g.box(u,foot+.049,.083,.152,.098,.145,pale)
    if(!u)revolve(g,bath,[[foot-.129,.008],[foot-.065,.047],[foot-.039,.05],
      [foot-.018,.041],[foot-.013,.058],[foot,.061]],{z:.084,tolerance:.0006})
  }
  const top=eaves+2.82
  revolve(g,bath,[[top-.071,.109],[top+.061,.109],[top+.074,.126],[top+.105,.126],
    [top+.117,.077],[top+.16,.052],[top+.18,.059],[top+.207,.058],[top+.226,.019]],
    {z:-.115,steps:12,faceted:true,caps:true})
}

// The broad face of each high stack in image-122 has two recessed
// arches. The thin face is plain between the projecting ribs. Return
// the lower cap over both ribs and corbel the upper tablet twice. No
// pots rise above it in either photograph. Bore count is inferred.
export function wingStack(s,x,z,ridge,fall){
  const f=face(s,x,z),w=1.11,d=1.56
  const bottom=ridge-d/2*fall-.28,head=16.47,lower=15.89
  f.box(0,(bottom+head)/2,0,w,head-bottom,d,buff)
  for(const k of sides){
    const g=face(f,k*w/2,0,k*pi/2),h=15.471
    const trace=stoneTrace(mouldings(g,900))
    for(const u of [-.69,0,.69]){
      const start=ridge-Math.abs(u)*fall+.115
      g.box(u,(start+lower)/2,.044,.169,lower-start,.108,red)
      for(const y of [h-.025,h+.044])g.box(u,y,.055,.208,.055,.134,buff)
      g.box(u,(head+lower)/2,.025,.174,head-lower,.122,red)
    }
    for(const u of [-.345,.345]){
      const r=.262
      const arc=Array.from({length:25},(_,i)=>[u-r*Math.cos(pi*i/24),h+r*Math.sin(pi*i/24)])
      const path=[...arc,[u+r,lower],[u-r,lower]]
      trace.plane(clay,.093,path)
      trace.bevel(clay,path,.093,path,-.006)
      sweep(g,clay,arc.map(p=>[...p,0]),[[0,.088],[.006,.096],[.006,.108],[-.006,.112],
        [-.049,.112],[-.055,.106],[-.055,.089]],{closed:true,caps:true,up:[0,0,1]})
    }
    const end=face(f,0,k*d/2,k<0?pi:0)
    const foot=ridge-d/2*fall+.11
    for(const u of sides)end.box(u*.477,(head+foot)/2,.043,.156,head-foot,.099,red)
  }
  const rim=y=>[[-w/2,y,-d/2],[-w/2,y,d/2],[w/2,y,d/2],[w/2,y,-d/2]]
  for(const y of [lower,head-.095])sweep(f,clay,rim(y),[
    [-.008,-.099],[.097,-.099],[.097,-.079],[.118,-.079],[.122,-.074],
    [.122,-.008],[.149,-.008],[.154,-.003],[.154,.066],[.149,.071],[.115,.079],
    [.115,.113],[.109,.119],[-.008,.119]],{loop:true,closed:true})
  // The last oversailing courses shelter a shallow weathering. Fold
  // the lining down inside the four openings to a dark bed below.
  const draw=mouldings(f,640),soot=reliefColour('#413831','brick')
  for(const i of sides)for(const j of sides){
    const ring=(y,a,b)=>sides.flatMap(k=>(k===1?[1,-1]:sides).map(l=>[i*w/4+k*a,y,j*d/4+l*b]))
    const outer=ring(head+.024,w/4,d/4),mouth=ring(head+.061,.125,.166),bed=ring(head,.125,.166)
    for(let n=0;n<4;n++){
      const m=(n+1)%4
      draw(clay,outer[n],outer[m],mouth[m],mouth[n])
      draw(soot,mouth[n],mouth[m],bed[m],bed[n])
    }
    draw(soot,...bed)
  }
  f.flue(0,head+.064,0)
  return {plan:roofFootprint({x,z,width:w,depth:d})}
}
