// King's Arms Hotel, 40 Holywell Street, 1907. Jackson's Oxford Journal,
// 7 June 1879 (Oxford History, no. 40) lists bars, a coffee room and
// 24 bedrooms. Edward George kept the hotel in both 1901 and 1911.
// CAMRA National Inventory, King's Arms, Oxford records three raised slides,
// panelled dado and old bench in the rear rooms. The counter itself
// is later. Positions, joinery, hotel office and table settings inferred.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {loft,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {panel} from '../../architecture/craft/oak.js'
import {beerEngine,goblet,tankard} from '../../architecture/innFittings.js'
import {bottle,syphon,whisky,aleGlass} from '../../architecture/barStock.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {gasPendant} from '../../architecture/sittingRoom.js'
import {brass,old,steel,black,nut,elm,ebony,edge,frame,finish,silver,pipe,turned} from '../north/lambCabinet.js'
import {changeDish,matchStand} from '../north/eagleRoomDetails.js'

const mahogany=material('wood','#61301f'),hide=material('paint','#723125')
const paper=material('paint','#eaddbf'),blue=material('paint','#27445a'),baize=material('paint','#2c5548')
const top=1.017,range=95
const lip=profile(-.01,0).projection(.024).ovolo(.016,.014).astragal(.005)
  .cymaRecta(.022,.028).fillet(.012).points

// Drawers side by side below the back shelf and opposite, under the
// counter. The posts of the drop handles pass through oval backplates.
function cupboard(f,x,z,w,a=0){
  const p=face(f,x,z,a)
  panel(placed(p,0,0,0,.074),{width:w-.006,height:.616,colour:mahogany})
  p.box(0,.797,0,w-.009,.192,.045,nut)
  frame(p,0,.797,.022,w-.085,.131,elm,.012)
  for(const k of sides){
    p.ball(k*.067,.815,.026,.026,.017,.005,old)
    p.cyl(k*.067,.815,.041,.009,.009,.033,brass,10,0,pi/2)
  }
  pipe(p,[[-.068,.815,.056],[-.068,.794,.063],[-.049,.782,.069],
    [.049,.782,.069],[.068,.794,.063],[.068,.815,.056]],.0065,brass,[0,0,1])
  p.ball(w/2-.061,.609,.043,.023,.023,.024,brass)
  for(const y of [.158,.612]){
    p.box(-w/2+.026,y,.011,.048,.031,.009,old)
    p.cyl(-w/2+.008,y,.019,.006,.006,.059,brass,9)
  }
}

// Room keys hang by their open bows. Notch the projecting bits.
// A few hooks are vacant, as a guest can take a key upstairs.
function key(p,i){
  p.cyl(0,0,.024,.005,.005,.061,old,10,0,pi/2)
  p.ball(0,0,.056,.009,.009,.009,brass)
  if(i===1||i===4||i===8)return
  const ring=samples(22,t=>[.023*Math.sin(2*pi*t),-.013+.019*Math.cos(2*pi*t),.036])
  pipe(p,ring,.004,brass,[0,0,1])
  p.cyl(0,-.08,.036,.0055,.005,.101,brass,10)
  for(const h of [-.04,-.049,-.099])p.cyl(0,h,.036,.008,.008,.005,old,10)
  p.box(.009,-.114,.036,.015,.021,.006,brass)
  for(let j=0;j<3;j++)if(j!==i%3)p.box(.021,-.121+j*.007,.036,.009,.007,.006,brass)
}

function bureau(p){
  p.box(0,1.737,.06,1.291,1.519,.074,nut)
  const w=.366
  for(let j=0;j<4;j++){
    const y=.976+j*.143
    p.box(0,y-.01,.233,1.133,.02,.246,elm)
    if(j===3)break
    for(let i=-1;i<=1;i++){
      const g=placed(p,i*w,.122,0,y)
      g.box(0,.014,.231,.16,.035,.011,old)
      g.box(0,.015,.238,.138,.02,.004,paper)
      for(let n=0;n<(5+j+2*i)%4;n++){
        g.box(.011*n,.006+.012*n,.133,.247,.012,.139,n%2?paper:'#d2b083',.053*n)
      }
    }
  }
  for(let i=-1.5;i<=1.5;i++)p.box(i*w,1.181,.23,.021,.43,.248,mahogany)
  edge(p,0,1.37,.348,1.16)
  p.box(0,1.751,.102,1.125,.645,.025,baize)
  frame(p,0,1.751,.114,1.124,.644,elm,.026)
  for(let j=0;j<2;j++)for(let i=0;i<6;i++){
    const g=placed(p,(i-2.5)*.173,.115,0,1.665+j*.284)
    g.box(0,.051,0,.08,.029,.01,brass)
    g.box(0,.051,.006,.067,.019,.005,paper)
    key(g,i+6*j)
  }
  for(let i=0;i<3;i++)bottle(p,-.491+i*.123,2.139,.203,3,'beer')
  for(let i=0;i<4;i++)goblet(p,.139+i*.116,2.139,.224)
}

function shelf(p,y){
  p.box(0,y-.019,.199,1.301,.038,.256,nut)
  edge(p,0,y-.035,.311,1.297)
  p.cyl(0,y+.071,.301,.005,.005,1.185,brass,10,pi/2)
  for(const x of [-.59,0,.59]){
    p.cyl(x,y+.039,.301,.007,.01,.08,old,10)
    p.ball(x,y+.081,.301,.011,.011,.011,brass)
  }
}

function stock(p,bay){
  silver(p,0,1.72,.094,1.226,1.478)
  for(let j=0;j<4;j++){
    const y=.96+.393*j
    if(j)shelf(p,y)
    if(!j){
      for(let i=-4;i<=4;i++){
        const x=i*.125
        if(bay===1)syphon(p,x,y,.205,.123*i)
        else bottle(p,x,y,.178,bay===2?0:3,'beer')
        if(bay===3)whisky(p,x,y,.334,0)
        else aleGlass(p,x,y,.334,0)
      }
    }else if(bay===3&&j===1){
      for(let i=-3;i<=3;i++)tankard(p,i*.163,y,.179,false,-.31)
    }else if(bay===2&&j===2){
      for(const k of sides){
        bottle(p,k*.487,y,.172,2)
        goblet(p,k*.358,y,.212)
      }
    }else{
      for(let i=0;i<8;i++){
        const n=bay*2+j+Math.floor(i/3)
        bottle(p,(i-3.5)*.144,y,.176+(i%2)*.023,n,'wine',j===3?.93:1)
      }
    }
  }
}

function backBar(f){
  const p=face(f,.925,-10.55),pitch=1.411,w=4*pitch+.112
  p.obstacle(0,.215,w,.43)
  p.box(0,.452,.143,w,.904,.286,ebony)
  p.box(0,.932,.215,w+.061,.056,.43,nut)
  edge(p,0,.913,.421,w+.06,elm)
  p.box(0,1.742,.038,w,1.57,.076,mahogany)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*pitch,g=face(p,x,0)
    for(const k of sides)cupboard(g,k*pitch/4,.311,pitch/2)
    if(i)stock(g,i)
    else{
      bureau(g)
      shelf(g,2.139)
    }
  }
  for(let i=-2;i<=2;i++){
    const x=i*pitch
    p.box(x,1.722,.167,.113,1.525,.193,mahogany)
    p.box(x,1.054,.299,.138,.19,.176,nut)
    p.box(x,2.388,.299,.138,.189,.176,nut)
    turned(p,x,1.143,.32,elm,[[0,.071],[.023,.078],[.039,.062],[.061,.072],
      [.081,.048],[.138,.07],[.199,.056],[.249,.033],[.267,.047],[.29,.037],
      [.886,.027],[.909,.043],[.921,.034],[.956,.038],[1.043,.061],[1.071,.048],
      [1.085,.067],[1.129,.068],[1.153,.083]])
    for(const [y,r] of [[1.195,.075],[1.418,.05],[2.051,.047],[2.254,.071]])
      p.cyl(x,y,.32,r,r,.012,brass,18)
    frame(p,x,2.383,.387,.089,.125,elm,.008)
    p.ball(x,2.383,.391,.031,.043,.018,old)
  }
  p.box(0,2.504,.18,w+.031,.073,.36,mahogany)
  course(p,finish(nut),[[-w/2,2.481,0],[-w/2,2.481,.36],[w/2,2.481,.36],[w/2,2.481,0]],lip,{range})
  p.box(0,2.566,.207,w+.135,.042,.414,ebony)
}

// The 908 mm slide overlaps the fixed light by 40 mm when lowered to
// the counter. Only the middle lift is right up against the head.
function hatch(f,left,right,bottom){
  const p=face(f,(left+right)/2,-8.343),w=right-left-.14
  const h=.908,y=bottom+h/2,meeting=top+h-.04,fixed=2.847-meeting
  for(const k of sides){
    const a=k<0?pi:0
    clearPane(face(p,0,k*.13,a),0,y,w-.051,h-.057)
    clearPane(face(p,0,.061+k*.13,a),0,meeting+fixed/2,w-.051,fixed-.057)
    const x=k*(w/2-.022)
    p.box(x,meeting+fixed/2,.061,.044,fixed,.037,nut)
    p.box(0,meeting+fixed/2+k*(fixed/2-.024),.061,w-.088,.048,.037,nut)
    p.box(x,y,0,.044,h,.046,nut)
    for(const z of [-.033,.033])p.box(x+k*.016,(top+2.847)/2,z,.036,2.847-top,.018,elm)
    p.box(0,y+k*(h/2-.027),0,w-.088,.054,.047,nut)
    // The handle is on the staff side of the lower rail.
    const u=k*w*.316
    for(const j of sides)p.cyl(u+j*.056,bottom+.027,-.028,.014,.014,.011,brass,12,0,pi/2)
    pipe(p,[[u-.056,bottom+.027,-.03],[u-.056,bottom+.023,-.058],
      [u-.044,bottom+.018,-.067],[u+.044,bottom+.018,-.067],
      [u+.056,bottom+.023,-.058],[u+.056,bottom+.027,-.03]],.006,brass)
  }
  frame(p,0,y,.004,w-.088,h-.108,elm,.012)
  if(w>2)p.box(0,meeting+fixed/2,.061,.027,fixed-.096,.036,nut)
  // Narrow clear margin and diamond cuts in the four corners.
  for(const k of sides){
    p.box(0,y+k*(h/2-.135),.004,w-.09,.008,.009,old)
    p.box(k*(w/2-.127),y,.004,.008,h-.109,.009,old)
    for(const j of sides)p.box(k*(w/2-.127),y+j*(h/2-.135),.01,.058,.058,.006,brass,0,pi/4)
  }
}

function screen(f){
  const posts=[-1.93,-.165,2.301,3.78]
  for(const x of posts){
    f.box(x,1.945,-8.343,.141,1.856,.153,mahogany)
    for(const y of [1.086,2.761]){
      f.box(x,y,-8.343,.171,.139,.179,nut)
      f.box(x,y+(y<2?.069:-.069),-8.343,.184,.031,.191,ebony)
      f.ball(x,y,-8.247,.032,.042,.017,old)
    }
    for(let i=-1;i<=1;i++)f.box(x+.031*i,1.926,-8.265,.014,1.39,.007,ebony)
  }
  for(let i=0;i<3;i++)hatch(f,posts[i],posts[i+1],[1.747,1.939,1.811][i])
  f.box(.925,2.913,-8.343,5.84,.134,.21,mahogany)
  edge(f,.925,2.849,-8.235,5.849)
  gasPendant(f,1.09,-9.543,2.98,2.302)
}

function counter(f){
  // Exchange at z=-8.355. The projecting lip of the drip tray clears
  // the drawer pulls. Leave a straight walk from register to engine.
  f.obstacle(.925,-8.42,5.95,.52)
  f.box(.925,.486,-8.42,5.786,.972,.308,ebony)
  f.box(.925,.982,-8.42,5.95,.07,.52,mahogany)
  for(const k of sides)panel(placed(f,.925+k*2.88,-8.426,k*pi/2,.034),
    {width:.388,height:.908,colour:nut})
  const pitch=.717
  for(let i=-4;i<=4;i++){
    const x=.925+i*pitch
    if(i<4){
      panel(placed(f,x+pitch/2,-8.266,0,.107),{width:pitch-.012,height:.751,colour:mahogany})
      cupboard(f,x+pitch/2,-8.59,pitch,pi)
    }
    f.box(x,.474,-8.237,.105,.867,.086,nut)
    for(const y of [.119,.815])f.box(x,y,-8.225,.132,.091,.115,mahogany)
    f.ball(x,.814,-8.16,.026,.026,.014,old)
    for(let j=-1;j<=1;j++)f.box(x+.024*j,.459,-8.193,.012,.498,.006,ebony)
    if(i%2===0){
      f.cyl(x,.183,-8.119,.022,.022,.198,old,12,0,pi/2)
      f.cyl(x,.093,-8.057,.011,.014,.183,old,10)
      f.cyl(x,.014,-8.057,.03,.036,.028,brass,14)
      f.ball(x,.183,-8.057,.034,.034,.034,brass)
    }
  }
  f.cyl(.925,.183,-8.057,.021,.021,5.803,brass,16,pi/2)
  f.box(.925,.054,-8.237,5.861,.108,.116,ebony)
  f.box(.925,.896,-8.238,5.851,.105,.117,nut)
  course(f,finish(elm),[[-1.985,.892,-8.641],[-1.985,.892,-8.217],
    [3.835,.892,-8.217],[3.835,.892,-8.641]],lip,{range})
  f.box(.925,.992,-8.159,5.921,.005,.003,brass)
  beerEngine(f,1.5295,top,-8.481,4,1,.14)
}

function service(f){
  const p=placed(f,0,-8.45,0,top)
  // A sprung bell and an open register on a blotter, by the vacant
  // key hooks. Turn the right leaf slightly down into the gutter.
  const book=face(p,-1.052,.03,-.129)
  book.box(0,.005,0,.656,.01,.402,baize)
  book.box(0,.023,0,.51,.026,.331,hide)
  for(const k of sides){
    book.box(k*.122,.045,0,.233,.024,.31,paper,0,k*.034)
    tradePrint(book,'ledger',k*.122,.058,0,.225,.302,k>0?1:0,{pitch:-pi/2,incline:k*.034})
  }
  book.beam(.279,.017,.126,.289,.017,-.092,.009,ebony)
  book.beam(.289,.017,-.092,.29,.012,-.121,.006,old)
  const bell=face(p,-1.598,.099)
  turned(bell,0,0,0,ebony,[[0,.081],[.007,.086],[.013,.08],[.018,.074],[.025,.078],[.03,.056]])
  turned(bell,0,.029,0,brass,[[0,.012],[.016,.012],[.016,.072],[.021,.073],
    [.039,.069],[.058,.058],[.072,.029],[.074,.009],[.092,.007],[.094,.023],[.101,.024],[.105,.015]],24)
  changeDish(p,-.478,0,.094)
  matchStand(p,2.564,0,.157)
  syphon(p,2.696,0,-.08,-.48)
  whisky(p,2.871,0,.066,.31)
  const tray=face(p,3.397,-.026,.12)
  turned(tray,0,0,0,steel,[[0,.151],[.003,.178],[.022,.183],[.023,.179],[.007,.157]],32)
  tankard(tray,-.063,.007,.018,false,2.01)
  aleGlass(tray,.05,.007,-.05,0)
  whisky(tray,.068,.007,.057,0)
}

// The low cap passes in front of the Holywell sills. Two short arms
// rise at the ends. The seat boards run past the panel joints below.
function bench(f){
  const p=face(f,0,-.46,pi),w=8.46,pitch=w/12
  p.obstacle(0,.285,w,.57)
  p.box(0,.211,.257,w,.42,.451,mahogany)
  p.box(0,.054,.479,w,.108,.071,ebony)
  for(let i=0;i<12;i++){
    const x=(i-5.5)*pitch
    panel(placed(p,x,.49,0,.085),{width:pitch-.007,height:.29,colour:nut})
    p.box(x,.538,.062,pitch-.005,.287,.049,nut)
    frame(p,x,.562,.086,pitch-.065,.159,elm,.013)
  }
  for(let i=-1;i<=1;i++){
    const x=i*w/3
    p.box(x,.402,.305,w/3-.003,.05,.522,nut)
    p.box(x,.441,.321,w/3-.008,.03,.471,hide)
    for(let j=-12;j<=12;j++)p.ball(x+.11*j,.436,.557,.005,.005,.004,old)
  }
  edge(p,0,.374,.535,w)
  p.box(0,.688,.054,w,.052,.107,mahogany)
  edge(p,0,.653,.102,w)
  for(const k of sides){
    const x=k*(w/2-.037)
    p.box(x,.353,.041,.074,.706,.074,mahogany)
    p.box(x,.648,.303,.073,.04,.491,nut)
    p.ball(x,.648,.547,.036,.021,.029,nut)
    turned(p,x,.451,.464,nut,[[0,.032],[.027,.036],[.042,.023],[.115,.017],
      [.13,.021],[.149,.029],[.163,.023],[.181,.033]])
  }
}

// A bentwood outer hoop continues down to the floor as the rear pair
// of legs. A second loop springs from the seat ring inside it.
function chair(p){
  p.obstacle(0,0,.448,.46)
  const hoop=samples(20,t=>[-.198*Math.cos(t*pi),.745+.183*Math.sin(t*pi),
    -.16-.038*Math.sin(t*pi)])
  pipe(p,[[-.178,.014,-.211],[-.181,.411,-.114],...hoop,
    [.181,.411,-.114],[.178,.014,-.211]],.019,nut,[1,0,0])
  const bent=samples(20,t=>[.116*Math.cos(t*pi),.707+.145*Math.sin(t*pi),
    -.159-.022*Math.sin(t*pi)])
  pipe(p,[[.064,.408,-.194],...bent,[-.064,.408,-.194]],.013,elm,[1,0,0])
  for(const k of sides){
    pipe(p,[[k*.134,.014,.198],[k*.126,.224,.158],[k*.127,.408,.132]],.018,nut,[1,0,0])
    p.cyl(k*.134,.014,.198,.02,.017,.028,old,12)
    p.cyl(k*.178,.014,-.211,.02,.017,.028,old,12)
    p.beam(k*.073,.816,-.176,k*.115,.894,-.191,.017,nut)
  }
  const ring=samples(32,t=>[.22*Math.sin(2*pi*t),.216,.22*Math.cos(2*pi*t)-.017])
  pipe(p,ring,.012,nut)
  turned(p,0,.375,0,nut,[[0,.191],[.008,.207],[.019,.211],[.046,.212],[.052,.202]],28)
  turned(p,0,.424,0,hide,[[0,.198],[.012,.206],[.024,.19],[.032,.163]],28)
  for(let i=0;i<20;i++){
    const a=i*pi/10
    p.ball(.205*Math.sin(a),.436,.205*Math.cos(a),.006,.006,.006,old)
  }
}

// A cast spider below a clipped square of polished wood. Each foot
// turns back over itself on the way up to the central socket.
function table(p){
  p.obstacle(0,0,.82,.84)
  const rim=[[-.41,.331],[-.321,.42],[.321,.42],[.41,.331],
    [.41,-.331],[.321,-.42],[-.321,-.42],[-.41,-.331]]
  loft(p,finish(nut),[.707,.75].map(y=>rim.map(([x,z])=>[x,y,z])),
    {range,caps:true,smooth:false})
  course(p,finish(elm),rim.map(([x,z])=>[x,.687,z]),
    profile(-.059,0).projection(.037).astragal(.007).ovolo(.022,.015).points,{loop:true,range})
  for(let i=0;i<4;i++){
    const g=face(p,0,0,(i+.5)*pi/2)
    g.cyl(0,.02,.293,.039,.044,.04,black,12)
    pipe(g,[[0,.037,.293],[0,.064,.274],[0,.07,.224],[0,.128,.145],
      [0,.168,.059]],.023,black,[1,0,0])
    pipe(g,[[0,.106,.066],[0,.073,.119],[0,.067,.135],[0,.086,.16],
      [0,.115,.158]],.01,black,[1,0,0])
    g.beam(0,.562,.046,0,.693,.271,.048,black)
    g.box(0,.698,.178,.065,.02,.23,black)
  }
  turned(p,0,.07,0,black,[[0,.044],[.023,.066],[.042,.083],[.099,.087],[.129,.069],
    [.141,.077],[.156,.046],[.192,.034],[.428,.031],[.451,.051],[.469,.043],
    [.51,.075],[.527,.081],[.549,.066],[.575,.074],[.628,.183],[.637,.189]])
  for(const y of [.204,.598])p.cyl(0,y,0,.078,.078,.012,old,18)
}

// The brass pegs have stopped midway along the paired rows of holes.
// Five holes in each group, thirty in each direction for either player.
function cribbage(p){
  p.box(0,.009,0,.297,.018,.097,mahogany)
  p.box(0,.018,0,.276,.003,.088,elm)
  for(const k of sides){
    for(let i=0;i<30;i++){
      const x=(i-14.5)*.0077+(Math.floor(i/5)-2.5)*.006
      for(const z of [.012,.031])p.cyl(x,.02,k*z,.0019,.0019,.002,ebony,8)
      if((k===1?[11,16]:[8,14]).includes(i))
        turned(p,x,.02,.031*k,k===1?brass:ebony,[[0,.0018],[.011,.0019],[.016,.003],[.022,.0027]],8)
    }
    for(let i=0;i<4;i++){
      const card=placed(p,(i-1.5)*.026,k*.137,k*(i-1.5)*.107,i*.0016)
      card.box(0,.0007,0,.059,.0014,.089,paper)
      card.box(0,.0015,0,.054,.0007,.084,blue)
      for(const j of sides)card.box(0,.002,j*.017,.021,.0006,.021,paper,pi/4)
    }
  }
}

// Blue-rimmed hotel china. The spout narrows from the pot to the lip.
// One spoon rests diagonally in its saucer.
function coffee(p){
  const brew=material('paint','#54301f')
  turned(p,0,0,0,paper,[[0,.063],[.008,.07],[.023,.067],[.051,.082],[.146,.074],
    [.187,.051],[.194,.061],[.203,.059],[.217,.019],[.232,.013],[.24,.019],[.249,.012]],22)
  p.cyl(0,.202,0,.06,.06,.006,blue,22)
  pipe(p,[[.066,.157,0],[.113,.176,0],[.134,.156,0],[.131,.103,0],
    [.118,.079,0],[.078,.058,0]],.011,paper,[0,0,1])
  sweep(p,finish(paper),[[-.068,.067,0],[-.105,.096,0],[-.137,.166,0],
    [-.155,.189,0],[-.171,.191,0]],samples(12,t=>[Math.sin(t*2*pi),Math.cos(t*2*pi)],true),
    {up:[0,0,1],scale:t=>.026-.015*t,range,closed:true,smooth:true})
  for(const k of sides){
    const c=face(p,.102*k,.237*k,k>0?0:pi)
    turned(c,0,0,0,paper,[[0,.041],[.008,.046],[.017,.087],[.021,.085],[.011,.04]],22)
    turned(c,0,.01,0,paper,[[0,.024],[.005,.029],[.051,.047],[.066,.048],
      [.067,.044],[.055,.043],[.01,.026]],22)
    c.cyl(0,.066,0,.047,.047,.004,blue,22)
    c.cyl(0,.058,0,.043,.043,.002,brew,22)
    pipe(c,[[.045,.066,0],[.064,.071,0],[.074,.055,0],[.066,.036,0],[.033,.032,0]],
      .005,paper,[0,0,1])
    if(k>0){
      c.beam(-.047,.019,.037,.078,.025,.065,.006,steel)
      c.ball(-.048,.022,.037,.02,.004,.011,steel)
    }
  }
}

function letters(p){
  p.box(0,.007,0,.379,.014,.304,hide)
  p.box(0,.016,0,.354,.005,.282,baize)
  tradePrint(p,'stationery',0,.02,0,.311,.221,1,{pitch:-pi/2})
  const q=face(p,-.153,-.23,-.161)
  for(let i=0;i<3;i++)q.box(.012*i,.0025+i*.005,.008*i,.202,.005,.129,paper,.056*i)
  q.cyl(0,.017,0,.011,.012,.005,hide,16)
  const ink=face(p,.107,-.243)
  ink.box(0,.027,0,.083,.054,.083,blue)
  turned(ink,0,.051,0,old,[[0,.042],[.007,.045],[.011,.028],[.016,.029],[.019,.021]])
  ink.cyl(0,.072,0,.019,.019,.006,black,16)
  p.beam(.109,.028,-.25,.246,.012,-.097,.009,nut)
  p.beam(.246,.012,-.097,.261,.002,-.081,.007,old)
}

export function fittings(f){
  backBar(f)
  counter(f)
  service(f)
  screen(f)
  bench(f)
  for(const x of [-3,0,3]){
    const p=face(f,x,-1.94)
    table(p)
    for(const k of sides)chair(face(p,.72*k,0,-k*pi/2))
    const setting=placed(p,0,0,x===0?.079:x<0?-.216:.139,.75)
    if(x<0)letters(setting)
    else if(x>0)coffee(setting)
    else{
      cribbage(setting)
      bottle(setting,.104,0,.282,0,'beer')
      matchStand(setting,-.019,0,.269)
    }
  }
}
