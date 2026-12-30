import {material,reliefColour} from '../architecture/materials.js'
import {face,gradedSill,groundLevel,pi,run,sides} from '../architecture/range.js'
import {streetRange} from '../architecture/stoneRange.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {loft,revolve,samples,sweep} from '../architecture/geometry/surfaces.js'
import {projection,cantedPlan} from '../architecture/masonry/facetedBay.js'
import {roofFootprint,roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {flashing} from '../architecture/roofs/rainwater.js'
import {stackHead} from '../architecture/roofs/chimney.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {retain} from '../core/placement.js'
import {gravel,parcel} from '../landscape/cover.js'

const brick=material('brick','#99563c'),tile=material('tile','#995f46')
const paint=material('paint','#e0cfaa'),timber=reliefColour(paint)
const iron=material('iron','#373633'),metal=reliefColour(iron)
const stone=material('ashlar','#cbbb9d'),dress=reliefColour(stone)

// Both visible breasts have stepped brick heads. Take the lead chase
// to the same plan that cuts the tile field, including at the ridge.
export function gateStack(f,x,z,base,top){
  const width=.947,depth=.736
  f.box(x,(base+top)/2,z,width,top-base,depth,brick)
  stackHead(f,x,top-1.001,z,2,brick)
  f.flue(x+.193,top+1.096,z)
  return {plan:roofFootprint({x,z,width,depth}),apron:.111,upstand:.153}
}

// The north OS sheet has TWO ranges between the street and West.
// The little one on the street abuts 119A (infirmary.js, school).
// Take its party line from that actual wall rather than closing the
// discrepancy in the width of the carriageway. The inner wing and
// the lodge are separated by the narrow strip of daylight on the plan.
// Walton Street, March 2026. Street sash, clay hip, stack, side gable,
// piers and iron bracket survive. The age of the iron leaves is unclear.
// Infer their simpler open predecessors and the private yard elevation.
export function waltonApproach(street,source){
  const depth=7.468,eaves=2.86
  const school=u=>[-125+u*Math.cos(.794),-442+u*Math.sin(.794)]
  const s=run(...school(5.5),...school(11.56))
  const {front,rear,ends}=streetRange({id:'somerville/park-lodge',source,period:1900,
    inferred:'Street registration against school. Gable projection, back lights, door and exact ironwork.',
    depth,eaves,wall:brick,gableEnds:[1],eavesTrim:false,roof:{kind:'hipped',cover:tile,rise:3.25}},s,()=>{})
  const side=ends[1],a=s.w/2
  // Six over six, let into the eave. The stone band coincides with the
  // bed of the slope of the sill, not with the bottom rail of the sash.
  front.opening({id:'street',kind:'sash',x:-.39,y:2.02,width:.953,height:1.36,
    lights:3,rows:4,trim:paint,sill:stone})
  rear.opening({id:'yard',kind:'sash',x:-1.12,y:1.726,width:1.1,height:1.416,
    lights:3,rows:4,trim:paint,sill:stone})
  const sill=gradedSill(rear,1.26,1.23,.103,.313)
  rear.door({id:'back',x:1.26,width:.96,height:2.066,kind:'boarded',sill,paint:'#556050',trim:paint})
  course(rear,dress,[[.628,sill,0],[1.892,sill,0]],
    [[-.077,-.24],[.32,-.24],[.32,-.041],[.357,-.041],[.364,-.034],[.364,-.01],[-.077,0]])
  for(const [f,mitres] of [[front,[0,1]],[side,[1,1]],[rear,[1,0]]]){
    f.moulding({y:.16,mitres,colour:stone,profile:[[-.012,-.58],[.019,-.58],[.019,-.026],[.008,0],[-.012,0]]})
    f.moulding({y:1.237,mitres,colour:stone,profile:[[-.012,-.089],[.012,-.089],[.012,.081],[.007,.089],[-.012,.089]]})
  }
  for(const [f,x] of [[front,1.088],[rear,-2.176]]){
    f.box(0,eaves-.112,.052,s.w+.085,.18,.129,paint)
    eavesGutter(f,s.w+.195,eaves-.116,.173)
    fallPipe(f,x,eaves-.116,groundLevel(f,x),.173,.119)
  }
  const watch=watchBay(side)
  const end=depth/2+.12
  for(const [l,r] of [[-end,watch.x-1.55],[watch.x+1.55,end]]){
    const x=(l+r)/2
    side.box(x,eaves-.119,.029,r-l,.179,.126,paint)
    eavesGutter(side,r-l,eaves-.116,.158,x)
  }
  // A small triangle of the masonry emerges at the far end beyond
  // 119A. Return the stepped lead against the school up to the stack.
  s.gable(-a+.095,eaves+.102,-depth/2,.19,3.148,depth,brick)
  const party=face(s,-a,-depth/2,pi/2)
  for(const k of sides){
    const d=k<0?depth/2:6.44-depth/2
    const path=[[k*d,6.128-d*3.25/(depth/2+.13),0],[0,6.128,0]]
    flashing(party,{path:k>0?path.reverse():path,width:.103,step:.152})
  }
  const chimney=gateStack(s,-2.43,-depth/2,5.22,7.46)
  roofPlanes(s,{wings:[
    {x:.065,z:-depth/2,width:s.w+.13,depth:depth+.26,hip:[0,3.02],y:eaves,rise:3.25},
    {x:a-.672,z:-depth/2-watch.x,width:2.862,depth:3.31,y:watch.y,rise:1.516}
  ],thickness:.119,openings:[chimney],colour:tile,valleyWidth:.266})
  revolve(s,dress,[[6.15,.072],[6.18,.089],[6.223,.065],[6.323,.03],[6.345,.053],[6.386,.036],[6.447,.002]],
    {x:a-2.89,z:-depth/2,creases:[1,3,4],caps:true})
  // The existing curved walk owns the route. Extend the hard surface
  // to the window, between the two buildings and under the passage.
  parcel([s.survey(a,0),s.survey(a,-depth),s.survey(-a,-depth),street.survey(-7.46,0),
    street.survey(-1.64,0),street.survey(-1.64,-5.5),street.survey(1.64,-5.5),
    street.survey(1.64,0),street.survey(2.12,8.7)],gravel)
  for(const k of sides)gate(street,k)
}

// The timber fascia turns back at both corners of the gable. The
// hanging tiles die behind the barge, above the ribbon of glazing.
// The small return lights, tile gauge and rolled sill are choices.
function watchBay(f){
  const x=.62,y=2.444,depth=.689
  const plan={width:2.94,frontWidth:2.94,projection:depth}
  const g=face(f,x,0),bay=projection(g,cantedPlan(plan))
  f.aperture({x,width:plan.width-.32,base:.99,top:2.344})
  f.abut(f,{x,width:plan.width,base:-1,top:y})
  const {leaves}=bay.storey(f,{id:'watch',wall:brick,base:-.74,top:y})
  for(const [i,p] of leaves.entries()){
    const front=i===1
    p.opening({id:'watch',x:front?0:(i?-1:1)*.07,y:1.708,kind:'fixed',width:front?2.574:.381,
      height:1.108,lights:front?9:1,rows:4,trim:paint,sill:false})
    if(front)for(const u of [-.852,-.568,-.284,0,.284,.568,.852]){
      p.box(u,1.708,-.041,.033,1.06,.069,paint)
    }
    for(const k of sides)p.box(k*(p.w/2-.061),1.71,.023,.127,1.237,.098,paint)
  }
  bay.band(1.154,stone,profile(-.059,-.186).projection(.156).drip(.017,.007).projection(.015)
    .fillet(.097).ogee(.022,.027).fillet(.019).weather(.19,.043).points)
  bay.band(2.275,paint,profile(-.028,-.017).projection(.083).astragal(.009)
    .projection(.018).fillet(.048).ovolo(.026,.026).fillet(.031).projection(-.127).points)
  bay.deck(y,paint)
  g.block(0,depth/2,plan.width,depth)
  const r=face(g,0,depth)
  r.gable(0,y,-.103,.206,1.46,2.94,brick,pi/2)
  for(let i=0;i<13;i++){
    const a=1.464-i*.109
    course(r,reliefColour(tile),[[-a,y+.11*i,0],[a,y+.11*i,0]],
      [[-.02,-.073],[.028,-.073],[.036,-.067],[.036,-.055],[.012,.053],[-.02,.053]])
  }
  sweep(r,timber,[[-1.612,y-.12,.028],[0,y+1.37,.028],[1.612,y-.12,.028]],
    [[-.138,-.049],[-.138,.069],[-.128,.078],[-.113,.078],[-.108,.071],[-.099,.071],
      [-.094,.078],[-.021,.078],[-.012,.087],[.036,.087],[.046,.078],[.046,-.049]],
    {up:[0,0,1],closed:true,caps:true})
  bracket(r)
  return {x,y}
}

// The lantern clears the fascia. Forge both scrolls in the vertical
// plane of the arm. A pair of straps clamps the curled ends to it.
function bracket(f){
  const g=face(f,0,.047,pi/2)
  const scroll=(x,y,r,sign)=>{
    const path=samples(39,t=>{
      const a=t*pi*2.25,d=r*(1-.88*t)
      return [x+d*Math.sin(a)*sign,y-d*Math.cos(a),0]
    })
    sweep(g,metal,path,[[-.009,-.013],[.009,-.013],[.009,.013],[-.009,.013]],{up:[0,0,1],
      scale:t=>1-.48*t,closed:true,caps:true})
  }
  g.box(0,2.733,0,.046,.468,.083,iron)
  for(const y of [2.565,2.899]){
    g.box(-.006,y,0,.047,.089,.154,iron)
    for(const k of sides)g.cyl(-.033,y,k*.052,.011,.011,.013,iron,6,pi/2)
  }
  g.box(-.313,2.873,0,.678,.026,.032,iron)
  g.box(-.166,2.849,0,.02,.061,.025,iron)
  g.beam(0,2.536,0,-.57,2.87,0,.023,iron)
  scroll(-.171,2.751,.118,1)
  scroll(-.439,2.922,.051,-1)
  for(const x of [-.178,-.438])g.box(x,2.874,0,.022,.039,.049,iron)
  // Bead the bottom cap and return the lid over the glass. Four
  // small corner straps keep the iron out of the centre of each pane.
  const x=-.586
  g.cyl(x,2.778,0,.017,.017,.204,iron,12)
  for(const y of [2.231,2.653])g.box(x,y,0,.319,.034,.319,iron)
  for(const i of sides)for(const k of sides)g.box(x+i*.134,2.442,k*.134,.02,.402,.02,iron)
  g.box(x,2.442,0,.255,.392,.255,{inset:'#859496'})
  const lid=(a,y)=>[[x-a,y,-a],[x+a,y,-a],[x+a,y,a],[x-a,y,a]]
  loft(g,metal,[lid(.179,2.652),lid(.186,2.658),lid(.186,2.665),lid(.181,2.669),
    lid(.175,2.669),lid(.175,2.675),lid(.034,2.767),lid(.034,2.782)],{caps:true,smooth:false})
  loft(g,metal,[lid(.108,2.19),lid(.142,2.206),lid(.152,2.206),lid(.152,2.217)],
    {caps:true,smooth:false})
  for(const k of sides){
    g.box(x,2.548,k*.133,.258,.009,.012,iron)
    g.box(x+k*.133,2.548,0,.012,.009,.258,iron)
    for(const i of sides){
      g.box(x+i*.134,2.611,k*.134,.026,.059,.026,iron)
      g.cyl(x+i*.134,2.601,k*.149,.004,.004,.006,iron,8,0,pi/2)
    }
  }
}

function gate(s,k){
  const x=k*2.12,z=8.7,y=groundLevel(s,x,z)
  const post=face(s,x,z)
  const cap=(level,r)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[u*.304*r,y+level,v*.304*r])
  post.box(0,y+1.194,0,.588,3.134,.588,stone)
  loft(post,dress,[cap(2.739,.959),cap(2.763,1.117),cap(2.812,1.117),cap(2.819,1.10),
    cap(2.819,1.083),cap(2.831,1.083),cap(2.831,1.137),cap(2.89,1.137),
    cap(2.898,1.121),cap(3.038,.052)],{smooth:false,caps:true})
  post.obstacle(0,0,.59,.59)
  const f=face(post,-k*.374,-.975,-k*pi/2)
  const g=retain(f,'walton-open-leaf',380)
  const floor=Math.max(y,groundLevel(f,-k*.884),groundLevel(f,k*.884))+.071
  // Flat bars with a narrow upper grille and turned collars. The hold-
  // open position is chosen to keep both shoulders clear of the path.
  for(const u of [-.842,.842])g.box(u,floor+1.146,0,.059,2.292,.068,iron)
  for(const v of [.054,.663,1.908,2.223])g.box(0,floor+v,0,1.684,.06,.043,iron)
  for(let j=-6;j<=6;j++){
    const u=.123*j
    g.box(u,floor+1.152,0,.019,2.169,.024,iron)
    for(const h of [.663,1.908]){
      g.box(u,floor+h,0,.04,.083,.049,iron)
      g.cyl(u,floor+h,.028,.006,.01,.009,iron,8,0,pi/2)
    }
    g.cyl(u,floor+2.293,0,.013,.017,.1,iron,10)
    g.ball(u,floor+2.352,0,.021,.021,.021,iron)
  }
  const u=.842*k
  for(const h of [.663,1.908]){
    g.box(u,floor+h,-.077,.157,.144,.021,iron)
    g.box(u,floor+h-.078,-.036,.049,.033,.098,iron)
    g.cyl(u,floor+h,0,.021,.021,.182,iron,14)
    g.cyl(u,floor+h,0,.046,.046,.098,iron,16)
    for(const v of [-.05,.05])g.cyl(u,floor+h+v,0,.049,.049,.008,iron,16)
    g.box(u-k*.178,floor+h,.043,.391,.054,.013,iron)
    for(const d of [.069,.192,.318])g.cyl(u-k*d,floor+h,.056,.009,.011,.015,iron,6,0,pi/2)
  }
  g.cyl(-u+k*.063,floor+.42,.047,.011,.011,.756,iron,12)
  for(const v of [.137,.65])g.box(-u+k*.063,floor+v,.039,.124,.046,.051,iron)
  g.box(-u+k*.113,floor+.801,.047,.129,.019,.027,iron)
  f.obstacle(0,0,1.776,.129)
}
