// HWT 10838 (POX0103736). A narrow central pane between dark openings,
// a horizontal bar across all three and small bright divisions above.
// Put the wider passage on Orpwood's side. Details of acid etching,
// colours, stays and the setting of the hotel name are conjectural.
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {loft,samples} from '../../architecture/geometry/surfaces.js'
import {runMoulding,profile} from '../../architecture/geometry/moulding.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {halfCurtain} from '../../architecture/sittingRoom.js'
import {frame,edge,old,brass,black,pipe,nut,ebony} from '../north/lambCabinet.js'
import {rise,barDoor,passage} from '../../survey/starGarter.js'

const wine=material('paint','#652932'),oxblood=material('paint','#431f22')
const gold=material('paint','#dcb372'),frost=material('paint','#e1d8b5')
const olive=material('paint','#435647'),slate=material('slate','#524b46')
const stone=material('weatheredAshlar','#bba890'),amber=material('glass','#c08a43')

// Let the weighted bottom stick swing out from the iron pivots. The
// folds fade to nothing at the roller, reappearing as a double hem.
export function blind(f,x,sill,head,width){
  const p=face(f,x,0),r=width/2+.055,y=sill+.473,z=.644
  const cloth=reliefColour('#d3bf99'),welt=reliefColour('#9b845b')
  const row=(t,start=0,end=1,lift=0)=>samples(48,u=>{
    const a=start+(end-start)*u,billowing=t*(1-t)
    return [r*(2*a-1),head+(y-head)*t-.024*billowing,
      .11+(z-.11)*t-.113*billowing+.021*billowing*Math.cos(a*16*pi)+lift]
  })
  loft(p,cloth,samples(7,t=>row(t)),{closed:false})
  for(const a of [0,.981])loft(p,welt,samples(7,t=>row(t,a,a+.019,.002)),{closed:false})
  p.cyl(0,head,.076,.05,.05,2*r+.077,ebony,16,pi/2)
  p.cyl(0,y,z,.019,.019,2*r+.064,nut,12,pi/2)
  const hem=(t,h=0)=>samples(80,a=>[r*(2*a-1),y-t*(.071+.029*Math.sin(a*8*pi)**2)+h,z+.017+.006*t*Math.sin(a*16*pi)])
  loft(p,cloth,[hem(0),hem(1)],{closed:false})
  loft(p,welt,[hem(1,.014),hem(1,.006)],{closed:false})
  for(const k of sides){
    const a=k*(r+.022)
    p.box(a,head,.054,.021,.114,.132,black)
    p.box(a,sill+.229,.024,.042,.196,.052,black)
    p.beam(a,sill+.225,.06,a,y,z,.019,black)
    p.cyl(a,sill+.225,.059,.031,.031,.042,black,12,pi/2)
    p.cyl(k*(r+.044),sill+.225,.059,.013,.013,.008,old,10,pi/2)
    for(const v of [.158,.304])p.cyl(a,sill+v,.053,.006,.006,.012,brass,9,0,pi/2)
    p.beam(a,head,.112,a,y,z,.007,'#b5a07b')
    p.ball(k*(r+.04),y,z,.019,.023,.023,old)
  }
  // The short rail is visible below the canvas, standing clear of
  // the lower sash. Its two anchors return into the reveal.
  for(const k of sides)p.cyl(k*(r-.019),sill+.309,.129,.019,.019,.277,black,9,0,pi/2)
  for(const h of [.044,.309])p.cyl(0,sill+h,.263,.015,.015,2*r,black,9,pi/2)
  for(let i=-5;i<=5;i++)p.cyl(i*.122,sill+.177,.263,.008,.008,.266,black,8)
}

function glass(p,y,w,h,z){
  for(const k of sides)clearPane(face(p,0,z+.13*k,k<0?pi:0),0,y,w,h)
}

function screw(p,x,y,z){
  p.cyl(x,y,z,.0065,.0065,.004,brass,10,0,pi/2)
  p.box(x,y,z+.002,.01,.0016,.0015,black,0,pi/6)
}

// The outer fine line stays on the glass when the daylight behind it
// changes. Leave a clear annulus between a cut star and its buckle.
function star(p,y,z){
  const g=face(p,0,z)
  for(const radius of [.227,.236,.281]){
    const path=samples(56,t=>[Math.sin(t*2*pi)*radius,y+Math.cos(t*2*pi)*radius,0])
    pipe(g,path,.0037,frost,[0,0,1])
  }
  for(let i=0;i<8;i++){
    const a=i*pi/4,r=i%2?.159:.2
    const at=(u,v)=>[v*Math.sin(a)+u*Math.cos(a),y+v*Math.cos(a)-u*Math.sin(a),0]
    for(const k of sides)g.beam(...at(0,r),...at(k*.042,.086),.007,frost)
    g.beam(...at(0,r-.027),...at(0,.083),.004,frost)
  }
  g.box(0,y,0,.141,.141,.007,frost,0,pi/4)
  g.box(0,y,.005,.089,.089,.004,amber,0,pi/4)
  frame(g,0,y-.256,.003,.066,.04,old,.009)
}

function plate(f){
  const x=-.073,w=1.314,b=.781,t=2.471,y=(b+t)/2,h=t-b
  f.opening({id:'bar-plate',kind:'fixed',x,y,width:w,height:h,lights:1,rows:1},()=>{
    const p=face(f,x,0)
    glass(p,y,w-.052,h-.055,-.064)
    for(const k of sides){
      p.box(k*(w/2-.019),y,-.11,.041,h,.274,ebony)
      p.box(0,y+k*(h/2-.023),-.112,w,.046,.267,ebony)
      p.box(k*(w/2-.05),y,-.049,.021,h-.086,.031,wine)
      p.box(0,y+k*(h/2-.053),-.047,w-.118,.014,.037,wine)
      for(const r of [.09,.112]){
        p.box(k*(w/2-r),y,-.062,.005,h-2*r,.003,frost)
        p.box(0,y+k*(h/2-r),-.062,w-2*r,.005,.003,frost)
      }
    }
    frame(p,0,y,-.019,w-.079,h-.096,old,.011)
    star(p,1.85,-.059)
    halfCurtain(p,0,b+.054,w-.163,.513)
    // Sill with a weathered wash, an undercut drip and a bullnose
    // inside. A separate brass rail shields the lower plate.
    runMoulding(p,{path:[[-.728,b-.116,0],[.728,b-.116,0]],colour:wine,
      section:[[-.18,0],[.106,0],[.108,.008],[.115,.008],[.118,0],[.158,0],
        [.164,.008],[.164,.053],[.158,.059],[-.037,.093],[-.037,.116],[-.18,.116]]})
    p.box(0,b-.02,-.246,1.461,.049,.28,nut)
    p.cyl(0,b-.018,-.382,.024,.024,1.461,nut,12,pi/2)
    p.box(0,.394,.046,1.492,.559,.111,oxblood)
    p.box(0,.176,.066,1.487,.143,.182,slate)
    for(const k of sides){
      p.box(k*.351,.447,.105,.579,.271,.028,wine)
      frame(p,k*.351,.447,.117,.564,.253,nut,.026)
      frame(p,k*.351,.447,.121,.488,.182,old,.006)
      p.box(k*.646,1.037,.054,.061,.123,.032,old)
      for(const j of sides)screw(p,k*.646,1.037+j*.046,.072)
      p.cyl(k*.646,1.037,.125,.016,.016,.116,brass,12,0,pi/2)
      p.ball(k*.646,1.037,.185,.026,.026,.026,brass)
    }
    p.cyl(0,1.037,.185,.013,.013,1.292,brass,14,pi/2)
  })
}

function doorway(f,x,w,pair){
  const p=face(f,x,0),z=-.064,h=2.31,r=w/2
  f.door({id:pair?'passage':'bar-door',kind:pair?'boarded':'clear',width:w,x,z,height:h,sill:rise,
    paint:oxblood.tint,trim:ebony.tint,paired:pair,walkThrough:pair?'both':'left'})
  p.box(0,rise-.166,.02,w+.188,.332,.6,stone)
  p.box(0,rise+.001,-.161,w,.005,.057,old)
  for(let i=-4;i<=4;i++){
    p.cyl(i*w/10,rise+.004,-.161,.004,.004,.002,brass,9)
    p.box(i*w/10,rise,.192,w*.077,.002,.183,'#ab997f')
  }
  for(const k of sides){
    p.box(k*(r+.027),1.331,-.185,.064,2.342,.204,nut)
    p.box(k*(r+.041),1.325,-.295,.109,2.348,.04,ebony)
    p.cyl(k*(r+.033),1.331,-.314,.011,.011,2.333,nut,9)
    if(k===1&&!pair)continue
    const leaf=pair?r-.012:w-.012
    if(pair)p.obstacle(k*(r-.006),z-leaf/2,.069,leaf)
    for(const y of [.36,1.263,2.262]){
      p.cyl(k*r,y,z,.013,.013,.112,old,12)
      p.ball(k*r,y+.063,z,.015,.013,.015,brass)
    }
  }
  p.box(0,2.481,-.219,w+.176,.095,.185,ebony)
  // Brass tongues let into the stone on the meeting line of the
  // passage gates. Two screws keep each socket out of the wheel track.
  if(pair)for(const k of sides){
    p.box(k*.056,rise+.002,z,.066,.005,.069,old)
    p.cyl(k*.056,rise+.005,z,.011,.011,.002,black,14)
    for(const j of sides)p.cyl(k*.056,rise+.005,z+j*.024,.004,.004,.002,brass,9)
  }
}

function transom(f,id,x,w){
  const y=2.733,h=.391
  f.opening({id,kind:'fixed',x,y,width:w,height:h,lights:2,rows:1},()=>{
    const p=face(f,x,0)
    glass(p,y,w,h,-.057)
    p.box(0,y,-.056,.049,h,.153,wine)
    for(const k of sides){
      const a=k*w/4
      frame(p,a,y,-.018,w/2-.04,h-.033,ebony,.018)
      p.box(a,y,-.054,.137,.137,.017,amber,0,pi/4)
      for(const j of sides){
        p.beam(a+j*(w/4-.023),y+.169,-.046,a-j*(w/4-.023),y-.169,-.046,.011,old)
        p.box(a+j*(w/4-.056),y,-.054,.029,h-.064,.014,olive)
        p.box(a,y+j*.147,-.054,w/2-.087,.027,.014,olive)
      }
    }
  })
  f.box(x,2.505,.045,w+.142,.087,.158,wine)
  edge(f,x,2.484,.123,w+.142,old)
}

function post(p,w){
  p.box(0,1.493,.058,w,2.788,.154,oxblood)
  p.box(0,.258,.092,w+.042,.308,.179,slate)
  p.box(0,.461,.11,w+.032,.093,.178,nut)
  p.box(0,1.526,.142,w*.76,2.037,.043,wine)
  for(const k of sides){
    p.cyl(k*w*.374,1.501,.165,.014,.014,1.997,nut,10)
    p.box(k*w*.284,1.501,.165,.004,1.91,.005,gold)
    for(const y of [.46,2.574])screw(p,k*.04,y,.201)
  }
  for(const [y,h,d] of [[.516,.029,.109],[2.538,.126,.118],[2.838,.127,.153],[2.913,.045,.167]]){
    p.box(0,y,d-.012,w+.054,h,d+.031,nut)
    edge(p,0,y+h/2-.026,1.5*d,w+.054,old)
  }
  p.box(0,2.694,.133,w,.189,.095,wine)
  p.box(0,2.694,.193,.082,.082,.032,old,0,pi/4)
}

export function starGarterFront(f){
  const w=f.w
  doorway(f,barDoor,1.21,false)
  doorway(f,passage,1.414,true)
  plate(f)
  for(const [id,x,width] of [['bar',barDoor,1.21],['middle',-.073,1.314],['tunnel',passage,1.414]])
    transom(f,id+'-light',x,width)
  for(const [x,width] of [[-2.351,.405],[-.829,.181],[.718,.24],[2.412,.282]])post(face(f,x,0),width)
  f.box(0,3.224,.089,w,.598,.212,oxblood)
  f.box(0,3.225,.206,w-.265,.458,.037,wine)
  frame(f,0,3.222,.225,w-.377,.431,old,.016)
  f.sign('STAR & GARTER HOTEL',0,3.224,.227,w-.56,.368,wine.tint,'#f1cf89')
  runMoulding(f,{path:[[-w/2,3.441,0],[w/2,3.441,0]],colour:ebony,
    section:profile(-.013).projection(.19).ovolo(.022,.027).fillet(.012)
      .projection(.055).drip(.018,.009).fillet(.037).cymaRecta(.061,.052).weather(.328,.032).points})
  const lead=material('lead','#665f58')
  f.box(0,3.611,.164,w,.016,.367,lead,0,0,.081)
  for(let i=-2;i<=2;i++){
    f.cyl(i*.982,3.621,.169,.009,.009,.343,lead,9,0,pi/2+.081)
    f.box(i*.982,3.596,.347,.018,.029,.008,lead)
  }
  for(const k of sides){
    const x=k*(w/2-.116)
    f.box(x,3.212,.194,.119,.433,.085,oxblood)
    for(const h of [3.076,3.334])screw(f,x,h,.239)
    f.cyl(x,3.206,.24,.041,.041,.009,old,14,0,pi/2)
    f.ball(x,3.206,.245,.026,.026,.019,brass)
    f.cyl(x,3.212,.08,.012,.012,.51,nut,12)
  }
  f.box(0,2.962,.115,w,.094,.255,nut)
  for(const y of [2.953,3.426])edge(f,0,y,.233,w,old)
}
