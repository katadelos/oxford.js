import {sides,pi} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {loft,sweep,samples} from '../architecture/geometry/surfaces.js'
import {profile} from '../architecture/geometry/moulding.js'
import {mouldings} from '../architecture/nearby.js'
import {arc,line,combine,sample} from '../architecture/geometry/sketch.js'
import {insetContour,stoneTrace} from '../architecture/stoneTrace.js'
import {roofSheet} from '../architecture/roofs/cover.js'

// The north seat crosses the 1901 front obliquely. The rebuilt south
// abutment is almost square. Measure each return on the host plane,
// including the west upstand, which is beyond the soffit bearing.
export const bearing=Math.atan2(10.15,1.62),span=Math.hypot(1.62,10.15)
export const seat=.37,end=span/2+seat,landing=1.37,fall=.336
const station=(k,z)=>k*span/2+z*Math.tan(bearing-(k<0?pi/2+.024:pi/2-.16))
export const threshold=4.31
export const depth=2.88,thickness=.247
const inside=depth/2-thickness
// The top riser takes the edge of the landing itself. Eight exposed
// treads follow, then the level paving out to the splayed doorway.
export const steps=10
const going=(end-landing)/steps,rise=going*fall,risers=steps-1
const level=threshold+risers*rise,foot=landing+(risers-1)*going
export const bed=level-rise-.073-.065
export const sill=x=>level+.608-fall*Math.max(0,Math.abs(x)-landing)
export const eave=x=>sill(x)+2.09
export const roof=[[-end,eave(end)],[-landing,eave(landing)],[0,8.963],[landing,eave(landing)],[end,eave(end)]]

const clipsham=reliefColour('#d1ba93','ashlar'),shadow=reliefColour('#a79273','ashlar')
const caithness=reliefColour('#79736c','ashlar'),oak=reliefColour('#68482d','wood')
const deal=reliefColour('#99785a','wood'),lead=reliefColour('#76777b','lead')
const iron=material('iron','#413830')
const solid={smooth:false,caps:true}

function treads(s){
  // The projecting nosing is part of the Caithness slab. Cut back to a
  // plumb riser just behind its eased edge, leaving the bed line open.
  for(const k of sides){
    for(let i=0;i<risers;i++){
      const x=landing+i*going,y=level-i*rise
      const length=i?going:landing*.4
      const cut=[[-length+.002,0],[.017,0],[.022,-.005],[.022,-.019],
        [.017,-.024],[.003,-.024],[0,-.027],[0,-.062],[-length+.002,-.062]]
      loft(s,caithness,sides.map(j=>cut.map(([u,v])=>[k*(x+u),y+v,j*inside])),solid)
      s.box(k*(x-.023),y-.062-(rise-.062)/2,0,.046,rise-.062,2*inside,material('ashlar','#655e57'))
    }
    loft(s,caithness,sides.map(j=>{
      const z=inside*j,X=station(k,z)
      return [[k*(foot+.002),threshold,z],[X,threshold,z],[X,threshold-.152,z],
        [k*(foot+.002),threshold-.152,z]]
    }),solid)
  }
  s.box(0,level-.133,0,2*landing,.14,inside*2,material('ashlar','#655e57'))
  for(let i=-1;i<=1;i++)s.box(i*landing*.4,level-.031,0,landing*.4-.004,.062,inside*2,material('ashlar','#79736c'))
  // Inferred oak handrail and iron knees, tucked below the quarry sill
  // at centre and carried along the flight at constant pitch.
  for(const j of sides){
    const z=j*(inside-.085)
    const rail=x=>[x,sill(x)-.037,z]
    const line=[-foot,-landing,landing,foot].map(rail)
    sweep(s,oak,line,[[-.029,-.021],[-.029,.008],[-.023,.022],[0,.028],
      [.023,.022],[.029,.008],[.029,-.021],[.021,-.026],[-.021,-.026]],{closed:true,caps:true})
    for(const k of sides)for(const u of [.59,1.36,2.61,3.78,foot]){
      const [x,y]=rail(k*u)
      s.box(x,y-.131,j*(inside-.009),.05,.128,.02,iron)
      s.box(x,y-.118,j*(inside-.048),.017,.017,.085,iron)
      s.box(x,y-.071,z,.017,.109,.017,iron)
      s.box(x,y-.029,z,.068,.009,.044,iron)
    }
  }
}

// Return the exposed edges of the rubbed bricks to the mortar bed.
// Use the same arc stations and stagger as the gallery barrel.
export const crown=4.87,archRise=2.29
const ringBed=.343,stones=31
const radius=((span/2)**2+archRise**2)/(2*archRise)
function intrados(s){
  const angle=Math.asin(end/radius)
  const count=2*Math.ceil(radius*angle/.234),border=depth/2-ringBed
  const rows=Math.round(border*2/.111),pitch=border*2/rows
  const point=(i,z,set)=>{
    const t=angle*(2*i/count-1),r=radius+set
    return [r*Math.sin(t),crown-radius+r*Math.cos(t),z]
  }
  const draw=mouldings(s,310),cut=reliefColour('#964832','brick')
  for(let j=0;j<rows;j++){
    const z=-border+j*pitch+.003,Z=z+pitch-.006
    for(let i=-(j%2)*.5;i<count;i++){
      const a=Math.max(i+.015,0),b=Math.min(i+.985,count)
      for(const [p,q,r,t] of [[a,z,a,Z],[a,Z,b,Z],[b,Z,b,z],[b,z,a,z]])
        draw(cut,point(p,q,-.007),point(r,t,-.007),point(r,t,.001),point(p,q,.001))
    }
  }
  for(let i=1;i<stones;i++){
    const u=i*count/stones
    for(const k of sides){
      const a=k*border,b=k*depth/2
      draw(shadow,point(u-.02,a,-.003),point(u+.02,a,-.003),point(u+.02,b,-.003),point(u-.02,b,-.003))
    }
  }
}

// Continuous bedding behind the Clipsham ring. Turn each quirk into
// the radiating bed and let the recessed joint show in the gap.
export const ring={bed:ringBed,stones,joint:shadow,
  profile:[[0,-.025],[0,.012],[.638,.012],[.638,-.014]]}
export function archFace(f){
  const section=profile(.009).projection(.041).fillet(.058).weather(.009,.008)
    .fillet(.007).projection(-.01).scotia(.014,.038).astragal(.008)
    .fillet(.201).projection(-.006).fillet(.005).projection(.006)
    .fillet(.175).astragal(.008).cavetto(.039,.031).fillet(.052)
    .weather(.044,.028).fillet(.003).projection(-.024)
  const angle=Math.asin(end/radius),pitch=2*angle/stones
  const facing=reliefColour('#dfcba7','ashlar')
  for(let i=0;i<stones;i++){
    const start=i*pitch-angle,stop=start+pitch
    const stations=[[start+.00045,.008],...samples(5,t=>[start+.00093+t*(pitch-.00186),0]),[stop-.00045,.008]]
    loft(f,facing,stations.map(([a,d])=>section.points.map(([z,h])=>[
      (radius+h)*Math.sin(a),crown-radius+(radius+h)*Math.cos(a),z-d])),
      {...solid,range:930})
  }
}

// Jackson's courses stay horizontal in the narrowing spandrel.
// Intersect them with the curved extrados and both falling string beds.
export function spandrel(f){
  const trace=stoneTrace(mouldings(f,510))
  const angle=Math.asin(end/(radius+.64))
  const curve=arc([0,crown-radius],radius+.64,pi/2-angle,angle*2)
  const edge=[curve.b,...[-end,-landing,landing,end].map(x=>[x,sill(x)-.074]),curve.a]
  const field=[curve,...edge.slice(1).map((p,i)=>line(edge[i],p))]
  for(let j=0;j<13;j++){
    const y=5.525+(j-10)*.267
    for(let i=-6;i<=6;i++){
      const x=(i-(j%2)*.5)*.947
      const rect=[[x-.471,y],[x+.471,y],[x+.471,y+.262],[x-.471,y+.262]]
      const clip=rect.map((p,i)=>line(p,rect[(i+1)%4]))
      for(const loop of combine([field],[clip],'intersection')){
        const arris=sample(loop,.0007),bed=insetContour(arris,.0025)
        trace.bevel(clipsham,arris,-.001,bed,.005)
        trace.plane(clipsham,.005,bed)
      }
    }
  }
}

function seats(s,arch){
  // In section the upper edge of the springer disappears into the
  // barrel. The varying depth below it absorbs the skew of the wall.
  const mould=profile(-.021,-.286).projection(.041).ovolo(.044,.043)
    .fillet(.007).projection(.011).fillet(.051).cavetto(.047,.048)
    .fillet(.012).projection(-.007).fillet(.006).projection(.007)
    .drip(.019,.008).projection(.021).fillet(.065).points
  for(const k of sides){
    const course=arch(station(k,0))
    const rows=samples(12,t=>{
      const z=3.11*(t-.5),x=station(k,z)
      const p=(u,v)=>[x-k*u,v,z]
      return [...mould.map(([u,v])=>p(u,course+v)),
        p(.183,Math.max(course+.035,arch(x-k*.183)+.035)),p(-.021,Math.max(course+.087,arch(x-k*.183)+.094))]
    })
    loft(s,clipsham,rows,solid)
  }
}

function boarding(s){
  for(let i=1;i<roof.length;i++){
    const [x,y]=roof[i-1],[u,v]=roof[i]
    const Y=y-.036,V=v-.036
    for(let j=0;j<15;j++){
      const a=inside*(2*j/15-1),b=a+2*inside/15
      const section=[[a,0],[a,-.011],[a+.004,-.015],[b-.004,-.015],[b,-.011],[b,0]]
      loft(s,deal,[[x,Y],[u,V]].map(([X,h])=>section.map(([z,t])=>[X,h+t,z])),{smooth:false,closed:false})
    }
    for(const k of sides){
      const z=k*(inside-.045)
      loft(s,oak,[[x,Y],[u,V]].map(([X,h])=>[[-.045,0],[-.045,-.171],[-.039,-.177],
        [.039,-.177],[.045,-.171],[.045,0]].map(([d,t])=>[X,h+t,z+d])),solid)
    }
  }
  // Tie soffits, arris chamfers and stopped housings into the plates.
  const cut=[[-.053,.01],[-.053,-.116],[-.045,-.124],[.045,-.124],[.053,-.116],[.053,.01]]
  function tie(x,y,m){
    loft(s,oak,sides.map(k=>cut.map(([u,v])=>[x+u,y+v+m*u,k*(inside-.033)])),solid)
  }
  for(const k of sides){
    for(let i=0;i<6;i++){
      const x=k*(1.537+i*.584)
      tie(x,eave(x)-.051,-k*fall)
    }
    for(const u of [.52,1.139])tie(k*u,8.963-.051-u*(8.963-eave(landing))/landing,-k*(8.963-eave(landing))/landing)
  }
  tie(0,8.913,0)
}

function flashing(s){
  const draw=roofSheet(s,material('lead','#76777b'))
  // A sheet over each boarded pitch. Keep the standing rolls on the
  // gallery roof and turn the margins down over the exposed end grain.
  for(let i=1;i<roof.length;i++){
    const ends=roof.slice(i-1,i+1)
    const row=z=>ends.map(([x,y])=>[x,y+.105,z])
    const [a,b]=row(1.62),[c,d]=row(-1.62)
    draw(lead,a,b,d,c)
    for(const k of sides)loft(s,lead,ends.map(([x,y])=>[[1.62,.105],[1.625,.1],
      [1.625,-.012],[1.634,-.024],[1.634,-.03],[1.628,-.034],[1.614,-.027]]
      .map(([u,v])=>[x,y+v,k*u])),{smooth:false,closed:false})
  }
  for(const k of sides)loft(s,lead,sides.map(j=>{
    const z=j*1.639,x=station(k,z)
    return [[.172,.161],[.168,.169],[.153,.169],[.036,.143],[.018,.177],
      [.018,.268],[.021,.272],[.021,.295],[-.014,.301]]
      .map(([d,h])=>[x-k*d,eave(x)+h,z])
  }),{smooth:false,closed:false})
}

export function bridgeSection(s,arch){
  seats(s,arch)
  intrados(s)
  treads(s)
  boarding(s)
  flashing(s)
}
