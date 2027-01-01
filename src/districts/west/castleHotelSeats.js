// Castle Hotel, 1907. The window tables and the smaller table on
// the way to the lodging wing are inferred. Seat centres and finished
// height are shared with the appointments in town/castle_hotel.rs.
import {face,pi,sides} from '../../architecture/range.js'
import {placed} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {revolve,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {china} from '../../architecture/shopVessels.js'
import {brass,black,old,steel,ebony,nut,pipe,turned,finish} from '../north/lambCabinet.js'

const beech=material('wood','#864729'),hide=material('paint','#35554b')
const glaze=material('paint','#efe1bd'),green=material('paint','#295749')
const biscuit=material('paint','#c88848'),tea=material('paint','#a35924')
const range=95

// One bent length rises from the rear feet to form the top rail.
// Fit a smaller bow between the heels. Carry both ends forward to
// the seat ring so the opening widens as the back inclines.
function chair(p){
  p.obstacle(0,-.268,.382,.026)
  const bow=(r,h,z,H,Z)=>samples(22,t=>[r*Math.cos(pi*t),h+H*Math.sin(pi*t),z-Z*Math.sin(pi*t)])
  const leg=k=>[[.161*k,.009,-.261],[.149*k,.19,-.194],[.135*k,.348,-.158],
    [.132*k,.412,-.152],[.151*k,.505,-.171],[.172*k,.655,-.198]]
  pipe(p,[...leg(1),...bow(.179,.785,-.22,.147,.052),...leg(-1).reverse()],.017,beech,[0,0,1])
  pipe(p,[[.073,.416,-.185],[.064,.605,-.213],...bow(.101,.757,-.231,.092,.022),
    [-.064,.605,-.213],[-.073,.416,-.185]],.012,nut,[0,0,1])
  for(const k of sides){
    pipe(p,[[.176*k,.012,.194],[.159*k,.106,.162],[.144*k,.247,.143],
      [.139*k,.421,.129]],.016,beech,[0,0,1])
    for(const z of [-.261,.194]){
      const x=(z<0?.161:.176)*k
      p.cyl(x,.008,z,.0175,.017,.016,old,12)
    }
    pipe(p,[[.132*k,.416,.14],[.202*k,.467,.112],[.22*k,.536,.034],
      [.216*k,.565,-.059],[.161*k,.608,-.189]],.012,nut,[0,1,0])
    p.ball(.176*k,.608,-.191,.006,.006,.006,brass)
  }
  sweep(p,finish(nut),samples(36,t=>[.205*Math.sin(2*pi*t),.213,-.021+.228*Math.cos(2*pi*t)],true),
    [[-.009,-.012],[.009,-.012],[.009,.012],[-.009,.012]],{closed:true,loop:true,range})
  turned(p,0,.385,0,beech,[[0,.19],[.007,.212],[.012,.213],[.038,.211],
    [.044,.217],[.05,.216],[.054,.207]],36)
  turned(p,0,.439,0,hide,[[0,.203],[.008,.204],[.016,.192],[.02,.159]],36)
  for(let j=0;j<32;j++){
    const a=j*pi/16
    p.ball(.197*Math.cos(a),.451,.197*Math.sin(a),.0035,.0025,.0035,old)
  }
}

// Fluted cast stem and a pierced bracket over each claw. A smaller
// diameter at the rear leaves the passage along the counter clear.
function table(p,r){
  p.obstacle(0,0,r*2,r*2)
  for(let j=0;j<4;j++){
    const q=face(p,0,0,pi/4+j*pi/2)
    const foot=r*.78
    pipe(q,[[0,.266,.024],[0,.202,.087],[0,.162,foot*.73],[0,.123,foot*.91],
      [0,.037,foot]],.021,black,[1,0,0])
    pipe(q,[[0,.124,.038],[0,.092,foot*.51],[0,.102,foot*.75],[0,.145,foot*.78]],
      .009,black,[1,0,0])
    q.ball(0,.026,foot,.029,.027,.039,black)
    q.cyl(0,.006,foot,.027,.034,.012,old,16)
    q.beam(0,.559,.025,0,.704,r*.68,.031,black)
    q.box(0,.683,r*.373,.036,.035,r*.721,black)
  }
  revolve(p,finish(black),[[.06,.019],[.086,.056],[.124,.058],[.135,.048],[.198,.046],
    [.22,.063],[.251,.047],[.28,.038],[.488,.035],[.513,.043],[.523,.041],
    [.551,.061],[.582,.044],[.612,.047],[.677,.095]],{steps:48,caps:true,range,
    radius:(r,a,y)=>y===.28||y===.488?r-.003*(1+Math.cos(12*a)):r})
  for(const y of [.219,.549])p.cyl(0,y,0,.063,.063,.005,old,24)
  turned(p,0,.697,0,ebony,[[0,r-.049],[.016,r-.042],[.02,r-.024],[.024,r-.024]],48)
  turned(p,0,.719,0,nut,[[0,r-.022],[.005,r-.011],[.014,r-.006],[.017,r],
    [.029,r],[.036,r-.004],[.04,r-.013]],48)
  p.cyl(0,.743,0,r+.0006,r+.0006,.003,old,48)
  return placed(p,0,0,0,.759)
}

function cup(p,full){
  turned(p,0,0,0,glaze,[[0,.033],[.005,.037],[.012,.062],[.019,.074],[.021,.074],
    [.017,.06],[.009,.038],[.01,.027]],24)
  turned(p,0,.009,0,glaze,[[0,.022],[.007,.023],[.023,.04],[.062,.048],[.07,.047],
    [.07,.044],[.063,.045],[.024,.037],[.011,.021]],24)
  for(const h of [.068,.074])revolve(p,finish(green),[[h,.0483],[h+.002,.0483]],{steps:24,range})
  pipe(p,[[.044,.068,0],[.062,.073,0],[.073,.067,0],[.069,.048,0],
    [.054,.038,0],[.038,.034,0]],.004,glaze,[0,0,1])
  if(full)p.cyl(0,.057,0,.041,.041,.002,tea,24)
  p.ball(-.04,.018,.042,.011,.003,.017,steel)
  p.beam(-.04,.018,.047,.06,.026,.063,.004,steel)
  p.ball(.06,.026,.063,.014,.002,.005,steel)
}

function biscuits(p){
  turned(p,0,0,0,glaze,[[0,.058],[.009,.061],[.022,.098],[.025,.098],
    [.012,.065],[.011,.055]],32)
  for(const [x,z,h] of [[-.034,-.012,.011],[.03,-.014,.011],[-.004,.021,.02]]){
    const q=placed(p,x,z,.27, h)
    turned(q,0,0,0,biscuit,[[0,.027],[.003,.031],[.007,.031],[.009,.028]],18)
    for(let i=0;i<8;i++){
      const a=pi*i/4
      q.cyl(.019*Math.sin(a),.009,.019*Math.cos(a),.0015,.0015,.001,tea,8)
    }
  }
}

// A folded broadsheet. Keep the masthead under the fold. Three rules
// leave four unequal columns with a small engraving across the first two.
function newspaper(p){
  p.box(0,.002,0,.229,.004,.297,'#ab997a')
  p.box(.002,.005,0,.225,.002,.291,'#e6d8b9')
  const ink='#534a3e'
  for(const k of sides)p.box(.001,.0064,k*.134,.207,.0007,.0017,ink)
  for(let j=0;j<4;j++){
    const x=(j-1.5)*.052
    if(j!==3)p.box(x+.026,.0064,j===0?.046:0,.001,.0007,j===0?.174:.264,ink)
    for(let i=0;i<37;i++){
      if(j<2&&i<13)continue
      const w=i%9===0?.028:.045
      p.box(x+w/2-.022,.0065,-.125+i*.007,w,.0007,.002,ink)
    }
  }
  tradePrint(p,'landscape',-.052,.0069,-.086,.096,.078,2,{pitch:-pi/2})
  p.cyl(-.113,.003,0,.003,.003,.294,'#c9b897',9,0,pi/2)
}

function pair(f,x,z,yaw,r){
  const p=face(f,x,z,yaw)
  for(const k of sides)chair(face(p,0,k*.785,k>0?pi:0))
  return table(p,r)
}

export function castleSeats(f){
  const teaTable=pair(f,-2.86,-1.48,pi/2,.378)
  cup(face(teaTable,.052,.237,-.28),true)
  cup(face(teaTable,-.118,-.209,pi-.19),true)
  biscuits(face(teaTable,-.099,.029))
  china(teaTable,.139,0,-.077,2,.54)

  const writing=pair(f,2.86,-1.48,pi/2,.378)
  cup(face(writing,.209,-.147,pi+.22),false)
  cup(face(writing,-.03,.225,.41),true)
  const note=face(writing,-.056,-.074,pi+.167)
  note.box(0,.002,0,.166,.004,.217,'#e4cfab')
  tradePrint(note,'stationery',0,.0044,0,.165,.215,0,{pitch:-pi/2})
  note.cyl(.108,.004,.021,.004,.004,.128,nut,6,0,pi/2)
  note.cyl(.108,.004,-.05,.004,.0005,.014,biscuit,8,0,pi/2)
  note.box(-.064,.006,-.062,.12,.003,.082,'#f4e5c5',.24)
  tradePrint(note,'card',-.064,.0077,-.062,.12,.082,0,{pitch:-pi/2,roll:.24})

  const news=pair(f,4.09,-7.25,0,.292)
  newspaper(face(news,-.078,0,.132))
  cup(face(news,.154,.102,-.14),false)
  cup(face(news,.142,-.114,pi+.228),true)
}
