// Pantin, Oxoniensia XX figs 15–16. Stair 13 against the screens
// passage. Adopt the upper flight axis all the way down to the yard
// lobby. The 1907 stair foot and the fittings of office 14 are inferred.
import {face,pi,sides} from '../../architecture/range.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {placed} from '../../core/placement.js'
import {material,reliefColour,boardColour} from '../../architecture/materials.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {loft,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {handrail} from '../../architecture/circulation/stairs.js'
import {gasPendant,picture} from '../../architecture/sittingRoom.js'
import {panel} from '../../architecture/craft/oak.js'
import {frame,turned,edge,pipe} from '../north/lambCabinet.js'
import {hotelStair,hotelFloor,bedFloor,screens} from '../../survey/goldenNorth.js'

export function glaze(tint,id=26){
  const c=reliefColour(tint)
  c.finishId=id
  return c
}

// Waxed boards with a 2 mm arris. Carry the grain along the length
// even on an inclined chair leg or through the mitre of a surround.
export function joinery(f,a,b,width,depth,wood,across=[0,0,1]){
  const length=Math.hypot(...b.map((v,i)=>v-a[i]))
  const axis=b.map((v,i)=>(v-a[i])/length)
  const grain=boardColour({role:'polishedWood',tint:wood.tint},point=>
    [point.reduce((s,v,i)=>s+axis[i]*v,0),point.reduce((s,v,i)=>s+across[i]*v,0)])
  const u=width/2,v=depth/2,r=Math.min(width,depth,.019)*.115
  sweep(f,grain,[a,b],[[u-r,v],[u,v-r],[u,r-v],[u-r,-v],[r-u,-v],
    [-u,r-v],[-u,v-r],[r-u,v]],{up:across,closed:true,caps:true,range:95})
}

export const mahogany=material('wood','#482b1f'),oak=material('wood','#775033')
export const ivory=material('paint','#f2e3c7'),brass=material('brass','#c0924d')
const lime=material('render','#e9d6b3'),cream=material('render','#f6ecd5')
const dark=material('iron','#312e2a'),red=material('render','#84372b')
const leather=material('wood','#582e26'),pine=material('wood','#a7784c')
export function glass(p,x,y,z,w,h){
  for(const k of sides)clearPane(face(p,x,z+.13*k,k===1?0:pi),0,y,w,h)
}

export function bead(f,x,y,length){
  f.box(x,y,0,.021,length,.038,oak)
  f.box(x,y,.019,.009,length,.012,mahogany)
  f.box(x,y,-.019,.012,length,.014,mahogany)
}

const skirting=stockSection('cross-skirt',[[-.5,-.5],[.5,-.5],[.5,-.28],[.26,-.22],[.26,.19],
  [.33,.24],[.34,.29],[.23,.32],[.11,.32],[-.02,.34],[-.09,.4],[-.23,.43],[-.23,.5],[-.5,.5]])
export function dado(p,l,r,top,colour=oak){
  const w=r-l,x=(l+r)/2
  p.box(x,.106,.014,w,.212,.036,skirting(colour))
  p.box(x,top-.076,.018,w,.152,.04,ivory)
  p.box(x,top-.039,.049,w,.078,.029,cream)
  p.cyl(x,top-.159,.032,.01,.01,w,ivory,12,pi/2)
  p.box(x,top-.388,.014,w,.041,.032,colour)
  p.cyl(x,top-.38,.032,.012,.012,w,colour,12,pi/2)
}

const partition=.116
export function stud(p,l,r,h,paint=lime,ground=false){
  if(r<=l)return
  const x=(l+r)/2
  p.box(x,h/2,0,r-l,h,partition,paint)
  for(const k of sides)dado(face(p,x,partition*k/2,k<0?pi:0),(l-r)/2,(r-l)/2,h)
  if(ground)p.obstacle(x,0,r-l,partition)
}

// Six-panel door, a planted bead to both faces and a short pair of
// knuckles at each butt. The fan over each room borrows corridor light.
export function innerDoor(p,width,top,room=false,service=false){
  const r=width/2,h=2.061,head=h+(room?.373:.046),w=width-.029
  p.box(0,(top+head)/2,0,width+.088,top-head,partition,lime)
  p.box(0,h+.024,0,width+.088,.048,.142,oak)
  for(const k of sides){
    p.box(k*(r+.022),h/2,0,.044,h,.142,oak)
    p.box(k*(r-.004),h/2,-.021,.018,h,.041,mahogany)
    if(room)p.box(k*(r+.02),h+.212,0,.043,.328,.144,oak)
    const q=face(p,0,.072*k,k<0?pi:0)
    for(const u of sides){
      q.box((r+.056)*u,head/2,0,.092,head,.032,oak)
      q.box((r+.019)*u,head/2,.018,.018,head,.011,mahogany)
      q.cyl((r+.093)*u,head/2,.014,.009,.009,head,mahogany,10)
      q.box((r+.052)*u,.105,0,.116,.21,.054,mahogany)
    }
    q.box(0,head+.036,0,width+.205,.072,.034,oak)
    q.cyl(0,head+.061,.012,.012,.012,width+.207,mahogany,12,pi/2)
  }
  if(room){
    glass(p,0,h+.193,0,width,.305)
    for(const k of sides)bead(p,k*width/6,h+.193,.291)
    p.box(0,h+.356,0,width+.07,.041,.127,oak)
  }
  if(!room&&!service)return
  // The two screens doors are parked on opposite sides of the wall.
  // The southern one opens into the dining room. The northern one
  // backs against the garden wall in the service passage.
  const hinge=service?1:-1
  const leaf=face(p,hinge*(r-.022),.082+w/2,hinge*pi/2)
  if(service)leaf.obstacle(0,0,w,.059)
  leaf.box(0,1.032,0,w,2.046,.021,oak)
  for(const k of sides){
    const side=face(leaf,0,.01*k,k<0?pi:0)
    for(const j of sides)side.box(j*(w/2-.048),1.032,.007,.096,2.046,.018,mahogany)
    for(const [y,d] of [[.103,.186],[.91,.149],[1.676,.103],[2.002,.106]])
      side.box(0,y,.007,w-.192,d,.018,mahogany)
    side.box(0,1.054,.009,.069,1.821,.017,mahogany)
    for(const u of sides)for(const [y,d] of [[.516,.579],[1.305,.584],[1.838,.167]]){
      const x=u*(w/4-.031)
      frame(side,x,y,.006,w/2-.162,d,oak,.019)
      side.box(x,y,.004,w/2-.214,d-.055,.014,oak)
    }
    const knob=-hinge*k*(w/2-.057)
    side.box(knob,.927,.017,.049,.161,.011,brass)
    side.cyl(knob,.962,.041,.014,.014,.047,brass,12,0,pi/2)
    side.ball(knob,.962,.074,.033,.033,.038,dark)
    side.ball(knob,.881,.025,.006,.01,.004,dark)
    for(const h of [.858,.996])side.cyl(knob,h,.025,.003,.003,.009,dark,10,0,pi/2)
    for(const y of [.267,1.765]){
      p.cyl(hinge*(r-.009),y+.024*k,.08,.011,.011,.047,brass,12)
      p.box(hinge*(r+.013),y+.024*k,.082,.033,.044,.006,brass)
    }
  }
}

const nosing=stockSection('golden-nosing',[[-.5,-.5],[-.18,-.5],[-.16,-.38],[.04,-.35],
  [.17,-.22],[.2,-.12],[.39,-.08],[.5,.07],[.49,.29],[.35,.46],[.2,.5],[-.5,.5]])(oak)
function stair(f){
  const {x,width,start,count,going}=hotelStair
  const p=face(f,x,start),run=(count-1)*going,rise=(bedFloor-hotelFloor)/count
  const high=bedFloor-hotelFloor,span=width-.17
  for(let i=0;i<count;i++){
    const z=-going*i,y=rise*(i+1),tread=going-.019
    p.box(0,y-rise/2-.016,z-.01,span,rise-.032,.02,oak)
    if(i+1<count)p.box(0,y-.017,z-(going+.019)/2,span,.034,tread,oak)
    p.box(0,y-.024,z+.006,span,.048,.053,nosing)
    // Carry the runner round the projecting nosing and back beneath
    // its lip. Each rod bears on the preceding tread between two eyes.
    p.box(0,y-rise/2-.015,z+.006,.708,rise-.03,.011,red)
    p.box(0,y-.016,z+.036,.708,.042,.011,red)
    p.box(0,y-.034,z+.023,.708,.012,.029,red)
    p.box(0,y+.004,z-.105,.708,.009,.274,red)
    p.cyl(0,y-rise+.019,z+.021,.009,.009,.816,brass,12,pi/2)
    for(const k of sides){
      p.ball(k*.408,y-rise+.019,z+.021,.014,.014,.014,brass)
      p.box(k*.386,y-rise+.018,z+.016,.019,.034,.032,brass)
      p.box(k*.319,y+.009,z-.105,.017,.003,.274,'#dba25e')
      p.box(k*.319,y-rise/2-.015,z+.012,.017,rise-.03,.003,'#dba25e')
    }
  }
  const ring=(x,y,z)=>[[x-.029,y-.232,z],[x+.029,y-.232,z],[x+.029,y+.102,z],[x-.029,y+.102,z]]
  for(const k of sides){
    const u=k*(span/2+.022),v=k*(span/2-.118)
    p.box(k*width/2,1.487,-run/2,.114,2.974,run,lime)
    p.obstacle(k*width/2,-run/2,.114,run)
    loft(p,reliefColour(oak),[ring(u,rise,0),ring(u,high,-run)],{smooth:false,caps:true})
    p.beam(u-k*.03,rise+.069,0,u-k*.03,high+.069,-run,.019,mahogany)
    handrail(p,[[v,rise+.867,.042],[v,high+.867,-run+.042],[v,high+.867,-run-.093]],{colour:mahogany})
    for(let j=0;j<=4;j++){
      const t=j/4,z=-run*t,y=rise+(high-rise)*t
      const a=k*(width/2-.062)
      p.box(a,y+.739,z,.021,.193,.057,brass)
      p.beam(a,y+.694,z,v,y+.823,z,.018,brass)
      p.box(v,y+.832,z,.052,.011,.068,brass)
      for(const h of [.663,.81])p.ball(a-k*.013,y+h,z,.005,.007,.007,dark)
    }
  }
  // The running dado rises with the stair. At the bottom, the end
  // frame has stopped beads to avoid catching a passing sleeve.
  for(const k of sides){
    const line=k*(width/2-.062)
    p.beam(line,rise+1.235,0,line,high+1.235,-run,.043,oak)
    for(const v of [-.048,.048])
      p.beam(line,rise+1.235+v,0,line,high+1.235+v,-run,.011,mahogany)
  }
  p.box(0,1.486,-run+.031,width,2.97,.063,lime)
  p.obstacle(0,-run+.031,width,.064)
  p.box(0,3.083,0,width,.228,.146,oak)
  p.box(0,2.852,0,width,.237,.118,lime)
  p.box(0,2.733,.013,width+.12,.089,.153,mahogany)
  const slope=(z)=>rise+(high-rise)*z/run
  for(const k of sides){
    const q=face(p,k*(width/2-.022),0)
    q.box(0,1.359,.024,.154,2.715,.125,oak)
    q.box(0,.109,.029,.174,.218,.147,mahogany)
    q.box(0,2.629,.024,.181,.117,.148,mahogany)
  }
  const ringUnder=u=>[[-1,.204],[1,.204],[1,.176],[-1,.176]].map(([k,h])=>[k*span/2,slope(u)-h,-u])
  loft(p,reliefColour(cream),[ringUnder(0),ringUnder(run)],{smooth:false,caps:true})
}

function guestBook(p){
  const hide=glaze('#582e26',23)
  const ink=reliefColour('#443427')
  // Fold at the centre and let each stack of leaves lift away from
  // its cover at the sewing. The ruling follows that curl.
  const page=x=>.049+.007*Math.exp(-(((x-.037)/.041)**2))-.012*Math.exp(-x/.007)
  const line=(x,z,k)=>[k*x,page(x)+.001,z]
  for(const k of sides){
    const cover=(y,r)=>[[.006*k,y,-r],[.245*k,y,-r],[.251*k,y,.166],[.246*k,y,r],[.006*k,y,r]]
    loft(p,hide,[cover(.003,.172),cover(.007,.175),cover(.021,.175),cover(.024,.172)],{caps:true,smooth:false,range:95})
    for(const j of sides)p.box(k*.125,.025,j*.168,.233,.001,.002,brass)
    const paper=x=>[[x*k,.025,-.165],[x*k,page(x),-.165],[x*k,page(x),.165],[x*k,.025,.165]]
    loft(p,reliefColour(ivory),samples(35,t=>paper(.001+.236*t)),{smooth:false,caps:true,range:95})
    for(let j=0;j<6;j++)p.box(.237*k,.027+j*.0035,0,.001,.001,.326,'#c7ab83')
    for(let j=0;j<20;j++){
      const z=(j-9.5)*.015
      const rule=h=>samples(15,t=>line(.013+.21*t,h,k))
      loft(p,reliefColour('#a97f67'),[rule(z),rule(z+.0007)],{closed:false,range:95})
      if(j>(k===1?8:17))continue
      for(const [start,width] of [[.023,.042],[.084,.076],[.18,.027]]){
        const length=width*(.85+.128*Math.sin(j*start*37))
        const stroke=t=>{
          const x=start+t*length
          return [x*k,page(x)+.0014,z+.0038+.002*Math.sin(t*width*1200)+.0016*Math.cos(t*44+j)]
        }
        sweep(p,ink,samples(29,stroke),[[0,0],[.0008,0],[.0005,.0006]],
          {closed:true,range:95})
      }
    }
    for(const u of [.074,.171,.218])p.box(u*k,page(u)+.001,0,.001,.001,.302,'#a47f63')
  }
  p.cyl(0,.019,0,.018,.018,.345,mahogany,16,0,pi/2)
  turned(p,.312,0,.04,dark,[[0,.042],[.007,.045],[.013,.041],[.047,.038],[.058,.024],[.072,.021]])
  turned(p,.312,.066,.04,brass,[[0,.026],[.009,.029],[.022,.022],[.022,.017],[0,.017]])
  p.beam(.31,.063,.04,.261,.245,.083,.009,mahogany)
  p.beam(.281,.18,.064,.275,.235,.065,.004,brass)
}

// Pigeonholes face into the lobby. Each hook below is paired with a
// brass tag on a split ring. A few hooks are deliberately empty.
function office(f){
  const p=face(f,24.66,-5.57)
  p.box(0,.511,0,1.838,1.022,.483,mahogany)
  p.obstacle(0,0,1.84,.49)
  for(let i=-1;i<=1;i++)panel(face(p,i*.591,.259),{width:.589,height:.911,colour:oak})
  p.box(0,1.064,0,1.942,.085,.618,oak)
  edge(p,0,1.044,.309,1.943)
  p.box(0,1.107,0,1.807,.012,.507,'#355447')
  guestBook(placed(p,-.279,0,0,1.113))
  turned(p,.42,1.113,.099,brass,[[0,.078],[.018,.078],[.027,.049],[.038,.042],[.038,.068],
    [.06,.071],[.087,.059],[.104,.031],[.106,.009],[.139,.01],[.141,.022],[.149,.024]],26)
  const rack=face(f,24.174,-8.653)
  rack.box(0,1.602,0,2.32,1.345,.038,oak)
  for(let j=0;j<=4;j++){
    const y=1.273+.236*j
    joinery(rack,[-1.175,y,.129],[1.175,y,.129],.033,.246,mahogany)
    rack.box(0,y+.019,.249,2.331,.021,.013,oak)
  }
  for(let i=-4;i<=4;i++){
    for(let j=0;j<4;j++)joinery(rack,[i*.285,1.289+.236*j,.125],[i*.285,1.493+.236*j,.125],.025,.233,oak)
    if(i===4)break
    const x=(i+.5)*.285
    rack.box(x,1.177,.021,.042,.091,.014,brass)
    rack.cyl(x,1.201,.03,.004,.004,.006,dark,10,0,pi/2)
    rack.cyl(x,1.152,.065,.006,.006,.099,brass,12,0,pi/2)
    rack.ball(x,1.152,.114,.011,.011,.011,brass)
    if(i%3){
      rack.box(x,1.068,.091,.034,.094,.012,brass,0,.17)
      rack.cyl(x+.024,1.044,.108,.007,.007,.131,brass,10)
      rack.box(x+.032,.988,.109,.024,.022,.012,brass)
      const wire=samples(26,t=>[x+.026*Math.sin(t*pi*2),1.117+.026*Math.cos(t*pi*2),.096])
      pipe(rack,wire,.002,brass,[0,0,1])
    }
    for(let j=0;j<4;j++)if((i+j)%3===0){
      const y=1.299+.236*j
      for(let u=0;u<3;u++)rack.box(x,y+.016*u,.132,.211,.013,.165,ivory,u*.069)
    }
  }
  // The line of bell drops terminates at an annunciator above the
  // desk. The glass case and swing leaves have separate clearances.
  const signals=face(f,22.69,-7.297,pi/2)
  signals.box(0,1.871,.052,1.042,.547,.116,mahogany)
  frame(signals,0,1.871,.117,.914,.417,oak,.042)
  signals.box(0,1.871,.115,.907,.414,.012,dark)
  for(let i=0;i<8;i++){
    const x=(i%4-1.5)*.209,y=1.79+Math.floor(i/4)*.166
    signals.cyl(x,y,.132,.061,.061,.014,brass,20,0,pi/2)
    signals.cyl(x,y,.141,.05,.05,.008,ivory,20,0,pi/2)
    signals.box(x,y,.152,.014,.083,.006,red,0,i===2?.61:0)
    signals.ball(x,y+.036,.155,.009,.009,.007,brass)
    signals.cyl(x*.42,2.554,.033,.004,.004,.84,dark,10)
    signals.beam(x*.42,2.135,.033,x,2.09,.048,.007,dark)
  }
  glass(signals,0,1.871,.166,.933,.448)
  signals.box(0,2.149,.069,1.094,.053,.186,oak)
  const desk=face(f,24.11,-8.127)
  for(const k of sides)for(const j of sides)desk.box(k*.978,.378,j*.246,.071,.756,.071,oak)
  desk.box(0,.634,0,1.959,.201,.465,mahogany)
  joinery(desk,[-1.076,.785,0],[1.076,.785,0],.064,.604,pine)
  edge(desk,0,.767,.302,2.152)
  for(const k of sides){
    joinery(desk,[k*.98,.651,-.274],[k*.98,.651,.274],.168,.037,mahogany,[1,0,0])
    desk.cyl(.969*k,.616,.283,.005,.005,.012,pine,12,0,pi/2)
    frame(desk,.48*k,.644,.262,.843,.096,pine,.009)
    desk.cyl(.48*k,.641,.265,.027,.027,.009,brass,19,0,pi/2)
    desk.box(.48*k,.598,.267,.013,.03,.006,brass)
  }
  desk.obstacle(0,0,2.152,.604)
  for(const k of sides){
    desk.box(.48*k,.644,.242,.91,.149,.037,oak)
    desk.ball(.48*k,.641,.278,.023,.021,.017,brass)
  }
  desk.box(.4,.838,0,.48,.039,.341,leather,.13)
  gasPendant(f,24.122,-6.86,2.97,2.238)
  picture(face(f,25.64,-6.922,-pi/2),0,1.72,0,3,.817,2.587)
}

export function hotelRoom(f){
  stair(f)
  const h=2.974
  const west=face(f,screens,0,pi/2)
  stud(west,4.52,7.158,h,lime,true)
  innerDoor(face(f,screens,-7.76,-pi/2),1.116,h,false,true)
  stud(west,8.362,9.832,h,lime,true)
  innerDoor(face(f,screens,-10.346,pi/2),.94,h,false,true)
  stud(west,10.86,10.96,h,lime,true)
  stud(face(f,0,-8.717),22.63,25.7,h,lime,true)
  stud(face(f,25.7,0,pi/2),4.52,9.08,h,lime,true)
  stud(face(f,25.7,0,pi/2),10.228,10.96,h,lime,true)
  innerDoor(face(f,25.7,-9.654,pi/2),1.06,h)
  // Follow the service passage behind the stair-head.
  stud(face(f,0,-9.064),screens,19.911,h,lime,true)
  stud(face(f,0,-9.064),21.139,21.27,h,lime,true)
  innerDoor(face(f,20.525,-9.064),1.14,h)
  for(const x of [20.5,23.84])gasPendant(f,x,-10.28,h,2.252)
  gasPendant(f,20.49,-6.396,h,2.21)
  office(f)
  // Stair down beside the kitchen (Pantin fig 15). Shut cellar hatch,
  // flush hinges and infill. The stair and vaults below are not surveyed.
  const hatch=face(f,24.067,-9.901)
  hatch.box(0,.007,0,1.952,.014,1.014,mahogany)
  for(let j=0;j<7;j++)hatch.box(0,.02,(j-3)*.137,1.887,.016,.134,oak)
  for(const k of sides){
    hatch.box(k*.731,.03,0,.051,.008,.941,dark)
    hatch.cyl(k*.731,.03,-.466,.009,.009,.114,dark,12,pi/2)
    for(let i=-2;i<=2;i++)hatch.cyl(k*.731,.033,i*.194,.006,.006,.006,brass,9)
  }
  hatch.box(0,.03,.332,.114,.006,.139,dark)
  hatch.cyl(0,.033,.332,.041,.041,.009,brass,21)
  hatch.cyl(0,.035,.332,.032,.032,.009,dark,21)
  const passage=face(f,screens+.063,-6.078,pi/2)
  for(let i=-1;i<=1;i++)panel(face(passage,i*.547,.041),{width:.547,height:1.128,colour:oak})
  passage.box(0,1.154,.077,1.69,.091,.142,mahogany)
  edge(passage,0,1.132,.144,1.684)
  picture(passage,0,1.868,.043,2,.863,2.586)
  // Coir just inside the doors, two narrow battens on mitred corners.
  const mat=face(f,20.957,-4.94)
  for(let j=0;j<41;j++)mat.box((j-20)*.027,.012,0,.025,.024,.716,j%3?'#95663e':'#8a5831')
  for(const k of sides){
    mat.box(k*.564,.014,0,.023,.028,.747,brass)
    mat.box(0,.014,k*.365,1.112,.028,.018,brass)
    for(const u of [-.511,0,.511])mat.cyl(u,.029,k*.365,.004,.004,.004,dark,9)
  }
  // House clock on the stair wall facing the lobby. The winding
  // square and enamel dial are recessed behind the glazed bezel.
  const clock=face(f,21.21,-7.196,-pi/2)
  clock.box(0,1.771,.051,.364,.879,.113,oak)
  frame(clock,0,1.664,.111,.234,.563,mahogany,.036)
  clock.box(0,1.667,.122,.23,.56,.013,mahogany)
  clock.cyl(0,1.742,.145,.009,.009,.443,brass,12)
  clock.cyl(0,1.54,.146,.079,.079,.022,brass,26,0,pi/2)
  glass(clock,0,1.67,.16,.245,.579)
  for(const [z,r,d,col] of [[.138,.248,.119,oak],[.192,.227,.042,mahogany],
    [.213,.203,.026,brass],[.222,.191,.014,ivory]])
    clock.cyl(0,2.103,z,r,r,d,col,52,0,pi/2)
  for(let j=0;j<60;j++){
    const a=j*pi/30,r=j%5?.179:.163
    clock.box(r*Math.sin(a),2.103+r*Math.cos(a),.232,j%5?.003:.009,j%5?.013:.037,.004,dark,0,-a)
  }
  clock.cyl(0,2.103,.233,.012,.012,.014,brass,12,0,pi/2)
  clock.beam(0,2.103,.233,-.086,2.158,.233,.012,dark)
  clock.beam(0,2.103,.237,.103,2.193,.237,.008,dark)
  for(let j=-19;j<19;j++){
    const y=(j+.5)*.01
    glass(clock,0,2.103+y,.242,2*Math.sqrt(.19**2-y*y),.01)
  }
}
