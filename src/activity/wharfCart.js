import {arc} from './coachMetal.js'
import {carrier,character} from './people/palette.js'
import {liftCloth,hold} from './people/rig.js'

// The Worcester berth, wagon doors and weighbridge survive on the plan.
// Packing, number of hands and the working of the rounds are inferred.
// Coal is bagged at the store, allowing it to travel on the same bed as
// a market load. An open slatted case uses a pair of thin hoop irons.
function coal(s){
  const cord='#a78959',cloth='#6d5c46'
  const profile=[[0,0],[0,.176],[.036,.209],[.163,.231],[.253,.22],
    [.338,.226],[.437,.204],[.511,.182],[.599,.088],[.622,.056],
    [.646,.056],[.697,.091],[.717,.113],[.716,.092],[.685,.047],[.666,0]]
  function fold(a,h,r){
    const v=Math.sin(7*a+.84*h)+.47*Math.cos(11*a-2*h)
    const k=r*(1+v*(h>.56?.115:.029))
    return [k*Math.sin(a)+.03*h,h+.042*r*Math.cos(4*a),1.136*k*Math.cos(a),.89+v*.086]
  }
  s.sheet(cloth,profile.map(([h,r])=>arc(32,a=>fold(a,h,r))),true)
  for(const a of [-1.6,1.54]){
    const side=profile.slice(1,10).map(([h,r])=>fold(a,h,r+.002).slice(0,3))
    s.pipe(side,.0046,'#594732')
  }
  for(const h of [.624,.633,.642])s.ring([.019,h,0],[0,1,0],.067,.0055,cord,21,6)
  s.ball(-.046,.636,0,.014,.013,.027,cord)
  s.pipe([[-.05,.64,0],[-.108,.606,-.036],[-.157,.561,-.047]],.0041,cord)
  s.pipe([[-.05,.636,0],[-.102,.61,.032],[-.159,.56,.079],[-.19,.512,.089]],.0041,cord)
}

function goods(s){
  const wood=['#a87949','#bf915c','#b48350','#b88952','#c29665'],iron='#524638'
  s.box(0,.248,0,.398,.424,.452,'#705740')
  for(let i=0;i<5;i++){
    const h=.072+.097*i
    for(const k of [-1,1]){
      s.box(0,h,k*.254,.411,.088,.018,wood[i])
      s.box(k*.216,h,0,.021,.088,.526,wood[(i+2)%5])
      s.box((i-2)*.088,.248+k*.232,0,.084,.028,.524,wood[(i+1)%5])
    }
  }
  for(const k of [-1,1]){
    const x=.162*k
    for(const j of [-1,1]){
      s.box(x,.248,j*.267,.024,.487,.006,iron)
      s.box(x,.248+j*.248,0,.024,.006,.541,iron)
      for(const y of [.062,.25,.43])s.ball(x,y,j*.271,.005,.005,.003,'#938470')
    }
    s.box(x,.505,0,.031,.008,.032,'#89704e')
  }
}

export const consignments={'coal-cart':coal,'goods-cart':goods}
export const packages=6
const ease=(t,a,b)=>{
  const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
  return u*u*(3-2*u)
}

// Work the far side first at each station along the deck. Reverse that
// order when receiving. Lift clear of the iron tyre before crossing the
// rail. Local +X points to the horse, -Z towards all four store doors.
export function packagePosition(i,t){
  const lift=ease(t,.08,.38),reach=ease(t,.32,.78),lower=ease(t,.73,.96)
  const x=-.81+.55*Math.floor(i/2),side=i%2?-.31:.31
  return [x,.947+.608*lift-.58*lower,-1.41+.365*lift+(1.045+side)*reach]
}

export function wharfHand(name,k){
  return {...character(23041+k+(name==='goods-cart'?2:0),carrier),
    clip:liftCloth,rest:hold,passenger:true,weight:1,restCycle:0}
}

export function handPosition(i,t,k){
  const start=Math.floor(i/2),end=Math.min(2,Math.floor((i+1)/2))
  const x=-.81+.55*(start+(end-start)*ease(t,.87,1))
  const reach=k?ease(t,.43,.68)*(1-ease(t,.74,1)):ease(t,.08,.38)*(1-ease(t,.59,.98))
  return [x,k?1.17:-1.832+.666*reach,.75+.5*reach]
}

export function wharfHands(cart,root,crowd,yaw,elevation,shade,d){
  if(!cart.load||cart.load>=1000||d>46)return
  const phase=cart.load*packages*.001,i=Math.floor(phase),t=phase-i
  const deck=root.elements
  const hands=cart.hands??=[0,1].map(k=>wharfHand(cart.consignment,k))
  for(const [k,p] of hands.entries()){
    const [x,z,cycle]=handPosition(i,t,k)
    p.x=deck[12]+deck[0]*x+deck[8]*z
    p.z=deck[14]+deck[2]*x+deck[10]*z
    p.y=elevation(p.x,p.z)
    p.heading=yaw+k*Math.PI
    p.cycle=cycle
    p.distance=d
    shade(p.x,p.y,p.z,.49,.56,p.heading)
    crowd.pose(p)
  }
}
