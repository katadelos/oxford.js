// Bear, 6 Alfred Street. CAMRA Historic Pub Interiors, Bear Inn
// (camra.org.uk/pubs/bear-inn-oxford-157007) records an old wooden
// counter front, a pewter top replaced in 2000 and old fixed seating
// in the public bar. The bar back and back-room seats are later.
// Carry the pewter and fixed seat back to 1901 provisionally. The
// joinery, stock and game are reconstructions, not an inventory.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {loft,sweep,samples} from '../../architecture/geometry/surfaces.js'
import {profile,course} from '../../architecture/geometry/moulding.js'
import {panel} from '../../architecture/craft/oak.js'
import {aleGlass,bottle,syphon,whisky} from '../../architecture/barStock.js'
import {beerEngine,tankard,goblet} from '../../architecture/innFittings.js'
import {china} from '../../architecture/shopVessels.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {changeDish,matchStand} from '../north/eagleRoomDetails.js'
import {black,old,brass,ebony,nut,elm,edge,silver,frame,finish,turned,pipe} from '../north/lambCabinet.js'

const oak=material('wood','#724228'),deal=material('wood','#ae794f')
const blue=material('paint','#224568'),ivory=material('paint','#efe0b9')
const pewter=material('iron','#aeaba0'),rim=material('iron','#d6cfbd')
const top=1.017,range=95

// Blue and gilt pottery pair with covers, brass taps, 32 cm.
// Compare Christie's lot 1577715, English, c.1900. Carry the thin
// hoops over the swelling belly. The tap clears the edge of its shelf.
function spiritBarrel(p){
  turned(p,0,0,0,blue,[[0,.091],[.009,.098],[.016,.096],[.021,.091],
    [.058,.102],[.118,.11],[.159,.111],[.204,.107],[.258,.096],
    [.263,.1],[.274,.1],[.28,.092]],32)
  for(const [y,r] of [[.008,.099],[.042,.099],[.051,.102],[.092,.109],
    [.211,.107],[.221,.106],[.254,.098],[.269,.101]])
    p.cyl(0,y,0,r,r,.004,brass,32)
  turned(p,0,.28,0,ivory,[[0,.093],[.007,.098],[.012,.091],[.018,.07],[.021,.033],[.023,.021]],24)
  turned(p,0,.301,0,brass,[[0,.023],[.005,.015],[.011,.02],[.019,.012]])
  // Two sprigs spring out of a single gilded stem on the face.
  for(const k of sides){
    const arc=samples(9,t=>[k*.076*t,.128+.049*t*t,Math.sqrt(.112**2-(.076*t)**2)])
    pipe(p,arc,.0018,brass,[0,1,0])
    for(let j=1;j<5;j++){
      const [x,y,z]=arc[j*2-1]
      p.ball(x,y+.009,z,.004,.01,.004,brass)
      p.ball(x+.005*k,y-.007,z-.003,.009,.004,.004,brass)
    }
  }
  p.cyl(0,.068,.104,.023,.023,.018,old,16,0,pi/2)
  p.cyl(0,.068,.148,.011,.012,.087,brass,14,0,pi/2)
  turned(p,0,.034,.184,brass,[[0,.009],[.007,.011],[.009,.009],[.023,.012],[.045,.014],
    [.049,.011],[.055,.006],[.067,.006]])
  p.cyl(0,.101,.184,.005,.006,.042,old,10,pi/2)
  for(const k of sides)p.ball(k*.02,.101,.184,.008,.008,.008,brass)
}

// One drawer above a fielded door. The pull folds down against the
// drawer front, leaving the narrow passage behind the pumps free.
function press(p,w){
  panel(placed(p,0,0,0,.071),{width:w-.009,height:.617,colour:oak})
  p.box(0,.773,.006,w-.009,.146,.034,nut)
  frame(p,0,.772,.023,w-.083,.104,oak,.009)
  for(const k of sides){
    p.cyl(k*.057,.791,.031,.015,.015,.017,old,14,0,pi/2)
    p.cyl(-w/2+.018,.384+k*.206,.011,.006,.006,.054,brass,10)
  }
  pipe(p,[[-.057,.793,.037],[-.057,.765,.056],[-.042,.755,.057],
    [.042,.755,.057],[.057,.765,.056],[.057,.793,.037]],.005,brass,[1,0,0])
  p.ball(w/2-.049,.584,.03,.019,.018,.024,old)
}

function ledge(p,y,w){
  p.box(0,y-.015,.18,w,.03,.232,oak)
  edge(p,0,y-.035,.292,w,nut)
  for(const k of sides){
    const x=k*(w/2-.082)
    p.cyl(x,y+.041,.28,.006,.009,.082,brass,10)
    p.ball(x,y+.084,.28,.011,.011,.011,brass)
  }
  p.cyl(0,y+.073,.28,.005,.005,w-.15,brass,10,pi/2)
}

function dresser(f){
  const p=face(f,.44,-4.85)
  p.obstacle(0,.19,3.96,.38)
  p.box(0,.436,.139,3.89,.872,.278,ebony)
  p.box(0,.889,.189,3.956,.058,.378,nut)
  edge(p,0,.872,.37,3.933,oak)
  for(let i=-3;i<=3;i++)press(face(p,i*.554,.309),.554)
  p.box(0,1.484,.041,3.89,1.132,.079,ebony)
  const lip=[[-1.92,2.028,.026],[-1.92,2.028,.299],[1.92,2.028,.299],[1.92,2.028,.026]]
  course(p,finish(nut),lip,profile(-.022).projection(.03).ovolo(.015,.015)
    .fillet(.013).astragal(.006).cavetto(.019,.025).fillet(.009).points,{range})
  p.box(0,2.112,.176,3.957,.024,.351,oak)
  for(const k of sides){
    for(const r of [.673,1.879]){
      const x=k*r
      p.box(x,1.48,.181,.084,1.124,.209,oak)
      p.box(x,.986,.292,.122,.136,.118,ebony)
      p.box(x,1.998,.292,.136,.078,.13,nut)
      turned(p,x,1.049,.299,nut,[[0,.061],[.019,.062],[.031,.047],[.064,.047],[.082,.035],
        [.134,.051],[.159,.054],[.242,.041],[.265,.033],[.284,.038],[.307,.03],
        [.818,.026],[.841,.041],[.859,.036],[.885,.053],[.916,.057]])
      for(const y of [1.079,1.333,1.891])p.cyl(x,y,.299,.049,.048,.008,old,18)
    }
    const q=face(p,k*1.276,0)
    q.box(0,1.469,.084,1.141,1.101,.013,material('paint','#385047'))
    for(const y of [1.309,1.699])ledge(q,y,1.124)
    for(let i=-3;i<=3;i++){
      const x=.135*i
      bottle(q,x,1.699,.173,Math.floor((i+3)/2)+(k<0?1:4),'wine',.88)
      if(k<0)tankard(q,x,1.309,.176,false,pi/2)
      else bottle(q,x,1.309,.176,i<0?3:0,'beer')
      if(k>0&&i<0)syphon(q,x,.918,.172,i*.277)
      else bottle(q,x,.918,.166,i+4,'beer')
      if(k<0)aleGlass(q,x,.918,.308,0)
      else whisky(q,x,.918,.308,0)
    }
  }
  silver(p,0,1.473,.095,1.197,1.036)
  // A small projecting shelf leaves a view of the mirror between the
  // pairs of barrels. No gallery here to get in the way of the taps.
  p.box(0,1.442,.207,1.258,.038,.201,nut)
  edge(p,0,1.418,.307,1.258)
  for(const k of sides){
    for(const u of [.204,.465]){
      spiritBarrel(placed(p,k*u,.215,0,1.461))
      goblet(p,k*u,.918,.305)
    }
    p.box(k*.469,1.392,.182,.039,.081,.157,oak)
    p.beam(k*.469,1.277,.117,k*.469,1.417,.278,.035,nut)
  }
  for(let i=-3;i<=3;i++)tankard(p,i*.154,.918,.181,false,-.41)
}

function footRail(p,a,b){
  for(const x of [a,(a+b)/2,b]){
    p.cyl(x,.179,.242,.022,.021,.21,old,14,0,pi/2)
    p.cyl(x,.179,.222,.039,.039,.023,brass,16,0,pi/2)
    p.cyl(x,.176,.346,.033,.033,.045,brass,16,pi/2)
    p.cyl(x,.093,.346,.012,.014,.16,old,12)
    p.cyl(x,.012,.346,.032,.04,.024,brass,16)
  }
  pipe(p,[[a-.059,.178,.222],[a-.059,.178,.304],[a-.049,.178,.334],[a-.029,.178,.346],
    [b+.029,.178,.346],[b+.049,.178,.334],[b+.059,.178,.304],[b+.059,.178,.222]],.018,brass)
}

function counter(f){
  const p=face(f,.44,-3)
  p.obstacle(0,.015,3.96,.55)
  p.box(0,.468,0,3.775,.936,.362,ebony)
  p.box(0,.062,.002,3.882,.124,.448,ebony)
  for(let i=-3;i<=3;i++){
    const x=i*.54
    panel(placed(p,x,.18,0,.116),{width:.535,height:.739,colour:oak})
    press(face(p,x,-.213,pi),.54)
  }
  for(const k of sides){
    panel(placed(p,k*1.907,0,k*pi/2,.119),{width:.463,height:.73,colour:nut})
    p.box(k*1.904,.496,.211,.065,.768,.072,nut)
  }
  p.box(0,.89,0,3.87,.099,.478,nut)
  edge(p,0,.842,.241,3.866,oak)
  // Stop the foot rail each side of the screen between public bar
  // and snug. The pewter folds over a moulded bearer and both ends.
  footRail(p,-1.758,-.548)
  footRail(p,-.109,1.755)
  const path=[[-1.949,.883,-.293],[-1.949,.883,.276],[1.949,.883,.276],[1.949,.883,-.293]]
  course(p,finish(ebony),path,profile(-.041).projection(.029).astragal(.007)
    .cymaReversa(.024,.032).fillet(.014).points,{range})
  p.box(0,.971,0,3.905,.068,.58,oak)
  p.box(0,1.009,0,3.92,.016,.6,pewter)
  sweep(p,finish(rim),path,[[-.003,.075],[.011,.075],[.019,.082],[.019,.115],
    [.026,.121],[.025,.128],[.018,.134],[.005,.134]],{closed:true,caps:true,range})
  p.box(0,.994,-.293,3.902,.027,.014,pewter)
  // Narrow the top along the keeper's route. Only the drip tray
  // projects over it. The transfer at x=-.58 stays completely clear.
  f.box(.8095,.989,-3.318,1.15,.056,.036,pewter)
  for(const k of sides)f.beam(.8095+k*.458,.798,-3.205,.8095+k*.458,.962,-3.318,.03,black)
  beerEngine(f,.8095,top,-3.126,4,1,.14)
}

function bell(p){
  turned(p,0,0,0,ebony,[[0,.061],[.011,.064],[.015,.061],[.023,.054],[.028,.04]])
  turned(p,0,.018,0,old,[[0,.031],[.049,.012],[.076,.005],[.09,.005],[.092,.016],[.1,.011]])
  turned(p,0,.035,0,brass,[[0,.055],[.004,.056],[.007,.054],[.022,.052],
    [.04,.042],[.049,.028],[.052,.013]],28)
}

export function bearBar(f){
  dresser(f)
  counter(f)
  const p=placed(f,0,-3,0,top)
  changeDish(p,-1.02,0,.103)
  bell(face(p,-1.32,-.045))
  matchStand(p,-.133,0,.144)
  tankard(p,1.544,0,.137,false,-1.39)
  // The little draining grid stands on four pads. A striped cloth
  // dries on the forward rim with one corner dipping over the pewter.
  const q=face(p,1.968,-.084)
  q.box(0,.011,0,.554,.022,.317,black)
  for(const k of sides){
    q.box(k*.272,.024,0,.012,.032,.317,pewter)
    q.box(0,.024,k*.154,.555,.032,.011,pewter)
  }
  for(let j=-11;j<=11;j++)q.box(.023*j,.032,0,.011,.008,.3,rim)
  for(const x of [-.204,-.094,.016]){
    aleGlass(q,x,.036,-.063,0)
    whisky(q,x,.036,.061,0)
  }
  const fold=[[.027,.038],[.142,.039],[.166,.041],[.21,.011],[.377,.006],
    [.391,-.001],[.404,-.027],[.404,-.173]]
  for(const [a,b,c] of [[0,.79,ivory],[.79,.82,blue],[.82,.88,ivory],[.88,.91,blue],[.91,1,ivory]]){
    loft(q,finish(c),fold.map(([z,y])=>samples(12,t=>{
      const u=a+t*(b-a),v=.004*Math.sin(5*pi*u)
      return [.089+.156*u,y+v+(y<-.02?.057*u:0),z+v]
    })),{closed:false,range})
  }
}

// Two planks over a boxed-in bench. At the front window a low back
// runs under the sill. The free-standing settle has a high panelled
// back, a raked crest and shaped standards at the ends.
function bench(p,w,high){
  const n=high?3:4,bay=w/n,h=high?1.182:.548
  p.obstacle(0,-.024,w,.53)
  p.box(0,.199,-.026,w-.043,.398,.4,ebony)
  for(let j=0;j<n;j++){
    const x=(j+.5-n/2)*bay
    panel(placed(p,x,.161,0,.067),{width:bay-.007,height:.308,colour:nut})
    if(high)panel(placed(p,x,-.233,0,.446),{width:bay-.006,height:h-.463,colour:oak})
  }
  for(const k of sides){
    p.box(0,.431,.114*k,w,.05,.226,k>0?deal:elm)
    const x=k*(w/2-.03)
    p.box(x,h/2,-.244,.062,h,.079,oak)
    if(high){
      const outline=[[-.221,.449],[.187,.449],[.187,.509],[.141,.545],[.128,.602],
        [.135,.642],[.195,.658],[.22,.69],[.217,.719],[.19,.743],[.071,.743],
        [-.046,.767],[-.116,.819],[-.171,.924],[-.219,1.107]]
      loft(p,finish(nut),[x-.021,x+.021].map(u=>outline.map(([z,y])=>[u,y,z])),
        {range,caps:true,smooth:false})
      p.ball(x,.697,.188,.034,.028,.028,elm)
      p.box(x,.722,.012,.063,.04,.373,nut)
    }
  }
  edge(p,0,.389,.225,w,oak)
  p.box(0,h-.036,-.242,w+.009,.08,.093,nut)
  edge(p,0,h-.057,-.199,w,elm)
}

// Six bowed sticks and a pierced splat under the crest rail.
// Both seat heights and the seat centres are used by town/bear.rs.
function chair(p){
  p.obstacle(0,0,.44,.436)
  turned(p,0,.408,0,oak,[[0,.2],[.006,.218],[.035,.221],[.048,.21]],32)
  for(const k of sides){
    for(const j of sides){
      const x=k*.134,z=j*.134
      p.beam(x*1.25,.01,z*1.27,x,.42,z,.033,nut)
      p.ball(x*1.25,.021,z*1.27,.023,.02,.023,oak)
    }
    p.beam(k*.154,.17,-.155,k*.154,.17,.155,.023,nut)
  }
  p.cyl(0,.17,0,.013,.013,.312,oak,10,pi/2)
  const back=(x,h)=>[x,h,-.173-.151*(h-.456)+x*x*1.51]
  const crest=x=>back(x,.924+.074*Math.cos(pi*x/.407))
  for(const j of [-3,-2,-1,1,2,3]){
    const x=j*.052
    pipe(p,[back(x*.918,.431),back(x,.715),crest(x*1.088)],j%3?.009:.017,nut,[1,0,0])
  }
  const rail=samples(18,t=>crest((t-.5)*.407))
  sweep(p,finish(oak),rail,[[-.016,-.042],[.007,-.042],[.016,-.034],[.016,.035],
    [.009,.041],[-.017,.041]],{closed:true,caps:true,range})
  pipe(p,rail.map(([x,y,z])=>[x,y+.03,z+.016]),.004,elm,[0,1,0])
  for(const k of sides){
    const splat=[[.003,.438],[.024,.439],[.036,.548],[.021,.632],[.039,.745],[.042,.842],
      [.024,.934],[.032,.978],[0,.97],[0,.844],[.021,.765],[0,.691]]
    loft(p,finish(oak),[-.011,.011].map(d=>splat.map(([u,h])=>{
      const [x,y,z]=back(u*k,h)
      return [x,y,z+d]
    })),{range,caps:true,smooth:false})
  }
}

function table(p,w,d){
  p.obstacle(0,0,w,d)
  // One cast pedestal keeps all four knees free. On the two narrow
  // tables tuck the feet directly beneath the corners of the slab.
  const a=w<.55?.187:.337
  for(let i=0;i<4;i++){
    const q=face(p,0,0,pi/4+i*pi/2)
    pipe(q,[[0,.25,.022],[0,.212,.39*a],[0,.087,.69*a],[0,.052,a]],.017,black,[1,0,0])
    pipe(q,[[0,.137,.024],[0,.108,.419*a],[0,.12,.62*a]],.009,black,[1,0,0])
    q.cyl(0,.027,a,.021,.033,.054,black,12)
    q.beam(0,.577,.026,0,.686,a*.855,.028,black)
  }
  turned(p,0,.076,0,black,[[0,.044],[.046,.064],[.091,.042],[.111,.05],[.174,.052],
    [.189,.037],[.467,.033],[.479,.047],[.509,.045],[.528,.054],[.583,.049],[.616,.106]])
  p.box(0,.689,0,w-.055,.034,d-.055,ebony)
  for(let j=0;j<3;j++)p.box(0,.728,(j-1)*d/3,w,.044,d/3-.001,j===1?deal:elm)
  const r=w/2-.014,s=d/2-.014
  sweep(p,finish(nut),[[-r,.7,s],[r,.7,s],[r,.7,-s],[-r,.7,-s]],
    [[-.022,-.02],[.004,-.02],[.007,-.014],[.003,-.008],[.012,-.003],[.012,.006],[-.022,.006]],
    {closed:true,loop:true,range})
  return placed(p,0,0,0,.75)
}

// Four rows of thirty holes, with the two pegs on each side showing
// the last score and the score before it. A four and five of diamonds
// and the four, five and six of hearts give four runs of three.
function cribbage(p){
  const board=face(p,0,-.173)
  board.box(0,.009,0,.284,.018,.078,nut)
  board.box(0,.018,0,.277,.003,.071,ebony)
  for(const k of sides){
    for(let j=0;j<6;j++){
      const x=(j-2.5)*.043
      board.box(x,.02,k*.019,.038,.002,.021,ivory)
      for(const i of [-2,-1,0,1,2])for(const r of sides){
        const a=x+i*.007,z=k*(.019+r*.005)
        board.cyl(a,.021,z,.0017,.0017,.001,ebony,8)
        const score=j*5+i+3
        if((k<0?[8,13]:[18,20]).includes(score)&&r===1)
          turned(board,a,.021,z,k<0?old:black,[[0,.0015],[.011,.002],[.015,.003],[.021,.002]],8)
      }
    }
    board.box(0,.02,k*.033,.267,.001,.002,brass)
  }
  const red=material('paint','#a12b1c')
  function card(q,n,heart){
    q.box(0,.0006,0,.059,.0012,.089,ivory)
    const pip=(x,z)=>{
      if(!heart){
        q.box(x,.0014,z,.008,.0005,.008,red,pi/4)
        return
      }
      for(const k of sides)q.ball(x+k*.0027,.0015,z-Math.sign(z)*.002,.0035,.0005,.0035,red)
      q.box(x,.0014,z,.007,.0005,.007,red,pi/4)
    }
    for(const k of sides){
      for(const j of sides)pip(k*.015,j*.027)
      if(n===6)pip(.015*k,0)
    }
    if(n===5)pip(0,0)
  }
  for(let j=0;j<4;j++)card(face(p,(j-1.5)*.067,.038,(j-1.5)*.037),[4,5,6,4][j],j!==3)
  const pack=face(p,.153,.207,-.18)
  pack.box(0,.011,0,.059,.022,.089,ivory)
  pack.box(0,.022,0,.055,.001,.085,blue)
  card(placed(pack,0,0,pi/2,.023),5,false)
  const crib=face(p,-.155,.214,.143)
  for(let j=0;j<4;j++){
    const q=placed(crib,j*.009,0,-j*.044,.0015*j)
    q.box(0,.0006,0,.059,.0012,.089,ivory)
    q.box(0,.0013,0,.054,.0003,.084,blue)
    for(const k of sides)q.box(0,.0016,k*.039,.05,.0003,.001,ivory)
  }
}

function tray(p){
  const w=.492,d=.347
  p.box(0,.009,0,w,.018,d,nut)
  for(const k of sides){
    p.box(0,.023,k*d/2,w,.028,.013,oak)
    p.box(k*w/2,.025,0,.013,.032,d,oak)
    pipe(p,[[k*.234,.019,-.067],[k*.239,.078,-.067],[k*.239,.078,.067],[k*.234,.019,.067]],
      .005,brass,[1,0,0])
    const q=placed(p,.118*k,.083,k*.45,.018)
    turned(q,0,0,0,ivory,[[0,.029],[.004,.03],[.01,.064],[.018,.072],[.02,.071],[.011,.031]])
    turned(q,0,.011,0,ivory,[[0,.022],[.009,.022],[.018,.035],[.054,.046],[.059,.045],
      [.059,.041],[.023,.032],[.011,.019]])
    q.cyl(0,.064,0,.0465,.0465,.004,blue,20)
    q.cyl(0,.067,0,.041,.041,.002,ivory,20)
    pipe(q,[[.043,.062,0],[.061,.063,0],[.068,.05,0],[.056,.035,0],[.033,.031,0]],
      .005,ivory,[0,0,1])
  }
  china(p,-.126,.018,-.074,2,.58)
  china(p,.124,.018,-.072,1,.549)
}

export function bearSeating(f){
  bench(face(f,-2.36,-.67,pi),2.36,false)
  const front=table(face(f,-2.36,-1.27),.43,.40)
  bottle(front,-.111,0,.071,3,'beer')
  matchStand(front,.097,0,-.087)
  changeDish(front,.068,0,.079)

  const game=face(f,0,-7.12)
  for(const k of sides)chair(face(game,k*.73,0,-k*pi/2))
  const play=table(game,.87,.76)
  cribbage(face(play,0,0,pi/2))
  matchStand(play,.289,0,-.26)
  tankard(play,-.251,0,.279,false,.55)

  bench(face(f,1.98,-8.91),1.94,true)
  const book=face(table(face(f,1.98,-8.28),.4,.4),0,.001,pi-.185)
  book.box(0,.013,0,.154,.025,.219,ivory)
  for(const y of [.002,.026])book.box(0,y,0,.161,.005,.224,nut)
  book.box(-.077,.014,0,.012,.027,.224,ebony)
  tradePrint(book,'book',0,.029,0,.153,.219,1,{pitch:-pi/2})
  tray(table(face(f,-3.154,-8.65),.681,.535))
}
