import {axis,arc,row} from './coachMetal.js'
import {underframe,squab,lamps,panel} from './coachTrim.js'
import {rearAxle} from './cabSeats.js'

// Rear entrance and facing side benches as on Holmes's convertible at
// Calke (NT 285885) and the Hamshaw wagonette (NT 272884.1). The ash
// battens, walnut bends, door furniture and step follow the later 1920
// Wallington example, NT 582147. Open body, colours and sizes inferred.
const sides=[-1,1],walnut='#8b623d',ash='#bd874e',green='#223830'
const brass='#d8a651',iron='#202125',hide='#664432',piping='#39251d',line='#edddb9'

// One steamed bend around each hind corner. The outer panel, lining,
// capping and rail all splay out from the seat board together.
function bench(s,d){
  const path=[[ -1.164,.266,-1,0],...row(12,u=>{
    const a=u*Math.PI/2,c=Math.cos(a),r=Math.sin(a)
    return [-1.024-.14*c,.466+.14*r,-c,r]
  }),[.754,.606,0,1]]
  function bend(y,extra=0){
    const offset=(y-1.216)*.128+extra
    return path.map(([x,z,u,v])=>[x+u*offset,y,d*(z+v*offset)])
  }
  const panel=[bend(1.138,-.019),bend(1.138,.019),bend(1.143,.024),
    bend(1.51,.024),bend(1.517,.017),bend(1.517,-.019)]
  s.sheet(walnut,d>0?panel:panel.reverse(),false,true)
  for(const y of [1.185,1.382,1.514]){
    const battens=[bend(y-.016,.022),bend(y-.016,.037),bend(y+.016,.037),bend(y+.016,.022)]
    s.sheet(ash,d>0?battens:battens.reverse())
    s.pipe(bend(y,.037),.0025,line,6,44)
  }
  s.pipe(bend(1.539),.032,piping,10,56)
  s.pipe(bend(1.541,-.03),.004,hide,6,48)
  for(const i of [0,path.length-1]){
    const a=bend(1.14)[i],b=bend(1.537)[i]
    s.beam(...a,...b,.049,ash)
    s.ball(...b,.033,.033,.033,brass)
  }
  // Shelves below the seats run through to the front of the body.
  s.box(-.206,.996,d*.581,1.889,.297,.074,green)
  s.box(-.204,1.139,d*.413,1.902,.054,.444,ash)
  s.box(-.188,.915,d*.405,1.831,.045,.358,walnut)
  for(const x of [-1.052,-.5,.073,.674]){
    s.box(x,1.009,d*.383,.039,.227,.333,walnut)
    s.box(x,.989,d*.625,.057,.288,.023,ash)
    for(const y of [.889,1.086])s.ball(x,y,d*.641,.011,.011,.007,brass)
  }
  s.placed(-.204,0,.385*d,d*Math.PI/2,()=>squab(s,0,1.265,.385,1.792,.101,hide,17))
  s.pipe([[-1.058,1.232,d*.202],[-1.062,1.227,d*.516],[-1.034,1.37,d*.606],
    [-.989,1.482,d*.617]],.016,piping)
  // Upholstered rail above an open row of short turned stanchions.
  for(const x of [-.97,-.57,-.17,.23,.63]){
    const z=d*.58
    s.turn([x,1.227,z],axis.y,ash,[[0,.021],[.061,.022],[.08,.015],[.129,.012],
      [.176,.014],[.196,.022],[.233,.022]],10)
    s.ring([x,1.42,z],axis.y,.022,.004,brass,12,5)
  }
  s.bar([-.995,1.46,d*.58],[.666,1.46,d*.58],.044,hide,16)
  for(const x of [-.992,.666])s.ball(x,1.46,d*.58,.039,.045,.045,brass)
}

function tail(s){
  // Drive the hinge pins down through alternating leaves. The upper strap
  // reaches past the mitre and the bottom one dies in the door stile.
  s.box(-1.172,1.138,0,.046,.56,.507,walnut)
  for(const z of [-.227,.227]){
    s.box(-1.197,1.138,z,.025,.555,.048,ash)
    const d=Math.sign(z)
    panel(s,-1.148,1.006,z*1.89,.062,.338,.346,green,(x,y,w)=>
      [x+1.72*Math.max(0,d*w-.03)**2,y,w])
    for(const y of [.877,1.104]){
      s.pipe(row(8,u=>[-1.182+1.72*Math.max(0,.33*u-.202)**2,y,d*(.259+.33*u)]),.006,ash)
    }
    s.box(-1.187,1.3,d*.274,.039,.338,.047,walnut)
  }
  for(const y of [.89,1.142,1.402]){
    s.box(-1.197,y,0,.028,.05,.508,ash)
    s.box(-1.212,y,0,.004,.005,.502,line)
  }
  for(const y of [.964,1.319]){
    s.box(-1.214,y,.306,.017,.058,.106,iron)
    const reach=y>1?.198:.071
    s.box(-1.22,y,.259-reach/2,.018,.042,reach,iron)
    for(const z of [.278,.278-reach])s.ball(-1.232,y,z,.006,.01,.01,brass)
    for(let i=-1;i<=1;i++)
      s.turn([-1.228,y+.026*i,.26],axis.y,brass,[[-.012,.014],[.012,.014]],10)
    s.ball(-1.228,y+.043,.26,.014,.012,.014,brass)
  }
  s.turn([-1.195,1.317,-.17],[-1,0,0],brass,
    [[0,.039],[.01,.039],[.014,.024],[.024,.016],[.062,.013]],16)
  s.bar([-1.256,1.317,-.237],[-1.256,1.317,-.103],.014,brass)
  s.pipe([[-1.151,1.317,-.195],[-1.103,1.331,-.169],
    [-1.103,1.331,-.046],[-1.151,1.317,-.02]],.011,brass)
  // A pierced oval below the threshold. The gaps let the road show
  // through when the passengers look down between their boots.
  for(const d of sides){
    s.pipe([[-.881,.754,.163*d],[-1.095,.665,.163*d],
      [-1.163,.456,.163*d],[-1.368,.441,.163*d]],.022,iron)
    s.beam(-1.199,.799,.163*d,-1.357,.442,.163*d,.024,iron)
    s.box(-1.014,.76,.472*d,.499,.087,.081,green)
    s.box(-1.234,.815,.491*d,.044,.115,.123,iron)
  }
  const oval=arc(32,a=>[-1.363+.142*Math.cos(a),.467,.321*Math.sin(a)])
  s.pipe(oval,.017,iron,8,40,true)
  s.pipe(oval.map(([x,y,z])=>[x,y+.017,z]),.004,ash,6,40,true)
  for(let i=-8;i<=8;i++){
    const z=i*.036
    s.box(-1.363,.467,z,.284*Math.sqrt(1-(z/.321)**2),.013,.014,iron)
  }
  for(let i=-3;i<=3;i++){
    const x=i*.038
    s.box(-1.363+x,.466,0,.013,.014,.642*Math.sqrt(1-(x/.142)**2),iron)
  }
  s.box(-1.201,.848,0,.133,.037,.654,ash)
  for(const x of [-1.236,-1.20,-1.164])s.box(x,.869,0,.011,.008,.624,brass)
}

export function wagonette(s,joint){
  underframe(s,joint,green,walnut,false,rearAxle('wagonette'))
  s.box(-.902,.792,0,.622,.107,1.235,green)
  for(let i=-2;i<=2;i++)
    s.box(-.218,.886,.077*i,1.865,.024,.074,i%2?ash:walnut)
  for(const d of sides)bench(s,d)
  tail(s)
  panel(s,.765,1.19,0,.062,.693,1.263,walnut,(x,y,z)=>[x+.102*y,y,z*(1+.105*y)])
  // Pocket for a folded timetable against the back of the driving box.
  panel(s,.708,1.241,0,.039,.273,.577,hide,(x,y,z)=>[x+.102*y+.185*z*z,y,z])
  panel(s,.69,1.345,0,.023,.084,.592,piping,(x,y,z)=>[x+.102*y+.185*z*z,y+.19*z*z,z])
  for(const y of [1.13,1.314]){
    s.pipe(row(12,t=>{
      const z=(t-.5)*.562
      return [.675+.185*z*z,y+.19*z*z,z]
    }),.004,ash)
  }
  s.box(.672,1.299,0,.016,.089,.045,piping)
  s.ball(.659,1.272,0,.01,.016,.016,brass)
  for(const d of sides){
    for(const y of [1.262,1.518])s.box(.758+.102*(y-1.19),y,.507*d,.085,.046,.319,ash)
    for(let i=0;i<6;i++)s.box(.998+.019*i,1.086+i*.034,d*(.578+i*.005),
      .242,.027,.038,walnut,0,0,d*.416)
  }
  lamps(s,1.181,1.522)
}
