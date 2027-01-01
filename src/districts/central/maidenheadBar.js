// Maidenhead, Turl Street. Jackson's Oxford Journal, 31 July 1841,
// auction notice transcribed at oxfordhistory.org.uk/high/tour/north/turl.html:
// two first-floor bedchambers, six above, beer, wine and spirit cellars.
// Use that earlier room count for the key rack. Its survival, reception
// at the bar and all the fittings are conjectural. Compare the mahogany
// counter and mirrored bar back of the George, London, 1897 (NHLE 1395110).
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {panel} from '../../architecture/craft/oak.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {loft,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {bottleGlass} from '../../architecture/plateGlass.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {beerEngine,goblet,tankard} from '../../architecture/innFittings.js'
import {aleGlass,bottle,syphon,whisky} from '../../architecture/barStock.js'
import {changeDish,matchStand} from '../north/eagleRoomDetails.js'
import {nut,elm,ebony,brass,old,steel,black,finish,pipe,frame,turned,edge,silver} from '../north/lambCabinet.js'

const mahogany=material('wood','#692f21'),baize=material('paint','#22463e')
const hide=material('paint','#66271e'),paper=material('paint','#edddbc')
const range=95,top=1.017

// From the public side both cut corners show. Carry the two fine lines
// of inlay right round them and let them die against the keeper's edge.
function counter(p){
  const rim=y=>[[-2.28,y,.275],[-2.28,y,.633],[-2.06,y,.853],
    [2.06,y,.853],[2.28,y,.633],[2.28,y,.275]]
  const front=y=>[[-2.18,y,.349],[-2.18,y,.541],[-1.99,y,.731],
    [1.99,y,.731],[2.18,y,.541],[2.18,y,.349]]
  p.obstacle(0,.5775,4.6,.605)
  loft(p,finish(ebony),[front(0),front(.955)],{caps:true,smooth:false,range})
  course(p,finish(mahogany),front(.006),profile(-.01).projection(.065).fillet(.081)
    .weather(.009,.016).astragal(.006).fillet(.015).points,{range})
  for(let i=-3;i<=3;i++){
    const x=i*.658
    if(i!==3){
      panel(placed(p,x+.329,.735,0,.124),{width:.60,height:.726,style:'raised',colour:mahogany})
      cupboard(face(p,x+.329,.359,pi),.65)
    }
    p.box(x,.489,.753,.085,.736,.075,nut)
    for(const k of sides)p.box(x+k*.022,.466,.794,.007,.498,.009,elm)
    p.box(x,.769,.783,.104,.103,.056,mahogany)
    p.box(x,.769,.814,.054,.054,.01,elm,0,pi/4)
    p.ball(x,.769,.822,.016,.016,.008,old)
    p.beam(x,.822,.771,x,.921,.818,.068,nut)
    if(i%2){
      p.cyl(x,.186,.799,.016,.016,.109,old,12,0,pi/2)
      p.cyl(x,.186,.79,.034,.034,.016,brass,16,0,pi/2)
      p.cyl(x,.186,.849,.029,.029,.052,brass,16,pi/2)
      p.cyl(x,.093,.849,.011,.014,.172,old,12)
      p.cyl(x,.009,.849,.026,.03,.018,brass,16)
    }
  }
  for(const k of sides){
    panel(placed(p,k*2.085,.636,k*pi/4,.122),{width:.211,height:.742,colour:nut})
    frame(face(p,k*2.18,.444,k*pi/2),0,.482,0,.139,.622,elm,.014)
  }
  pipe(p,[[-2.117,.186,.602],[-2.114,.186,.735],[-2.039,.186,.821],[-1.979,.186,.849],
    [1.979,.186,.849],[2.039,.186,.821],[2.114,.186,.735],[2.117,.186,.602]],.017)
  course(p,finish(nut),front(.846),profile(-.019).projection(.075).fillet(.019)
    .astragal(.007).cymaReversa(.036,.046).fillet(.006).cavetto(.032,.023).fillet(.007).points,{range})
  loft(p,finish(mahogany),[rim(.947),rim(top)],{smooth:false,caps:true,range})
  sweep(p,finish(nut),rim(.934),[[-.018,0],[.008,0],[.015,.006],[.009,.016],[.02,.025],
    [.02,.073],[.011,.083],[-.012,.083]],{closed:true,caps:true,range})
  for(const h of [.971,.996])course(p,finish(brass),rim(h),
    [[.019,0],[.022,.001],[.022,.005],[.019,.006]],{range})
}

// Shallow drop pull on an escutcheon, above a separate cupboard door.
// Recess the keeper's side so even the bail sits inside the top.
function cupboard(p,w){
  p.box(0,.474,0,w,.912,.034,mahogany)
  panel(placed(p,0,.024,0,.083),{width:w-.008,height:.628,colour:nut})
  p.box(0,.812,.031,w-.009,.177,.034,nut)
  frame(p,0,.812,.048,w-.078,.122,mahogany,.011)
  for(const k of sides){
    p.cyl(k*.064,.835,.053,.021,.021,.012,old,16,0,pi/2)
    p.cyl(k*.064,.835,.065,.007,.007,.021,brass,12,0,pi/2)
    const x=.024-w/2,y=.394+.215*k
    p.box(x+.02,y,.04,.043,.054,.006,old)
    p.cyl(x,y,.046,.006,.006,.063,brass,10)
    for(const j of sides)p.cyl(x+.03,y+.017*j,.044,.003,.003,.003,brass,9,0,pi/2)
  }
  pipe(p,[[-.064,.835,.074],[-.076,.808,.074],[-.061,.792,.076],
    [.061,.792,.076],[.076,.808,.074],[.064,.835,.074]],.005,brass,[0,0,1])
  p.cyl(w/2-.047,.602,.046,.021,.021,.018,old,14,0,pi/2)
  p.ball(w/2-.047,.602,.063,.016,.016,.018,brass)
}

// A vacant hook still has its socket. A tagged key hangs under the
// letter slot by the eye in its bow, with the bit clear of the felt.
function key(p,occupied){
  p.cyl(0,0,0,.022,.022,.014,old,18,0,pi/2)
  pipe(p,[[0,0,0],[0,-.009,.029],[0,.002,.046],[0,.015,.049]],.004,brass,[1,0,0])
  if(!occupied)return
  const ring=samples(22,t=>[.019*Math.sin(2*pi*t),-.025+.017*Math.cos(2*pi*t),.027],true)
  pipe(p,[...ring,ring[0]],.003,steel,[0,0,1])
  p.cyl(0,-.076,.027,.004,.005,.074,steel,10)
  for(const y of [-.049,-.093])p.cyl(0,y,.027,.007,.007,.005,old,10)
  p.box(.01,-.103,.027,.018,.015,.006,steel)
  for(const y of [-.109,-.099])p.box(.02,y,.027,.008,.005,.006,steel)
  pipe(p,[[.014,-.03,.027],[.036,-.044,.032],[.045,-.053,.032]],.002,brass,[0,0,1])
  p.ball(.045,-.08,.032,.021,.032,.004,old)
  p.ball(.045,-.08,.035,.016,.027,.003,brass)
}

function pigeonholes(p){
  p.box(0,1.565,.079,1.288,.798,.064,baize)
  for(let i=-2;i<=2;i++)p.box(.32*i,1.565,.191,.023,.816,.206,mahogany)
  for(let row=0;row<2;row++){
    const y=1.166+row*.397
    for(const h of [y,y+.239]){
      p.box(0,h,.193,1.306,.02,.208,nut)
      edge(p,0,h-.021,.298,1.306)
    }
    for(let i=0;i<4;i++){
      const n=row*4+i,q=placed(p,(i-1.5)*.32,.111,0,y)
      key(placed(q,0,0,0,.152),n!==2&&n!==5)
      q.box(0,.316,.005,.296,.139,.009,ebony)
      q.box(0,.241,.19,.087,.026,.009,old)
      q.box(0,.241,.195,.064,.016,.002,paper)
      for(const k of sides)q.cyl(k*.038,.241,.195,.002,.002,.003,black,8,0,pi/2)
      if(n===0||n===3||n===5){
        // A folded flap with an unbroken wax seal faces the keeper.
        const e=placed(q,0,.136,.04*(n-2),.249)
        e.box(0,.055,0,.202,.11,.008,paper)
        for(const k of sides)e.beam(0,.044,.004,k*.098,.108,.004,.002,'#ac8f6f')
        e.cyl(0,.044,.006,.012,.011,.005,hide,14,0,pi/2)
      }
    }
  }
  p.box(0,1.972,.196,1.328,.044,.236,mahogany)
  edge(p,0,1.957,.315,1.321)
}

function post(p,x){
  p.box(x,1.655,.138,.097,1.412,.276,mahogany)
  p.box(x,1.047,.323,.155,.187,.163,mahogany)
  p.box(x,2.217,.307,.157,.376,.183,nut)
  turned(p,x,1.135,.322,nut,[[0,.076],[.016,.074],[.023,.056],[.044,.065],[.062,.045],
    [.095,.05],[.151,.059],[.189,.059],[.237,.036],[.258,.041],[.274,.031],
    [.767,.039],[.78,.046],[.808,.04],[.828,.055],[.854,.061],[.874,.058],[.896,.077]])
  for(const [y,r] of [[1.157,.071],[1.394,.043],[1.916,.048],[2.01,.068]])
    p.cyl(x,y,.322,r,r,.008,brass,20)
  for(const y of [1.042,2.07])p.box(x,y,.405,.066,.066,.014,elm,0,pi/4)
}

// Mount the gasolier arms on the two inner blocks. The cranked bracket
// clears the cornice, with the globe well above the keeper's passage.
function bracket(p){
  p.cyl(0,2.173,.408,.049,.052,.024,old,20,0,pi/2)
  pipe(p,[[0,2.173,.405],[0,2.173,.59],[0,2.188,.633],[0,2.218,.656],[0,2.275,.656]],.013,brass,[1,0,0])
  pipe(p,[[0,2.088,.4],[0,2.098,.465],[0,2.137,.505],[0,2.171,.511]],.008,old,[1,0,0])
  p.cyl(0,2.173,.482,.021,.021,.048,old,14,0,pi/2)
  p.cyl(0,2.173,.482,.006,.006,.078,black,12,pi/2)
  for(const k of sides)p.ball(k*.037,2.173,.482,.012,.012,.012,ebony)
  globe(p,0,2.25,.656)
}

function globe(f,x,y,z){
  turned(f,x,y,z,old,[[0,.024],[.014,.031],[.031,.026],[.053,.058],[.061,.077],[.073,.079],[.08,.066]])
  f.ball(x,y+.168,z,.12,.123,.12,{gas:'#ffe8b7',burner:3})
  for(const k of sides){
    f.cyl(x+k*.079,y+.07,z,.005,.005,.027,brass,10,pi/2)
    f.ball(x+k*.092,y+.07,z,.008,.008,.008,brass)
  }
  turned(f,x,y+.273,z,brass,[[0,.073],[.006,.074],[.014,.065],[.022,.066]])
}

function canopy(p,x,r){
  const arc=z=>samples(28,t=>[x-r*Math.cos(t*pi),2.058+.265*Math.sin(t*pi),z])
  loft(p,finish(mahogany),[.097,.378].map(z=>[...arc(z),[x+r,2.405,z],[x-r,2.405,z]]),
    {caps:true,smooth:false,range})
  sweep(p,finish(nut),arc(.378),[[0,-.014],[0,.009],[.009,.025],[.017,.022],[.027,.009],[.039,.006],[.041,-.014]],
    {up:[0,0,1],closed:true,caps:true,range})
  pipe(p,arc(.399),.004,old,[0,0,1])
  for(const k of sides){
    const u=x+k*r*.852
    p.box(u,2.307,.389,.074,.074,.021,nut,0,pi/4)
    p.cyl(u,2.307,.402,.022,.024,.009,old,16,0,pi/2)
    p.ball(u,2.307,.41,.014,.014,.008,brass)
  }
}

function shelf(p,y){
  p.box(0,y-.016,.214,1.353,.032,.257,nut)
  edge(p,0,y-.036,.34,1.349,mahogany)
  for(const x of [-.633,0,.633]){
    p.cyl(x,y+.039,.316,.007,.009,.078,old,12)
    p.ball(x,y+.081,.316,.011,.011,.011,brass)
  }
  p.cyl(0,y+.067,.316,.005,.005,1.29,brass,10,pi/2)
}

function dresser(p){
  p.obstacle(0,.2375,4.6,.475)
  p.box(0,.462,.177,4.476,.924,.354,ebony)
  for(let i=0;i<8;i++)cupboard(face(p,(i-3.5)*.556,.363),.551)
  p.box(0,.938,.225,4.572,.058,.45,mahogany)
  edge(p,0,.928,.447,4.57,elm)
  p.box(0,1.687,.031,4.461,1.44,.062,ebony)
  for(const k of sides){
    post(p,k*2.181)
    post(p,k*.727)
    bracket(face(p,k*.727,0))
  }
  for(const x of [-1.454,0,1.454])canopy(p,x,.67)
  course(p,finish(nut),[[-2.228,2.39,0],[-2.228,2.39,.39],[2.228,2.39,.39],[2.228,2.39,0]],
    profile(-.014).projection(.018).astragal(.009).fillet(.016).cymaRecta(.049,.052)
      .fillet(.01).ovolo(.014,.021).fillet(.012).points,{range})
  p.box(0,2.537,.236,4.592,.036,.472,mahogany)
  for(let i=-22;i<=22;i++)p.box(i*.099,2.435,.406,.048,.049,.043,elm)
  const reception=face(p,-1.454,0),stock=face(p,1.454,0)
  pigeonholes(reception)
  silver(reception,0,2.155,.075,1.288,.289)
  silver(p,0,1.659,.077,1.284,1.307)
  silver(stock,0,1.659,.077,1.284,1.307)
  shelf(p,1.423)
  shelf(stock,1.374)
  shelf(stock,1.799)
  for(let j=-4;j<=4;j++){
    const u=.133*j
    bottle(stock,u,1.799,.191,j<0?1:4,'wine',.907)
    bottle(stock,u,1.374,.195,j<0?0:3,'beer')
    if(j<0)syphon(stock,u,.967,.201,j*.27)
    else aleGlass(stock,u,.967,.196,0)
    whisky(stock,u,.967,.343,0)
    if(Math.abs(j)>1)bottle(p,u,.967,.194,2+(j>0?3:0))
    else goblet(p,u,.967,.209)
    if(j!==2)tankard(p,u,1.423,.206,false,pi/2)
  }
  for(let j=0;j<3;j++){
    const q=placed(reception,-.438,.24,.035*j,.967+.041*j)
    q.box(0,.02,0,.221,.037,.269,paper)
    for(const y of [.002,.039])q.box(0,y,0,.234,.004,.279,j===1?baize:hide)
    q.box(-.112,.02,0,.013,.041,.28,ebony)
  }
}

// The left light stands on the desk behind the blotter. The shaded
// gutter is a separate inset between the two ruled leaves.
function desk(p){
  const lamp=face(p,.389,.393)
  turned(lamp,0,0,0,brass,[[0,.085],[.013,.087],[.022,.071],[.029,.073],[.042,.049],
    [.06,.037],[.098,.02],[.117,.029],[.129,.025],[.149,.013],[.521,.015],
    [.534,.023],[.543,.017],[.577,.021],[.599,.041],[.614,.027]])
  lamp.cyl(0,.484,0,.007,.007,.083,old,12,pi/2)
  for(const k of sides)lamp.ball(k*.043,.484,0,.011,.011,.011,ebony)
  globe(lamp,0,.604,0)
  const book=face(p,.851,.581,-.072)
  book.box(0,.006,0,.646,.012,.407,baize)
  book.box(-.032,.017,0,.504,.01,.352,hide)
  book.box(-.032,.03,0,.023,.028,.342,ebony)
  for(const k of sides){
    const x=-.032+k*.122
    book.box(x,.04,0,.235,.035,.332,paper,0,.051*k)
    tradePrint(book,'ledger',x,.0585,0,.227,.327,k>0?1:0,{pitch:-pi/2,incline:.051*k})
    for(const y of [.031,.038,.047])
      book.box(x,y,.167,.235,.001,.0015,'#b89f75',0,.051*k)
  }
  const ink=face(book,.274,-.125)
  ink.box(0,.038,0,.066,.052,.066,black)
  bottleGlass(ink,0,.012,0,[[0,.046],[.007,.05],[.05,.049],[.063,.029],[.074,.025]],8)
  turned(ink,0,.079,0,old,[[0,.029],[.006,.03],[.012,.025],[.018,.012],[.026,.012]])
  book.cyl(.262,.018,.071,.005,.007,.192,ebony,12,0,pi/2)
  book.cyl(.262,.018,-.033,.005,.004,.016,old,10,0,pi/2)
  book.cyl(.262,.018,.175,.001,.005,.016,brass,8,0,pi/2)
  const bell=face(p,.418,.671)
  turned(bell,0,0,0,ebony,[[0,.068],[.01,.074],[.015,.071],[.023,.073],[.032,.056]])
  turned(bell,0,.032,0,old,[[0,.035],[.019,.02],[.085,.004],[.102,.006],[.104,.02],[.112,.018]])
  turned(bell,0,.047,0,brass,[[0,.063],[.004,.066],[.009,.059],[.025,.058],
    [.046,.043],[.054,.024],[.057,.009]],28)
  changeDish(p,1.306,0,.64)
}

// Footed decanters in a divided carrier. Leave one socket empty and
// its bottle on the slab, with a low glass in front for the pour.
function decanter(p){
  const body=[[0,.046],[.009,.056],[.018,.054],[.11,.054],[.14,.045],[.16,.019],
    [.195,.017],[.199,.024],[.212,.024]]
  bottleGlass(p,0,0,0,body,12)
  turned(p,0,.007,0,material('paint','#964722'),[[0,.045],[.011,.05],[.095,.05]],12)
  for(const h of [.021,.11,.17,.182]){
    const r=h<.14?.055:.02
    p.cyl(0,h,0,r,r,.003,steel,12)
  }
  turned(p,0,.205,0,material('paint','#bbc9bc'),[[0,.014],[.011,.015],[.024,.032],[.039,.031],[.056,.009]],8)
}

function carrier(p){
  p.box(0,.016,0,.332,.032,.292,nut)
  for(const k of sides){
    p.box(k*.16,.042,0,.015,.052,.292,mahogany)
    p.box(0,.042,k*.139,.306,.052,.014,mahogany)
    p.cyl(0,.134,.13*k,.008,.011,.23,old,12)
    for(const j of sides){
      const x=.076*k,z=.068*j
      if(k<0||j<0)decanter(placed(p,x,z,0,.032))
      p.cyl(k*.155,.082,j*.133,.006,.006,.093,brass,10)
      p.ball(k*.155,.132,j*.133,.009,.009,.009,brass)
    }
  }
  for(const x of [-.155,0,.155])p.cyl(x,.123,0,.004,.004,.279,brass,10,0,pi/2)
  for(const z of [-.133,0,.133])p.cyl(0,.123,z,.004,.004,.316,brass,10,pi/2)
  pipe(p,[[0,.235,-.13],[0,.281,-.13],[0,.31,-.101],[0,.31,.101],
    [0,.281,.13],[0,.235,.13]],.008,brass,[1,0,0])
  p.cyl(0,.31,0,.014,.014,.147,ebony,16,0,pi/2)
}

export function maidenheadBar(f){
  dresser(face(f,2.42,-6.92))
  counter(face(f,2.42,-5.35))
  // Town's keeper stands at (2.800,-5.350) to pull and (1.800,-5.350)
  // to serve. Only the trough projects past the rear edge. A shallow
  // bearer stays under its grille, leaving 235 mm at the rolled lip.
  const x=2.8-.145+.1245,z=-5.35+.49-.041
  f.box(x,.99,-5.093,1.102,.054,.036,mahogany)
  beerEngine(f,x,top,z,4,1,.14)
  const p=placed(f,0,-5.35,0,top)
  desk(p)
  matchStand(p,3.567,0,.729)
  carrier(face(p,4.226,.508,-.06))
  decanter(face(p,3.88,.451))
  whisky(p,3.872,0,.657)
  whisky(p,4.057,0,.744,0)
  syphon(p,3.638,0,.427,.53)
}
