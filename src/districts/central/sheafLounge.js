// North parlour, Wheatsheaf, 1913. Read F H Benbow, application
// A5436/6645 (17 July 1956), plan as existing. The door opens against
// the stair wall, a short rounded return occupies the far recess and
// the end breast falls between the two front windows' sightlines.
// Use as a sideboard, seating, lights, fabrics and game conjectural.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {panel} from '../../architecture/craft/oak.js'
import {loft,samples} from '../../architecture/geometry/surfaces.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {picture} from '../../architecture/sittingRoom.js'
import {goblet,tankard} from '../../architecture/innFittings.js'
import {syphon} from '../../architecture/barStock.js'
import {brass,old,black,nut,elm,ebony,frame,turned,pipe,edge,silver,finish} from '../north/lambCabinet.js'
import {shade} from '../north/lambRooms.js'
import {matchStand} from '../north/eagleRoomDetails.js'
import {hearth} from './wheatsheafBar.js'

const plaster=material('render','#e4d4b7'),ivory=material('paint','#f5e8c8')
const mahogany=material('wood','#633725'),oak=material('wood','#805235')
const hide=material('paint','#7b3226'),welt=material('paint','#512720')
const glass=material('glass','#466955'),range=95

function strip(p,x,w){
  for(const [y,h,d,c] of [[3.273,.054,.041,ivory],[3.339,.08,.083,plaster],
    [3.405,.058,.139,ivory],[3.448,.03,.201,ivory]])p.box(x,y,d/2,w,h,d,c)
  p.box(x,2.618,.017,w,.054,.036,nut)
  edge(p,x,2.59,.034,w)
}
function wainscot(p,a,b){
  const w=b-a,m=a+w/2,n=Math.ceil(w/.589)
  for(let i=0;i<n;i++)panel(face(p,a+w*(i+.5)/n,.027),{width:w/n,height:.786,colour:oak})
  p.box(m,.066,.038,w,.132,.076,ebony)
  p.box(m,.757,.058,w,.046,.116,nut)
  edge(p,m,.756,.103,w)
}

function lobby(f){
  const jamb=face(f,4.984,-.965,pi/2)
  jamb.box(0,3.034,0,1.17,.852,.146,plaster)
  jamb.box(0,2.226,0,1.17,.099,.176,mahogany)
  jamb.box(0,2.602,0,1.17,.087,.163,mahogany)
  jamb.box(0,.003,0,.902,.006,.16,old)
  for(const k of sides){
    jamb.box(k*.517,1.317,0,.136,2.634,.168,nut)
    jamb.box(k*.454,1.101,0,.029,2.201,.206,oak)
    jamb.obstacle(k*.517,0,.136,.168)
    jamb.box(k*.165,2.413,0,.033,.292,.064,nut)
    const casing=face(jamb,0,k*.084,k<0?pi:0)
    clearPane(face(casing,0,.047),0,2.411,.93,.33)
    casing.box(0,2.624,.024,1.172,.106,.051,oak)
    edge(casing,0,2.644,.051,1.17)
    for(const t of sides){
      casing.box(t*.527,1.286,.024,.094,2.572,.048,mahogany)
      casing.box(t*.507,1.329,.049,.008,2.481,.012,elm)
      casing.box(t*.527,.129,.039,.109,.258,.078,oak)
      casing.box(t*.527,2.515,.045,.105,.115,.076,oak)
    }
  }
  const p=face(f,5.498,-1.414)
  p.obstacle(0,0,.872,.061)
  for(const k of sides){
    p.box(k*.386,1.091,0,.098,2.158,.067,nut)
    p.box(0,1.091+k*1.011,0,.69,.136,.067,nut)
    p.box(k*.368,1.507,0,.009,.976,.07,elm)
    const side=face(p,0,k*.033,k<0?pi:0)
    for(const j of sides)panel(placed(side,j*.169,0,0,.117),{width:.337,height:.747,colour:nut})
    frame(side,0,1.526,0,.654,.969,elm,.022)
    clearPane(face(side,0,.099),0,1.526,.678,.998)
    side.box(k*.383,.962,.012,.069,.189,.022,old)
    side.cyl(k*.383,.972,.044,.017,.032,.059,brass,14,0,pi/2)
    side.ball(k*.383,.972,.082,.034,.034,.043,brass)
    for(const y of [.897,1.032])side.cyl(k*.383,y,.024,.004,.004,.006,brass,10,0,pi/2)
    for(const j of sides){
      side.box(.277*j,1.526,-.029,.008,.846,.003,ivory)
      side.box(0,1.526+j*.424,-.029,.56,.008,.003,ivory)
    }
  }
  p.box(0,.943,0,.723,.163,.069,oak)
  for(const y of [.207,1.132,1.93]){
    p.cyl(-.428,y,-.037,.011,.011,.106,brass,12)
    p.box(-.403,y,-.035,.062,.09,.007,old)
    for(const j of sides)p.cyl(-.389,y+j*.027,-.039,.004,.004,.004,brass,10,0,pi/2)
  }
  for(const k of sides){
    p.box(k*.305,1.526,0,.041,.953,.006,glass)
    p.box(0,1.526+k*.454,0,.574,.039,.006,glass)
    for(const j of sides)p.box(k*.279,1.526+j*.426,.002,.041,.041,.011,old,0,pi/4)
  }
}

// A shallow curved end, as on Benbow's survey. Carry the lip round
// the return in one sweep and lay out the narrow staves along the arc.
function sideboard(f){
  const p=face(f,6.224,-3.838,pi/2)
  p.obstacle(0,.276,2.11,.552)
  const rail=(y,d)=>[[-.796-d,y,0],...samples(16,t=>{
    const a=pi*t/2
    return [-.796-d*Math.cos(a),y,.243+d*Math.sin(a)]
  }),[1.062,y,.243+d]]
  const ring=(h,d)=>[...rail(h,d),[1.062,h,0]]
  loft(p,finish(mahogany),[ring(.061,.249),ring(.925,.249)],{caps:true,range})
  loft(p,finish(oak),[ring(.929,.296),ring(.986,.296),ring(.998,.285)],{caps:true,range})
  for(const h of [.071,.898])course(p,finish(ebony),rail(h,.247),
    profile(-.014,-.036).projection(.056).ovolo(.015,.023).fillet(.021).points,{range})
  for(const [x,w] of [[-.483,.618],[.135,.618],[.751,.614]]){
    panel(placed(p,x,.521,0,.101),{width:w-.006,height:.609,colour:mahogany})
    p.box(x,.798,.509,w-.007,.171,.04,nut)
    frame(p,x,.799,.532,w-.113,.119,elm,.012)
    if(x<.3)continue
    pipe(p,[[x-.047,.81,.534],[x-.047,.796,.562],[x+.047,.796,.562],[x+.047,.81,.534]],.005,brass)
    p.ball(x+w/2-.09,.624,.581,.018,.018,.023,brass)
    for(const h of [.172,.627])p.cyl(x-w/2+.012,h,.526,.008,.008,.057,old,9)
  }
  for(let j=1;j<7;j++){
    const a=pi*j/14
    p.cyl(-.796-.248*Math.cos(a),.483,.243+.248*Math.sin(a),.006,.006,.77,elm,8)
  }
  silver(p,.111,1.735,.049,1.678,1.086)
  for(const k of sides){
    const u=.11+k*.922
    p.box(u,1.711,.062,.092,1.411,.123,nut)
    turned(p,u,1.071,.123,oak,[[0,.049],[.039,.064],[.067,.046],[.175,.035],
      [.241,.048],[.317,.029],[1.137,.041],[1.169,.062],[1.208,.052],[1.278,.051]])
  }
  p.box(.11,2.405,.087,1.97,.118,.172,nut)
  edge(p,.11,2.438,.169,1.978)
  syphon(p,-.65,.998,.248,-.49)
  for(let i=0;i<3;i++)goblet(p,-.423+.132*i,.998,.251)
  for(let i=0;i<4;i++)tankard(p,.341+.164*i,.998,.25,false,-.406)
}

// No arm at the entrance to a pair. The square-ended seats have a
// turned support at the other end and a fielded back towards the door.
function settle(p,arm){
  p.obstacle(0,-.036,1.023,.596)
  p.box(0,.211,-.039,1.012,.393,.484,mahogany)
  for(const k of sides){
    panel(placed(p,k*.242,.217,0,.042),{width:.48,height:.304,colour:nut})
    panel(placed(p,k*.231,-.285,pi,.065),{width:.449,height:.872,colour:nut})
    p.box(k*.477,.527,-.267,.066,1.032,.082,mahogany)
    p.box(k*.477,.037,-.267,.079,.074,.094,ebony)
    p.box(k*.497,.197,-.029,.046,.364,.515,oak)
  }
  p.box(0,.374,0,1.02,.054,.483,nut)
  edge(p,0,.352,.238,1.014)
  const ring=(y,r)=>[0,1,2,3].flatMap(k=>samples(6,t=>{
    const a=pi*(t+k)/2
    return [(k<2?.453:-.453)+r*Math.sin(a),y,(k===0||k===3?.186:-.186)+r*Math.cos(a)]
  }))
  loft(p,finish(hide),[ring(.397,.022),ring(.415,.032),ring(.44,.032),ring(.457,.019)],{caps:true,range})
  const back=y=>-.229-.075*(y-.446)
  p.box(0,.701,-.272,.94,.582,.039,nut)
  // Work the leather into three shallow hollows about the buttons.
  const skin=samples(24,v=>samples(48,u=>{
    const x=(u-.5)*.895,y=.458+v*.523
    const d=Math.sin(4*pi*u)*Math.sin(2*pi*v)
    return [x,y,back(y)+.033+.015*d*d]
  }))
  loft(p,finish(hide),skin,{closed:false,range})
  for(let j=0;j<3;j++){
    const x=.895*(j-1)/4
    p.ball(x,.72,back(.72)+.034,.012,.012,.006,old)
  }
  for(const k of sides){
    p.box(k*.453,.712,-.233,.021,.548,.082,welt)
    p.box(0,.72+k*.248,-.225,.907,.033,.069,welt)
    for(let j=0;j<18;j++)p.ball((j-8.5)*.051,.72+k*.248,-.19,.005,.005,.003,old)
  }
  p.box(0,1.006,-.253,1.052,.062,.167,nut)
  edge(p,0,.978,-.178,1.046)
  edge(face(p,0,-.336,pi),0,.978,0,1.046)
  const x=arm*.474
  p.box(x,.649,-.012,.081,.057,.486,nut)
  p.ball(x,.649,.223,.04,.029,.036,nut)
  turned(p,x,.393,.169,elm,[[0,.029],[.035,.033],[.077,.023],[.129,.018],[.164,.028],
    [.178,.034],[.202,.021],[.215,.031],[.238,.032]])
}

function table(p){
  p.obstacle(0,0,.955,.63)
  const path=(x,z,h)=>[[-x,h,z],[x,h,z],[x,h,-z],[-x,h,-z]]
  p.box(0,.724,0,.943,.052,.618,mahogany)
  course(p,finish(nut),path(.46,.301,.692),profile(-.018,-.014).projection(.025)
    .ovolo(.009,.011).fillet(.007).astragal(.006).fillet(.029).weather(.011,.013).points,
    {loop:true,range})
  for(const k of sides){
    p.box(k*.426,.75,0,.004,.002,.531,elm)
    p.box(0,.75,k*.266,.856,.002,.004,elm)
  }
  turned(p,0,.067,0,black,[[0,.046],[.028,.082],[.051,.076],[.078,.043],[.156,.037],
    [.174,.051],[.199,.05],[.221,.036],[.483,.03],[.499,.041],[.506,.056],[.593,.069],[.632,.195]])
  for(let j=0;j<4;j++){
    const a=face(p,0,0,pi/4+j*pi/2)
    pipe(a,[[0,.216,.037],[0,.19,.131],[0,.069,.231],[0,.051,.277],[0,.051,.296]],.021,black,[1,0,0])
    pipe(a,[[0,.128,.031],[0,.083,.127],[0,.1,.173],[0,.142,.185]],.01,black,[1,0,0])
    a.cyl(0,.026,.281,.028,.034,.052,black,10)
    a.beam(0,.624,.032,0,.687,.268,.037,black)
  }
  for(const y of [.253,.558])p.cyl(0,y,0,.044,.044,.009,old,20)
}

// Five moves into the Spanish opening. White has castled. The
// diagonal is open from the bishop on a4 to the knight on c6.
function chess(f){
  const light=material('wood','#d9b17a'),dark=material('wood','#49271c')
  f.box(0,.006,0,.333,.012,.333,nut)
  for(const k of sides){
    f.box(k*.155,.012,0,.002,.002,.312,brass)
    f.box(0,.012,k*.155,.312,.002,.002,brass)
  }
  const ranks=['RNBQ RK ','PPPP PPP','     N  ','B   P   ','    p   ','p n  n  ',' pppbppp','r bqk  r']
  for(const [r,row] of ranks.entries())for(let j=0;j<8;j++){
    const p=placed(f,(j-3.5)*.037,(3.5-r)*.037,0,.014)
    p.box(0,-.001,0,.037,.002,.037,(r+j)%2?light:dark)
    const name=row[j],kind=name.toLowerCase()
    if(name===' ')continue
    const c=name===kind?black:ivory
    const h={p:.022,r:.029,n:.018,b:.035,k:.043,q:.041}[kind]
    turned(p,0,0,0,c,[[0,.01],[.003,.011],[.006,.01],[.009,.006],[h-.005,.004],
      [h-.003,.007],[h,.007]],12)
    if(kind==='r'){
      p.cyl(0,h+.003,0,.01,.007,.006,c,14)
      for(let i=0;i<4;i++)face(p,0,0,i*pi/2).box(0,h+.007,.008,.007,.005,.004,c)
    }else if(kind==='n'){
      const knight=face(p,0,0,name===kind?-pi/2:pi/2)
      const contour=[[-.008,0],[-.003,.021],[.002,.029],[.004,.022],[.012,.014],
        [.011,.01],[.002,.012],[.008,0]]
      loft(knight,finish(c),[-.004,.004].map(z=>contour.map(([x,y])=>[x,h+y,z])),{caps:true,range})
    }else{
      if(kind==='b')turned(p,0,h,0,c,[[0,.005],[.006,.007],[.015,.002]],12)
      else p.ball(0,h+.007,0,.008,.008,.008,c)
      if(kind==='k'){
        p.box(0,h+.017,0,.003,.014,.003,c)
        p.box(0,h+.019,0,.011,.003,.003,c)
      }
      if(kind==='q'||kind==='b')p.ball(0,h+.016,0,.003,.003,.003,c)
    }
  }
}

function places(f){
  for(const k of sides){
    const x=8.6+k*1.05
    settle(face(f,x,-4.45),k)
    settle(face(f,x,-3.13,pi),-k)
    const p=face(f,x,-3.79)
    table(p)
    if(k<0)chess(placed(p,0,0,-.08,.75))
    else matchStand(p,.344,.75,.056)
    const light=face(f,x,-3.74)
    light.cyl(0,2.91,0,.013,.013,1.116,brass,12)
    light.ball(0,2.36,0,.161,.175,.161,{gas:'#ffe8b8',burner:3})
    shade(light,2.36,3.46)
  }
}

function fire(f){
  const p=face(f,11.3,-2.45,-pi/2)
  p.box(0,1.73,.071,1.386,3.46,.142,plaster)
  hearth(p,0,.139)
  for(const k of sides){
    const q=face(p,k*.692,.14,k*pi/2)
    wainscot(q,-.139,.139)
    strip(q,0,.28)
  }
  const clay=material('tile','#814534')
  for(let j=0;j<3;j++)for(let i=-5;i<=5;i++){
    const x=i*.118,z=.408+j*.118
    p.box(x,.033,z,.115,.012,.115,(j+i)%2?ivory:clay)
  }
}

export function sheafLounge(f){
  const rear=face(f,0,-4.9)
  strip(rear,8.762,5.076)
  wainscot(rear,6.8,11.3)
  for(const k of sides)picture(rear,8.6+k*1.05,1.826,0,k>0?3:2,1.146,2.62)
  const end=face(f,11.3,-2.45,-pi/2)
  for(const [a,b] of [[-2.45,-.693],[.693,2.07]]){
    wainscot(end,a,b)
    strip(end,(a+b)/2,b-a)
  }
  // Slatted luggage rack with double hooks in the recess by the fire.
  const rack=face(end,-1.608,0)
  rack.box(0,1.829,.046,1.478,.14,.086,nut)
  edge(rack,0,1.88,.082,1.478)
  for(const k of sides){
    rack.beam(k*.611,1.856,.056,k*.611,2.116,.272,.031,elm)
    rack.box(k*.611,1.984,.052,.04,.266,.043,oak)
    rack.box(k*.611,2.121,.166,.045,.024,.317,nut)
    rack.ball(k*.611,2.119,.33,.024,.024,.023,old)
  }
  for(let j=0;j<7;j++)rack.box(0,2.147,.057+j*.043,1.492,.028,.034,nut)
  for(let j=-2;j<=2;j++){
    const x=.263*j
    rack.cyl(x,1.828,.093,.044,.044,.021,old,14,0,pi/2)
    pipe(rack,[[x,1.835,.094],[x,1.83,.128],[x,1.91,.185],[x,1.944,.185]],.009,brass,[1,0,0])
    pipe(rack,[[x,1.828,.121],[x,1.786,.157],[x,1.796,.201]],.008,old,[1,0,0])
    for(const [v,z] of [[1.944,.185],[1.796,.201]])rack.ball(x,v,z,.015,.015,.015,brass)
  }
  const stair=face(f,6.224,-1.55,pi/2)
  strip(stair,1.675,3.35)
  wainscot(stair,0,1.24)
  wainscot(face(f,4.984,-1.55),0,1.24)
  strip(face(f,4.984,-1.55),.62,1.24)
  picture(stair,.609,1.805,0,5,.749,2.62)
  lobby(f)
  sideboard(f)
  places(f)
  fire(f)
}
