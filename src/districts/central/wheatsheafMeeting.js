// Furniture in Taunt's POX0137284. Follow the low seat below the
// windows, pale rectangular tables, the two different chair backs,
// the pianoforte and its projecting sconces. The carving, upholstery,
// papers and details at the stair end are interpretations.
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {samples,loft,sweep} from '../../architecture/geometry/surfaces.js'
import {produce} from '../../architecture/foodDisplay.js'
import {rosette} from '../../architecture/ornament/relief.js'
import {brass,old,ebony,nut,elm,black,frame,edge,pipe,turned,finish} from '../north/lambCabinet.js'
import {changeDish,matchStand} from '../north/eagleRoomDetails.js'
import {settles,chairs,sideTables} from '../../survey/wheatsheafLodge.js'
import {hearth} from './wheatsheafBar.js'

const polished=material('wood','#492015'),walnut=material('wood','#663820')
const ivory=material('paint','#f7eacc'),green=material('paint','#31534a')
const {sin,cos}=Math,half=pi/2

function settle(f,w){
  const n=Math.ceil(w/.63)
  f.box(0,.219,.083,w,.438,.053,nut)
  f.box(0,.39,.454,w,.107,.047,walnut)
  f.box(0,.444,.271,w,.046,.477,elm)
  f.cyl(0,.444,.497,.023,.023,w,elm,10,half)
  f.box(0,.632,.091,w,.265,.034,nut)
  f.box(0,.824,.113,w,.094,.061,walnut)
  edge(f,0,.792,.139,w,elm)
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    f.box(x,.641,.112,w/n-.046,.247,.019,walnut)
    frame(f,x,.639,.121,w/n-.072,.246,elm,.012)
  }
  for(let i=0;i<=n;i++){
    const u=(w-.058)*(i/n-.5)
    f.box(u,.429,.114,.057,.858,.068,walnut)
    f.box(u,.354,.279,.054,.129,.359,nut)
    f.box(u,.176,.435,.05,.352,.057,walnut)
    f.box(u,.033,.43,.059,.066,.068,nut)
  }
}

const leg=[[0,.017],[.032,.02],[.054,.014],[.157,.017],[.177,.022],[.193,.018],
  [.221,.014],[.296,.016],[.329,.023],[.347,.018],[.372,.017],[.38,.021]]
function chair(f,arm=false){
  const w=arm?.264:.194,b=arm?.246:.19,h=arm?1.228:.979
  const colour=arm?polished:walnut
  f.box(0,.44,0,2*w+.041,.037,b*2+.048,colour)
  f.box(0,.461,.014,2*w-.019,.012,b*2,arm?green:elm)
  for(const k of sides){
    const x=w*k
    turned(f,x,0,b,colour,leg,10)
    f.box(x,.402,b,.044,.058,.045,colour)
    f.beam(x,.03,-b-.023,x,.44,-b,.039,colour)
    f.beam(x,.423,-b,x,h,-b-.047,.037,colour)
    f.ball(x,h,-b-.047,.024,.022,.025,colour)
    f.box(x,.411,0,.034,.055,2*b,colour)
    f.box(0,.411,k*b,2*w,.055,.034,colour)
    f.beam(x,.192,-b-.014,x,.192,b,.023,colour)
    f.box(0,.164,k*b,w*2,.022,.021,colour)
    if(arm){
      turned(f,x,.455,b,colour,[[0,.019],[.045,.025],[.079,.014],[.176,.013],[.198,.029],[.215,.026]])
      f.box(x,.683,.011,.055,.042,.603,colour)
      f.ball(x,.681,.312,.029,.021,.034,nut)
    }
  }
  // The rail is hollowed to the back, with one raised bead below it.
  const arc=samples(12,t=>[(2*t-1)*w,h-.064+.035*sin(pi*t),-b-.044-.028*sin(pi*t)])
  sweep(f,finish(colour),arc,[[-.017,-.042],[.018,-.042],[.018,.029],
    [.023,.034],[.022,.046],[-.016,.046]],{closed:true,caps:true,range:95})
  if(arm){
    f.box(0,.827,-b-.031,w*1.74,.572,.04,colour)
    frame(f,0,.83,-b-.013,w*1.54,.506,nut,.023)
    f.box(0,.823,-b-.005,w*1.38,.449,.032,green)
    rosette(f,{x:0,y:h-.021,z:-b-.04,size:.128,colour:elm,range:95})
  }else{
    f.box(0,.617,-b-.016,.392,.041,.03,colour)
    for(const a of [-.103,-.034,.034,.103])
      f.beam(a*.91,.634,-b-.016,a,.896,-b-.061,.016,colour)
  }
}

function table(p,w,d,cloth=false){
  const reach=Math.max(.18,w/2-.178)
  p.box(0,.726,0,w,.048,d,cloth?walnut:elm)
  p.box(0,.696,0,w-.032,.014,d-.024,nut)
  for(const k of sides){
    const x=k*reach
    turned(p,x,0,0,black,[[.084,.035],[.113,.051],[.154,.051],[.182,.038],[.201,.043],
      [.224,.028],[.528,.026],[.597,.052],[.619,.037],[.667,.032],[.684,.054]],12)
    for(const j of sides){
      p.beam(x,.139,0,x,.056,j*d*.344,.045,black)
      p.cyl(x,.029,j*d*.35,.023,.034,.059,black,10)
      p.beam(x,.543,0,x,.679,j*d*.344,.023,black)
    }
    p.box(x,.681,0,.08,.038,d-.049,black)
  }
  p.cyl(0,.188,0,.012,.012,2*reach,black,9,half)
  if(cloth){
    p.box(0,.753,0,w-.018,.006,d-.018,green)
    for(const k of sides)p.box(0,.757,k*(d/2-.039),w-.097,.002,.004,'#cdb172')
  }
}

// The hand which signs the open daybook has the inkwell on its
// right. Lay a sheet of blotting paper across the facing page.
function minutes(f){
  table(f,1.56,.68,true)
  const q=face(f,0,-.056,-.068)
  q.box(0,.769,0,.438,.025,.296,polished)
  for(const k of sides){
    q.box(k*.108,.792,0,.207,.029,.287,'#e4cb99',0,k*.027)
    q.box(k*.108,.808,0,.203,.003,.284,ivory,0,k*.027)
    for(let j=-6;j<=6;j++)q.box(k*.108,.81,j*.018,.182,.0009,.001,'#8c9b9d',0,k*.027)
    for(const x of [.028,.142,.19])q.box(k*x,.81+(x-.108)*.027,0,.001,.0011,.246,'#bc7971')
  }
  q.box(.123,.815,-.056,.127,.002,.183,'#d4a79b',.18)
  q.cyl(-.049,.819,-.01,.004,.004,.157,ebony,8,0,1.38,-.38)
  f.box(-.337,.769,0,.155,.024,.103,ebony)
  f.box(-.337,.809,0,.078,.061,.075,green)
  turned(f,-.337,.837,0,old,[[0,.037],[.013,.033],[.025,.034],[.033,.017],[.045,.009]])
  changeDish(f,.384,.756,.079)
  for(let i=0;i<3;i++){
    f.box(.54,.774+i*.041,-.126,.183,.036,.264,i===1?nut:green)
    f.box(.534,.774+i*.041,-.128,.179,.029,.261,'#dbc397')
  }
}

// An upright case in ebonised timber. The two brass holders fold
// forward from the cheeks and clear the fall when it is raised.
function upright(f){
  f.box(0,.642,.235,1.475,1.239,.348,polished)
  f.box(0,.077,.366,1.479,.134,.622,polished)
  f.box(0,.679,.492,1.49,.067,.426,polished)
  f.box(0,1.286,.24,1.529,.054,.407,polished)
  for(const h of [.148,.702,1.242,1.285])edge(f,0,h,h===.702?.685:.414,1.482,ebony)
  frame(f,0,.395,.415,1.264,.417,ebony,.022)
  for(let i=-1;i<=1;i++){
    const x=i*.431
    f.box(x,1.023,.414,.407,.414,.027,walnut)
    frame(f,x,1.025,.43,.381,.364,ebony,.023)
    frame(f,x,1.026,.432,.332,.311,old,.006)
  }
  for(const k of sides){
    const x=k*.69
    f.box(x,.409,.406,.077,.762,.085,polished)
    f.box(x,.744,.577,.097,.105,.265,polished)
    turned(f,x,.127,.638,polished,[[0,.033],[.046,.046],[.082,.035],
      [.203,.028],[.268,.044],[.302,.04],[.397,.025],[.437,.042],[.492,.048],[.522,.042]])
    f.box(.056*k,.045,.587,.029,.024,.163,brass)
    f.ball(.056*k,.046,.666,.022,.015,.041,brass)
    f.cyl(x,1.116,.454,.047,.047,.024,old,14,0,half)
    pipe(f,[[x,1.116,.454],[x,1.042,.52],[x,1.04,.638],[x,1.088,.71]],.009,brass,[1,0,0])
    turned(f,x,1.076,.71,brass,[[0,.014],[.018,.055],[.024,.054],[.032,.017],[.081,.023]])
    f.cyl(x,1.244,.71,.014,.015,.193,ivory,14)
    f.cyl(x,1.346,.71,.002,.002,.014,black,7)
  }
  f.box(0,.734,.543,1.272,.07,.225,ebony)
  for(let i=0;i<52;i++){
    const x=(i-25.5)*.0238
    f.box(x,.755,.585,.0226,.042,.221,ivory)
    if(i<51&&i%7!==1&&i%7!==4)f.box(x+.0119,.79,.53,.012,.028,.126,black)
  }
  f.box(0,.808,.449,1.281,.071,.041,ebony)
  f.box(0,.849,.508,.718,.018,.132,walnut)
  for(const k of sides)f.box(.264*k,.839,.557,.038,.012,.02,old)
  f.box(0,.466,1.02,.524,.08,.358,green)
  for(const k of sides)for(const j of sides){
    const x=k*.219,z=1.02+j*.139
    turned(f,x,0,z,polished,leg,10)
    f.box(x,.408,z,.044,.068,.043,polished)
  }
}

// Oxford Journal Illustrated 24 Aug 1910 p.16, POX0052565, records
// Floral Night here. Its 20 Oct 1915 p.12 caption describes fruit
// and flowers for the Radcliffe Infirmary and Eye Hospital. Stage a
// smaller collection at the end nearest the stair. Varieties inferred.
function flowers(f,x,z,i){
  const pot=i%2?green:ivory
  turned(f,x,.75,z,pot,[[0,.083],[.014,.096],[.04,.078],[.103,.112],[.155,.096],
    [.194,.067],[.23,.071],[.235,.073],[.239,.068],[.197,.061]],20)
  for(let j=0;j<9;j++){
    const a=j*2.4+i,u=.144*cos(a),v=.144*sin(a),y=1.119+.032*(j%4)
    f.beam(x,.933,z,x+u,y,z+v,.005,'#406638')
    f.ball(x+.59*u,1.06,z+.59*v,.036,.076,.027,j%2?'#6d8040':'#426241')
    const g=face(f,x+u,z+v,half-a)
    const petals=['#b63635','#efcc67','#bc485e','#fff1d1'][(j+2*i)%4]
    for(let m=0;m<7;m++){
      const t=2*pi*m/7
      g.ball(.023*cos(t),y+.024*sin(t),.007-.015*sin(t),.016,.016,.014,petals)
    }
    g.ball(0,y+.007,.019,.014,.014,.012,'#d59639')
  }
}

export function meetingRoom(f){
  for(const [x,w] of settles)settle(face(f,x,-.403,pi),w)
  for(const [x,d,a] of chairs)chair(face(f,x,-d,a))
  for(const [i,[x,d,w]] of sideTables.entries()){
    const p=face(f,x,-d)
    table(p,w,.52)
    matchStand(p,i%2?-.075:.013,.75,.058)
    if(i%3===0)changeDish(p,.219,.75,-.047)
  }
  chair(face(f,-10.1,-2.64,half),true)
  minutes(face(f,-9.26,-2.64,half))
  for(const x of [-8.53,2.59])hearth(f,x,-4.9,4,false)
  upright(face(f,-6.32,-4.9))
  const collection=face(f,4.989,-3.395,half)
  table(collection,2.35,.68)
  for(const k of sides)produce(collection,k*.457,.75,0,2,false,k<0?'#b54827':'#a5ac46')
  for(let j=-1;j<=1;j++)flowers(collection,j*.922,0,j+1)
}
