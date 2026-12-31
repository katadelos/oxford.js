import {axis,arc,row} from './coachMetal.js'
import {underframe,lamps,panel,cloth} from './coachTrim.js'
import {openBrake} from './openBrake.js'
import {rearAxle} from './cabSeats.js'

// Rear entrance and facing side benches as on Holmes's convertible at
// Calke (NT 285885) and the Hamshaw wagonette (NT 272884.1). The ash
// battens, walnut bends, door furniture and step follow the later 1920
// Wallington example, NT 582147. The Carriage Foundation's /item/wagonette
// records the original seat fall, cane-patterned floor cloth and striped
// battens. Reconstruct loose cushions in place of its replacement foam.
// Open body dimensions and weave repeat inferred. No private crest.
const sides=[-1,1],walnut='#8b623d',ash='#bd874e',green='#223830'
const brass='#d8a651',iron='#202125',hide='#664432',piping='#39251d',line='#edddb9',braid='#485568'

// One steamed bend around each hind corner. The outer panel, lining,
// capping and rail all splay out from the seat board together.
function bench(s,d){
  const path=[[ -1.164,.266,-1,0],...row(12,u=>{
    const a=u*Math.PI/2,c=Math.cos(a),r=Math.sin(a)
    return [-1.024-.14*c,.466+.14*r,-c,r]
  }),...row(32,u=>[-1.024+1.778*u,.606,0,1]).slice(1)]
  function bend(y,extra=0){
    const offset=(y-1.216)*.128+extra
    return path.map(([x,z,u,v])=>[x+u*offset,y,d*(z+v*offset)])
  }
  // The figure runs along the straight and around the steamed bend.
  // The foot of the upholstery returns over the seat board inside.
  const timber=row(24,v=>bend(1.143+v*.367,.024).map(([x,y,z],i)=>{
    const grain=v*39+.65*Math.sin(7*x+4*v)+.22*Math.sin(i*.56+v*19)
    return [x,y,z,.92+.057*Math.cos(grain)+.037*Math.cos(1.9*grain)]
  }))
  const panel=[bend(1.138,-.019),bend(1.138,.019),...timber,bend(1.517,.017),bend(1.517,-.019)]
  s.sheet(walnut,d>0?panel:panel.reverse(),false,true)
  for(const y of [1.185,1.382]){
    const battens=[bend(y-.022,.022),bend(y-.022,.036),bend(y-.019,.039),
      bend(y+.019,.039),bend(y+.022,.036),bend(y+.022,.022)]
    s.sheet(ash,d>0?battens:battens.reverse())
    const lining=[bend(y-.009,.040),bend(y+.009,.040)]
    s.sheet(piping,d>0?lining:lining.reverse())
    s.pipe(bend(y,.041),.0025,line,6,68)
    for(const x of [-.943,-.485,.045,.661]){
      s.turn([x,y+.013,d*(.645+(y-1.216)*.128)],[0,0,d],brass,[[0,.006],[.002,.006],[.004,0]],8)
    }
  }
  const cap=[bend(1.499,-.018),bend(1.514,-.026),bend(1.52,.031),bend(1.499,.031)]
  s.sheet(ash,d>0?cap.reverse():cap)
  s.pipe(bend(1.539),.032,piping,10,56)
  s.pipe(bend(1.541,-.03),.004,hide,6,48)
  for(const i of [0,path.length-1]){
    const a=bend(1.14)[i],b=bend(1.537)[i]
    s.beam(...a,...b,.049,ash)
    s.ball(...b,.033,.033,.033,brass)
  }
  // Shelves below the seats run through to the front of the body.
  s.box(-.206,.996,d*.581,1.889,.297,.074,ash)
  for(const y of [.866,1.108]){
    s.box(-.206,y,d*.618,1.889,.034,.017,ash)
    s.box(-.206,y,d*.628,1.889,.011,.004,piping)
  }
  s.box(-.204,1.139,d*.413,1.902,.054,.444,ash)
  s.box(-.188,.915,d*.405,1.831,.045,.358,walnut)
  s.box(-.188,.942,d*.398,1.831,.012,.34,'#564131')
  s.box(-.188,.94,d*.224,1.835,.021,.014,ash)
  for(const x of [-1.052,-.5,.073,.674]){
    s.box(x,1.009,d*.383,.039,.227,.333,walnut)
    s.box(x,.989,d*.625,.057,.288,.023,ash)
    for(const y of [.889,1.086])s.ball(x,y,d*.641,.011,.011,.007,brass)
  }
  cushions(s,d)
  // The dark cloth goes over a curved backing board. The stanchions
  // of the rolled leather hand rail stand proud of its face.
  const inner=[bend(1.202,-.026),bend(1.281,-.048),bend(1.435,-.05),bend(1.504,-.029)]
  s.sheet(cloth,d>0?inner.reverse():inner)
  for(const y of [1.251,1.487])s.pipe(bend(y,-.047),.006,braid,6,60)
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
  s.bar([-.995,1.448,d*.537],[.666,1.448,d*.537],.004,piping,7)
  for(const x of [-.992,.666]){
    const sign=x>0?1:-1
    s.turn([x,1.46,d*.58],[sign,0,0],brass,[[-.022,.044],[-.019,.048],
      [.003,.048],[.007,.042],[.013,.042],[.021,.029],[.026,0]],16)
  }
}

// Two loose boxed pads. The 1.265 m seating datum sits on the
// uncompressed crown. The piping turns continuously around every
// corner and the underside overlaps the gathered cloth seat fall.
function cushions(s,d){
  const centre=d*.386,half=.444
  for(const x of [-.651,.243]){
    const outline=(y,r,f)=>arc(56,t=>{
      const c=Math.cos(t),v=Math.sin(t)
      const rounded=u=>Math.sign(u)*Math.abs(u)**.42
      return [x+half*rounded(c)*r,y,centre-.19*rounded(v)*r,f]
    })
    const seat=[[1.165,0,.5],[1.165,.96,.61],[1.177,1,.8],[1.225,1.005,.86],
      [1.244,.989,.97],[1.258,.915,1],[1.265,.73,1.04],[1.265,0,1]]
    s.sheet(cloth,seat.map(([y,r,f])=>outline(y,r,f)),true)
    for(const y of [1.178,1.236])
      s.pipe(outline(y,1,1),.006,braid,6,76,true)
    for(const k of sides){
      const u=x+k*.369
      s.turn([u,1.195,d*.196],[0,0,-d],piping,[[0,.011],[.006,.012],[.009,0]],9)
      s.ball(u,1.195,d*.189,.006,.006,.003,brass)
    }
  }
  const edge=(v,t)=>{
    const wave=Math.cos(t*16*Math.PI)
    return [-1.077+1.749*t,1.106+v*.064-(1-v)*.005*wave,
      d*(.19-.011*(1-v)-.005*wave),.87+.13*wave]
  }
  const section=v=>row(96,t=>edge(v,d>0?1-t:t))
  s.sheet(cloth,[section(0),section(.52),section(1)])
  for(const v of [.1,.33])s.pipe(section(v),.0017,line,5,112)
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
  // The two recessed fields stop just short of the stile. A dark
  // quirk separates each mitred, bevelled inner bead from the rail.
  for(const [height,span] of [[1.016,.088],[1.27,.087]]){
    const frame=(w,h,x)=>[[-w,-h],[-w,h],[w,h],[w,-h]].map(([z,y])=>[x,height+y,z])
    s.sheet(ash,[frame(.203,span+.014,-1.194),frame(.197,span+.01,-1.21),
      frame(.19,span+.005,-1.21),frame(.182,span,-1.195)],true)
    for(const y of [height-span-.004,height+span+.004])
      s.box(-1.211,y,0,.004,.005,.382,piping)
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
  s.turn([-1.256,1.317,-.17],axis.z,brass,[[-.083,0],[-.081,.014],[-.075,.019],
    [-.058,.017],[-.038,.012],[.038,.012],[.058,.017],[.075,.019],[.081,.014],[.083,0]],14)
  s.turn([-1.257,1.317,-.17],[-1,0,0],iron,[[.01,.008],[.017,.008],[.019,0]],6)
  s.box(-1.151,1.277,-.221,.022,.048,.143,iron)
  s.box(-1.131,1.278,-.245,.026,.019,.131,brass)
  for(const z of [-.196,-.02])s.turn([-1.157,1.317,z],axis.x,brass,[[0,.019],[.018,.024],[.024,.019]],12)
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

// A stencilled patch of floor cloth, dark and light splints crossing
// alternately on moss green below the front pocket. The backing panel
// shares the rake of the boot. No actual cane projects into the aisle.
function caneCloth(s){
  // Work each course from the inner face of the curved boot.
  const layer=(u,v,h)=>[.715+.102*(v-1.19)+.045*u*u-h,v,u]
  s.sheet('#294539',[.907,1.128].map(y=>row(24,t=>layer(-.438+.876*t,y,0))))
  for(let i=-13;i<=13;i++)for(let j=0;j<6;j++){
    const x=i*.031,y=.937+j*.031,sign=(i+j)%2?1:-1
    function mark(q,width,length,h){
      return [-1,1].map(v=>[-1,1].map(u=>layer(x+length*u-q*width*v,y+q*length*u+width*v,h)))
    }
    s.sheet(iron,mark(sign,.005,.014,.0014))
    s.sheet(line,mark(-sign,.0025,.011,.0023))
  }
  for(const y of [.913,1.121])s.pipe(row(24,t=>layer(.434-.868*t,y,.003)),.006,hide,7,28)
}

// The ends of the walnut louvres follow the bulge of the boot. Set the
// slats between two real cheeks rather than cutting through the handbrake.
function louvres(s,d){
  const point=(u,y,t=0)=>{
    const z=.53+.19*(y-.972)
    const x=.87-.23*(y-.972)
    return [x+u*(1.329-x),y,d*(z+t)]
  }
  for(const u of [0,1])s.pipe(row(12,v=>point(u,1.008+.26*v,.011)),.016,ash,9,16)
  for(const y of [1.028,1.261])
    s.bar(point(0,y,.012),point(1,y,.012),.017,ash,9)
  for(let i=0;i<6;i++){
    const y=1.054+i*.033
    const section=u=>[[.016,0],[.016,.013],[-.01,.032],[-.016,.028],[-.013,.012]].map(([h,r])=>point(u,y+h,r))
    s.sheet(walnut,(d>0?[1,0]:[0,1]).map(section),true)
    s.bar(point(0,y-.011,.031),point(1,y-.011,.031),.003,ash,6)
  }
}

export function wagonette(s,joint){
  underframe(s,joint,walnut,ash,false,rearAxle('wagonette'))
  openBrake(s,rearAxle('wagonette'),.807)
  s.box(-.902,.792,0,.622,.107,1.235,green)
  for(let i=-2;i<=2;i++)
    s.box(-.218,.886,.077*i,1.865,.024,.074,i%2?ash:walnut)
  for(const d of sides)bench(s,d)
  tail(s)
  panel(s,.765,1.19,0,.062,.693,1.263,walnut,(x,y,z)=>[x+.102*y,y,z*(1+.105*y)])
  caneCloth(s)
  // Pocket for a folded timetable against the back of the driving box.
  panel(s,.708,1.241,0,.039,.273,.577,cloth,(x,y,z)=>[x+.102*y+.185*z*z,y,z])
  panel(s,.69,1.345,0,.023,.084,.592,braid,(x,y,z)=>[x+.102*y+.185*z*z,y+.19*z*z,z])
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
    louvres(s,d)
  }
  lamps(s,1.181,1.522)
}
