import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {bottle,aleGlass,syphon} from '../../architecture/barStock.js'
import {panel} from '../../architecture/craft/oak.js'
import {placed} from '../../core/placement.js'
import {changeDish,matchStand} from './eagleRoomDetails.js'
import {tankard as measure,motionBearing} from '../../architecture/innFittings.js'
import {retain} from '../../core/placement.js'

const walnut=material('wood','#66402b'),edge=material('wood','#97603c'),dark=material('wood','#40291e')
const brass=material('brass','#bf9657'),iron=material('iron','#36342f')
const polished=reliefColour(brass.tint,'polishedBrass'),cream=material('tile','#d2bf90'),green=material('tile','#37655b')
const alongNorth=-pi/2+Math.atan(.16)

function turn(f,x,y,z,tint,trace){
  revolve(f,tint===brass?polished:reliefColour(tint.tint??tint,'glaze'),trace.map(([h,r])=>[y+h,r]),{x,z,steps:16,caps:true,range:48})
}

export {measure}

function dresser(f,w){
  f.box(0,.43,.164,w,.86,.33,dark)
  f.box(0,1.484,.019,w,1.32,.04,walnut)
  f.obstacle(0,.175,w,.35)
  for(const k of sides)f.box(k*(w/2-.022),1.516,.119,.044,1.32,.233,edge)
  f.box(0,2.178,.133,w+.03,.048,.274,walnut)
  for(let i=-3;i<=3;i++)panel(placed(f,i*.18,.337,0,.054),{width:.178,height:.772,colour:dark})
  for(const k of sides){
    f.box(.314*k,.791,.374,.091,.021,.026,brass)
    f.cyl(.314*k,.744,.398,.034,.034,.014,brass,14,0,pi/2)
    f.ball(.314*k,.744,.422,.021,.021,.02,iron)
  }
  bookcase(f,w,2.192,.27)
  for(let row=0;row<3;row++){
    const y=.91+row*.421
    f.box(0,y-.026,.137,w-.048,.052,row?.226:.406,edge)
    f.box(0,y-.054,.172,w-.088,.03,.084,dark)
    const lip=row?.283:.337
    f.box(0,y-.013,lip,w-.028,.027,.026,edge)
    f.box(0,y-.023,lip+.015,w-.051,.005,.004,brass)
    for(let i=0;i<7;i++){
      const x=(i-3)*.157,n=(i+row*3)%7,z=row?.156:.205
      if(n===0||n===6){
        if(row!==1)measure(f,x,y,z,false)
        continue
      }
      if(n===4){
        turn(f,x,y,z,'#beaa84',[[0,.041],[.015,.044],[.175,.044],[.199,.037],[.227,.019],
          [.281,.016],[.282,.021],[.301,.021]])
        f.cyl(x,y+.307,z,.015,.015,.013,'#987b50',7)
      }else bottle(f,x,y,z,n,row===1?'beer':'wine',.916)
    }
    for(let i=-3;i<3;i++)bottle(f,(i+.5)*.157,y,.079,(i+5*row+3)%8,row?'beer':'wine',.88)
    gallery(f,w-.094,y,lip-.019)
  }
}

// Reconstructed fit-out. The hatch facing the passage gets the glazed
// tiles, small change and better glass. A brass wire on sockets keeps the
// second row from the edge on the deeper shelves round the corner.
function gallery(f,w,y,z){
  for(const x of [-w/2,0,w/2]){
    f.cyl(x,y+.052,z,.006,.007,.104,brass,10)
    f.cyl(x,y+.01,z,.018,.019,.02,brass,10)
    f.ball(x,y+.102,z,.011,.013,.011,brass)
  }
  f.cyl(0,y+.084,z,.006,.006,w,brass,10,pi/2)
}

function bookcase(f,w,y,d){
  const crown=profile().projection(.013).ovolo(.015,.014).fillet(.009).cavetto(.028,.031).fillet(.01)
  course(f,reliefColour(edge.tint,'glaze'),[[-w/2,y,.006],[-w/2,y,d],[w/2,y,d],[w/2,y,.006]],crown.points,{range:60})
  f.box(0,y+.069,d/2+.027,w+.117,.023,d+.062,dark)
}

function flueShelf(f){
  for(const k of sides){
    panel(placed(f,k*.258,.252,0,.136),{width:.502,height:1.071,colour:walnut})
    f.box(k*.533,1.821,.298,.053,1.037,.117,walnut)
    f.box(k*.534,1.824,.362,.026,1.024,.012,edge)
    f.cyl(k*.533,1.83,.375,.009,.009,.994,brass,10)
  }
  const back=face(f,0,.259)
  back.box(0,1.828,.005,1.024,1.005,.018,material('paint','#475e54'))
  for(const y of [1.395,1.877,2.265]){
    back.box(0,y,.025,1.023,.013,.017,brass)
    back.box(0,y-.017,.021,1.023,.012,.012,dark)
  }
  for(const k of sides)back.box(k*.477,1.823,.023,.014,.873,.016,brass)
  clearPane(face(back,0,.161),0,1.833,.951,.879)
  f.box(0,1.827,.32,1.093,.036,.178,walnut)
  f.box(0,1.839,.409,1.106,.014,.012,brass)
  f.box(0,2.317,.315,1.126,.048,.174,walnut)
  bookcase(face(f,0,.24),1.126,2.339,.156)
  for(let i=-3;i<=3;i++){
    const x=i*.139
    if(i===2)syphon(f,x,1.327,.321,-.52)
    else if(i< -1)measure(f,x,1.327,.31,false,-1.1)
    else bottle(f,x,1.327,.322,i+4,i%2?'beer':'wine',.96)
    if(i<0)aleGlass(f,x,1.845,.329,0)
    else bottle(f,x,1.845,.329,i+2,'wine',.89+.055*(i%3))
  }
  gallery(f,1.009,1.845,.386)
}

function hatch(f,w,pumps){
  const l=w/2-.041
  // Rebated stop, worn rail and a corbel at each end of the head.
  for(const k of sides){
    const x=k*l
    f.box(x,1.556,.119,.081,.981,.075,edge)
    for(const q of sides)f.cyl(x+q*.029,1.553,.154,.008,.008,.916,walnut,10)
    f.box(x,1.157,.122,.105,.17,.122,walnut)
    f.box(x,1.966,.157,.106,.156,.13,walnut)
    f.beam(x-k*.028,1.864,.157,x-k*.167,2.014,.157,.041,edge)
    for(const y of [1.106,1.218,1.924])f.ball(x,y,.187,.011,.011,.009,brass)
  }
  const trim=profile().projection(.016).astragal(.006).fillet(.012).cymaRecta(.037,.046).fillet(.009)
  course(f,reliefColour(walnut.tint,'glaze'),[[-w/2,1.996,.075],[w/2,1.996,.075]],trim.points,{range:75})
  f.box(0,2.063,.137,w+.025,.014,.023,brass)
  const lining=face(f,0,pumps?.345:.057)
  const n=pumps?9:11,b=(w-.037)/n
  for(let j=0;j<n;j++){
    const x=b*(j-(n-1)/2)
    lining.box(x,2.188,.012,b-.003,.158,.022,j%2?green:cream)
    for(const k of sides)lining.box(x+k*.051,2.186,.026,.019,.019,.008,j%2?cream:green,0,pi/4)
    lining.box(x,2.187,.026,.054,.054,.008,j%2?cream:green,0,pi/4)
    lining.cyl(x,2.187,.033,.018,.018,.012,brass,12,0,pi/2)
  }
  for(const y of [2.1,2.279])lining.box(0,y,.026,w,.022,.055,edge)
}

// The hand pulls pivot at the counter, the swan necks deliver towards
// the server. No brewery names or specific beer labels are known here.
function handpulls(f){
  f.box(0,1.107,-.096,.713,.089,.204,dark)
  f.box(0,1.152,-.096,.736,.016,.212,brass)
  for(const i of [-1,0,1]){
    const x=.234*i
    f.box(x,1.167,-.099,.113,.022,.146,iron)
    if(i===0){
      f.cyl(x,1.181,-.088,.044,.049,.009,brass,16)
      motionBearing(f,x,1.206,-.088)
    }else{
      f.cyl(x,1.255,-.088,.018,.018,.18,brass,8)
      turn(f,x,1.324,-.088,dark,[[0,.034],[.017,.039],[.039,.022],
        [.079,.027],[.202,.041],[.235,.038],[.267,.024]])
      for(const y of [1.179,1.292])turn(f,x,y,-.088,brass,
        [[0,.032],[.007,.034],[.013,.021],[.027,.021],[.032,.027],[.039,.024]])
      f.ball(x,1.605,-.088,.026,.014,.026,brass)
      for(const y of [1.355,1.59])f.cyl(x,y,-.088,.03,.03,.018,brass,9)
    }
    for(const k of sides)for(const j of sides)
      f.cyl(x+.039*k,1.181,-.099+.054*j,.006,.008,.006,brass,9)
    f.cyl(x,1.18,-.194,.029,.029,.025,brass,14,0,pi/2)
    f.cyl(x,1.005,-.322,.018,.018,.017,brass,12)
    f.beam(x,1.18,-.163,x,1.182,-.291,.024,brass)
    f.beam(x,1.182,-.288,x,1.137,-.322,.024,brass)
    f.cyl(x,1.064,-.322,.013,.013,.156,brass,8)
  }
}

function counter(f,w,pumps){
  const d=pumps?.34:.287,top=1.063
  const gate=pumps?0:.713,run=w-gate,body=face(f,-gate/2,0)
  // A hinged flap opposite the stair lets the server come and go.
  if(gate){
    const start=w/2-gate,x=(w-gate)/2
    f.box(x,.512,.114,gate-.008,.817,.049,walnut)
    for(const k of sides){
      f.box(x+k*(gate/2-.044),.512,.148,.073,.817,.024,edge)
      f.box(x,.512+k*.363,.153,gate-.008,.085,.024,edge)
      f.box(start,top+.004,k*.119,.137,.01,.047,brass)
      for(const i of [-1,0,1])f.cyl(start,top+.013,k*.119+i*.015,.009,.009,.014,
        i?brass:iron,10,0,pi/2)
      for(const t of [-.054,-.024,.024,.054]){
        f.cyl(start+t,top+.01,k*.119,.005,.006,.004,brass,10)
        f.box(start+t,top+.012,k*.119,.009,.001,.002,dark,t*31)
      }
      f.box(w/2-.047,.512+k*.276,.087,.056,.061,.058,brass)
    }
    f.box(x,top-.029,0,gate-.008,.058,d+.134,edge)
    f.box(w/2-.036,.517,.027,.072,1,.111,dark)
    panel(placed(f,x,.141,0,.191),{width:gate-.177,height:.626,colour:walnut})
    for(const y of [.38,.79]){
      f.cyl(start,y,.177,.014,.014,.115,brass,12)
      f.box(start+.093,y,.17,.182,.033,.016,brass)
      for(const dx of [.032,.095,.157])f.ball(start+dx,y,.179,.006,.006,.003,iron)
    }
    f.box(w/2-.098,.81,.183,.143,.044,.022,brass)
    f.ball(w/2-.154,.81,.212,.021,.021,.02,brass)
  }
  body.box(0,.49,0,run,.98,d,walnut)
  body.box(0,.059,.014,run,.118,d+.042,dark)
  for(let i=0;i<=3;i++)body.box((i/3-.5)*(run-.06),.531,d/2+.014,.06,.838,.037,edge)
  body.box(0,.939,d/2+.019,run,.082,.045,dark)
  for(let i=-1;i<=1;i++)panel(placed(body,(run-.06)*i/3,d/2+.009,0,.123),
    {width:(run-.06)/3-.051,height:.773,colour:walnut})
  body.box(0,top-.046,0,run,.092,d+.135,edge)
  for(const k of sides)body.box(0,top-.002,k*(d/2+.036),run,.005,.053,walnut)
  body.box(0,top-.008,d/2+.069,run,.012,.006,brass)
  const nosing=profile(0,0).projection(.015).ovolo(.016,.018).fillet(.015).weather(.009,.01)
  course(body,reliefColour('#a06a42','glaze'),[[-run/2,1.016,d/2+.064],[run/2,1.016,d/2+.064]],nosing.points,{range:48})
  f.obstacle(0,.014,w,d+.169)
  for(const k of sides){
    f.box(k*(w/2-.038),1.54,.023,.072,1.01,.096,dark)
    f.box(k*(w/2-.038),1.114,.023,.102,.104,.124,edge)
  }
  f.box(0,2.05,.012,w,.128,.162,dark)
  f.box(0,2.105,.012,w,.052,.203,edge)
  hatch(f,w,pumps)
  if(pumps){
    handpulls(f)
    aleGlass(body,-.575,top,.11,.25)
  }else{
    changeDish(f,-.781,top,.076)
    matchStand(f,.807,top,-.019)
  }
  measure(body,run/2-.26,top,.08)
}

// Pls 3.38 and 3.40. The paired fixed lights belonged to the low
// outshut, below the later lantern that has been left off.
function overlight(f){
  for(const i of sides){
    const x=-2.07+i*.31
    clearPane(face(f,0,-6.1),x,2.43,.61,.592)
    f.box(x,2.43,-6.23,.026,.602,.045,'#c1b18e')
    f.box(x,2.43,-6.23,.59,.029,.045,'#c1b18e')
    f.box(-2.07+i*.615,2.43,-6.23,.05,.66,.14,'#c7b690')
    f.box(-2.07,2.43+i*.303,-6.23,1.28,.055,.14,'#c7b690')
  }
  f.box(-2.07,2.43,-6.23,.061,.61,.14,'#c7b690')
}

// Insall pp.49,62,66. G6 began as the third parlour. The 1878 and
// 1899 plans show the outshut already in the space behind it. Assume a
// single servery occupying both, with a public hatch on each side of
// the house wall. Its exact date, furniture and stock are conjectural.
export function eagleBar(frame){
  const f=retain(frame,'st-giles/49/servery')
  overlight(f)
  const front=face(f,-2.337,-5.079,-pi/2)
  counter(front,2.062,false)
  front.box(0,2.43,0,2.062,.66,.108,material('render','#d5bf97'))
  // The remnant of the north breast in the former parlour.
  const flue=face(f,-.29-.16*5.446,-5.446,alongNorth)
  flue.box(0,1.38,.119,1.17,2.76,.24,material('render','#b7a57e'))
  flue.obstacle(0,.119,1.17,.24)
  flue.box(0,.649,.246,1.07,1.298,.02,walnut)
  flue.box(0,1.303,.306,1.14,.048,.16,edge)
  flueShelf(flue)

  // Step south behind the narrow pier so the first counter doesn't
  // project into the G4–G7 doorway. The second follows Wellington Place.
  const west=face(f,-2.664,-7.231,alongNorth)
  counter(west,1.669,true)
  west.box(0,2.48,.169,1.766,.76,.342,material('render','#cdbb9c'))
  for(const k of sides)west.box(k*.822,1.025,.129,.058,2.05,.262,walnut)
  dresser(face(f,-.3-.16*7.227,-7.227,alongNorth),1.316)
}
