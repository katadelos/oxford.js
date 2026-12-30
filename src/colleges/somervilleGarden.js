import {retain} from '../core/placement.js'
import {groundLevel,pi,run,sides} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {stockLoft,stockSection} from '../architecture/geometry/stock.js'
import {samples,sweep} from '../architecture/geometry/surfaces.js'

const wood=material('wood','#84583a'),iron=material('iron','#413e37')
const head=material('iron','#675948')
const rail=stockSection('somerville-seat-board',[
  [-.5,-.42],[-.466,-.5],[.466,-.5],[.5,-.42],[.5,.392],
  [.483,.456],[.447,.5],[-.447,.5],[-.483,.456],[-.5,.392]
])(wood)
const back=stockSection('somerville-back-board',[
  [-.5,-.46],[-.381,-.5],[.383,-.5],[.5,-.461],[.5,.449],
  [.454,.475],[.342,.5],[-.346,.5],[-.5,.458]
])(wood)
const strap=[[-.017,-.012],[.017,-.012],[.017,.012],[-.017,.012]]

// Taunt POX0150653, c.1895, looking east from West. Three uprights,
// daylight between the two back rails and a pair of arches under
// the seat. Plate 3 also shows a narrow, braced slatted seat at House.
// The rake, fastenings, arm rests and station on the lawn are choices.
export function seat(){
  const f=run(-57.5,-454.6,-55.1,-456.4),p=retain(f,'garden-seat',380)
  const span=1.105,seat=.447,angle=.157
  const zAt=y=>-.232-(y-seat)*Math.tan(angle)
  const slats=[-.159,-.04,.079,.198]
  for(const z of slats)p.box(0,seat+.021,z,2.58,.042,.111,rail)
  for(const y of [.649,.884])p.box(0,y,zAt(y)+.04,2.61,.133,.042,back,0,0,-angle)
  for(const x of [-span,0,span]){
    // The sloping back and foot are a single standard. The lower
    // brace comes up behind the foremost slat, clear of the bolts.
    const foot=groundLevel(f,x,0)-.022
    p.box(x,seat-.025,.013,.052,.05,.508,iron)
    p.beam(x,foot,.25,x,seat-.025,.184,.039,iron)
    p.beam(x,foot,-.243,x,seat-.025,-.228,.042,iron)
    p.beam(x,seat-.025,zAt(seat-.025),x,.986,zAt(.986),.042,iron)
    p.beam(x,.143,-.237,x,seat-.027,.065,.026,iron)
    for(const z of [.25,-.243])p.cyl(x,foot+.023,z,.034,.047,.041,iron,12)
    for(const z of slats){
      p.cyl(x,seat+.044,z,.007,.011,.006,head,12)
      p.cyl(x,seat-.054,z,.011,.011,.012,iron,6)
    }
    for(const y of [.649,.884]){
      p.cyl(x,y-.01,zAt(y)+.062,.008,.013,.007,head,12,0,pi/2-angle)
      p.cyl(x,y+.003,zAt(y)-.024,.012,.012,.012,iron,6,0,pi/2-angle)
    }
    if(!x)continue
    p.beam(x,.414,.196,x,.68,.153,.032,iron)
    p.box(x,.657,-.038,.039,.031,.479,iron)
    p.box(x,.692,-.032,.089,.042,.479,rail,pi/2)
    for(const z of [-.202,.158])p.cyl(x,.714,z,.007,.011,.006,head,12)
  }
  for(const k of sides){
    // Two curved straps meet the stretcher at its middle and pick
    // up the rear standards above the feet. Retain the open spandrels.
    const arch=samples(18,t=>[k*span*t,.112+.285*4*t*(1-t),-.239])
    sweep(f,iron,arch,strap,{closed:true,caps:true,up:[0,0,1]})
    p.box(k*span/2,.407,-.238,span,.034,.035,iron)
    for(const x of [k*span,k*span/2]){
      const y=x===k*span?.134:.406
      p.cyl(x,y,-.261,.009,.013,.018,head,8,0,pi/2)
    }
  }
  f.obstacle(0,0,2.61,.6)
}

// The old plan gives the bends. Use a double weathering like that on
// the surviving wall beside the Walton entrance, with a small throat
// underneath each overhang. Individual stone lengths are conjectural.
const cap=[-.5,-.493,.493,.5].map(x=>{
  const d=Math.abs(x)===.5?.032:0
  const half=[[.336,-.5+d],[.369,-.5+d],[.374,-.448+d],[.391,-.448+d],
    [.397,-.5+d],[.489-d,-.5+d],[.5-d,-.456+d],[.5-d,.042-d],
    [.488-d,.108-d],[.049,.5-d]]
  return [...half,...half.slice().reverse().map(([z,y])=>[-z,y])].map(([z,y])=>[x,y,z])
})
const block=[-.5,.5].map(x=>[[x,-.5,-.5],[x,-.5,.5],[x,.5,.5],[x,.5,-.5]])
const ashlar=material('weatheredAshlar','#d5c3a0')
const coping=stockLoft('somerville-wall-cap',cap)(ashlar)
const rubble=material('rubble','#bdab89'),bed=material('render','#9c8b72')

// Saw only the two stones at a turn. Use the same bisector for the
// wall, its mortar bed and both throats of the projecting weathering.
function mitred(rows,paint,scale,left,right){
  const l=left*scale,r=right*scale
  const name=['somerville-wall',rows===cap?'cap':'bed',l,r].join('/')
  return stockLoft(name,rows.map(row=>row.map(([x,y,z])=>[x+z*(x<0?l:r),y,z])))(paint)
}
export function boundary(s,points){
  const angles=points.slice(1).map(([x,z],i)=>Math.atan2(points[i][1]-z,x-points[i][0]))
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[X,Z]=points[i],a=angles[i-1],d=Math.hypot(X-x,Z-z)
    const left=Math.tan(((angles[i-2]??a)-a)/2),right=Math.tan(((angles[i]??a)-a)/2)
    const u=(x+X)/2,v=(z+Z)/2,n=Math.round(d/.868),pitch=d/n
    s.box(u,.637,v,d,2.59,.42,mitred(block,rubble,.42/d,left,right),a)
    s.box(u,1.948,v,d,.078,.454,mitred(block,bed,.454/d,left,right),a)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,l=j===0?left:0,r=j===n-1?right:0
      const stone=l||r?mitred(cap,ashlar,.528/(pitch-.007),l,r):coping
      s.box(x+t*(X-x),2,z+t*(Z-z),pitch-.007,.149,.528,stone,a)
    }
    s.obstacle(u,v,d,.42,a)
  }
}
