import * as T from 'three'
import {placed,retain} from '../core/placement.js'
import {inscription} from '../architecture/ornament/sculpture.js'
import {metalwork} from './metalwork.js'
import {plate,rivets,saddle,safety,smokebox} from './boilerShop.js'
import {gaugeGlass,regulator,spectacle,valve} from './cabFittings.js'
import {brake,bunkerCoal,drawgear,wheels} from './runningGear.js'
import {railHead} from './line.js'

// Oxford goods road, c.1912. Warwickshire Railways gwrbsh55 (No. 2309
// at Snow Hill, April 1914) for the swept cab, dome, steps and coal
// fenders, gwrls818 (c.1908) for the front spectacles. Tender pairing,
// allocation, overhangs and cab controls inferred. Keep both ends on
// the existing yard plan. X runs forward, heights from rail level.
const pi=Math.PI,both=[-1,1],black='#242528',green='#234632',iron='#414143',
  brass='#cf9d4e',red='#9f3528',steel='#aaa69b',copper='#b87242'
const deck=1.32,r=.7874,axles=[-2.2254,.2892,2.499]

function bufferBeam(end){
  end.box(0,1.077,-.064,2.442,.401,.128,red)
  drawgear(end,.323,red)
  for(const k of both){
    const x=k*.87
    end.box(x,1.35,-.061,.036,.202,.032,iron)
  }
}

function steps(f,x,k){
  f.box(x,.826,1.052*k,.471,.908,.035,black)
  for(const y of [.363,.764]){
    f.box(x,y,1.125*k,.506,.037,.204,iron)
    for(const j of both)f.box(x+j*.239,y+.047,k*1.125,.023,.081,.203,black)
    for(let i=0;i<4;i++)f.box(x,y+.021,k*(1.069+i*.038),.451,.01,.013,steel)
  }
}

function machinery(f,g,m){
  for(const x of axles){
    wheels(placed(f,x,0,pi/2,r),r,.254)
    // An open 16-spoke wheel. The splashers take the upper quarter
    // above the deck, with the saddle and cab cut to fit over them.
    const sweep=Math.acos((deck-r)/.876)
    const profile=new T.Shape()
    profile.absarc(x,r,.876,pi/2-sweep,pi/2+sweep)
    profile.closePath()
    const shape=new T.ExtrudeGeometry(profile,{depth:.273,bevelEnabled:false})
    for(const k of both){
      const cover=new T.Mesh(shape,new T.MeshLambertMaterial({color:green}))
      cover.position.z=k*.809-.1365
      cover.castShadow=cover.receiveShadow=true
      f.add(cover)
      for(let i=-9;i<=9;i++){
        const a=i*sweep/9
        f.box(x+.876*Math.sin(a),r+.876*Math.cos(a),k*.81,.098,.023,.29,black,0,-a)
      }
      brake(g,m,-k,x,r)
      m.surface(28,4,iron,(i,j)=>{
        const a=sweep*(i/14-1)
        const [v,d,c]=[[.877,.122,.57],[.887,.138],[.892,.147,1.23],[.881,.154],[.853,.155,.6]][j]
        return [-k*(.809+d),r+v*Math.cos(a),x+v*Math.sin(a),c]
      })
    }
  }
  for(const k of both){
    f.box(0,.819,k*.582,7.391,.887,.078,black)
    f.box(0,1.211,k*1.114,7.426,.157,.036,iron)
    // Match the quartering of wheels() after rotation into station axes.
    const y=r+(k<0?.254:0),dx=k>0?.254:0
    f.box(.1368+dx,y,k*.928,4.7244,.084,.074,steel)
    f.box(.1368+dx,y,k*.968,4.552,.041,.011,iron)
    f.box(.164,.271,k*.641,5.772,.055,.047,iron)
    rivets(m,iron,Array.from({length:55},(_,i)=>[-k*1.132,1.242,-3.684+.136*i]),'x',.013,-k)
    for(const x of [-.836,1.405]){
      f.box(x,1.411,k*.874,.325,.187,.316,black)
      f.cyl(x,1.517,k*.874,.107,.121,.039,iron,16)
      m.pipe([[-k*.827,1.365,x],[-k*.821,1.147,x+.067],[-k*.78,.512,x+.098],
        [-k*.76,.099,x+.406]],.014,iron)
    }
    for(const x of axles){
      f.box(x+dx,y+.102,k*.941,.082,.044,.09,iron)
      f.cyl(x+dx,y+.142,k*.941,.026,.026,.034,brass,6)
    }
    for(const x of axles){
      f.cyl(x+dx,y,k*.933,.109,.109,.194,steel,16,0,pi/2)
      f.cyl(x+dx,y,k*1.046,.063,.063,.039,brass,12,0,pi/2)
      f.cyl(x+dx,y,k*1.079,.041,.041,.033,iron,6,0,pi/2)
    }
    f.box(1.411,.713,k*1.103,.288,.033,.267,iron)
    f.box(1.411,.985,k*1.014,.266,.573,.043,black)
    f.beam(3.469,.816,.75*k,3.571,.119,.75*k,.081,iron)
    steps(f,-3.407,k)
  }
  f.box(0,deck-.035,0,7.54,.07,2.337,black)
  bufferBeam(placed(f,3.78,0,pi/2,0))
  for(const k of both){
    f.cyl(3.239,.788,k*.281,.238,.238,.831,iron,20,pi/2)
    f.cyl(3.677,.788,k*.281,.189,.189,.066,black,16,pi/2)
    m.pipe([[-k*.379,.699,3.501],[-k*.482,.534,3.386],
      [-k*.471,.411,3.481],[-k*.473,.338,3.614]],.029,copper)
  }
}

function boiler(f,g,m){
  const h=2.091
  f.cyl(.104,h,0,.686,.686,4.359,green,32,pi/2)
  f.cyl(-1.283,h+.055,0,.707,.707,1.631,green,32,pi/2)
  f.box(-1.283,1.704,0,1.631,.815,1.312,green)
  for(const x of [-.469,.269,1.651,2.249])f.cyl(x,h,0,.694,.694,.044,black,32,pi/2)
  f.box(2.792,1.588,0,1.103,.569,1.133,iron)
  f.cyl(2.8,h,0,.723,.723,1.135,black,32,pi/2)
  smokebox(g,m,3.368,h,.723,1)
  f.box(3.335,2.842,0,.046,.248,.042,black)
  rivets(m,iron,Array.from({length:42},(_,i)=>{
    const a=i*pi/21
    return [.676*Math.sin(a),h+.676*Math.cos(a),3.39]
  }),'z',.015)
  for(const k of both){
    m.pipe([[-k*.767,h+.214,-2.071],[-k*.767,h+.214,2.072],
      [-k*.82,h+.214,2.341],[-k*.82,h+.214,3.251]],.015,steel)
    for(const x of [-1.964,-1.211,-.331,1.067,2.354,3.157]){
      const span=x>2?.82:.767
      f.cyl(x,h+.214,k*(span-.089),.015,.015,.199,iron,10,0,pi/2)
      f.ball(x,h+.214,k*span,.027,.027,.027,steel)
    }
    m.pipe([[-k*.53,1.144,1.998],[-k*.53,1.555,1.998],
      [-k*.646,1.736,1.998],[-k*.655,1.819,1.946],
      [-k*.655,1.819,.103],[-k*.608,1.781,-.044]],.027,copper)
    for(const x of [1.914,.18]){
      f.cyl(x,1.819,k*.655,.043,.043,.087,brass,6,pi/2)
      f.cyl(x+.069,1.819,k*.655,.033,.033,.042,iron,10,pi/2)
    }
    m.pipe([[-k*.446,1.535,1.91],[-k*.618,1.737,1.893],[-k*.635,1.788,1.809],
      [-k*.636,1.797,.571],[-k*.626,1.787,.39],[-k*.556,1.761,.33]],.016,iron)
    m.pipe([[-k*.569,1.77,-1.661],[-k*.646,1.837,-1.493],
      [-k*.714,1.841,-.872],[-k*.71,1.829,-.809],[-k*.567,1.633,-.782]],.014,steel)
    f.box(3.432,1.468,k*.853,.431,.273,.354,black)
    f.box(3.432,1.616,k*.853,.449,.035,.387,iron)
    f.cyl(3.432,1.66,k*.853,.073,.073,.063,iron,12)
    f.cyl(-1.946,3.209,k*.071,.021,.021,.757,brass,10)
    f.cyl(-1.946,3.583,k*.071,.042,.042,.129+k*.041,brass,10)
  }
  saddle(m,2.836,h,.723,[[.411,-.018,.48],[.394,.009],[.322,.017],
    [.263,.033],[.239,.057],[.217,.124],[.209,.216],[.226,.855],
    [.231,.874],[.253,.891],[.286,.904],[.286,.918]],black)
  m.turn(0,3.722,2.836,[[.25,-.029],[.264,-.021],[.286,-.013],[.297,.012],
    [.298,.031],[.286,.043],[.238,.041],[.202,.041]],copper,'y',40)
  m.turn(0,3.722,2.836,[[.271,.044],[.295,.048],[.303,.065],[.296,.081],
    [.221,.085],[.191,.083],[.18,.076],[.18,-.093,.46],[0,-.119,.27]],black,'y',40)
  saddle(m,.918,h,.686,[[.47,-.018,.54],[.464,.009],[.447,.017],
    [.405,.032],[.377,.059],[.355,.097],[.346,.164],[.346,.471],
    [.344,.535],[.331,.603],[.304,.667],[.261,.723],[.197,.767],
    [.121,.791],[.056,.799],[0,.8]],green)
  m.turn(0,3.576,.918,[[.047,-.007],[.049,.009],[.041,.013],
    [.023,.021],[.023,.051],[0,.051]],brass)
  safety(m,-.966,h+.055,.707)
}

function cab(f,g,m){
  const face=new T.Shape()
  face.moveTo(-1.115,1.318)
  face.lineTo(1.115,1.318)
  face.lineTo(1.115,3.332)
  face.quadraticCurveTo(0,3.619,-1.115,3.332)
  face.closePath()
  const paint=new T.MeshLambertMaterial({color:green})
  const side=new T.Shape()
  side.moveTo(-3.632,deck)
  side.lineTo(-2.066,deck)
  side.lineTo(-2.066,3.331)
  side.lineTo(-2.771,3.331)
  side.lineTo(-2.771,2.959)
  side.bezierCurveTo(-2.77,2.298,-3.228,2.154,-3.632,2.154)
  side.closePath()
  const sheet=new T.ExtrudeGeometry(side,{depth:.037,bevelEnabled:false})
  for(const k of both){
    const hole=new T.Path()
    hole.absarc(k*.823,3.036,.216,0,2*pi,true)
    face.holes.push(hole)
    spectacle(g,m,k*.823,3.036,-2.093,.216,1)
    const cover=new T.Mesh(sheet,paint)
    cover.position.z=k*1.102-.0185
    f.add(cover)
    plate(placed(f,-2.882,k*1.119,k>0?0:pi,1.861),'2309')
    m.pipe([[-k*1.125,2.156,-3.634],[-k*1.125,2.188,-3.237],
      [-k*1.125,2.291,-2.996],[-k*1.125,2.517,-2.831],
      [-k*1.125,2.967,-2.774],[-k*1.125,3.335,-2.774]],.014,iron)
    rivets(m,'#32553d',Array.from({length:23},(_,i)=>[-k*1.122,1.422+i*.08,-2.115]),'x',.013,-k)
    f.box(-2.121,2.34,k*1.122,.042,1.978,.012,green)
    f.box(-2.852,1.365,k*1.122,1.533,.051,.012,green)
    f.cyl(-3.627,1.748,k*1.183,.018,.018,.793,steel,10)
    for(const y of [1.398,2.12])f.cyl(-3.627,y,k*1.134,.021,.021,.112,iron,8,0,pi/2)
    gaugeGlass(g,m,k*.389,2.437,-2.409,.318,k)
    valve(g,m,k*.483,1.772,-2.514)
    m.pipe([[k*.483,1.319,-2.29],[k*.483,2.721,-2.29],[k*.421,2.815,-2.29],
      [k*.421,2.921,-2.29]],.021,copper)
    for(const y of [1.772,2.411,2.831]){
      f.cyl(-2.354,y,k*.483,.041,.041,.161,brass,10,pi/2)
      f.box(-2.452,y,k*.483,.032,.024,.164,steel,0,0,.336*k)
    }
    f.cyl(-2.288,2.973,k*.432,.122,.122,.221,brass,20,pi/2)
    f.cyl(-2.403,2.973,k*.432,.103,.103,.014,'#eee1b9',20,pi/2)
    f.box(-2.413,2.992,k*.395,.011,.009,.087,black,0,0,k*.474)
  }
  const screen=new T.Mesh(new T.ExtrudeGeometry(face,{depth:.031,bevelEnabled:false}),paint)
  screen.rotation.y=pi/2
  screen.position.x=-2.088
  f.add(screen)
  f.box(-2.168,2.051,0,.144,1.421,1.338,black)
  f.box(-2.268,1.751,0,.094,.398,.611,iron)
  f.box(-2.327,1.727,0,.069,.187,.494,black)
  f.box(-2.392,1.596,0,.235,.048,.681,iron)
  regulator(g,m,2.473,-2.407,[-.577,2.289,-2.476])
  for(let i=-6;i<=6;i++){
    const z=.184*i
    f.box(-2.864,3.498-.121*z*z,z,1.735,.059,.191+.007*z*z,black,0,0,.24*z)
    f.box(-2.88,3.459-.121*z*z,z,1.633,.024,.186+.007*z*z,'#ad916d',0,0,.24*z)
    f.box(-3.029,1.342,z*.906,1.478,.039,.162,'#634830')
  }
}

// GWR.org.uk/no-tenders.html, light springs and 6'6" + 6'6" centres
// on the 2500-gallon tender. The late combined filler sits behind the
// coal plate, leaving a narrow strip around it for the foot of the ladder.
function tender(f){
  const m=metalwork(f)
  f.box(0,1.203,0,4.933,.136,2.337,black)
  f.box(0,1.689,0,4.539,.891,2.138,green)
  f.box(0,2.155,0,4.596,.052,2.194,iron)
  f.box(.218,2.389,0,3.03,.443,1.967,black)
  bufferBeam(placed(f,-2.512,0,-pi/2,0))
  // The rail swells in both directions as it meets the rounded tank
  // top, before dying into the little toolboxes behind the crew.
  const crest=[[-2.214,2.14],[-1.847,2.158],[-1.581,2.214],[-1.457,2.32],
    [-1.371,2.622],[-1.321,2.668],[1.653,2.668],[1.716,2.626],[1.772,2.378],
    [1.837,2.279],[2.043,2.234],[2.186,2.144]]
  const shape=new T.Shape()
  shape.moveTo(-2.214,2.128)
  for(const point of crest)shape.lineTo(...point)
  shape.lineTo(2.186,2.128)
  shape.closePath()
  const sheet=new T.ExtrudeGeometry(shape,{depth:.037,bevelEnabled:false})
  for(const k of both){
    const panel=new T.Mesh(sheet,new T.MeshLambertMaterial({color:green}))
    panel.position.z=k*1.079-.019
    f.add(panel)
    m.pipe(crest.map(([x,y])=>[x,y,k*1.085]),.017,steel)
    m.surface(20,5,green,(i,j)=>{
      const [y,d,c]=[[2.013,1.067,.67],[2.071,1.074],[2.117,1.099],[2.134,1.117],
        [2.152,1.124],[2.166,1.125,.68]][j]
      return [4.539*(i/20-.5),y,k*d,c]
    })
    f.box(0,1.084,k*.965,4.736,.194,.064,iron)
    f.box(0,1.334,k*1.071,4.537,.059,.016,green)
    const seams=[]
    for(let i=0;i<61;i++)for(const y of [1.334,2.039])seams.push([-.074*(i-30),y,k*1.075])
    for(const x of [-2.161,2.172]){
      f.box(x,1.68,k*1.068,.026,.731,.016,green)
      for(let i=0;i<9;i++)seams.push([x,1.401+.071*i,k*1.076])
    }
    rivets(m,'#38573f',seams,'z',.013,k)
    for(const y of [2.255,2.616])rivets(m,'#38573f',Array.from({length:28},(_,i)=>[-1.302+.11*i,y,1.098*k]),'z',.012,k)
    // Hand-painted lettering with a small central garter. Strokes are
    // estimated from the surviving partial word on the shadowed tender.
    const side=placed(f,0,0,k>0?0:pi,0),gold='#d8af61'
    for(const [x,text] of [[-.673,'GREAT'],[.886,'WESTERN']]){
      inscription(side,{text,x:x+.009,y:1.607,z:1.074,height:.171,advance:1.168,colour:black})
      inscription(side,{text,x,y:1.615,z:1.081,height:.171,advance:1.168,colour:gold})
    }
    m.turn(0,1.703,1.07*k,[[.149,0],[.147,.007*k],[.127,.007*k],
      [.122,.004*k]],gold,'z',36)
    for(const j of both){
      side.cyl(.039*j,1.706,1.075,.05,.05,.013,gold,16,0,pi/2)
      side.cyl(.039*j,1.706,1.08,.038,.038,.013,j>0?'#80402b':'#35433d',16,0,pi/2)
      side.box(.039*j,1.707,1.088,.045,.009,.011,gold,0,.403*j)
    }
    side.box(0,1.554,1.083,.043,.085,.012,gold,0,-.304)
    for(const y of [1.373,2.116]){
      f.cyl(2.306,y,k*1.089,.028,.028,.09,iron,12,0,pi/2)
      f.cyl(2.244,y,k*1.069,.022,.022,.14,iron,12,pi/2)
    }
    f.cyl(2.306,1.781,k*1.112,.017,.017,.955,steel,10)
    f.box(2.196,1.611,k*.807,.365,.66,.376,iron)
    f.box(2.196,1.953,k*.807,.384,.036,.397,black)
    f.box(2.379,1.844,k*.807,.034,.119,.069,brass)
    m.pipe([[2.168,1.962,k*.729],[2.173,2.02,k*.746],
      [2.173,2.02,k*.894],[2.168,1.962,k*.907]],.011,steel)
    f.box(1.783,2.412,k*.506,.04,.421,1.01,iron)
    for(let i=0;i<8;i++)f.cyl(-2.275,1.373+.094*i,k*1.004,.014,.014,.02,iron,8,pi/2)
    steps(f,2.227,k)
    f.cyl(-2.376,1.941,k*.212,.024,.024,1.398,iron,12)
    for(const y of [1.291,2.131])f.cyl(-2.32,y,k*.212,.017,.017,.174,iron,8,pi/2)
  }
  for(let i=0;i<5;i++)f.cyl(-2.376,1.42+.246*i,0,.015,.015,.437,steel,10,0,pi/2)
  for(const x of [-1.9812,0,1.9812]){
    wheels(placed(f,x,0,pi/2,.6096),.6096,0,6)
    for(const k of both){
      f.box(x,.682,k*.933,.367,.586,.094,black)
      f.box(x,.609,k*1.008,.298,.262,.093,iron)
      f.box(x,.609,k*1.069,.244,.211,.044,black)
      f.box(x,.753,k*1.052,.322,.039,.135,steel)
      f.box(x,.917,k*1.032,.087,.164,.086,iron)
      m.turn(x,.594,k*1.084,[[.074,0],[.066,.017*k],[.058,.023*k],
        [.056,.045*k],[.043,.053*k],[0,.053*k]],iron,'z',16)
      for(const j of both)for(const y of [.529,.684])f.cyl(x+j*.092,y,k*1.092,.017,.017,.02,steel,6,0,pi/2)
      for(const j of both){
        for(let i=0;i<4;i++){
          const span=.449-.059*i
          f.beam(x,.888-i*.028,k*1.032,x+span*j,.888-i*.028+.192*span,k*1.032,.035,black)
        }
        f.cyl(x+j*.448,1.047,k*1.032,.023,.023,.218,iron,8)
        f.beam(x+.589,1.154,k*.754+j*.074,x+.657,.331,k*.754+j*.074,.029,iron)
      }
      f.box(x+.641,.606,k*.754,.059,.231,.126,black)
    }
  }
  f.box(-1.856,2.332,0,.631,.178,.597,black)
  f.cyl(-1.552,2.332,0,.299,.299,.178,black,20)
  f.cyl(-1.934,2.463,0,.189,.189,.097,iron,20)
  f.box(-1.934,2.532,0,.039,.039,.352,steel)
  m.turn(-1.934,2.467,0,[[.209,-.041],[.214,.022],[.207,.048],
    [.194,.056],[.184,.056],[.182,.051],[.049,.051]],black)
  for(const k of both){
    m.pipe([[-2.376,2.628,k*.212],[-2.372,2.678,k*.212],[-2.312,2.715,k*.212],
      [-2.213,2.709,k*.212],[-2.185,2.653,k*.212],[-2.181,2.186,k*.212]],.021,iron)
  }
  m.finish()
  bunkerCoal(f,.218,2.603,0,3.029,1.955,.541)
}

export function locomotive(frame){
  const f=retain(placed(frame,0,0,0,railHead),'dean-goods')
  const g=placed(f,0,0,pi/2,0),m=metalwork(g)
  machinery(f,g,m)
  boiler(f,g,m)
  cab(f,g,m)
  m.finish()
  f.box(-3.98,1.319,0,.671,.038,1.963,iron)
  f.box(-3.98,.968,0,.69,.164,.253,black)
  tender(placed(f,-6.642,0,0,0))
  frame.block(0,0,7.54,2.43)
  frame.block(-6.87,0,4.74,2.51)
}
