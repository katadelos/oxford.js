// A reconstruction. Compare the curved mahogany top, fluted divisions
// and three mirrored bays at the George, D'Arblay Street (1897, Historic
// England 1395110). Use plain rectangular mirrors and a much lower rack
// in Jericho. No brewery lettering or stock list is attested here.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {loft,samples} from '../../architecture/geometry/surfaces.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {panel} from '../../architecture/craft/oak.js'
import {aleGlass,bottle,syphon,whisky} from '../../architecture/barStock.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {beerEngine,tankard,goblet} from '../../architecture/innFittings.js'
import {changeDish,matchStand} from '../north/eagleRoomDetails.js'
import {black,old,brass,ebony,nut,elm,steel,edge,silver,frame,finish,turned,pipe} from '../north/lambCabinet.js'

const red=material('wood','#703624'),plum=material('wood','#50281f')
const green=material('paint','#274938'),white=material('paint','#e8d6ab')
const range=95,top=1.017

// One moulded tongue over the front lip of a shelf. Low gallery
// spindles leave room to tip a bottle out beneath the upper shelf.
function shelf(p,y,width){
  p.box(0,y-.014,.178,width,.028,.224,nut)
  p.box(0,y-.019,.286,width,.027,.014,plum)
  p.cyl(0,y-.019,.293,.006,.006,width,elm,10,pi/2)
  for(const x of [-.43*width,0,.43*width]){
    turned(p,x,y,.267,old,[[0,.015],[.009,.014],[.016,.007],[.053,.007],
      [.062,.011],[.072,.011],[.076,.006],[.085,.01],[.093,.004]],12)
    p.beam(x,y-.124,.065,x,y-.026,.218,.026,plum)
  }
  p.cyl(0,y+.067,.267,.005,.005,width-.052,brass,12,pi/2)
}

// The palm fits the hollow below a pressed brass pull. Slotted heads
// straddle its opening. The lock sits just above the staff's fingers.
function drawer(p,w){
  p.box(0,0,0,w-.005,.146,.035,red)
  frame(p,0,0,.018,w-.056,.111,nut,.009)
  p.box(0,-.016,.024,.117,.044,.014,old)
  const bow=samples(12,t=>[.05*Math.cos(pi*t),-.03+.035*Math.sin(pi*t)])
  loft(p,finish(brass),[[1,.03],[.991,.045],[.921,.056],[.821,.061]]
    .map(([u,z])=>bow.map(([x,y])=>[x*u,y*u,z])),{closed:false,range})
  for(const k of sides){
    p.cyl(k*.054,-.018,.032,.004,.004,.004,brass,10,0,pi/2)
    p.box(k*.054,-.018,.034,.007,.001,.001,black,0,.91*k)
  }
  p.cyl(0,.029,.019,.014,.014,.004,old,16,0,pi/2)
  p.cyl(0,.032,.021,.004,.004,.001,black,9,0,pi/2)
  p.box(0,.026,.021,.004,.009,.001,black)
}

function cupboard(p,w){
  panel(placed(p,0,0,0,.087),{width:w-.008,height:.598,colour:red})
  for(const k of sides)p.cyl(-w/2+.016,.38+k*.223,.006,.006,.006,.061,old,12)
  p.cyl(w/2-.052,.592,.013,.017,.017,.019,old,16,0,pi/2)
  p.ball(w/2-.052,.592,.033,.014,.014,.019,brass)
  drawer(placed(p,0,.005,0,.766),w)
}

function upright(p,x){
  for(const y of [.979,2.139]){
    p.box(x,y,.167,.099,.143,.26,plum)
    p.box(x,y,.304,.073,.084,.021,red)
    p.box(x,y,.314,.039,.039,.008,elm,0,pi/4)
    p.ball(x,y,.319,.011,.011,.005,old)
  }
  turned(p,x,1.045,.26,red,[[0,.061],[.017,.063],[.029,.041],[.049,.046],[.058,.035],
    [.114,.047],[.171,.043],[.21,.029],[.225,.042],[.238,.034],[.248,.04],[.266,.032],
    [.784,.026],[.8,.038],[.812,.032],[.818,.036],[.856,.03],[.882,.049],[.92,.042],
    [.934,.059],[.978,.048],[.986,.058],[1.026,.064]])
  for(const y of [1.081,1.284,1.851,2.034])p.cyl(x,y,.26,.046,.046,.007,old,18)
}

// Pewter measures hang from their handles on a row of cup hooks.
// Each hook bends up beyond the bow and leaves the rim free below.
function measures(p){
  for(let j=-3;j<=3;j++){
    const x=j*.153
    p.cyl(x,2.016,.242,.014,.014,.009,old,14)
    pipe(p,[[x,2.016,.242],[x,1.949,.242],[x,1.941,.249],[x,1.939,.283],
      [x,1.948,.293],[x,1.971,.293]],.0035,brass,[1,0,0])
    tankard(p,x-.061,1.83,.269,false)
  }
}

function dresser(p){
  p.obstacle(0,.2,4.07,.4)
  p.box(0,.425,.143,3.969,.85,.286,ebony)
  p.box(0,.041,.168,3.997,.082,.336,plum)
  p.box(0,.877,.199,4.047,.062,.398,red)
  edge(p,0,.839,.391,4.045)
  for(let i=-3;i<=3;i++)cupboard(face(p,i*.566,.31),.566)
  p.box(0,1.551,.029,3.986,1.305,.058,green)
  for(const k of sides){
    for(const d of [.694,1.938])upright(p,k*d)
    const side=face(p,k*1.316,0)
    silver(side,0,1.537,.077,1.143,1.189)
    for(const y of [1.328,1.731])shelf(side,y,1.181)
    for(let j=-3;j<=3;j++){
      const x=.145*j
      bottle(side,x,1.731,.172,(j<0?1:4)+(k>0?1:0))
      if(k<0)bottle(side,x,1.328,.172,j<0?3:0,'beer')
      else if(j<1)syphon(side,x,1.328,.172,j*.2)
      else bottle(side,x,1.328,.172,j,'beer')
      bottle(side,x,.908,.172,j+5,'beer')
      aleGlass(side,x,.908,.309,0)
    }
  }
  silver(p,0,1.504,.076,1.267,1.147)
  p.box(0,2.044,.192,1.33,.048,.287,red)
  edge(p,0,2.013,.332,1.337,nut)
  measures(p)
  for(let j=-4;j<=4;j++){
    const x=.141*j
    if(j<1)goblet(p,x,.908,.178)
    else tankard(p,x,.908,.18,false,-.39)
    whisky(p,x,.908,.317,0)
  }
  const line=[[-1.992,2.188,0],[-1.992,2.188,.298],[-.709,2.188,.298],[-.709,2.188,.35],
    [.709,2.188,.35],[.709,2.188,.298],[1.992,2.188,.298],[1.992,2.188,0]]
  course(p,finish(plum),line,profile(-.021).projection(.034).ovolo(.016,.018)
    .fillet(.014).astragal(.005).cavetto(.019,.024).fillet(.017).points,{range})
  p.box(0,2.231,.154,4.013,.077,.306,red)
  p.box(0,2.231,.332,1.416,.077,.061,red)
  p.box(0,2.28,.175,4.097,.032,.35,red)
  p.box(0,2.28,.371,1.533,.032,.059,red)
}

// Both the shelf bearer and the rolled lip turn about the same centres.
// Leaving the last 152 mm on each end round gives room at the elbows as
// the keeper turns into the working passage.
function board(p){
  const cuts=[[.861,.079],[.875,.093],[.888,.095],[.898,.108],[.917,.124],
    [.931,.125],[.938,.143],[.944,.143],[.953,.136],[.967,.145],[.989,.152],
    [1.004,.15],[1.013,.144],[top,.135]]
  loft(p,finish(red),cuts.map(([y,r])=>[[-1,1],[1,1],[1,-1],[-1,-1]].flatMap(([k,j],i)=>
    samples(9,t=>{
      const a=(i-1+t)*pi/2
      return [k*2.028+r*Math.sin(a),y,j*.141+r*Math.cos(a)]
    }))),{caps:true,range})
}

function counter(p){
  p.obstacle(0,.01,4.36,.62)
  p.box(0,.437,0,4.095,.874,.321,plum)
  p.box(0,.051,0,4.19,.102,.41,ebony)
  p.box(0,.846,0,4.17,.066,.418,red)
  edge(p,0,.827,.204,4.17)
  const pitch=.575
  for(let i=-3;i<=3;i++){
    const x=i*pitch
    cupboard(face(p,x,-.174,pi),pitch)
    panel(placed(p,x,.151,0,.103),{width:pitch-.04,height:.71,colour:red})
  }
  for(const k of sides)panel(placed(p,k*2.065,0,k*pi/2,.103),{width:.391,height:.71,colour:red})
  for(let i=0;i<=7;i++){
    const x=(i-3.5)*pitch
    p.box(x,.457,.183,.089,.719,.072,nut)
    for(const y of [.146,.773])p.box(x,y,.189,.109,.093,.094,plum)
    for(const a of [-.022,0,.022]){
      p.cyl(x+a,.458,.22,.006,.006,.495,plum,8)
      for(const k of sides)p.ball(x+a,.458+k*.247,.22,.006,.009,.006,plum)
    }
    if(i%2===1&&i!==7)continue
    // Pin the rail back to the plinth. The sole plate under each saddle
    // supports a person's weight without drawing the screw out of timber.
    p.cyl(x,.173,.247,.012,.012,.122,old,12,0,pi/2)
    p.cyl(x,.173,.296,.026,.026,.042,brass,16,pi/2)
    p.cyl(x,.084,.296,.012,.014,.154,old,12)
    p.cyl(x,.012,.296,.031,.039,.024,old,16)
    for(const k of sides)p.cyl(x+k*.023,.023,.296,.004,.004,.004,brass,8)
  }
  pipe(p,[[-2.065,.173,.185],[-2.065,.173,.25],[-2.053,.173,.281],[-2.028,.173,.296],
    [2.028,.173,.296],[2.053,.173,.281],[2.065,.173,.25],[2.065,.173,.185]],.017)
  board(p)
  // x of the second pivot is .54-.145, its z is -.575+.49.
  // Return the two brackets under the tray. Its outer lip leaves
  // 234.5 mm to the keeper's centre. Keep x=-.70 free for the handover.
  const x=.5195
  p.obstacle(x,-.32,1.112,.041)
  p.box(x,.99,-.301,1.11,.054,.071,red)
  for(const k of sides)p.beam(x+k*.457,.744,-.208,x+k*.457,.967,-.313,.027,black)
  beerEngine(p,x,top,-.126,4,1,.14)
}

function ledger(p){
  p.box(0,.008,0,.302,.016,.196,green)
  for(const k of sides){
    const x=k*.073
    p.box(x,.017,0,.141,.013,.186,white)
    for(const y of [.015,.017,.022])p.box(x,y,0,.142,.001,.187,'#ae9476')
    tradePrint(p,'ledger',x,.024,0,.136,.181,k>0?1:0,{pitch:-pi/2})
    p.box(.002*k,.014,0,.003,.024,.19,nut)
  }
  const pencil=face(p,.078,.006,.43)
  pencil.cyl(0,.028,0,.004,.004,.142,elm,6,0,pi/2)
  pencil.cyl(0,.028,.079,.0005,.004,.016,'#c9a37c',8,0,pi/2)
  pencil.cyl(0,.028,.087,.0007,.001,.004,black,8,0,pi/2)
}

function drainer(p){
  p.box(0,.01,0,.48,.02,.312,black)
  for(const k of sides){
    p.box(k*.236,.015,0,.01,.03,.32,steel)
    p.box(0,.015,k*.154,.48,.03,.011,steel)
  }
  for(let i=-9;i<=9;i++)p.box(.024*i,.026,0,.013,.012,.302,steel)
  for(let i=-1;i<=1;i++){
    tankard(p,i*.146,.032,-.078,false,.328)
    aleGlass(p,i*.146,.032,.068,0)
  }
}

export function bookbindersBar(f){
  dresser(face(f,0,-7.78))
  const p=face(f,0,-5.96)
  counter(p)
  const q=placed(p,0,0,0,top)
  ledger(face(q,-1.598,-.091,pi-.113))
  changeDish(q,-1.143,0,.109)
  matchStand(q,-.198,0,.161)
  drainer(face(q,1.654,-.065))
  tankard(q,1.288,0,.129,false,-.13)
}
