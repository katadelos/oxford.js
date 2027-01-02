// Riach 1864_002 A, first floor. Office to the north, sanitary rooms
// off the passage, hall entered past the stair. The compact closets
// and the book-keeping fittings are a 1913 interpretation. No evidence
// for the date of the modern function-room bar.
import {face,sides,pi} from '../../architecture/range.js'
import {placed} from '../../core/placement.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {panel} from '../../architecture/craft/oak.js'
import {writingDesk,picture} from '../../architecture/sittingRoom.js'
import {gasLantern} from '../../architecture/lampStandards.js'
import {loft} from '../../architecture/geometry/surfaces.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {turned} from '../north/lambCabinet.js'

const oak=material('wood','#66432b'),mould=material('wood','#91643d')
const dark=material('wood','#36251f'),brass=material('brass','#c29341')
const plaster=material('render','#e0d0af'),green=material('paint','#314b3e')
const china=material('paint','#ede6cb'),iron=material('iron','#4d4941')

// Local x along a partition. Return the architrave over each stop.
function screen(f,a,b){
  if(b<=a)return
  const x=(a+b)/2,w=b-a
  f.box(x,2,0,w,4,.114,plaster)
  for(const k of sides){
    f.box(x,.097,k*.067,w,.194,.048,oak)
    f.box(x,.208,k*.074,w,.033,.052,mould)
    f.box(x,3.895,k*.082,w,.21,.063,china)
    f.box(x,3.784,k*.078,w,.036,.044,mould)
    f.box(x,3.966,k*.108,w,.068,.143,china)
  }
}
function opening(f,a,b,x,width){
  const w=width+.184
  screen(f,a,x-w/2)
  screen(f,x+w/2,b)
  f.box(x,3.418,0,w,1.164,.114,plaster)
  for(const k of sides){
    f.box(x+k*(w/2-.046),1.429,0,.092,2.858,.156,oak)
    for(const j of sides){
      f.box(x+k*(w/2-.036),1.437,j*.079,.143,2.874,.048,oak)
      f.box(x+k*(w/2-.092),1.427,j*.106,.021,2.854,.017,mould)
      f.box(x+k*(w/2-.036),.132,j*.099,.164,.264,.062,dark)
    }
    f.box(x,2.873,k*.085,w+.128,.118,.054,oak)
    f.box(x,2.915,k*.101,w+.191,.045,.076,mould)
    clearPane(face(f,x,k*.13,k<0?pi:0),0,2.564,width,.562)
  }
  for(const i of [-1,0,1])f.box(x+width*i/4,2.564,0,.028,.564,.056,oak)
  for(const h of [2.262,2.812])f.box(x,h,0,w,.102,.163,oak)
}

function basin(f){
  for(const k of sides){
    f.box(k*.228,.735,.042,.066,.221,.048,iron)
    f.beam(k*.228,.636,.056,k*.228,.792,.356,.027,iron)
    f.cyl(k*.161,.924,.099,.021,.021,.197,brass,14)
    f.beam(k*.161,.992,.099,k*.161,.992,.185,.029,brass)
    f.cyl(k*.161,.979,.184,.016,.016,.037,brass,14)
    f.box(k*.161,1.032,.099,.092,.014,.017,china)
  }
  f.box(0,.821,.209,.655,.074,.424,china)
  f.box(0,.884,.038,.653,.149,.058,china)
  f.ball(0,.792,.228,.278,.132,.175,china)
  f.ball(0,.858,.234,.236,.011,.134,'#b2ac92')
  f.cyl(0,.866,.234,.026,.026,.009,brass,16)
  f.cyl(0,.384,.214,.028,.028,.659,iron,16)
  f.box(0,1.535,.041,.57,.826,.077,oak)
  f.box(0,1.535,.084,.492,.744,.018,'#859394')
}
function closet(f){
  const p=face(f,0,.383)
  turned(p,0,0,0,china,[[0,.183],[.062,.188],[.077,.162],[.173,.136],[.293,.166],
    [.346,.213],[.382,.228],[.418,.211],[.418,.151],[.341,.121],[.252,.067]],28)
  turned(p,0,.418,0,dark,[[0,.224],[.027,.232],[.041,.217],[.041,.152],[.023,.142],[0,.144]],28)
  f.cyl(0,1.111,.115,.027,.027,1.899,brass,16)
  f.box(0,2.108,.136,.552,.349,.24,green)
  for(const k of sides)f.box(0,2.108+k*.166,.136,.592,.035,.269,iron)
  f.box(.233,2.169,.272,.421,.023,.021,brass)
  f.cyl(.422,1.786,.271,.006,.006,.771,brass,9)
  f.ball(.422,1.411,.271,.026,.062,.026,china)
}

function ledgers(f){
  const paper=material('render','#d3c7a3'),cloth=['#622e25','#384336','#644433','#334143']
  f.box(0,1.188,.052,3.311,2.376,.097,dark)
  for(const x of [-1.64,-.547,.547,1.64])f.box(x,1.239,.199,.072,2.478,.367,oak)
  for(const h of [.072,.861,1.247,1.631,2.015,2.399]){
    f.box(0,h,.209,3.347,.042,.398,oak)
    f.box(0,h,.402,3.352,.054,.031,mould)
  }
  for(let i=-1;i<=1;i++){
    const p=face(f,i*1.093,0)
    for(const k of sides){
      panel(face(p,k*.251,.368),{width:.49,height:.828,colour:oak})
      p.ball(k*.072,.458,.435,.026,.026,.021,brass)
    }
    for(let j=0;j<4;j++)for(let l=0;l<8+(j+i+1)%5;l++){
      const x=-.459+l*.082,y=.887+.384*j,h=.299+.011*((i+2*j+5)%4)
      const c=material('wood',cloth[(j*2+l+3*i+7)%4])
      p.box(x,y+h/2,.234,.068,h-.011,.231,paper)
      p.box(x,y+h/2,.349,.079,h,.022,c)
      for(const k of sides){
        p.box(x+k*.037,y+h/2,.23,.006,h,.249,c)
        p.box(x,y+h/2+k*.103,.362,.068,.006,.005,brass)
      }
      p.box(x,y+.188,.362,.053,.047,.004,paper)
    }
  }
}

function lamp(f,x,d,h){
  const p=face(f,x,-d)
  p.cyl(0,(4+h)/2,0,.012,.012,4-h,brass,10)
  p.cyl(0,3.981,0,.074,.074,.038,oak,18)
  gasLantern(p,{y:h,h:.394,r:.174,base:.148,tint:'#ffe1ac'})
}
export function upstairs(f){
  const hall=face(f,1.66,0,pi/2)
  opening(hall,.38,2.85,1.861,1.221)
  screen(hall,4.03,4.9)
  hall.box(3.44,1.869,0,1.18,3.738,.114,plaster)
  // The closet ceiling is the underside of the stair. A raking
  // liner meets both trimmers and closes the ends of the flight.
  const ring=(x,y)=>[[x,y,-2.824],[x,y,-4.056],[x,y-.062,-4.056],[x,y-.062,-2.824]]
  loft(f,reliefColour(plaster),[ring(1.176,3.938),ring(6.224,.988)],{smooth:false,caps:true})
  opening(face(f,7.404,0,pi/2),.38,4.9,1.015,.991)
  const rear=face(f,0,-2.47)
  opening(rear,1.716,3.744,2.691,.89)
  const leaf=face(f,3.137,-2.914,pi/2)
  leaf.box(0,1.099,0,.876,2.198,.051,oak)
  for(const k of sides){
    for(const h of [.064,1.101])panel(placed(leaf,0,k*.031,k<0?pi:0,h),{width:.802,height:.988,colour:mould})
    leaf.ball(.367,.963,k*.081,.036,.036,.041,brass)
  }
  // A wash stand under the small light opposite the closet door.
  basin(face(f,2.729,-.396,pi))
  basin(face(f,1.73,-3.282,pi/2))
  closet(face(f,3.031,-4.89))
  for(const x of [2.65,5.58])lamp(f,x,x<3?1.814:.982,2.716)
  lamp(f,2.196,2.684,2.579)
  const office=face(f,11.287,-2.713,-pi/2)
  ledgers(office)
  writingDesk(f,8.91,-3.414,pi)
  picture(f,9.422,2.149,-4.89,3,1.512,3.584)
  picture(face(f,7.471,-2.745,pi/2),0,1.965,0,1,1.163,3.597)
  lamp(f,8.861,3.223,2.497)
  const q=face(f,9.328,-.442,pi)
  q.box(0,.21,.245,1.791,.418,.476,oak)
  for(const k of sides)panel(face(q,k*.442,.493),{width:.859,height:.414,colour:mould})
  q.box(0,.449,.244,1.875,.067,.566,dark)
  q.box(0,.498,.241,1.794,.061,.521,green)
  // Back of the passage is lined in the colour of the stair doors.
  const g=placed(f,4.361,-1.48,0,0)
  for(const k of sides)panel(face(g,k*.286,0),{width:.554,height:1.189,colour:oak})
  g.box(0,1.199,.039,1.199,.066,.086,mould)
  picture(g,0,2.258,.024,2,.922,3.546)
}
