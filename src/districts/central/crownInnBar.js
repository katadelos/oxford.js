// Crown, Cornmarket, 1911. Oxford History, 58/59 Cornmarket, 1911
// census transcript: even in the converted stables Taylor employed an
// ostler. The bridle by the door is staged. No room inventory known.
// For the fitted woodwork compare Paul Pry, Worcester, NHLE 1390183.
// Keep the borrowed vocabulary on a long low run facing the yard.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {loft,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {panel} from '../../architecture/craft/oak.js'
import {beerEngine,tankard,goblet} from '../../architecture/innFittings.js'
import {aleGlass,whisky,bottle,syphon} from '../../architecture/barStock.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {changeDish,matchStand} from '../north/eagleRoomDetails.js'
import {black,steel,elm,nut,ebony,brass,old,pipe,turned,edge,frame,silver,finish} from '../north/lambCabinet.js'

const wine=material('wood','#6d3223'),honey=material('wood','#a56236')
const green=material('paint','#254c44'),bone=material('paint','#f2e1bc')
const russet=material('tile','#993e2c'),leaf=material('tile','#38725c')
const range=90,top=1.017

// Staved spirit casks on small cradles. The low tap passes through the
// head just far enough out to clear the shelf bead.
function cask(p){
  const y=.247
  const radius=z=>.19-.034*(z/.208)**2
  for(let i=0;i<22;i++){
    const section=(z,r)=>samples(3,t=>{
      const a=(i+.008+t*.984)*pi/11
      return [r*Math.cos(a),y+r*Math.sin(a),z]
    })
    loft(p,finish(i%3?honey:nut),samples(10,t=>{
      const z=(2*t-1)*.208,r=radius(z)
      return [...section(z,r),...section(z,r-.012).reverse()]
    }),{smooth:false,caps:true,range})
  }
  for(const k of sides){
    for(const z of [.088,.184])loft(p,finish(old),sides.map(side=>{
      const v=k*z+side*.011,r=radius(v)+.005
      return samples(36,t=>[r*Math.cos(t*2*pi),y+r*Math.sin(t*2*pi),v],true)
    }),{range})
    p.box(k*.127,.061,0,.06,.122,.34,ebony)
    p.box(k*.126,.048,0,.065,.044,.355,wine)
  }
  p.cyl(0,y,.186,.156,.155,.022,elm,32,0,pi/2)
  for(let j=-3;j<=3;j++)p.box(.04*j,y,.198,.002,2*Math.sqrt(.145**2-(.04*j)**2),.002,nut)
  p.cyl(0,.166,.2,.028,.026,.025,brass,18,0,pi/2)
  p.cyl(0,.166,.26,.013,.012,.115,old,14,0,pi/2)
  turned(p,0,.112,.31,brass,[[0,.01],[.009,.012],[.013,.009],[.039,.012],
    [.048,.016],[.068,.016],[.082,.01],[.093,.006],[.116,.006]])
  p.cyl(0,.228,.31,.008,.008,.067,ebony,12,pi/2)
  for(const k of sides)p.ball(k*.035,.228,.31,.012,.011,.011,ebony)
  p.cyl(0,.44,0,.032,.029,.021,ebony,18)
}

function press(p,w){
  panel(placed(p,0,0,0,.093),{width:w-.006,height:.595,colour:wine})
  p.box(0,.769,.004,w-.009,.146,.042,nut)
  frame(p,0,.77,.025,w-.078,.105,honey,.011)
  for(const k of sides){
    p.cyl(.065*k,.784,.043,.018,.018,.02,brass,14,0,pi/2)
    p.cyl(-w/2+.009,.384+k*.187,.015,.005,.005,.082,old,10)
  }
  pipe(p,[[-.065,.784,.052],[-.065,.751,.071],[-.053,.742,.074],[.053,.742,.074],
    [.065,.751,.071],[.065,.784,.052]],.006,old,[1,0,0])
  p.ball(w*.37,.57,.027,.024,.023,.027,ebony)
}

function shelf(p,y,deep){
  const d=deep?.506:.315
  p.box(0,y-.017,(.06+d)/2,1.153,.034,d-.06,wine)
  edge(p,0,y-.042,d,1.151,nut)
  for(const k of sides){
    const x=k*.484
    p.box(x,y-.128,.089,.042,.208,.058,nut)
    p.beam(x,y-.193,.107,x,y-.042,d-.036,.036,honey)
    if(deep)continue
    p.cyl(x,y+.047,d-.023,.006,.009,.094,brass,12)
    p.ball(x,y+.096,d-.023,.012,.012,.012,brass)
  }
  if(!deep)p.cyl(0,y+.084,d-.023,.005,.005,1.034,brass,10,pi/2)
}

function dresser(p){
  p.obstacle(0,.278,6.45,.556)
  p.box(0,.439,.229,6.308,.878,.458,ebony)
  p.box(0,.891,.276,6.41,.062,.552,wine)
  edge(p,0,.864,.552,6.406,honey)
  for(let i=0;i<10;i++)press(face(p,(i-4.5)*.63,.479),.63)
  p.box(0,1.622,.038,6.38,1.404,.072,green)
  p.box(0,2.267,.186,6.367,.096,.372,wine)
  const path=[[-3.19,2.302,.006],[-3.19,2.302,.361],[3.19,2.302,.361],[3.19,2.302,.006]]
  course(p,finish(nut),path,profile(-.021).projection(.033).astragal(.01)
    .fillet(.021).cymaRecta(.042,.048).fillet(.021).points,{range})
  p.box(0,2.428,.218,6.515,.032,.436,ebony)
  for(let i=-2;i<=2;i++){
    const q=face(p,1.26*i,0)
    if(!i){
      silver(q,0,1.606,.103,1.112,1.161)
      for(let j=-3;j<=3;j++){
        tankard(q,.144*j,.922,.215,false,pi/2)
        goblet(q,.144*j,.922,.424)
      }
    }else if(Math.abs(i)===1){
      shelf(q,1.348,true)
      for(const k of sides){
        cask(placed(q,k*.252,.301,0,1.348))
        syphon(q,k*.258,.922,.311,.48*k)
      }
      for(let j=-2;j<=2;j++)aleGlass(q,j*.151,.922,.466,0)
      shelf(q,1.898,false)
      for(let j=-3;j<=3;j++)bottle(q,.133*j,1.898,.19,i<0?3:0,'beer')
    }else{
      for(const y of [1.368,1.778])shelf(q,y,false)
      for(let j=-3;j<=3;j++){
        const x=.135*j
        bottle(q,x,1.778,.182,Math.floor(j*.5)+i+4)
        if(i>0)tankard(q,x,1.368,.178,false,-pi/2)
        else bottle(q,x,1.368,.177,4+j,'beer')
        bottle(q,x,.922,.201,Math.abs(j)+i+2,'beer')
        whisky(q,x,.922,.413,0)
      }
    }
  }
  for(let i=0;i<6;i++){
    const x=(i-2.5)*1.26
    p.box(x,1.574,.185,.104,1.306,.226,ebony)
    p.box(x,1.068,.319,.106,.292,.12,wine)
    p.box(x,2.169,.329,.112,.131,.103,nut)
    frame(p,x,1.07,.379,.065,.214,honey,.009)
    turned(p,x,1.202,.339,honey,[[0,.071],[.019,.07],[.033,.054],[.052,.051],[.079,.036],
      [.161,.062],[.214,.062],[.259,.043],[.279,.048],[.294,.038],[.682,.032],[.704,.043],
      [.732,.036],[.787,.055],[.824,.051],[.842,.068],[.866,.064],[.89,.08],[.914,.078]])
    for(const y of [1.25,1.48,1.91,2.045])p.cyl(x,y,.339,.054,.054,.008,old,16)
    for(let j=-2;j<=2;j++)p.cyl(x+j*.013,1.704,.373,.003,.003,.31,nut,8)
  }
}

// Leave a gap in the brass rail at the exchange. The sockets just
// below the counter panels return to the floor on turned feet.
function rail(p,a,b,count){
  for(let i=0;i<=count;i++){
    const x=a+(b-a)*i/count
    p.cyl(x,.169,.253,.018,.02,.176,old,14,0,pi/2)
    p.cyl(x,.169,.228,.043,.043,.024,brass,18,0,pi/2)
    turned(p,x,0,.336,old,[[0,.043],[.019,.042],[.029,.026],[.045,.023],[.053,.015],
      [.121,.015],[.139,.023],[.156,.023]])
    p.cyl(x,.169,.336,.031,.031,.055,brass,16,pi/2)
  }
  pipe(p,[[a-.082,.169,.199],[a-.082,.169,.291],[a-.069,.169,.32],[a-.04,.169,.336],
    [b+.04,.169,.336],[b+.069,.169,.32],[b+.082,.169,.291],[b+.082,.169,.199]],.018,brass)
}

// A stoneware jug by the rinsing bowl. Pinch the pouring lip out
// of the neck itself, carrying the inner wall back round the tip.
function rinsing(p){
  const blue=material('paint','#245172')
  turned(p,0,0,0,bone,[[0,.109],[.012,.112],[.017,.136],[.042,.166],[.112,.196],
    [.124,.207],[.136,.206],[.138,.199],[.129,.192],[.045,.153],[.026,.116]],36)
  turned(p,0,.122,0,blue,[[0,.207],[.004,.209],[.008,.208]],36)
  p.cyl(0,.078,0,.172,.168,.008,material('iron','#879f99'),36)
  const q=face(p,.352,.033,.28)
  turned(q,0,0,0,bone,[[0,.069],[.01,.074],[.018,.07],[.044,.087],[.094,.096],
    [.134,.094],[.181,.078],[.204,.059],[.228,.059]],28)
  turned(q,0,0,0,blue,[[.092,.0965],[.103,.097],[.11,.0965]],28)
  loft(q,finish(bone),[[.227,.059,0],[.263,.061,.16],[.287,.072,1],
    [.291,.069,1],[.285,.064,.99],[.259,.054,.16],[.218,.051,0]].map(([h,r,v])=>
    samples(36,t=>{
      const a=t*2*pi,s=Math.max(0,-Math.cos(a))**12*v
      return [r*Math.cos(a)-s*.033,h+s*.012,r*Math.sin(a)]
    },true)),{range})
  pipe(q,[[.076,.059,0],[.126,.106,0],[.143,.19,0],[.13,.229,0],
    [.091,.241,0],[.054,.226,0]],.012,bone,[0,0,1])
  // A towel folded over the rail. Run the two woven stripes across
  // both hanging faces, including the half-turn over the brass.
  for(const x of [-.126,.207])p.cyl(x,-.193,.301,.01,.012,.142,old,12,0,pi/2)
  p.cyl(.04,-.193,.365,.012,.012,.389,brass,14,pi/2)
  const fold=[[.343,-.449],[.35,-.257],[.349,-.193],[.354,-.18],[.365,-.176],
    [.378,-.18],[.384,-.195],[.387,-.282],[.39,-.532]]
  for(const [a,b,c] of [[0,.08,bone],[.08,.119,blue],[.119,.881,bone],[.881,.92,blue],[.92,1,bone]]){
    loft(p,finish(c),fold.map(([z,y])=>samples(14,t=>{
      const u=a+t*(b-a),drop=Math.max(0,-y-.2)
      return [-.089+.256*u,y+drop*.19*u,z+.043*drop*Math.sin(5*pi*u)]
    })),{closed:false,range})
  }
}

function counter(f){
  const p=face(f,-7.6,-3)
  p.obstacle(0,0,6.56,.59)
  p.box(0,.455,0,6.385,.91,.366,ebony)
  p.box(0,.061,.004,6.461,.122,.442,nut)
  for(let i=0;i<10;i++){
    const x=(i-4.5)*.638
    panel(placed(p,x,.186,0,.123),{width:.63,height:.71,style:'raised',colour:wine})
    press(face(p,x,-.192,pi),.638)
  }
  for(let j=-5;j<=5;j++){
    const x=j*.638
    p.box(x,.48,.218,.062,.718,.079,nut)
    for(const h of [.158,.802]){
      p.box(x,h,.25,.085,.078,.043,honey)
      p.cyl(x,h,.274,.019,.021,.014,old,12,0,pi/2)
      p.ball(x,h,.28,.009,.009,.006,brass)
    }
    for(let i=-1;i<=1;i++)p.cyl(x+i*.017,.481,.257,.007,.007,.538,honey,10)
  }
  panel(placed(p,3.22,0,pi/2,.126),{width:.472,height:.71,colour:wine})
  rail(p,-2.944,1.273,4)
  rail(p,2.626,2.944,1)
  p.box(0,.878,0,6.474,.086,.5,wine)
  const path=[[-3.23,.88,-.273],[-3.23,.88,.246],[3.23,.88,.246],[3.23,.88,-.273]]
  course(p,finish(nut),path,profile(-.029).projection(.033).astragal(.008)
    .cymaReversa(.041,.045).fillet(.016).points,{range})
  p.box(0,.968,0,6.56,.049,.58,wine)
  p.box(0,1.004,0,6.56,.026,.58,nut)
  sweep(p,finish(honey),path,[[-.012,.072],[.037,.072],[.055,.081],[.058,.11],[.049,.13],
    [.039,.137],[-.012,.137]],{closed:true,caps:true,range})
  p.box(0,.983,.306,6.554,.004,.003,brass)
  // Keeper (-7.13,-3.57) to the second bearing (-.145,+.49).
  // The tray lip comes back to -3.3355. Stop both brackets inboard.
  const x=-7.1505
  f.box(x,.992,-3.305,1.112,.05,.041,nut)
  for(const k of sides)f.beam(x+.455*k,.788,-3.2,x+.455*k,.961,-3.308,.028,old)
  beerEngine(f,x,top,-3.121,4,1,.14)
  const q=placed(f,0,-3,0,top)
  changeDish(q,-5.112,0,.113)
  matchStand(q,-6.249,0,.162)
  tankard(q,-4.618,0,-.132,false,-1.05)
  // Clean measures draining over a ribbed tray at the buried end.
  const rack=face(q,-9.32,-.051)
  rack.box(0,.012,0,1.064,.024,.392,black)
  for(const k of sides){
    rack.box(k*.527,.022,0,.012,.04,.396,steel)
    rack.box(0,.022,k*.191,1.064,.04,.012,steel)
  }
  for(let j=-22;j<=22;j++)rack.box(j*.023,.029,0,.011,.011,.365,steel)
  for(let j=-3;j<=3;j++){
    aleGlass(rack,.131*j,.0345,-.084,0)
    whisky(rack,.131*j,.0345,.084,0)
  }
  rinsing(face(q,-10.49,-.004))
  syphon(q,-8.166,0,-.092,-.4)
  whisky(q,-8.04,0,.087)
}

// The floor is the seat datum used by town/crown_inn.rs. A low
// window bench leaves the light clear. Against the solid wall a raked
// comb of sticks runs up into the bent crest between pairs of standards.
function settle(p,high){
  p.obstacle(0,-.023,2.308,.536)
  p.box(0,.205,-.038,2.253,.41,.404,ebony)
  for(let j=0;j<4;j++)
    panel(placed(p,(j-1.5)*.564,.164,0,.048),{width:.559,height:.335,colour:nut})
  for(const k of sides){
    p.box(0,.431,k*.111,2.304,.048,.22,k>0?elm:honey)
    const x=k*1.118,h=high?1.17:.683
    p.box(x,h/2,-.249,.07,h,.081,nut)
    p.box(x,.538,.156,.052,.228,.056,nut)
    p.box(x,.664,-.014,.068,.035,.418,honey)
    p.ball(x,.664,.191,.033,.021,.031,elm)
    for(const y of [.358,.532])p.cyl(x,y,.192,.006,.006,.026,old,10,0,pi/2)
    if(high)turned(p,x,h,-.249,elm,[[0,.049],[.013,.051],[.021,.032],[.045,.043],[.072,.032],[.081,.011]])
  }
  edge(p,0,.378,.213,2.301,nut)
  p.box(0,.532,-.244,2.308,.154,.063,nut)
  if(high){
    for(let i=-13;i<=13;i++){
      const x=.078*i
      p.beam(x,.586,-.235,x,1.077+.059*Math.cos(pi*x),-.285,i%7?.018:.052,honey)
    }
    const crest=samples(32,t=>{
      const x=(t-.5)*2.307
      return [x,1.079+.059*Math.cos(pi*x),-.275]
    })
    sweep(p,finish(nut),crest,[[-.031,-.064],[.028,-.064],[.034,-.046],
      [.034,.04],[.024,.053],[-.031,.053]],{range,closed:true,caps:true})
    pipe(p,crest.map(([x,y,z])=>[x,y+.026,z+.034]),.006,elm)
  }else edge(p,0,.581,-.21,2.298,elm)
}

// Double bow Windsor. Bend the arm rail in plan, the second bow in
// elevation. The seven long sticks pierce one to meet the other.
function chair(p){
  p.obstacle(0,0,.494,.486)
  const seat=samples(32,t=>[.219*Math.sin(2*pi*t),.416,.203*Math.cos(2*pi*t)],true)
  loft(p,finish(elm),[[.406,.94],[.422,1],[.447,1],[.455,.971]].map(([y,r])=>
    seat.map(([x,,z])=>[r*x,y,r*z])),{caps:true,range})
  for(const k of sides){
    for(const j of sides){
      const x=.136*k,z=.126*j
      p.beam(x,.415,z,k*.183,.016,j*.179,.036,nut)
      p.ball(k*.183,.019,j*.179,.022,.019,.022,honey)
      p.ball(x*1.16,.216,z*1.2,.024,.037,.024,honey)
    }
    p.beam(.166*k,.168,-.158,.166*k,.168,.158,.024,nut)
    turned(p,.197*k,.454,.073,nut,[[0,.022],[.019,.022],[.033,.014],[.081,.011],
      [.108,.021],[.132,.014],[.181,.014],[.207,.022],[.215,.022]])
    p.ball(k*.185,.674,.113,.031,.02,.038,elm)
  }
  p.cyl(0,.168,0,.012,.012,.336,honey,10,pi/2)
  const bow=a=>[.213*Math.sin(a),.673,-.213*Math.cos(a)]
  const crest=a=>[.19*Math.sin(a),.673+.368*Math.cos(a),-.096-.15*Math.cos(a)]
  pipe(p,samples(24,t=>bow((t-.5)*4.21)),.019,nut)
  pipe(p,samples(24,t=>crest((t-.5)*pi)),.018,nut)
  for(let i=-3;i<=3;i++){
    const [x,,z]=bow(i*.279)
    pipe(p,[[.87*x,.436,z*.877],[x,.673,z],crest(i*.312)],i?.009:.015,honey,[1,0,0])
  }
}

function table(p,w,d){
  p.obstacle(0,0,w,d)
  const a=w/2-.077,b=d/2-.073
  for(const k of sides){
    p.box(k*a,.648,0,.031,.108,2*b,nut)
    p.box(0,.648,k*b,2*a,.108,.031,nut)
    p.box(k*a,.118,0,.04,.038,2*b,ebony)
    for(const j of sides){
      turned(p,k*a,0,j*b,nut,[[0,.039],[.015,.041],[.026,.029],[.066,.023],[.085,.033],
        [.145,.035],[.158,.029],[.186,.04],[.334,.025],[.439,.034],[.465,.041],[.48,.034],
        [.514,.049],[.546,.049],[.575,.039],[.599,.041]])
      p.box(k*a,.65,j*b,.078,.111,.078,wine)
      p.cyl(k*a,.7546,j*b,.005,.005,.002,nut,10)
    }
  }
  p.box(0,.116,0,2*a,.036,.037,nut)
  for(let j=-1;j<=1;j++)p.box(0,.729,j*d/3,w,.05,d/3-.0015,j?elm:honey)
  const r=w/2-.012,s=d/2-.012
  sweep(p,finish(nut),[[-r,.704,s],[r,.704,s],[r,.704,-s],[-r,.704,-s]],
    [[-.02,-.025],[.003,-.025],[.008,-.018],[.007,-.012],[.012,-.009],[.012,.006],[-.02,.006]],
    {closed:true,loop:true,range})
  return placed(p,0,0,0,.754)
}

// Opening 11–15, 22–17. Incised rings catch the light along the edge
// of each man. The short edges of the board face the seated players.
function draughts(p){
  const b=face(p,0,0,pi/2)
  b.box(0,.012,0,.409,.024,.409,wine)
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const dark=(i+j)%2
    b.box((i-3.5)*.047,.024,(j-3.5)*.047,.0468,.003,.0468,dark?ebony:elm)
    if(!dark||j===3||j===4)continue
    let n=i,h=j
    if(j===2&&i===5){n=4;h=3}
    if(j===5&&i===2){n=1;h=4}
    turned(b,(n-3.5)*.047,.0255,(h-3.5)*.047,j<3?russet:bone,[[0,.014],[.002,.017],
      [.008,.017],[.011,.015],[.011,.013],[.009,.012],[.011,.011],[.011,.008],[.009,.007]])
  }
  aleGlass(p,-.281,0,.21,.69)
  tankard(p,.285,0,-.217,true,.68)
  matchStand(p,.267,0,.148)
}

function accounts(p){
  const book=face(p,.015,-.022,.13)
  book.box(0,.007,0,.315,.014,.215,green)
  for(const k of sides){
    book.box(.074*k,.02,0,.145,.016,.201,bone)
    tradePrint(book,'ledger',.074*k,.029,0,.142,.198,k>0?1:0,{pitch:-pi/2})
  }
  book.cyl(0,.032,0,.004,.004,.158,honey,6,0,pi/2)
  book.cyl(0,.032,.085,.001,.004,.013,bone,6,0,pi/2)
  changeDish(p,-.158,0,.171)
  whisky(p,.177,0,.145,.27)
}

function seating(f){
  for(const [x,z,yaw] of [[-6.88,.61,pi],[6.28,-.69,pi],[9.08,-5.03,0]]){
    const bench=face(f,x,z,yaw)
    settle(bench,!yaw)
    const t=table(face(bench,0,.615),.588,.536)
    if(x<0)accounts(t)
    else{
      tankard(t,-.155,0,-.126,true,-1.33)
      if(yaw)aleGlass(t,.144,0,-.081,.51)
      else bottle(t,.136,0,.099,0,'beer')
      matchStand(t,-.056,0,.136)
    }
  }
  for(const [x,z,r] of [[.94,-4.1,.8],[4.02,-4.04,.74],[.94,-1.21,.74],
    [9.36,-1.21,.74],[-9.08,-.62,.74]]){
    const pair=face(f,x,z)
    for(const k of sides)chair(face(pair,k*r,0,-k*pi/2))
    const t=table(pair,r>.75?.902:.812,.702)
    if(r>.75)draughts(t)
    else if(x<0){
      syphon(t,.077,0,-.094,.81)
      for(const k of sides)whisky(t,.217*k,0,.146*k,k>0?.41:.06)
    }else if(z< -3){
      bottle(t,-.054,0,.015,3,'beer')
      tankard(t,-.279,0,-.182,true,-1.45)
      aleGlass(t,.249,0,.149,.84)
      matchStand(t,.139,0,-.19)
    }else if(x>5){
      const paper=face(t,-.108,.036,-.09)
      paper.box(0,.004,0,.302,.008,.196,bone)
      tradePrint(paper,'landscape',0,.009,0,.288,.18,2,{pitch:-pi/2})
      goblet(t,.176,0,-.076)
    }else{
      tankard(t,.201,0,-.029,false,-.19)
      changeDish(t,-.119,0,.083)
    }
  }
}

// Each cheek of the register has five six-inch tiles, a sinuous stem
// crossing the fine joints. The hood falls forward in a curve to the
// bright lip, with the ribs carried up onto the fixed plate above.
function tiles(p,k){
  const x=k*.364
  p.box(x,.425,.464,.198,.811,.184,black)
  for(let j=0;j<5;j++){
    const y=.124+.154*j
    p.box(x,y,.558,.152,.152,.016,leaf)
    p.box(x,y,.567,.124,.124,.004,green)
    const a=j%2?1:-1
    pipe(p,samples(10,t=>[x+k*a*.027*Math.sin(pi*t),y+.15*(t-.5),.572]),
      .003,old,[0,0,1])
    const b=x-k*a*.018
    for(let i=0;i<6;i++){
      const t=i*pi/3
      p.ball(b+.022*Math.cos(t),y+.022*Math.sin(t),.573,.013,.014,.004,bone)
    }
    p.ball(b,y,.577,.014,.014,.006,russet)
    for(const j of sides)p.ball(x+k*.048,y+j*.05,.571,.005,.005,.004,brass)
  }
}

function firebox(p){
  p.box(0,.477,.365,.953,.897,.05,black)
  p.box(0,.11,.483,.458,.071,.192,black)
  p.box(0,.112,.581,.433,.056,.019,steel)
  p.cyl(0,.112,.617,.015,.013,.068,old,12,0,pi/2)
  p.ball(0,.112,.654,.031,.015,.017,brass)
  p.box(0,.168,.497,.507,.032,.221,black)
  for(let i=0;i<4;i++){
    const y=.202+.058*i
    pipe(p,[[-.246,y,.556],[-.224,y,.625],[.224,y,.625],[.246,y,.556]],.011,black)
  }
  for(const k of sides){
    p.box(k*.226,.27,.621,.027,.341,.03,black)
    turned(p,k*.226,.438,.621,old,[[0,.014],[.012,.022],[.025,.019],[.042,.011],
      [.051,.015],[.062,.012],[.07,.004]])
    tiles(p,k)
  }
  p.ball(0,.25,.56,.205,.068,.042,{gas:'#fa8228',burner:3})
  for(let i=-4;i<=4;i++)for(let j=0;j<3;j++){
    const y=.217+j*.056+.018*Math.sin(4*i+j),x=.044*i
    p.box(x,y,.532+((i+j+4)%2)*.054,.058,.048,.069,
      [black,'#8e3923','#43312b'][(i+j+6)%3],i*.67,j*.29,i*.25)
    if(j===2&&i%2)p.ball(x,y+.039,.551,.023,.051,.022,'#c25723')
  }
  const hood=(x,t)=>[x,.859-.221*t-.098*t*(x/.28)**2,.445+.21*t*t]
  loft(p,finish(black),samples(12,t=>samples(24,s=>hood(.56*(s-.5),t))),{closed:false,range})
  for(let j=-4;j<=4;j++)pipe(p,samples(10,t=>hood(.067*j,t)),.006,steel,[1,0,0])
  pipe(p,samples(24,t=>hood(.56*(t-.5),1)),.014,steel,[0,0,1])
  p.box(0,.863,.477,.956,.096,.16,black)
  for(let j=-9;j<=9;j++)p.box(.046*j,.866,.559,.021,.021,.008,old,0,pi/4)
}

// A slate clock with blackened plinth, swing-out bezel and paired
// winding holes. The hands are posed, like the shop clocks.
function mantelClock(p){
  p.box(0,.017,0,.451,.034,.212,black)
  p.box(0,.061,0,.418,.057,.194,ebony)
  p.box(0,.199,0,.355,.223,.165,black)
  for(const [r,d,z,c] of [[.177,.166,0,black],[.149,.023,.092,old],
    [.138,.015,.11,brass],[.133,.01,.119,bone]])
    p.cyl(0,.302,z,r,r,d,c,48,0,pi/2)
  for(let j=0;j<60;j++){
    const t=j*pi/30
    p.box(.12*Math.sin(t),.302+.12*Math.cos(t),.125,j%5?.001:.005,j%5?.006:.019,.002,black,0,-t)
  }
  for(const k of sides){
    p.cyl(.057*k,.261,.125,.009,.009,.003,old,14,0,pi/2)
    p.cyl(.057*k,.261,.127,.006,.006,.002,black,14,0,pi/2)
    p.box(k*.158,.187,.086,.007,.174,.008,old)
  }
  p.beam(0,.302,.128,-.059,.352,.128,.008,black)
  p.beam(0,.302,.13,.078,.375,.13,.005,black)
  p.cyl(0,.302,.133,.008,.008,.008,old,14,0,pi/2)
}

function fire(p){
  p.obstacle(0,.47,1.76,.94)
  p.box(0,1.405,.18,1.636,2.81,.36,material('render','#daba87'))
  p.box(0,.022,.611,1.76,.044,.65,material('slate','#574a43'))
  firebox(p)
  for(const k of sides){
    const x=.611*k
    p.box(x,.552,.454,.251,1.016,.202,wine)
    for(const y of [.137,.925])p.box(x,y,.477,.301,.186,.245,nut)
    for(const s of [-1,0,1])p.cyl(x+.061*s,.529,.56,.022,.022,.618,honey,12)
    p.cyl(x,.926,.608,.061,.057,.02,ebony,24,0,pi/2)
    p.ball(x,.926,.622,.043,.043,.016,old)
    for(const z of [.624,.864])turned(p,x,.044,z,old,[[0,.03],[.037,.032],
      [.05,.021],[.115,.014],[.126,.021],[.14,.018],[.15,.009]])
    p.box(x,.074,.731,.027,.061,.281,black)
  }
  p.box(0,.074,.864,1.212,.061,.028,black)
  pipe(p,[[-.611,.156,.601],[-.611,.156,.864],[.611,.156,.864],[.611,.156,.601]],.012,brass)
  for(let j=-10;j<=10;j++){
    p.cyl(j*.055,.126,.864,.005,.006,.059,old,10)
    p.ball(j*.055,.08,.88,.009,.009,.005,brass)
  }
  p.box(0,.968,.474,1.522,.119,.219,wine)
  p.box(0,1.048,.493,1.558,.065,.269,nut)
  edge(p,0,1.029,.626,1.551,honey)
  p.box(0,1.11,.526,1.663,.06,.342,wine)
  p.box(0,1.701,.373,1.467,1.122,.035,nut)
  silver(p,0,1.725,.409,1.028,.932)
  for(const k of sides){
    const x=k*.624
    p.box(x,1.705,.443,.104,1.129,.119,wine)
    frame(p,x,1.689,.503,.066,.957,honey,.012)
    turned(p,x,1.14,.594,brass,[[0,.044],[.02,.057],[.039,.027],[.061,.033],[.08,.018],
      [.164,.009],[.178,.015],[.196,.011],[.212,.038],[.223,.037],[.232,.017],[.263,.017]])
    p.cyl(x,1.461,.594,.012,.012,.121,bone,14)
    p.cyl(x,1.526,.594,.0018,.002,.011,black,8)
  }
  p.box(0,2.284,.441,1.535,.073,.167,wine)
  edge(p,0,2.256,.522,1.536,honey)
  mantelClock(placed(p,0,.536,0,1.14))
  matchStand(p,.377,1.14,.57)
}

// The cheek pieces of a bridle fold over the rings of the bit. Follow
// the loose rein back to the next hook, loop it once and let it hang.
function bridle(p){
  const hide=material('wood','#633723')
  p.box(0,1.919,.049,.941,.151,.076,nut)
  edge(p,0,1.954,.087,.942,elm)
  for(const x of [-.29,0,.29]){
    p.cyl(x,1.922,.149,.022,.026,.139,ebony,14,0,pi/2)
    p.ball(x,1.921,.218,.032,.033,.025,honey)
    for(const k of sides)p.ball(x+.058*k,1.919,.087,.006,.006,.005,old)
  }
  const strap=path=>sweep(p,finish(hide),path,[[-.012,-.003],[.012,-.003],[.012,.003],[-.012,.003]],
    {range,closed:true,caps:true,up:[0,0,1]})
  strap([[-.105,1.181,.144],[-.115,1.608,.144],[-.035,1.929,.144],[-.022,1.949,.144],
    [0,1.959,.144],[.022,1.949,.144],[.035,1.929,.144],[.115,1.608,.144],[.105,1.181,.144]])
  p.box(0,1.601,.147,.261,.034,.016,ebony)
  p.box(0,1.293,.147,.242,.028,.014,hide)
  for(let j=-6;j<=6;j++)p.ball(.019*j,1.602,.156,.005,.005,.003,old)
  for(const k of sides){
    const x=.11*k
    pipe(p,samples(22,t=>[x+.039*Math.cos(2*pi*t),1.147+.039*Math.sin(2*pi*t),.149]),
      .004,steel,[0,0,1])
    p.box(x,1.457,.147,.036,.047,.012,old)
    p.box(x,1.457,.155,.022,.031,.006,hide)
    for(let j=0;j<5;j++)p.ball(x,1.493+.014*j,.15,.002,.002,.001,black)
    strap([[x,1.116,.16],[.15+.114*k,.959,.145],[.267+.071*k,1.037,.145],
      [.322+.037*k,1.902,.146],[.315,1.946,.144],[.296,1.958,.142],[.264,1.943,.142],
      [.242,1.861,.128],[.198,1.46+.019*k,.121]])
  }
  pipe(p,[[-.083,1.142,.149],[0,1.118,.151],[.083,1.142,.149]],.008,steel,[0,0,1])
}

export function crownInnBar(f){
  dresser(face(f,-7.6,-5.43))
  counter(f)
  seating(f)
  fire(face(f,6.21,-5.43))
  bridle(face(f,-.932,-5.43))
}
