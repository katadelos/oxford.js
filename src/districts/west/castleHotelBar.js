// Park End Street, 1907. No interior view identified. Compare the
// turned standards, mirrors and mahogany counter of the Paul Pry,
// Worcester (1901, NHLE 1390183). The bar position, fittings, service
// at the right end for lodgers and stock are all inferred. Stage the
// temperance house with tea, cordials and a draught soft drink service.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {profile,course} from '../../architecture/geometry/moulding.js'
import {revolve,samples,loft} from '../../architecture/geometry/surfaces.js'
import {panel} from '../../architecture/craft/oak.js'
import {beerEngine} from '../../architecture/innFittings.js'
import {bottleGlass} from '../../architecture/plateGlass.js'
import {aleGlass as tallGlass,bottle,syphon,whisky as tumbler} from '../../architecture/barStock.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {changeDish,matchStand} from '../north/eagleRoomDetails.js'
import {brass,old,steel,black,nut,elm,ebony,pipe,turned,finish,frame,silver,edge} from '../north/lambCabinet.js'

const mahogany=material('wood','#6d3021'),green=material('paint','#22534d')
const leather=material('paint','#762e23'),paper=material('paint','#ecd9ac')
const top=1.017,barZ=-6.695,range=95

const copper=material('brass','#b86b43'),cream=material('paint','#f2e6cb')
const syrups=['#ab4b26','#813731','#d48a24','#7d9236'].map(c=>material('paint',c))

function cordial(p,x,y,z,n){
  const q=placed(p,x,z,0,y)
  bottleGlass(q,0,0,0,[[0,.04],[.009,.049],[.173,.049],[.198,.039],[.215,.018],
    [.266,.017],[.271,.021],[.278,.021],[.28,.016]],16)
  turned(q,0,.007,0,syrups[n%4],[[0,.041],[.005,.046],[.161,.046],
    [.186,.038],[.203,.015],[.221,.015]],16)
  for(const h of [.014,.027,.147,.16])q.cyl(0,h,0,.049,.049,.004,cream,16)
  turned(q,0,.268,0,elm,[[0,.014],[.015,.016],[.018,.022],[.034,.021],[.036,.017]],12)
  q.cyl(0,.292,0,.022,.022,.009,green,12)
}

// Compare the copper tea urn in Duparquet, Huot & Co. (1883), p.40.
// Aim the tap into the clear part of the worktop behind the two feet.
function tea(p){
  for(let i=0;i<3;i++){
    const q=face(p,0,0,pi*(1+2*i/3))
    turned(q,0,0,.127,old,[[0,.02],[.009,.024],[.019,.012],[.079,.009],[.112,.017]])
  }
  turned(p,0,.102,0,copper,[[0,.094],[.007,.146],[.02,.146],[.025,.131],[.156,.13],
    [.276,.128],[.311,.116],[.327,.131],[.332,.131]],32)
  for(const y of [.123,.156,.36,.414])p.cyl(0,y,0,.136,.136,.006,brass,32)
  turned(p,0,.434,0,copper,[[0,.137],[.009,.138],[.014,.122],[.034,.105],
    [.049,.071],[.056,.032],[.06,.026]],32)
  turned(p,0,.494,0,ebony,[[0,.026],[.012,.013],[.021,.016],[.034,.029],[.05,.022],[.055,.006]])
  for(const k of sides){
    const q=face(p,0,0,k*pi/2)
    pipe(q,[[0,.263,.128],[0,.268,.179],[0,.29,.193],[0,.36,.193],[0,.371,.119]],
      .009,old,[1,0,0])
    q.cyl(0,.322,.193,.016,.016,.068,ebony,14)
  }
  p.cyl(0,.183,.137,.024,.027,.031,old,16,0,pi/2)
  p.cyl(0,.183,.189,.012,.014,.096,brass,12,0,pi/2)
  turned(p,0,.134,.23,brass,[[0,.012],[.011,.014],[.017,.01],[.046,.016],
    [.072,.018],[.08,.009],[.098,.006]])
  p.cyl(0,.231,.23,.008,.008,.07,ebony,12,pi/2)
  const q=face(p,0,.23)
  turned(q,0,0,0,cream,[[0,.038],[.008,.039],[.017,.073],[.02,.072],[.011,.034]],24)
  turned(q,0,.011,0,cream,[[0,.025],[.013,.039],[.048,.046],[.069,.047],
    [.069,.044],[.05,.043],[.014,.035],[.007,.022]],24)
  for(const h of [.064,.071])revolve(q,finish(green),[[h,.0475],[h+.002,.0475]],{steps:24,range})
  pipe(q,[[.044,.068,0],[.065,.075,0],[.074,.061,0],[.068,.042,0],[.039,.029,0]],
    .004,cream,[0,0,1])
}

// The guest register rests on a leather writing pad at the end
// furthest from the wet work. Keep the bell reachable from the lobby.
function register(p){
  p.box(0,.009,0,.697,.018,.456,ebony)
  p.box(0,.019,0,.662,.006,.425,green)
  for(const k of sides){
    p.box(k*.327,.023,0,.003,.002,.415,brass)
    p.box(0,.023,k*.206,.653,.002,.003,brass)
  }
  const q=placed(p,-.048,-.009,-.072,.022)
  q.box(0,.004,0,.466,.008,.33,leather)
  q.cyl(0,.013,0,.014,.014,.333,leather,16,0,pi/2)
  for(const k of sides){
    q.box(k*.117,.021,0,.216,.027,.32,paper)
    for(const y of [.011,.016,.029])q.box(k*.117,y,0,.218,.0014,.322,'#b9966c')
  }
  tradePrint(q,'ledger',0,.035,0,.451,.321,0,{pitch:-pi/2})
  q.box(0,.035,.088,.004,.002,.218,leather)
  const nib=face(p,.247,-.032,.207)
  nib.cyl(0,.028,0,.004,.006,.166,ebony,10,0,pi/2)
  nib.cyl(0,.028,.077,.006,.006,.017,old,10,0,pi/2)
  nib.cyl(0,.028,.094,.001,.005,.022,steel,8,0,pi/2)
  turned(p,.246,.022,.135,black,[[0,.038],[.008,.041],[.035,.039],
    [.038,.024],[.053,.022],[.053,.016],[.024,.016]],8)
  p.cyl(.246,.07,.135,.024,.024,.007,brass,16)
  const b=face(p,-.53,.09)
  turned(b,0,0,0,ebony,[[0,.074],[.01,.075],[.015,.067],[.025,.056]])
  turned(b,0,.022,0,old,[[0,.033],[.008,.02],[.021,.008],[.097,.006],[.099,.017],[.109,.012]])
  turned(b,0,.035,0,brass,[[0,.065],[.004,.064],[.009,.059],[.031,.054],
    [.045,.044],[.055,.028],[.057,.013],[.061,.01]],28)
}

// The split ring links the bow of the key and its fob to the hook.
// Leave some of the hooks bare. These are props, no known room count.
function keyRack(p){
  p.box(0,1.644,.109,1.512,.762,.051,mahogany)
  frame(p,0,1.644,.136,1.431,.67,elm,.026)
  for(const y of [1.522,1.814]){
    p.box(0,y,.144,1.369,.096,.027,nut)
    for(const k of sides)p.box(0,y+k*.04,.159,1.369,.004,.003,old)
    for(let i=-3;i<=3;i++){
      const x=.183*i
      p.cyl(x,y,.168,.018,.018,.024,old,14,0,pi/2)
      pipe(p,[[x,y,.175],[x,y-.012,.21],[x,y-.008,.221],[x,y+.011,.224]],.004,brass,[1,0,0])
      if(y<1.6?i===-2||i===1:i===0||i===2||i===3)continue
      const loop=(a,h,z,r,c)=>pipe(p,samples(20,t=>[a+r*Math.sin(2*pi*t),h+r*Math.cos(2*pi*t),z]),
        .0025,c,[0,0,1])
      loop(x,y-.029,.211,.021,brass)
      loop(x-.009,y-.063,.211,.015,steel)
      p.cyl(x-.009,y-.116,.211,.005,.005,.082,steel,10)
      for(const v of [.132,.147])p.box(x+.002,y-v,.211,.019,.009,.008,steel)
      p.ball(x+.018,y-.09,.221,.02,.046,.004,old)
      p.ball(x+.018,y-.09,.225,.016,.04,.002,paper)
    }
  }
}

// Brass gas bracket fixed into the square block above the turning.
// The cock and burner sit beneath the reeded gallery of the opal globe.
function bracket(p){
  p.cyl(0,2.073,.377,.057,.058,.016,old,22,0,pi/2)
  pipe(p,[[0,2.073,.38],[0,2.073,.449],[0,2.08,.477],[0,2.099,.49],[0,2.164,.49]],
    .013,brass,[1,0,0])
  p.cyl(0,2.072,.435,.009,.009,.078,old,10,pi/2)
  p.ball(.039,2.072,.435,.008,.016,.019,black)
  turned(p,0,2.127,.49,old,[[0,.014],[.013,.031],[.019,.033],[.026,.027],
    [.038,.066],[.045,.078],[.055,.078],[.061,.074]],22)
  p.ball(0,2.275,.49,.112,.122,.112,{gas:'#ffe5ad',burner:3})
  for(let j=0;j<12;j++){
    const a=j*pi/6
    p.ball(.076*Math.sin(a),2.18,.49+.076*Math.cos(a),.003,.009,.003,brass)
  }
  turned(p,0,2.375,.49,brass,[[0,.063],[.006,.068],[.012,.066],[.017,.054]],24)
}

function standard(p,lit){
  p.box(0,1.7,.184,.101,1.56,.326,ebony)
  p.box(0,1.073,.326,.129,.29,.109,mahogany)
  frame(p,0,1.072,.382,.077,.214,old,.007)
  p.box(0,2.227,.319,.132,.467,.109,mahogany)
  for(const y of [1.21,1.999,2.381]){
    p.box(0,y,.32,.163,.032,.143,nut)
    p.box(0,y+.016,.322,.147,.008,.136,old)
  }
  revolve(p,finish(nut),[[1.225,.067],[1.243,.068],[1.263,.047],[1.28,.051],
    [1.309,.036],[1.332,.042],[1.383,.063],[1.442,.054],[1.493,.033],
    [1.515,.045],[1.53,.042],[1.543,.035],[1.901,.044],[1.921,.052],
    [1.93,.047],[1.961,.069],[1.984,.07]],{z:.343,range,steps:48,caps:true,
    radius:(r,a,y)=>y===1.543||y===1.901?r-.005*(1+Math.cos(a*12))/2:r})
  for(const y of [1.278,1.52,1.921])p.cyl(0,y,.343,.053,.053,.009,brass,20)
  if(lit)bracket(p)
  for(const y of lit?[2.283]:[2.096,2.283]){
    p.box(0,y,.377,.086,.086,.009,ebony,0,pi/4)
    p.ball(0,y,.382,.032,.032,.018,old)
  }
}

function shelf(p,y,w){
  p.box(0,y-.018,.217,w,.036,.297,mahogany)
  edge(p,0,y-.046,.363,w,nut)
  for(const k of [-1,0,1]){
    const x=k*(w/2-.083)
    p.cyl(x,y+.038,.329,.006,.009,.076,old,12)
    p.ball(x,y+.076,.329,.012,.012,.012,brass)
    if(k)p.beam(x,y-.114,.094,x,y-.045,.282,.034,nut)
  }
  p.cyl(0,y+.073,.329,.005,.005,w-.123,brass,12,pi/2)
}

// A shallow segment rises over the centre light. Reeds on the two
// end standards continue as paired finials against the plaster.
function crown(p){
  p.box(0,2.448,.182,5.465,.121,.364,mahogany)
  const lip=[[-2.719,2.475,0],[-2.719,2.475,.364],[2.719,2.475,.364],[2.719,2.475,0]]
  course(p,finish(nut),lip,profile(-.025).projection(.037).astragal(.008).fillet(.013)
    .cymaRecta(.042,.059).ovolo(.026,.022).fillet(.014).points,{range})
  p.box(0,2.612,.228,5.634,.032,.456,ebony)
  for(let i=-27;i<=27;i++)p.box(i*.097,2.455,.376,.045,.064,.031,elm)
  const arc=samples(32,t=>[2.108*(t-.5),2.624+.285*Math.sin(pi*t)])
  loft(p,finish(mahogany),[.194,.306].map(z=>arc.map(([x,h])=>[x,h,z])),
    {range,caps:true,smooth:false})
  // Let the lower string die into the bed of the arch.
  pipe(p,arc.map(([x,y])=>[x,y,.303]),.038,nut,[0,0,1])
  pipe(p,arc.slice(2,-2).map(([x,y])=>[x,y-.047,.306]),.006,old,[0,0,1])
  for(const k of sides){
    for(const x of [.98,2.651]){
      turned(p,x*k,2.628,.309,mahogany,[[0,.062],[.014,.064],[.026,.052],[.048,.031],
        [.072,.049],[.118,.057],[.155,.048],[.187,.024],[.194,.037],[.213,.036],[.22,.019]])
      p.ball(x*k,2.86,.309,.026,.027,.026,old)
    }
    for(let j=1;j<6;j++){
      const x=k*j*.123
      p.box(x,2.69,.309,.047,.047,.008,green,0,pi/4)
      p.ball(x,2.69,.317,.012,.012,.008,brass)
    }
  }
  p.cyl(0,2.73,.31,.081,.081,.03,old,24,0,pi/2)
  p.cyl(0,2.73,.327,.069,.069,.016,green,24,0,pi/2)
  for(let j=0;j<8;j++){
    const a=j*pi/4
    p.box(.032*Math.sin(a),2.73+.032*Math.cos(a),.338,.018,.041,.009,brass,0,-a)
  }
  p.ball(0,2.73,.345,.022,.022,.016,old)
}

function cupboard(p,w){
  panel(placed(p,0,0,0,.084),{height:.572,width:w-.009,colour:mahogany})
  for(const k of sides)p.cyl(-w/2+.026,.371+.171*k,.012,.006,.006,.066,old,9)
  p.ball(w/2-.043,.563,.021,.018,.018,.026,brass)
  p.box(0,.759,.003,w-.009,.177,.034,nut)
  frame(p,0,.759,.019,w-.071,.122,mahogany,.011)
  for(const k of sides){
    p.cyl(k*.058,.771,.027,.016,.016,.021,brass,14,0,pi/2)
    p.box(k*.058,.771,.039,.018,.002,.003,black)
  }
  pipe(p,[[-.058,.767,.036],[-.058,.735,.056],[-.038,.729,.059],
    [.038,.729,.059],[.058,.735,.056],[.058,.767,.036]],.005,old,[1,0,0])
}

function dresser(p){
  p.obstacle(0,.325,5.7,.65)
  p.box(0,.449,.25,5.46,.898,.5,ebony)
  p.box(0,.053,.275,5.524,.106,.55,mahogany)
  for(let j=-4;j<=4;j++)cupboard(face(p,j*.61,.517),.61)
  p.box(0,.891,.312,5.57,.078,.624,nut)
  edge(p,0,.873,.621,5.57,mahogany)
  p.box(0,1.674,.04,5.423,1.49,.08,ebony)
  silver(p,0,1.734,.097,1.761,1.234)
  for(const k of sides){
    standard(face(p,k*.98,0),true)
    standard(face(p,k*2.651,0),false)
    const q=face(p,k*1.815,0)
    q.box(0,1.664,.082,1.571,1.467,.012,green)
    shelf(q,2.047,1.57)
    if(k>0)keyRack(q)
    else for(const y of [1.31,1.68])shelf(q,y,1.57)
    for(let i=-5;i<=5;i++){
      const x=.126*i
      cordial(q,x,2.047,.192,Math.floor((i+5)/3)+(k>0?3:0))
      if(k<0){
        cordial(q,x,1.68,.229,i<0?1:2)
        // Slip-dipped returnable ginger beer bottles, plain stoneware.
        bottle(q,x,1.31,.179,i<0?0:3,'beer')
      }
      if(i>1)tumbler(q,x,.93,.206,0)
      else tallGlass(q,x,.93,.204,0)
    }
    for(let i=0;i<4;i++){
      const x=k*(.203+i*.161)
      cordial(p,x,.93,.212,k>0?0:3)
      tumbler(p,x,.93,.382,0)
    }
    syphon(p,.074*k,.93,.239,k*.32)
  }
  crown(p)
}

function footRail(p){
  pipe(p,[[-2.65,.184,.182],[-2.65,.184,.259],[-2.642,.184,.28],[-2.618,.184,.3],
    [-2.59,.184,.304],[2.59,.184,.304],[2.618,.184,.3],[2.642,.184,.28],
    [2.65,.184,.259],[2.65,.184,.182]],.019,brass)
  for(let i=-2;i<=2;i++){
    const x=i*1.22
    p.cyl(x,.184,.206,.045,.045,.023,old,16,0,pi/2)
    p.cyl(x,.184,.253,.015,.021,.1,brass,14,0,pi/2)
    p.cyl(x,.184,.304,.031,.031,.062,old,18,pi/2)
    for(const k of sides)p.cyl(x+k*.029,.184,.304,.032,.032,.005,brass,18,pi/2)
    turned(p,x,0,.304,old,[[0,.031],[.011,.031],[.019,.025],[.026,.017],
      [.058,.011],[.143,.014],[.148,.019],[.166,.021]])
  }
}

function counter(p){
  p.obstacle(0,.015,5.7,.64)
  p.box(0,.466,-.012,5.49,.932,.363,ebony)
  p.box(0,.057,-.015,5.576,.114,.466,mahogany)
  for(let i=-4;i<=4;i++){
    const x=i*.61
    panel(placed(p,x,.19,0,.125),{width:.605,height:.73,colour:mahogany,style:'raised'})
    cupboard(face(p,x,-.207,pi),.61)
  }
  for(let i=-4.5;i<5;i++){
    const x=i*.61
    p.box(x,.49,.199,.083,.757,.064,nut)
    for(const v of [-.019,0,.019])p.cyl(x+v,.485,.232,.006,.006,.548,mahogany,10)
    for(const y of [.174,.807]){
      p.box(x,y,.217,.103,.09,.083,mahogany)
      p.ball(x,y,.26,.026,.026,.012,old)
      for(const k of sides)p.ball(x+.039*k,y+.032,.261,.004,.004,.004,brass)
    }
  }
  for(const k of sides)panel(placed(p,k*2.764,-.013,k*pi/2,.12),
    {width:.443,height:.737,colour:mahogany})
  edge(p,0,.101,.214,5.576,nut)
  footRail(p)
  p.box(0,.889,0,5.584,.099,.497,mahogany)
  const a=2.795,path=[[-a,.863,-.274],[-a,.863,.247],[a,.863,.247],[a,.863,-.274]]
  course(p,finish(nut),path,profile(-.018).projection(.027).astragal(.006)
    .fillet(.008).cymaReversa(.024,.037).fillet(.013).points,{range})
  // The polished nosing goes round both short ends in a single
  // mitred section. The thin brass string stops at the serving edge.
  p.box(0,.975,-.014,5.61,.084,.548,mahogany)
  course(p,finish(mahogany),path,profile(-.012,.068).projection(.051)
    .fillet(.011).ovolo(.014,.014).fillet(.025).weather(.009,.012)
    .fillet(.007).weather(.011,.017).points,{range})
  course(p,finish(brass),path,[[.051,.104],[.056,.104],[.056,.11],[.051,.11]],{range})
}

// A 140 mm grille ends at z=-7.032. Turn the shelf supports into
// the back of the case just short of its lip. The exchange is at x=0.
export function castleBar(f){
  dresser(face(f,-.33,-10.04))
  counter(face(f,-.33,barZ))
  const x=-1.4805
  f.box(x,.996,-7.004,1.129,.042,.048,steel)
  for(const k of sides)f.beam(x+k*.467,.805,-6.916,x+k*.467,.975,-7.005,.027,black)
  beerEngine(f,x,top,-6.821,4,1,.14)
  const t=placed(f,0,barZ,0,top)
  changeDish(t,.479,0,.122)
  matchStand(t,-.599,0,.142)
  tea(face(t,-2.696,.062,pi))
  for(const x of [-2.347,-2.236])tallGlass(t,x,0,-.115,0)
  syphon(t,.996,0,-.156,.311)
  tumbler(t,.859,0,.087,.31)
  register(face(t,1.946,.009))
}
