// Wheatsheaf Yard, 1913. Oxford History, High Street 129A, dates the
// rebuilding to 1896–7 and identifies Morrell's. F.H. Benbow, existing
// July 1956, separates public and off-sales counters. Compare the
// mahogany counter, fluted pilasters, mirrored tiers and turned supports
// of the George (1897, NHLE 1395110) and the benches, coloured slips
// and tiled cast fire of the Victoria (1905, NHLE 1244858).
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {loft,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {panel} from '../../architecture/craft/oak.js'
import {beerEngine,goblet,tankard} from '../../architecture/innFittings.js'
import {aleGlass,bottle,whisky,syphon} from '../../architecture/barStock.js'
import {picture} from '../../architecture/sittingRoom.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {brass,old,steel,black,elm,nut,ebony,finish,pipe,turned,frame,edge,silver} from '../north/lambCabinet.js'
import {shade} from '../north/lambRooms.js'
import {changeDish,matchStand,fireGoods} from '../north/eagleRoomDetails.js'

const mahogany=material('wood','#65301f'),oak=material('wood','#865333')
const green=material('paint','#205349'),cream=material('paint','#e9dcb5')
const top=1.017,range=95
const mould=profile(-.013,0).projection(.027).ovolo(.016,.016).fillet(.009)
  .cavetto(.019,.027).astragal(.007).fillet(.013).points

function cornice(p,w,y,d){
  course(p,finish(nut),[[-w/2,y,.015],[-w/2,y,d],[w/2,y,d],[w/2,y,.015]],mould,{range})
  p.box(0,y+.083,(d+.044)/2,w+.092,.017,d+.044,ebony)
}

// A cut ear of corn in the silvering. Seven stems splay in the head
// of the middle bay. The little barbs just touch the bevel on the grain.
export function sheaf(p){
  for(let i=-3;i<=3;i++){
    const a=-i*.264,s=Math.sin(a),c=Math.cos(a)
    const point=(x,y)=>[x*c-y*s,x*s+y*c,.002]
    p.beam(...point(0,-.09),...point(0,.263),.005,old)
    for(let j=0;j<4;j++)for(const k of sides){
      const h=.141+.03*j
      const path=[[0,h],[.015*k,h+.007],[.024*k,h+.029],[.007*k,h+.02]]
      if(k<0)path.reverse()
      loft(p,finish(brass),[-.001,.004].map(z=>path.map(([u,v])=>{
        const [x,y]=point(u,v)
        return [x,y,z]
      })),{smooth:false,caps:true,range})
      p.beam(...point(.022*k,h+.027),...point(.025*k,h+.058),.0025,cream)
    }
  }
  for(const y of [-.009,0,.009])p.box(0,y,.006,.085,.008,.009,brass)
}

function pull(p,x,y,z){
  for(const k of sides)p.cyl(x+k*.066,y,z+.006,.016,.016,.015,old,14,0,pi/2)
  pipe(p,[[x-.066,y,z],[x-.066,y-.024,z+.031],[x-.056,y-.029,z+.037],
    [x+.056,y-.029,z+.037],[x+.066,y-.024,z+.031],[x+.066,y,z]],.006,brass,[1,0,0])
}

// Tuck the cupboard fittings below the work surface. On both sides
// of the serving passage the drawer pulls stay under the projecting lip.
function drawer(p,w){
  p.box(0,.469,0,w,.922,.034,ebony)
  p.box(0,.819,.022,w-.009,.164,.029,nut)
  frame(p,0,.819,.036,w-.094,.118,elm,.01)
  pull(p,0,.832,.037)
  panel(placed(p,0,.039,0,.101),{width:w-.012,height:.621,colour:mahogany})
  p.ball(w/2-.049,.638,.075,.022,.022,.026,brass)
  for(const y of [.182,.638]){
    p.box(-w/2+.034,y,.051,.054,.036,.011,old)
    p.cyl(-w/2+.01,y,.058,.007,.007,.057,brass,10)
  }
}

function shelf(p,y){
  p.box(0,y-.021,.178,1.536,.042,.236,nut)
  edge(p,0,y-.039,.294,1.535)
  for(const x of [-.657,0,.657]){
    p.cyl(x,y+.039,.281,.007,.009,.084,brass,10)
    p.ball(x,y+.081,.281,.011,.011,.011,old)
  }
  p.cyl(0,y+.067,.281,.005,.005,1.322,brass,10,pi/2)
}

function stock(p,bay){
  const high=bay===0?2:3
  for(let j=0;j<high;j++){
    const h=.983+.417*j
    if(j)shelf(p,h)
    // The barman keeps his rinsed glasses low down, the sealed
    // stoneware in runs and the wines sorted by the shape of the bottle.
    if(!j&&bay===0){
      for(let i=0;i<6;i++)aleGlass(p,-.612+i*.106,h,.22,0)
      for(let i=0;i<4;i++)whisky(p,.289+i*.114,h,.124,0)
      syphon(p,.147,h,.204,-.38)
    }else if(j===1&&bay===-1){
      for(let i=-3;i<=3;i++)tankard(p,.179*i,h,.156,false,-.48)
    }else if(j===1&&bay===1){
      for(let i=-2;i<=2;i++)syphon(p,i*.154-.243,h,.174,.18*i)
      for(let i=0;i<3;i++)goblet(p,.272+.135*i,h,.164)
    }else{
      const n=(!j?9:j===1?8:7),pitch=1.266/n
      for(let i=0;i<n;i++){
        const u=(i+.5-n/2)*pitch
        const batch=bay<0&&!j?(i<4?0:3):i%3===0?i+2*j:i+2*j-1
        bottle(p,u,h,.157+(i%2)*.023,batch,j?'wine':'beer',j===2?1.069:.975)
      }
    }
  }
  if(!bay){
    for(const k of sides){
      bottle(p,k*.589,1.4,.17,4)
      bottle(p,k*.455,1.4,.17,7)
    }
    sheaf(placed(p,0,.093,0,1.714))
    return
  }
  // Short-slung service shelf, a rail of clean glass in front.
  for(let j=0;j<5;j++)whisky(p,(j-2)*.121,.983,.276,0)
}

function dresser(f){
  const rack=face(f,-1.4,-4.95),bay=1.636,length=bay*3
  rack.obstacle(0,.18,length+.16,.36)
  rack.box(0,.454,.133,length+.112,.908,.266,mahogany)
  rack.box(0,.951,.18,length+.183,.064,.36,nut)
  edge(rack,0,.926,.349,length+.182)
  rack.box(0,1.943,.032,length+.139,1.953,.064,ebony)
  for(let i=-1;i<=1;i++){
    const p=face(rack,i*bay,0)
    for(const k of sides)drawer(face(p,k*bay/4,.269),bay/2-.007)
    silver(p,0,1.923,.077,1.502,1.84)
    const rise=i?.386:.491,spring=2.315
    const arcade=(r,z)=>samples(28,t=>[-r*Math.cos(t*pi),spring+(r-.707+rise)*Math.sin(t*pi),z])
    // Fit shoulders above the arches so the cornice bears on the
    // standards. The arch soffit projects over the upper row of bottles.
    loft(p,finish(mahogany),[.127,.309].map(z=>[
      ...arcade(.707,z),[.707,2.918,z],[-.707,2.918,z]]),{range,smooth:false,caps:true})
    const path=[[-.707,2.132,.308],...arcade(.707,.308),[.707,2.132,.308]]
    sweep(p,finish(nut),path,[[0,0],[.023,.025],[.04,.023],[.05,.032],[.065,.029],[.065,0]],
      {up:[0,0,1],closed:true,caps:true,range})
    pipe(p,arcade(.73,.336),.006,brass,[0,0,1])
    for(const k of sides){
      p.cyl(k*.601,2.776,.311,.054,.061,.024,ebony,18,0,pi/2)
      p.cyl(k*.601,2.776,.327,.024,.043,.022,old,12,0,pi/2)
      p.ball(k*.601,2.776,.346,.018,.018,.012,brass)
    }
    stock(p,i)
  }
  for(let i=0;i<4;i++){
    const x=(i-1.5)*bay
    rack.box(x,1.926,.138,.113,1.895,.21,mahogany)
    rack.box(x,2.595,.211,.224,.641,.195,mahogany)
    rack.box(x,1.044,.235,.17,.122,.184,ebony)
    turned(rack,x,1.097,.251,nut,[[0,.073],[.027,.083],[.043,.077],[.055,.047],
      [.087,.049],[.136,.077],[.198,.068],[.245,.043],[.269,.055],[.288,.043],
      [.931,.035],[.97,.048],[.986,.043],[1.019,.07],[1.063,.071],[1.106,.095]])
    for(const h of [1.166,1.358,2.057,2.141])rack.cyl(x,h,.251,.057,.055,.012,brass,18)
    rack.box(x,2.231,.246,.211,.098,.218,ebony)
    rack.box(x,2.292,.224,.243,.031,.268,nut)
    for(let j=-2;j<=2;j++)rack.box(x+j*.031,2.596,.311,.009,.475,.008,ebony)
    turned(rack,x,3.007,.194,mahogany,[[0,.071],[.038,.071],[.059,.04],[.117,.069],
      [.151,.047],[.17,.025],[.196,.016]])
  }
  cornice(rack,length+.193,2.917,.315)
}

function front(f){
  const p=face(f,-1.09,-2.714),pitch=.764
  // Framed fields between stop-fluted pilasters. The stems support the
  // long brass foot rail as well as the return of the counter moulding.
  for(let j=-5;j<=5;j++){
    const x=pitch*j
    if(j<5)panel(placed(p,x+pitch/2,-.143,0,.103),{width:pitch-.028,height:.765,colour:mahogany})
    p.box(x,.451,-.11,.112,.886,.087,nut)
    for(const i of [-1,0,1]){
      p.box(x+i*.027,.448,-.065,.014,.495,.008,ebony)
      for(const k of sides)p.cyl(x+i*.027,.448+k*.247,-.065,.007,.007,.008,ebony,8,0,pi/2)
    }
    for(const [h,w] of [[.096,.147],[.732,.139],[.867,.161]])
      p.box(x,h,-.092,w,.044,.128,mahogany)
    p.cyl(x,.801,-.051,.049,.046,.041,ebony,16,0,pi/2)
    p.ball(x,.801,-.028,.031,.031,.022,old)
    if(j%2){
      p.cyl(x,.184,.006,.023,.019,.227,old,14,0,pi/2)
      p.ball(x,.184,.101,.031,.031,.031,brass)
      p.cyl(x,.101,.101,.014,.016,.182,brass,10)
      p.cyl(x,.015,.101,.033,.038,.028,old,12)
    }
  }
  p.cyl(0,.184,.101,.021,.021,7.69,brass,16,pi/2)
  p.box(0,.05,-.102,7.71,.1,.101,ebony)
  p.box(0,.895,-.096,7.71,.109,.1,mahogany)
  cornice(face(p,0,-.608),7.694,.855,.55)
  for(const k of sides)panel(placed(p,k*3.829,-.395,k*pi/2,.018),
    {width:.551,height:.919,colour:mahogany})
}

function counter(f){
  // Recess the working side through the pull and the handover.
  // Only the drip tray needs a deep projection under the spouts.
  const cut=3.30,deep=3.498,d=2.714
  for(const [a,b,n,back] of [[-4.99,-3.35,2,deep],[-3.35,-1.14,3,cut],[-1.14,1.03,3,deep],[1.03,2.8,2,3.27]]){
    const x=(a+b)/2,w=b-a,depth=back-d
    f.obstacle(x,-(d+back)/2,w,depth)
    f.box(x,.473,-(d+back)/2-.025,w-.035,.946,depth-.23,mahogany)
    for(let i=0;i<n;i++)drawer(face(f,a+(i+.5)*w/n,.101-back,pi),w/n-.016)
    f.box(x,top-.035,-(d+back)/2,w,.07,depth,mahogany)
    f.box(x,top-.02,.017-back,w,.023,.034,nut)
  }
  f.box(-1.8755,top-.035,-3.399,1.168,.07,.198,mahogany)
  const rail=[[-4.972,.934,-3.489],[-4.972,.934,-2.728],[2.787,.934,-2.728],[2.787,.934,-3.259]]
  sweep(f,finish(nut),rail,[[-.022,0],[.013,0],[.02,.012],[.019,.022],[.013,.033],[.017,.039],
    [.018,.067],[.014,.077],[.009,.082],[-.022,.082]],{closed:true,caps:true,range})
  sweep(f,finish(brass),rail,[[.016,.039],[.02,.039],[.02,.046],[.016,.046]],{closed:true,caps:true,range})
  front(f)
  beerEngine(f,-1.8755,top,-3.22,4,1)
}

// Keep the handover at x=-2.85 and the first 210 mm opposite each
// drinker clear. On the right a cloth hangs over the rinsing trough.
function service(f){
  const p=placed(f,0,0,0,top)
  const tray=face(p,-4.688,-3.115,-.134)
  turned(tray,0,0,0,steel,[[0,.158],[.003,.176],[.019,.182],[.021,.18],[.006,.163]],36)
  for(const k of sides){
    aleGlass(tray,.068*k,.006,-.026,0)
    whisky(tray,.047*k,.006,.073,0)
  }
  tankard(p,-4.156,0,-2.884,false,-.69)
  tankard(p,-4.233,0,-3.067,false,1.24)
  bottle(p,-3.913,0,-3.155,0,'beer')
  changeDish(p,-3.41,0,-3.11)
  changeDish(p,-.976,0,-2.875)
  syphon(p,-.179,0,-3.146,-.54)
  whisky(p,-.108,0,-2.967,.33)
  goblet(p,.024,0,-3.078)
  matchStand(p,.985,0,-2.834)
  const daybook=face(p,1.106,-3.194,-.112)
  daybook.box(0,.014,0,.366,.028,.236,green)
  for(const k of sides){
    daybook.box(.087*k,.033,0,.169,.015,.219,cream)
    tradePrint(daybook,'ledger',.087*k,.041,0,.16,.206,k>0?1:0,{pitch:-pi/2})
  }
  daybook.cyl(.149,.045,0,.004,.004,.176,elm,6,0,pi/2)
  const sink=face(p,2.196,-3.082)
  sink.box(0,.017,0,.636,.034,.302,black)
  sink.box(0,.032,0,.584,.01,.279,steel)
  for(let i=-7;i<=7;i++)sink.box(i*.038,.04,0,.017,.009,.279,black)
  for(const k of sides){
    sink.box(.309*k,.034,0,.023,.036,.32,steel)
    sink.box(0,.034,.15*k,.604,.036,.02,steel)
  }
  for(let i=0;i<4;i++)aleGlass(sink,.237-.119*i,.044,-.017,0)
  pipe(sink,[[-.362,.039,0],[-.362,.273,0],[-.341,.299,0],
    [-.247,.299,0],[-.224,.281,0],[-.224,.238,0]],.016,brass,[0,0,1])
  sink.cyl(-.362,.047,0,.021,.031,.094,old,14)
  sink.cyl(-.362,.196,-.025,.019,.026,.073,old,12,0,pi/2)
  sink.cyl(-.362,.196,-.066,.01,.01,.084,ebony,10,pi/2)
  const fall=[[.041,.057],[.129,.054],[.143,.066],[.161,.066],[.175,.054],[.189,.021],[.206,.007],[.271,.007]]
  loft(sink,finish(cream),fall.map(([r,h])=>samples(16,t=>[-.091+.217*t,h+.006*Math.cos(t*7*pi),
    r+.006*Math.cos(t*7*pi)])),{range,closed:false})
}

// Turned pedestal, iron socket and welt. The seat crown and the
// wooden chairs by the hearth are set to the seated poses.
function stool(p){
  p.obstacle(0,0,.389,.389)
  turned(p,0,0,0,black,[[0,.163],[.017,.163],[.026,.153],[.059,.079],[.077,.065]])
  turned(p,0,.071,0,nut,[[0,.063],[.024,.073],[.05,.054],[.08,.052],[.142,.073],
    [.178,.069],[.193,.047],[.212,.043],[.384,.036],[.427,.05],[.477,.076],
    [.514,.06],[.546,.085],[.573,.176],[.61,.188]],24)
  for(const [y,r] of [[.081,.072],[.275,.052],[.488,.056],[.673,.19]])
    p.cyl(0,y,0,r,r,.013,brass,20)
  turned(p,0,.677,0,green,[[0,.184],[.015,.191],[.047,.193],[.059,.18],[.066,.147]],28)
  for(let i=0;i<24;i++)p.ball(.192*Math.sin(i*pi/12),.701,.192*Math.cos(i*pi/12),
    .006,.006,.006,old)
}

function bench(f,x,d,w,back){
  const p=face(f,x,-d,back?0:pi),n=Math.round(w/.57)
  const height=back?1.094:.757
  p.obstacle(0,-.043,w,.593)
  p.box(0,.224,-.016,w,.424,.425,mahogany)
  p.box(0,.215,.19,w,.36,.054,ebony)
  for(let i=0;i<n;i++)panel(placed(p,((i+.5)/n-.5)*w,.234,0,.059),
    {width:w/n-.009,height:.301,colour:nut})
  p.box(0,.401,-.026,w,.054,.555,oak)
  edge(p,0,.397,.245,w,nut)
  // Each board meets the seat rail under a green leather pad. The
  // low backs stop shy of the four sash stools along the passage.
  for(let i=0;i<n;i++)p.box(w*((i+.5)/n-.5),.442,0,w/n-.003,.028,.487,green)
  for(let i=0;i<n*4;i++)p.box((w-.08)*((i+.5)/(n*4)-.5),(.42+height)/2,-.258,
    (w-.08)/(n*4)-.005,height-.42,.043,oak,0,0,-.129)
  p.box(0,height,-.282,w,.055,.096,nut)
  edge(p,0,height-.024,-.235,w,elm)
  for(const k of sides){
    const a=k*(w/2-.034)
    p.box(a,height/2,-.284,.064,height,.073,nut)
    p.box(a,.636,-.046,.067,.042,.5,nut)
    p.ball(a,.636,.204,.033,.021,.023,nut)
    turned(p,a,.455,.129,oak,[[0,.028],[.021,.033],[.041,.019],[.113,.016],[.142,.031],[.172,.028]])
  }
}

export function hearth(f,x=-8.53,z=-4.95,height=3.46,ground=true){
  const p=face(f,x,z),plaster=material('render','#e1c59e')
  const slip=ground?green:material('paint','#944530')
  if(ground)p.obstacle(0,.293,1.365,.586)
  else p.box(0,(height+1.025)/2,.2,1.384,height-1.025,.106,plaster)
  p.box(0,height/2,.074,1.386,height,.148,plaster)
  p.box(0,.016,.374,1.328,.032,.454,material('slate','#484541'))
  p.box(0,.454,.158,.561,.841,.029,black)
  // Carry the cast hood into the throat with a radiused soffit.
  const mouth=samples(18,t=>[-.211*Math.cos(pi*t),.493+.198*Math.sin(pi*t)])
  loft(p,finish(black),[.151,.289].map(z=>[...mouth,[.211,.813],[-.211,.813]]
    .map(([x,y])=>[x,y,z])),{smooth:false,caps:true,range})
  pipe(p,[[-.211,.045,.289],...mouth.map(([x,y])=>[x,y,.289]),[.211,.045,.289]],
    .012,steel,[0,0,1])
  for(const k of sides){
    p.box(k*.309,.426,.209,.195,.778,.129,black)
    p.box(k*.507,.466,.213,.209,.878,.144,nut)
    p.box(k*.531,.111,.229,.196,.163,.183,mahogany)
    p.box(k*.531,.872,.229,.196,.101,.183,mahogany)
    for(let i=-1;i<=1;i++)p.box(k*.531+i*.038,.496,.286,.016,.501,.011,ebony)
    frame(p,k*.309,.417,.278,.151,.742,ebony,.019)
    for(let j=0;j<6;j++){
      const y=.106+.122*j
      p.box(k*.309,y,.277,.148,.119,.016,slip)
      p.box(k*.309,y,.286,.056,.056,.002,cream,0,pi/4)
    }
  }
  p.box(0,.865,.219,.887,.103,.191,black)
  p.box(0,.93,.215,1.297,.061,.184,nut)
  edge(p,0,.918,.305,1.305)
  p.box(0,.992,.274,1.33,.066,.282,mahogany)
  // Four bars stand free of the fireback. Faint red cinders show
  // between pieces of coal behind the bars, above the removable pan.
  p.box(0,.057,.251,.374,.042,.199,black)
  pull(p,0,.075,.346)
  p.box(0,.142,.258,.379,.029,.174,black)
  for(const k of sides){
    p.box(k*.184,.229,.33,.022,.281,.023,black)
    p.box(k*.171,.116,.215,.025,.167,.04,black)
    p.ball(k*.184,.383,.33,.021,.024,.021,brass)
  }
  for(let j=0;j<4;j++)p.box(0,.179+j*.052,.332,.371,.017,.018,black)
  for(let i=0;i<5;i++)p.ball((i-2)*.058,.224,.278,.044,.052,.043,{gas:'#f17935'})
  for(let j=0;j<3;j++)for(let i=0;i<6-j;i++){
    const a=i*3+j*1.4
    p.box(.057*(i-2.5+j*.5),.192+j*.057,.223+.072*(i%2),
      .067,.067,.079,i%3?black:'#56463b',a,.34*Math.cos(a),.32*Math.sin(a))
  }
  fireGoods(p,ground)
  if(ground){
    p.box(0,2.622,.165,1.395,.047,.048,nut)
    picture(p,0,1.922,.146,1,1.057,2.622)
  }
}

function light(f,x,d,y=2.401){
  const p=face(f,x,-d)
  p.cyl(0,(3.46+y)/2,0,.013,.013,3.46-y,brass,12)
  p.ball(0,y,0,.161,.175,.161,{gas:'#ffe8b8',burner:3})
  shade(p,y,3.46)
}

// A glazed screen separating off-sales from the public bar.
// Its leaf folds back along the screen on the off-sales side.
function screen(f){
  const p=face(f,1.863,0,pi/2)
  for(const [a,b] of [[.38,1.136],[2.193,3.504]]){
    const w=b-a,x=(a+b)/2
    p.box(x,.607,0,w,1.214,.099,mahogany)
    p.obstacle(x,0,w,.099)
    for(const k of sides){
      panel(face(p,x,.054*k,k<0?pi:0),{width:w-.067,height:1.117,colour:oak})
      p.box(x,1.227,k*.044,w,.069,.079,nut)
    }
    for(const u of [a+.036,x,b-.036]){
      p.box(u,2.336,0,.077,2.253,.126,mahogany)
      p.box(u,2.813,0,.111,.071,.141,nut)
    }
    for(const k of sides)clearPane(face(p,0,k*.13,k<0?pi:0),k*x,2.336,w-.084,2.185)
  }
  p.box(1.667,2.872,0,1.09,1.176,.11,oak)
  for(const k of sides){
    p.box(1.661+k*.519,1.166,0,.083,2.332,.133,mahogany)
    p.box(1.661,2.284,k*.068,1.18,.107,.084,nut)
  }
  p.box(1.952,3.373,0,3.145,.161,.201,nut)
  const leaf=face(p,2.682,.124)
  leaf.box(0,.548,0,.977,1.096,.057,mahogany)
  for(const k of sides){
    panel(face(leaf,0,k*.033,k<0?pi:0),{width:.917,height:1.067,colour:oak})
    clearPane(face(leaf,0,k*.13,k<0?pi:0),0,1.633,.887,1.138)
    leaf.box(k*.446,1.664,0,.083,1.177,.072,mahogany)
    leaf.ball(-.388,.995,k*.076,.043,.043,.043,brass)
  }
  leaf.box(0,2.201,0,.887,.087,.072,mahogany)
}

export function pubRoom(f){
  dresser(f)
  const bar=face(f,.89,0)
  counter(bar)
  service(bar)
  screen(f)
  for(const x of [-3.56,-2.785,.232,1.103])stool(face(f,x,-2.425))
  bench(f,-2.98,.81,1.82,false)
  bench(f,.74,.81,1.77,false)
  for(const x of [-3.224,-.836,.978])light(f,x,2.729)
  light(f,2.813,1.326,2.507)
  light(f,4.034,.944,2.566)
}
