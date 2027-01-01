// 35 Broad Street, 1905. Fit the bar short of Pantin's corner stair.
// No interior inventory known. Infer bench seats, console-supported
// mahogany counter and arched mirror from the Paul Pry, Worcester
// (1901, NHLE 1390183). Compare the turned shelf supports and etched
// glass at the George (1897, NHLE 1395110). Stock and tables staged.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {loft,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {mouldings} from '../../architecture/nearby.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {panel} from '../../architecture/craft/oak.js'
import {aleGlass,bottle,syphon,whisky} from '../../architecture/barStock.js'
import {beerEngine,tankard,goblet} from '../../architecture/innFittings.js'
import {changeDish,matchStand} from '../north/eagleRoomDetails.js'
import {black,brass,old,steel,nut,ebony,elm,edge,frame,finish,turned,pipe} from '../north/lambCabinet.js'

const mahogany=material('wood','#692c20'),deal=material('wood','#c08b53')
const green=material('paint','#244542'),cream=material('paint','#efe0b9')
const blue=material('paint','#274367'),range=95,top=1.017

// Line the lower presses and the keeper's drawers with the same
// brass cup pulls. The lip rolls under, leaving a hollow for fingers.
function press(p,w){
  panel(placed(p,0,0,0,.079),{width:w-.005,height:.572,colour:mahogany})
  p.box(0,.75,-.01,w-.006,.183,.055,nut)
  frame(p,0,.75,.018,w-.053,.132,mahogany,.011)
  const r=.073
  p.box(0,.725,.023,.168,.069,.009,old)
  loft(p,finish(brass),[[0,1],[.024,.93],[.04,.64],[.043,.56]].map(([z,k])=>
    samples(20,t=>[r*k*Math.cos(pi*t),.709+.044*k*Math.sin(pi*t),.026+z])),{closed:false,range})
  for(const k of sides){
    p.cyl(.076*k,.747,.029,.004,.005,.006,brass,10,0,pi/2)
    p.cyl(-w/2+.022,.35+k*.178,.014,.006,.006,.054,old,10)
  }
  p.cyl(w/2-.05,.556,.024,.012,.014,.037,old,14,0,pi/2)
  p.ball(w/2-.05,.556,.044,.021,.021,.015,brass)
}

// The cut returns down the jambs to the sill. Carry the two fine
// etched lines round the head separately from the bevel on the plate.
function lookingGlass(p){
  const {plane,bevel}=stoneTrace(mouldings(p,range))
  const arch=r=>[[-r,1.483-r],[r,1.483-r],...samples(40,t=>[r*Math.cos(pi*t),1.728+r*Math.sin(pi*t)])]
  const surround=[[-.575,.927],[.575,.927],[.575,2.295],[-.575,2.295]]
  plane(finish(mahogany),.126,surround,[arch(.511)])
  bevel(finish(ebony),arch(.511),.126,arch(.496),.084)
  bevel(reliefColour('#b5c6c0','iron'),arch(.496),.084,arch(.473),.097)
  plane(reliefColour('#799693','iron'),.097,arch(.473))
  clearPane(face(p,0,.234),0,1.606,1.003,1.241)
  for(const r of [.421,.43]){
    const path=arch(r).map(([x,y])=>[x,y,.101])
    sweep(p,finish(cream),path,[[-.002,-.001],[.002,-.001],[.002,.001],[-.002,.001]],
      {closed:true,loop:true,up:[0,0,1],range})
  }
  sweep(p,finish(nut),arch(.52).map(([x,y])=>[x,y,.126]),
    [[-.011,-.003],[.006,-.003],[.015,.009],[.011,.016],[.005,.021],[-.011,.012]],
    {closed:true,loop:true,up:[0,0,1],range})
  // Wheel-cut fan. The two facets of a ray pick up opposing light.
  const facet=mouldings(p,range)
  for(let i=1;i<12;i++){
    const a=pi*i/12
    const point=(r,u,z)=>[r*Math.cos(a)-u*Math.sin(a),1.728+r*Math.sin(a)+u*Math.cos(a),z]
    for(const k of sides)facet(reliefColour(k<0?'#cdd9ce':'#9eb5ae','iron'),
      point(.048,0,.099),point(.235,.014*k,.099),point(i%2?.314:.391,0,.099),point(.235,0,.104))
  }
  for(const r of [.05,.067])pipe(p,samples(24,t=>[r*Math.cos(pi*t),1.728+r*Math.sin(pi*t),.101]),
    .0025,cream,[0,0,1])
}

function shelf(p,y,w,guard){
  p.box(0,y-.017,.207,w,.034,.244,mahogany)
  edge(p,0,y-.031,.329,w,nut)
  for(const k of sides){
    const x=k*(w/2-.061)
    p.beam(x,y-.117,.113,x,y-.036,.279,.024,ebony)
    if(guard)turned(p,x,y,.314,old,[[0,.011],[.009,.011],[.016,.006],[.07,.005],
      [.078,.009],[.087,.01],[.094,.004]],10)
  }
  if(guard)p.cyl(0,y+.077,.314,.0045,.0045,w-.119,brass,10,pi/2)
}

function crock(p){
  // Glazed stoneware with a lapped lid. The spigot turns down just
  // beyond the nosing. Stand a measure on the dresser below each one.
  turned(p,0,0,0,cream,[[0,.089],[.009,.096],[.015,.096],[.018,.093],[.036,.099],
    [.195,.099],[.218,.094],[.236,.071],[.24,.066],[.249,.066]],28)
  for(const h of [.041,.048,.173,.196])p.cyl(0,h,0,.1,.1,h===.173?.019:.004,blue,28)
  turned(p,0,.249,0,blue,[[0,.066],[.007,.073],[.013,.069],[.025,.043],[.028,.015],
    [.041,.012],[.046,.023],[.056,.02],[.061,.012]],24)
  for(const h of [.058,.16,.185])p.cyl(0,h,0,.1,.1,.002,old,28)
  p.cyl(0,.084,.104,.021,.024,.021,old,16,0,pi/2)
  p.cyl(0,.084,.145,.011,.013,.076,brass,12,0,pi/2)
  turned(p,0,.044,.18,brass,[[0,.01],[.007,.012],[.012,.009],[.034,.013],
    [.05,.014],[.054,.007],[.079,.006]])
  p.cyl(0,.122,.18,.005,.005,.05,old,10,pi/2)
  for(const k of sides)p.ball(k*.025,.122,.18,.009,.007,.007,brass)
}

function dresser(f){
  const p=face(f,-2.3594,-3.66,pi/2)
  p.obstacle(0,.254,3.119,.508)
  p.box(0,.43,.196,3.098,.86,.392,ebony)
  // End the run of working doors where the counter abuts the case.
  for(let i=-2;i<=1;i++)press(face(p,i*.612,.409),.612)
  p.box(1.233,.427,.442,.629,.854,.1,mahogany)
  p.box(0,.895,.254,3.119,.07,.508,nut)
  edge(p,0,.851,.5,3.102,mahogany)
  p.box(0,1.606,.041,3.021,1.352,.082,ebony)
  lookingGlass(p)
  for(const k of sides){
    for(const r of [.581,1.471]){
      const x=k*r
      p.box(x,1.602,.185,.078,1.344,.194,mahogany)
      for(const y of [.988,2.216])p.box(x,y,.303,.111,.116,.111,nut)
      turned(p,x,1.046,.308,nut,[[0,.058],[.017,.058],[.026,.05],[.052,.036],
        [.068,.04],[.083,.049],[.165,.044],[.269,.027],[.285,.039],[.298,.033],
        [.315,.029],[.973,.027],[.994,.04],[1.014,.033],[1.06,.047],[1.076,.045],
        [1.091,.061],[1.112,.061]])
      for(const y of [1.064,1.338,2.04,2.138])p.cyl(x,y,.308,y<1.1||y>2.1?.057:.041,
        y<1.1||y>2.1?.057:.041,.007,old,18)
    }
    const q=face(p,k*1.026,0)
    q.box(0,1.602,.097,.811,1.344,.031,green)
    for(const y of [1.349,1.765])shelf(q,y,.802,true)
    for(let i=-2;i<=2;i++){
      const x=i*.134
      bottle(q,x,1.765,.205,i+(k>0?4:2),'wine')
      if(k>0)tankard(q,x,1.349,.201,false,pi/2)
      else bottle(q,x,1.349,.198,i<1?3:0,'beer')
      if(k>0&&i>0)syphon(q,x,.93,.241,i*.26)
      else bottle(q,x,.93,.211,i+3,'beer')
      if(k<0)aleGlass(q,x,.93,.413,0)
      else whisky(q,x,.93,.418,0)
    }
  }
  shelf(p,1.335,1.04,false)
  for(const i of [-1,0,1]){
    crock(placed(p,i*.296,.233,0,1.335))
    goblet(p,i*.296,.93,.413)
  }
  // The cap breaks forward above the arched plate, then runs back
  // against the wall on the short ends.
  p.box(0,2.29,.176,3.038,.044,.349,nut)
  p.box(0,2.29,.379,1.263,.044,.084,nut)
  const path=[[-1.519,0],[-1.519,.344],[-.632,.344],[-.632,.416],
    [.632,.416],[.632,.344],[1.519,.344],[1.519,0]]
  course(p,finish(mahogany),path.map(([x,z])=>[x,2.283,z]),profile(-.051).projection(.06)
    .ovolo(.012,.017).fillet(.012).astragal(.005).cymaRecta(.027,.039).fillet(.016).points,{range})
  p.box(0,2.386,.194,3.144,.025,.391,nut)
  p.box(0,2.387,.406,1.365,.023,.115,nut)
}

// The running bead stops against each console. The rail brackets
// screw straight into the stiles beneath, clear of the raised fields.
function consolePost(p,x,bracket){
  p.box(x,.495,.199,.081,.792,.055,mahogany)
  for(const d of [-.018,0,.018]){
    p.box(x+d,.447,.227,.009,.428,.005,ebony)
    for(const k of sides)p.ball(x+d,.447+k*.214,.227,.0045,.0045,.003,ebony)
  }
  const cut=[[.215,.67],[.236,.67],[.241,.722],[.254,.757],[.278,.777],
    [.29,.815],[.284,.829],[.271,.849],[.276,.878],[.215,.878]]
  loft(p,finish(nut),[-.034,.034].map(d=>cut.map(([z,y])=>[x+d,y,z])),{range,caps:true,smooth:false})
  p.cyl(x,.805,.295,.021,.023,.026,old,16,0,pi/2)
  p.ball(x,.805,.308,.016,.016,.009,brass)
  for(const y of [.124,.672,.883])p.box(x,y,y>.8?.222:.209,.094,.028,y>.8?.123:.074,nut)
  if(!bracket)return
  p.cyl(x,.181,.233,.034,.034,.021,old,18,0,pi/2)
  for(const k of sides)p.cyl(x+k*.025,.181,.246,.004,.004,.006,brass,10,0,pi/2)
  p.cyl(x,.181,.28,.013,.016,.092,brass,14,0,pi/2)
  p.cyl(x,.181,.31,.027,.027,.044,old,16,pi/2)
  p.cyl(x,.095,.31,.011,.013,.154,old,12)
  turned(p,x,0,.31,brass,[[0,.033],[.009,.034],[.013,.026],[.025,.015]])
}

function counter(f){
  // Run the left end into the dresser. Round the free corner under
  // the elbow as the keeper slips through the gap beside the stair.
  const p=face(f,-.655,-4.84)
  p.obstacle(0,0,2.39,.6)
  p.obstacle(0,.313,2.372,.05)
  p.box(-.034,.47,0,2.307,.94,.349,ebony)
  p.box(-.011,.052,0,2.36,.104,.436,mahogany)
  for(const i of [-1.5,-.5,.5,1.5]){
    const x=.559*i
    panel(placed(p,x,.167,0,.116),{width:.492,height:.743,colour:nut})
    press(face(p,x,-.188,pi),.551)
  }
  panel(placed(p,1.121,0,pi/2,.113),{width:.41,height:.733,colour:mahogany})
  for(let i=-2;i<=2;i++)consolePost(p,i*.559,i%2===0)
  pipe(p,[[-1.167,.181,.214],[-1.167,.181,.284],[-1.16,.181,.303],[-1.139,.181,.31],
    [1.139,.181,.31],[1.16,.181,.303],[1.167,.181,.284],[1.167,.181,.214]],.018)
  p.box(-.018,.905,0,2.331,.094,.463,nut)
  const outline=(r,y)=>[[-1.195,y,-.3],[-1.195,y,.192+r],...samples(12,t=>
    [1.087+r*Math.sin(pi*t/2),y,.192+r*Math.cos(pi*t/2)]),[1.087+r,y,-.3]]
  course(p,finish(ebony),outline(.068,.886).slice(1),profile(-.048).projection(.051).ovolo(.009,.012)
    .astragal(.006).cymaReversa(.018,.026).fillet(.014).points,{range})
  loft(p,finish(mahogany),[outline(.102,.949),outline(.108,.958),outline(.108,1.008),
    outline(.105,1.014),outline(.097,top)],{range,smooth:false,caps:true})
  for(const r of [.062,.069])sweep(p,finish(deal),outline(r,top).slice(1),
    [[-.0015,-.001],[.0015,-.001],[.0015,.0008],[-.0015,.0008]],{closed:true,caps:true,range})

  // 235.5 mm clear from the pump station to the rolled brass lip.
  // Strap the bearer to the slab above the drawer line.
  const x=-1.2355,z=-4.966
  f.box(x,.991,z-.191,1.105,.052,.036,steel)
  for(const k of sides){
    const u=x+k*.434
    f.box(u,.956,z-.133,.027,.018,.151,black)
    for(const d of [.074,.19])f.cyl(u,.945,z-d,.006,.007,.005,steel,8)
  }
  beerEngine(f,x,top,z,4,1,.14)
  // The space either side of x=-.22 is the exchange with the caller.
  changeDish(p,.934,top,.163)
  matchStand(p,1.085,top,.084)
  for(const u of [.901,1.017,1.133])aleGlass(p,u,top,-.149,0)
}

export function coachBar(f){
  dresser(f)
  counter(f)
}

// Both low backs finish beneath the glazing. Stop the bead at the
// end standards, just below the lip of the forward seat plank.
function settle(p){
  p.obstacle(0,-.028,1.792,.518)
  p.box(0,.204,-.06,1.759,.408,.373,ebony)
  for(const i of [-1,0,1]){
    const x=.576*i
    panel(placed(p,x,.137,0,.069),{width:.569,height:.301,colour:mahogany})
    p.box(x,.556,-.246,.569,.241,.038,nut)
    frame(p,x,.557,-.224,.506,.167,mahogany,.016)
  }
  for(const k of sides){
    const x=.872*k
    p.box(0,.432,k*.111,1.78,.048,.22,k<0?nut:elm)
    const shape=[[-.265,.025],[.164,.025],[.161,.227],[.173,.326],[.207,.379],
      [.227,.394],[.227,.438],[.187,.466],[.187,.512],[.158,.531],[.117,.533],
      [.074,.554],[.02,.564],[-.101,.549],[-.173,.572],[-.208,.672],[-.265,.672]]
    loft(p,finish(mahogany),[x-.02,x+.02].map(u=>shape.map(([z,y])=>[u,y,z])),
      {range,caps:true,smooth:false})
    for(const z of [-.16,.121])p.cyl(x+.022*k,.364,z,.008,.008,.009,elm,12,pi/2)
    p.ball(x,.517,.162,.031,.026,.032,nut)
  }
  p.box(0,.038,-.018,1.793,.076,.385,nut)
  edge(p,0,.393,.209,1.791,nut)
  p.box(0,.675,-.239,1.789,.048,.073,mahogany)
  edge(p,0,.655,-.206,1.79,elm)
}

// A single cast-iron column leaves a clear way to each seat. The
// ends of the four braces scroll back towards the socket at the foot.
function smallTable(p){
  p.obstacle(0,0,.5,.4)
  turned(p,0,.069,0,black,[[0,.052],[.021,.059],[.049,.042],[.063,.051],[.131,.042],
    [.144,.036],[.166,.044],[.177,.029],[.468,.027],[.491,.038],[.512,.034],
    [.531,.044],[.562,.047],[.602,.099],[.615,.101]],20)
  for(let i=0;i<4;i++){
    const q=face(p,0,0,pi/4+i*pi/2)
    pipe(q,[[0,.213,.026],[0,.174,.097],[0,.086,.176],[0,.049,.209]],
      .016,black,[1,0,0])
    pipe(q,[[0,.148,.024],[0,.107,.064],[0,.103,.113],[0,.124,.134],
      [0,.15,.113],[0,.141,.095]],.007,black,[1,0,0])
    turned(q,0,0,.209,black,[[0,.032],[.011,.031],[.016,.022],[.049,.016],[.055,.012]])
    q.beam(0,.581,.019,0,.681,.19,.022,black)
  }
  p.box(0,.691,0,.441,.024,.339,ebony)
  for(const k of sides){
    p.box(0,.725,k*.1,.5,.046,.199,k<0?elm:deal)
    for(const i of sides)p.cyl(i*.189,.748,k*.129,.006,.006,.001,nut,10)
  }
  const path=[[-.243,.679,.192],[.243,.679,.192],[.243,.679,-.192],[-.243,.679,-.192]]
  course(p,finish(nut),path,profile(-.032).projection(.036).astragal(.005).fillet(.006)
    .weather(.009,.008).points,{range,loop:true,caps:false})
  return placed(p,0,0,0,.748)
}

// Small folding backgammon box. The opening 3–1 takes two light
// men from the eight and six points and makes the five point.
function game(p){
  const dark=material('wood','#321d1c'),red=material('paint','#9c392a')
  const tip=mouldings(p,range)
  for(const k of sides){
    p.box(k*.092,.006,0,.181,.012,.326,mahogany)
    p.box(k*.092,.012,0,.158,.003,.306,deal)
    for(const j of sides){
      p.box(k*.092,.02,j*.158,.181,.019,.01,nut)
      p.box(k*(.092+j*.085),.02,0,.011,.019,.307,nut)
      p.cyl(0,.028,j*.132,.003,.003,.043,brass,10,0,pi/2)
      p.box(k*.181,.016,j*.091,.005,.013,.029,old)
    }
    for(let i=0;i<12;i++){
      const x=(i-5.5)*.026+(i<6?-.014:.014),z=k*.152
      const tint=(i%2===0)===(k===1)?dark:red
      tip(finish(tint),[x-.012,.0138,z],[x+.012,.0138,z],[x,.0138,k*.032])
      const stack=(k===1?[-5,0,0,0,2,0,4,2,0,0,0,-2]:[5,0,0,0,-3,0,-5,0,0,0,0,2])[i]
      for(let j=0;j<Math.abs(stack);j++){
        const u=z-k*(.013+j*.024)
        turned(p,x,.014,u,stack>0?cream:dark,[[0,.01],[.001,.0115],[.006,.0115],[.008,.01],
          [.008,.008],[.007,.007],[.007,.002]],16)
      }
    }
  }
  for(const k of sides){
    const q=face(p,.087+k*.022,k*.018,k*.52)
    q.box(0,.022,0,.017,.017,.017,cream)
    for(const j of k>0?[0]:[-1,0,1])q.cyl(j*.0047,.0305,j*.0047,.0015,.0015,.001,dark,8)
    for(const j of sides)for(const i of sides)
      q.ball(i*.0045,.022+j*.0045,.0085,.0014,.0014,.0006,dark)
  }
  turned(p,-.215,0,.107,nut,[[0,.023],[.004,.025],[.068,.029],[.072,.03],
    [.072,.026],[.007,.021]],22)
  whisky(p,.211,0,-.12)
}

// A heel of bread and a cut piece of cheese on a blue-banded plate.
// The narrow blade lies beside it on the tray. Fold up both handles.
function supper(p){
  p.box(0,.007,0,.42,.014,.313,nut)
  for(const k of sides){
    p.box(k*.206,.022,0,.012,.026,.316,mahogany)
    p.box(0,.02,k*.152,.407,.021,.01,mahogany)
    pipe(p,[[k*.203,.033,-.053],[k*.218,.059,-.053],[k*.223,.065,-.042],
      [k*.223,.065,.042],[k*.218,.059,.053],[k*.203,.033,.053]],.004,brass,[1,0,0])
  }
  const q=placed(p,-.065,0,-.13,.014)
  turned(q,0,0,0,cream,[[0,.066],[.007,.066],[.015,.109],[.022,.117],[.025,.115],
    [.024,.109],[.012,.079],[.01,.067]],36)
  for(const r of [.104,.109])turned(q,0,.021+(r-.104)*.39,0,blue,[[0,r-.001],[.001,r+.001]],36)
  const wedge=[[.009,-.048],[.067,-.017],[.069,.003],[.066,.022],[.055,.043]]
  loft(q,reliefColour('#e9b659'),[.01,.042].map(y=>wedge.map(([x,z])=>[x,y,z])),{caps:true,smooth:false,range})
  const loaf=[[-.026,.01],[.027,.01],[.029,.038],[.024,.05],[.011,.056],[-.015,.055],[-.027,.046]]
  loft(q,reliefColour('#ab6029'),[-.045,.044].map(z=>loaf.map(([x,y])=>[x-.036,y,z])),{caps:true,range})
  loft(q,reliefColour('#f0d5a2'),[.044,.045].map(z=>loaf.map(([x,y])=>[.88*x-.036,.88*y+.004,z])),
    {caps:true,range})
  const knife=placed(p,.072,0,.076,.014)
  knife.box(0,.004,-.047,.016,.005,.114,steel)
  knife.box(0,.007,.058,.016,.014,.098,cream)
  for(const z of [.021,.098])knife.cyl(0,.014,z,.0025,.0025,.001,old,10)
  tankard(p,.144,.014,.069,true,.92)
  aleGlass(p,.138,.014,-.083,.24)
}

export function coachSeats(f){
  for(const k of sides){
    settle(face(f,k*2.04,-1.171,-k*pi/2))
    const table=smallTable(face(f,k*1.43,-1.171))
    if(k<0)game(table)
    else supper(table)
  }
}
