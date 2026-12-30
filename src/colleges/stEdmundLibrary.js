import {ivy} from '../landscape/shoots.js'
import {retain} from '../core/placement.js'
import {building} from '../architecture/building.js'
import {material,reliefColour} from '../architecture/materials.js'
import {face,sides,pi,gradedSill,trim,stone} from '../architecture/range.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {openingContour,glassFaces} from '../architecture/masonry/deepOpening.js'
import {glazedLight} from '../architecture/windows/lights.js'
import {mouldings} from '../architecture/nearby.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {gutter,downpipe,flashing} from '../architecture/roofs/rainwater.js'
import {classicalOrder} from '../architecture/classical/completeOrder.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {sweep,revolve,samples} from '../architecture/geometry/surfaces.js'
import {cubicPath} from '../architecture/geometry/curves.js'
import {inscription} from '../architecture/ornament/sculpture.js'
import {carving} from '../architecture/ornament/relief.js'

const wall=material('ashlar','#bfad8d'),dress=reliefColour(trim,'ashlar'),warm=reliefColour('#cbb697','ashlar')
const shade=reliefColour('#a59172','ashlar'),lead=reliefColour('#757471','lead')
const oak=reliefColour('#3f3027','wood'),bronze=material('brass','#987043')

function rectangle(x,base,w,h){
  return [[x-w/2,base],[x-w/2,base+h],[x+w/2,base+h],[x+w/2,base]]
}

// Start at the left foot and work over the head. Offsets are measured
// outwards from the opening, depth from the face of the masonry.
function surround(f,path,points,colour=dress,loop=false){
  return sweep(f,colour,path.map(([x,y])=>[x,y,0]),points.map(([d,z])=>[-d,z]),
    {up:[0,0,1],closed:true,caps:!loop,loop,range:800})
}
function ledge(f,x,y,width,points,colour=dress){
  course(f,colour,[[x-width/2,y,0],[x+width/2,y,0]],points,{range:800})
}

// Yates, An Introduction to the College Chapel, detail of the books.
// The left pile changes direction twice. Its penultimate course is TWO
// smaller volumes, their spines turned inwards. The fore-edges are
// scalloped below the projecting boards. Board thickness and band
// sections inferred from their shadows in the oblique photograph.
function book(g,x,y,w,h,spine){
  const r=w/2,b=.009,d=.288
  const volume=g.child(x,y,0)
  for(const v of [b/2,h-b/2])volume.block(0,v,.05,w,b,d-.05,.002)
  if(spine===0){
    // Convex back and the cords worked across the same radius.
    const back=(u,out)=>[[u,b,.06],...samples(12,t=>
      [u,h/2-(h/2-b)*Math.cos(pi*t),d-.009+out+.027*Math.sin(pi*t)]),[u,h-b,.06]]
    volume.skin([back(-r+.004,0),back(r-.004,0)],true,false,true)
    for(const u of [-.76,-.35,.35,.76]){
      const a=u*r
      volume.skin([[-.012,0],[-.009,.003],[.009,.003],[.012,0]].map(([x,out])=>
        back(a+x,out).slice(1,-1)))
    }
    return
  }
  const roll=spine*(r-.038)
  // The cut along the turned end returns down the exposed side of
  // the book. Put the page block behind it, not flush with the boards.
  const curve=samples(16,t=>[roll+spine*.038*Math.sin(pi*t),h/2-(h/2-b)*Math.cos(pi*t)])
  const hollow=samples(16,t=>[roll+spine*.029*Math.sin(pi*t),h/2-(h/2-b-.008)*Math.cos(pi*t)])
  volume.slab([...curve,...hollow.slice().reverse()],.051,d-.051,.0015)
  const end=-spine*(r-.008),paper=volume.child(0,0,0,1,0,.88)
  paper.slab(hollow,.054,d-.078)
  paper.skin(samples(10,t=>{
    const v=b+(h-2*b)*t,z=d-.012-.011*Math.sin(pi*t)
    return [[end,v,.053],[end,v,z],[roll,v,z],[roll,v,.053]]
  }),true,false)
  for(const v of [.28,.54,.77]){
    const z=d-.011-.011*Math.sin(pi*v)
    volume.child(0,0,0,1,0,.75).block((end+roll)/2,b+(h-2*b)*v,z-.003,Math.abs(end-roll),.0018,.003)
  }
}

function arms(host,y){
  const f=retain(host,'martlet-shield'),g=carving(f,{y,z:.242,colour:'#49433c'})
  const gold=g.tint('#ad8c4d'),red=g.tint('#93383d'),bird=g.tint('#344352')
  const oval=(a,b)=>samples(48,t=>[a*Math.sin(t*2*pi),b*Math.cos(t*2*pi)],true)
  g.contour([{z:-.093,path:oval(.19,.207)},{z:.035,path:oval(.208,.224)},{z:.063,path:oval(.192,.201)}])
  gold.slab(oval(.127,.148),.059,.017,.004)
  g.tube(oval(.131,.153).map(p=>[...p,.075]),.008,{loop:true})
  for(let i=0;i<4;i++){
    const end=red.child(0,0,.076,1,i*pi/2)
    end.block(0,.05,0,.026,.115,.011,.002)
    for(const k of [-1,0,1])end.oval(k*.017,k?.103:.115,.007,.011,.011,.007)
  }
  // Four martlets facing the same way. Tail and beak break the outline.
  for(const k of sides)for(const j of sides){
    const m=bird.child(k*.059,j*.059,.077)
    m.oval(0,0,.004,.023,.016,.009)
    m.oval(-.018,.014,.006,.012,.012,.008)
    m.slab([[-.026,.019],[-.041,.009],[-.021,.011]],.004,.006)
    m.slab([[.007,.009],[.036,-.018],[.008,-.011]],0,.011,.002)
    m.child(0,0,0,1,-.53,1.34).oval(.005,.003,.013,.019,.009,.005)
    for(const i of sides)m.tube([[i*.007,-.01,.004],[i*.013,-.023,.008]],.003)
  }
  // Three pairs of scrolls curl up off the tablet. Carry the gilded
  // pencil along the lip of each rolled end.
  for(const k of sides)for(const [u,v,a,r] of [[.069,.199,-.51,.064],[.191,.048,2.83,.05],[.081,-.177,1.24,.052]]){
    const roll=samples(40,t=>{
      const b=a+t*pi*2.48,h=r*(1-.9*t)
      return [k*(u+h*Math.cos(b)),v+h*Math.sin(b),.028+.066*t]
    })
    g.tint('#827462').tube(roll,.016,{section:[[-1,-2.7],[1,-2.7],[1,.81],[.74,1],[-.74,1],[-1,.81]],caps:true})
    gold.tube(roll.map(([x,y,z])=>[x,y,z+.016]),.004)
  }
}

// The hood changes curvature just above the books. The lowest edge
// runs nearly level at both ends, unlike the basket arch below it.
function dedication(host,base){
  const f=retain(host,'library-books')
  const g=carving(f,{y:base,colour:trim})
  const courses=[.125,.101,.103,.095,.086]
  for(const k of sides){
    let y=0
    for(const [i,h] of courses.entries()){
      if(k<0&&i===3){
        for(const j of sides)book(g,k*.869+j*.091,y,.181,h,-j)
      }else book(g,k*.869,y,.361,h,(k<0?[-1,1,0,0,0]:[-1,0,1,0,-1])[i])
      y+=h
    }
    g.block(k*.869,y+.015,.027,.391,.03,.286,.004)
  }
  const stonework=g.tint('#c4a078')
  stonework.block(0,.27,-.017,1.75,.54,.119,.006)
  stonework.block(0,.27,.101,.961,.488,.039,.015)
  stonework.block(0,.27,.14,.886,.429,.008,.002)
  // OA §4.1.2. Seven lines on a single tablet. The miniature Roman
  // strokes stand for the dark cuts, without the stonecutter's cursive.
  const words=['DEO OPT. MAX.','Capellam hanc sumtu','Suo, et Amicorum, posuit','STEPHANUS PENTON S.T.B.',
    'Istius Aulae Principalis','Anno Domini','MDCLXXXII']
  for(const [i,text] of words.entries())inscription(f,{text,y:base+.424-.057*i,z:.148,height:.039,
    advance:.9,colour:'#604534',glyphs:{'.':[[[3,0],[3,.9]]],',':[[[3,1],[3,0],[2,-1]]]}})
  const y=base+.582
  ledge(f,0,y,2.19,profile(.0,-.043).projection(.279).astragal(.009).fillet(.018).weather(.054,.012).points)
  const side=cubicPath([0,y+.481],[[[.701,y+.481],[.734,y+.073],[1.096,y]]],.00065)
  const hood=[...side.slice(1).reverse().map(([u,v])=>[-u,v]),...side]
  g.slab(hood.map(([u,v])=>[u,v-base]),-.006,.128)
  surround(f,hood,[[0,0],[0,.238],[.004,.25],[.015,.253],[.026,.246],[.03,.241],[.03,.26],
    [.056,.272],[.082,.297],[.101,.334],[.112,.375],[.112,.389],[.136,.389],[.147,.227],[.147,0]])
  arms(host,base-.214)
}

// Fielded leaves curve with the opening. The top rail follows the
// spring instead of leaving the head above two rectangular doors.
function panel(f,contour){
  const trace=stoneTrace(mouldings(f,380))
  let first=contour(0),z=-.099
  for(const [a,b] of [[.004,-.078],[.01,-.074],[.018,-.076],[.027,-.087],[.03,-.09],
    [.035,-.09],[.035,-.095],[.043,-.095],[.072,-.071],[.076,-.071],[.08,-.074]]){
    const next=contour(a)
    trace.bevel(a===.035?oak.clone().multiplyScalar(.7):oak,first,z,next,b)
    first=next
    z=b
  }
  trace.plane(oak,z,first)
}

function leaves(f,sill,spring,crown){
  const trace=stoneTrace(mouldings(f,380))
  const close=.003
  trace.plane(oak.clone().multiplyScalar(.4),-.128,[[-.786,sill],...crown,[.786,sill]])
  for(const k of sides){
    const x=k*.391
    const half=crown.filter(([u])=>u*k>=0).map(([u,v])=>[u||k*close,v])
    const outline=[[half[0][0],sill+.008],...half,[half.at(-1)[0],sill+.008]]
    trace.plane(oak,-.099,outline)
    trace.bevel(oak,outline,-.099,outline,-.126)
    for(const [a,h] of [[.129,.899],[1.142,.426]])
      panel(f,t=>rectangle(x,sill+a+t,.578-2*t,h-2*t))
    const arc=cubicPath([.102,spring+.326],[[[.54,spring+.312],[.68,spring+.181],[.68,spring-.039]]])
    panel(f,d=>{
      const base=sill+1.707+d
      const head=arc.map(([x,y])=>[k*(.102+d+(x-.102)*(1-2*d/.578)),y-d])
      return [[k*(.102+d),base],...head,[k*(.68-d),base]]
    })
    ledge(f,x,sill+.008,.765,[[-.103,0],[-.055,0],[-.041,.013],[-.041,.062],[-.099,.081]],oak)
  }
  const hardware=retain(f,'antechapel-latch')
  hardware.box(-.017,(spring+sill)/2+.225,-.089,.035,spring-sill+.447,.026,material('wood','#342821'))
  // A single projecting knob on the meeting stile in Camboxer's
  // photograph. The turned neck and countersunk screws are conjectural.
  const y=sill+1.659
  for(const [z,r,h] of [[-.105,.051,.024],[-.081,.041,.005],[-.076,.018,.041],[-.035,.027,.008]])
    hardware.cyl(.077,y,z+h/2,r,r,h,bronze,24,0,pi/2)
  hardware.ball(.077,y,-.014,.043,.044,.039,bronze)
  for(const k of sides)hardware.cyl(.077,y+k*.035,-.075,.004,.004,.004,bronze,8,0,pi/2)
}

function entrance(host){
  const f=retain(host,'panelled-door'),sill=gradedSill(f,0,1.96,.282)
  const spring=sill+2.251,head=spring+.453,top=head+.19
  const r=.786,edge=openingContour({width:2*r,sill,head,rise:head-spring,steps:22})
  const crown=edge.slice(1,-1),id='antechapel'
  f.aperture({width:1.928,base:sill,top,part:id})
  f.part(id,{kind:'entrance',x:0,y:(head+sill)/2,width:2*r,height:head-sill,sill})
  const trace=stoneTrace(mouldings(f,800))
  const plate=rectangle(0,sill,1.928,top-sill)
  const arch=openingContour({width:1.88,sill,head:head+.156,rise:head-spring+.156,steps:22})
  trace.plane(shade,-.116,[...plate,...arch.slice().reverse()])
  const glaze=stoneTrace(glassFaces(f,640))
  for(const k of sides){
    // There is glass in the two corners *above* the arch. A single
    // upright lead and a horizontal joint show in the close detail.
    const arc=arch.slice(1,-1).filter(([u])=>k*u>=0)
    const first=arc[0][0],last=arc.at(-1)[0]
    glaze.plane(reliefColour('#647178'),-.089,[[first,top],...arc,[last,top]])
    const nearest=(axis,v)=>arc.reduce((a,b)=>Math.abs(a[axis]-v)<Math.abs(b[axis]-v)?a:b)
    const [x,y]=nearest(0,k*.555)
    f.box(x,(top+y)/2,-.081,.011,top-y,.014,'#403e39')
    const v=nearest(1,spring+.356)
    f.box((v[0]+k*.964)/2,v[1],-.08,.964-Math.abs(v[0]),.011,.015,'#403e39')
    f.box(k*.886,spring,.036,.469,.108,.369,trim)
  }
  surround(f,edge,[[0,-.126],[0,.043],[.011,.05],[.014,.054],[.014,.06],[.023,.069],
    [.037,.077],[.051,.078],[.067,.073],[.08,.061],[.084,.061],[.084,.072],[.151,.072],[.157,.066],[.157,-.126]])
  surround(f,plate,[[0,-.128],[0,.104],[.051,.104],[.051,.118],[.112,.118],[.112,.139],
    [.159,.139],[.166,.158],[.181,.168],[.193,.168],[.204,.188],[.216,.197],[.229,.197],[.229,-.026]])
  leaves(f,sill,spring,crown)
  // Two low risers finish on the sloping flags. Keep the drip of
  // the nosing just forward of the vertical joint in the riser.
  for(const [y,out,w] of [[sill-.123,.594,2.287],[sill,.313,2.181]])
    ledge(f,0,y,w,[[-.146,-.178],[out-.032,-.178],[out-.032,-.061],[out-.021,-.061],
      [out-.018,-.055],[out-.012,-.055],[out-.01,-.061],[out,-.061],[out,-.009],[out-.007,-.003],[-.146,0]],warm)
  const base=top+.235
  ledge(f,0,base,2.317,profile(0,-.05).projection(.215).cavetto(.063,.021).projection(.038).fillet(.022).weather(.12,.007).points)
  f.part('dedication',{kind:'carving',x:0,y:base+.388,width:2.32,height:1.78})
  dedication(f,base)
}

// Oxford College Archives, St Edmund Hall group portrait, and the
// 1917 New Loggan. The top light is short, the lowest tall, even in
// the false northern bay. The glazing squares follow those registers.
function cross(host,x,id,sill,height,bars,blind=false){
  const f=retain(host,id+'-dressing'),width=1.34,upper=bars===2
  const levels=upper?[0,.425,.749,1]:[0,.642,1]
  const frame=rectangle(x,sill,width,height)
  host.opening({id,kind:'square',x,y:sill+height/2,width,height,lights:2,bars,rows:upper?10:9,blind},()=>{
    const trace=stoneTrace(mouldings(f,800)),holes=[]
    for(const k of sides)for(let j=0;j<levels.length-1;j++){
      const a=sill+levels[j]*height+(j?.063:.018),b=sill+levels[j+1]*height-(j===bars?.018:.063)
      const cut=rectangle(x+k*.361,a,.582,b-a)
      holes.push(cut)
      let last=cut,z=.029
      // Each transom has a projecting fillet, a 4 mm quirk and a
      // separate glazing rebate behind the inside arris.
      for(const [d,t,c] of [[.006,.024,dress],[.006,.02,dress],[.012,.02,warm],
        [.022,.009,warm],[.022,-.083,shade],[.037,-.083,dress],[.037,-.101,shade],[.046,-.112,warm]]){
        const inner=insetContour(cut,d)
        trace.bevel(c,last,z,inner,t)
        last=inner
        z=t
      }
      if(blind)trace.plane(reliefColour('#554e42','paint'),z,last)
      else{
        const n=upper?[5,3,2][j]:[6,3][j]
        glazedLight(f,last,z,{glass:'#566463',grid:{columns:[1/3,2/3],rows:Array.from({length:n-1},(_,i)=>(i+1)/n),gauge:.012}},640)
      }
    }
    trace.plane(warm,.029,frame,holes)
    trace.bevel(warm,frame,.029,frame,-.154)
  })
  const outer=upper?.331:.23
  surround(f,frame,[[0,-.052],[0,.055],[.053,.055],[.056,.06],[.059,.076],[.115,.076],
    [.115,.082],[.127,.082],[.127,.096],[outer-.053,.096],[outer-.04,.112],[outer-.033,.137],
    [outer-.021,.143],[outer-.016,.152],[outer,.152],[outer,-.016]],warm)
  ledge(f,x,sill,width+2*outer+.098,profile(-.028,-.174).projection(.134).fillet(.047)
    .ovolo(.026,.024).projection(.033).drip(.013,.008).projection(.019).fillet(.076).weather(.248,.027).points)
}

function pediment(f,x){
  const base=4.012
  // A raised ashlar panel links the heads of the lower lights to
  // the first-floor sills. Stop short of the glazing at both ends.
  f.box(x,4.507,.021,1.968,1.531,.083,wall)
  ledge(f,x,base,2.036,profile(-.019,-.082).projection(.149).fillet(.032)
    .astragal(.01).projection(.082).fillet(.021).weather(.103,.009).points)
  const rake=[[x-.95,base],[x,base+.529],[x+.95,base]]
  carving(f,{colour:warm}).slab(rake,.059,.051)
  surround(f,rake,[[0,.06],[0,.158],[.009,.171],[.016,.171],[.022,.164],
    [.036,.173],[.071,.188],[.093,.226],[.107,.263],[.133,.263],[.15,.059]],warm)
}

// RCHME Oxford pp.100–103 places the bell in this niche. The lip,
// crown and crosspiece show in Camboxer, St Edmund Hall E range (2016).
// Its survival here in 1914 is inferred, as are its section and mounting.
function bell(f){
  const g=retain(f,'library-bell')
  g.box(0,10.301,.353,.475,.057,.073,material('wood','#4d4136'))
  for(const k of sides)g.box(k*.054,10.25,.354,.024,.102,.029,material('iron','#433f37'))
  const metal=reliefColour('#645b45','brass')
  revolve(g,metal,[[10.232,.019],[10.213,.073],[10.167,.113],[10.036,.122],[9.954,.145],
    [9.921,.18],[9.909,.185],[9.893,.181],[9.893,.158],[9.926,.137],[10.023,.106],[10.169,.089],[10.184,.019]],
    {z:.354,steps:32,creases:[5,6,7,8],caps:true})
  g.cyl(0,10.024,.354,.011,.011,.342,material('iron','#413b37'),12)
  g.ball(0,9.864,.354,.031,.048,.031,bronze)
}

function attic(f,w){
  // Recesses cut into the parapet rather than applied plaques. Omit
  // the centre at the back of the tympanum, keep its two half panels.
  f.box(0,10.554,-.309,w,1.919,.456,wall)
  const trace=stoneTrace(mouldings(f,1600))
  const panels=[]
  for(let i=-6;i<=6;i++){
    if(!i)continue
    const edge=rectangle(i*1.064,9.939,.885,1.151)
    panels.push(edge)
    trace.bevel(warm,edge,.003,insetContour(edge,.009),-.006)
    trace.bevel(shade,insetContour(edge,.009),-.006,insetContour(edge,.009),-.081)
  }
  trace.plane(warm,.003,rectangle(0,9.596,w,1.918),panels)
  for(const k of sides)f.box(k*7.217,10.55,-.049,.066,1.91,.101,wall)
  ledge(f,0,11.504,w+.16,[[-.604,0],[-.571,0],[-.568,.009],[-.557,.009],[-.554,0],
    [.068,0],[.071,.009],[.081,.009],[.084,0],[.112,0],[.112,.094],[.104,.104],[-.246,.134],[-.604,.105]])
  const rake=[[-2.289,9.612],[0,11.19],[2.289,9.612]]
  const niche=openingContour({sill:9.731,width:.498,head:10.538,rise:.249,steps:16})
  const throat=insetContour(niche,.019)
  trace.plane(warm,.627,rake,[niche])
  trace.bevel(warm,rake,.627,rake,-.009)
  trace.bevel(dress,niche,.627,throat,.61)
  trace.bevel(shade,throat,.61,throat,.065)
  trace.plane(reliefColour('#393229'),.065,throat)
  bell(f)
  surround(f,rake,[[0,-.01],[0,.674],[.01,.694],[.022,.699],[.039,.695],[.053,.674],
    [.067,.674],[.073,.723],[.111,.744],[.139,.778],[.145,.814],[.155,.822],[.164,.822],
    [.168,.811],[.181,.811],[.185,.823],[.185,.901],[.25,.901],[.254,.872],[.265,-.01]])
  surround(f,rake,[[.243,.905],[.266,.905],[.269,.88],[.279,-.013],[.271,-.015],[.259,.879],[.255,.898],[.243,.898]],lead)
}

function order(f){
  // Keep the plinth footprints. The photograph shows the cushion of
  // the frieze carried round both returns above the engaged shafts.
  const breaks=[[-7.25,-.13],[-2.054,-.13],[-2.054,.415],[2.054,.415],[2.054,-.13],[7.25,-.13]]
  const {pedestals}=classicalOrder(f,{id:'penton',order:'composite',ground:-.67,base:1.006,bearing:8.735,
    rows:[{radius:.365,engaged:.16,places:sides.map(k=>({x:k*1.731,z:.167}))}],
    pedestal:{back:0,margin:.036},entablature:{depth:.221,height:.874,plan:breaks}})
  course(f,warm,breaks.map(([x,z])=>[x,9.025,z]),profile(.166,0)
    .projection(.049).torus(.059,.235).projection(-.049).points)
  for(const p of pedestals){
    const l=p.x-p.width/2,r=p.x+p.width/2
    const run=y=>[[l,y,0],[l,y,p.depth],[r,y,p.depth],[r,y,0]]
    course(f,warm,run(.882),profile(-.025,0).projection(.034).ovolo(.023,.029).fillet(.031)
      .projection(.012).fillet(.041).weather(.069,.023).points)
    course(f,warm,run(.166),profile(-.019,0).projection(.066).fillet(.091).weather(.061,.044).points)
    // The clinging stems can be seen from the side of the step.
    // Follow the cap of the pedestal in to the round shaft above it.
    const k=Math.sign(p.x)
    const stem=[[.381,.03,.779],[.375,.314,.734],[.321,.553,.728],[.277,.837,.726],
      [.265,1.07,.777],[.251,1.121,.703],[.212,1.184,.609],[.201,1.476,.495],
      [.176,2.469,.495],[.115,3.076,.517],[.166,3.708,.478],[.082,4.543,.522],
      [.054,5.18,.513],[.11,6.067,.476],[.027,7.431,.481],[.107,8.091,.508]]
    sweep(f,reliefColour('#5c4934','wood'),stem.map(([u,y,z])=>[p.x+k*u,y,z]),
      samples(8,t=>[.027*Math.cos(2*pi*t),.024*Math.sin(2*pi*t)],true),
      {up:[1,0,0],closed:true,smooth:true,scale:t=>1-.69*t,range:185})
  }
}

// Survey of the east end in the library frame. The chapel walls and
// both pitches share the same skew and ridge height at the junction.
export const chapelPlan={x:.392,z:-16.973,yaw:pi-.055,width:7.57,depth:11.7,eaves:8.21,rise:2.49}

// Library roof above the *occupied* plan only. The small north gable
// behind the frontispiece in the 1917 New Loggan is a full return.
// The chapel ridge is oblique by .055 rad. Intersect its two planes
// with this pitch for the lead valleys above the rear wall.
function roof(s,back,w,d,e,screen){
  const pitch=1.81,mid=-(d+.53)/2,half=(d-.53)/2,centre=screen/2
  const p=chapelPlan,c=Math.cos(p.yaw),t=Math.sin(p.yaw)
  // Let the chapel run through to the library ridge for clipping.
  // Stopping at the back wall leaves both valleys hanging in air.
  const span=(p.z-mid)/c
  roofPlanes(s,{wings:[
    {width:w-screen,depth:d-.53,y:e,x:centre,z:mid,rise:pitch},
    {width:span,depth:p.width,y:p.eaves,x:p.x-span*t/2,z:p.z-span*c/2,rise:p.rise,yaw:p.yaw+pi/2}
  ],colour:'#5c5954',thickness:.098})
  for(const k of sides){
    const x=centre+k*(w-screen-.23)/2
    s.gable(x,e,mid,.23,pitch,d-.53,wall)
    const end=face(s,x,mid,k*pi/2),rake=[[-half,e],[0,e+pitch],[half,e]]
    surround(end,rake,[[0,-.16],[0,.141],[.012,.141],[.012,.174],[.124,.174],[.14,.164],
      [.154,0],[.14,-.173],[.012,-.173],[.012,-.16]],warm)
    flashing(face(s,x,mid,-k*pi/2),{path:rake.map(([x,y])=>[x,y+.003,.113]),width:.079,step:.065})
  }
  const ridge=p.x+(-d-p.z)*t/c,run=(p.rise+p.eaves-e)*p.width/(2*p.rise*Math.abs(c))
  for(const k of sides){
    const stop=centre-ridge-k*run
    const end=-k*(w-screen)/2
    const a=Math.min(end,stop),b=Math.max(end,stop)
    gutter(back,{path:[[a,e,.004],[b,e,.004]]})
    // Half-round iron cradles under the bead. Both short runs begin
    // at a valley. Keep the first iron back from the folded lead.
    const n=Math.ceil((b-a)/.926)
    for(let i=0;i<n;i++){
      const x=a+(i+.5)*(b-a)/n
      const path=samples(14,u=>[x,e-.096*Math.sin(pi*u),.098-.096*Math.cos(pi*u)])
      sweep(back,reliefColour('#514942','iron'),[[x,e+.006,-.041],...path.slice(1)],
        [[-.014,0],[.014,0],[.014,.006],[-.014,.006]],{up:[1,0,0],closed:true,caps:true,range:380})
    }
  }
  downpipe(back,{path:[[-5.447,e-.355,.093],[-5.447,.282,.093],[-5.447,.147,.23]]})
  // The north return has only 0.28 m between gable and chapel.
  // A direct outlet fits without cutting the chapel's projecting bands.
  downpipe(back,{head:false,radius:.041,path:[[5.703,e-.071,.098],[5.703,.349,.098],[5.703,.186,.212]]})
  // A lead lining folded back behind the parapet. Stop at the north
  // verge so as to leave the full opening behind the blind windows.
  course(s,lead,[[-4.3,e,-.529],[7.25,e,-.529]],
    [[-.111,.101],[-.105,.109],[-.013,.032],[-.013,.182],[.002,.188],[.009,.002],[-.111,.075]])
}

export function library(s){
  const w=14.5,d=5.67,e=9.74,screen=2.95
  const b=building(s,{id:'st-edmund-hall/old-library',width:w,depth:d,base:-1,eaves:e,wall,period:1914,
    outline:[[-7.25,0],[7.25,0],[7.25,-d],[-4.3,-d],[-4.3,-.53],[-7.25,-.53]].map(p=>s.survey(...p)),
    source:'OS inset. OA Hall and Chapel §§4–6 and RCHME appendix. Gibson Some Oxford Libraries (1914), pl. XII. SEH New Loggan (1917) and Yates chapel guide, carved books. Oxford College Archives, St Edmund Hall group. Commons St Edmund Hall E range (2016).',
    inferred:'Scale from the registered frontage. Blind lining, glazing grid, stone sections, bell, stair light, pitch and rear drainage estimated. Before 1931 extension.'})
  s.block(0,-.265,w,.53)
  s.block(screen/2,-(d+.53)/2,w-screen,d-.53)
  s.box(0,(e-1)/2,-.345,w,e+1,.37,wall)
  s.box(screen/2,(e-1)/2,-(d+.37)/2,w-screen,e+1,d-.69,wall)
  // OA §6.1 places the early access in the passage to the south.
  // Retain the stair light without the later memorial glazing.
  const back=b.elevation('stairs',face(s,screen/2,-d,pi),{width:w-screen,skin:true})
  cross(back,-4.21,'stair-light',3.31,2.06,1)
  const f=b.elevation('front',s,{skin:true})
  for(const [i,x] of [-5.561,-2.815,0,2.815,5.561].entries()){
    cross(f,x,'library-'+i,5.398,2.925,2,i===0)
    // Both dummy windows have full dressings on the shallow screen.
    if(!x){
      f.box(x,4.249,.036,2.234,1.975,.091,wall)
      continue
    }
    cross(f,x,'ante-'+i,1.565,2.123,1,i===0)
    pediment(f,x)
  }
  entrance(f)
  for(const [y,height,depth] of [[.416,.35,.16],[.651,.119,.213],[1.405,.123,.205],[5.274,.117,.205],[8.67,.116,.26]])
    f.course({y,height,depth,material:material('ashlar',stone)})
  order(f)
  attic(f,w)
  roof(s,back,w,d,e,screen)
  // Gibson's 1914 photograph covers even the capitals. Keep the actual
  // masonry beneath the growth. The 1917 drawing shows a clearer centre.
  ivy(f,[[-4.255,4.48,.077,.396,4.19],[-5.33,8.663,.143,1.319,.412],
    [-4.902,4.911,.106,.793,.295],[-6.85,4.42,.105,.227,4.049],
    [4.258,4.69,.095,.284,3.87],[4.88,4.966,.093,.815,.221],[6.84,4.206,.084,.236,3.701],
    [-5.352,1.047,.145,1.204,.512],[5.57,.912,.131,1.109,.575],
    [-1.772,5.437,.487,.177,3.427],[1.773,5.532,.494,.147,3.193],
    [-1.966,2.431,.466,.156,1.539],[1.975,2.218,.487,.121,1.506],
    [-2.067,1.213,.695,.088,.808],[2.051,1.113,.671,.131,.728],
    [-2.967,8.742,.218,1.293,.198],[2.956,8.602,.227,1.201,.175],
    [-1.492,8.814,.653,.674,.216],[1.459,8.831,.645,.649,.224],
    [-6.632,4.054,.199,.512,.681],[4.912,8.668,.169,1.521,.347]])
}
