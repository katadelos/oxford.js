// A conjectural fit-out. The public bar's position, fire, gas points
// and furniture are choices for the Pembroke Street room. Compare the
// mirrored and turned work of the Paul Pry, Worcester (NHLE 1390183).
// Oxford Heritage Walks 5 p.6 gives the coach name. The little wheel
// at the head of the glass is our own allusion to it.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {loft,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {panel} from '../../architecture/craft/oak.js'
import {aleGlass,bottle,syphon,whisky} from '../../architecture/barStock.js'
import {beerEngine,tankard,goblet} from '../../architecture/innFittings.js'
import {china} from '../../architecture/shopVessels.js'
import {picture} from '../../architecture/sittingRoom.js'
import {changeDish,matchStand,fireGoods} from '../north/eagleRoomDetails.js'
import {shade} from '../north/lambRooms.js'
import {brass,old,black,steel,ebony,nut,elm,finish,edge,frame,silver,turned,pipe} from '../north/lambCabinet.js'

const claret=material('wood','#652e20'),lacquer=material('wood','#924228')
const cream=material('paint','#efdfb2'),green=material('tile','#246153')
const pale=material('tile','#9cba86'),slate=material('slate','#36383a')
const range=95,top=1.017

// The thin strip at either side of the turned pilaster is inlaid
// in the stile. The plinth takes the heel of the footrest bracket.
function front(p){
  p.box(0,.455,0,4.974,.91,.36,ebony)
  p.box(0,.059,0,5.032,.118,.451,claret)
  for(let j=-4;j<=4;j++){
    const x=j*.543
    panel(placed(p,x,.18,0,.113),{width:.466,height:.69,colour:claret,style:'raised'})
    frame(p,x,.458,.225,.233,.461,nut,.007)
    const q=face(p,x,-.196,pi)
    panel(placed(q,0,0,0,.088),{width:.536,height:.56,colour:nut})
    q.box(0,.733,0,.533,.154,.041,claret)
    frame(q,0,.73,.022,.453,.112,nut,.007)
    q.cyl(0,.733,.028,.029,.029,.013,old,16,0,pi/2)
    q.ball(0,.733,.054,.023,.023,.022,brass)
    q.ball(.173,.561,.051,.019,.019,.026,brass)
    for(const y of [.164,.551])q.cyl(-.242,y,.017,.006,.006,.075,old,10)
  }
  for(let j=0;j<=9;j++){
    const x=(j-4.5)*.543
    p.box(x,.456,.188,.081,.724,.058,claret)
    for(const s of sides)p.box(x+s*.034,.485,.218,.003,.515,.004,elm)
    p.box(x,.17,.222,.101,.123,.071,ebony)
    p.box(x,.775,.217,.102,.088,.089,nut)
    turned(p,x,.225,.216,lacquer,[[0,.043],[.014,.048],[.021,.04],[.047,.024],
      [.071,.038],[.119,.039],[.142,.026],[.17,.032],[.178,.023],[.453,.022],
      [.465,.031],[.481,.028],[.5,.039],[.517,.046]])
    for(const y of [.241,.686,.721])p.cyl(x,y,.216,.04,.04,.006,old,16)
    if(j%3===0){
      p.cyl(x,.171,.279,.017,.022,.112,old,14,0,pi/2)
      p.cyl(x,.171,.317,.03,.031,.042,brass,14,pi/2)
      turned(p,x,0,.317,old,[[0,.037],[.016,.035],[.021,.018],[.044,.012],[.159,.011]])
    }
  }
  for(const s of sides){
    panel(placed(p,s*2.492,0,s*pi/2,.118),{width:.426,height:.695,colour:nut})
    p.box(s*2.497,.457,.217,.055,.708,.053,claret)
  }
  pipe(p,[[-2.495,.171,.22],[-2.495,.171,.282],[-2.484,.171,.307],[-2.456,.171,.317],
    [2.456,.171,.317],[2.484,.171,.307],[2.495,.171,.282],[2.495,.171,.22]],.016,brass)
  p.box(0,.867,0,5.045,.111,.466,claret)
  const lip=[[-2.52,.845,-.224],[-2.52,.845,.228],[2.52,.845,.228],[2.52,.845,-.224]]
  course(p,finish(lacquer),lip,profile(-.016).projection(.015).ovolo(.016,.012)
    .fillet(.017).astragal(.006).cymaRecta(.029,.038).fillet(.009).points,{range})
  // Round the two corners where the top overhangs the end panels.
  const path=[[-2.574,-.264],...samples(7,t=>[-2.502-.072*Math.cos(t*pi/2),.208+.072*Math.sin(t*pi/2)]),
    ...samples(7,t=>[2.502+.072*Math.sin(t*pi/2),.208+.072*Math.cos(t*pi/2)]),[2.574,-.264]]
  loft(p,finish(claret),[.92,top].map(y=>path.map(([x,z])=>[x,y,z])),{range,caps:true})
  course(p,finish(lacquer),path.map(([x,z])=>[x,.933,z]),
    profile(-.005).projection(.009).ovolo(.009,.009).fillet(.011).scotia(.005,.018)
      .astragal(.005).fillet(.016).weather(.013,.017).points,{range})
  pipe(p,path.map(([x,z])=>[x,.985,z]),.003,brass)
}

function counter(f){
  const p=face(f,0,-5.85)
  p.obstacle(0,.031,5.18,.6)
  front(p)
  // Give the 140 mm trough its own ledge. Its outer edge lies 238 mm
  // ahead of the keeper, with the two brackets tucked beneath it.
  const pump=face(p,.6795,0)
  pump.box(0,.995,-.3,1.106,.044,.072,steel)
  for(const k of sides)pump.beam(k*.447,.794,-.201,k*.447,.976,-.308,.026,black)
  beerEngine(p,.6795,top,-.126,4,1,.14)
  changeDish(p,-1.182,top,.106)
  matchStand(p,-.046,top,.174)
  tankard(p,-1.45,top,-.041,false,1.14)
  // Two rings under the syphons and low rails either side of the
  // tumblers are fixed through the felt to the tin tray beneath.
  const q=placed(p,1.91,0,0,top)
  q.box(0,.007,0,.642,.014,.396,steel)
  q.box(0,.015,0,.611,.005,.378,green)
  for(const k of sides){
    q.box(k*.312,.017,0,.012,.022,.395,old)
    q.box(0,.017,k*.191,.63,.022,.012,old)
    q.cyl(k*.193,.018,-.063,.075,.075,.003,old,24)
    syphon(q,k*.193,.0195,-.063,.57*k)
  }
  for(let j=-2;j<=2;j++)whisky(q,j*.104,.0175,.105,0)
  for(const k of sides){
    q.cyl(0,.024,.105+k*.048,.004,.004,.621,brass,10,pi/2)
    goblet(q,k*.057,.0175,-.068)
  }
}

function wheel(p){
  const crown=samples(36,t=>[(t-.5)*2.21,2.51+.586*Math.sin(t*pi)**2])
  const shape=[[-1.105,2.485],...crown,[1.105,2.485]]
  loft(p,finish(claret),[.105,.294].map(z=>shape.map(([x,y])=>[x,y,z])),{range,caps:true})
  for(const offset of [0,.034]){
    pipe(p,crown.map(([x,y])=>[x,y+offset,.287]),offset?.013:.026,offset?elm:nut,[0,0,1])
  }
  p.cyl(0,2.789,.299,.253,.253,.018,green,36,0,pi/2)
  for(const r of [.207,.232]){
    const ring=samples(40,t=>[r*Math.sin(2*pi*t),2.789+r*Math.cos(2*pi*t),.315],true)
    sweep(p,finish(brass),ring,[[-.007,-.011],[.006,-.011],[.012,.009],[.006,.015],[-.007,.015]],
      {range,up:[0,0,1],closed:true,loop:true})
  }
  for(let i=0;i<12;i++){
    const a=i*pi/6,x=r=>r*Math.cos(a),y=r=>2.789+r*Math.sin(a)
    p.beam(0,2.789,.316,x(.201),y(.201),.316,.012,elm)
    p.ball(x(.219),y(.219),.332,.007,.007,.006,old)
  }
  p.cyl(0,2.789,.33,.049,.046,.047,elm,18,0,pi/2)
  p.ball(0,2.789,.355,.033,.033,.019,brass)
}

function back(p){
  p.obstacle(0,.235,5.26,.47)
  p.box(0,.431,.177,5.153,.862,.354,ebony)
  p.box(0,.884,.233,5.209,.064,.466,nut)
  edge(p,0,.84,.459,5.19,claret)
  for(let i=-4;i<=4;i++){
    const x=.568*i
    panel(placed(p,x,.365,0,.077),{width:.563,height:.738,colour:claret})
    p.cyl(x+.196,.681,.388,.018,.02,.038,old,14,0,pi/2)
    p.ball(x+.196,.681,.413,.021,.023,.019,brass)
  }
  p.box(0,1.655,.039,5.156,1.478,.078,claret)
  p.box(0,2.385,.208,5.171,.128,.396,claret)
  const cornice=[[-2.58,2.401,.016],[-2.58,2.401,.387],[2.58,2.401,.387],[2.58,2.401,.016]]
  course(p,finish(nut),cornice,profile(-.023).projection(.018).ovolo(.016,.022)
    .fillet(.011).astragal(.007).cymaReversa(.034,.042).fillet(.012).points,{range})
  p.box(0,2.494,.225,5.301,.033,.45,lacquer)
  for(let j=-27;j<=27;j++)p.box(j*.093,2.373,.413,.043,.052,.029,elm)
  wheel(p)
  for(const k of sides){
    for(const v of [.879,1.714,2.517]){
      const x=k*v
      p.box(x,1.636,.193,.113,1.443,.242,claret)
      for(const y of [1.009,2.247]){
        p.box(x,y,.334,.134,.186,.137,nut)
        p.box(x,y,.403,.072,.072,.006,ebony,0,pi/4)
        p.ball(x,y,.412,.027,.027,.013,old)
      }
      turned(p,x,1.099,.341,lacquer,[[0,.078],[.018,.078],[.043,.056],[.06,.066],[.083,.061],
        [.116,.034],[.135,.042],[.206,.057],[.267,.039],[.288,.054],[.32,.035],
        [.894,.029],[.91,.039],[.952,.031],[.986,.05],[1.021,.067],[1.062,.078]],24)
      for(const y of [1.148,1.392,2.011,2.134])p.cyl(x,y,.341,.062,.062,.006,brass,18)
    }
    for(const v of [1.294,2.116]){
      const q=face(p,k*v,0)
      q.box(0,1.618,.077,.706,1.397,.018,green)
      for(let j=0;j<3;j++){
        const y=.916+.435*j
        if(j){
          q.box(0,y-.019,.202,.719,.038,.256,nut)
          edge(q,0,y-.05,.319,.708,elm)
          for(const t of sides){
            q.cyl(.302*t,y+.042,.307,.006,.008,.084,old,12)
            q.ball(.302*t,y+.087,.307,.012,.012,.012,brass)
          }
          q.cyl(0,y+.079,.307,.005,.005,.623,brass,10,pi/2)
        }
        for(let i=-2;i<=2;i++){
          const x=.13*i
          if(j===1&&v<1.5)tankard(q,x,y,.203,false,-pi/2)
          else bottle(q,x,y,.176,Math.floor((i+2)/2)+j+(k===1?3:0),j===2?'wine':'beer')
          if(!j)aleGlass(q,x,y,.355,0)
        }
      }
    }
    const x=k*2.515
    turned(p,x,2.51,.247,nut,[[0,.067],[.029,.063],[.058,.039],[.089,.065],
      [.129,.066],[.154,.029],[.178,.033],[.2,.009]])
  }
  silver(p,0,1.73,.102,1.58,1.139)
  for(let i=-4;i<=4;i++)tankard(p,.166*i,.916,.25,false,i<0?-.47:.57)
  for(const k of sides)china(p,.636*k,.916,.128,k<0?3:8,.51)
}

// One continuous bent stick rises from each hind foot, leans away
// from the sitter and rolls over the crest. A shallow second hoop
// picks up the back of the seat. All six seat centres serve town.
function chair(p){
  p.obstacle(0,0,.464,.479)
  turned(p,0,.401,0,nut,[[0,.211],[.008,.218],[.046,.219],[.052,.211]],32)
  turned(p,0,.449,0,elm,[[0,.184],[.007,.184]],32)
  for(const k of sides){
    pipe(p,[[k*.174,.012,.168],[k*.149,.227,.127],[k*.143,.434,.123]],.017,nut,[1,0,0])
    for(const z of [.168,-.181])p.cyl(k*.174,.011,z,.017,.019,.022,old,12)
    p.cyl(k*.168,.431,-.137,.009,.009,.019,brass,10,0,pi/2)
  }
  const hoop=(r,h,d)=>samples(24,t=>{
    const a=t*pi,x=Math.cos(a),y=Math.sin(a)
    return [x*r,h+y*r,d-.041*y]
  })
  const leg=k=>[[k*.174,.017,-.181],[k*.159,.219,-.141],[k*.168,.424,-.123],[k*.195,.634,-.166]]
  pipe(p,[...leg(1),...hoop(.202,.762,-.183),...leg(-1).reverse()],.017,claret,[1,0,0])
  pipe(p,[[.103,.432,-.177],...hoop(.119,.738,-.199),[-.103,.432,-.177]],.012,nut,[1,0,0])
  const ring=samples(32,t=>[.205*Math.cos(t*2*pi),.204,.189*Math.sin(t*2*pi)],true)
  sweep(p,finish(nut),ring,[[-.008,-.011],[.008,-.011],[.008,.011],[-.008,.011]],{closed:true,loop:true,range})
}

function table(f,x,z){
  const p=face(f,x,z)
  p.obstacle(0,0,.91,.78)
  for(const k of sides)chair(face(p,k*.78,0,-k*pi/2))
  turned(p,0,.048,0,black,[[0,.064],[.026,.078],[.053,.047],[.105,.042],[.127,.061],[.158,.066],
    [.229,.033],[.246,.047],[.276,.033],[.517,.028],[.536,.044],[.56,.033],[.615,.064],[.642,.118]])
  for(let j=0;j<4;j++){
    const q=face(p,0,0,pi/4+j*pi/2)
    const shape=[[.022,.092],[.074,.084],[.251,.046],[.306,.016],[.386,.016],[.381,.056],
      [.352,.086],[.301,.083],[.173,.121],[.086,.205],[.029,.224]]
    loft(q,finish(black),[-.017,.017].map(u=>shape.map(([z,y])=>[u,y,z])),{caps:true,range})
    q.cyl(0,.011,.342,.041,.044,.022,black,12)
    q.beam(0,.538,.018,0,.69,.311,.032,black)
    pipe(q,[[0,.144,.065],[0,.174,.159],[0,.176,.211],[0,.152,.236],
      [0,.124,.226],[0,.102,.2],[0,.122,.175]],.01,black,[1,0,0])
  }
  p.box(0,.697,0,.841,.035,.707,claret)
  for(let i=-1;i<=1;i++)p.box(0,.731,i*.26,.91,.046,.259,i?nut:lacquer)
  const path=[[-.447,.707,.38],[.447,.707,.38],[.447,.707,-.38],[-.447,.707,-.38]]
  sweep(p,finish(elm),path,[[-.042,-.021],[-.007,-.021],[-.005,-.011],[.006,-.006],
    [.008,.011],[-.006,.014],[-.042,.014]],{closed:true,loop:true,range})
  return placed(p,0,0,0,.754)
}

function pips(n,pip){
  if(n%2)pip(0,0)
  for(const d of [-.007,.007]){
    if(n>=2)pip(d,d)
    if(n>=4)pip(-d,d)
    if(n===6)pip(0,d)
  }
}

// The double four turns across the chain. A brass pin in the face
// lets the bone skim over the polished boards.
function domino(p,x,z,a,b,angle=0){
  const q=face(p,x,z,angle)
  q.box(0,.003,0,.052,.006,.026,ebony)
  q.box(0,.008,0,.052,.004,.026,cream)
  q.box(0,.01,0,.001,.0004,.026,black)
  q.ball(0,.01,0,.002,.0012,.002,brass)
  for(const k of sides)pips(k<0?a:b,(u,v)=>q.cyl(.013*k+u,.0102,v,.0017,.0017,.0004,ebony,10))
}

function company(f){
  const game=table(f,3.92,-4.25)
  for(const [i,a,b] of [[-3,2,5],[-2,5,6],[-1,6,4],[1,4,1],[2,1,3],[3,3,0]])
    domino(game,i*.055-Math.sign(i)*.013,0,a,b)
  domino(game,0,0,4,4,pi/2)
  domino(game,.191,.013,0,2,-pi/2)
  domino(game,.191,.068,2,4,-pi/2)
  // Nine unplayed bones complete the double-six set.
  for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
    const q=face(game,i*.067,.161+j*.05,.11*(i-j))
    q.box(0,.002,0,.052,.004,.026,cream)
    q.box(0,.007,0,.052,.006,.026,ebony)
  }
  for(const k of sides){
    // Set each hand on edge, faces towards the player.
    const rack=face(game,k*.284,0,k*pi/2)
    const hand=k<0?[[0,1],[3,5],[0,5],[1,6],[3,3]]:[[2,2],[4,5],[1,2],[0,6],[5,5]]
    for(let i=0;i<hand.length;i++){
      const x=(i-2)*.055
      rack.box(x,.013,0,.052,.026,.006,ebony)
      rack.box(x,.013,.005,.052,.026,.004,cream)
      rack.box(x,.013,.007,.001,.026,.001,black)
      rack.ball(x,.013,.007,.002,.002,.0012,brass)
      for(const s of sides)pips(hand[i][s<0?0:1],(u,v)=>
        rack.cyl(x+s*.013+u,.013+v,.0073,.0017,.0017,.0006,black,9,0,pi/2))
    }
    aleGlass(game,k*.306,0,k*.227,k>0?.75:.24)
  }
  const front=table(f,1.21,-1.37)
  changeDish(front,.136,0,.071)
  matchStand(front,-.089,0,-.217)
  tankard(front,.293,0,-.11,true,.34)
  tankard(front,-.274,0,.126,true,pi)
  const west=table(f,-4.98,-4.25)
  bottle(west,.11,0,-.206,0,'beer')
  for(const k of sides)whisky(west,k*.274,0,k*.116)
  syphon(west,-.073,0,-.219,.73)
}

function hearth(p){
  p.obstacle(0,.325,1.66,.65)
  p.box(0,1.775,.079,1.669,3.55,.19,material('render','#e1c79e'))
  p.box(0,.019,.388,1.653,.038,.528,slate)
  p.box(0,.465,.201,.898,.855,.072,black)
  p.box(0,.424,.237,.442,.716,.019,'#1f1713')
  for(const k of sides){
    p.box(k*.563,.468,.222,.277,.89,.154,claret)
    p.box(k*.574,.154,.244,.302,.233,.188,nut)
    p.box(k*.574,.795,.245,.294,.197,.212,nut)
    for(const i of [-1,0,1]){
      const x=k*.579+i*.06
      p.cyl(x,.482,.304,.021,.021,.493,lacquer,14)
      for(const y of [.279,.689])p.cyl(x,y,.304,.027,.027,.032,old,14)
    }
    p.box(k*.333,.438,.262,.208,.795,.063,black)
    for(let i=0;i<6;i++){
      const y=.106+.122*i,x=k*.309
      p.box(x,y,.279,.154,.119,.03,green)
      for(const s of sides){
        p.box(x+s*.044,y,.296,.044,.044,.004,pale,0,pi/4)
        p.box(x,y+s*.039,.296,.03,.03,.004,cream,0,pi/4)
      }
    }
    p.box(k*.214,.414,.273,.037,.727,.074,black)
    p.box(k*.206,.234,.406,.021,.347,.032,black)
    p.ball(k*.206,.413,.406,.019,.024,.019,brass)
    p.cyl(k*.219,.427,.314,.009,.009,.707,steel,10)
  }
  p.box(0,.789,.271,.86,.192,.09,black)
  for(const y of [.709,.733])p.cyl(0,y,.318,.007,.007,.839,steel,10,pi/2)
  p.box(0,.919,.244,1.497,.087,.202,claret)
  p.box(0,.987,.285,1.609,.076,.338,nut)
  edge(p,0,.936,.414,1.58,elm)
  p.box(0,.08,.343,.444,.075,.154,black)
  p.cyl(0,.088,.429,.017,.017,.041,brass,12,0,pi/2)
  for(let i=0;i<5;i++)p.box(0,.142+i*.058,.406,.419,.016,.019,black)
  p.ball(0,.24,.361,.183,.094,.034,{gas:'#f07323',burner:3})
  for(let i=-3;i<=3;i++)for(let j=0;j<4;j++){
    const y=.145+j*.065+.014*Math.sin(i+j*2)
    p.box(i*.049,y,.352+.019*Math.cos(2*i+j),.058,.057,.062,
      j===3?black:j===2?'#652618':'#a23917',i,0,i*.4)
  }
  fireGoods(p,true)
  p.box(0,2.516,.201,1.65,.061,.079,nut)
  picture(p,0,1.89,.182,1,1.19,2.513)
  for(const k of sides)p.box(k*.745,1.763,.201,.058,1.502,.066,claret)
}

export function royalBlenheimBar(f){
  back(face(f,0,-7.81))
  counter(f)
  company(f)
  hearth(face(f,6.34,-2.46,-pi/2))
  for(const [x,z,y] of [[-1.53,-5.87,2.286],[1.53,-5.87,2.286],[-4.98,-4.25,2.238],
    [3.92,-4.25,2.238],[1.21,-1.37,2.238],[-2.42,-1.84,2.473]]){
    const p=face(f,x,z)
    p.cyl(0,(3.55+y)/2,0,.013,.013,3.55-y,old,12)
    p.ball(0,y,0,.152,.17,.152,{gas:'#ffe1a4',burner:3})
    shade(p,y,3.55)
  }
}
