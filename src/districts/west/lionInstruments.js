// Morrell's, c.1907. Taunt's yard view gives no close reading of the
// machinery. Reconstruct the casework for a belt-driven plunger pump
// and two-roll malt mill. Sections, colours and gauge scales inferred.
// All feeds and wearing surfaces share axes with activity/lionMachines.
import {placed,retain} from '../../core/placement.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {loft,revolve,sweep,samples} from '../../architecture/geometry/surfaces.js'
import {inscription} from '../../architecture/ornament/sculpture.js'

const {cos,sin,PI}=Math,half=PI/2,tau=PI*2,both=[-1,1]
const paint=material('paint','#284a3e'),edge=material('paint','#587265'),gasket=material('iron','#261f18')
const brass=material('brass','#d4a053'),bronze=material('brass','#956334'),steel=material('iron','#a5a198')
const iron=material('iron','#373733'),leather=material('wood','#72401f'),deal=material('wood','#c4975c')
const red=material('paint','#782a20'),black='#27241e'
const polished=reliefColour('#e2b76a','polishedBrass')
const radial=samples(12,t=>[sin(t*tau),cos(t*tau)],true)

// Turned sections on the gauge axis. Leave the face recessed in the
// bezel. The edge facing the operator picks up the high window.
function turn(f,finish,profile,n=48){
  const bands=profile.map(([z,r])=>samples(n,t=>[r*sin(t*tau),-r*cos(t*tau),z],true))
  loft(f,finish,bands,{range:90,smooth:true})
}
function nut(f,x,y,z,size=.011){
  f.cyl(x,y,z,size*1.34,size*1.34,size*.47,steel,20,0,half)
  f.cyl(x,y,z+size*.59,size,size,size*.89,iron,6,0,half)
  f.cyl(x,y,z+size*1.13,size*.62,size*.62,size*.36,steel,14,0,half)
}
function screw(f,x,y,z,r=.0046){
  f.cyl(x,y,z,r,r,.003,brass,14,0,half)
  f.box(x,y,z+.00154,.001,.001,r*1.78,black,0,.83)
}

export function valve(f,x,y,z,yaw=0){
  const g=placed(f,x,z,yaw,y)
  g.ball(0,0,0,.073,.071,.072,bronze)
  for(const k of both){
    g.cyl(0,k*.067,0,.049,.049,.038,brass,16)
    g.cyl(0,k*.082,0,.059,.059,.019,bronze,8)
    g.cyl(0,k*.094,0,.048,.048,.008,brass,20)
  }
  turn(g,polished,[[.025,.064],[.041,.058],[.061,.057],[.063,.068],[.075,.068],[.077,.052],
    [.097,.044],[.105,.041],[.107,.026],[.139,.026]],28)
  g.cyl(0,0,.084,.063,.063,.012,bronze,24,0,half)
  g.cyl(0,0,.123,.035,.035,.022,brass,6,0,half)
  for(let j=0;j<4;j++)nut(g,.05*sin(j*half+.7),.05*cos(j*half+.7),.095,.008)
  g.cyl(0,0,.171,.014,.014,.101,steel,14,0,half)
  // A single rising thread can be seen behind the handwheel.
  sweep(g,reliefColour(iron),samples(83,t=>[.014*sin(t*tau*7),.014*cos(t*tau*7),.137+t*.052]),
    radial,{up:[0,0,1],closed:true,smooth:true,range:26,scale:()=>.0019})
  const wheel=samples(40,t=>[sin(t*tau)*.122,cos(t*tau)*.122,.213],true)
  sweep(g,reliefColour(red),wheel,radial,{up:[0,0,1],loop:true,closed:true,smooth:true,scale:()=>.013,range:90})
  for(let i=0;i<5;i++){
    const a=tau*i/5
    const path=samples(8,t=>{
      const r=.021+.102*t,b=a+.27*sin(t*PI)
      return [r*sin(b),r*cos(b),.196+.017*t]
    })
    sweep(g,reliefColour(red),path,radial,{up:[0,0,1],closed:true,smooth:true,range:48,scale:t=>.011-.003*t})
    g.ball(...path.at(-1),.014,.014,.014,red)
  }
  g.cyl(0,0,.202,.029,.034,.031,red,18,0,half)
  nut(g,0,0,.222,.016)
}

export function dial(f,x,y,z,temperature=false){
  const g=placed(f,x,z,0,y)
  g.cyl(0,0,0,.151,.151,.091,iron,52,0,half)
  turn(g,polished,[[.029,.15],[.036,.155],[.044,.155],[.046,.151],[.062,.151],
    [.065,.156],[.073,.156],[.078,.151],[.079,.141],[.073,.134],[.052,.131],[.046,.127]],72)
  g.cyl(0,0,.047,.134,.134,.006,'#efe6c9',64,0,half)
  g.cyl(0,0,-.051,.113,.128,.016,bronze,32,0,half)
  g.cyl(0,-.136,0,.039,.032,.094,brass,8)
  g.cyl(0,-.186,0,.046,.046,.028,bronze,6)
  for(let i=0;i<=60;i++){
    const a=(i-30)*PI/40,major=i%10===0,long=major?.019:i%5===0?.015:.008
    const r=.126-long/2
    g.box(r*sin(a),r*cos(a),.051,major?.0026:.0013,long,.001,black,0,-a)
    if(major)inscription(g,{text:String(temperature?i*3:i),height:temperature?.011:.014,x:.092*sin(a),y:.092*cos(a)-.007,z:.0516,colour:black,range:26})
  }
  inscription(g,{text:temperature?'DEG F':'LBS',height:.012,x:0,y:-.064,z:.0516,colour:black,range:26})
  for(const k of both)screw(g,k*.049,-.029,.052)
  // The short red marker is set independently of the live black pointer.
  const a=temperature?PI/2:1.57
  g.box(.115*sin(a),.115*cos(a),.054,.004,.031,.002,red,0,-a)
  g.cyl(0,0,.06,.012,.012,.021,bronze,16,0,half)
  g.cyl(0,0,.073,.007,.007,.008,brass,12,0,half)
  for(let j=0;j<4;j++)screw(g,.147*sin(.7854+j*half),.147*cos(.7854+j*half),.079)
}

function lubricator(f,x,y,z){
  const g=placed(f,x,z,0,y)
  revolve(g,polished,[[0,.012],[.023,.012],[.026,.024],[.036,.026],[.04,.022],[.081,.023],
    [.083,.027],[.089,.027],[.094,.021],[.098,.011],[.101,.005]],{steps:20,caps:true,range:48})
  g.cyl(0,.086,0,.028,.028,.004,bronze,20)
  g.cyl(0,.102,0,.007,.007,.007,steel,6)
  g.cyl(0,.012,0,.021,.021,.014,bronze,6)
}

export function rakeBearing(f){
  const g=placed(f,.4185,0,0,0)
  g.cyl(0,3.332,0,.053,.053,.534,iron,20)
  for(const h of [3.105,3.306]){
    g.cyl(0,h,0,.087,.087,.061,bronze,24)
    g.cyl(0,h+.029,0,.097,.097,.013,brass,24)
  }
  g.box(0,3.091,0,.204,.029,.462,paint)
  for(const k of both){
    g.cyl(0,3.117,k*.177,.02,.02,.039,steel,6)
    g.box(0,3.496,k*.11,.056,.241,.033,paint)
  }
  g.cyl(0,3.389,0,.135,.135,.1,paint,24)
  g.cyl(0,3.448,0,.142,.142,.024,iron,24)
  g.box(0,3.568,0,.222,.053,.328,iron)
}

export function pumpDetails(f){
  const g=retain(f,'lion-wort-bearings')
  for(const x of [-.122,.179]){
    const width=x<0?.086:.145
    for(const k of both){
      const z=k*.144
      g.cyl(x,1.14,z,.013,.013,.189,iron,14)
      g.cyl(x,1.197,z,.022,.022,.006,steel,18)
      g.cyl(x,1.211,z,.02,.02,.022,bronze,6)
      g.cyl(x,1.227,z,.012,.012,.014,steel,12)
      g.box(x,1.173,z,width-.006,.043,.075,paint)
      g.box(x,1.061,z,width-.006,.085,.075,paint)

      g.cyl(x+k*(width/2+.004),1.12,0,.101,.101,.01,brass,32,half)
      g.cyl(x+k*(width/2+.011),1.12,0,.075,.075,.006,bronze,32,half)
      g.box(x,.225,k*.383,.207,.035,.192,paint)
      g.cyl(x,.344,k*.391,.029,.029,.008,steel,16)
      g.cyl(x,.362,k*.391,.02,.02,.03,iron,6)
      g.beam(x,.313,k*.194,x,.956,k*.04,.039,edge)
    }
    g.box(x,1.13,0,width+.006,.007,.366,gasket)
    lubricator(f,x,1.25,0)
  }
  // Check covers and gland stuffing box. A copper drip tray returns the
  // seepage to a small drain between the ribs of the brick foundation.
  const x=-.26
  for(const z of [1.78,2.164]){
    for(const k of both){
      g.cyl(x+k*.099,1.639,z,.014,.014,.084,steel,14)
      g.cyl(x+k*.099,1.668,z,.023,.023,.022,bronze,6)
    }
    g.cyl(x,1.571,z,.122,.122,.018,bronze,26)
    g.cyl(x,1.596,z,.131,.131,.006,gasket,26)
    g.cyl(x,1.664,z,.075,.075,.019,brass,8)
  }
  const gland=placed(f,x,1.488,PI,1.12)
  turn(gland,polished,[[-.016,.101],[.017,.106],[.029,.126],[.051,.126],[.056,.084],
    [.067,.074],[.073,.061],[.082,.061],[.083,.038]],36)
  for(let i=0;i<4;i++)nut(gland,.101*sin(i*half),.101*cos(i*half),.058,.012)
  lubricator(f,x,1.321,1.94)
  for(let j=0;j<5;j++)g.cyl(x,1.12,1.637+j*.151,.212,.212,.013,edge,36,0,half)
  g.box(x,.273,1.372,.371,.022,.793,bronze)
  for(const k of both){
    g.box(x+k*.184,.302,1.372,.012,.067,.798,brass)
    g.box(x,.302,1.372+k*.39,.37,.069,.011,bronze)
    for(const end of [.769,1.328]){
      g.cyl(x+k*.1,1.232,end,.016,.016,.048,iron,6)
      g.cyl(x+k*.1,1.26,end,.01,.01,.017,steel,12)
    }
  }
  for(let i=0;i<13;i++)g.box(-.751,.162,-.804+i*.258,.154,.012,.013,iron)
  // Oil line, stop cock and gauge nipple below the instrument case.
  g.cyl(x-.154,1.739,1.778,.026,.026,.192,brass,16)
  g.cyl(x-.072,1.628,1.778,.027,.027,.171,bronze,16,half)
  g.ball(x-.154,1.628,1.778,.029,.029,.029,bronze)
  // Hanger blocks and open leather belt. In side elevation a straight
  // edge placed on the two pitch circles fixes each tangent.
  const a=.369,h=2.96,r=.276,R=.138,s=(r-R)/(h-1.12),c=Math.sqrt(1-s*s)
  for(const k of both){
    const u=a+k*.233
    g.box(u,3.421,0,.175,.071,.483,paint)
    for(const j of both){
      g.beam(u,h+.062,j*.069,u,3.403,j*.192,.063,paint)
      g.cyl(u,3.37,j*.194,.021,.021,.04,steel,6)
    }
    g.cyl(u,h,0,.109,.109,.116,paint,28,half)
    g.cyl(u,h,0,.071,.071,.148,brass,20,half)
    lubricator(f,u,h+.101,0)
    const lo=1.12+s*r,hi=h+s*R
    g.box(a,(lo+hi)/2,k*c*(r+R)/2,.139,Math.hypot(hi-lo,c*(r-R)),.009,leather,0,0,-k*Math.asin(s))
  }
  // One edge of each loop shows the grain of the flesh side.
  for(const [y,radius,centre,arc] of [[1.12,r,PI,PI+2*Math.asin(s)],[h,R,0,PI-2*Math.asin(s)]]){
    const n=44
    for(let i=0;i<n;i++){
      const t=centre+arc*((i+.5)/n-.5)
      f.box(a,y+radius*cos(t),radius*sin(t),.14,.01,2*(radius+.005)*Math.tan(arc/(2*n)),leather,0,0,t)
    }
  }
  g.cyl(a,h,0,.043,.043,.856,steel,20,half)
  g.cyl(a+.487,h,0,.076,.076,.128,paint,24,half)
  g.cyl(1.408,h,0,.04,.04,1.077,iron,16,half)
  g.box(1.86,h,0,.118,.342,.304,paint)
}

// The roll on the left of the feed slot runs faster. The right block
// bears against two screw stops. A graduated brass strip at either
// end gives the miller a reference for setting the gap in parallel.
export function millDetails(f){
  const g=retain(f,'lion-mill-bearings')
  for(const k of both){
    const face=placed(f,0,.846*k,k<0?PI:0,0)
    for(const u of both){
      g.cyl(k*.935,.104,u*.764,.119,.129,.027,paint,8)
      g.box(k*.935,.715,u*.764,.177,1.19,.034,edge)
      for(const j of both)g.cyl(k*.935+j*.097,.104,u*.854,.013,.013,.035,steel,6)
      const x=u*.26
      face.box(x,1.433,-.036,.316,.237,.13,paint)
      face.box(x,1.433,.032,.319,.012,.013,iron)
      for(const j of both){
        face.cyl(x+j*.123,1.564,-.021,.016,.016,.066,iron,14)
        face.cyl(x+j*.123,1.568,-.021,.026,.026,.024,brass,6)
      }
      face.cyl(x,1.433,.042,.099,.102,.032,bronze,24,0,half)
      face.cyl(x,1.433,.061,.085,.085,.011,brass,24,0,half)
      lubricator(face,x,1.552,-.028)
    }
    const stop=placed(f,.619,.768*k,half,1.433)
    stop.cyl(0,0,0,.021,.021,.472,steel,14,0,half)
    for(const z of [-.168,.034,.088])stop.cyl(0,0,z,.046,.046,.049,bronze,6,0,half)
    stop.cyl(0,0,.218,.031,.031,.042,iron,8,0,half)
    stop.cyl(0,0,.217,.011,.011,.283,steel,12)
    for(const j of both)stop.ball(0,j*.142,.217,.019,.019,.019,bronze)
    face.box(.543*k,1.481,.005,.178,.044,.011,brass)
    for(let i=-8;i<=8;i++)face.box(.543*k+i*.009,1.466,.011,.0015,i%4?.012:.027,.001,black)
    face.box(.48*k,1.44,.013,.014,.042,.006,red)
  }
  // Riveted angle irons on all four corners of the bin. Draw the actual
  // mitre of the boards where the vertical section meets the hopper.
  for(const k of both){
    for(const j of both){
      const x=k*1.022,z=j*.763
      g.box(x-k*.042,2.674,z,.097,.401,.018,iron)
      g.box(x,2.674,z-j*.042,.018,.401,.098,iron)
      for(let i=0;i<4;i++){
        const y=2.53+i*.096
        g.cyl(x-k*.023,y,z+j*.011,.011,.011,.011,bronze,8,0,half)
        g.cyl(x+k*.011,y,z-j*.023,.011,.011,.011,bronze,8,half)
      }
      g.beam(x,2.503,z,k*.199,1.742,j*.58,.044,iron)
      g.beam(k*.932,1.161,j*.761,k*.901,2.538,j*.751,.057,paint)
      g.box(k*.908,2.493,j*.761,.127,.116,.132,paint)
    }
    g.box(k*1.027,2.809,0,.036,.069,1.529,iron)
    g.box(k*1.019,2.868,0,.074,.022,1.576,deal)
    g.box(0,2.868,k*.761,1.967,.022,.074,deal)
    g.box(0,2.647,k*.765,1.936,.004,.004,leather)
    g.box(k*1.022,2.647,0,.005,.004,1.464,leather)
    for(let i=-4;i<=4;i++){
      g.cyl(.201*i,2.508,k*.804,.012,.012,.018,steel,6,0,half)
      g.cyl(.201*i,2.797,k*.804,.012,.012,.018,steel,6,0,half)
    }
    for(let i=1;i<=4;i++){
      const t=i/5
      g.box(0,1.752+.757*t,k*(.581+.181*t),.402+1.635*t,.006,.007,leather)
      g.box(k*(.201+.818*t),1.752+.757*t,0,.008,.006,1.16+.362*t,leather)
    }
    g.box(k*.212,1.773,0,.036,.078,1.192,bronze)
    g.box(0,1.792,k*.599,.499,.059,.028,iron)
  }
  const cover=placed(f,.733,0,half,.64)
  cover.box(0,0,0,.45,.482,.032,paint)
  cover.box(0,0,.019,.398,.413,.016,iron)
  for(const j of both){
    cover.beam(j*.192,.202,0,j*.192,.202,-.377,.031,iron)
    cover.beam(j*.192,-.202,0,j*.192,-.202,-.469,.031,iron)
    for(const k of both)nut(cover,j*.19,k*.192,.033)
  }
  for(let i=0;i<4;i++)cover.box(0,-.12+i*.071,.043,.281,.02,.054,edge,0,0,.42)
  // Grain on the upper boards banks away from the feed throat.
  for(let i=0;i<340;i++){
    const u=Math.sin(i*7.89),v=Math.cos(i*3.817)
    f.ball(.88*u,2.73+.029*u*u,.664*v,.017,.011,.008,i%3?'#dab370':'#b08b50')
  }
}
