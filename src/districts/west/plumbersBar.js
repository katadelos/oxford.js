// Plumbers Arms, Speedwell Street, 1911. The fit-out and game are conjectural.
// Compare the mirrored shelves at the Haunch of Venison (NHLE 1273531)
// and the copper on the 1895 servery at Whitelock's (NHLE 1255825).
// A short dresser leaves a passage round the free end of the counter.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {loft,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {panel} from '../../architecture/craft/oak.js'
import {aleGlass,bottle,whisky,syphon} from '../../architecture/barStock.js'
import {beerEngine,tankard,goblet} from '../../architecture/innFittings.js'
import {changeDish,matchStand} from '../north/eagleRoomDetails.js'
import {black,old,brass,steel,ebony,nut,elm,edge,silver,frame,finish,turned,pipe} from '../north/lambCabinet.js'

const copper=material('brass','#b96940'),bright=material('brass','#df9561')
const oak=material('wood','#73422b'),deal=material('wood','#bb8955')
const dark=material('wood','#552b1d'),blue=material('paint','#345368')
const cream=material('tile','#ebe0bb'),slate=material('cutSlate','#414544')
const top=1.017,centre=.5125,range=95

// Haystack measure after Eron Johnson M2613, 19th c., quart,
// 5½ in across the foot and 7¼ in high. Let the pouring lip flare
// opposite the strap. Turn the sheet back inside the rolled mouth.
function measure(p,pints){
  const scale=Math.cbrt(pints/2)
  const shape=[[0,.068],[.003,.07],[.007,.07],[.009,.067],[.044,.064],[.09,.056],
    [.116,.048],[.126,.039],[.13,.034],[.142,.033],[.154,.034],[.162,.04],[.179,.044],
    [.182,.046],[.184,.045],[.184,.043],[.18,.042],[.162,.038],[.154,.032],
    [.142,.031],[.13,.032],[.122,.041],[.104,.05],[.045,.062],[.005,.065]]
  const point=(y,r,a)=>{
    const lip=Math.max(0,(y-.154)/.03)*Math.max(0,-Math.sin(a))**12
    return [scale*(r*Math.sin(a)-.019*lip),scale*y,scale*r*Math.cos(a)]
  }
  loft(p,finish(copper),shape.map(([y,r])=>samples(36,t=>point(y,r,t*2*pi),true)),{range,caps:true})
  for(const [h,r] of [[.006,.071],[.122,.044],[.142,.034]])
    p.cyl(0,h*scale,0,r*scale,r*scale,.0028*scale,bright,24)
  const strap=[[.031,.147],[.047,.155],[.062,.162],[.077,.163],[.089,.156],
    [.098,.14],[.099,.121],[.094,.098],[.08,.077],[.064,.065],[.06,.061]]
  sweep(p,finish(copper),strap.map(([x,y])=>[x*scale,y*scale,0]),
    [[-.002,-.01],[.001,-.01],[.002,-.008],[.002,.008],[.001,.01],[-.002,.01]],
    {up:[0,0,1],closed:true,smooth:true,scale:()=>scale,range,caps:true})
  for(const [x,y] of [[.036,.15],[.063,.064]]){
    for(const k of sides)p.ball(x*scale,y*scale,k*.006*scale,.003,.003,.003,bright)
  }
  p.cyl(0,.164*scale,.041*scale,.009*scale,.009*scale,.003,steel,14,0,pi/2)
}

// The hinged leaves below the shallow drawers share the same pitch
// on both sides of the serving way. A finger can curl under the cup.
function cupboard(p,w){
  panel(placed(p,0,0,0,.078),{width:w-.008,height:.608,colour:oak})
  p.box(0,.772,-.009,w-.009,.153,.039,nut)
  frame(p,0,.772,.011,w-.089,.109,elm,.012)
  for(const k of sides){
    const x=k*.086
    p.cyl(x,.785,.014,.014,.014,.009,old,16,0,pi/2)
    p.cyl(x,.785,.019,.004,.004,.004,brass,12,0,pi/2)
    p.box(x,.785,.022,.006,.001,.001,black)
    p.cyl(-w/2+.012,.382+k*.209,.013,.006,.006,.067,brass,10)
  }
  loft(p,finish(old),samples(15,t=>{
    const u=Math.cos(pi*t),v=Math.sin(pi*t)
    return [[u*.087,.775+.039*v,.015],[u*.076,.77+.036*v,.03+.016*v],
      [u*.075,.764,.029+.017*v],[u*.075,.762,.026+.017*v]]
  }),{closed:false,range})
  p.cyl(w/2-.045,.603,.016,.011,.014,.021,old,12,0,pi/2)
  p.ball(w/2-.045,.603,.039,.019,.019,.02,brass)
}

function ledge(p,w,y,guard){
  p.box(0,y-.016,.186,w,.032,.224,oak)
  edge(p,0,y-.041,.298,w,nut)
  for(const k of sides){
    const x=k*(w/2-.091)
    p.box(x,y-.09,.104,.026,.153,.046,dark)
    p.beam(x,y-.155,.116,x,y-.042,.256,.024,nut)
    if(guard){
      p.cyl(x,y+.039,.28,.006,.009,.078,brass,12)
      p.ball(x,y+.077,.28,.01,.01,.01,brass)
    }
  }
  if(guard)p.cyl(0,y+.067,.28,.005,.005,w-.171,brass,12,pi/2)
}

// A shallow white sink let through the dresser. Leave a strip of
// zinc on either hand for draining. The overflow is below the rim.
function sink(p){
  for(const k of sides){
    p.box(k*.446,.896,.21,.422,.024,.315,steel)
    for(let i=-5;i<=5;i++)p.box(.446*k+.034*i,.91,.216,.008,.004,.245,old)
    for(let i=-1;i<=1;i++){
      const x=.446*k+i*.113
      if(k>0)aleGlass(p,x,.912,.254,0)
      else whisky(p,x,.912,.242,0)
    }
  }
  const tray=(a,b,y)=>[[-a,y,.231-b],[-a,y,.231+b],[a,y,.231+b],[a,y,.231-b]]
  loft(p,finish(cream),[tray(.216,.116,.803),tray(.243,.141,.902),tray(.24,.139,.916),
    tray(.221,.119,.916),tray(.216,.114,.91),tray(.202,.102,.813)],{smooth:false,range,caps:true})
  p.cyl(0,.814,.21,.029,.03,.004,steel,16)
  for(const i of [-1,0,1])p.box(.01*i,.816,.21,.005,.001,.031,black)
  p.box(0,.886,.122,.059,.009,.006,black)
  pipe(p,[[0,1.076,.074],[0,1.076,.196],[0,1.072,.211],[0,1.06,.22],[0,1.032,.22]],.014,old)
  p.cyl(0,1.076,.098,.04,.04,.018,brass,18,0,pi/2)
  p.cyl(0,1.098,.163,.009,.016,.067,brass,14)
  p.cyl(0,1.132,.163,.007,.007,.076,old,10,pi/2)
  for(const k of sides)p.ball(k*.036,1.132,.163,.01,.01,.01,brass)
  p.cyl(0,1.034,.22,.018,.018,.007,brass,16)
}

function dresser(f){
  const p=face(f,centre,-7)
  p.obstacle(0,.19,3.6,.38)
  p.box(0,.389,.133,3.516,.778,.266,dark)
  p.box(0,.043,.161,3.547,.086,.322,ebony)
  for(const k of sides)p.box(k*1.747,.461,.151,.034,.763,.302,nut)
  for(let j=0;j<6;j++){
    const x=(j-2.5)*.584,q=face(p,x,.291)
    if(j===2||j===3){
      panel(placed(q,0,0,0,.08),{width:.578,height:.753,colour:nut})
      q.ball(j===2?.248:-.248,.721,.023,.019,.019,.022,brass)
    }else cupboard(q,.584)
  }
  // Four rails round the cutout keep the basin open down to the waste.
  for(const k of sides)p.box(k*1.015,.87,.182,1.542,.064,.364,oak)
  p.box(0,.87,.044,.488,.064,.088,oak)
  p.box(0,.867,.353,.488,.058,.022,oak)
  edge(p,0,.843,.344,3.572,nut)
  p.box(0,1.56,.034,3.503,1.591,.068,dark)
  for(let j=0;j<4;j++)for(let i=-6;i<=6;i++){
    const x=.1*i
    p.box(x,.949+j*.1,.074,.098,.098,.015,j===3?blue:cream)
    if(j===3)p.box(x,1.249,.082,.042,.042,.004,cream,0,pi/4)
  }
  sink(p)
  silver(p,0,1.819,.098,1.313,1.038)
  ledge(p,1.372,1.43,false)
  for(const k of sides){
    const q=face(p,1.209*k,0)
    q.box(0,1.608,.072,.949,1.412,.01,blue)
    for(const y of [1.317,1.744])ledge(q,.94,y,true)
    // At the open end keep a run of stoneware bottles together.
    for(let i=-3;i<=3;i++){
      const x=i*.118
      bottle(q,x,1.744,.168,k>0?i+3:i<0?0:3,k>0?'wine':'beer')
      if(k>0)bottle(q,x,1.317,.156,i<1?4:1,'beer')
      else if(i%2===0)tankard(q,x,1.317,.195,false,pi/2)
      else goblet(q,x,1.317,.186)
      if(k>0&&i<=0)syphon(q,x,.902,.156,i*.27)
      else bottle(q,x,.902,.159,i+4,'beer')
      aleGlass(q,x,.902,.29,0)
    }
    for(const [x,n] of [[.123,4],[.372,2],[.552,1]])
      measure(placed(p,k*x,.19,k>0?pi-.31:-.31,1.43),n)
    for(const u of [.707,1.711]){
      const x=k*u
      p.box(x,1.59,.16,.072,1.379,.19,oak)
      p.box(x,1.012,.26,.113,.221,.128,dark)
      p.box(x,2.186,.259,.113,.187,.128,dark)
      turned(p,x,1.119,.27,nut,[[0,.066],[.021,.067],[.036,.046],[.066,.039],
        [.114,.054],[.143,.053],[.207,.029],[.231,.044],[.248,.032],
        [.719,.029],[.738,.043],[.759,.032],[.911,.039],[.942,.056],[.981,.059]])
      for(const h of [1.165,1.354,1.858,2.039])p.cyl(x,h,.27,.044,.044,.005,brass,20)
      for(const h of [1.012,2.186]){
        p.cyl(x,h,.328,.038,.038,.014,nut,16,0,pi/2)
        p.ball(x,h,.334,.026,.026,.013,old)
      }
    }
  }
  // A thin segmental valance echoes the street lights. Follow the
  // soffit with a brass bead from one square head block to the other.
  const arc=samples(28,t=>[1.3*t-.65,2.122+.122*4*t*(1-t)])
  loft(p,finish(oak),[.137,.316].map(z=>[...arc,[.65,2.288],[-.65,2.288]].map(([x,y])=>[x,y,z])),
    {range,caps:true,smooth:false})
  pipe(p,arc.map(([x,y])=>[x,y+.018,.316]),.006,brass,[0,0,1])
  for(const k of sides){
    p.box(k*1.209,2.204,.188,.902,.161,.249,nut)
    frame(p,k*1.209,2.205,.312,.811,.093,elm,.014)
  }
  p.box(0,2.316,.159,3.528,.084,.318,oak)
  course(p,finish(nut),[[-1.762,2.279,0],[-1.762,2.279,.317],[1.762,2.279,.317],[1.762,2.279,0]],
    profile(-.01).projection(.021).ovolo(.013,.016).fillet(.012).astragal(.005)
      .cymaRecta(.021,.032).fillet(.013).points,{range})
  p.box(0,2.372,.187,3.626,.02,.374,ebony)
}

// Carry the copper over a rounded corner, then dress it down the
// edge to the brass binding. Keep the keeper's edge square under the
// engine. All projections on the public side stay inside the nosing.
function nosing(p){
  const a=1.8175,b=.26,r=.073
  const rail=[[-a,.934,-.275],
    ...samples(8,t=>[-a+r*(1-Math.cos(t*pi/2)),.934,b-r*(1-Math.sin(t*pi/2))]),
    ...samples(8,t=>[a-r*(1-Math.sin(t*pi/2)),.934,b-r*(1-Math.cos(t*pi/2))]),
    [a,.934,-.275]]
  loft(p,finish(oak),[rail,rail.map(([x,,z])=>[x,1.011,z])],{smooth:false,range,caps:true})
  loft(p,finish(copper),[rail.map(([x,,z])=>[x,1.011,z]),rail.map(([x,,z])=>[x,top,z])],
    {smooth:false,range,caps:true})
  course(p,finish(nut),rail,profile(-.033,-.053).projection(.011).cymaReversa(.027,.037)
    .fillet(.012).astragal(.007).fillet(.032).points,{range})
  course(p,finish(brass),rail,[[-.003,.027],[.011,.027],[.013,.03],[.013,.041],[0,.041]],{range})
  course(p,finish(bright),rail,[[-.003,.041],[.01,.041],[.015,.048],[.015,.071],
    [.012,.078],[.005,.083],[-.003,.083]],{range})
  for(let j=-11;j<=11;j++){
    p.cyl(.151*j,.967,.273,.003,.004,.003,old,9,0,pi/2)
    p.box(.151*j,.967,.275,.004,.001,.001,black)
  }
}

function counter(f){
  const p=face(f,centre,-5.525)
  p.obstacle(0,0,3.665,.55)
  p.box(0,.459,-.006,3.452,.918,.273,dark)
  p.box(0,.056,-.004,3.538,.112,.389,ebony)
  p.box(0,.902,0,3.595,.086,.46,oak)
  const span=.56
  for(let i=-3;i<=3;i++){
    const x=i*span
    if(i<3){
      const u=x+span/2
      panel(placed(p,u,.149,0,.123),{width:span-.042,height:.738,colour:oak})
      cupboard(face(p,u,-.162,pi),span)
    }
    p.box(x,.492,.165,.076,.766,.119,nut)
    for(const h of [.143,.814])p.box(x,h,.166,.101,.078,.138,dark)
    for(const j of [-1,0,1])p.cyl(x+.017*j,.477,.224,.006,.006,.564,elm,9)
    p.ball(x,.814,.237,.029,.029,.011,old)
    if(i%2){
      // The short struts bear into sockets on the uprights. Round
      // both ends back into their posts to avoid a projecting cap.
      p.cyl(x,.183,.22,.019,.019,.061,old,14,0,pi/2)
      p.cyl(x,.183,.249,.026,.026,.046,brass,16,pi/2)
      p.cyl(x,.094,.249,.011,.015,.167,old,12)
      p.cyl(x,.013,.249,.026,.031,.026,brass,14)
    }
  }
  pipe(p,[[-1.716,.183,.177],[-1.716,.183,.228],[-1.708,.183,.242],[-1.69,.183,.249],
    [1.69,.183,.249],[1.708,.183,.242],[1.716,.183,.228],[1.716,.183,.177]],.017,brass)
  for(const k of sides)panel(placed(p,k*1.74,0,k*pi/2,.104),{width:.444,height:.762,colour:nut})
  edge(p,0,.852,.215,3.487,nut)
  nosing(p)

  // The transfer at x=0 and the first 230 mm in front of the keeper
  // stay clear, even under the drip trough. The moving pivot is over
  // (.770,-5.610), 145 mm off the centreline of the pull stance.
  const x=.915-.145+.1245,z=-6.1+.49-.041
  f.box(x,.997,z-.179,1.096,.04,.058,copper)
  for(const k of sides)f.beam(x+k*.455,.844,-5.694,x+k*.455,.976,z-.183,.024,black)
  beerEngine(f,x,top,z,4,1,.14)
  const q=placed(f,0,-5.525,0,top)
  changeDish(q,-.529,.001,-.083)
  matchStand(q,-.808,0,.11)
  tankard(q,-1.116,0,.084,false,-.36)
  // A draining grid near the closed end. The battens bear on the
  // long ledges, with daylight between them above the zinc pan.
  const tray=face(q,1.924,-.071)
  tray.box(0,.007,0,.564,.014,.301,steel)
  for(const k of sides){
    tray.box(0,.014,k*.145,.564,.027,.012,old)
    tray.box(k*.277,.014,0,.011,.027,.281,old)
  }
  for(let i=-7;i<=7;i++)tray.box(i*.037,.032,0,.019,.009,.299,elm)
  for(let i=-1;i<=1;i++){
    whisky(tray,.135*i,.0365,-.068,0)
    aleGlass(tray,.135*i,.0365,.064,0)
  }
  syphon(q,2.116,0,.16,.47)
  goblet(q,1.963,0,.154)
}

// A pair of kitchen chairs. Bore the rails on the rake of the back
// legs. Each bowed slat lands on that line at both ends. Keep the
// centre of the elm seat at 450 mm for services/town/plumbers.rs.
function chair(p){
  p.obstacle(0,-.011,.444,.442)
  const rake=y=>-.179-(y-.45)*.129
  for(const k of sides){
    const x=k*.178
    turned(p,x,0,.154,nut,[[0,.02],[.021,.023],[.046,.016],[.189,.02],[.214,.024],
      [.239,.019],[.263,.029],[.281,.031],[.316,.021],[.342,.022],[.413,.021]])
    p.beam(x,0,rake(0),x,.946,rake(.946),.038,oak)
    p.ball(x,.948,rake(.946),.022,.017,.022,nut)
    p.box(x,.369,0,.033,.083,.321,nut)
    for(const y of [.142,.203])p.beam(x,y,rake(y),x,y,.155,.02,oak)
    p.box(0,.371,k*.157,.348,.074,.034,nut)
  }
  p.cyl(0,.169,.154,.011,.011,.352,oak,12,pi/2)
  const corners=samples(32,t=>{
    const u=Math.sin(2*pi*t),v=Math.cos(2*pi*t)
    const square=a=>Math.sign(a)*Math.sqrt(Math.abs(a))
    return [(.204+.016*v)*square(u),.2*square(v)]
  },true)
  loft(p,finish(elm),[[.408,.976],[.414,1],[.445,1],[.45,.978]].map(([y,s])=>
    corners.map(([x,z])=>[x*s,y,z*s])),{range,caps:true})
  for(const h of [.596,.722,.863]){
    const r=h>.8?.042:.029
    const slat=samples(12,t=>[(t-.5)*.356,h+.068*t*(1-t),rake(h)-.122*t*(1-t)])
    sweep(p,finish(nut),slat,[[-.01,-r],[.006,-r],[.011,.004-r],[.011,r-.004],
      [.006,r],[-.01,r]],{closed:true,caps:true,range})
    pipe(p,slat.map(([x,y,z])=>[x,y+r-.009,z+.011]),.003,elm)
    for(const k of sides)p.cyl(k*.178,h,rake(h)+.02,.006,.006,.003,elm,10,0,pi/2)
  }
}

// Two cast ends to the table, with a stretcher pinned through the
// bosses. The long inner scroll of each foot leaves an open spandrel.
function table(p){
  p.obstacle(0,0,.96,.72)
  for(const k of sides){
    const x=k*.356
    p.box(x,.673,0,.077,.074,.641,oak)
    turned(p,x,.065,0,black,[[0,.035],[.031,.049],[.082,.033],[.111,.048],[.157,.045],
      [.179,.033],[.198,.041],[.208,.031],[.467,.027],[.496,.043],[.542,.051],[.579,.068]])
    p.cyl(x+k*.046,.2,0,.03,.03,.024,black,16,pi/2)
    p.cyl(x+k*.066,.2,0,.017,.017,.019,old,6,pi/2)
    for(const j of sides){
      const foot=face(p,x,0,j<0?pi:0)
      pipe(foot,[[0,.103,0],[0,.116,.054],[0,.112,.112],[0,.08,.183],[0,.052,.23],
        [0,.046,.28]],.02,black,[1,0,0])
      pipe(foot,[[0,.41,.023],[0,.32,.037],[0,.252,.08],[0,.206,.151],[0,.185,.211],
        [0,.161,.236],[0,.122,.234],[0,.104,.205],[0,.127,.182],[0,.147,.202]],.011,black,[1,0,0])
      foot.beam(0,.466,.011,0,.643,.265,.035,black)
      foot.beam(0,.075,.19,0,.116,.226,.017,black)
      foot.cyl(0,.023,.266,.029,.035,.046,black,16)
    }
  }
  p.cyl(0,.2,0,.016,.016,.78,black,14,pi/2)
  const lip=[[-.464,.695,.344],[.464,.695,.344],[.464,.695,-.344],[-.464,.695,-.344]]
  course(p,finish(ebony),lip,profile(-.043,-.019).projection(.047).astragal(.006)
    .ovolo(.008,.012).fillet(.011).points,{loop:true,caps:false,range})
  for(let i=0;i<4;i++){
    const z=(i-1.5)*.18
    p.box(0,.73,z,.96,.04,.179,i%2?deal:elm)
    for(const k of sides)p.cyl(k*.356,.75,z,.006,.006,.001,oak,12)
  }
}

// London Fine 18.6359, c.1900, 400 × 635 × 40 mm mahogany with
// a brass catch and slate edges. Five coins and chalked scores after
// Reading Museum H273. The last coin projects over the free edge.
function shove(p){
  const step=.0381,bed=i=>.14+i*step
  p.box(0,.02,.3175,.4,.04,.635,dark)
  p.box(0,-.011,-.006,.347,.027,.013,oak)
  for(const k of sides){
    const score=k<0?[2,1,0,2,3,1,2,2,1]:[3,2,0,1,2,1,2,2,0]
    for(let i=0;i<9;i++){
      const x=k*.178,z=bed(i+.5)
      p.box(x,.04,z,.041,.001,step-.002,slate)
      for(let j=0;j<score[i];j++)p.box(x+.009*(j-1),.041,z,.002,.001,.021,cream,k*.132)
    }
    p.box(k*.157,.04,bed(4.5),.0016,.001,step*9,cream)
    p.box(k*.198,.055,.545,.004,.03,.18,old)
    for(const z of [.473,.601])p.cyl(k*.2,.056,z,.003,.003,.003,brass,10,pi/2)
  }
  p.box(0,.055,.633,.393,.03,.004,brass)
  for(let i=0;i<=9;i++)p.box(0,.04,bed(i),.399,.001,.0015,cream)
  pipe(p,samples(32,t=>[.136*Math.cos(pi*t),.04,bed(9)+.136*Math.sin(pi*t)]),.001,cream)
  for(const [x,z] of [[-.059,bed(6.5)],[-.032,bed(6.93)],[.028,bed(3.55)],[.094,bed(2.49)],[-.05,.008]]){
    p.cyl(x,.0415,z,.0127,.0127,.002,copper,24)
    p.cyl(x,.0425,z,.011,.011,.0006,bright,24)
  }
}

export function plumbersBar(f){
  dresser(f)
  counter(f)
  const game=face(f,1.42,-1.51)
  for(const k of sides)chair(face(game,0,k*.73,k>0?pi:0))
  table(game)
  const q=placed(game,0,0,0,.75)
  shove(face(q,-.48,0,pi/2))
  q.cyl(.271,.005,-.104,.005,.005,.078,cream,9,0,pi/2,.37)
  matchStand(q,.367,0,.132)
  bottle(q,.39,0,-.192,3,'beer')
  tankard(q,.271,0,.237,false,.47)
}
