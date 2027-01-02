import {face,pi,sides,groundLevel} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {ironStair,ironFlight} from '../../architecture/circulation/ironStair.js'
import {retain} from '../../core/placement.js'
import {mouldings} from '../../architecture/nearby.js'
import {samples,sweep,loft} from '../../architecture/geometry/surfaces.js'
import {profile,course,easedSection} from '../../architecture/geometry/moulding.js'
import {wallBearing,boltPlate} from '../../architecture/geometry/bearings.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {timber,brace} from '../../architecture/craft/timber.js'
import {gasPendant} from '../../architecture/sittingRoom.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {first} from '../../survey/chequers.js'

const iron=material('iron','#342f2b'),oak=material('wood','#54402d'),brass=material('brass','#bd9454')
const lead=material('lead','#716e68'),stone=material('ashlar','#b8aa94'),cream=material('paint','#e9dcc1')
const red=material('paint','#8e3229')
const worn=material('iron','#615b51')
const section={closed:true,caps:true,range:185}
const strap=easedSection([[-.014,-.017],[.014,-.017],[.014,.017],[-.014,.017]],
  [.002,.002,.002,.002])

// Crawley POX0105563 (July 1968). Square hanging board above the
// passage, four dark squares alternating across each of eight rows.
// Projected back to 1911. Colours, framing and suspension inferred.
function sign(f,host){
  const p=retain(face(f,-5.54,0,pi/2),'Chequers sign')
  const x=-.686,y=2.478,top=y+.362,bar=top+.202
  const pier=wallBearing(f,{id:'tap wall over north jamb',left:-5.801,right:-4.87,
    bottom:2.545,top:3.6,z:0,coat:.018,depth:.2,host})
  boltPlate(f,pier,{id:'Chequers sign',x:-5.54,y:bar-.114,back:0,width:.134,height:.424,
    thickness:.028,bolts:sides.flatMap(k=>sides.map(j=>[k*.042,j*.166])),reach:.18,radius:.007},iron)
  sweep(p,iron,[[-.023,bar,0],[-1.117,bar,0]],strap,section)
  p.beam(-.028,bar-.243,0,-.352,bar-.017,0,.021,iron)
  for(const [u,h] of [[-.038,bar-.237],[-.346,bar-.018]]){
    p.box(u,h,0,.039,.041,.03,iron)
    for(const k of sides)p.ball(u,h,k*.015,.008,.008,.005,iron)
  }
  p.cyl(-1.117,bar,0,.027,.027,.021,iron,24,pi/2)
  p.ball(-1.155,bar,0,.037,.032,.032,brass)
  const wire=samples(14,t=>[.0047*Math.cos(2*pi*t),.0047*Math.sin(2*pi*t)],true)
  for(const k of sides){
    const u=x+k*.254
    p.cyl(u,bar-.025,0,.011,.011,.069,iron,16)
    p.cyl(u,bar+.022,0,.016,.016,.011,iron,6)
    p.box(u,top+.004,0,.059,.009,.045,iron)
    p.cyl(u,top+.019,0,.009,.009,.026,iron,16)
    for(let i=0;i<3;i++){
      const link=samples(36,t=>{
        const a=.018*Math.cos(2*pi*t)
        return [u+(i===1?0:a),top+.051+i*.042+.026*Math.sin(2*pi*t),i===1?a:0]
      },true)
      sweep(p,iron,link,wire,{loop:true,closed:true,smooth:true,range:185,up:i===1?[1,0,0]:[0,0,1]})
    }
  }
  const path=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*.269,y+b*.269,0])
  const bead=[[-.002,-.022],[.008,-.032],[.013,-.032],[.016,-.026],[.023,-.026],[.03,-.042],
    [.089,-.042],[.093,-.037],[.093,.037],[.089,.042],[.03,.042],[.023,.026],[.016,.026],[.013,.032],[.008,.032],[-.002,.022]]
  sweep(p,oak,path,bead,{closed:true,loop:true,up:[0,0,1],range:185})
  p.box(x,y,0,.536,.536,.044,cream)
  const paint=mouldings(p,185)
  for(const k of sides){
    const square=(i,j)=>[x+(i-4)*.067,y+(j-4)*.067,k*.02235]
    for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i+j)%2)
      paint(red,square(i,j),square(i+1,j),square(i+1,j+1),square(i,j+1))
    const margin=[[.039,.042],[.039,.045],[.046,.045],[.046,.042]].map(([d,h])=>[d,h*k])
    sweep(p,cream,path,margin,{closed:true,loop:true,up:[0,0,1],range:185})
  }
}

// Hall’s 67/C/6/2 (April 1952) puts the landing north of the spindle,
// against the wall on the way back to the High. Four divisions between
// radii on the lower plan suggest a sixteenth-turn tread. The listing
// (NHLE 1186736) calls the stair modern. Its presence in 1911, the rise
// count, castings and rail are interpretations. Service door kept shut.
function gallery(f,host){
  const p=face(f,-12.59,-1.69),bottom=groundLevel(p,0,0)+.054
  const flight=ironFlight({bottom,top:first,count:17,perTurn:16,radius:.742})
  p.obstacle(0,0,2*flight.radius,2*flight.radius)
  // A nominal 18 mm finish over 200 mm of sound backing within the
  // model's 230 mm wall. Keep the knees on the pier clear of both
  // window casings. The high ledger takes its own bed below the sill.
  const wall=(id,left,right,bottom,top)=>wallBearing(p,
    {id,left,right,bottom,top,z:-.85,coat:.018,depth:.2,host})
  const knees=wall('privy to lounge pier',.189,1.145,1.82,2.415)
  const ledger=wall('spandrel over privy',-.09,1.345,2.58,first)
  const returns=wall('gallery door piers',-.71,1.39,first,first+2.14)
  ironStair(p,flight,{width:1.26,depth:.85,seats:[[.268,2.211],[.952,2.211]],
    opening:{x:.65,width:.887},knees,ledger,returns},{colour:iron,wear:worn})
}

// The two post seats and the porch are marked on Hall's 67/C/6/2.
// The framed lean-to, boarding, lead rolls and rainwater gear are inferred.
export function porch(f,hosts){
  sign(f,hosts?.front)
  gallery(f,hosts?.lounge)
  const left=-9.64,right=-7.823,z=-.67
  const front=-.382,back=-2.54,centre=-8.765,width=2.113
  const rake=.188,angle=Math.atan(rake),k=Math.hypot(1,rake)
  const soffit=d=>2.552-rake*(d-z)
  const rack=retain(f,'Chequers porch')
  // The lounge fall pipe crosses the back corner. Trim the plate and
  // first two boards around it, shifting the outer rafter onto the cheek.
  const pipe=-7.89,runoff=back+.112,half=.082
  const a=centre-width/2,b=centre+width/2,end=b-.054
  const beside=[[a,pipe-half],[pipe+half,b]]
  const seat=profile(0,-.075,.00022).projection(.011).fillet(.313).projection(.012).fillet(.022)
    .ovolo(.005,.009).weather(.027,.022).fillet(.008)
  for(const x of [left,right]){
    const y=groundLevel(f,x,z)+.055
    // Mitred weathering stands proud of the squared stone die.
    rack.box(x,y+.062,z,.21,.36,.21,stone)
    const rim=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*.105,y-.028,z+b*.105])
    course(rack,stone,rim,seat.points,{loop:true,caps:false,range:185})
    rack.box(x,y+.258,z,.208,.026,.208,stone)
    rack.box(x,y+.281,z,.176,.02,.175,iron)
    timber(f,[x,y+.291,z],[x,2.404,z],{width:.166,depth:.162,colour:oak,chamfer:.013})
    brace(f,[x,2.115,z-.045],[x,2.505,-.937],[x===right?end:x,soffit(-1.31),-1.31],
      {width:.089,depth:.093,colour:oak})
    f.obstacle(x,z,.26,.26)
    for(const h of [2.146,2.347,2.468])rack.cyl(x,h,z+.081,.011,.011,.012,oak,16,0,pi/2)
  }
  timber(f,[centre-width/2,2.478,z],[centre+width/2,2.478,z],{width:.148,depth:.161,colour:oak,chamfer:.009})
  for(const [l,r] of beside)rack.box((l+r)/2,soffit(back)-.076,back+.055,r-l,.136,.11,oak)
  const edge=left+4*(right-left)/5+.042,head=runoff+half+.047
  rack.box((edge+end-.042)/2,soffit(head)+.067*k,head,end-.042-edge,.134,.082,oak,0,0,angle)
  for(let i=0;i<=5;i++){
    const x=i===5?end:left+i*(right-left)/5
    const axis=d=>[x,soffit(d)+.067*k,d]
    timber(f,axis(back+.01),axis(front-.022),{width:.084,depth:.134,colour:oak,chamfer:.006})
    for(const d of [back+.065,z])rack.cyl(x,soffit(d)-.004,d,.011,.011,.011,iron,6)
  }
  const run=(front-back)/15
  const panel=(x0,x1,d0,d1,rise,h,colour)=>{
    const d=(d0+d1)/2
    rack.box((x0+x1)/2,soffit(d)+rise*k,d,x1-x0,h,(d1-d0)*k,colour,0,0,angle)
  }
  for(let i=0;i<15;i++){
    const d=back+i*run
    for(const [l,r] of i<2?beside:[[a,b]])panel(l,r,d+.001,d+run-.001,.145,.022,oak)
    if(i===1)panel(pipe-half,pipe+half,runoff+half,d+run-.001,.145,.022,oak)
  }
  const roof=d=>soffit(d)+.156*k
  panel(a-.013,b+.006,runoff+half,front+.011,.159,.006,lead)
  panel(a-.013,pipe-half,back,runoff+half,.159,.006,lead)
  panel(pipe+half,b+.006,back,runoff+half,.159,.006,lead)
  panel(pipe-half,pipe+half,back,runoff-half,.159,.006,lead)
  const collar=(r,h)=>samples(48,t=>{
    const u=Math.sin(2*pi*t),v=Math.cos(2*pi*t),d=r||half/Math.max(Math.abs(u),Math.abs(v))
    const z=runoff+d*v
    return [pipe+d*u,roof(z)+h,z]
  },true)
  loft(rack,lead,[collar(0,0),collar(0,.007),collar(.067,.009),collar(.06,.018),
    collar(.06,.079),collar(.064,.081),collar(.064,.093),collar(.055,.093)],
    {pathCreases:[1,4,5,6],range:185})
  sweep(rack,lead,[back,front].map(d=>[a,roof(d),d]),
    [[-.004,.008],[.015,.008],[.015,-.061],[.01,-.064],[.008,-.001],[-.004,-.001]],section)
  course(rack,lead,[back,front].map(d=>[-7.7,roof(d),d]),
    profile(0,0).projection(.079).fillet(.008).weather(.062,.022).fillet(.11).projection(-.017).points)
  const roll=samples(16,t=>[.018*Math.cos(pi*t),.006+.025*Math.sin(pi*t)])
  const welt=[[-.018,.004],[.018,.004],...roll]
  for(let i=0;i<4;i++){
    const x=centre+(i/4-.5)*(width-.023)
    sweep(rack,lead,[[x,roof(back),back],[x,roof(front),front]],welt,{...section,sectionCreases:[0,1,2,18]})
  }
  const across=(h,d)=>[centre-width/2-.012,centre+width/2+.012].map(x=>[x,h,d])
  for(const [l,r,d] of [[a,pipe-half,.085],[pipe-half,pipe+half,.029],[pipe+half,b,.085]])
    course(rack,lead,[[l,roof(back),back],[r,roof(back),back]],profile(0,0).projection(d)
      .fillet(.009).weather(d-.018,.023).fillet(.124).projection(-.018).points)
  rack.box(centre,soffit(front)+.067,front-.01,width,.16,.031,oak)
  course(rack,oak,across(soffit(front)-.016,front+.006),
    profile(0,0,.00011).projection(.009).ovolo(.008,.007).fillet(.019).projection(-.017).points)
  rack.box(centre,roof(front)-.011,front+.01,width+.026,.035,.006,lead)
  const lip=roof(front)-.027
  eavesGutter(f,width+.05,lip,front+.067,centre)
  const shoe=face(f,left,z+.081)
  fallPipe(shoe,0,lip,groundLevel(shoe,0,.15)+.054,front+.067-z-.081,.091)
  gasPendant(f,left+2*(right-left)/5,-1.296,soffit(-1.296),2.338)
}

export function paving(f){
  // POX0470819 and POX0105563. Narrow stone margins along the setts.
  for(const z of [0,1.251])pavedApron(f,-7.7,z,16.19,.732,19,1,.058)
  pavedApron(f,-15.8,-2.54,8.1,1.38,10,2,.062,.053)
  pavedApron(f,-22.15,-2.84,6.35,1.31,8,2,.059,.054)
  // The casting sits below the margins. Leave the throat visible
  // through the tapered bars, including beneath the porch shoe.
  const bar=easedSection([[-.006,-.013],[.006,-.013],[.009,0],[-.009,0]],{2:.002,3:.002})
  const kerb=profile(0,-.069,.0002).projection(.039).fillet(.056)
    .weather(.025,.013).ovolo(-.003,.003).projection(-.011).points
  for(const [x,z] of [[-6.965,.991],[-9.64,-.303],[-10.769,-.82],[-18.42,-1.182],[-23.89,1.763]]){
    const p=retain(face(f,x,z),'yard gully')
    const g=Math.max(...sides.flatMap(a=>sides.map(b=>groundLevel(p,a*.223,b*.178))))+.018
    const rim=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[a*.225,g,b*.183])
    course(p,stone,rim,kerb,{loop:true,caps:false,range:185})
    p.box(0,g-.019,0,.449,.01,.372,iron)
    for(const k of sides){
      p.box(0,g-.014,k*.168,.448,.028,.029,iron)
      p.box(k*.213,g-.014,0,.022,.028,.307,iron)
      for(const j of sides)p.cyl(k*.213,g+.001,j*.114,.006,.006,.003,worn,10)
    }
    for(let j=-5;j<=5;j++)sweep(p,worn,[[j*.038,g,-.154],[j*.038,g,.154]],bar,section)
  }
}
