import {driverSeat,rearAxle} from './cabSeats.js'
import {driverTread} from './people/rig.js'
import {coachwork} from './coachwork.js'
import {axle,sides} from './coachGear.js'
import {axis,arc} from './coachMetal.js'
import {landau} from './landau.js'
import {wagonette} from './wagonette.js'
import {draught} from './draught.js'

const green='#294539',iron='#242824',oak='#8a572e',ash='#bd874e',steel='#706755'
const planks=['#80532f','#91613b','#86552e','#97643b']
const russets=['#ba4d29','#a83a25','#bc6633','#a9462a'],cookers=['#8d9944','#a09c41','#839044','#aaa24b']

// The staves narrow under the hoops. Carry the rim over into the
// shadow under the fruit so that the tubs read as open from above.
function tub(s,x,z,fruit){
  const centre=[x,.975,z]
  const point=(a,y,r,k)=>[x+r*Math.sin(a),.975+y,z+r*Math.cos(a),k]
  const stave=[[0,.24],[0,.26],[.485,.314],[.495,.311],[.495,.294],[.419,.285,.45]]
  for(const [i,a] of arc(20,a=>a).entries()){
    s.sheet(i%3?'#bf925b':'#ae7d47',stave.map(([y,r,k])=>
      [point(a,y,r-.002,.64),point(a+.018,y,r,k),point(a+.294,y,r,k),point(a+.314,y,r-.002,.64)]))
  }
  for(const h of [.046,.228,.439]){
    const r=.26+.111*h
    s.turn(centre,axis.y,iron,[[h-.016,r-.006],[h-.016,r+.003],[h+.016,r+.007],[h+.016,r]],32)
  }
  for(const d of sides){
    const a=x+d*.315
    s.pipe([[a,1.416,z-.071],[a+d*.019,1.495,z-.066],
      [a+d*.017,1.503,z+.066],[a,1.416,z+.071]],.008,steel,6,14)
    for(const k of sides)s.ball(a,1.416,z+k*.071,.013,.012,.012,iron)
  }
  // Outer, second and crown courses. The eye of the apple dips in at
  // the stalk. Turn the fruit onto a different cheek in each course.
  s.turn(centre,axis.y,fruit[1],[[.424,.285,.36],[.488,.178,.52],[.51,0,.46]],20)
  let i=z>0?0:1
  for(const [n,r,h] of [[15,.239,.504],[8,.14,.541],[3,.059,.572]]){
    for(const a of arc(n,t=>t+x+h*12)){
      const [X,Y,Z]=point(a,h,r),u=.31*Math.sin(2*a),v=.33*Math.cos(3*a)
      s.turn([X,Y,Z],[u,1,v],fruit[i++%4],[[-.043,0,.4],[-.037,.03,.6],
        [-.014,.046,.85],[.014,.05],[.036,.04,1.1],[.045,.021],[.036,0,.55]],10)
      s.bar([X+u*.034,Y+.034,Z+v*.034],[X+u*.059,Y+.058,Z+v*.059],.0028,iron,5)
    }
  }
}

// A working two-wheeler, cf. MERL market cart 55/300. Deck, tailboard
// irons, painted rails and the carrier's particular load are inferred.
function marketCart(s,joint,empty){
  axle(s,joint,0,.73,oak)
  for(let i=0;i<8;i++)s.box(0,.935,(i-3.5)*.178,2.36,.08,.173,planks[i%4])
  for(const d of sides){
    s.box(0,.851,d*.614,2.36,.102,.148,green)
    // The axle is clipped up to the bearers with a packing block
    // above the iron and a plate under it.
    s.box(0,.792,d*.614,.214,.034,.15,oak)
    s.box(0,.673,d*.614,.198,.016,.158,iron)
    for(const x of [-.083,.083]){
      s.pipe([[x,.651,d*.542],[x,.903,d*.542],[x,.909,d*.613],
        [x,.903,d*.686],[x,.651,d*.686]],.011,iron)
      s.turn([x,.643,d*.686],axis.y,steel,[[0,0],[0,.019],[.021,.019]],6)
    }
    for(let i=0;i<3;i++){
      s.box(0,1.04+i*.155,d*.69,2.35,.136,.055,green)
      s.box(1.14*d,1.04+i*.155,0,.065,.136,1.33,planks[i])
      s.box(0,1.099+i*.155,d*.718,2.34,.007,.005,ash)
    }
    s.box(0,1.434,d*.69,2.38,.035,.072,oak)
    s.bar([-1.186,1.445,d*.723],[1.185,1.445,d*.723],.009,ash)
    for(const x of [-1.042,0,1.042]){
      s.box(x,1.206,d*.73,.078,.493,.052,oak)
      s.box(x,1.031,d*.755,.051,.211,.009,iron)
      s.box(x,.978,d*.73,.081,.017,.077,iron)
      for(const y of [1.036,1.201,1.352])
        s.turn([x,y,d*.753],[0,0,d],iron,[[0,.017],[.012,.017],[.016,.011],[.017,0]],8)
    }
    // Long strap hinges, retainers and pins on the dropping tailboard.
    const z=.489*d
    s.box(-1.183,1.146,z,.022,.373,.059,iron)
    s.turn([-1.198,.966,z],axis.z,iron,[[-.092,0],[-.092,.027],[.092,.027],[.092,0]],12)
    for(const k of sides){
      s.box(-1.156,.944,z+.066*k,.115,.068,.033,iron)
      s.ring([-1.198,.966,z+.056*k],axis.z,.027,.005,steel,12,5)
    }
    for(const y of [1.05,1.193,1.311])s.ball(-1.197,y,z,.008,.013,.013,steel)
    s.pipe([[-1.077,1.368,d*.731],[-1.186,1.368,d*.726],[-1.211,1.368,d*.625]],.011,iron)
    s.ring([-1.211,1.347,d*.625],axis.x,.028,.006,steel,14,5)
    if(!empty){
      tub(s,-.757,d*.325,d>0?russets:cookers)
      tub(s,-.041,d*.325,d>0?cookers:russets)
    }
  }
  s.box(.84,1.48,0,.49,.091,1.53,oak)
  s.bar([1.078,1.495,-.765],[1.078,1.495,.765],.026,ash)
  const tread=driverSeat().elements[13]+driverTread
  s.box(1.335,tread-.022,0,.306,.044,.808,oak)
  for(const d of sides){
    s.beam(1.14,.923,d*.34,1.423,tread-.054,d*.34,.032,iron)
    s.box(.848,1.38,d*.739,.42,.105,.026,iron)
    for(const x of [.682,1.014])s.ball(x,1.377,d*.758,.015,.015,.008,steel)
  }
}

// Local +X points towards the horse. The shafts of a two-wheeler are
// fixed to the bed. On four wheels they follow the turning forecarriage.
export function tradeCart(s,joint,kind,empty=false){
  if(!kind)marketCart(s,joint,empty)
  else if(kind==='landau')landau(s,joint)
  else if(kind==='wagonette')wagonette(s,joint)
  else coachwork(s,joint,kind)
  if(rearAxle(kind))joint(12)
  draught(s,kind)
}
