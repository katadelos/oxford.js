import * as T from 'three'
import {placed} from '../core/placement.js'
import {crew} from './crew.js'
import {lamp,part} from './engine.js'
import {exhaust} from './exhaust.js'
import {drawgear,wheels,brake,bunkerCoal} from './runningGear.js'
import {metalwork} from './metalwork.js'
import {grab,injector,plate as numberPlate,rivets,saddle,safety,smokebox} from './boilerShop.js'
import {cock,gaugeGlass,instrumentPipes,regulator,spectacle,valve} from './cabFittings.js'
import {firebox,gauge} from './footplate.js'

// Wolverhampton 517 class 0-4-2T, 1475 after the February 1900 rebuild.
// Warwickshire Railways gwrbsh2488 (c.1905) establishes the 7'4" + 8'2"
// centres, raised round-top R4, dome and bunker. GWR.org.uk 4-coupled
// tanks, 1475 at Chester, shows the little circular cab side lights,
// short roof, forward toolbox and Armstrong door. Use the earlier boiler
// and the later photo's coal rails for 1912. Overhangs, gate, cab fittings
// and the Witney duty are interpretations. No auto apparatus until 1931.
const pi=Math.PI,both=[-1,1],green='#234632',iron='#383839',black='#1d1e20',
  brass='#daa953',copper='#bd6f44',steel='#a8a79e',red='#a52c1c',wood='#745137'
const r=.7874,pony=.5588,crank=.3048
const axles=[-2.3622,.127,2.3622],coupled=axles.slice(1)
const deck=1.3716,floor=deck+.03,beam=3.8

// The fireman can stand beside the boiler or cross behind the driver.
function free(x,z){
  if(Math.abs(x)>.942||z< -2.726||z> -1.669)return false
  if(x<-.48&&z> -2.46||Math.abs(x)>.53&&z< -2.618)return false
  return x>.736||z< -2.148
}

function runningPlate(f,fine,m){
  f.box(0,deck-.034,0,2.34,.068,2*beam,black)
  for(const k of both){
    f.box(k*.534,.907,0,.087,.808,7.4,black)
    f.box(k*1.125,1.292,0,.04,.145,7.43,iron)
    const end=placed(f,0,k*beam,k>0?0:pi,0)
    end.box(0,1.087,-.064,k>0?2.49:2.36,.402,.128,red)
    if(!fine)continue
    drawgear(end,.525,red)
    for(const j of both){
      const x=.87*j
      end.box(x,1.408,-.061,.037,.225,.031,black)
      end.beam(j*.744,.956,-.31,j*.744,.142,-.17,.086,iron)
      end.beam(j*.714,.164,-.163,j*.447,.854,-.266,.034,iron)
      end.box(j*.744,.148,-.171,.128,.041,.117,steel)
      end.cyl(j*.744,.241,-.116,.024,.024,.024,black,6,0,pi/2)
      end.box(j*.381,1.317,-.063,.05,.152,.033,iron)
      end.cyl(j*.381,1.338,-.087,.019,.019,.044,steel,6,0,pi/2)
    }
    // The high front step hangs between the coupled wheels. The
    // trailing axle has an outside bearing and an exposed spring.
    for(const [z,y,w] of [[1.23,.745,.31],[-2.646,.364,.468],[-2.646,.802,.468]]){
      f.box(1.072*k,(deck+y)/2,z,.038,deck-y,w,black)
      f.box(1.171*k,y,z,.232,.043,w,iron)
      for(const j of both)f.box(1.17*k,y+.033,z+j*w*.48,.231,.055,.019,black)
      for(let i=0;i<4;i++)f.box(k*(1.119+i*.04),y+.024,z,.012,.008,w-.041,steel)
    }
    const trail=axles[0]
    f.box(k*.931,.842,trail,.104,.846,.902,iron)
    f.box(k*1.012,pony,trail,.149,.284,.313,black)
    f.box(k*1.09,pony,trail,.024,.218,.224,iron)
    f.box(k*1.082,pony+.132,trail,.073,.049,.338,steel)
    for(let i=0;i<5;i++)for(const j of both){
      const half=.504-i*.061
      f.beam(k*.998,.983-.031*i,trail,k*.998,.983-.031*i+.169*half,trail+j*half,.033,iron)
      if(!i)f.cyl(k*.998,1.162,trail+j*half,.031,.031,.325,steel,8)
    }
    f.box(k*.998,.931,trail,.122,.22,.102,black)
    rivets(m,iron,Array.from({length:49},(_,i)=>[k*1.147,1.284,-3.609+.15*i]),'x',.012,k)
    // The rear weigh shaft, vacuum cylinder and reach rod lie behind
    // the outside spring. Both pipes have flanges where they cross it.
    f.cyl(k*.585,.733,-1.144,.063,.063,.182,iron,12,pi/2)
    f.beam(k*.592,.752,-1.117,k*.592,.313,-.967,.064,iron)
    m.pipe([[k*.545,1.01,-3.636],[k*.65,.968,-3.316],[k*.65,.947,-1.694],
      [k*.613,.914,-1.462],[k*.5,.794,-1.304]],.023,iron)
    for(const z of [-3.244,-1.745])f.cyl(k*.65,.946,z,.037,.037,.059,steel,6,0,pi/2)
    for(const z of coupled){
      brake(f,m,k,z,r)
      f.box(k*.61,.271,z-.194,.046,.063,2.19,iron)
      f.cyl(k*.608,.271,z+r+.126,.056,.056,.302,iron,12,pi/2)
    }
  }
  if(fine){
    // Inside cylinders leave just the two coupling rods in sight.
    for(const k of both){
      f.cyl(k*.273,.804,3.182,.26,.26,.884,iron,20,0,pi/2)
      f.cyl(k*.273,.804,3.635,.228,.228,.043,black,20,0,pi/2)
      f.cyl(k*.273,.804,3.668,.114,.114,.048,steel,12,0,pi/2)
    }
    f.cyl(0,.739,-1.164,.28,.28,1.03,iron,20,pi/2)
    f.box(0,1.129,-.827,1.007,.51,1.25,black)
  }
}

function axleMotion(group){
  const wheelsOnRail=axles.map((z,i)=>{
    const wheel=part(group,f=>wheels(f,i?r:pony,i?crank:0))
    wheel.position.set(0,i?r:pony,z)
    return wheel
  })
  const rods=both.map(k=>part(group,f=>{
    const mid=(coupled[0]+coupled[1])/2
    f.box(k*.922,0,mid,.069,.09,2.2352,steel)
    f.box(k*.958,0,mid,.009,.044,1.924,iron)
    for(const z of coupled){
      f.cyl(k*.911,0,z,.113,.113,.173,steel,16,pi/2)
      f.cyl(k*1.012,0,z,.079,.079,.043,brass,16,pi/2)
      f.cyl(k*1.052,0,z,.052,.052,.057,iron,6,pi/2)
      f.box(k*.921,.12,z,.076,.043,.082,iron)
      f.cyl(k*.921,.149,z,.022,.022,.021,brass,8)
    }
  }))
  return distance=>{
    for(const w of wheelsOnRail)w.rotation.x=distance/w.position.y
    rods.forEach((rod,i)=>{
      const a=distance/r+(i?0:pi/2)
      rod.position.set(0,r+crank*Math.cos(a),crank*Math.sin(a))
    })
  }
}

const stack=2.984
function boiler(f,fine,m){
  const h=2.016
  f.cyl(0,h,.683,.671,.671,3.814,green,32,0,pi/2)
  f.cyl(0,h,3.015,.695,.695,.914,black,32,0,pi/2)
  if(!fine)f.cyl(0,h,3.52,.61,.61,.116,iron,32,0,pi/2)
  f.box(0,1.751,3.047,1.23,.781,.845,black)
  f.box(0,1.955,-.923,1.33,1.16,1.253,green)
  f.cyl(0,2.184,-.923,.682,.682,1.25,green,32,0,pi/2)
  if(!fine){
    f.cyl(0,3.208,stack,.205,.205,1.105,black,16)
    f.cyl(0,2.91,.718,.334,.334,.642,brass,16)
    f.ball(0,3.221,.718,.335,.288,.335,brass)
    f.cyl(0,3.022,-.796,.14,.248,.459,brass,16)
    return
  }
  saddle(m,stack,h,.695,[[.393,-.01,.41],[.386,.01,.72],[.279,.021],[.239,.043],[.207,.091],
    [.195,.131],[.192,.857],[.201,.922],[.227,.958],[.271,.982],[.286,.992],[.286,1.026],
    [.216,1.029],[.204,1.063],[.162,1.063],[.162,.757,.19]],black)
  f.cyl(0,3.465,stack,.171,.171,.014,'#110f0f',24)
  // The dome rolls right down the boiler, with a narrow copper fillet
  // around its foot. It has a shallow turned finial, visible over the cab.
  saddle(m,.718,h,.671,[[.443,-.011,.58],[.443,.009,.87],[.414,.019,1.29],[.386,.034],
    [.355,.064],[.337,.122],[.333,.194],[.333,.47],[.331,.523],[.323,.575],[.303,.627],
    [.271,.679],[.226,.725],[.172,.763],[.107,.789],[.049,.801],[0,.803]],brass)
  m.turn(0,3.498,.718,[[.049,-.016],[.049,0],[.03,.007],[.019,.013],[.021,.038],[0,.044]],brass)
  safety(m,-.796,2.184,.682)
  for(const z of [-.209,1.288,2.519])f.cyl(0,h,z,.684,.684,.048,iron,48,0,pi/2)
  smokebox(f,m,3.472,h,.695,1)
  rivets(m,iron,Array.from({length:40},(_,i)=>{
    const a=i*pi/20
    return [.653*Math.sin(a),h+.653*Math.cos(a),3.495]
  }),'z',.017)
  // Two rings of proud fastenings show on the barrel behind the
  // smokebox flange in the Chester photograph of 1475.
  for(const z of [2.601,3.311,3.382]){
    m.turn(0,h,z,[[.69,-.022,.56],[.701,-.017],[.702,.017],[.692,.022,.42]],iron,'z',48)
    for(let i=0;i<45;i++){
      const a=i*2*pi/45
      f.ball(.704*Math.sin(a),h+.704*Math.cos(a),z,.016,.016,.016,iron)
    }
  }
  for(const k of both){
    injector(f,m,k,1.528,deck,1.143)
    m.pipe([[k*.792,2.23,1.497],[k*.792,2.23,3.34]],.016,steel)
    for(const z of [1.72,2.614,3.311]){
      f.cyl(.689*k,2.23,z,.014,.014,.214,iron,8,pi/2)
      f.cyl(.673*k,2.23,z,.037,.037,.043,iron,12,pi/2)
      f.ball(.792*k,2.23,z,.027,.027,.027,steel)
    }
    // Whistles on separate stems just in front of the spectacle plate.
    f.cyl(.097*k,3.102,-1.354,.018,.018,.58,brass,12)
    f.cyl(.097*k,3.375,-1.354,.044,.044,.168+k*.055,brass,12)
    f.cyl(.097*k,3.449+k*.029,-1.354,.054,.054,.027,brass,12)
  }
  f.box(0,2.751,3.467,.037,.206,.036,iron)
  f.box(0,2.668,3.429,.102,.041,.104,iron)
}

function tanks(f,number,fine,m){
  for(const k of both){
    f.box(k*.92,1.95,-.025,.446,1.155,3.106,green)
    f.box(k*1.109,1.95,-1.97,.068,1.155,.79,green)
    f.box(k*.912,2.533,-.025,.493,.044,3.16,iron)
    f.box(k*1.103,2.533,-1.971,.111,.044,.792,iron)
    f.box(k*.931,2.718,.739,.439,.343,.923,black)
    // The leading splashers project above the running plate almost to
    // the smokebox saddle. Leave the space below their curve hollow.
    const sweep=Math.acos((deck-r)/.883)
    for(let i=-9;i<=9;i++){
      const a=i*sweep/9
      f.box(k*.822,r+.883*Math.cos(a),axles[2]+.883*Math.sin(a),.285,.048,.089,iron,0,0,a)
    }
    if(!fine)continue
    numberPlate(placed(f,k*1.143,-.498,k*pi/2,1.954),number)
    const seams=[]
    for(const z of [-2.283,-1.521,.111,1.465]){
      f.box(k*1.146,1.943,z,.009,1.127,.039,green)
      for(let i=0;i<15;i++)seams.push([k*1.151,1.477+.068*i,z])
    }
    for(const y of [1.418,2.479]){
      f.box(k*1.147,y,-.408,.01,.049,3.898,green)
      for(let i=0;i<57;i++)seams.push([k*1.152,y,1.479-.067*i])
    }
    rivets(m,'#36533f',seams,'x',.012,k)
    for(const j of both)m.pipe([[k*1.149,j>0?2.501:1.393,-2.341],[k*1.149,j>0?2.501:1.393,1.526],
      [k*1.142,j>0?2.501:1.393,1.547],[k*.729,j>0?2.501:1.393,1.547]],.012,black)
    for(const j of both){
      const cover=new T.Shape()
      cover.absarc(axles[2],r,j>0?.885:.838,pi/2-sweep,pi/2+sweep)
      cover.closePath()
      const flap=new T.Mesh(new T.ExtrudeGeometry(cover,{depth:.023,bevelEnabled:false}),
        new T.MeshLambertMaterial({color:j>0?black:green}))
      flap.rotation.y=-pi/2
      flap.position.x=k*(j>0?.962:.974)+.012
      f.add(flap)
    }
    // Rectangular sandbox and short run of pipe to the rail.
    f.box(k*.831,1.501,3.319,.362,.259,.464,iron)
    f.cyl(k*.831,1.649,3.319,.112,.112,.044,black,16)
    f.box(k*.831,1.626,3.319,.386,.025,.481,black)
    rivets(m,steel,[[k*1.012,1.479,3.267],[k*1.012,1.479,3.37],
      [k*1.012,1.548,3.319]],'x',.012,k)
    m.turn(k*.831,1.663,3.319,[[.123,-.009],[.127,.007],[.124,.018],
      [.101,.018],[.094,.024],[0,.029]],iron)
    m.pipe([[k*1.078,1.377,2.872],[k*1.095,1.422,2.893],[k*1.095,1.431,3.019],
      [k*1.095,1.421,3.119],[k*1.073,1.366,3.127]],.013,steel)
    f.beam(k*.831,1.334,3.319,k*.79,.487,3.266,.041,iron)
    f.beam(k*.79,.487,3.266,k*.75,.091,2.836,.041,iron)
    // Toolbox in front of the filler, with an overhanging hinged lid.
    f.box(k*.93,2.902,.739,.476,.042,.964,iron)
    f.box(k*1.159,2.834,.739,.037,.125,.05,steel)
    f.box(k*1.184,2.822,.739,.024,.041,.079,brass)
    f.cyl(k*.928,2.587,-.067,.168,.179,.077,iron,20)
    f.cyl(k*.928,2.635,-.067,.183,.183,.025,steel,20)
    for(const j of both)f.box(k*.928,2.662,-.067+.071*j,.019,.054,.019,iron)
    f.box(k*.928,2.691,-.067,.019,.018,.161,iron)
    for(const z of [-2.326,-2.978])grab(f,m,k,1.143,z,1.461,2.482)
    m.pipe([[k*.831,1.492,3.484],[k*.968,1.499,3.475],[k*.996,1.519,3.413],
      [k*.996,1.519,3.246],[k*.962,1.491,3.177],[k*.831,1.492,3.177]],.011,steel)
    for(const y of [2.602,2.787])rivets(m,iron,[-.392,.392].map(z=>[k*1.151,y,.739+z]),'x',.012,k)
    f.cyl(k*1.106,1.928,1.597,.019,.019,1.119,steel,12)
    for(const y of [1.453,2.44])f.cyl(k*1.106,y,1.563,.028,.028,.101,iron,8,0,pi/2)
  }
}

function bunker(f,number,fine){
  f.box(0,1.961,-3.38,2.285,1.175,.821,green)
  // Straight front, with a rolled lip falling out over the rear beam.
  for(const k of both){
    f.box(k*1.119,2.586,-3.403,.058,.225,.857,green)
    if(fine){
      f.cyl(k*1.122,2.769,-3.417,.023,.023,.889,iron,12,0,pi/2)
      for(const z of [-3.842,-3.007])f.box(k*1.122,2.682,z,.038,.21,.044,iron)
      for(let i=0;i<9;i++)for(const z of [-3.721,-3.035])f.cyl(k*1.15,1.486+i*.13,z,.011,.011,.016,iron,8,pi/2)
    }
  }
  f.box(0,2.588,-3.811,2.313,.198,.054,green,0,0,-.443)
  f.box(0,2.693,-3.423,2.363,.035,.914,iron)
  f.cyl(0,2.769,-3.848,.023,.023,2.258,iron,12,pi/2)
  if(!fine)return
  bunkerCoal(f,0,2.717,-3.431,2.052,.639,.193)
  numberPlate(placed(f,0,-3.792,pi,2.411),number,.574,.252)
  f.box(0,2.769,-3.871,.04,.166,.041,black)
  // Feed tray, sliding shutter and shovel at the fireman's hand.
  f.box(0,1.851,-2.935,.593,.689,.076,black)
  f.box(0,2.121,-2.883,.673,.283,.031,iron)
  f.box(0,1.524,-2.833,.749,.041,.263,steel)
  for(const k of both)f.box(k*.331,1.878,-2.856,.053,.763,.038,steel)
  for(let i=-3;i<=3;i++)f.box(i*.083,1.572,-2.84,.127,.124,.122,iron,i*.43,0,.13*i)
  f.box(.537,1.642,-2.878,.229,.322,.046,iron)
  f.beam(.538,1.761,-2.832,.731,2.412,-2.849,.039,wood)
  f.box(.732,2.419,-2.849,.173,.036,.036,wood,0,-.26)
}

function plate(f,outline,holes,x,yaw,z,depth){
  for(const [u,v,r] of holes){
    const bore=new T.Path()
    bore.absarc(u,v,r,0,2*pi,true)
    outline.holes.push(bore)
    if(!yaw)continue
    const rim=new T.Mesh(new T.TorusGeometry(r,.016,8,36),new T.MeshPhongMaterial({color:brass,specular:'#d8c188',shininess:32}))
    rim.rotation.y=yaw
    rim.position.set(x+u*Math.cos(yaw),v,z-u*Math.sin(yaw))
    f.add(rim)
  }
  const sheet=new T.Mesh(new T.ExtrudeGeometry(outline,{depth,bevelEnabled:false,curveSegments:16}),
    new T.MeshLambertMaterial({color:green}))
  sheet.rotation.y=yaw
  sheet.position.set(x-depth*Math.sin(yaw)/2,0,z-depth*Math.cos(yaw)/2)
  f.add(sheet)
}

function shelter(f,fine,m){
  // The cab projects just far enough to shield the driver. There is open
  // sky above the footboard behind him, all the way across to the bunker.
  const front=new T.Shape()
  front.moveTo(-1.123,2.513)
  front.lineTo(1.123,2.513)
  front.lineTo(1.123,3.373)
  front.quadraticCurveTo(0,3.736,-1.123,3.373)
  front.closePath()
  if(fine)plate(f,front,[[-.849,3.039,.207],[.849,3.039,.207]],0,0,-1.548,.026)
  else f.box(0,2.967,-1.548,2.247,.913,.033,green)
  for(const k of both){
    const side=new T.Shape()
    side.moveTo(-1.534,2.522)
    side.lineTo(-1.534,3.377)
    side.lineTo(-2.634,3.377)
    side.lineTo(-2.634,3.313)
    side.bezierCurveTo(-2.174,3.304,-2.174,2.674,-2.508,2.606)
    side.lineTo(-2.508,2.522)
    side.closePath()
    if(fine)plate(f,side,[[-1.924,3.023,.119]],k*1.109,-pi/2,0,.024)
    else f.box(k*1.109,2.972,-1.971,.041,.851,.829,green)
  }
  for(let i=-6;i<=6;i++){
    const x=.184*i,y=3.571-.147*x*x
    f.box(x,y,-2.108,.192+.009*x*x,.049,1.319,black,0,-Math.atan(.294*x))
    if(!fine)continue
    f.box(x,y-.039,-2.098,.183+.009*x*x,.039,1.206,'#ab9067',0,-Math.atan(.294*x))
    for(const z of [-1.555,-2.629])f.box(x,y-.072,z,.201,.061,.039,green,0,-Math.atan(.294*x))
  }
  if(!fine)return
  for(let i=-7;i<=7;i++){
    f.box(.141*i,deck+.015,-2.269,.137,.03,1.362,i%2?wood:'#624735')
    for(const z of [-1.969,-2.669])f.cyl(.141*i,floor+.003,z,.011,.011,.006,iron,8)
  }
  for(const k of both){
    spectacle(f,m,k*.849,3.039,-1.548,.207,1)
    for(const x of [.613,1.071]){
      for(let i=0;i<11;i++){
        const y=2.584+.074*i
        f.cyl(k*x,y,-1.57,.01,.01,.015,iron,8,0,pi/2)
      }
    }
    m.pipe([[k*1.064,3.371,-2.538],[k*1.064,3.349,-2.382],[k*1.064,3.24,-2.283],
      [k*1.064,2.762,-2.254],[k*1.064,2.604,-2.442],[k*1.064,2.493,-2.458]],.013,black)
    m.pipe([[k*.647,2.558,-1.569],[k*.687,2.603,-1.691],[k*.906,2.603,-1.685],
      [k*.983,2.558,-1.569]],.012,steel)
    f.cyl(1.162*k,3.407,-2.108,.03,.03,1.34,iron,12,0,pi/2)
    for(const z of [-1.479,-2.671])f.box(k*.37,3.571,z,.028,.101,.044,iron)
    f.cyl(k*.37,3.624,-2.075,.016,.016,1.227,steel,10,0,pi/2)
  }
  crew(f,'armstrong',-.866,floor,-2.037)
}

function controls(f,m){
  // Round-topped backhead, gauge columns with cocks, and quadrant.
  f.box(0,1.927,-1.619,1.292,1.042,.209,black)
  f.cyl(0,2.182,-1.636,.639,.639,.206,iron,32,0,pi/2)
  regulator(f,m,2.474,-1.913,[-.605,2.284,-1.971])
  gauge(f,-.352,2.976,.129,200,146,-1.785)
  gauge(f,.351,2.944,.105,30,21,-1.785)
  for(const k of both){
    // Caulked seam follows the curve over the firebox. Inner feed
    // from the screw-down valves curves back through the running plate.
    const x=k*.418
    for(const d of [.607,.627]){
      const points=[]
      for(let i=0;i<=15;i++){
        const a=i*pi/30
        points.push([k*d*Math.cos(a),2.182+d*Math.sin(a),-1.741])
      }
      m.pipe([[k*d,1.411,-1.741],...points],.009,black)
    }
    const bolts=[]
    for(let i=0;i<8;i++)bolts.push([k*.581,1.501+.099*i,-1.741])
    for(let i=1;i<11;i++){
      const a=i*pi/21
      bolts.push([k*.58*Math.cos(a),2.182+.58*Math.sin(a),-1.741])
    }
    for(const [u,v,w] of bolts){
      f.cyl(u,v,w,.022,.022,.032,black,6,0,pi/2)
      f.cyl(u,v,w-.017,.011,.011,.01,iron,12,0,pi/2)
    }
    gaugeGlass(f,m,x,2.535,-1.916,.348,k)
    instrumentPipes(f,m,k,.352*k,k<0?2.853:2.844,-1.717,2.534)
    m.pipe([[x,2.363,-1.812],[x,2.159,-1.812],[.439*k,2.111,-1.812],
      [.506*k,2.072,-1.812],[.534*k,2.017,-1.812],[.534*k,1.339,-1.812]],.018,copper)
    for(const y of [1.624,1.834,2.027])cock(f,m,k*.534,y,-1.928,-k*.35)
    // Horizontal header high above the spectacle glasses. Each valve
    // has its own stem and trickle pipe to the opposite corner below.
    cock(f,m,k*.237,3.29,-1.805,-k*.91)
    valve(f,m,k*.237,3.29,-1.862,.077)
    m.pipe([[k*.237,3.364,-1.561],[k*.237,3.329,-1.691],
      [k*.237,2.882,-1.686],[k*.193,2.772,-1.687],[k*.193,2.708,-1.747],
      [k*.193,2.682,-1.791]],.017,copper)
    for(const y of [2.857,3.202,3.246])f.cyl(k*.237,y,-1.69,.028,.028,.033,brass,6)
    m.pipe([[k*.607,1.33,-1.877],[k*.607,1.872,-1.877],
      [k*.591,1.971,-1.877],[k*.497,2.109,-1.894],[k*.412,2.131,-1.78]],.031,copper)
    for(const y of [1.482,1.603,1.927]){
      m.turn(k*.607,y,-1.877,[[.031,-.061],[.04,-.044],[.046,-.018],
        [.046,.023],[.041,.043],[.031,.051]],brass)
      f.cyl(k*.607,y+.04,-1.877,.048,.048,.033,brass,6)
    }
    cock(f,m,k*.607,1.603,-1.977,0,false)
    valve(f,m,k*.607,1.603,-2.022)
    m.pipe([[k*.538,3.268,-1.562],[k*.51,3.395,-1.596],[k*.341,3.411,-1.618],
      [k*.124,3.447,-1.619],[k*.126,3.465,-1.558]],.009,steel)
  }
  m.turn(0,3.29,-1.65,[[.024,-.29],[.032,-.234],[.032,.234],[.024,.29]],copper,'x')
  // Driver's reversing lever in a toothed quadrant at the right side.
  f.box(-.824,1.708,-1.689,.091,.568,.127,iron)
  for(let i=-6;i<=6;i++){
    const a=.073*i
    f.box(-.824,1.649+.417*Math.cos(a),-1.711+.417*Math.sin(a),.062,.046,.027,steel,0,0,a)
  }
  f.beam(-.824,1.649,-1.711,-.824,2.353,-1.789,.036,red)
  f.cyl(-.824,2.391,-1.794,.026,.026,.154,wood,10)
  return firebox(f,.684,floor-1.5)
}

// Hinged safety bars rather than the full gates of the Churchward tank.
function gates(group){
  const leaves=both.map(k=>{
    const leaf=part(group,f=>{
      f.cyl(0,2.314,.274,.019,.019,.552,steel,12,0,pi/2)
      f.cyl(0,2.314,0,.031,.031,.109,iron,12)
      f.box(0,2.314,-.034,.039,.046,.094,iron)
      f.box(0,2.303,.539,.069,.043,.081,brass)
    })
    leaf.position.set(k*1.199,0,-2.926)
    return leaf
  })
  return t=>leaves.forEach((leaf,i)=>{leaf.rotation.y=-both[i]*t*pi/2})
}

export function branchTank(number,distant){
  const group=new T.Group(),fine=!distant
  let fire
  part(group,f=>{
    const m=metalwork(f)
    runningPlate(f,fine,m)
    boiler(f,fine,m)
    tanks(f,number,fine,m)
    bunker(f,number,fine)
    shelter(f,fine,m)
    if(fine){fire=controls(f,m);m.finish()}
    else axles.forEach((z,i)=>{
      const radius=i?r:pony
      f.cyl(0,radius,z,radius,radius,1.623,iron,16,pi/2)
      if(i===1)for(const k of both)f.box(k*.88,.648,1.244,.083,.104,2.37,steel)
    })
  })
  const steam=exhaust(group,stack,3.784,r,fine?24:6)
  const tank={group,axles,exhaustStride:pi*r/2,cab:{x:.839,z:-2.418,floor,free}}
  if(distant)return {...tank,update:steam}
  const roll=axleMotion(group),signal=lamp(group,'#ffe9ac')
  function update(distance,speed,dt,leading){
    roll(distance)
    steam(distance,speed,dt)
    fire.update(dt)
    if(leading)signal.position.set(0,2.824,3.467)
    else signal.position.set(0,2.811,-3.876)
    signal.rotation.y=leading?0:pi
  }
  return {...tank,gate:gates(group),update}
}
