import {face,groundLevel,pi,sides} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {carving} from '../architecture/ornament/relief.js'
import {arcSteps,cubicPath} from '../architecture/geometry/curves.js'
import {revolve,samples,sweep} from '../architecture/geometry/surfaces.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {retain} from '../core/placement.js'
import {cream,oak,stone} from './norhamSite.js'

const dress=material('ashlar',stone),cut=reliefColour(dress),lead=reliefColour('#767774','lead')
const sill=.96,spring=3.36,r=.8,archSegments=arcSteps(r,pi,.0005)
export const stairWidth=3.55,flight=1.89,endLanding=1.18,gardenLanding=.77

// The Builder, 1897, plate 32498188821. At the garden stair the quarry
// joints carry on round the head. At the ends the columns stand against
// similar rustication. Take the shadow behind the shafts for engagement.
// The small arrises, mortar beds and shape of the backs are deductions.
function rustication(f,reach){
  const g=carving(f,{colour:dress,range:640})
  const half=stairWidth/2,bed=(spring-sill)/6,top=4.52
  for(const k of sides){
    const x=k*(half+r)/2
    for(let i=0;i<6;i++){
      const y=sill+(i+.5)*bed
      g.block(x,y,-.015,half-r,bed-.004,reach+.015,.009)
    }
  }
  // Cut each wedge all the way to the casing. Project the joints to
  // the rectangular boundary, inserting the two corner stones' arrises.
  const count=11,step=pi/count,corner=Math.atan2(top-spring,half)
  const at=(a,d)=>[-Math.cos(a)*d,spring+Math.sin(a)*d]
  const outer=a=>at(a,Math.min(half/Math.abs(Math.cos(a)),(top-spring)/Math.sin(a)))
  const segments=arcSteps(r,step,.0005)
  for(let i=0;i<count;i++){
    const a=i*step+.002,b=(i+1)*step-.002
    const edge=[outer(a)]
    for(const t of [corner,pi-corner])if(a<t&&t<b)edge.push(outer(t))
    edge.push(outer(b))
    const arch=samples(segments,t=>at(a+(b-a)*t,r))
    const key=i===5
    g.slab([...arch,...edge.reverse()],-.015,reach+.015+(key?.047:0),.008)
  }
  // A narrow inserted bead closes the mortar bed against the transom.
  const ring=samples(archSegments,t=>[...at(t*pi,r),.003])
  sweep(f,cut,[[-r,sill,.003],...ring,[r,sill,.003]],
    [[0,0],[0,.043],[-.003,.047],[-.008,.049],[-.018,.049],[-.024,.055],[-.031,.055],[-.031,0]],
    {closed:true,caps:true,up:[0,0,1]})
}

// All three flights have a clear margin outside the visible risers in
// the collision plan. Measure the last rise from the actual path. Each
// nosing has a 5 mm arris and a throat, returned round both exposed ends.
function steps(f,end,base){
  const landing=end?endLanding:gardenLanding,foot=landing+flight
  const ground=groundLevel(f,0,foot),risers=Math.ceil((sill-ground)/.18)
  const rise=(sill-ground)/risers,going=flight/(risers-1)
  f.block(0,foot/2,stairWidth,foot)
  const nosing=profile(-.026,-.076).projection(.034).drip(.012,.006)
    .projection(.007).line(.005,.005).fillet(.061).line(-.005,.005).weather(.053,.005).points
  for(let i=0;i<risers;i++){
    const far=landing+i*going,near=i===0?0:far-going,y=sill-i*rise
    const w=i===0?stairWidth:end?2.54:2.24+.73*i/(risers-1)
    const bed=y-.076,heel=i===0?0:near-.032
    const a=w/2,b=far-.032
    f.box(0,(bed+base)/2,(b+heel)/2,w,bed-base,b-heel,dress)
    // Stop the back ends of the moulding against the preceding riser.
    course(f,cut,[[-a+.026,y,0],[a-.026,y,0]],
      [[heel,-.076],[b-.026,-.076],[b-.026,0],[heel,0]])
    course(f,cut,[[-a,y,heel],[-a,y,b],[a,y,b],[a,y,heel]],nosing)
  }
}

// Blomfield's east porch, repeated on the west in POX0331920. Project
// the impost from the shaft axis. The abacus must take the actual soffit.
function column(f,k,axis,depth){
  const g=face(f,k*axis,depth),plinth=carving(g,{colour:dress,range:640})
  plinth.block(0,1.175,-.328,.63,.43,.656,.006)
  const pedestal=profile(-.293,1.39).projection(.316).ovolo(.034,.036)
    .fillet(.012).projection(.009).fillet(.055).weather(.359,.01).points
  course(g,cut,[[-.295,0,-.33],[-.295,0,.295],[.295,0,.295],[.295,0,-.33]],pedestal)
  const base=profile(.274,1.503,.0006).fillet(.014).torus(.024,.048)
    .projection(-.027).fillet(.009).scotia(.017,.03).fillet(.008)
    .torus(.013,.026).projection(-.012).fillet(.008).cavetto(-.019,.022)
  const capital=profile(.185,4.071,.0006).cavetto(.017,.026)
    .fillet(.009).torus(.012,.026).projection(-.007).fillet(.082)
    .projection(.009).fillet(.009).projection(.007).fillet(.009)
    .ovolo(.061,.073).projection(.007).fillet(.009).cavetto(.014,.03)
  const turning=[...base.points,[.218,2.52],[.203,3.27],...capital.points]
  revolve(g,cut,turning.map(([r,y])=>[y,r]),{tolerance:.0008,
    creases:turning.flatMap(([r,y],i)=>i>0&&i<turning.length-1&&
      (r===turning[i-1][0]||y===turning[i-1][1])?[i]:[])})
  const start=turning.at(-1)[1]
  plinth.block(0,(start+4.52)/2,-.328,.656,4.52-start,.656,.006)
}

function cheek(f,k,base){
  const g=face(f,k*1.524,0),a=.25
  g.box(0,(base+1.032)/2,1.743,.502,1.032-base,1.214,dress)
  const cap=profile(-.03,1.032).projection(.045).drip(.016,.007).projection(.013)
    .fillet(.089).weather(.074,.015)
  course(g,cut,[[-a,0,1.136],[-a,0,2.35],[a,0,2.35],[a,0,1.136]],cap.points)
  g.box(0,1.084,1.728,.44,.104,1.184,dress)
  g.box(0,1.149,1.737,.498,.026,1.202,dress)
  const ball=[[1.162,.18],[1.194,.18],[1.215,.132],[1.237,.132],
    ...samples(16,t=>[1.411+.213*Math.sin(-.95+t*(pi/2+.95)),.213*Math.cos(-.95+t*(pi/2+.95))])]
  revolve(g,cut,ball,{z:2.098,steps:32,creases:[1,2,3]})
}

// A circular segment with a recessed field. Sweep one section round
// its arris, including the shadow below the fascia and the return of the
// sheet over the top. The face of the large garden crown is plain brick.
export function crown(f,y,w,h,z,back,field){
  const half=w/2,r=(half*half+h*h)/(2*h),a=Math.asin(half/r)
  const arc=samples(2*arcSteps(r,a,.001),t=>{
    const u=a*(2*t-1)
    return [r*Math.sin(u),y+h-r*(1-Math.cos(u))]
  })
  carving(f,{colour:field,range:800}).slab(arc,back,z-back)
  const scale=Math.min(1,h/.82),rail=arc.map(([x,v])=>[x,v,z])
  const profile=[[-.119,-.035],[-.119,.015],[-.105,.039],[-.088,.047],
    [-.076,.047],[-.076,.053],[-.069,.053],[-.044,.076],[-.035,.098],
    [-.023,.098],[-.023,.123],[-.016,.123],[-.016,.136],[-.023,.136],
    [-.023,.154],[-.016,.161],[.048,.161],[.049,.153],[.076,.138],[.085,.129]]
  sweep(f,cut,rail,[...profile.map(([x,v])=>[-x*scale,v*scale]),[-.085*scale,back-z],[.01,back-z]],
    {up:[0,0,1],closed:true,caps:true,range:800})
  sweep(f,lead,rail,[[.066*scale,.151*scale],[.088*scale,.151*scale],[.09*scale,back-z-.01],
    [.07*scale,back-z-.01],[.07*scale,back-z],[.084*scale,back-z],[.082*scale,.145*scale],[.066*scale,.145*scale]].map(([x,v])=>[-x,v]),
    {up:[0,0,1],closed:true,caps:true})
}

// Only a light oval, dark centre and swept relief can be resolved on
// the plate. Keep the shield blank. The inflection of the scrolls and
// cuts round the rim are choices, not an identification of the arms.
function cartouche(f){
  const g=carving(f,{y:5.097,z:1.033,colour:dress,range:380})
  const rim=samples(42,t=>[.203*Math.cos(t*2*pi),.275*Math.sin(t*2*pi),.085],true)
  g.slab(rim.map(([x,y])=>[x,y]),0,.087,.006)
  g.tube(rim,1,{loop:true,section:[[-.049,-.069],[-.049,.012],[-.033,.029],[-.028,.029],
    [-.028,.021],[.004,.021],[.009,.041],[.021,.047],[.035,.046],[.048,.032],[.048,-.067]]})
  for(const k of sides){
    const scroll=cubicPath([.148,.172],[[[.39,.34],[.406,-.154],[.848,-.147]],
      [[1.013,-.14],[.94,-.029],[.863,-.082]]])
    g.tube(scroll.map(([x,y])=>[k*x,y,.054]),.042,{caps:true,steps:10})
    for(let j=0;j<4;j++){
      const x=.251+.101*j,y=-.139-.014*j
      g.child(k*x,y,.055,.94,k*(1.03+j*.066)).oval(0,0,0,.042,.084,.035)
    }
  }
}

export function portal(f,end,base){
  const reach=end?.44:.345
  f.door({id:'entrance',width:r*2,sill,height:spring-sill,fanlight:'round',fanHeight:r,
    paint:oak,trim:cream,paired:true})
  const g=retain(f,'entrance-order',380)
  // The paired leaves meet behind a narrow rebated cover strip.
  const astragal=reliefColour(oak,'wood')
  sweep(g,astragal,[[0,sill+.011,-.026],[0,spring-.015,-.026]],
    [[-.021,-.044],[.021,-.044],[.021,.006],[.018,.01],[.011,.01],[.011,.015],
      [.008,.019],[-.008,.019],[-.011,.015],[-.011,.01],[-.018,.01],[-.021,.006]],
    {closed:true,caps:true,up:[0,0,1]})
  steps(g,end,base)
  rustication(g,reach)
  if(end)for(const k of sides){
    column(g,k,1.218,.652)
    cheek(g,k,base)
  }
  const depth=end?1.03:.409,half=stairWidth/2
  g.box(0,4.622,depth/2,stairWidth,.204,depth,dress)
  const cornice=profile(-.026,-.104).projection(.076).ovolo(.039,.046).fillet(.009)
    .projection(.019).drip(.018,.008).projection(.024).fillet(.112).weather(.176,.041)
  course(g,cut,[[-half,4.62,0],[-half,4.62,depth],[half,4.62,depth],[half,4.62,0]],cornice.points)
  if(end){
    crown(g,4.724,3.55,.738,1.033,-.021,dress)
    cartouche(g)
  }
}
