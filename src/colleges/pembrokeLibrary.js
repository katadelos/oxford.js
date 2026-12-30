import {placed} from '../core/placement.js'
import {face,groundLevel,pi,sides} from '../architecture/range.js'
import {building} from '../architecture/building.js'
import {gableFace} from '../architecture/gable.js'
import {material,reliefColour} from '../architecture/materials.js'
import {projection} from '../architecture/masonry/facetedBay.js'
import {registerWindow} from '../architecture/windows/registers.js'
import {battlement} from '../architecture/gothic/orders.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {line,intersect} from '../architecture/geometry/settingOut.js'
import {prism} from '../architecture/geometry/solids.js'
import {masonryAssembly} from '../architecture/geometry/assembly.js'
import {loft,revolve,sweep} from '../architecture/geometry/surfaces.js'
import {roofPlanes,roofFootprint,roofField} from '../architecture/roofs/roofPlanes.js'
import {downpipe,gutter,flashing} from '../architecture/roofs/rainwater.js'
import {pipeSocket,pipeShoe} from '../architecture/roofs/eavesIron.js'
import {ivy} from '../landscape/shoots.js'
import {wall,stone,ash,buff,pale} from './pembrokeFabric.js'

const dress=reliefColour(ash,'ashlar'),metal=reliefColour('#716e68','lead')
const dark=material('iron','#46443c')
const width=11.46,depth=7.42,eaves=5.29
const bayPlan=[[-2.94,0],[-1.7,1.57],[1.7,1.57],[2.94,0]]

// The outline stays put round the spring. The last 6 mm of putty slope
// into the glazing groove. The two 4 mm steps in the mullion are quirks.
const moulds={
  surround:false,
  rebate:[[.021,.066,'pale'],[.027,.066,'pale'],[.027,.052,'bed'],
    [.038,.052,'pale'],[.063,.016,'pale'],[.063,-.086,'bed'],
    [.071,-.086,'deep'],[.071,-.103,'deep'],[.077,-.112,'panel']],
  mullion:[[-.0365,0],[-.0365,.013],[-.022,.035],[-.022,.039],
    [-.017,.039],[-.017,.035],[-.013,.035],[-.01,.047],[.01,.047],
    [.013,.035],[.017,.035],[.017,.039],[.022,.039],[.022,.035],[.0365,.013],[.0365,0]],
  transom:[[0,-.059],[.017,-.059],[.034,-.033],[.029,-.03],[.029,-.025],
    [.047,-.013],[.047,.022],[.036,.022],[.036,.028],[0,.061]]
}
const coping=profile(-.028,-.088).projection(.129).drip(.022,.009).projection(.03)
  .fillet(.018).ovolo(.013,.019).fillet(.044).weather(.194,.052).points
const drip=profile(-.034,-.147).projection(.164).drip(.026,.011).projection(.029)
  .fillet(.024).cavetto(.022,.036).fillet(.006).projection(-.006).fillet(.032)
  .weather(.201,.049).points

// Taunt POX0095702 and 95713, 1899. The central four lights turn onto
// two narrower faces. PMB/N/3 (c.1958) resolves the two tiers of small
// heads and roundels. The individual devices are not legible at this scale.
function libraryBay(model,f){
  const bay=projection(f,bayPlan)
  const {leaves}=bay.storey(model,{id:'west-window',base:-.94,top:eaves,wall})
  const sill=.71,transom=2.69,head=4.93
  for(const [i,b] of leaves.entries()){
    const span=b.w-(i===1?.24:.39)
    registerWindow(b,{id:'dais',width:span,groups:[i===1?4:2],base:sill,bar:.108,rail:.155,
      profiles:{...moulds,sill:{width:span+.137,projection:.138,style:'plain',height:.12,colour:ash}},
      rows:[{head:transom,rise:.179,pointed:true,device:'roundel',pitch:.179},
        {head,rise:.195,pointed:true,device:'roundel',pitch:.187}],
      colours:{bed:buff,pale:ash,deep:'#635c4b',panel:'#a89c7c'},glass:'#445052'})
    // The fillet returns to a square pad at either end of each jamb.
    for(const k of sides){
      const u=k*(span/2+.042)
      sweep(b,dress,[[u,sill,.04],[u,head,.04]],
        [[-.05,-.073],[-.05,.063],[-.033,.091],[-.026,.091],[-.026,.083],
          [.026,.083],[.026,.091],[.033,.091],[.05,.063],[.05,-.073]],
        {up:[0,0,1],closed:true,caps:true})
    }
  }
  // One setting out for the two courses. Follow both shoulders and
  // turn the quirk back along the whole north and south walls.
  const a=width/2
  const run=[[-a,-depth],[-a,0],...bayPlan,[a,0],[a,-depth]]
  for(const [y,section] of [[.554,drip],[5.092,coping]]){
    course(f,dress,run.map(([x,z])=>[x,y,z]),section)
  }
  bay.deck(eaves,metal)
  // A narrow gutter behind the crenels. The cross-wing roof drains
  // across the back of the bay, not into its two angled corners.
  for(const [i,b] of leaves.entries()){
    battlement(b,{from:[-b.w/2,eaves],to:[b.w/2,eaves],count:i===1?4:2,
      low:.293,high:.678,depth:.247,fraction:.59,stone,trim:pale})
  }
  for(const [x,z] of bayPlan.slice(1,-1)){
    const k=Math.sign(x)
    const pier=face(f,x,z,k*.451)
    pier.box(0,2.61,-.018,.234,5.36,.264,wall)
    pier.box(0,.346,.055,.314,.522,.279,ash)
    for(const y of [.649,transom,5.112]){
      course(pier,dress,[[-.132,y,-.17],[-.132,y,.065],[.132,y,.065],[.132,y,-.17]],
        [[-.011,-.062],[.081,-.062],[.095,-.046],[.095,.038],[-.011,.071]])
    }
    pier.box(0,5.608,-.045,.214,.772,.246,wall)
    pier.box(0,6.011,-.045,.285,.081,.315,pale)
  }
  for(let i=-1;i<=1;i++){
    const x=i*.89
    course(f,metal,[[x,eaves,.024],[x,eaves,1.32]],
      [[-.041,0],[-.033,.006],[-.021,.006],[-.018,.032],[.018,.032],[.021,.006],[.04,.006],[.04,0]])
  }
  f.footprintPolygon(bayPlan)
  // Keep the walking line along both splays, with no square invisible corner.
  f.obstacle(0,.785,3.4,1.57)
  for(const k of sides){
    const x=2.32*k
    f.obstacle(x,.785,2,.19,k*Math.atan2(1.57,1.24))
    f.obstacle(x,.289,1.24,.578)
  }
}

function retainingHead(f,x,y,w){
  const h=y+.138,a=w/2+.152
  sweep(f,dress,[[x-a,h-.41,.021],[x-a,h,.021],[x+a,h,.021],[x+a,h-.41,.021]],
    [[-.062,-.041],[-.062,.023],[-.047,.024],[-.013,.089],[.002,.067],
      [.037,.067],[.037,.104],[.069,.104],[.069,-.04]],{up:[0,0,1],closed:true,caps:true})
  for(const k of sides)f.box(x+k*a,h-.441,.042,.168,.112,.196,ash)
}

// Three octagonal flues, open over a single weathered table. Their
// position relative to the gable is inferred from POX0076368 and 95713.
function libraryStack(f){
  const x=2.64,z=-6.32,w=1.81,d=.78
  const p=face(f,x,z,pi/2)
  p.box(0,9.41,0,w,3.7,d,wall)
  const ring=(y,r)=>roofFootprint({width:w+2*r,depth:d+2*r}).map(([u,v])=>[u,y,v])
  loft(p,dress,[[11.14,.001],[11.19,.067],[11.24,.067],[11.24,.101],[11.37,.101],
    [11.45,-.021]].map(([y,r])=>ring(y,r)),{caps:true,smooth:false})
  for(const u of [-.577,0,.577]){
    revolve(p,dress,[[11.447,.287],[11.52,.287],[11.574,.253],[13.332,.253],
      [13.35,.263],[13.37,.263],[13.398,.289],[13.49,.289],[13.538,.258],
      [13.538,.154],[13.192,.154]],{x:u,start:pi/8,steps:8,faceted:true,range:900})
    p.cyl(u,13.207,0,.158,.158,.036,'#343129',8,0,0,pi/8)
  }
  return {plan:roofFootprint({x,z,yaw:pi/2,width:w,depth:d}),apron:.164,upstand:.192}
}

function highRoom(model,f,back){
  // The gable stands back from the low parapet. Let the slate of
  // the transverse roof climb to the window sill and stop there.
  const wallZ=-2.72,x=.69,w=7.28,h=8.52,r=3.19
  const plane=face(f,x,wallZ)
  gableFace(plane,{width:w,base:5.3,eaves:h,rise:r,wall,thickness:.36})
  const west=model.elevation('library-gable',plane,{width:w,base:5.3,top:h+r})
  registerWindow(west,{id:'chamber',groups:[3],width:2.19,base:6.47,bar:.101,
    rows:[{head:8.287,rise:.151,device:'quarries',pitch:.207,bars:[7.084,7.73]}],
    profiles:{...moulds,sill:{width:2.54,colour:ash}},glass:'#505755',colours:{pale:ash,bed:buff}})
  retainingHead(west,0,8.287,2.19)
  for(const k of sides){
    const a=x+k*w/2
    f.box(a-k*.143,(eaves+h)/2,(-depth+wallZ)/2,.286,h-eaves,wallZ+depth,wall)
    course(west,dress,[[k*w/2,h+.071,.011],[0,h+r+.071,.011]],
      [[-.238,-.088],[.014,-.088],[.058,-.047],[.058,.091],[-.238,.091]])
    gutter(f,{path:[[a+k*.082,h-.11,wallZ],[a+k*.082,h-.11,back(a+k*.082)]]})
  }
  const low={width:width+.104,depth:depth-.68,z:-depth/2,y:5.391,rise:1.231,hip:1.31}
  const westEnd=wallZ+.076,top=h+r+.123
  const faces=sides.flatMap(k=>{
    const a=x+k*(w/2+.117)
    return roofField([[a,h+.012,westEnd],[a,h+.012,back(a)],[x,top,back(x)],[x,top,westEnd]])
  })
  roofPlanes(f,{wings:[low],faces,thickness:.112,colour:material('slate','#6a6861'),
    openings:[libraryStack(f)]})
  flashing(west,{path:[[-w/2,6.279,.003],[w/2,6.279,.003]],width:.125})
  // Close the exposed part of the roof step at the east abutment.
  loft(f,dress,[0,.218].map(d=>[-1,0,1].map(k=>{
    const a=x+k*w/2
    return [a,k?h:h+r,back(a)+d]
  })),{caps:true,smooth:false})
}

function rainhead(f){
  const x=-4.776,y=groundLevel(f,x,.215),z=.129
  const pipe=face(f,x,0)
  downpipe(pipe,{path:[[0,4.768,.221],[0,4.623,.221],[0,4.456,z]],radius:.044,colour:dark})
  // Bring the shoe forward over the plinth, leaving its throat clear.
  const foot=y+.19,toe=.257,elbow=Math.max(.822,foot+.237)
  pipe.cyl(0,(4.456+elbow)/2,z,.044,.044,4.456-elbow,dark,16)
  downpipe(pipe,{path:[[0,elbow,z],[0,elbow-.156,toe],[0,foot,toe]],radius:.044,
    head:false,colour:dark})
  for(const h of [elbow,1.671,3.019,4.405])pipeSocket(pipe,0,h,z,.044,dark)
  pipeSocket(pipe,0,foot,toe,.044,dark)
  pipeShoe(pipe,0,foot,toe,.044,dark)
  // Fold the lead up behind the parapet and out over the box head.
  course(pipe,metal,[[-.1,5.071,0],[.1,5.071,0]],
    [[-.42,.116],[-.017,.116],[-.017,.02],[.28,-.013],[.28,-.037],[.274,-.037],
      [.274,-.02],[-.023,.014],[-.023,.11],[-.42,.11]])
  for(const v of [-.129,.129]){
    pipe.box(v,5.025,.014,.083,.104,.041,metal)
    pipe.cyl(v,5.025,.047,.017,.017,.024,dark,6,0,pi/2)
  }
}

// The old side wall and the 1626 range differ in bearing. Keep both
// lines, splay the last bed between them and turn the lead up against
// the end gable. The gutter and the buried bond are inferred.
function crossingJoint(f,p,far){
  const end=line(p.survey(-p.w/2,-2.77),p.survey(-p.w/2,2.77))
  const x=4.33
  const station=z=>{
    const [a,b]=f.survey(x,z)
    const [u,v]=intersect(end,line([a,b],f.survey(x+1,z)))
    return x+Math.hypot(u-a,v-b)
  }
  const near=-depth
  const plan=[[x,near],[station(near),near],[station(far),far],[x,far]]
  const plate=8+p.datum-f.datum
  loft(f,dress,[-1,plate].map(h=>plan.map(([a,z])=>[a,h,z])),{caps:true,smooth:false})
  f.footprintPolygon(plan)
  for(const z of [near,far]){
    const w=station(z)-x
    f.obstacle(x+w/2,z+(z===near?-.097:.097),w,.194)
  }
  const trough=z=>[[x-.011,.186],[x+.006,.186],[x+.006,.018],
    [station(z)-.008,.018],[station(z)-.008,.21],[station(z)+.008,.21],
    [station(z)+.008,.011],[x-.011,.011]].map(([u,h])=>[u,plate+h,z])
  loft(f,metal,[trough(near),trough(far)],{caps:true,smooth:false})
}

// OS 1:500 (1875), RCHME 1939 plan in Edgar, Heritage Statement (2024)
// pp 10–11, 15–16. The west cross-wing (1620) carries Daniel Harris's
// projecting window (1821). By 1907 the old refectory housed the library.
// This roof is distinct from Hayward's lantern across the lawn.
export function library(s,crossing,square){
  const f=placed(s.level(306,522),302.64,521.96,-pi/2-.051,0)
  // Cut the core, gable and roof to the same oblique end of the
  // Square range. A rectangular continuation buries its last 820 mm.
  const party=line(square.survey(-square.w/2,0),square.survey(-square.w/2,1))
  const back=x=>{
    const [a,b]=f.survey(x,0)
    const [u,v]=intersect(party,line([a,b],f.survey(x,-1)))
    return -Math.hypot(u-a,v-b)
  }
  const wing=[[4.33,-depth],[4.33,back(4.33)],[-2.95,back(-2.95)],[-2.95,-depth]]
  const plan=[[-width/2,0],...bayPlan,[width/2,0],[width/2,-depth],...wing,[-width/2,-depth]]
  const model=building(f,{id:'pembroke/library',period:1907,width,depth,eaves,wall,
    source:'OS 1:500 (1875), Taunt POX0095702, POX0095713 (1899), POX0076368, PMB/N/3 c.1958. Edgar 2024 §§2.23–25.',
    inferred:'Height of the gable, rear roof abutment, flues, hidden side lights and leadwork estimated. Unresolved painted devices left as roundels.',
    outline:plan.map(p=>f.survey(...p)),roof:{kind:'pitched',rise:1.231,cover:'#6a6861'}})
  const front=model.elevation('cross-wing',f,{base:-.94,skin:true})
  front.aperture({width:5.88,base:-.94,top:eaves})
  f.block(0,-depth/2,width,depth)
  f.box(0,2.106,-depth+.129,width,6.368,.258,wall)
  f.box(0,5.212,-depth/2,width,.154,depth,wall)
  // The library continues on the skew to the short bay beside the tower.
  masonryAssembly(f).add('library',f,prism(wing,-1.116,8.52),wall).finish()
  f.footprintPolygon(wing)
  f.obstacle(.69,(back(4.33)-depth)/2,7.28,-depth-back(4.33))
  for(const k of sides){
    const flank=model.elevation(k<0?'north':'south',face(f,k*width/2,-depth/2,k*pi/2),
      {width:depth,base:-.94,skin:true})
    const u=-k*.683
    registerWindow(flank,{id:'side',x:u,base:.986,width:2.249,groups:[3],bar:.124,rail:.146,
      rows:[{head:2.821,rise:.153,device:'roundel'},{head:4.772,rise:.176,device:'quarries'}],
      profiles:moulds,glass:'#4c5048',colours:{pale:ash,bed:buff}})
    retainingHead(flank,u,4.772,2.249)
    battlement(flank,{from:[-depth/2,eaves],to:[depth/2,eaves],low:.293,high:.678,
      count:8,depth:.247,stone,trim:pale})
    const a=k*width/2,b=k*2.94
    battlement(front,{from:[Math.min(a,b),eaves],to:[Math.max(a,b),eaves],low:.293,high:.678,
      count:3,depth:.247,stone,trim:pale})
    ivy(flank,[[k*2.849,2.928,.134,.974,3.068],[-k*2.51,2.455,.117,.791,2.693]])
  }
  libraryBay(model,f)
  highRoom(model,f,back)
  crossingJoint(f,crossing,back(4.33))
  rainhead(f)
  ivy(front,[[-3.627,2.447,.151,.745,2.716],[-5.467,2.888,.13,.444,3.161],
    [4.363,2.711,.114,1.417,2.913],[5.29,3.5,.112,.472,3.12]])
}
