// Crawley, POX0105734. The main sheet is much wider than its two
// margins. The small panes continue into the segment over the transom.
// The high sill leaves room for a shallow arched opening at foot level.
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {retain} from '../../core/placement.js'
import {mouldings} from '../../architecture/nearby.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {sweep,samples,loft} from '../../architecture/geometry/surfaces.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {halfCurtain} from '../../architecture/sittingRoom.js'
import {cut,rise} from '../../survey/plumbers.js'
import {edge,pipe,frame,brass,old,black,elm,nut,turned} from '../north/lambCabinet.js'

const green=material('paint','#1f433e'),light=material('paint','#3f6052')
const putty=material('paint','#938766'),dark=material('paint','#162c2a')
const lime=material('render','#e1d3b7'),buff=material('render','#ecd8ae')
const cill=material('ashlar','#b19d81'),skirt=material('render','#998873')
const cream=material('paint','#ede0bd'),lead=material('lead','#746e62')

// Leave a bright lip on the countersunk head, with the slot off
// vertical so the groove reads separately from a stile or strap.
function screw(f,x,y,z){
  f.cyl(x,y,z,.005,.004,.003,brass,10,0,pi/2)
  f.box(x,y,z+.0016,.007,.0012,.001,black,0,.63)
}

function head(f,r,spring,lift){
  const R=(r*r+lift*lift)/(2*lift),centre=spring+lift-R
  const y=x=>centre+Math.sqrt(R*R-x*x)
  const arc=samples(28,t=>{const x=r*(2*t-1);return [x,y(x)]})
  const quad=mouldings(f,380)
  for(let i=1;i<arc.length;i++){
    const [x,a]=arc[i-1],[u,b]=arc[i],top=spring+lift
    for(const [z,c] of [[0,lime],[-.30,buff]]){
      const A=[x,a,z],B=[u,b,z],C=[u,top,z],D=[x,top,z]
      if(i===14)quad(c,A,B,D)
      else if(i===15)quad(c,A,B,C)
      else quad(c,A,B,C,D)
    }
    quad(cill,[x,a,0],[u,b,0],[u,b,-.30],[x,a,-.30])
  }
  // Weather edge, quirk, 6 mm half-round and a splayed putty bed.
  // The first section axis is down from the arc, the second out.
  sweep(f,reliefColour(green),arc.map(([x,y])=>[x,y,-.134]),
    [[-.004,-.057],[-.004,.055],[.029,.055],[.032,.052],[.032,.046],[.038,.046],
      [.041,.052],[.047,.053],[.051,.047],[.051,.026],[.062,.009],[.062,-.035],[.05,-.057]],
    {up:[0,0,1],closed:true,caps:true})
  return y
}

// Two fixed lights flank a tilting centre light above the rail.
// Its fastener, knuckles and stay show on the room side.
function fan(p,r,height){
  const y=2.252,n=r>.8?8:6,step=(r-.034)*2/n
  p.box(0,y,-.139,2*r,.083,.14,green)
  for(const k of sides){
    p.box(0,y+k*.026,-.062,2*r,.007,.014,light)
    p.box(0,y+k*.042,-.117,2*r,.009,.034,putty)
  }
  for(let i=1;i<n;i++){
    const x=(i-n/2)*step,top=height(x)-.049,stile=i===2||i===n-2
    p.box(x,(top+y)/2,-.133,stile?.046:.021,top-y,stile?.086:.052,green)
    p.box(x,(top+y)/2,-.105,.008,top-y,.011,light)
    for(const k of sides)p.box(x+k*(stile?.023:.011),(top+y)/2,-.117,.006,top-y,.018,putty)
  }
  for(const k of sides){
    const x=k*(n/2-2)*step
    p.box(x*.69,y+.046,-.191,.091,.047,.018,old)
    p.cyl(x*.69,y+.049,-.207,.009,.009,.096,brass,10,pi/2)
    for(const j of sides)screw(p,x*.69+j*.028,y+.036,-.202)
    p.beam(x,y+.136,-.176,x,y+.382,-.24,.012,old)
    p.ball(x,y+.382,-.24,.013,.013,.013,brass)
  }
  p.box(0,height(0)-.066,-.191,.091,.073,.019,old)
  p.box(0,height(0)-.105,-.211,.028,.071,.017,brass)
  p.cyl(0,height(0)-.142,-.224,.013,.013,.109,brass,12,pi/2)
}

export function publicWindow(f,id,x,w,front){
  const r=w/2,b=.836,top=2.819,lift=front?.221:.172,spring=top-lift
  f.opening({id,x,y:(b+top)/2,width:w,height:top-b,kind:'segmental',rise:lift,
    lights:3,bars:1,trim:green},()=>{
    const p=retain(face(f,x,0),'plumbers-'+id)
    const y=head(p,r,spring,lift)
    // The rectangular sheet beds behind the haunches. Carry it on
    // both faces so it picks up the street from a seat by the fire.
    for(const k of sides){
      clearPane(face(p,0,-.132+k*.13,k>0?0:pi),0,(b+top)/2,w-.086,top-b-.058)
      const u=k*(r-.032)
      p.box(u,(b+spring)/2,-.136,.068,spring-b+.026,.141,green)
      p.box(u-k*.033,(b+spring)/2,-.095,.016,spring-b,.045,light)
      p.box(u+k*.038,(b+spring)/2,-.277,.075,spring-b+.032,.065,nut)
      const a=k*r*(front?.535:.439),h=2.252-b
      p.box(a,b+h/2,-.133,.061,h,.118,green)
      p.box(a,b+h/2,-.069,.032,h,.021,light)
      for(const j of sides){
        p.box(a+.022*j,b+h/2,-.073,.006,h,.014,dark)
        p.box(a+.033*j,b+h/2,-.114,.011,h,.028,putty,pi/6*j)
      }
      const centre=(a+u)/2,span=Math.abs(a-u)-.144
      // Narrow lines etched round the marginal panes.
      for(const j of sides){
        p.box(centre+j*span/2,1.55,-.129,.004,1.165,.003,cream)
        p.box(centre,1.55+j*.5825,-.129,span,.004,.003,cream)
      }
      for(const t of [1.04,2.04])p.box(centre,t,-.129,.038,.038,.004,cream,0,pi/4)
      for(const t of [b+.136,2.084])screw(p,u,t,-.064)
    }
    fan(p,r,y)
    p.box(0,b+.045,-.136,w,.095,.146,green)
    p.box(0,b+.089,-.114,w,.019,.047,light)
    const sill=profile(-.183,0).projection(.24).drip(.017,.009).projection(.028)
      .fillet(.048).weather(.006,.006).weather(.177,.027).projection(-.102)
    course(p,reliefColour(cill),[[-r-.085,b-.081,0],[r+.085,b-.081,0]],sill.points)
    p.box(0,b-.009,-.276,w+.214,.048,.254,nut)
    edge(p,0,b-.045,-.399,w+.211,elm)
    p.box(0,b-.076,-.317,w+.119,.089,.045,nut)
    if(front)halfCurtain(p,0,b+.077,w-.074,.428)
  })
}

// The panel below the main window was stopped up by 1968. The low
// segment and dark feet survive in the plate. Infer coal shutters and
// a ventilated upper field in the earlier opening.
export function cellar(f,x){
  const p=face(f,x,0),r=.538,y=.322
  const point=(t,rise,z)=>[r*t,y+rise*(1-t*t),z]
  const q=mouldings(p,95)
  for(let i=-12;i<12;i++){
    const u=i/12,v=(i+1)/12
    q(dark,[u*r,.029,.023],[v*r,.029,.023],point(v,.248,.023),point(u,.248,.023))
    const a=u+.003,b=v-.003
    const top=t=>[t*(r+.083),y+.327*(1-t*t),.047]
    q(cill,point(a,.248,.047),point(b,.248,.047),top(b),top(a))
    q(skirt,point(a,.248,.024),point(b,.248,.024),point(b,.248,.047),point(a,.248,.047))
  }
  for(let i=-9;i<=9;i++){
    const x=.052*i,h=.214*(1-(x/r)**2)
    p.box(x,y+h/2,.035,.012,h,.018,black)
  }
  for(const k of sides){
    p.box(k*(r+.041),.197,.03,.082,.26,.044,cill)
    p.box(k*.267,.208,.038,.518,.24,.031,green)
    for(let j=1;j<5;j++)p.box(k*j*.106,.207,.054,.004,.235,.004,dark)
    p.box(k*.387,.247,.058,.28,.033,.012,black)
    for(let j=0;j<3;j++)screw(p,k*(.301+.084*j),.248,.065)
    p.box(k*.485,.254,.065,.027,.084,.021,black)
  }
  p.box(0,.213,.061,.143,.039,.014,black)
  p.box(-.057,.214,.073,.009,.044,.019,black)
  for(const x of [-.043,.054])screw(p,x,.214,.069)
  pipe(p,[[.011,.168,.087],[.011,.21,.087],[.026,.221,.087],[.041,.21,.087],[.041,.168,.087]],.005,old,[0,0,1])
  p.box(.026,.156,.086,.054,.048,.025,old)
  p.cyl(.026,.158,.099,.005,.005,.004,black,10,0,pi/2)
  p.box(.026,.151,.101,.005,.011,.002,black)
}

export function houseName(f){
  const p=face(f,-.099,0),w=3.504
  p.box(0,3.015,.074,w,.35,.162,green)
  // Let the rolled lead cap turn down over the two short end-grains.
  course(p,reliefColour(lead),[[-w/2-.016,3.205,.002],[-w/2-.016,3.205,.159],
    [w/2+.016,3.205,.159],[w/2+.016,3.205,.002]],[[.019,-.072],[.023,-.072],[.023,-.011],[.014,0],[-.013,0]])
  p.box(0,3.202,.084,w+.028,.019,.164,lead)
  frame(p,0,3.014,.155,w-.063,.297,light,.016)
  p.sign('PLUMBERS  ARMS',0,3.015,.16,w-.31,.237,green.tint,'#f2d79e')
  for(const k of sides){
    for(const j of sides)screw(p,k*(w/2-.065),3.015+.099*j,.159)
    p.box(k*1.542,3.014,.163,.041,.041,.011,brass,0,pi/4)
  }
}

function lantern(p){
  // A suspended lantern clears the leaf and hangs inside the line
  // of the square soffit. The outer pane faces the corner approach.
  const f=face(p,0,.431)
  turned(f,0,2.794,0,black,[[0,.023],[.069,.017],[.088,.05],[.115,.049],
    [.123,.093],[.135,.107],[.224,.107]])
  const rim=(y,r)=>sides.flatMap(k=>[[k*r,y,k*r],[-k*r,y,k*r]])
  loft(f,reliefColour(green),[rim(2.695,.183),rim(2.711,.187),rim(2.72,.175),
    rim(2.796,.066),rim(2.813,.066)],{caps:true,smooth:false})
  f.cyl(0,2.566,0,.205,.141,.261,{gas:'#ffda8b',burner:3},4,0,0,pi/4)
  for(const k of sides)for(const j of sides){
    f.beam(k*.103,2.436,j*.103,k*.148,2.698,j*.148,.015,black)
    f.ball(k*.149,2.697,j*.149,.013,.014,.013,brass)
  }
  f.box(0,2.434,0,.234,.023,.234,green)
  f.box(0,2.417,0,.198,.013,.198,black)
  f.ball(0,2.389,0,.025,.042,.025,old)
}

export function cornerDoor(f){
  const w=1.166
  f.door({id:'entry',width:w,sill:rise,height:2.11,z:-.109,kind:'clear',
    trim:green.tint,paint:green.tint,walkThrough:'left'})
  // A fixed borrowed light over the door. The middle pane sits in
  // the shadow of the lantern. A pair of narrow lights flank it.
  const b=rise+2.11,h=.474,y=b+h/2
  f.opening({id:'over-entry',x:0,y,width:w,height:h,lights:3,rows:1,kind:'fixed',trim:green},()=>{
    for(const k of sides){
      clearPane(face(f,0,-.132+k*.13,k>0?0:pi),0,y,w-.035,h-.052)
      f.box(k*(w/2-.016),y,-.127,.054,h,.168,green)
      f.box(k*.246,y,-.137,.033,h,.074,green)
      for(const j of sides)f.box(k*.246+j*.017,y,-.116,.007,h,.023,putty)
      f.box(0,y+k*(h/2-.024),-.158,w,.059,.232,green)
      f.box(0,y+k*(h/2-.048),-.101,w,.012,.031,light)
    }
  })
  f.obstacle(-w/2+.036,-.109-(w-.012)/2,.068,w-.012)
  f.box(0,rise-.16,-.021,1.436,.32,.63,cill)
  for(const z of [.089,.209]){
    f.box(0,rise+.001,z,1.225,.004,.039,old)
    for(let i=-5;i<=5;i++)f.cyl(i*.111,rise+.004,z,.005,.005,.003,brass,10)
  }
  for(const k of sides){
    const p=face(f,k*.718,0)
    p.box(0,1.469,-.007,.156,2.806,.153,green)
    p.box(0,.264,.033,.203,.408,.169,dark)
    for(const u of [-.052,0,.052])p.box(u,1.563,.072,.009,2.103,.013,light)
    for(const y of [.502,2.628,2.769])edge(p,0,y,.08,.21,light)
    p.box(0,2.727,.034,.214,.114,.172,green)
    p.box(0,2.927,.027,.234,.205,.222,dark)
    p.box(0,1.433,-.256,.174,2.586,.125,nut)
    for(const y of [.379,2.048])screw(p,0,y,.119)
    pipe(p,[[0,2.672,.115],[-k*.057,2.817,.166],[-k*.057,3.004,.166]],.014,black,[1,0,0])
  }
  // Short soffit boards diminish to a point under the projecting room.
  const d=cut*Math.SQRT1_2
  for(let i=0;i<7;i++){
    const z=d*i/7+.002,Z=d*(i+1)/7-.002
    loft(f,reliefColour(cream),[2.989,3.026].map(y=>[[z-d,y,z],[d-z,y,z],[d-Z,y,Z],[Z-d,y,Z]]),
      {smooth:false,caps:true})
  }
  for(const k of sides){
    f.beam(k*d,2.994,0,0,2.994,d,.043,green)
    f.beam(k*d,2.97,0,0,2.97,d,.009,light)
  }
  f.box(0,2.917,.037,1.626,.136,.157,green)
  f.box(0,2.757,-.245,1.431,.124,.153,nut)
  lantern(f)
}

export function sideDoor(f){
  const x=-.072
  f.door({id:'public',x,width:.968,sill:rise,height:2.069,z:-.111,
    kind:'panelled',paint:green.tint,trim:green.tint,fanlight:'square',fanHeight:.51})
  f.box(x,rise-.131,.009,1.138,.262,.471,cill)
  const p=face(f,x,-.176,pi)
  p.box(0,1.448,.006,.973,2.576,.057,nut)
  for(const k of sides){
    p.box(k*.522,1.456,.086,.091,2.598,.127,elm)
    for(const y of [.662,1.712])frame(p,k*.207,y,.036,.321,.772,elm,.019)
  }
  p.box(0,2.713,.083,1.119,.107,.129,elm)
  p.box(0,2.485,.04,.921,.332,.015,dark)
  p.ball(.336,1.184,.117,.046,.046,.043,brass)
  p.cyl(.336,1.184,.083,.023,.021,.1,old,12,0,pi/2)
  f.course({y:.064,height:.448,z:.002,depth:.03,material:skirt})
}
