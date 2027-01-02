// 27A, the coffee room and chambers on the two stairs. Pantin figs
// 15-16 give the divisions of the upper rooms, Gill OXGOX19 §§3.3.6–21
// the old casings, angle fire and pier beneath the chamfered beam.
// Take 27B and C as one before 1907. The later imported wainscot is
// omitted. Room uses on the ground, bedding and loose goods inferred.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {boardColour,material,reliefColour} from '../../architecture/materials.js'
import {loft,revolve,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {gasPendant,picture,teaTable,writingDesk} from '../../architecture/sittingRoom.js'
import {floors,rooms,stackFoot,westStair,eastStair} from '../../survey/goldenSouth.js'

const lime=material('render','#e7deca'),oak=material('wood','#533626'),wood=material('wood','#854f2e')
const green=material('paint','#496355'),pale=material('paint','#e0cda1'),stone=material('ashlar','#b6a58b')
const brass=material('brass','#bb8e4a'),iron=material('iron','#343130')
const finish=(tint,finishId)=>Object.assign(reliefColour(tint),{finishId})
const bright=reliefColour(brass.tint,'polishedBrass'),dark=finish(oak,25),cream=finish('#f2e6cd',24)
const china=finish('#eee8d8',26),stripe=finish('#3b617d',26)
const boards=['#986342','#9f6e4b','#945e3d','#976645'].map(c=>material('floorboard',c))

function deck(f,a,b,z,end){
  const n=Math.round((end-z)/.143),w=(end-z)/n
  f.box((a+b)/2,-.124,(z+end)/2,b-a,.189,end-z,oak)
  f.box((a+b)/2,-.229,(z+end)/2,b-a,.022,end-z,lime)
  for(let i=0;i<n;i++){
    const v=z+(i+.5)*w
    let l=a
    while(l<b-.001){
      const r=Math.min(b,l+(l===a?1.47+(i*3%7)*.369:3.69))
      f.box((r+l)/2,-.015,v,r-l-.001,.03,w-.0017,boards[(i+Math.floor(l))%4])
      for(const x of [l+.029,r-.029])for(const k of sides)f.cyl(x,.0001,v+k*.043,.003,.003,.001,iron,8)
      l=r
    }
  }
}

function boarding(f,j){
  if(!j){
    for(const [a,b,z] of [[14.1,18.08,1.56],[18.08,19.61,1.24],[19.61,23.43,1.8],
      [23.43,26.61,2.092],[26.61,31.5,2.53]])deck(f,a,b,z,6.67)
    deck(f,24.34,25.7,1.269,2.092)
    for(const k of sides){
      const x=25.02+k*.68
      const profile=y=>[[x,y,1.272],[x+k*.889,y,2.092],[x,y,2.092]]
      loft(f,reliefColour(boards[2]),[profile(-.206),profile(0)],{caps:true,smooth:false})
    }
    return
  }
  for(const stair of j===3?[westStair]:[westStair,eastStair]){
    const {x,r,start,round}=stair,a=round?14.21:23.43,b=round?(j===3?19.96:23.43):31.39,z=round?2.413:2.91
    deck(f,a,b,z,start)
    deck(f,a,x-r,start,6.66)
    if(b>x+r+.01)deck(f,x+r,b,start,6.66)
    f.box(x,-.135,start-.07,2*r,.25,.14,oak)
    for(const k of sides){
      f.box(x+k*(r-.026),-.112,(start+6.61)/2,.052,.222,6.61-start,wood)
      f.box(x+k*(r-.061),-.034,(start+6.61)/2,.025,.041,6.61-start,oak)
    }
    f.box(x,-.118,6.448,2*r,.234,.322,oak)
  }
}

// A square stop inside a planted architrave. Hang each open door
// into the room on the window side so the treads are clear.
function roomDoor(f,w,k){
  const h=2.017,span=w-.108
  for(const k of sides){
    f.box(k*(w/2-.025),h/2,0,.05,h,.143,oak)
    f.box(k*(w/2-.059),h/2,-.012,.018,h,.034,wood)
    for(const j of sides){
      f.box(k*w/2,h/2,j*.08,.107,h,.031,wood)
      f.box(k*(w/2+.029),h/2,j*.104,.024,h,.019,oak)
      f.box(k*w/2,.097,j*.082,.134,.194,.077,oak)
    }
    f.box(0,h+.046,k*.08,w+.115,.093,.044,wood)
    f.box(0,h+.077,k*.105,w+.155,.022,.027,oak)
  }
  f.box(0,h+.021,0,w,.056,.161,oak)
  f.box(0,.012,0,w,.024,.168,wood)
  // Negative local x is towards the yard when the room is on the
  // left of the hall. Turn the leaf back 90 degrees into the chamber.
  const leaf=face(face(f,k*span/2,.088,k*pi/2),-k*span/2,0)
  leaf.box(0,1.007,0,span,1.982,.025,wood)
  for(const [y,g] of [[.129,.218],[.955,.157],[1.936,.119]])leaf.box(0,y,0,span-.172,g,.047,oak)
  leaf.box(0,1,0,.066,1.803,.045,oak)
  for(const y of [.182,.961,1.822]){
    const u=k*(span/2-.003)
    leaf.cyl(u,y,.023,.011,.011,.113,brass,12)
    for(const v of [-.051,0,.051])leaf.cyl(u,y+v,.023,.012,.012,.008,brass,12)
    for(const j of sides){
      leaf.box(k*(span/2-.033),y,j*.026,.059,.081,.009,brass)
      for(const b of sides)leaf.cyl(u-k*.037,y+b*.026,j*.031,.004,.004,.003,brass,10,0,pi/2)
    }
  }
  const oakField=boardColour({role:'polishedWood',tint:'#6f4229'},([x,y])=>[y,x])
  for(const j of sides){
    leaf.box(j*(span/2-.045),1.007,0,.089,1.982,.048,oak)
    for(const [y,g] of [[.555,.624],[1.456,.83]])for(const l of sides){
      const panel=face(leaf,j*(span/4-.028),l*.014,l>0?0:pi)
      const ring=(d,z)=>{
        const a=span/4-.061-d,b=g/2-d
        return [[-a,y-b,z],[a,y-b,z],[a,y+b,z],[-a,y+b,z]]
      }
      loft(panel,oakField,[ring(0,0),ring(.006,.009),ring(.021,.009),ring(.031,.001)],
        {smooth:false,range:95})
    }
    for(const v of [.882,.977])leaf.cyl(-k*(span/2-.056),v,j*.035,.004,.004,.004,brass,10,0,pi/2)
    leaf.box(-k*(span/2-.056),.925,j*.028,.044,.13,.011,brass)
    leaf.cyl(-k*(span/2-.056),.954,j*.041,.014,.014,.036,brass,12,0,pi/2)
    leaf.ball(-k*(span/2-.056),.954,j*.068,.032,.032,.034,brass)
  }
}

function partition(f,x,z,end,h,door,west,ground,stair){
  const w=1.06
  function segment(a,b,y=0){
    if(b<=a)return
    const d=(a+b)/2
    f.box(x,(h+y)/2,d,.125,h-y,b-a,lime)
    if(y)return
    for(const k of sides){
      const stop=stair&&k===(west?1:-1)?Math.min(b,stair.start):b
      if(stop<=a)continue
      const centre=(a+stop)/2
      f.box(x+k*.074,.081,centre,.027,.162,stop-a,oak)
      f.box(x+k*.079,.158,centre,.035,.023,stop-a,wood)
      if(h<2.8||ground){
        f.box(x+k*.073,h-.29,centre,.025,.051,stop-a,pale)
        f.box(x+k*.079,h-.268,centre,.034,.009,stop-a,oak)
      }
    }
    if(ground)f.obstacle(x,d,.125,b-a)
  }
  if(!door)return segment(z,end)
  segment(z,door-w/2)
  segment(door-w/2,door+w/2,2.048)
  segment(door+w/2,end)
  roomDoor(face(f,x,door,west?-pi/2:pi/2),w,west?-1:1)
  if(ground)f.obstacle(x+(west?-.53:.53),door-w/2+.055,.947,.052)
}

function walls(f,j,h){
  const g=j===0,attic=j===3
  for(const {x,r,round} of attic?[westStair]:[westStair,eastStair]){
    const z=round?2.52:3.026
    for(const k of sides){
      const a=x+k*r
      const door=g?(round?(k<0?2.38:3.14):3.42):round?3.22:3.6
      if(attic&&k>0)continue
      partition(f,a,g?(round?(k<0?1.664:1.856):2.617):z,6.636,h,door,k<0,g,round?westStair:eastStair)
    }
  }
  if(!g&&!attic)partition(f,23.43,2.411,6.61,h)
  if(g){
    // Old pier and the lime-covered beam, OXGOX19 §3.3.9.
    f.box(23.43,h/2,6.353,.473,h,.517,lime)
    f.box(23.43,h/2,2.123,.301,h,.333,lime)
    f.obstacle(23.43,6.353,.473,.517)
    f.obstacle(23.43,2.123,.301,.333)
    sweep(f,reliefColour(lime),[[23.43,h,2.115],[23.43,h,6.39]],
      [[-.149,.016],[.149,.016],[.149,-.166],[.104,-.211],[-.104,-.211],[-.149,-.166]],{closed:true,caps:true})
  }
  if(attic){
    f.box(19.902,.086,4.525,.105,.18,4.062,oak)
    return
  }
  const length=16.99
  for(const [y,t,d] of [[.081,.162,.033],[.16,.022,.039],[h-.26,.041,.033],[h-.228,.022,.044]])
    f.box(14.305+length/2,y,6.588-d/2,length,t,d,oak)
}

// Opposed angle fires at the west stair. The 740 x 820 mm opening,
// 360 mm deep, and stone lining follow the exposed hearth in 27B.
// At the next two bays the stacks stand square against the rear wall.
function breast(f,room,west,j){
  const {x,z,width,depth,base}=stackFoot(room)
  const a=width/2+.12,b=depth/2+.12,y=floors[j+1]-floors[j]
  const centre=room.fire
  // Fill the dead space between the angle fireplaces and the rear
  // corner. Keep the bench of the flue above the iron fireback.
  if(west){
    const k=room.id==='C'?1:-1
    const cheek=y=>[[centre-k*.105,y,6.598],[centre+k*.586,y,5.907],[centre+k*.586,y,6.653],
      [centre-k*.105,y,6.653]]
    loft(f,reliefColour(lime),[cheek(0),cheek(y)],{caps:true,smooth:false})
  }
  if(j!==2)return
  const block=(y,w,d,u)=>[[u-w,y,z-d],[u+w,y,z-d],[u+w,y,z+b],[u-w,y,z+b]]
  loft(f,reliefColour(lime),[block(y-.617,a-.132,.157,centre),block(y-.413,a-.063,.268,x),
    block(y-.389,a-.063,.268,x),block(y-.306,a,.4,x),block(base-floors[j]+.012,a,b,x)],
    {caps:true,smooth:false})
}
function fire(f,upper,h){
  const w=.74,H=.82
  f.box(0,h/2,-.391,1.418,h,.066,iron)
  f.box(0,(h+H)/2,-.177,1.459,h-H,.36,lime)
  for(const k of sides){
    f.box(k*.549,H/2,-.173,.359,H,.369,stone)
    f.box(k*.513,.50,.038,.119,.991,.122,wood)
    f.box(k*.511,.913,.057,.153,.075,.164,oak)
    f.box(k*.52,.082,.047,.142,.164,.154,oak)
    f.box(k*.35,.438,.021,.042,.81,.085,iron)
    for(let i=0;i<5;i++){
      const y=.095+i*.136
      f.box(k*.43,y,.024,.116,.134,.026,green)
      f.box(k*.43,y,.041,.074,.081,.009,oliveTile)
      f.ball(k*.43,y,.051,.028,.028,.014,pale)
    }
    f.cyl(k*.321,.119,.294,.012,.012,.225,brass,12)
    f.ball(k*.321,.235,.294,.021,.024,.021,brass)
  }
  f.box(0,.759,.026,.995,.149,.082,iron)
  f.box(0,.985,.019,1.184,.136,.166,wood)
  f.box(0,1.076,.047,1.317,.067,.263,oak)
  f.box(0,1.041,.066,1.259,.033,.19,wood)
  f.box(0,.119,-.067,.549,.102,.31,iron)
  for(let i=0;i<7;i++){
    const x=(i-3)*.075
    f.box(x,.201,.049,.019,.204,.021,iron)
    f.ball(x,.168,-.051,.069,.073+(i%3)*.01,.087,'#272020')
  }
  for(const y of [.163,.227,.287])f.box(0,y,.063,.587,.019,.021,iron)
  f.cyl(0,.18,.294,.013,.013,.643,brass,12,pi/2)
  f.box(0,.009,.017,1.12,.014,.689,stone)
  for(let i=0;i<8;i++)for(let j=0;j<2;j++)f.box((i-3.5)*.139,.026,.116+j*.146,.136,.023,.141,i%2?brick:oliveTile)
  if(!upper)f.obstacle(0,-.106,1.38,.474)
}
const brick=material('paint','#915339'),oliveTile=material('paint','#907144')

// Spread over the ticking. Cut all the stripes from the same transverse
// section so they follow the roll and return down the hanging skirts.
function blanket(p,tint){
  const roll=[[-.497,.312],[-.492,.328],[-.492,.385],[-.477,.531],[-.462,.574],[-.437,.602],
    [-.38,.616],[-.282,.62],[-.166,.618],[0,.621],[.149,.62],[.285,.618],[.391,.615],
    [.435,.606],[.463,.583],[.475,.547],[.482,.414],[.498,.337],[.501,.32]]
  const cover=finish(tint,24),hem=finish('#bda779',24)
  function section(z,offset){
    return roll.map(([x,y])=>{
      const k=Math.sign(x),t=Math.max(0,(.617-y)*3)
      const fold=.027*Math.sin(z*17+1.3*k)+.013*Math.cos(z*33)
      return [x+k*(t*fold+offset*Math.min(1,2*Math.abs(x))),
        y+.003*Math.sin(z*14+x*7)+t*.017*Math.cos(11*z+k)+offset*(1-t),z]
    })
  }
  function strip(a,b,c,d,n){
    loft(p,c,samples(n,t=>section(a+(b-a)*t,d)),{closed:false,range:90})
  }
  strip(-.866,.503,cover,0,48)
  for(const z of [-.816,-.79,.261])strip(z,z+.013,hem,.0027,3)
  loft(p,cream,[[.311,.002],[.307,.011],[.312,.016],[.341,.02],[.429,.021],[.498,.019],
    [.516,.008],[.52,-.009],[.49,-.019],[.423,-.017]].map(([z,d])=>section(z,d)),{closed:false,range:90})
  for(const z of [-.866,.307])sweep(p,z<0?cover:cream,section(z,z<0?0:.008),
    samples(8,t=>[.006*Math.sin(2*pi*t),.006*Math.cos(2*pi*t)],true),{closed:true,smooth:true,caps:true,range:90,up:[0,0,1]})
}

function cushion(f,y,w,d,h,c){
  const ring=(t,m)=>samples(48,v=>{
    const soft=x=>Math.sign(x)*Math.pow(Math.abs(x),.34)
    return [w*.5*m*soft(Math.sin(2*pi*v)),y+h*t,d*.5*m*soft(Math.cos(2*pi*v))]
  },true)
  sweep(f,c,ring(.401,1),samples(8,t=>[.003*Math.sin(2*pi*t),.004*Math.cos(2*pi*t)],true),
    {loop:true,smooth:true,closed:true,range:90})
  loft(f,c,[ring(0,.843),ring(.073,.968),ring(.39,1),ring(.722,.988),ring(.941,.932),ring(1,.811)],{caps:true,range:95})
}

// The brass sockets take the rails separately from the mattress. A
// second wool cover turns down over the sheet at the pillow end.
function bed(p,tint){
  for(const k of sides){
    const z=.932*k,h=k>0?1.146:.829
    for(const j of sides){
      const x=.448*j
      revolve(p,bright,[[.033,.026],[.055,.035],[.068,.027],[.082,.023],[.34,.023],
        [.35,.037],[.395,.037],[.405,.023],[h-.052,.023],[h-.04,.032],[h,.031]],
        {x,z,steps:15,caps:true})
      p.ball(x,h+.021,z,.045,.045,.045,brass)
      p.cyl(x,.029,z,.028,.028,.028,iron,12,pi/2)
    }
    p.box(k*.437,.386,0,.038,.061,1.859,iron)
    for(const y of [.384,.661,h-.075])p.cyl(0,y,z,.015,.015,.882,brass,12,pi/2)
    for(let i=-3;i<=3;i++){
      p.cyl(i*.114,(h+.315)/2,z,.009,.009,h-.457,brass,10)
      p.ball(i*.114,.669,z,.016,.025,.016,brass)
    }
  }
  for(let i=-8;i<=8;i++)p.box(0,.397,.104*i,.856,.022,.074,oak)
  cushion(p,.402,.923,1.853,.193,cream)
  blanket(p,tint)
  cushion(face(p,0,.708),.579,.759,.371,.165,cream)
}

// A basin with a turned foot and two enamel bands, a ewer and a
// hinged glass on brass pins. Leave room for the towel below the rail.
function washstand(p){
  for(const k of sides){
    for(const j of sides){
      const x=.364*k,z=.183*j
      revolve(p,dark,[[0,.031],[.037,.037],[.067,.029],[.189,.022],[.376,.028],
        [.423,.039],[.454,.031],[.618,.028],[.653,.044],[.731,.044]],{x,z,steps:12,caps:true})
    }
    p.box(k*.309,1.134,-.19,.046,.761,.051,oak)
    p.ball(k*.309,1.537,-.19,.031,.04,.031,wood)
    p.cyl(k*.282,1.231,-.19,.015,.015,.114,brass,12,pi/2)
    p.box(k*.244,1.231,-.19,.044,.531,.048,wood)
    p.box(0,1.231+k*.242,-.19,.465,.044,.048,wood)
    p.box(k*.286,.657,.279,.035,.036,.183,brass)
  }
  p.box(0,1.231,-.191,.453,.471,.015,material('glass','#889593'))
  p.box(0,.207,0,.751,.031,.407,wood)
  p.box(0,.657,0,.788,.142,.429,oak)
  p.box(0,.751,0,.857,.043,.491,stone)
  p.cyl(0,.66,.358,.012,.012,.604,brass,12,pi/2)
  const folds=samples(32,t=>.018*Math.cos(t*pi*8))
  loft(p,cream,[[.369,.316],[.649,.342],[.665,.342],[.673,.348],[.676,.358],[.673,.368],[.665,.374],[.653,.374],[.328,.409],[.323,.411],[.327,.415],[.36,.414]].map(([y,z])=>
    folds.map((a,i)=>[(i/32-.5)*.38,y,z+a*(y>.6?.11:1)])),{closed:false,range:95})
  for(const y of [.346,.362])loft(p,finish('#60748a',24),[y,y+.005].map(v=>
    folds.map((a,i)=>[(i/32-.5)*.38,v,.411-(v-.328)*.035/.325+a])),{closed:false,range:90})
  const q=placed(p,-.123,.039,0,.773)
  revolve(q,china,[[0,.085],[.012,.093],[.027,.101],[.051,.154],[.123,.185],[.134,.196],
    [.146,.195],[.148,.184],[.121,.173],[.056,.139],[.017,.079]],{steps:32,caps:true})
  revolve(q,stripe,[[.118,.184],[.123,.187]],{steps:32})
  const e=face(q,.363,-.046)
  revolve(e,china,[[0,.07],[.01,.075],[.034,.071],[.083,.096],[.137,.099],[.194,.07],
    [.23,.053],[.255,.063],[.277,.071],[.278,.062],[.252,.055],[.216,.05]],{steps:28,caps:true})
  revolve(e,stripe,[[.157,.09],[.166,.087]],{steps:28})
  sweep(e,china,[[.063,.233,0],[.097,.244,0],[.129,.234,0],[.142,.191,0],[.126,.138,0],[.094,.103,0]],
    samples(10,t=>[.009*Math.sin(2*pi*t),.009*Math.cos(2*pi*t)],true),{up:[0,0,1],closed:true})
}

function carpet(f,x,z,w,d,tone){
  const border=material('paint','#cda679')
  f.box(x,.004,z,w,.009,d,tone)
  for(const k of sides){
    for(const t of [.035,.057]){
      f.box(x,.01,z+k*(d/2-t),w-t*2,.002,.009,border)
      f.box(x+k*(w/2-t),.01,z,.009,.002,d-t*2,border)
    }
    for(let i=0;i<w/.019;i++)f.box(x-w/2+.009+.019*i,.003,z+k*(d/2+.018),.007,.004,.042,pale)
  }
}

// Folding luggage trestle, two crossing legs at each end. The silk
// webbing bears the bottom of the case just clear of the hinges.
function luggage(p){
  const hide=finish('#744632',23),web=finish('#965f3f',24)
  for(const k of sides){
    const u=k*.307
    for(const j of sides){
      p.beam(u+j*.014,.013,-j*.175,u+j*.014,.419,j*.179,.031,oak)
      p.box(u+j*.014,.013,-j*.175,.034,.024,.049,wood)
    }
    p.cyl(u+k*.04,.217,0,.016,.016,.019,brass,12,pi/2)
    p.box(0,.416,k*.174,.733,.033,.037,wood)
    p.box(0,.108,k*.09,.621,.019,.022,oak)
  }
  for(let i=-2;i<=2;i++)sweep(p,web,[[i*.137,.415,-.193],[i*.137,.435,-.189],[i*.137,.436,.185],[i*.137,.417,.193]],
    [[-.004,-.026],[.004,-.026],[.004,.026],[-.004,.026]],{up:[1,0,0],closed:true,range:90})
  const side=(y,w,d)=>samples(32,t=>{
    const soft=v=>Math.sign(v)*Math.pow(Math.abs(v),.153)
    return [w*soft(Math.sin(2*pi*t)),y,d*soft(Math.cos(2*pi*t))]
  },true)
  loft(p,hide,[side(.44,.326,.166),side(.448,.339,.181),side(.581,.339,.181),side(.585,.346,.185),
    side(.613,.346,.185),side(.622,.339,.181),side(.628,.311,.162)],{caps:true,range:90})
  for(const k of sides){
    p.box(0,.58,.184*k,.68,.008,.008,oak)
    p.box(.209*k,.631,0,.031,.009,.369,oak)
    for(const j of sides){
      p.box(.209*k,.537,j*.185,.031,.182,.008,oak)
      p.box(.292*k,.582,j*.191,.061,.042,.008,brass)
      p.box(.309*k,.469,j*.183,.062,.057,.006,brass)
      p.box(.339*k,.469,j*.15,.007,.057,.068,brass)
    }
    p.box(.209*k,.548,-.192,.039,.041,.009,brass)
    p.box(.209*k,.549,-.197,.027,.022,.005,oak)
    p.cyl(k*.074,.534,-.193,.014,.014,.027,brass,10,0,pi/2)
    p.box(k*.074,.56,-.217,.019,.064,.019,oak)
  }
  p.cyl(0,.592,-.218,.013,.013,.161,oak,10,pi/2)
}

function coatRail(f,h){
  f.box(0,1.628,.022,.813,.117,.034,oak)
  f.box(0,h-.26,.017,.82,.048,.034,pale)
  f.box(0,h-.233,.02,.82,.017,.042,oak)
  for(const x of [-.269,0,.269]){
    f.box(x,1.631,.047,.034,.094,.013,brass)
    for(const k of sides)f.cyl(x,1.63+.033*k,.056,.005,.005,.006,iron,10,0,pi/2)
    sweep(f,bright,[[x,1.619,.049],[x,1.612,.11],[x,1.624,.125],[x,1.68,.13]],
      samples(10,t=>[.006*Math.sin(2*pi*t),.006*Math.cos(2*pi*t)],true),{closed:true,caps:true,up:[1,0,0]})
    f.ball(x,1.68,.13,.012,.013,.012,brass)
  }
}

function curtains(q,w,h){
  const y=h-.064
  q.cyl(0,y,0,.013,.013,2*w+.133,brass,16,pi/2)
  for(const k of sides){
    q.ball(k*(w+.067),y,0,.023,.023,.023,brass)
    q.box(k*(w+.021),y-.009,-.056,.029,.036,.134,oak)
    const fabric=(height,d,offset=0)=>samples(60,t=>{
      const fold=Math.cos(12*pi*t)
      return [k*(w+.041-d*t),height+.004*fold,offset+.025*fold+.006*Math.cos(t*4*pi)]
    })
    const cloth=finish('#dfceb1',24)
    loft(q,cloth,[fabric(y-.031,.294),fabric(y-.078,.292),fabric(1.534,.254),fabric(1.12,.196),
      fabric(1.051,.187),fabric(.831,.249),fabric(.416,.327),fabric(.369,.323),fabric(.366,.323,-.005),
      fabric(.41,.326,-.006)],{closed:false,range:90})
    loft(q,cream,[fabric(.391,.325,.0013),fabric(.399,.326,.0013)],{closed:false,range:90})
    for(let l=0;l<=6;l++){
      const x=k*(w+.041-.049*l)
      const hoop=samples(20,t=>[x,y+.022*Math.cos(2*pi*t),.022*Math.sin(2*pi*t)],true)
      sweep(q,bright,hoop,samples(8,t=>[.004*Math.sin(2*pi*t),.004*Math.cos(2*pi*t)],true),
        {up:[1,0,0],closed:true,smooth:true,loop:true,range:90})
      q.beam(x,y-.02,.006,x,y-.046,.026,.009,brass)
    }
    // Draw the tie back to its brass hook on the reveal.
    const path=[[w+.037,-.091],[w+.062,-.006],[w+.046,.042],[w-.144,.041],
      [w-.167,.022],[w-.159,-.033],[w+.037,-.091]].map(([x,z])=>[k*x,1.053,z])
    sweep(q,finish('#496355',24),path,[[-.002,-.026],[.002,-.026],[.002,.026],[-.002,.026]],
      {closed:true,range:90})
    q.cyl(k*(w+.037),1.053,-.09,.012,.012,.052,brass,12,0,pi/2)
    q.ball(k*(w+.037),1.053,-.061,.014,.014,.014,brass)
  }
}

function sleeping(f,j,h){
  if(j===3){
    bed(face(f,16.09,4.79),'#72523c')
    carpet(f,17.063,4.229,.539,1.313,'#663b32')
    gasPendant(f,17.36,4.78,2.831,2.038)
    // The shoulder of the chimney enters the attic behind the trunk.
    const {x,z,width,depth,shoulder}=stackFoot(rooms[0]),a=width/2,b=depth/2
    const band=(v,w)=>[[x-a-w,v,z-b-w],[x+a+w,v,z-b-w],[x+a+w,v,z+b+w],[x-a-w,v,z+b+w]]
    // Scribe the lining into the shallower west pitch behind the
    // partition. Its far arris ends just inside the underside.
    const head=band(0,.018).map(([u,,v])=>[u,10.92+(u-16.12)*1.042/2.218-.051-floors[j],v])
    loft(f,reliefColour(lime),[band(0,.109),band(shoulder-floors[j],.018),head],
      {smooth:false,caps:true})
    for(const y of [.079,.157])f.box(x,y,z-b-.119,width+.196,y<.1?.158:.019,.037,oak)
    f.box(17.355,.23,5.397,.617,.46,1.042,wood)
    f.box(17.355,.483,5.397,.645,.049,1.064,oak)
    for(const k of sides){
      f.box(17.355,.51,5.397+k*.358,.648,.011,.071,brass)
      f.box(17.679,.235,5.397+k*.358,.017,.537,.071,brass)
    }
    return
  }
  for(const [i,{a,b,stand,bed:x,light}] of rooms.entries()){
    const t=stand>x?1:-1,z=i>1?2.87:2.37
    bed(face(f,x,4.81),['#843e31','#495c52','#916541','#694439'][(i+j)%4])
    washstand(face(f,stand,4.61,-t*pi/2))
    carpet(f,x+t*.947,4.485,.59,1.609,j===1?'#813827':'#4a4737')
    gasPendant(f,(a+b)/2,4.101,h,Math.min(h-.29,2.12))
    // Curtain track and rings lie clear of the opening iron casements.
    const q=face(f,light,z+.303)
    const w=i===3?.66:1.056
    curtains(q,w,h)
    const side=face(f,t>0?a+(i===0?.222:.065):b-(i===3?.222:.065),4.69,t*pi/2)
    picture(side,0,1.484,0,i+j,.891,h-.26)
    if(i===0||i===3)coatRail(face(side,1.106*t,0),h)
    if((i+j)%2)luggage(face(f,x,3.495))
  }
}

function coffee(f,h){
  // The canted light is deep enough for a table just inside the
  // corners of its sill. Leave the line from door to door unobstructed.
  for(const [x,z,angle,j] of [[15.91,3.341,pi/2,1],[21.953,4.562,0,2],[25.014,2.162,0,1],
    [24.492,4.797,.183,4],[29.932,4.204,pi/2,3]]){
    const t=face(f,x,z,angle)
    teaTable(t,0,0,0,j)
    t.obstacle(0,0,1.757,.844)
  }
  writingDesk(f,15.417,5.914,pi)
  f.obstacle(15.417,5.914,1.604,.833)
  f.obstacle(15.417,4.941,.491,.492)
  for(const [x,z] of [[15.88,3.949],[21.847,4.205],[25.02,3.745],[29.967,4.168]])
    gasPendant(f,x,z,h,2.277)
  for(const [x,z,a,n] of [[14.329,4.041,pi/2,2],[22.119,6.571,pi,1],[31.273,4.253,-pi/2,0]])
    picture(face(f,x,z,a),0,1.63,0,n,1.226,h-.26)
  for(const [x,z,w,d] of [[15.891,3.64,2.528,2.496],[23.093,4.29,4.682,1.999],[29.97,4.135,2.178,2.37]])
    carpet(f,x,z,w,d,'#634237')
}

export function southRooms(yard){
  for(let j=0;j<floors.length;j++){
    const y=floors[j],f=placed(yard,0,0,0,y),h=j<3?floors[j+1]-y-.235:2.8
    boarding(f,j)
    walls(f,j,h)
    if(j<3){
      for(const [i,r] of rooms.entries()){
        const west=i<2,k=i===0?1:-1
        const p=face(f,r.fire,west?5.947:6.225,west?pi+k*pi/4:pi)
        breast(f,r,west,j)
        fire(p,j,h)
        picture(p,0,1.549,.009,i,.604,h-.26)
      }
      for(const s of [westStair,eastStair]){
        if(j===2&&s===westStair)continue
        gasPendant(f,s.x,s.start-.521,h,Math.min(2.183,h-.268))
      }
    }
    if(j)sleeping(f,j,h)
    else coffee(f,h)
  }
  // Lower rooms have plaster ceilings below the sealed eastern roofs.
  yard.box(25.68,8.492,4.745,11.444,.238,3.81,lime)
  yard.box(21.696,8.492,2.644,3.471,.238,.508,lime)
  yard.box(19.968,8.603,4.483,.133,.228,4.237,lime)
}
