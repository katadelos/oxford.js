// The Plough, Cornmarket. F.E.H., Old Houses in Oxford, p.13 and
// plate IX, records the older panelling but leaves the bar undescribed.
// The short run and its stock are inferred. Compare the mirrored bays,
// turned standards and fluted mahogany front of the George, D'Arblay
// Street (1897, NHLE 1395110). Adapt the pot shelf at the Vines,
// Liverpool (1907, NHLE 1084210), to the washing end alone.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {panel} from '../../architecture/craft/oak.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {loft,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {beerEngine,tankard,goblet} from '../../architecture/innFittings.js'
import {aleGlass,bottle,syphon,whisky} from '../../architecture/barStock.js'
import {brass,old,steel,black,elm,nut,ebony,finish,pipe,turned,frame,edge,silver} from '../north/lambCabinet.js'
import {changeDish,matchStand} from '../north/eagleRoomDetails.js'

const red=material('wood','#653123'),clay=material('paint','#efdcae'),blue=material('paint','#254568')
const top=1.017,range=95
const bed=profile(-.008,0).projection(.019).ovolo(.014,.016).fillet(.008)
  .cavetto(.027,.032).fillet(.006).astragal(.007).fillet(.012).points

// The same shutter and shallow drawer fit either side of the passage.
// The brass bow hangs from two separate eyes under the drawer bead.
function cupboard(f,x,w){
  const p=face(f,x,0)
  p.box(0,.465,0,w-.004,.93,.036,ebony)
  panel(placed(p,0,.026,0,.081),{width:w-.013,height:.639,colour:red})
  for(const y of [.19,.608]){
    p.box(.043-w/2,y,.051,.058,.029,.012,old)
    p.cyl(.014-w/2,y,.057,.006,.006,.062,brass,10)
    p.cyl(.06-w/2,y,.059,.004,.004,.005,brass,10,0,pi/2)
  }
  const a=w/2-.051
  p.cyl(a,.619,.051,.021,.023,.036,old,14,0,pi/2)
  p.ball(a,.619,.079,.019,.019,.017,brass)
  p.box(0,.819,.034,w-.014,.173,.034,nut)
  frame(p,0,.819,.051,w-.103,.112,elm,.011)
  for(const k of sides){
    p.cyl(k*.052,.834,.057,.019,.019,.014,old,16,0,pi/2)
    p.cyl(k*.052,.834,.072,.006,.006,.023,brass,10,0,pi/2)
  }
  pipe(p,[[-.052,.835,.081],[-.067,.816,.09],[-.055,.795,.097],
    [.055,.795,.097],[.067,.816,.09],[.052,.835,.081]],.005,brass,[0,0,1])
}

function standard(p,x){
  p.box(x,1.67,.127,.089,1.42,.254,red)
  p.box(x,1.05,.308,.14,.177,.143,ebony)
  p.box(x,2.242,.244,.158,.255,.255,red)
  turned(p,x,1.132,.299,nut,[[0,.081],[.019,.08],[.034,.059],[.051,.064],
    [.062,.048],[.091,.055],[.131,.064],[.202,.054],[.281,.035],[.307,.039],
    [.324,.032],[.797,.044],[.836,.039],[.874,.056],[.896,.048],[.943,.069],
    [.968,.077],[.989,.077]])
  for(const [y,r] of [[1.183,.065],[1.442,.04],[2.018,.054],[2.09,.076]])
    p.cyl(x,y,.299,r,r,.009,brass,18)
  for(const y of [1.124,2.149])p.box(x,y,.296,.183,.032,.178,red)
  for(const y of [1.048,2.247]){
    p.box(x,y,.379,.072,.072,.023,nut,0,pi/4)
    p.cyl(x,y,.395,.022,.026,.015,old,12,0,pi/2)
    p.ball(x,y,.406,.018,.018,.011,brass)
  }
}

function ledge(p,y,w){
  p.box(0,y-.018,.179,w,.036,.268,nut)
  edge(p,0,y-.039,.313,w,red)
  p.cyl(0,y+.061,.296,.005,.005,w-.061,brass,10,pi/2)
  for(const x of [0,w/2-.041,.041-w/2]){
    p.cyl(x,y+.037,.296,.007,.009,.079,brass,10)
    p.ball(x,y+.076,.296,.01,.01,.01,old)
  }
}

// Glazed spirit jars. Draw the handle from the shoulder, the outlet
// through the bottom band, and a small dished stand below the cock.
function jar(p,k){
  const c=k<0?blue:clay,trim=k<0?clay:blue
  turned(p,0,0,.197,c,[[0,.097],[.011,.105],[.02,.117],[.047,.112],[.078,.123],
    [.176,.137],[.254,.127],[.312,.119],[.346,.105],[.359,.062],[.372,.046],[.386,.048]],28)
  for(const [y,r] of [[.026,.118],[.093,.128],[.104,.131],[.277,.126],[.293,.124],[.337,.112]])
    p.cyl(0,y,.197,r,r,.006,trim,28)
  turned(p,0,.384,.197,nut,[[0,.036],[.015,.041],[.029,.035]])
  pipe(p,[[k*.097,.314,.197],[k*.149,.327,.197],[k*.177,.298,.197],
    [k*.174,.235,.197],[k*.125,.194,.197]],.014,c,[0,0,1])
  p.cyl(0,.071,.329,.03,.034,.054,old,16,0,pi/2)
  p.cyl(0,.071,.38,.014,.017,.091,brass,12,0,pi/2)
  turned(p,0,.012,.42,brass,[[0,.012],[.009,.015],[.026,.011],[.042,.019],[.085,.017],[.096,.009]])
  p.cyl(0,.127,.42,.006,.006,.051,old,10)
  p.cyl(0,.148,.42,.009,.011,.069,ebony,10,pi/2)
}

function dresser(f){
  const p=face(f,.2,-1)
  p.obstacle(0,.23,4.14,.46)
  p.box(0,.464,.172,4.032,.928,.344,red)
  p.box(0,.94,.229,4.14,.063,.458,red)
  edge(p,0,.913,.452,4.14)
  for(let i=0;i<6;i++)cupboard(face(p,0,.352),(i-2.5)*.672,.672)
  p.box(0,1.67,.031,4.006,1.405,.062,ebony)
  for(const x of [-1.938,-.759,.759,1.938])standard(p,x)
  // One glass rises over the taps. The centre breaks forward by 56 mm,
  // carrying the cornice round the deeper head without losing its mitres.
  silver(p,0,1.657,.075,1.362,1.32)
  const arch=z=>samples(32,t=>[-.681*Math.cos(pi*t),2.034+.266*Math.sin(pi*t),z])
  loft(p,finish(red),[.109,.375].map(z=>[...arch(z),[.681,2.389,z],[-.681,2.389,z]]),
    {range,smooth:false,caps:true})
  sweep(p,finish(nut),arch(.375),[[0,-.006],[0,.014],[.01,.022],[.023,.023],[.04,.008],[.049,.008],[.049,-.006]],
    {up:[0,0,1],closed:true,caps:true,range})
  pipe(p,arch(.392),.005,brass,[0,0,1])
  ledge(p,1.386,1.438)
  for(const k of sides){
    jar(placed(p,k*.447,0,0,1.386),k)
    turned(p,k*.447,.9715,.397,steel,[[0,.044],[.003,.058],[.012,.059],[.014,.056],[.005,.051]],24)
    goblet(p,k*.258,.9715,.238)
    const b=face(p,k*1.3485,0)
    silver(b,0,1.657,.075,1.061,1.32)
    for(const y of [1.416,1.857])ledge(b,y,1.093)
    for(let i=-3;i<=3;i++){
      const x=i*.133
      bottle(b,x,1.857,.184,(i<0?3:5)+k)
      if(k<0)tankard(b,x,1.416,.188,false,pi/2)
      else bottle(b,x,1.416,.18,i<0?0:3,'beer')
      if(k<0)aleGlass(b,x,.9715,.194,0)
      else if(i<1)syphon(b,x,.9715,.167,.23*i)
      else whisky(b,x,.9715,.21,0)
    }
    for(let i=-2;i<=2;i++)whisky(b,i*.118,.9715,.356,0)
  }
  for(let i=-1;i<=1;i++)bottle(p,.128*i,.9715,.184,i+3,'beer')
  p.box(0,2.354,.16,4.004,.082,.32,red)
  p.box(0,2.353,.346,1.526,.082,.059,red)
  const crown=[[-2,2.37,0],[-2,2.37,.32],[-.762,2.37,.32],[-.762,2.37,.376],
    [.762,2.37,.376],[.762,2.37,.32],[2,2.37,.32],[2,2.37,0]]
  course(p,finish(nut),crown,bed,{range})
  p.box(0,2.471,.188,4.14,.036,.376,ebony)
  p.box(0,2.471,.405,1.651,.036,.058,ebony)
}

// The front rail stands on floor plates. Its braces line up with every
// other stile. Turn both ends down inside the line of the worktop.
function counter(f){
  f.obstacle(.2,.57,4.14,.64)
  f.box(.2,.474,.54,4.006,.948,.388,red)
  f.box(.2,.056,.762,4.04,.112,.076,ebony)
  f.box(.2,.897,.76,4.041,.105,.078,nut)
  const rear=face(f,.2,.348,pi)
  for(let i=0;i<=6;i++){
    const x=.2+(i-3)*.662
    if(i<6){
      cupboard(rear,(i-2.5)*.662,.662)
      panel(placed(f,x+.331,.745,0,.111),{width:.619,height:.738,style:'raised',colour:red})
    }
    f.box(x,.478,.764,.096,.755,.085,nut)
    for(const j of [-1,0,1]){
      const u=x+j*.023
      f.box(u,.445,.807,.011,.472,.009,ebony)
      for(const k of sides)f.cyl(u,.445+k*.236,.807,.0055,.0055,.009,ebony,9,0,pi/2)
    }
    for(const h of [.141,.712,.841])f.box(x,h,.77,.122,.031,.111,red)
    f.box(x,.777,.791,.119,.096,.083,ebony)
    f.cyl(x,.777,.834,.033,.036,.012,old,16,0,pi/2)
    f.ball(x,.777,.843,.021,.021,.013,brass)
    if(i%2===0){
      f.cyl(x,.174,.833,.016,.017,.085,old,14,0,pi/2)
      f.cyl(x,.174,.863,.029,.029,.058,brass,14,pi/2)
      f.cyl(x,.088,.863,.015,.016,.171,old,14)
      f.cyl(x,.01,.863,.031,.037,.02,brass,18)
    }
  }
  f.cyl(.2,.174,.863,.019,.019,4.061,brass,18,pi/2)
  for(const k of sides){
    f.ball(.2+2.028*k,.174,.863,.024,.024,.024,old)
    panel(placed(f,.2+2*k,.554,k*pi/2,.014),{width:.461,height:.909,colour:red})
  }
  course(f,finish(red),[[-1.807,.854,.312],[-1.807,.854,.787],[2.207,.854,.787],[2.207,.854,.312]],bed,{range})
  f.box(.2,.982,.57,4.14,.07,.64,red)
  const path=[[-1.857,.941,.252],[-1.857,.941,.873],[2.257,.941,.873],[2.257,.941,.252]]
  sweep(f,finish(nut),path,[[-.018,0],[.006,0],[.013,.011],[.009,.021],[.014,.031],
    [.013,.061],[.009,.072],[-.017,.075]],{closed:true,caps:true,range})
  sweep(f,finish(brass),path,[[.013,.029],[.018,.031],[.018,.038],[.013,.041]],{closed:true,caps:true,range})
  // Support the projecting drip tray only beneath the four motions.
  // The moving second handle is 145 mm left and 490 mm ahead of the
  // keeper at (.995, 0), in the same frame as town/plough.rs.
  f.box(.9745,.982,.243,1.158,.07,.016,red)
  beerEngine(f,.9745,top,.449,4,1,.14)
}

function potShelf(p){
  for(const k of sides){
    const x=k*.595
    p.box(x,.338,.169,.094,.676,.094,red)
    for(const y of [.04,.621])p.box(x,y,.169,.141,.08,.133,nut)
    p.box(x,.331,.219,.063,.456,.008,steel)
    frame(p,x,.331,.224,.063,.456,elm,.011)
    clearPane(face(p,0,.356),x,.331,.063,.456)
    for(const y of [.091,.569])p.box(x,y,.17,.142,.021,.145,old)
    p.beam(x,.462,.164,x-k*.159,.647,.164,.034,nut)
  }
  p.box(0,.687,.137,1.412,.059,.255,red)
  edge(p,0,.668,.264,1.412)
  for(let i=-3;i<=3;i++)tankard(p,i*.167,.7165,.141,false,i<0?.78:2.27)
  for(const k of sides){
    p.cyl(0,.806,.137+k*.111,.006,.006,1.354,brass,10,pi/2)
    for(const i of [-1,0,1]){
      const x=.676*i,z=.137+k*.111
      p.cyl(x,.762,z,.008,.01,.1,old,10)
      p.ball(x,.819,z,.012,.012,.012,brass)
    }
  }
}

function service(f){
  const p=placed(f,-1.135,.55,0,top)
  potShelf(p)
  // A removable slatted drainer. Set the rinsed glasses on the right
  // and carry the striped cloth over the low rail towards the keeper.
  p.box(0,.012,-.122,.776,.024,.304,steel)
  for(const k of sides){
    p.box(k*.38,.026,-.122,.017,.051,.327,steel)
    p.box(0,.026,-.122+k*.157,.749,.051,.015,steel)
  }
  for(let i=-9;i<=9;i++)p.box(.039*i,.032,-.122,.017,.016,.302,black)
  for(let i=0;i<3;i++)aleGlass(p,.044+i*.126,.04,-.086,0)
  pipe(p,[[-.451,.015,-.153],[-.451,.267,-.153],[-.441,.294,-.153],[-.417,.308,-.153],
    [-.315,.308,-.153],[-.291,.282,-.153],[-.291,.235,-.153]],.014,brass,[0,0,1])
  p.cyl(-.451,.03,-.153,.024,.032,.06,old,16)
  p.cyl(-.451,.193,-.183,.018,.018,.096,old,14,0,pi/2)
  p.cyl(-.451,.193,-.236,.01,.009,.085,ebony,10,pi/2)
  const fold=(x,y,z)=>[x,y+.004*Math.cos(107*x),z+.004*Math.cos(107*x)]
  const fall=[[-.142,.046],[-.234,.046],[-.265,.061],[-.288,.061],[-.299,.039],
    [-.308,.004],[-.321,-.087],[-.314,-.203]]
  loft(p,finish(clay),fall.map(([z,y])=>samples(24,t=>fold(-.211+.175*t,y,z))),{closed:false,range})
  for(const x of [-.192,-.177])loft(p,finish(blue),fall.map(([z,y])=>[x,x+.006]
    .map(u=>fold(u,y+.001,z-.001))),{closed:false,range})
  changeDish(f,-.441,top,.473)
  matchStand(f,1.892,top,.714)
  syphon(f,2.074,top,.398,.262)
  whisky(f,2.071,top,.601,.19)
  goblet(f,1.809,top,.424)
}

export function ploughBar(f){
  dresser(f)
  counter(f)
  service(f)
}
