import {manchesterFrame,floor} from './manchesterFrame.js'
import {orielLights,reading,stoneCasements,wall,dress} from './manchesterLibraryLights.js'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {passage} from './manchesterLibraryWalk.js'
import {face,pi,sides,slate} from '../architecture/range.js'
import {streetRange} from '../architecture/stoneRange.js'
import {material,reliefColour} from '../architecture/materials.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {loft,revolve,samples} from '../architecture/geometry/surfaces.js'
import {mouldings} from '../architecture/nearby.js'
import {section} from '../architecture/profiles.js'
import {leadRolls} from '../architecture/roofs/leadwork.js'
import {downpipe,gutter} from '../architecture/roofs/rainwater.js'
import {rosette} from '../architecture/ornament/relief.js'

const source='Manchester College (1894), App. E pp.134–5. OS 25-inch north. Hills & Saunders, Oxford Illustrated, Manchester College, plate and The Library. Minn POX0124703 c.1900. HMC, Shock of the new!, library_interior_1890s. Mansfield Rd GhNGYbLZSvWFvp4rmWgh6A and ouDg3YC2QP9VaA-YTjIj3Q (2026).'
const cutStone=reliefColour(dress),lead=reliefColour('#767575','lead')
const belt=profile(-.004,-.082,.0007).ovolo(.048,.033).projection(.021)
  .drip(.018,.006).projection(.014).line(.006,.007).fillet(.037)
  .weather(.08,.044).line(-.027,.007).points
const cornice=profile(-.006,-.142,.0007).line(.052,.031).fillet(.023)
  .projection(.016).ogee(.059,.065).projection(.017).drip(.019,.007)
  .projection(.019).fillet(.041).line(-.014,.011).weather(.168,.046).points

// The two great swells over the plain east wall stop on the plane of
// that wall. Setting every bed back parallel to the three window faces
// gives the narrow rectangular bearing at the foot without a change in
// angle at the cheeks. Heights and sections from the two road obliques.
function corbel(f,bay){
  const rings=profile(.013,2.858,.00055).projection(.069).ovolo(.079,.044)
    .fillet(.034).projection(.025).astragal(.014).cavetto(.435,.387)
    .fillet(.021).projection(.035).astragal(.024).projection(.012)
    .torus(.034,.064).fillet(.019).projection(.026).cavetto(.465,.346)
    .fillet(.032).torus(.057,.091).projection(.009).astragal(.024)
    .projection(.02).fillet(.039).line(.036,.054).projection(.044)
    .drip(.019,.008).projection(.031).fillet(.047).line(-.013,.01)
  const [d,y]=rings.points.at(-1)
  rings.line(1.34-d,4.24-y)
  // A convex arris is a hard joint even as the soffit turns into a roll.
  const rows=rings.points.map(([z,h])=>bay.rail(h,z-1.34))
  const draw=mouldings(f,1300)
  for(let i=1;i<rows.length;i++)for(let j=0;j<3;j++){
    const a=rows[i-1],b=rows[i]
    draw(cutStone,a[j],a[j+1],b[j+1],b[j])
  }
  draw(cutStone,...rows[0])
}

function leadTop(f,bay,y){
  const panel=bay.rail(y+.013)
  mouldings(f,1250)(lead,...panel)
  leadRolls(f,{panels:[panel]},{spacing:.515,radius:.018,across:0})
  const x=panel[0][0]
  course(f,lead,[[x,y,0],[-x,y,0]],[[0,0],[.089,0],[.089,.026],[.015,.034],[.015,.147],[0,.159]])
}

function oriel(order,f){
  const plan=[[-2.84,0],[-1.66,1.34],[1.66,1.34],[2.84,0]]
  const base=4.24,top=12.478,width=5.68
  f.part('oriel',{kind:'bay',width,projection:1.34,x:0,y:(base+top)/2,height:top-base})
  const b=facetedBay(f,f,{id:'oriel',plan,front:1,base,top,wall,
    faces:['left','front','right'].map(name=>({id:'oriel-'+name}))})
  corbel(f,b)
  // The gallery view (Commons Tate Library galley) looks through the
  // whole width and both returns under a low elliptical arch. Take
  // the throat out to the inner arrises of the splays. Return a bevel
  // at the room arris through the full thickness of the gable.
  const throat=width-.32/Math.abs(b.facets[0].normal[0]),depth=f.facing.depth
  f.cut(0,8.105,throat,6.69)
  const rings=samples(44,t=>{
    const x=-throat/2*Math.cos(pi*t),y=10.312+1.016*Math.sin(pi*t)
    return [[x,11.45,0],[x,11.45,-depth],[x,y+.025,-depth],[x,y,-depth+.025],[x,y,0]]
  })
  loft(f,cutStone,rings,{smooth:false,range:1150})
  b.deck(4.76,dress)
  b.deck(11.45,wall,true)
  for(const leaf of b.leaves){
    const front=leaf===b.front
    orielLights(order,leaf,front?4:2)
    // Small projecting drops at the joints of the cap stones, five on
    // the front and two on each cheek, between the long corner blocks.
    const n=front?5:2
    for(let i=1;i<=n;i++){
      const x=leaf.w*(i/(n+1)-.5)
      leaf.box(x,12.315,.051,.121,.406,.124,dress)
      leaf.box(x,12.112,.065,.149,.048,.173,dress)
      leaf.box(x,12.061,.043,.116,.054,.129,wall)
    }
  }
  for(const y of [4.4,5.26,11.83]){
    const section=y===11.83?cornice:belt
    b.band(y,cutStone,section)
    f.moulding({y,colour:dress,profile:section,stopAt:['oriel'],mitres:[y>10?1:0,1]})
  }
  b.band(12.401,cutStone,belt)
  b.band(12.488,cutStone,[[0,-.045],[.146,-.045],[.146,.013],[.13,.024],[0,.054]])
  leadTop(f,b,top)
  // The drain tucks into the re-entrant angle and steps under the
  // projecting lower strings. Avoid the common-room pair on its left.
  downpipe(f,{head:false,path:[[-3.008,11.818,.11],[-3.008,5.561,.11],
    [-3.008,5.43,.181],[-3.008,4.182,.181],[-3.008,4.054,.117],
    [-3.008,.29,.117],[-3.008,.158,.265]],radius:.045})
}

function rake(f){
  // Hills & Saunders gives the three slits. The road elevation shows a
  // polygonal terminal astride the verge and a moulding under the bed.
  for(let j=-1;j<=1;j++)f.opening({id:'vent-'+j,kind:'pointed',x:j*.38,y:13.49,
    width:.24,height:1.06,rise:.16,lights:1,bars:0,glass:material('iron','#2b2823')})
  const path=[[-5.41,12.25],[0,17.943],[5.41,12.25]]
  const draw=mouldings(f,1400)
  section(path,[[-.114,-.14],[-.114,.013],[-.092,.035],[-.078,.035],[-.069,.078],
    [-.037,.078],[-.022,.049],[.022,.049],[.022,.086],[.068,.086],[.087,.068],[.103,-.254]],
  (...p)=>draw(cutStone,...p))
  revolve(f,cutStone,[[17.387,.079],[17.436,.115],[17.457,.166],[17.495,.166],[17.563,.245],
    [17.592,.281],[17.642,.281],[17.655,.248],[17.966,.248],[17.985,.278],
    [18.061,.278],[18.082,.321],[18.48,.321],[18.507,.35],[18.547,.35],[18.612,.289],[18.68,.068]],
  {z:-.037,steps:8,faceted:true,caps:true,range:1600})
}

// Each lower spur sheds water in three sloping beds. Carry the string
// round its two sides and finish the taper against the gabled cap.
function pier(order,f,axes,high=true){
  const top=high?11.9:10.202
  order.buttresses(f,{axes,base:-.5,stages:[
    {top:1.38,width:.77,depth:.81},{top:3.01,width:.708,depth:.706,weather:.33,overhang:.019},
    {top:3.39,width:.656,depth:.616,weather:.33,overhang:.019},
    {top:3.81,width:.608,depth:.529,weather:.36,overhang:.021},
    {top:4.4,width:.603,depth:.51,weather:.141},{top:8.153,width:.474,depth:.401},
    {top,width:.411,depth:.354,weather:.126}]})
  for(const x of axes){
    const g=face(f,x,0)
    course(g,cutStone,[[-.302,4.4,0],[-.302,4.4,.51],[.302,4.4,.51],[.302,4.4,0]],belt)
    g.gable(0,top,.176,.383,.471,.437,dress,pi/2)
    const draw=mouldings(g,850)
    section([[-.249,top],[0,top+.507],[.249,top]],[[0,-.003],[0,.414],[.031,.442],
      [.056,.443],[.073,.426],[.073,-.023]],(...p)=>draw(cutStone,...p))
    revolve(g,cutStone,[[top+.382,.116],[top+.489,.11],[top+.535,.08],[top+.561,.095],
      [top+.605,.097],[top+.652,.057],[top+.738,.036]],{z:.177,steps:8,faceted:true,caps:true})
    for(const k of sides)g.ball(k*.067,top+.677,.177,.046,.057,.051,dress)
    g.ball(0,top+.739,.177,.057,.08,.058,dress)
    for(const k of sides)order.repeat(g,k*.244,top,.414,['spur-stop'],slot=>
      rosette(slot,{size:.146,petals:6,colour:dress}))
  }
}

function north(order,f){
  const axes=[-12.3,-9.23,-6.23,-3.23,3.23,6.23,9.23,12.3]
  pier(order,f,axes)
  const plan=[[-3.23,0],[-1.41,2.38],[1.41,2.38],[3.23,0]]
  f.part('north-bay',{kind:'bay',width:6.46,projection:2.38,x:0,y:6,height:12})
  f.footprintPolygon(plan)
  f.obstacle(0,1.1,2.84,2.2)
  const b=facetedBay(f,f,{id:'north-bay',plan,front:1,base:-1.2,top:12.08,wall})
  // Two rooms use this bay. Take the central wall out of both, keeping
  // the floor bearing, then extend both floors to the back of the lights.
  for(const [bottom,head] of [[floor,4.09],[4.76,11.461]]){
    f.cut(0,(bottom+head)/2,5.726,head-bottom)
    b.deck(bottom,dress)
    b.deck(head,wall,true)
  }
  for(const leaf of b.leaves){
    reading(order,leaf,'reading',0,2.02,true)
    stoneCasements(order,leaf,'lower',0,2.46,1.74,2.5)
    leaf.obstacle(0,-.19,leaf.w,.38)
  }
  for(const y of [.86,4.4,5.26,11.83]){
    const shape=y===11.83?cornice:belt
    b.band(y,cutStone,shape)
    f.moulding({y,profile:shape,colour:dress,stopAt:['north-bay'],mitres:[y>4?1:0,y>10?1:0]})
  }
  b.band(12.044,cutStone,belt)
  leadTop(f,b,12.08)
  for(const k of sides){
    const x=k*1.41
    const corner=face(f,x,2.38,pi*k/6.84)
    corner.box(0,8.341,.031,.358,7.894,.316,dress)
    for(const y of [4.462,5.26,11.83])
      course(corner,cutStone,[[-.179,y,-.044],[-.179,y,.189],[.179,y,.189],[.179,y,-.044]],belt)
    loft(corner,cutStone,[[3.941,.041],[4.013,.103],[4.187,.183],[4.375,.183]].map(
      ([y,r])=>[[-r,y,-.119],[-r,y,r],[r,y,r],[r,y,-.119]]),{smooth:false,caps:true})
    order.pinnacle(corner,{y:12.231,z:.052,width:.34,shaft:.48,height:.57,crockets:2,panel:false})
    // Three stations either side are legible in Minn POX0124703.
    for(let i=0;i<3;i++){
      const x=k*(4.73+2.99*i)
      reading(order,f,'library-'+k+'-'+i,x)
      stoneCasements(order,f,'lecture-'+k+'-'+i,x,2.46,1.65,2.5)
    }
    downpipe(f,{path:[[k*3.594,11.71,.229],[k*3.594,.31,.229],[k*3.594,.185,.393]]})
  }
}

export function manchesterLibrary(lots){
  const p=manchesterFrame(lots),a=face(p,37.36,-15.55,pi/2)
  a.w=25.1
  // The 80 by 30 ft clear dimensions leave different reserves at the
  // gables and long walls. Keep the outer anchors and give the reveals
  // that full depth. No public route into the lecture rooms.
  const depth=10.81,eaves=12.21
  const {front,rear,ends}=streetRange({id:'manchester/library',period:1901,source,depth,eaves,
    inferred:'North bay glass, court lights, wall build-up, west vents, aisle and roof details estimated.',
    frontDepth:.833,rearDepth:.833,endDepth:{'-1':.358,1:.358},
    workroom:{level:a.datum,ceiling:eaves,openRoof:true},wall,
    roof:{cover:slate,rise:5.68},gableEnds:sides},a)
  a.obstacle(0,-depth/2,a.w,depth)
  a.box(0,floor-.178,-depth/2,24.384,.356,9.144,wall)
  a.box(0,4.425,-depth/2,24.384,.67,9.144,material('wood','#91704a'))
  const order=gothicOrder(a,{stone:wall,trim:dress})
  const east=ends[-1]
  oriel(order,east)
  stoneCasements(order,east,'common-room',-3.841,2.601,1.409,2.545)
  // HMC's pre-1898 interior looks west: portraits and a continuous
  // plaster wall above the fireplace. No west lights over the boiler.
  for(const end of Object.values(ends))rake(end)
  ends[1].moulding({y:11.83,profile:cornice,mitres:[1,1],colour:dress})
  pier(order,east,[-5.04,5.04],false)
  north(order,front)
  for(let i=0;i<5;i++)reading(order,rear,'court-'+i,-10.7+3.26*i,2.06)
  for(const y of [5.26,11.83])rear.moulding({y,profile:y>10?cornice:belt,colour:dress,
    from:-12.55,to:y>10?12.55:4.11,mitres:y>10?[1,1]:[0,0]})
  for(const f of [front,rear])gutter(f,{path:[[-12.427,12.045,.072],[12.427,12.045,.072]]})
  passage(p,order,rear,source)
  order.finish()
}
