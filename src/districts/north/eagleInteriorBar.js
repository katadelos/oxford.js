import {Color} from 'three'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {retain} from '../../core/placement.js'

const walnut='#66402b',edge='#845433',dark='#40291e',brass='#bf9657',iron='#36342f'
const alongNorth=-pi/2+Math.atan(.16)

function turn(f,x,y,z,tint,trace){
  revolve(f,new Color(tint),trace.map(([h,r])=>[y+h,r]),{x,z,steps:9,caps:true,range:48})
}

// Tapered pewter measures, with an open lip and a return on the handle.
export function measure(f,x,y,z){
  turn(f,x,y,z,'#99988c',[[0,.052],[.012,.053],[.016,.049],[.125,.042],[.132,.044],[.133,.039],[.069,.04]])
  f.cyl(x,y+.078,z,.04,.04,.018,'#63523b',9)
  for(const h of [.035,.111])f.box(x+.058,y+h,z,.04,.011,.014,'#afac98')
  f.box(x+.076,y+.073,z,.011,.08,.014,'#8b887e')
}

function dresser(f,w){
  f.box(0,.43,.164,w,.86,.33,dark)
  f.box(0,1.484,.019,w,1.32,.04,walnut)
  f.obstacle(0,.175,w,.35)
  for(const k of sides)f.box(k*(w/2-.022),1.516,.119,.044,1.32,.233,edge)
  f.box(0,2.178,.133,w+.03,.048,.274,walnut)
  for(let row=0;row<3;row++){
    const y=.91+row*.421
    f.box(0,y-.026,.137,w-.048,.052,row?.226:.406,edge)
    f.box(0,y-.064,.172,w-.088,.03,.084,dark)
    for(let i=0;i<7;i++){
      const x=(i-3)*.157,n=(i+row*3)%7,z=row?.156:.205
      if(n===0||n===6){
        if(row!==1)measure(f,x,y,z)
        continue
      }
      const h=.16+.015*(n%3),stone=n===4
      const colour=['#365046','#533820','#394732','#362b21','#beaa84','#484720'][n]
      turn(f,x,y,z,colour,[[0,.041],[.015,.044],[h,.044],[h+.024,.037],[h+.052,.019],
        [h+.106,.016],[h+.107,.021],[h+.126,.021]])
      if(!stone){
        f.cyl(x,y+.094,z,.045,.045,.073,n%2?'#d6c59b':'#af936f',9)
        f.box(x,y+.095,z+.044,.046,.014,.005,n%2?'#72513c':'#455040')
      }
      f.cyl(x,y+h+.132,z,.015,.015,.013,'#987b50',7)
    }
  }
}

// The hand pulls pivot at the counter, the swan necks deliver towards
// the server. No brewery names or specific beer labels are known here.
function handpulls(f){
  f.box(0,1.107,-.096,.713,.089,.204,dark)
  f.box(0,1.152,-.096,.736,.016,.212,brass)
  for(const i of [-1,0,1]){
    const x=.234*i
    f.box(x,1.167,-.099,.113,.022,.146,iron)
    f.cyl(x,1.255,-.088,.018,.018,.18,brass,8)
    turn(f,x,1.324,-.088,i?'#39221a':'#dcc697',[[0,.034],[.017,.039],[.039,.022],
      [.079,.027],[.202,.041],[.235,.038],[.267,.024]])
    for(const y of [1.355,1.59])f.cyl(x,y,-.088,.03,.03,.018,brass,9)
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
      f.box(w/2-.047,.512+k*.276,.087,.056,.061,.058,brass)
    }
    f.box(x,top-.029,0,gate-.008,.058,d+.134,edge)
    f.box(w/2-.036,.517,.027,.072,1,.111,dark)
  }
  body.box(0,.49,0,run,.98,d,walnut)
  body.box(0,.059,.014,run,.118,d+.042,dark)
  for(let i=0;i<=3;i++)body.box((i/3-.5)*(run-.06),.531,d/2+.014,.06,.838,.037,edge)
  body.box(0,.939,d/2+.019,run,.082,.045,dark)
  body.box(0,top-.046,0,run,.092,d+.135,edge)
  const nosing=profile(0,0).projection(.015).ovolo(.016,.018).fillet(.015).weather(.009,.01)
  course(body,new Color('#a06a42'),[[-run/2,1.016,d/2+.064],[run/2,1.016,d/2+.064]],nosing.points,{range:48})
  f.obstacle(0,.014,w,d+.169)
  for(const k of sides){
    f.box(k*(w/2-.038),1.54,.023,.072,1.01,.096,dark)
    f.box(k*(w/2-.038),1.114,.023,.102,.104,.124,edge)
  }
  f.box(0,2.05,.012,w,.128,.162,dark)
  f.box(0,2.105,.012,w,.052,.203,edge)
  if(pumps)handpulls(f)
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
  for(const x of [-.424,-.266,.112,.267,.422])measure(flue,x,1.327,.313)

  // Step south behind the narrow pier so the first counter doesn't
  // project into the G4–G7 doorway. The second follows Wellington Place.
  const west=face(f,-2.664,-7.231,alongNorth)
  counter(west,1.669,true)
  west.box(0,2.48,.169,1.766,.76,.342,material('render','#cdbb9c'))
  for(const k of sides)west.box(k*.822,1.025,.129,.058,2.05,.262,walnut)
  dresser(face(f,-.3-.16*7.227,-7.227,alongNorth),1.316)
}
