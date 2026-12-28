import {face,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {openingContour,wallOpening} from '../../architecture/masonry/deepOpening.js'
import {roofFootprint,roofPlanes,subtractPlan} from '../../architecture/roofs/roofPlanes.js'
import {sweep} from '../../architecture/geometry/surfaces.js'
import {portals} from '../../survey/marketSurvey.js'

const ash=material('ashlar','#c9b698'),dress=material('ashlar','#dfd2b8')
const pale=reliefColour(dress),oak=material('wood','#634937')

// Oxford History, detail of the High frontage in 1904. The pediment
// continues back in slate. Its ends cross party lines. Work in
// the same ridge coordinates for all four shops and the walks between
// them, keeping the independently surveyed stacks beside the valley.
// Hip length, leadwork and the hidden return into the main roof inferred.
export function marketSlate(s,u,w,d,h,rise,openings=[]){
  const centre=portals[2]-u,y=h+.042,crown=14.262,rake=3.71/7.39
  const span=(crown-y)/rake,a=centre-span,b=centre+span
  const faces=[]
  if(a<w/2&&b> -w/2){
    const mouth=.122,ridge=-.137,back=-6.08
    const mask=roofFootprint({width:w,depth:d+1,z:-d/2})
    function slope(plan,level){
      const {overlap}=subtractPlan(plan,mask)
      if(overlap.length)faces.push(overlap.map(([x,z])=>[x,level(x,z),z]))
    }
    const l=[a,back],r=[b,back],p=[centre,ridge],q=[centre,mouth]
    const cover=x=>crown-rake*Math.abs(x-centre)
    slope([l,p,q,[a,mouth]],cover)
    slope([p,r,[b,mouth],q],cover)
    slope([l,r,p],(_,z)=>y+(crown-y)*(z-back)/(ridge-back))
  }
  roofPlanes(s,{wings:[{width:w,depth:d+.21,y,z:-d/2,rise}],faces,openings,
    colour:material('slate','#505157'),thickness:.142})
}

// Carry the depth of the piers around the soffit, taking both sides
// of each rib down onto a stone impost. The shallow segmental profile
// and soffit boarding are estimates. Keep the rising passage between
// the display cases free of a transverse threshold.
export function marketVault(s,depth){
  const cut=openingContour({width:3.29,sill:-.65,head:3.595,rise:.394,steps:10})
  const outer=openingContour({width:3.408,sill:-.65,head:3.654,rise:.394,steps:10})
  const arch=outer.slice(1,-1)
  for(const d of sides){
    s.box(d*1.9,1.665,-depth/2,.2,4.63,depth,ash)
    s.block(d*1.9,-depth/2,.2,depth)
    s.box(d*1.712,3.904,-depth/2,.192,.164,depth,dress)
  }
  s.box(0,3.941,-depth/2,3.51,.08,depth,material('paint','#dccdb3'))
  for(const z of [-depth+.263,-depth/2,-.22]){
    const f=face(s,0,z+.263)
    wallOpening(f,{width:3.6,base:-.65,top:3.98,depth:.526,
      front:ash,back:ash,lining:pale,layers:[{cut:outer,depth:0},{cut,depth:.055},
        {cut,depth:.471},{cut:outer,depth:.526}]})
    for(const d of sides){
      f.obstacle(d*1.727,-.263,.161,.526)
      f.box(d*1.8,3.129,-.263,.448,.17,.653,dress)
      f.box(d*1.8,3.032,-.263,.396,.062,.596,ash)
      f.box(d*1.8,.249,-.263,.361,.402,.558,ash)
      sweep(f,pale,arch.map(([x,y])=>[x,y,d>0?.013:-.539]),
        [[-.038,-.039],[.042,-.039],[.083,0],[.083,.051],[-.026,.051],[-.038,.033]],
        {closed:true,caps:true,up:[0,0,1],range:380})
      f.box(0,3.794,d>0?.031:-.557,.258,.342,.104,dress)
    }
  }
  // Returning the cornice under the oriel catches the foot of each
  // baluster. The two cheeks seat on the pilasters flanking the sign.
  s.box(0,3.991,.556,3.964,.112,1.181,dress)
  s.box(0,3.781,.292,3.764,.395,.558,oak)
  for(const d of sides){
    s.box(d*1.743,3.767,.514,.328,.369,.99,dress)
    s.beam(d*1.743,3.496,.266,d*1.743,3.904,1.064,.167,dress)
  }
}
