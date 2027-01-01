// One warm public room in the footprint between the party wall and
// the two street walls. Inferred plan: counter against the blind back,
// grate on the flue line, game by the broadest daylight. The closed
// leaf on Albert Street leaves the keeper a clear way up that side.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {loft,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {picture} from '../../architecture/sittingRoom.js'
import {shade} from '../north/lambRooms.js'
import {fireGoods} from '../north/eagleRoomDetails.js'
import {black,brass,old,elm,ebony,nut,steel,edge,frame,pipe,turned} from '../north/lambCabinet.js'
import {depth,cut,entry} from '../../survey/plumbers.js'

const ceiling=2.814
const lime=material('render','#eee4cd'),ochre=material('render','#debe89')
const oak=material('wood','#74432b'),deal=material('wood','#a26b44')
const bottle=material('paint','#24483f'),tile=material('tile','#316156')
const cream=material('tile','#e5cb97'),iron=material('iron','#201f1e')
const coal=material('iron','#302824'),slate=material('cutSlate','#484441')

function floor(f,a){
  const planks=['#a77854','#906243','#a5724e','#9b714c','#a77753'].map(t=>material('floorboard',t))
  const left=z=>Math.max(-a-.02,z+entry[0]-entry[1]+.28)
  const front=-.284,back=.28-depth
  const plan=[[left(front),front],[a+.01,front],[a+.01,back],[-a-.02,back],[-a-.02,-cut]]
  loft(f,reliefColour(ebony),[-.41,-.022].map(y=>plan.map(([x,z])=>[x,y,z])),{smooth:false,caps:true})
  // Saw the boards to the splay. Stagger the butt joints over the
  // bearers, with pairs of nail heads just back from each end.
  const pitch=(front-back)/47
  for(let i=0;i<47;i++){
    const u=front-i*pitch-.0013,v=u-pitch+.0026,j=-.416+(i%4)*.411
    for(const k of sides){
      const ends=z=>k<0?[left(z),j-.0014]:[j+.0014,a+.01]
      const [x,X]=ends(u),[y,Y]=ends(v)
      const plank=planks[(i*3+k+5)%5]
      if(x===y)f.box((x+X)/2,-.012,(u+v)/2,X-x,.024,u-v,plank)
      else loft(f,reliefColour(plank),[-.024,0].map(h=>[[x,h,u],[X,h,u],[Y,h,v],[y,h,v]]),
        {smooth:false,caps:true})
      for(const z of [u-.031,v+.031])f.cyl(j+k*.022,.0005,z,.003,.003,.002,black,7)
    }
  }
  const p=face(f,...entry,-pi/4)
  p.box(0,.0005,-.928,1.295,.004,1.293,ebony)
  const paints=['#98432b','#bd6139','#3d4640','#edc58b'].map(t=>material('tile',t))
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
    const border=Math.max(Math.abs(i),Math.abs(j))===4
    p.box(i*.143,.003,-.928+j*.143,.14,.006,.14,paints[(i+j+8)%2+(border?2:0)])
  }
}

function panelling(p,a,b,h=.718){
  const n=Math.ceil((b-a)/.133),w=(b-a)/n,x=(a+b)/2
  p.box(x,h/2,.007,b-a,h,.019,ebony)
  for(let j=0;j<n;j++){
    const u=a+w*(j+.5)
    p.box(u,h/2,.022,w-.003,h,.033,j%2?oak:nut)
    p.cyl(u-w/2+.009,h/2,.039,.004,.004,h,deal,7)
  }
  p.box(x,.069,.034,b-a,.138,.079,ebony)
  p.box(x,h-.02,.035,b-a,.074,.074,oak)
  for(const y of [.129,h-.061])edge(p,x,y,.074,b-a,elm)
}

function room(f,a){
  f.box(0,ceiling+.029,-depth/2,a*2+.044,.058,depth-.552,lime)
  const right=face(f,a,0,-pi/2)
  panelling(right,-2.994,-.299,1.047)
  panelling(right,-5.24,-4.455,1.047)
  panelling(face(f,0,-.3,pi),-a,1.318)
  const west=face(f,-a,0,pi/2)
  panelling(west,1.307,3.695)
  panelling(west,4.89,7)
  panelling(face(f,0,-7),-a,-1.262)
  const cornice=profile(-.008,0).projection(.029).ovolo(.017,.024).fillet(.009)
    .cavetto(.079,.076).fillet(.015).projection(-.117)
  const y=ceiling-.12
  course(f,reliefColour(lime),[[a,y,-7],[a,y,-.3],[-1.331,y,-.3],[-a,y,-1.31],[-a,y,-7]],
    cornice.points,{loop:true})
  f.box(0,ceiling-.086,-3.65,2*a,.173,.225,ochre)
  f.box(0,ceiling-.167,-3.65,2*a,.039,.263,lime)
  for(const k of sides)f.box(0,ceiling-.128,-3.65+k*.116,2*a,.012,.018,lime)
  right.box(-1.558,2.296,.021,2.527,.049,.064,oak)
  picture(right,-1.38,1.682,.012,3,1.114,2.299)
  for(const x of [-.549,-2.397,-4.89]){
    right.box(x,1.768,.019,.127,.176,.055,oak)
    for(const k of sides){
      pipe(right,[[x,1.761,.049],[x,1.736,.117],[x+k*.054,1.759,.156],[x+k*.061,1.789,.161]],.008,brass,[1,0,0])
      right.ball(x+k*.061,1.794,.161,.013,.013,.013,old)
    }
  }
}

// Cast hood over a firebrick recess. The ogee bead along the mantel
// returns against the limewash. The brass fender sits on the hearth.
function grate(p){
  p.obstacle(0,.338,1.467,.676)
  p.box(0,ceiling/2,.076,1.463,ceiling,.159,ochre)
  p.box(0,.021,.359,1.456,.042,.635,slate)
  p.box(0,.443,.167,.91,.823,.034,iron)
  p.box(0,.396,.19,.453,.721,.031,'#1f1815')
  for(const k of sides){
    p.box(k*.55,.486,.211,.208,.911,.174,oak)
    p.box(k*.539,.11,.226,.241,.172,.215,ebony)
    p.box(k*.55,.809,.242,.227,.184,.192,nut)
    frame(p,k*.55,.456,.302,.153,.419,elm,.012)
    for(let i=-2;i<=2;i++)p.cyl(k*.55+.023*i,.454,.307,.006,.006,.363,deal,9)
    p.box(k*.324,.43,.232,.217,.78,.151,iron)
    p.box(k*.219,.358,.264,.025,.637,.153,steel)
    for(let j=0;j<6;j++){
      const y=.106+j*.122,x=k*.309
      p.box(x,y,.293,.149,.118,.028,tile)
      for(const side of sides){
        p.box(x+side*.046,y,.31,.021,.021,.007,cream,0,pi/4)
        p.box(x,y+side*.042,.31,.018,.018,.007,cream,0,pi/4)
      }
    }
    p.box(k*.194,.227,.383,.023,.257,.024,black)
    p.ball(k*.194,.37,.383,.02,.026,.02,brass)
  }
  p.box(0,.792,.241,.851,.172,.154,iron)
  p.box(0,.913,.229,1.269,.104,.219,nut)
  p.box(0,.994,.273,1.391,.062,.294,oak)
  course(p,reliefColour(deal),[[-.658,.909,.159],[-.658,.909,.336],[.658,.909,.336],[.658,.909,.159]],
    profile(-.003,0).projection(.012).ovolo(.011,.014).fillet(.008).ogee(.026,.029).points)
  const hood=samples(28,u=>[.225*Math.cos(pi*u),.486+.225*Math.sin(pi*u),.338])
  sweep(p,reliefColour(iron),hood,[[0,-.149],[0,.011],[.067,.011],[.067,-.149]],
    {up:[0,0,1],closed:true,caps:true})
  for(const r of [.211,.226,.279])pipe(p,samples(32,t=>[r*Math.cos(pi*t),.486+r*Math.sin(pi*t),.349]),.006,steel,[0,0,1])
  p.box(0,.081,.317,.41,.06,.184,black)
  p.cyl(0,.082,.426,.013,.017,.052,brass,12,0,pi/2)
  for(let j=0;j<4;j++)p.box(0,.136+j*.056,.39,.389,.017,.025,black)
  p.ball(0,.219,.292,.172,.071,.084,{gas:'#ff7928',burner:3})
  for(let i=-4;i<=4;i++){
    const x=i*.04,y=.284+.029*Math.cos(i*2.51)
    p.box(x,y,.301,.059,.057,.08,coal,i,.52,i*.157)
    for(let j=0;j<3;j++){
      const v=.144+.054*j+.008*Math.sin(i+j*3)
      p.ball(x,v,.342,.024,.022,.021,(i+j)%3===0?'#8e3016':j===1?'#f17f24':coal)
    }
  }
  fireGoods(p,true)
  p.box(0,2.346,.177,1.478,.059,.059,oak)
  picture(p,0,1.768,.154,1,.984,2.346)
  edge(p,0,2.352,.204,1.486,deal)
}

function light(f,x,z,y){
  const p=face(f,x,z)
  p.cyl(0,(y+ceiling)/2,0,.012,.012,ceiling-y,brass,12)
  p.ball(0,y,0,.146,.165,.146,{gas:'#ffe4aa',burner:3})
  shade(p,y,ceiling)
}

// Oxford Drinker 127 (Summer 2025), pp.10–11. A sailor gave Alfred
// Brown a talking parrot. The gift could fall anywhere in his 1902–49
// tenancy. Its presence in 1911, species and cage are conjectural.
// Use the hanging space between the dresser and the Albert Street light.
function parrot(f){
  const p=placed(f,-1.811,-6.674,0,1.099)
  p.obstacle(0,0,.538,.538)
  const cage=material('iron','#423d32')
  const ring=(r,y)=>samples(48,t=>[r*Math.sin(t*2*pi),y,r*Math.cos(t*2*pi)])
  turned(p,0,0,0,bottle,[[0,.253],[.011,.267],[.031,.269],[.037,.265],
    [.047,.253],[.089,.253],[.098,.262],[.109,.262],[.11,.246],[.065,.242]],48)
  p.cyl(0,.067,0,.242,.242,.008,'#c8aa80',44)
  for(const h of [.034,.095,.191,.567])pipe(p,ring(h<.1?.264:.245,h),.004,old)
  for(let i=0;i<48;i++){
    const q=face(p,0,0,pi*i/24)
    pipe(q,[[0,.1,.242],[0,.562,.242],...samples(8,t=>[0,.569+.185*Math.sin(t*pi/2),.241*Math.cos(t*pi/2)])],
      i%6?.0018:.0038,cage,[1,0,0])
  }
  turned(p,0,.745,0,old,[[0,.033],[.012,.038],[.017,.029],[.036,.017],[.05,.012]])
  p.cyl(0,1.249,0,.004,.004,.922,cage,10)
  turned(p,0,1.658,0,brass,[[0,.012],[.026,.017],[.036,.046],[.057,.052]])
  p.cyl(0,.31,0,.016,.016,.485,deal,16,pi/2)
  for(const k of sides){
    p.cyl(k*.242,.311,0,.021,.021,.021,old,12,pi/2)
    turned(p,k*.147,.157,.104,cream,[[0,.031],[.009,.032],[.048,.047],[.052,.048],
      [.055,.046],[.054,.04],[.012,.028]])
  }
  const q=face(p,0,0,pi/4)
  const grey=material('paint','#717475'),charcoal=material('paint','#454a4d')
  for(const k of sides){
    q.beam(k*.023,.345,0,k*.022,.398,-.018,.013,charcoal)
    for(const j of sides)pipe(q,[[k*.023,.341,0],[k*.024+j*.007,.328,.014],
      [k*.023+j*.008,.314,.019],[k*.022+j*.01,.304,.013]],.003,black,[1,0,0])
  }
  const body=(y,z,w,r)=>samples(20,t=>[w*Math.sin(2*pi*t),y,z+r*Math.cos(2*pi*t)],true)
  loft(q,reliefColour(grey),[body(.348,-.071,.022,.031),body(.398,-.018,.053,.083),
    body(.465,.004,.067,.082),body(.533,.028,.055,.051),body(.572,.044,.018,.031)],{caps:true,range:48})
  for(let i=-3;i<=3;i++)q.beam(i*.009,.378,-.075,i*.013,.259+.004*Math.abs(i),-.134,.014,'#982e21')
  q.ball(0,.544,.047,.055,.057,.061,grey)
  for(const k of sides){
    q.ball(k*.041,.548,.071,.017,.029,.032,'#ded5c0')
    q.ball(k*.055,.554,.079,.008,.008,.008,'#e8ca75')
    q.ball(k*.061,.554,.081,.005,.005,.005,'#24211f')
    q.ball(k*.047,.443,-.023,.024,.073,.052,grey)
    for(let i=0;i<5;i++)q.beam(k*(.045+i*.004),.435,-.049+i*.019,
      k*(.032+i*.006),.321+i*.008,-.124+i*.014,.012,i%2?charcoal:grey)
  }
  loft(q,reliefColour(black),[body(.565,.093,.014,.008),body(.547,.105,.022,.021),
    body(.524,.114,.017,.022),body(.498,.112,.003,.005)],{caps:true,range:48})
}

export function plumbersRooms(f,a){
  floor(f,a)
  room(f,a)
  parrot(f)
  grate(face(f,a,-3.73,-pi/2))
  light(f,1.396,-1.502,2.119)
  light(f,-.773,-3.255,2.282)
  light(f,.451,-5.338,2.263)
}
