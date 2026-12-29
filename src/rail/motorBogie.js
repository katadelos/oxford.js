import {Group} from 'three'
import {placed} from '../core/placement.js'
import {part} from './engine.js'
import {gauge,firebox} from './footplate.js'
import {cock,gaugeGlass,regulator,valve} from './cabFittings.js'
import {metalwork} from './metalwork.js'
import {wheels,brake} from './runningGear.js'

// A. H. Nash, GWR Mechanics' Institution paper 79 (1906), pp. 242–46,
// 249. Boiler on the pivot. Outside 12 x 16 in cylinders, one inch below
// axle centres on an eight-foot wheelbase. Four-foot drivers per Didcot
// Railmotor Project, The New Power Bogie. As on the reconstruction, the
// individual rod lengths and offsets are fitted to the available space.
const pi=Math.PI,both=[-1,1],radius=.6096,axle=1.2192,crank=.2032,cylinder=radius-.0254
const black='#1c1c1e',iron='#3d3a39',graphite='#595553',steel='#a09d93',bright='#c9c7bd',
  brass='#cd9749',red='#942d1a',copper='#b46b42'

function boiler(f,m){
  // Smoke hood, seating flange, shell with its overlapping sheets and the
  // raised bead at the lip of the stack. The fireman stands on the -Z side.
  m.turn(0,0,0,[[.57,.811,.46],[.634,.89],[.634,1.77,.76],[.635,2.33,.94],
    [.636,3.244],[.65,3.26],[.65,3.287],[.637,3.294],[.634,3.368],
    [.601,3.414,.84],[.261,3.571,.85],[.193,3.578]],'#2c2b2a','y',56)
  m.turn(0,0,0,[[.271,3.532],[.233,3.589],[.18,3.603],[.165,3.631],[.16,3.697],
    [.162,3.955],[.168,3.997],[.207,4.054],[.211,4.065],[.209,4.077],[.198,4.084],
    [.198,4.096],[.216,4.101],[.219,4.114],[.214,4.125],[.142,4.125,.49],
    [.137,4.111,.22],[.131,3.791,.09],[.001,3.777,.05]],black,'y',40)
  for(const y of [1.202,1.908,2.834,3.227]){
    m.turn(0,y,0,[[.628,-.025,.21],[.644,-.022],[.647,-.018],[.647,.017,.8],
      [.645,.021],[.628,.024,.34]],graphite,'y',56)
    for(const k of both){
      f.box(k*.043,y,.648,.048,.049,.035,iron)
      f.cyl(0,y,.661,.009,.009,.171,steel,8,pi/2)
    }
  }
  for(let i=0;i<36;i++){
    const a=pi*i/18
    f.ball(.638*Math.sin(a),3.32,.638*Math.cos(a),.015,.015,.015,graphite)
  }
  // Protected water-level glasses, drain valves, injector feeds and
  // rounded pipe bends. Let the pipe disappear into a union at each end.
  for(const k of both){
    const x=k*.412
    m.pipe([[x,2.87,-.412],[x,2.87,-.609],[x,2.773,-.684],[x,2.532,-.684],
      [x,2.047,-.684],[x,1.763,-.684],[k*.49,1.517,-.599],[k*.541,1.259,-.507],
      [k*.541,.93,-.507]],.019,copper)
    m.pipe([[.3*k,3.063,.462],[.341*k,3.063,.623],[.403*k,2.983,.65],
      [.458*k,1.584,.65],[.459*k,.974,.726],[.483*k,.885,1.381],[.735*k,.844,1.976],
      [.965*k,.841,2.002]],.045,iron)
    for(const y of [1.691,2.013,2.394,2.744]){
      m.turn(x,y,-.51,[[.067,.061],[.069,-.014],[.048,-.019],[.047,-.101]],iron,'z')
    }
    for(const y of [1.777,2.507,2.799])f.cyl(x,y,-.684,.029,.029,.039,brass,6)
    gaugeGlass(f,m,x,2.203,-.785,.38,k)
    cock(f,m,x,2.744,-.782,k*.47)
    cock(f,m,x,1.691,-.779,-k*.38)
    // Downcomers fork at the two drain cocks and pass through the
    // running plate in the gap beneath the power compartment floor.
    m.pipe([[x,1.69,-.669],[k*.334,1.69,-.681],[k*.274,1.77,-.687],
      [k*.268,1.927,-.688],[k*.213,2.019,-.693],[k*.126,2.021,-.695],
      [k*.064,2.082,-.698],[k*.064,2.861,-.698]],.019,copper)
    for(const y of [2.241,2.591,2.817]){
      m.turn(.064*k,y,-.698,[[.017,-.033],[.026,-.026],[.026,.028],[.017,.041]],brass,'y',6)
    }
    cock(f,m,k*.195,2.013,-.771,0,false)
    valve(f,m,k*.195,2.013,-.816,.069,red)
    for(const y of [1.49,1.818,2.60,2.993])f.cyl(.503*k,y,-.406,.021,.021,.074,graphite,6,0,pi/2)
    m.pipe([[k*.235,3.142,-.56],[k*.217,3.142,-.694],[k*.217,3.059,-.731],
      [k*.294,3.051,-.706],[k*.516,2.946,-.546],[k*.549,2.82,-.528],
      [k*.558,1.525,-.519],[k*.541,1.467,-.507]],.015,copper)
    f.cyl(k*.546,2.294,-.462,.025,.025,.145,iron,12,0,pi/2)
    cock(f,m,k*.231,3.142,-.767,-k*.57)
    f.cyl(k*.221,3.02,.619,.021,.021,.422,steel,12)
    m.pipe([[k*.221,3.207,.508],[k*.221,3.207,.62],[k*.291,3.214,.642],
      [k*.318,3.131,.628],[k*.338,3.073,.624]],.013,brass)
  }
  gauge(f,.226,2.653,.109,200,161,-.746)
  gauge(f,.226,2.416,.086,30,21,-.746)
  for(const [x,y] of [[.226,2.653],[.226,2.416]]){
    m.pipe([[x,y-.065,-.677],[x,y-.14,-.677],[x-.075,y-.171,-.648],
      [x-.08,y-.166,-.596]],.01,copper)
  }
  regulator(f,m,2.909,-.793,[-.355,2.655,-.803])
  // Baffle door, ash lip, runners and latch. Leave a slit to the coals.
  for(const k of both){
    f.box(.299*k,1.558,-.594,.098,.439,.176,black)
    for(const y of [1.394,1.701]){
      f.cyl(.304*k,y,-.693,.026,.026,.041,graphite,6,0,pi/2)
      f.cyl(.304*k,y,-.727,.014,.014,.035,steel,8,0,pi/2)
    }
    for(let i=0;i<4;i++)f.box(.211*k,1.461+.033*i,-.752,.033,.009,.019,black)
  }
  return firebox(f,1.75,-.314)
}

function chassis(f,m){
  const inward=placed(f,0,0,pi,0),shoes=metalwork(inward)
  for(const z of [-2.211,-.655,.654,2.307])f.box(0,.731,z,1.167,.352,.089,black)
  for(const k of both){
    const x=.554*k
    f.box(x,.692,0,.069,.524,4.617,black)
    f.box(x,.428,0,.112,.036,4.579,iron)
    for(const j of both){
      const z=j*axle
      f.box(x,.604,z,.216,.335,.385,iron)
      for(const side of both){
        f.box(x,.607,z+side*.21,.157,.409,.051,graphite)
        f.cyl(x,.379,z+side*.215,.024,.024,.09,steel,6)
        const u=z+side*.446
        f.cyl(x,.342,u,.022,.022,.296,iron,12)
        for(const y of [.209,.449])f.cyl(x,y,u,.043,.043,.034,graphite,8)
      }
      // Laminated underhung springs, centre belt and through pin.
      for(let n=0;n<6;n++)for(const h of both){
        const w=.447-n*.049,y=.328-.019*n
        f.beam(x,y,z,x,y-.08*w,h*w+z,.018,iron)
        f.box(x,y-.04*w,z+h*w/2,.103,.015,w,graphite,0,0,h*.08)
      }
      f.box(x,.292,z,.129,.179,.111,iron)
      f.cyl(x,.367,z,.044,.044,.202,black,10)
      // Cover the tops of the tyres where they pass the cab floor.
      f.box(k*.751,1.194,z,.285,.024,.743,black)
      m.surface(10,5,iron,(i,t)=>{
        const a=(i/5-1)*.537
        const [d,r,b]=[[-.116,.568,.38],[-.116,.66,.56],[-.103,.674],
          [.103,.674],[.116,.66,.58],[.116,.568,.36]][t]
        return [k*(.751+d),radius+r*Math.cos(a),z+r*Math.sin(a),b]
      })
      for(const h of both)for(const u of both)f.cyl(k*(.751+h*.127),1.208,z+u*.344,.012,.012,.009,graphite,6)
      // Both brake hangers drop towards the stretcher between the axles.
      if(j<0)brake(f,m,k,z,radius)
      else brake(inward,shoes,-k,-z,radius)
      f.cyl(.724*k,.271,j*.484,.034,.034,.401,iron,10,pi/2)
      f.cyl(.885*k,.271,j*.484,.026,.026,.061,graphite,6,pi/2)
      f.beam(.632*k,.271,j*.484,.632*k,.207,0,.031,graphite)
      f.box(.731*k,.934,j*.701,.398,.058,.108,iron)
      f.cyl(.754*k,1.152,j*.701,.043,.043,.265,iron,10,pi/2)
    }
    f.beam(.632*k,.207,0,.564*k,.683,.135,.042,iron)
    f.box(.635*k,.231,0,.071,.115,.093,graphite)
    f.beam(.711*k,.699,2.289,.711*k,.104,2.383,.046,iron)
    f.box(.711*k,.111,2.385,.092,.07,.029,iron)
    cylinderBlock(f,m,k)
  }
  f.cyl(0,.683,.135,.048,.048,1.372,iron,12,pi/2)
  f.cyl(0,.604,-1.956,.235,.236,.462,iron,18)
  for(const y of [.39,.425,.819])f.cyl(0,y,-1.956,.251,.251,.029,graphite,18)
  f.beam(0,.374,-1.956,0,.369,-.071,.046,iron)
  f.beam(0,.369,-.071,0,.683,.135,.068,iron)
  f.cyl(0,shaftY,shaftZ,.036,.036,2.365,iron,16,pi/2)
  shoes.finish()
}

function cylinderBlock(f,m,k){
  const x=k*.998,y=cylinder,z=2.01
  f.box(k*.75,.697,z,.465,.419,.596,iron)
  m.turn(x,y,z,[[.16,-.333],[.207,-.33],[.213,-.3],[.216,-.268],
    [.217,.264],[.214,.3],[.206,.326],[0,.326]],black,'z',32)
  f.box(x,.832,z,.436,.181,.592,black)
  f.box(x,.926,z,.452,.044,.618,iron)
  for(const j of both){
    m.turn(x,y,z,[[.221,.275],[.226,.287],[.226,.301],[.211,.308],
      [.209,.323],[.197,.334],[.144,.334],[.128,.348],[.115,.357],
      [.093,.357],[.091,.368],[.017,.369]].map(([r,d])=>[r,j*d]),iron,'z')
    for(let i=0;i<14;i++){
      const a=pi*i/7,X=x+.177*Math.sin(a),Y=y+.177*Math.cos(a)
      f.cyl(X,Y,z+.346*j,.017,.017,.027,graphite,6,0,pi/2)
      f.cyl(X,Y,z+.361*j,.01,.01,.009,steel,8,0,pi/2)
    }
    f.cyl(x,y,z+.389*j,.071,.071,.078,graphite,16,0,pi/2)
    f.cyl(x,y,z+.43*j,.067,.067,.024,steel,10,0,pi/2)
    f.cyl(x,y,z+.453*j,.048,.048,.026,brass,8,0,pi/2)
    f.cyl(k*1.048,.835,z+.315*j,.066,.066,.071,graphite,12,0,pi/2)
    f.cyl(k*1.048,.835,z+.354*j,.044,.044,.038,brass,8,0,pi/2)
    const u=z+j*.202
    f.cyl(x,.344,u,.022,.022,.101,brass,10)
    f.cyl(x,.337,u,.039,.039,.064,iron,8,pi/2)
    m.pipe([[x,.328,u],[x,.287,u],[x,.267,u+.05],[x,.267,u+.122]],.013,copper)
    f.beam(x+.042*k,.337,u,x+.042*k,.274,u-.038,.019,iron)
    f.box(x,cylinder+j*.114,1.134,.123,.038,1.11,graphite)
    f.box(x,cylinder+j*.096,1.134,.108,.01,1.005,bright)
  }
  f.box(x+.042*k,.274,z-.038,.013,.018,.546,graphite)
  for(let i=0;i<5;i++){
    const u=z-.243+i*.122
    f.cyl(1.222*k,.83,u,.017,.017,.028,graphite,6,pi/2)
    f.cyl(1.193*k,.954,u,.021,.021,.029,graphite,6)
  }
  // Open C motion plate. The guides register on the cylinder back cover.
  f.box(.895*k,.585,.589,.056,.362,.063,black)
  for(const j of both){
    f.box(.976*k,cylinder+j*.137,.593,.215,.046,.078,iron)
    f.cyl(1.046*k,cylinder+j*.154,.593,.017,.017,.049,graphite,6)
  }
  f.beam(.588*k,.85,.48,.899*k,.709,.589,.089,iron)
  f.beam(.907*k,.718,.589,.986*k,.765,.171,.07,iron)
  f.beam(.654*k,.883,.015,.986*k,.765,.171,.065,iron)
  f.cyl(1.025*k,.765,.171,.061,.061,.128,iron,14,pi/2)
  f.beam(1.223*k,.93,.43,1.223*k,.765,.171,.036,iron)
  f.box(1.22*k,.931,.429,.138,.064,.108,black)
  for(let i=0;i<3;i++){
    const u=1.817+.054*i
    m.pipe([[1.069*k,.977,1.742],[1.162*k,.947,1.697],[1.225*k,.883,1.726],
      [1.231*k,.813+i*.031,u],[1.181*k,.788+i*.031,u+.139]],.006,copper)
  }
}

// Each moving forging is one mesh. Shape the web into a pair of heavier
// ends, leaving a relieved flute and a narrow edge to catch the light.
function web(m,x,y,z,Y,Z,w,d,paint=steel){
  const l=Math.hypot(Y-y,Z-z),s=(Y-y)/l,c=(Z-z)/l
  const section=[[-.82,-1,.55],[.82,-1,.66],[1,-.76,1],[1,-.55,.87],[.77,-.43,.47],
    [.77,.43,.52],[1,.55,1],[1,.76,1.07],[.82,1,1.21],[-.82,1,1.07],[-1,.76,1],
    [-1,.55,1],[-.77,.43,.5],[-.77,-.43,.42],[-1,-.55,.78],[-1,-.76,.87],[-.82,-1,.51]]
  const ends=Math.min(.21,1.5*w/l)
  const profile=[[0,1.4],[ends*.58,1.29],[ends,1.06],[.5,1],[1-ends,1.06],[1-.58*ends,1.29],[1,1.4]]
  m.surface(6,section.length-1,paint,(i,j)=>{
    const [t,scale]=profile[i],[u,v,b]=section[j],r=v*w*scale/2
    return [x+u*d/2,y+(Y-y)*t+c*r,z+(Z-z)*t-s*r,b]
  })
}

function eye(m,k,x,y,z,r,d,oil=false){
  const turn=(metal,stations,n=16)=>m.turn(x*k,y,z,
    stations.map(([a,b,c])=>[a*r,b*d*k,c]),metal,'x',n)
  turn(steel,[[0,-.5],[.91,-.5],[1,-.43],[1,.43],[.93,.50],[.77,.50],
    [.7,.46,.47],[0,.46,.32]])
  turn(iron,[[.69,.45],[.69,.54],[.58,.59],[.24,.59],[0,.58]],12)
  turn(graphite,[[.4,.56],[.4,.69],[.33,.74],[0,.74]],6)
  turn(bright,[[.21,.72],[.19,.78],[0,.78]],10)
  if(oil){
    m.turn(k*x,y+r,z,[[.013,-.01],[.017,-.003],[.019,.015],[.014,.02],
      [.012,.022],[.014,.023],[.014,.028],[0,.03]],brass,'y',8)
  }
}

const main=2.204,throwRadius=.092,linkZ=.171,linkY=.765
const toeZ=-.052,toeY=-.269,toeRadius=Math.hypot(toeZ,toeY)
const eccentricLength=Math.hypot(axle+linkZ+toeZ,linkY+toeY-radius)
const valveY=.835,lap=.046,combination=.421,union=.354,rodLength=1.164,tail=.19
const shaftZ=-.24,shaftY=.929,lift=.224,hanger=.202

function wheelset(parent,j){
  const wheel=part(parent,f=>{
    wheels(f,radius,crank)
    if(j>0)return
    // The return crank is keyed to the extended driving crankpin. For
    // outside admission with fore gear at the bottom of the link the
    // small end leads by 90 degrees (Jack Lloyd, Didcot Railmotor Project).
    const m=metalwork(f)
    for(const k of both){
      const y=k>0?crank:0,z=k>0?0:crank
      const Y=k>0?0:-throwRadius,Z=k>0?throwRadius:0
      f.cyl(k*.987,y,z,.046,.046,.17,graphite,16,pi/2)
      web(m,k*1.078,y,z,Y,Z,.059,.046,graphite)
      eye(m,k,1.076,y,z,.064,.061)
      eye(m,k,1.077,Y,Z,.047,.057)
      f.cyl(1.105*k,Y,Z,.027,.027,.091,steel,12,pi/2)
      for(const t of [-1,1])f.box(1.114*k,y+.019*t,z,.02,.012,.063,iron)
    }
    m.finish()
  })
  wheel.position.set(0,radius,j*axle)
  return wheel
}

function member(parent,build){
  const group=new Group(),m=metalwork(group)
  build(m)
  m.finish()
  parent.add(group)
  return group
}

function drive(parent,k){
  const coupling=member(parent,m=>{
    web(m,.906*k,0,-axle,0,axle,.067,.052)
    for(const j of both)eye(m,k,.902,0,axle*j,.086,.089,true)
  })
  const connecting=member(parent,m=>{
    web(m,.996*k,0,0,0,main,.092,.064)
    eye(m,k,.996,0,0,.11,.087,true)
    eye(m,k,.998,0,main,.061,.072)
    for(const j of both){
      m.turn(.996*k,.077*j,.063,[[.014,-.098],[.014,.072],[.02,.079],[.02,.103],
        [0,.104]],graphite,'z',6)
    }
    m.turn(.996*k,0,.158,[[.011,-.079],[.011,.077],[.016,.079],[.016,.096],
      [0,.096]],brass,'y',6)
  })
  const crosshead=part(parent,f=>{
    const x=.998*k
    f.box(x,0,0,.144,.145,.158,iron)
    f.cyl(x,0,.504,.029,.029,.922,bright,14,0,pi/2)
    f.cyl(x,0,.107,.048,.048,.056,steel,10,0,pi/2)
    f.cyl(1.058*k,0,0,.049,.049,.174,graphite,14,pi/2)
    f.cyl(1.142*k,0,0,.025,.025,.027,steel,6,pi/2)
    f.box(1.098*k,-.07,0,.045,.174,.057,graphite)
    f.cyl(1.122*k,unionY-cylinder,0,.019,.019,.107,iron,10,pi/2)
    f.box(x,0,.146,.048,.106,.014,graphite)
    for(const j of both){
      f.box(x,.078*j,0,.144,.028,.208,graphite)
      f.box(x,.085*j,0,.146,.01,.172,brass)
    }
  })
  return (y,z)=>{
    const piston=z-axle+Math.sqrt(main*main-(cylinder-y)**2)
    coupling.position.set(0,y,z)
    connecting.position.set(0,y,z-axle)
    connecting.rotation.x=Math.atan2(y-cylinder,piston-z+axle)
    crosshead.position.set(0,cylinder,piston)
    return piston
  }
}

const unionY=valveY-combination
function quadrant(m,k){
  // Cut through the curved expansion link. Two jaws retain the die
  // block on its circular track, on either side of the radius rod.
  for(const jaw of [1.091,1.174]){
    for(const j of both){
      const points=[[-.012,-.012,.6],[.012,-.012,.88],[.012,.012,1],[-.012,.012,.76],[-.012,-.012,.6]]
      m.surface(16,4,graphite,(i,t)=>{
        const [x,z,b]=points[t],a=.191*(i/8-1)
        return [k*(jaw+x),rodLength*Math.sin(a),rodLength*(1-Math.cos(a))+.033*j+z,b]
      })
    }
    for(const j of both)web(m,jaw*k,.218*j,-.025,.218*j,.064,.034,.025,graphite)
    web(m,jaw*k,-.207,.03,toeY,toeZ,.041,.027,graphite)
    web(m,jaw*k,-.177,-.025,toeY,toeZ,.032,.027,graphite)
    eye(m,k,jaw,toeY,toeZ,.039,.036)
  }
  eye(m,k,1.207,0,0,.057,.067)
  eye(m,k,1.065,0,0,.052,.053)
}

// Coordinates in the motion plane are longitudinal Z and vertical Y.
// Take the intersection of two arcs, choosing the same assembly on
// every revolution. The other root would turn the link upside down.
function joint(z,y,r,Z,Y,R){
  const u=Z-z,v=Y-y,d=u*u+v*v
  const t=.5+(r*r-R*R)/(2*d),h=Math.sqrt(r*r/d-t*t)
  return [z+u*t-v*h,y+v*t+u*h]
}

function aim(arm,z,y,Z,Y){
  arm.position.set(0,y,z)
  arm.rotation.x=Math.atan2(y-Y,Z-z)
}

function gear(parent,k){
  const motion=drive(parent,k)
  const eccentric=member(parent,m=>{
    web(m,1.128*k,0,0,0,eccentricLength,.041,.029)
    eye(m,k,1.127,0,0,.058,.058,true)
    eye(m,k,1.131,0,eccentricLength,.038,.056)
  })
  const link=member(parent,m=>quadrant(m,k))
  link.position.set(0,linkY,linkZ)
  const radiusRod=member(parent,m=>{
    web(m,1.132*k,0,-tail,0,rodLength,.036,.028)
    eye(m,k,1.132,0,0,.033,.051)
    eye(m,k,1.132,0,-tail,.029,.047)
    eye(m,k,1.132,0,rodLength,.031,.072)
  })
  const rocker=member(parent,m=>{
    web(m,1.157*k,0,0,0,lift,.039,.031,graphite)
    eye(m,k,1.159,0,0,.048,.051)
  })
  const suspension=member(parent,m=>{
    web(m,1.174*k,0,0,0,hanger,.029,.026,graphite)
    for(const u of [0,hanger])eye(m,k,1.164,0,u,.029,.061)
  })
  const lever=member(parent,m=>{
    web(m,1.188*k,0,0,-combination,0,.042,.031)
    eye(m,k,1.16,0,0,.029,.098)
    eye(m,k,1.181,-lap,0,.026,.057)
    eye(m,k,1.181,-combination,0,.034,.062)
  })
  const unionLink=member(parent,m=>{
    web(m,1.148*k,0,0,0,union,.031,.029)
    eye(m,k,1.151,0,0,.034,.068,true)
    eye(m,k,1.152,0,union,.028,.037)
  })
  const valve=member(parent,m=>{
    m.turn(k*1.048,0,0,[[.039,-.021],[.04,.041],[.036,.057],[.021,.061],
      [.021,.397],[.016,.405]],bright,'z',14)
    m.turn(k*1.048,0,0,[[.034,0],[.034,k*.074],[.023,k*.11]],graphite,'x',12)
  })
  return (a,cutoff)=>{
    const c=Math.cos(a),s=Math.sin(a),piston=motion(radius+crank*c,crank*s)
    const z=-axle+throwRadius*c,y=radius-throwRadius*s
    const [Z,Y]=joint(linkZ,linkY,toeRadius,z,y,eccentricLength)
    aim(eccentric,z,y,Z,Y)
    const t=Math.atan2(Y-linkY,Z-linkZ)-Math.atan2(toeY,toeZ)
    link.rotation.x=-t
    // Both lifting arms are keyed to one reversing shaft. The suspended
    // rod can slide in the moving quadrant, but it cannot lift its hanger.
    const liftY=.962+1.28*cutoff,liftZ=shaftZ+Math.sqrt(lift**2-(liftY-shaftY)**2)
    // Outside admission: radius rod BELOW the valve spindle. Solve the
    // combination lever angle (sine q) and die position by Newton steps
    // on the rigid union link and hanger lengths respectively.
    let q=0,az,ay,bz,by,dz,dy,die=cutoff
    for(let i=0;i<6;i++){
      const ca=Math.cos(die-t),sa=Math.sin(die-t)
      dz=linkZ+rodLength*(Math.cos(t)-ca)
      dy=linkY+rodLength*(Math.sin(t)+sa)
      const r=Math.sqrt(1-q*q)
      ay=valveY-lap*r
      by=valveY-combination*r
      const da=ay-dy,db=by-unionY
      const A=Math.sqrt(rodLength**2-da*da),B=Math.sqrt(union**2-db*db)
      az=dz+A
      bz=piston+B
      const slope=lap-combination+(db*combination/B-da*lap/A)*q/r
      q-=(az-bz+(lap-combination)*q)/slope
      const h=dz-tail*A/rodLength-liftZ,H=Math.sqrt(hanger**2-h*h)
      const grad=(rodLength+tail)*ca-h/H*(rodLength*sa-tail*ca*da/A)
      die-=(dy-tail*da/rodLength-liftY+H)/grad
    }
    lever.position.set(0,valveY,az+lap*q)
    lever.rotation.x=Math.asin(q)
    valve.position.copy(lever.position)
    aim(radiusRod,dz,dy,az,ay)
    aim(unionLink,piston,unionY,bz,by)
    const endZ=dz-tail*(az-dz)/rodLength,endY=dy-tail*(ay-dy)/rodLength
    aim(rocker,shaftZ,shaftY,liftZ,liftY)
    aim(suspension,liftZ,liftY,endZ,endY)
  }
}

export function powerBogie(group){
  let fire
  part(group,f=>{
    const m=metalwork(f)
    fire=boiler(f,m)
    chassis(f,m)
    m.finish()
  })
  const axles=both.map(k=>wheelset(group,k)),sides=both.map(k=>gear(group,k))
  let cutoff=-.104
  return (distance,dt=0,speed=0)=>{
    fire.update(dt)
    const angle=distance/radius
    // Take shorter steam as the car gathers speed. Hold the last
    // setting at rest. The driver's actual notches are illustrative.
    if(speed){
      const target=(speed>0?-.104:.088)*(.558+.442/(1+Math.abs(speed)*.12))
      cutoff+=(target-cutoff)*Math.min(1,dt*5)
    }
    for(const wheel of axles)wheel.rotation.x=angle
    sides[0](angle+pi/2,cutoff)
    sides[1](angle,cutoff)
  }
}
