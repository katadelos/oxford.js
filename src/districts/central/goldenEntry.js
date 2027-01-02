// Early 1907. Taunt POX0089613 (1906), POX0104085, POX0103694 and Minn
// in Pantin, Oxoniensia XX, pls IV A, V B. The arch is a bay IN from
// the shop pilasters, under a rectangular sign. Pantin fig 15 a–c and
// pp 49, 87 for the timberwork, POX0411297 for its surviving section.
// Positions transverse to the passage are measured from the wheel axis.
import {site} from '../../core/site.js'
import {placed,retain} from '../../core/placement.js'
import {face,pi,sides,slate} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {lettering} from './goldenLettering.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {carving} from '../../architecture/ornament/relief.js'
import {spear,collar} from '../../architecture/craft/wrought.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {revolve,samples,loft} from '../../architecture/geometry/surfaces.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'
import {overGate,privateDoors} from './goldenRooms.js'
import {elevation} from './cornmarket.js'
import {band} from './cornmarketEastJoinery.js'

const oak=material('wood','#493324'),rail=material('wood','#60432d')
const iron=material('iron','#303333'),brass=material('brass','#a58244')
const green='#2e4239',gold='#ecc77e',ivory='#dfd1af'
const stone=material('ashlar','#b9ab93'),lime=material('render','#dfd3b9')
const throat=1.55,span=1.343,ceiling=3.492,depth=9.10,rearHead=3.137
export const crossStreet=()=>site(0,0,327,278.5,pi/2-.3)
const round=profile(.004,-.003,.0005).fillet(.009).ovolo(.012,.017).projection(.009)
  .astragal(.008).scotia(.012,.029).torus(.012,.021).fillet(.004)
  .projection(-.031).points.map(([d,h])=>[-h,d])
const square=profile(.004,.109,.0005).fillet(.008).scotia(.021,.037)
  .torus(.019,.032).fillet(.011).projection(-.009).astragal(.006)
  .projection(-.01).points.map(([d,h])=>[-h,d])
const rim=profile(-.008).projection(.046).fillet(.017).astragal(.008)
  .cymaRecta(.033,.037).fillet(.013).projection(.027).fillet(.027).weather(.108,.018).points

// The small radius at each springing and the long, nearly flat crown
// share a tangent. The point is kept sharp where the two long arcs meet.
function archHead(){
  const r=.306,R=5.14,a=1.202,x=span-r,y=2.526
  const u=x-(R-r)*Math.cos(a),v=y-(R-r)*Math.sin(a)
  const half=[...samples(20,t=>[x+r*Math.cos(t*a),y+r*Math.sin(t*a)]),
    ...samples(25,t=>{
      const b=a+t*(Math.acos(-u/R)-a)
      return [u+R*Math.cos(b),v+R*Math.sin(b)]
    }).slice(1)]
  return [...half.map(([x,y])=>[-x,y]),...half.reverse().slice(1)]
}

// New College on the north spandrel. Two chevrons between three roses.
// Small carving details and proportions are inferred.
function shield(f){
  const p=carving(f,{x:-1.241,y:3.147,z:.158,colour:rail})
  p.slab([[-.102,.106],[.102,.106],[.098,-.025],[.076,-.079],[0,-.147],[-.076,-.079],[-.098,-.025]],0,.024,.005)
  for(const h of [.004,.051])
    p.slab([[-.091,h-.069],[0,h],[.091,h-.069],[.091,h-.093],[0,h-.025],[-.091,h-.093]],.023,.01,.002)
  for(const [x,y] of [[-.057,.057],[.057,.057],[0,-.082]]){
    for(let i=0;i<5;i++){
      const a=i*2*pi/5
      p.oval(x+.015*Math.sin(a),y+.015*Math.cos(a),.029,.011,.011,.009)
    }
    p.oval(x,y,.033,.01,.01,.01)
  }
}

function gateFrame(f){
  const arc=archHead(),spring=arc[0][1],cap=ceiling-.018
  const outline=[[-throat,spring],...arc,[throat,spring],[throat,cap],[-throat,cap]]
  carving(f,{colour:oak,range:640}).slab(outline,-.158,.316)
  for(const k of sides){
    const x=k*(span+throat)/2,w=throat-span
    f.box(x,spring/2,0,w,spring,.316,oak)
    f.box(x,.176,0,w+.037,.554,.379,stone)
    f.box(x,.465,0,w+.014,.037,.341,rail)
    f.obstacle(x,0,w+.038,.38)
    for(const y of [.503,2.373,2.441])for(const h of sides)
      f.cyl(x+h*.058,y,.171,.012,.013,.033,oak,10,0,pi/2)
  }
  const outline3=path=>path.map(([x,y])=>[x,y,.158])
  const jamb=k=>[k*span,.483]
  for(const hand of sides){
    const p=face(f,0,0,hand<0?pi:0)
    runMoulding(p,{plane:'elevation',colour:rail,path:outline3([jamb(-1),...arc,jamb(1)]),section:round})
    runMoulding(p,{plane:'elevation',colour:rail,path:outline3([jamb(-1),[-span,3.301],[span,3.301],jamb(1)]),section:square})
    for(const k of sides){
      const x=k*(span+.103)
      revolve(p,rail,[[.484,.052],[.498,.059],[.517,.059],[.525,.051],[.544,.05],
        [.55,.044],[.59,.03],[2.351,.03],[2.36,.036],[2.378,.036],[2.398,.03],[2.431,.062],
        [2.442,.063],[2.448,.067],[2.461,.067]],{x,z:.169,steps:20,caps:true})
    }
  }
  // Fine fillets frame the triangular fields between the outer order
  // and the arch. They end where their backing tapers into the moulding.
  for(const k of sides){
    const p=carving(f,{colour:rail,z:.159})
    const border=[[1.423,2.812],[1.423,3.331],[.173,3.331],[.691,3.213],[1.043,3.092],[1.303,2.972]]
    p.tube(border.map(([x,y])=>[k*x,y,0]),.009,{loop:true,steps:10})
  }
  shield(f)
}

function gateLeaf(f,k){
  const hand=k<0?1:-1
  // Folded back behind the shaft. Long-edge straps return onto the
  // pintles. The spear row is visible in the surviving boarded leaf.
  const length=1.325,top=2.434,foot=.119
  for(let i=0;i<10;i++){
    const x=(i+.5)*length/10
    f.box(x,(top+foot)/2,0,length/10-.003,top-foot,.058,material('wood',i%3?'#39483c':'#334435'))
    f.box(x+length/20-.004,(top+foot)/2,.03,.005,top-foot,.005,rail)
  }
  const heel=k<0?-.026:length+.026
  for(const y of [foot+.12,1.276,top-.111]){
    f.box(length/2,y,-.048,length,.14,.049,oak)
    f.box(length/2,y,-.081,length,.059,.019,iron)
    f.box(heel+hand*.061,y,0,.061,.063,.141,iron)
    for(const m of sides){
      collar(f,{x:heel,y:y+m*.051,z:.051,r:.038,colour:iron})
      f.cyl(heel-hand*.064,y+m*.096,.009,.014,.014,.173,iron,12,0,pi/2)
    }
    f.cyl(heel,y,.051,.041,.041,.105,iron,18)
    f.box(heel-hand*.064,y-.062,.012,.169,.039,.147,iron)
    f.box(heel+hand*.018,y,.035,.082,.061,.014,iron)
    for(let j=0;j<10;j++){
      const u=(j+.5)*length/10
      f.cyl(u,y,.031,.012,.014,.007,iron,10,0,pi/2)
      f.ball(u,y,.034,.01,.005,.007,iron)
    }
  }
  f.box(length/2,top,0,length+.019,.048,.086,iron)
  for(let i=0;i<15;i++){
    const x=(i+.5)*length/15
    f.cyl(x,top+.063,0,.009,.014,.086,iron,12)
    spear(f,{x,y:top+.093,height:.098,colour:iron})
    collar(f,{x,y:top+.026,r:.016,colour:iron})
  }
  const verge=profile(.024).astragal(.006).fillet(.019).ovolo(.01,.012).projection(-.006).points
  for(const y of [foot,top-.086])
    runMoulding(f,{path:[[0,y,0],[length,y,0]],section:verge,colour:rail})
  const lock=k<0?length-.219:.219
  f.box(lock,1.138,.048,.174,.116,.037,iron)
  f.cyl(lock,1.137,.09,.026,.024,.064,brass,12,0,pi/2)
  f.box(lock,1.135,.13,.128,.027,.031,iron)
  for(const m of sides){
    f.ball(lock+m*.065,1.135,.13,.018,.016,.017,iron)
    for(const j of sides)f.cyl(lock+m*.073,1.138+j*.044,.066,.006,.006,.006,brass,10,0,pi/2)
  }
  const latch=lock+hand*.087
  f.box(latch,1.019,.041,.038,.071,.012,iron)
  f.cyl(latch,1.029,.048,.009,.009,.006,oak,12,0,pi/2)
  f.box(latch,1.013,.049,.009,.025,.005,oak)
  for(const r of [.006,.012])
    f.box(length/2,top-.115+r,.031,length-.056,.003,.003,iron)
}

function bressummer(f,bottom,ornate){
  const d=ornate?.312:.243
  f.box(0,(ceiling+bottom)/2,0,2*throat,ceiling-bottom,d,oak)
  for(const k of sides){
    const p=face(f,0,0,k<0?pi:0)
    if(ornate){
      const section=profile(-.036).fillet(.012).ovolo(.034,.028).fillet(.009).astragal(.01)
        .scotia(.024,.065).torus(.022,.046).projection(-.012).fillet(.047).points
      runMoulding(p,{path:[[-throat,bottom,d/2],[throat,bottom,d/2]],section,colour:rail})
    }
    p.box(0,bottom+.029,d/2,throat*2,.018,.025,rail)
    const x=throat-.068
    f.box(k*x,bottom-.05,0,.136,.102,d+.079,rail)
    f.box(k*x,bottom-.147,0,.112,.094,d+.018,oak)
    f.beam(k*(throat-.018),bottom-.532,0,k*(throat-.485),bottom-.016,0,.119,oak)
    for(const y of [bottom-.192,bottom-.418])
      f.cyl(k*(throat-.495+bottom-y),y,0,.019,.019,.143,rail,12,0,pi/2)
  }
}

function coachway(front,model){
  front.footprint(.0625,-depth/2,front.w,depth)
  front.box(.0625,ceiling+.029,-depth/2,front.w,.059,depth-.32,oak)
  front.box(0,ceiling-.004,-depth/2,2*throat,.009,depth-.02,material('wood','#4b3727'))
  for(let j=0;j<17;j++){
    const x=(j-8)*throat*2/17,w=throat*2/17
    for(const [start,end] of [[0,3.496],[3.496,6.289],[6.289,depth]]){
      const tint=j%5?'#cdbf9f':'#c2b69b'
      front.box(x,ceiling-.011,-(start+end)/2,w-.002,.023,end-start-.002,material('wood',tint))
      front.box(x-w/2+.004,ceiling-.023,-(start+end)/2,.005,.005,end-start-.002,material('wood','#897f66'))
    }
    for(const y of [.242,1.385,2.816,4.032,5.621,6.981,7.882,8.743])
      for(const h of sides)front.cyl(x+h*.056,ceiling-.023,-y,.004,.005,.005,iron,9)
  }
  for(const k of sides){
    const a=k<0?1.676:1.801,t=a-throat
    const p=face(front,k*throat,-depth/2,-k*pi/2)
    const lining=elevation(model,k<0?'tailor':'restaurant',p,{width:depth,base:-.46,top:ceiling,skin:true})
    front.block(k*(throat+t/2),-depth/2,t,depth,false)
    if(t>.16)p.box(0,1.522,-(t+.16)/2,depth,3.94,t-.16,lime)
    // Timber jambs have short stone stools projecting through the skirting.
    for(const u of [-3.496,-6.289]){
      const x=k*(u+depth/2)
      p.box(x,1.648,.019,.242,3.363,.043,rail)
      p.box(x,.208,.051,.292,.412,.111,stone)
      for(const j of sides){
        const r=profile(.042).astragal(.008).ovolo(.007,.012).fillet(.008).points
        runMoulding(p,{plane:'elevation',path:[[x+j*.103,.438,0],[x+j*.103,2.72,0]],
          section:r.map(([d,h])=>[-j*h,d]),colour:oak})
        for(const y of [.51,2.627,2.705])p.cyl(x+j*.059,y,.049,.011,.012,.025,oak,12,0,pi/2)
      }
    }
    const x=k*(depth/2-(k<0?privateDoors.tailor:privateDoors.restaurant))
    // Private door from the gateway in JOJ 10 May 1884 (No. 6).
    // The southern leaf and barred light are conjectural.
    lining.door({id:'private',x,width:.981,height:2.057,sill:.136,kind:'panelled',
      trim:rail.tint,paint:k<0?'#434638':'#593c31',fanlight:'square',fanHeight:.34})
    const [first,last]=[-3.496,-6.289].map(u=>k*(u+depth/2)).sort((a,b)=>a-b)
    for(const [a,b] of [[-depth/2,first-.146],[first+.146,x-.557],[x+.557,last-.146],[last+.146,depth/2]]){
      if(b<=a)continue
      const count=Math.ceil((b-a)/.721),pitch=(b-a)/count
      for(let i=0;i<count;i++){
        const u=a+(i+.5)*pitch
        p.box(u,.162,.014,pitch-.004,.378,.031,stone)
        p.box(u,.326,.032,pitch-.007,.037,.014,material('ashlar','#b19f82'))
      }
      runMoulding(p,{path:[[a,.343,.003],[b,.343,.003]],colour:rail,
        section:profile(-.007).projection(.041).fillet(.018).ovolo(-.019,.016).astragal(.005).points})
    }
    if(k>0){
      lining.opening({id:'borrowed',kind:'fixed',x:-2.811,y:1.832,width:1.313,height:.973,lights:4,rows:3,trim:rail})
      for(let i=-3;i<=3;i++)p.cyl(-2.811+.167*i,1.831,.026,.012,.012,1.094,iron,10)
      for(const y of [1.345,2.315])p.box(-2.811,y,.022,1.454,.039,.058,iron)
    }
    const g=face(front,k*1.438,-1.361,pi/2)
    gateLeaf(k<0?g:face(front,1.438,-2.686,-pi/2),k)
    front.obstacle(k*1.457,-2.023,.149,1.335)
  }
  gateFrame(retain(face(front,0,-1.058),'golden-cross-frame',380))
  bressummer(face(front,0,-3.496),3.185,true)
  bressummer(face(front,0,-6.289),3.241,false)
  // Nearly square rear head under the asymmetrical upper windows.
  const post=face(front,0,-depth+.15,pi)
  bressummer(post,rearHead,false)
  for(const k of sides){
    const x=k*1.464
    post.box(x,1.582,0,.175,3.156,.298,oak)
    post.box(x,1.661,.149,.179,2.886,.046,lime)
    post.box(x,.287,0,.254,.771,.37,stone)
    post.cyl(x,.363,.203,.083,.175,.609,stone,16)
    post.ball(x,.671,.201,.082,.05,.085,stone)
    post.obstacle(x,.09,.309,.516)
  }
}

// Taunt's lamp is round-hooded with pierced vents above tapered glass.
// Its hanger and pipe run back above the lettering to the fascia.
function hotelLamp(f){
  const g=placed(f,-.409,.693,-pi/2,4.341)
  const r=reliefColour(iron)
  g.box(-.307,.117,0,.763,.044,.043,iron)
  g.box(-.554,.003,0,.097,.382,.121,iron)
  for(const y of [-.136,.143])g.cyl(-.493,y,0,.018,.018,.037,brass,12,pi/2)
  g.beam(-.519,-.106,0,-.127,.114,0,.026,iron)
  g.cyl(0,.038,0,.026,.026,.185,iron,16)
  for(const x of [-.487,-.154,-.036]){
    g.box(x,.117,0,.025,.059,.061,brass)
    for(const k of sides)g.cyl(x,.117,k*.031,.008,.008,.009,iron,8,0,pi/2)
  }
  collar(g,{y:.049,r:.034,colour:brass})
  g.cyl(-.622,.425,0,.014,.014,.651,iron,14)
  g.beam(-.622,.747,0,-.71,.766,0,.029,iron)
  g.beam(-.622,.745,0,-.652,.766,0,.032,iron)
  g.cyl(-.628,.667,0,.021,.021,.042,brass,12)
  g.cyl(0,-.571,0,.249,.166,.558,{gas:'#f6e7bd'},8)
  for(let j=0;j<8;j++){
    const p=face(g,0,0,j*pi/4)
    p.beam(0,-.849,.169,0,-.298,.251,.021,iron)
    p.beam(0,-.849,.169,0,-.893,.062,.013,iron)
  }
  revolve(g,r,[[-.924,.043],[-.893,.062],[-.865,.171],[-.849,.182],[-.832,.182],
    [-.832,.165]],{steps:32,caps:true})
  revolve(g,r,[[-.301,.249],[-.297,.302],[-.283,.306],[-.265,.259],[-.216,.245],
    [-.193,.268],[-.181,.259],[-.176,.236],[-.127,.215],[-.084,.179],[-.056,.112],
    [-.053,.084],[-.041,.071],[-.034,.076],[-.021,.054],[-.017,.052],[.006,.044]],
    {steps:48,caps:true,creases:[2,3,5,7,11,13]})
  // Pierced copper collar around the smoke hood. Kick out the lower
  // lip of each ventilator. The gap behind it reads against the hood.
  for(let i=0;i<30;i++){
    const p=face(g,0,0,i*pi/15)
    p.ball(0,-.242,.253,.015,.021,.009,'#1f1d18')
    const hood=samples(10,t=>[.017*Math.cos(t*pi),.021*Math.sin(t*pi)])
    loft(p,r,[0,.011,.018].map(v=>hood.map(([u,y])=>[u,y-.242-v*.45,.25+v])),
      {closed:false,range:185})
  }
}

function hotelSigns(f){
  const w=f.w
  for(const k of sides){
    const x=k*(w/2-.092)
    f.box(x,1.497,.046,.174,3.25,.233,rail)
    f.box(x,1.527,.173,.117,3.04,.059,oak)
    for(const j of sides)f.box(x+j*.067,1.531,.197,.019,2.935,.036,rail)
    for(const y of [.183,.362,2.821,2.932,3.068])f.box(x,y,.119,.196,.063,.28,rail)
    f.box(x,3.344,.137,.197,.566,.323,oak)
    f.box(x,3.569,.119,.252,.163,.495,rail)
    for(let i=-1;i<=1;i++)f.beam(x+i*.057,3.013,.249,x+i*.057,3.492,.371,.042,rail)
  }
  f.box(0,3.301,.088,w,.597,.31,green)
  for(const y of [3.014,3.443])runMoulding(f,{path:[[-w/2,y,.215],[w/2,y,.215]],section:rim,colour:rail})
  lettering(f,'GOLDEN CROSS HOTEL',0,3.298,.243,w-.461,.231,gold,{leaf:true,depth:.018})
  f.box(0,3.621,.209,w,.035,.574,material('lead','#615e5a'))
  // Three separate easings in Taunt's print. The two upper boards
  // have dark borders and remnants of paint, no recoverable wording.
  // Retain the faded ground and interrupted lining without guessing it.
  for(const [x,y,z,b,h] of [[-.013,3.941,.066,2.097,.505],[.035,4.641,.051,1.087,.899]]){
    const p=placed(f,x,z,0,y),a=b/2-.067,v=h/2-.066
    p.box(0,0,0,b,h,.107,material('paint',b>2?'#cdc0a1':'#b8aa8e'))
    const trim=profile(-.007).fillet(.008).astragal(.005).projection(.011)
      .torus(.011,.021).fillet(.012).projection(-.007).points
    runMoulding(p,{plane:'elevation',path:[[-a,-v,.061],[a,-v,.061],[a,v,.061],[-a,v,.061]],
      section:trim.map(([d,y])=>[-y,d]),loop:true,colour:rail})
    for(const k of sides){
      p.box(k*(b/2-.023),0,.052,.053,h,.091,oak)
      p.box(0,k*(h/2-.021),.052,b,.046,.089,oak)
      p.box(k*(a-.025),0,.054,.006,2*v-.044,.003,'#947643')
      p.box(0,k*(v-.025),.054,2*a-.044,.006,.003,'#947643')
      for(const j of sides){
        p.cyl(k*(b/2-.023),j*(h/2-.076),.101,.007,.007,.008,brass,10,0,pi/2)
        const u=k*(a-.062),t=j*(v-.062)
        p.box(u,t,.054,.031,.031,.003,'#957c4d',0,pi/4)
        p.cyl(u,t,.056,.009,.009,.003,ivory,16,0,pi/2)
      }
    }
    // Islands of the earlier darker coat at the exposed upper edge.
    const faded=carving(p,{colour:material('paint',b>2?'#b8a888':'#a39170'),z:.054})
    const remnants=b>2?[[-.71,.23,.113],[-.28,.29,.065],[-.035,-.31,.067],[.41,.44,.135],[.81,.16,.049]]:
      [[-.527,.53,.071],[-.369,.57,.042],[-.256,-.15,.032],[.173,.291,.093],[.364,-.039,.054]]
    for(const [u,t,r] of remnants){
      const edge=samples(24,q=>{
        const j=2*pi*q,l=r*(1+.16*Math.sin(3*j)+.12*Math.cos(7*j))
        return [a*(u+l*Math.cos(j)),v*(t+1.62*l*Math.sin(j))]
      },true)
      faded.slab(edge,0,.001)
    }
    p.box(0,h/2+.009,.069,b+.04,.021,.138,material('lead','#746c61'),0,0,.054)
  }
  // Offset from the wheel line, with a board facing both approaches.
  const x=-.305,y=2.684,z=-.21
  f.box(x,y,z,.837,.297,.061,green)
  for(const k of sides){
    lettering(face(f,x,z+k*.031,k<0?pi:0),'BILLIARDS',0,y,0,.764,.183,ivory)
    const u=x+k*.322
    f.box(u,3.098,z,.031,.693,.036,brass)
    f.box(u,2.832,z,.064,.037,.087,brass)
    f.box(x+k*.411,y,z,.027,.292,.075,brass)
    for(const h of [2.832,3.163,3.425])collar(f,{x:u,y:h,z,r:.022,colour:brass})
    for(const j of sides)f.cyl(u,2.831,z+j*.045,.008,.008,.011,iron,8,0,pi/2)
    f.box(x,y+k*.139,z,.856,.016,.072,brass)
  }
  f.box(x,3.398,z,.886,.149,.179,oak)
  f.box(x,3.453,z,1.089,.053,.271,rail)
  for(const k of sides){
    const u=x+k*.322
    f.box(u,3.296,z,.124,.055,.17,iron)
    f.box(u,3.372,z,.124,.145,.204,iron)
    for(const h of [3.346,3.397])f.cyl(u,h,z,.012,.013,.226,brass,10,0,pi/2)
  }
  hotelLamp(f)
}

// The right-hand sash over the coachway belongs to Shepherd. Above
// the pipe are two very narrow boxes and a smaller central light. The
// plaster is blind on Cornmarket all the way up to the parapet.
export function goldenEntrance(){
  const frame=crossStreet(),w=3.477,h=9.827,centre=.0625
  const s=face(frame,centre,0)
  const model=building(s,{id:'cornmarket/5',period:1907,width:w,depth,eaves:h,roof:{kind:'hipped',rise:1.416},wall:lime,
    source:'Taunt POX0089613, POX0104085, POX0103694. Pantin 1955 fig 15 a–c and pls IV A, V B. POX0411297.',
    inferred:'Section of the buried bents, lamp suspension, position of side doors, paint and fittings. Upper rooms shared by 4 and 6.'})
  const front=elevation(model,'front',s,{base:ceiling,skin:true})
  // Stop the plaster above the oak arris so the full soffit reads from the yard.
  const yard=elevation(model,'yard',face(s,0,-depth,pi),{base:rearHead+.014,skin:true})
  model.part('carriageway',{kind:'passage',width:2*span,height:rearHead,x:-centre})
  frame.w=w
  coachway(frame,model)
  hotelSigns(front)
  overGate(front,yard)
  front.box(0,h+.182,-.11,w,.369,.22,lime)
  band(front,h-.228)
  front.box(0,h+.377,-.078,w,.053,.311,stone)
  downpipe(yard,{path:[[-.881,6.44,.18],[-.881,6.171,.18],[-.755,6.099,.089],[1.59,6.067,.089],
    [1.618,3.778,.109],[1.582,3.412,.255],[1.582,.134,.255],[1.582,.081,.39]],radius:.047})
  downpipe(yard,{path:[[-1.614,9.538,.215],[-1.614,9.355,.215],[-1.614,9.274,.136],[-1.614,5.567,.136],[-1.42,5.416,.118],
    [-1.42,3.811,.118],[-1.615,3.474,.234],[-1.615,.211,.234],[-1.615,.113,.347]],radius:.052})
  gutter(yard,{path:[[-w/2,h+.048,.094],[w/2,h+.048,.094]]})
  for(const k of sides)front.gable(k*(w/2-.077),h,-2.624,.154,1.935,5.12,lime)
  roofPlanes(front,{wings:[{z:-2.624,y:h+.082,width:w,depth:5.12,rise:1.935},
    {z:-6.109,y:h+.082,width:6.416,depth:w,rise:1.416,yaw:pi/2,hip:[0,1.758]}],
    colour:material('slate',slate),thickness:.134})
}
