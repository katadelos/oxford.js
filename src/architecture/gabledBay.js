import {Color} from 'three'
import {cap} from './geometry/surfaces.js'
import {mouldings} from './nearby.js'
import {roofPlanes} from './roofs/roofPlanes.js'
import {lead,pi,sides} from './range.js'

// range.pitch centres a 154 mm slab on the eaves-to-ridge line and
// runs it 80 mm past the bearing. Intersect the upper skin, including
// at the foot of each valley where the intersection can be outside z=0.
function frontPitch({depth,eaves,roof},id){
  const gradient=2*roof.rise/depth,scale=Math.hypot(1,gradient)
  const surface=eaves+.077*scale,lip=(.08+.077*gradient)/scale
  if((roof.kind??roof.type)==='hipped'||!(depth>0&&gradient>0&&Number.isFinite(surface)))
    throw Error(id+' needs a pitched host')
  function hit(y){
    const z=(surface-y)/gradient
    if(!(z<=lip&&z>=-depth/2+.081))throw Error(id+' misses the front pitch at '+y+' m')
    return z
  }
  return {gradient,hit}
}

// The gable sits on the full width at the wall. A square end over a
// splay leaves two little triangles of soffit under the gable prism.
export function gabledRoof(f,spec,top){
  const {id,width,projection}=spec
  const {host,rise,wall=host.wall,cover=host.roof.cover,barge,post,
    out=.074,verge=.137,thickness=.115}=spec.gable
  const half=width/2,slope=rise/half,outer=half+out,front=projection+verge
  const {gradient,hit}=frontPitch(host,id)
  if(spec.roof||!(rise>0&&projection>0&&out>=0&&verge>=0&&thickness>0))
    throw Error(id+' needs a single positive gabled roof')
  if((barge&&!(barge.width>0&&barge.width<=verge&&barge.material))||
    (post!==undefined&&!(barge&&post>0&&post<=verge)))throw Error(id+' check bargeboards and post')
  const peak=top+rise+thickness,foot=peak-outer*slope
  const ridge=[0,peak,hit(peak)],valleys=sides.map(k=>[k*outer,foot,hit(foot)])
  if(valleys[0][2]>=projection)throw Error(id+' has no exposed gable eaves')

  f.gable(0,top,projection/2,projection,rise,width,wall,pi/2)
  const faces=valleys.map(v=>[[v[0],foot,front],v,ridge,[0,peak,front]])
  roofPlanes(f,{faces,colour:cover,thickness,seams:false})

  // Fold the flashing onto both pitches. The street roof stays intact
  // below it. Both wings meet on the same line beneath the ridge roll.
  const draw=mouldings(f,1600),flashing=new Color(lead)
  const lip=([x,y,z],d)=>[x,y+.006-Math.min(d,0)*gradient,z+d]
  for(const end of valleys){
    const [a,b]=end[0]<0?[end,ridge]:[ridge,end]
    for(const d of [-.077,0])draw(flashing,lip(a,d),lip(a,d+.077),lip(b,d+.077),lip(b,d))
  }

  // Keep the roll seated all the way to the main slate. Its crown
  // finishes farther up the roof than either of its two lower edges.
  const metal=new Color(cover.tint??cover)
  const roll=[[-.089,0],[-.039,.04],[0,.049],[.039,.04],[.089,0]]
  const nose=roll.map(([x,h])=>[x,peak-Math.abs(x)*slope+h,front])
  const back=nose.map(([x,y])=>[x,y,hit(y)])
  for(let i=1;i<nose.length;i++)draw(metal,nose[i-1],nose[i],back[i],back[i-1])
  cap(draw,metal,[...nose,[0,peak,front]].reverse())
  if(barge){
    const {width:w,material}=barge
    const drop=w*Math.hypot(1,slope)/2
    const y=peak-thickness/2-drop,z=projection+w/2
    for(const k of sides)f.beam(k*outer,y-outer*slope,z,0,y,z,w,material)
    if(post)f.box(0,(top+y)/2,projection+post/2,post,y-top,post,material)
  }
  return {rise,wall,cover,barge,post,ridge,valleys,crown:back[2]}
}
