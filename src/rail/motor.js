import {motorLayout} from './motorLayout.js'
import {motorInterior,bell} from './motorSaloon.js'
import * as T from 'three'
import {placed} from '../core/placement.js'
import {bogie,coachFloor,glass,parts} from './coach.js'
import {part} from './engine.js'
import {exhaust} from './exhaust.js'
import {insignia} from './motorInsignia.js'
import {powerBogie} from './motorBogie.js'
import {bunkerCoal,drawgear} from './runningGear.js'
import {gauge} from './footplate.js'
import {crew} from './crew.js'
import {mahogany,figuredOak} from './coachFinish.js'
import {metalwork} from './metalwork.js'
import {lowerPanel,motorRoof,endFittings,controls} from './motorBody.js'

// GWR Magazine, March 1908, Oxford District Motor Services (transcribed
// by Culham Ticket Office, Lost stations and halts). Represent the
// 1912 services with Gloucester Q and Swindon Q1 and R cars. Fleet
// assignments, paint history, dirt and blind positions are illustrative.
const pi=Math.PI,both=[-1,1]
const radius=.6096,axle=1.2192
const gold='#e2b968',brass='#d7a455',iron='#27272a',steel='#aaa89c',
  wood='#8c4929',oak='#b87946',cream='#f4dda8'

// GWR.org.uk/liverieschoccream.html and liveriescoach1912.html. Both
// the 1908 all-brown finish and the 1912 crimson lake carried lining.
// Represent the short Abingdon branch trials (Culham Ticket Office,
// The Abingdon Branch) with cars still awaiting their first repaint.
// Individual paint histories and soot on the white roofs are inferred.
function livery(number){
  const brown=number==='94'||number==='82'
  return {number,brown,body:brown?'#563229':'#772c32',edge:brown?'#361f19':'#53191e',
    roof:brown?(number==='94'?'#92897e':'#82796d'):number==='76'?'#aca59a':'#dedad0'}
}

// Window groups, curved roof, droplights, headstocks and asymmetric windscreens
// after the preserved No. 93 at Coombe Junction (18 Nov 2012) and
// Staverton (16 Feb 2013), Wikimedia Commons. Ends shown in the original
// black finish. Plating, moulding curves and destination irons simplified.
function panel(f,k,z,w,paint,type,m){
  const {body,edge,number}=paint
  const door=type==='door'||type==='luggage'
  const x=k*1.31
  lowerPanel(m,k,z,w,paint,door)
  f.box(x,3.102,z,.106,.302,w,body)
  for(const y of [3.208])f.box(k*1.367,y,z,.012,.011,w-.052,gold)
  for(const j of both){
    const post=z+j*(w/2-.054)
    f.box(x,2.529,post,.104,.99,.108,body)
    f.box(k*1.319,2.524,post-j*.05,.108,.977,.033,edge)
    f.box(k*1.366,2.613,post+.026*j,.011,1.17,.012,gold)
    f.box(k*1.25,2.554,post,.034,1.035,.1,mahogany)
  }
  const blank=type==='blank'||type==='filler'
  f.box(x,2.505,z,blank?.106:.012,.903,w-.189,blank?body:glass)
  f.box(k*1.248,1.612,z,.038,.889,w,mahogany)
  f.box(k*1.25,2.062,z,.119,.052,w,oak)
  f.box(k*1.243,3.103,z,.041,.308,w,wood)
  if(door){
    f.box(x,2.393,z,.113,.052,w-.185,body)
    f.box(k*1.409,1.944,z+.152,.08,.044,.053,brass)
    f.box(k*1.445,1.944,z+.107,.037,.035,.153,brass)
    f.box(k*1.207,1.604,z,.029,.714,w-.161,figuredOak)
    f.box(k*1.187,1.604,z,.017,.637,w-.224,mahogany)
    for(const y of [1.355,2.013,2.867])f.cyl(k*1.385,y,z-w/2+.039,.019,.019,.121,iron,8)
    if(type==='luggage')f.sign('LUGGAGE',k*1.388,1.872,z,.462,.102,body,gold,k*pi/2)
  }else if(blank){
    if(type==='filler'){
      // P1260255: hinged circular water-filler, between motor room and van.
      f.cyl(k*1.376,2.479,z,.22,.22,.041,edge,28,pi/2)
      f.cyl(k*1.406,2.479,z,.19,.19,.034,body,28,pi/2)
      f.box(k*1.432,2.479,z,.026,.034,.461,edge)
      f.box(k*1.421,2.726,z,.052,.076,.131,body)
      for(const j of both)f.cyl(k*1.452,2.479,z+j*.14,.016,.016,.018,brass,8,pi/2)
    }
  }else if(type==='louvre'){
    for(let i=0;i<5;i++)f.box(k*1.376,3.014+i*.041,z,.043,.026,w-.16,iron)
  }else{
    // Opening toplight, ventilator knob, rolled cloth and weighted hem.
    f.box(k*1.37,3.092,z,.025,.159,w-.16,edge)
    f.box(k*1.389,3.092,z,.015,.106,w-.226,'#938d79')
    f.box(k*1.215,3.088,z,.058,.182,w-.166,'#542d1b')
    f.box(k*1.177,3.083,z,.019,.119,w-.226,'#a7b9b1')
    f.ball(k*1.155,3.151,z,.021,.023,.023,brass)
    f.cyl(k*1.183,2.935,z,.049,.049,w-.164,'#d1ad69',14,0,pi/2)
    const drop=[.025,.355,.068,.029,.16,.041,.58,.096][Math.abs(Math.round(z*4)+k*Number(number))%8]
    f.box(k*1.218,2.924-drop/2,z,.013,drop,w-.2,'#dfc68c')
    f.box(k*1.21,2.926-drop,z,.031,.022,w-.179,wood)
    f.box(k*1.192,2.895-drop,z,.029,.047,.034,'#b88a4b')
    for(const j of both){
      f.box(k*1.241,2.501,z+j*(w/2-.104),.053,.855,.037,oak)
      f.cyl(k*1.187,2.938,z+j*(w/2-.081),.059,.059,.03,brass,10,0,pi/2)
    }
    if(type==='smoking')f.sign('SMOKING',k*1.328,2.773,z,.265,.068,edge,cream,k*pi/2)
  }
}

function side(f,k,paint,plan,m){
  const {panels,entry,width,main,dividing,front,datum,half}=plan
  for(const {z,w,type} of panels)panel(f,k,z,w,paint,type,m)
  for(const z of [entry,datum-half+.48,datum+half-.5]){
    const halfWidth=z===entry?width/2+.05:.434
    for(const j of both){
      const u=z+j*halfWidth
      f.cyl(k*1.431,1.721,u,.018,.018,z===entry?1.43:.492,brass,10)
      for(const y of [1.489,1.955]){
        f.box(k*1.389,y,u,.091,.039,.039,brass)
        f.cyl(k*1.378,y,u,.039,.039,.015,brass,12,pi/2)
      }
    }
    f.box(k*1.404,.901,z,.312,.071,2*halfWidth,iron)
    f.box(k*1.357,.617,z,.291,.06,2*halfWidth,iron)
    for(let i=0;i<5;i++)f.box(k*(1.267+.061*i),.941,z,.042,.011,2*halfWidth-.05,'#715540')
  }
  const yaw=k*pi/2,{number,brown,body}=paint
  const numberPanels=[panels.find(p=>p.type==='window'),panels.find(p=>p.type==='louvre')]
  for(const {z} of numberPanels)f.sign(number,1.383*k,1.927,z,.441,.163,body,gold,yaw)
  const centre=(main+dividing)/2
  f=placed(f,0,centre-3.18,0,0)
  // R. Spratt, gwrcoaches.org.uk/Liveries.shtml, S3 at Swindon and
  // R5 at Newton Abbot. Adapt the paired and single initials to the
  // motor's panelling.
  for(const z of brown?[2.15,4.21]:[3.18])f.sign('G  W  R',1.381*k,1.925,z,.823,.174,body,gold,yaw)
  insignia(f,k,brown)
}

function shell(f,paint,plan){
  const {half,datum:offset,pivot,lights}=plan
  const {number,edge,roof}=paint,m=metalwork(f)
  f.box(0,1.071,offset,2.592,.196,half*2,iron)
  f.box(0,1.172,offset,2.553,.016,half*2,oak)
  for(const k of both){
    side(f,k,paint,plan,m)
    f.box(k*1.292,.985,offset,.097,.23,half*2,iron)
    f.box(k*1.318,3.248,offset,.115,.076,half*2+.047,edge)
    f.cyl(k*.538,.582,offset,.257,.257,5.051,iron,16,0,pi/2)
    for(let i=-4;i<=4;i++)f.cyl(k*.538,.582,offset+i*.55,.269,.269,.037,'#594f46',16,0,pi/2)
    const span=pivot-1.93
    f.box(k*1.107,.456,offset,.071,.075,span,iron)
    f.cyl(k*.95,.642,offset,.037,.037,half*2-.25,iron,10,0,pi/2)
    for(let i=-Math.floor(half);i<=Math.floor(half);i++){
      f.box(k*1.283,.898,offset+i,.127,.173,.076,iron)
      f.cyl(k*1.351,.931,offset+i,.019,.019,.013,steel,8,pi/2)
    }
    for(const j of both){
      f.beam(k*1.107,.456,offset+j*span/2,k*1.107,.938,offset+j*span,.064,iron)
      f.box(k*1.107,.711,offset+j*span/2,.07,.51,.07,iron)
      if(k===1)f.box(0,.926,offset+j*half,2.583,.322,.094,iron)
      m.turn(.879*k,1.016,offset+j*half,[[.144,.036],[.149,.066],[.107,.101],[.089,.257],
        [.108,.268],[.108,.292],[.057,.293],[.057,.432],[.167,.441],[.187,.449],
        [.188,.471],[.144,.483],[.055,.491],[0,.492]].map(([r,z])=>[r,z*j]),iron,'z',32)
      m.turn(.879*k,1.016,offset+j*half,[[.062,j*.299],[.062,j*.421]],steel,'z')
    }
  }
  motorRoof(f,m,plan,roof)
  m.finish()
  f.cyl(0,3.756,offset+pivot,.358,.338,.105,iron,28)
  for(const k of both){
    f.box(k*.52,3.726,offset+pivot,.16,.041,3.22,iron)
    for(let i=-7;i<=7;i++)f.box(k*.52,3.747,offset+pivot+.207*i,.159,.017,.131,'#675045')
  }
  for(const k of both)end(placed(f,0,offset+k*half,k>0?0:pi,0),number,k>0)
}

function end(f,number,power){
  f.box(0,1.607,-.051,2.702,.874,.102,iron)
  f.box(0,3.183,-.048,2.71,.116,.091,iron)
  const posts=power?[-1.298,-.296,.382,1.298]:[-1.298,-.659,.097,1.298]
  for(const x of posts){
    f.box(x,2.585,-.049,.089,1.11,.103,iron)
    f.box(x,2.578,-.117,.092,1.123,.049,wood)
  }
  for(let i=1;i<posts.length;i++){
    const a=posts[i-1],b=posts[i]
    f.box((a+b)/2,2.579,-.061,b-a-.069,1.073,.012,glass)
    for(const y of [1.211,1.71,1.765,2.006,3.178])
      f.box((a+b)/2,y,.006,b-a-.067,.011,.012,gold)
    for(const x of [a+.033,b-.033]){
      f.box(x,1.458,.006,.012,.505,.012,gold)
      f.box(x,1.881,.006,.012,.249,.012,gold)
    }
  }
  f.sign(String(number),power?-.799:.697,1.879,.017,.49,.187,iron,gold)
  drawgear(f)
  endFittings(f,power)
  for(const k of both){
    for(let i=0;i<5;i++)f.cyl(k*(.304+i*.229),.916,.062,.018,.018,.047,steel,8,0,pi/2)
  }
  // Trailing warning gong and manual wiper, Didcot Railmotor Project,
  // Fascinating Features, Warning Gongs and Windscreen Wipers.
  f.beam(-.215,3.171,.018,-.132,2.504,.026,.023,iron)
  f.beam(-.174,2.832,.026,-.031,2.343,.033,.026,iron)
  f.box(0,1.845,.119,.158,.206,.185,'#772c32')
  f.cyl(0,1.845,.219,.075,.075,.026,brass,16,0,pi/2)
}

// The floor stays with the car body as the power truck swings beneath.
// Recess a ring around the boiler foot and divide the chequer plates
// where they can be lifted. Joint positions and gratings inferred.
function firingFloor(f){
  const m=metalwork(f),pivot=-2.668
  const plate='#423c38',trim='#746962',tread='#524842'
  for(let i=0;i<6;i++){
    const z=-.478-i*.918
    f.box(0,1.188,z,2.494,.02,.913,i%2?plate:'#383536')
    for(const k of both){
      const x=k*.904
      for(const j of both)for(const a of both)
        f.cyl(x+j*.235,1.198,z+a*.411,.013,.016,.006,trim,8)
      // Angle-iron edges and serrated crossbars on the narrow walk
      // between the shell and the boiler lagging.
      if(i>=1&&i<=4){
        for(const j of both)f.box(k*.984+j*.213,1.206,z,.022,.018,.911,trim)
        for(let j=-7;j<=7;j++)f.box(k*.984,1.203,z+j*.059,.406,.014,.034,tread)
      }
    }
  }
  m.turn(0,1.198,pivot,[[.65,.021],[.655,.038],[.678,.044],[.696,.026],[.756,.019],
    [.764,.009],[.772,0]],trim,'y',64)
  for(let i=0;i<24;i++){
    const a=i*pi/12
    f.cyl(.722*Math.cos(a),1.223,pivot+.722*Math.sin(a),.015,.016,.013,iron,6)
  }
  for(const z of [-4.17,-5.051]){
    f.box(-.153,1.198,z,.924,.009,.814,plate)
    for(let i=-8;i<=8;i++)for(let j=-6;j<=6;j++)
      f.box(-.153+.05*i,1.204,z+j*.059,.01,.005,.041,tread,(i+j)%2?.71:-.71)
  }
  for(const k of both){
    const x=k*1.184
    m.pipe([[x,1.342,-4.62],[x,1.292,-4.48],[x,1.281,-4.21],[x,1.281,-1.55],
      [x,1.343,-1.416],[x,1.723,-1.416]],.024,'#996043')
    for(const z of [-1.662,-2.933,-4.116]){
      f.box(x,1.247,z,.021,.086,.055,iron)
      f.cyl(x,1.281,z,.037,.037,.044,brass,10,0,pi/2)
    }
  }
  m.finish()
}

function desk(f,power){
  controls(f,power)
  f.box(0,1.984,-.181,2.369,.067,.179,wood)
  for(const k of both){
    f.box(k*.605,1.61,-.108,1.19,.67,.048,figuredOak)
    f.box(k*.587,1.638,-.149,1.111,.535,.041,mahogany)
    f.box(k*.613,1.998,-.253,.985,.026,.032,brass)
  }
  f.cyl(-.925,1.764,-.384,.046,.046,1.18,iron,12)
  f.cyl(-.925,2.368,-.384,.094,.094,.149,brass,16)
  f.box(-.823,2.433,-.382,.254,.038,.052,brass)
  f.cyl(-.712,2.477,-.382,.026,.026,.102,wood,12)
  f.cyl(.492,2.006,-.293,.091,.091,.124,brass,16)
  f.box(.61,2.073,-.291,.258,.041,.043,iron)
  f.cyl(.758,2.104,-.291,.037,.037,.117,wood,12)
  f.cyl(.881,1.739,-.312,.031,.031,1.073,brass,12)
  f.cyl(.881,2.157,-.319,.087,.087,.09,iron,16)
  f.cyl(.881,2.238,-.323,.054,.054,.093,'#a33d2d',12)
  gauge(f,-.332,2.148,.103,30,21,-.299)
  // The hand wiper, pull cord and battery bell share the header board
  // above the driver's eye (P1260382), leaving the view through the glass.
  bell(f,.737,3.193,-.143)
  f.box(-.213,3.179,-.141,.337,.159,.086,iron)
  f.cyl(-.213,3.179,-.209,.048,.048,.109,steel,12,0,pi/2)
  f.beam(-.212,3.179,-.261,-.037,2.925,-.261,.026,iron)
  f.beam(.941,3.122,-.18,.415,3.272,-.226,.011,wood)
  for(let j=0;j<5;j++)f.box((j-2)*.071,1.2,-.603,.065,.036,.427,wood)
  if(!power){
    f.box(-.637,1.226,-.623,.152,.034,.218,iron,0,0,-.15)
    for(let i=0;i<4;i++)f.box(-.637,1.25+.006*i,-.685+.041*i,.127,.01,.012,steel)
    f.cyl(.89,1.892,-.363,.022,.022,1.393,brass,12)
    f.box(.878,2.563,-.362,.275,.036,.041,iron)
    f.cyl(.754,2.644,-.367,.023,.023,.157,wood,10)
  }
  f.sign('1 START   2 STOP   3 RELEASE',.32,3.235,-.123,.674,.126,iron,gold,pi)
  if(power){
    firingFloor(f)
    crew(f,'fireman',.37,coachFloor+.022,-3.945)
    // Leave firing room between the sliding door and the firehole.
    f.box(.874,1.596,-4.963,.678,.828,.961,iron)
    f.box(.874,2.014,-4.963,.712,.045,1.02,steel)
    bunkerCoal(f,.874,2.03,-4.963,.68,.96,.185)
  }
}

function cab(group,sign,roll,steam,distant,{half,datum:offset,pivot:bogieOffset}){
  const frame=new T.Group(),power=sign===1
  frame.position.z=offset+sign*half
  if(!power)frame.rotation.y=pi
  group.add(frame)
  const lens=new T.MeshBasicMaterial()
  lens.railGlobe=true
  if(!distant)part(frame,f=>{
    desk(f,power)
    f.cyl(0,1.845,.241,.061,.061,.021,{fabric:lens,tint:'#ffffff'},16,0,pi/2)
  })
  function update(distance,speed,dt,leading){
    lens.color.set(leading?'#ffeabb':'#fa3625')
    if(!power)return
    roll?.(distance,dt,speed)
    steam(distance,speed,dt)
  }
  function free(x,z){
    if(Math.abs(x)>1.042||z>-.507)return false
    if(!power)return z>-.773
    if(z< -4.38||z< -3.651&&x>-.246)return false
    return Math.hypot(x,z+half-bogieOffset)>.92
  }
  return {group:frame,integral:true,sign,exhaustStride:radius*pi/2,
    cab:{x:power?-.75:.604,z:power?-1.067:-.611,floor:coachFloor,free},update}
}

function entrance(group,dusk,paint,{entry,width,gloucester}){
  const doors=[]
  for(const k of both)for(const j of gloucester?[-1]:both){
    const hinge=new T.Group(),w=gloucester?width:width/2
    hinge.position.set(k*1.362,0,entry+j*width/2)
    group.add(hinge)
    parts(hinge,f=>{
      const leaf=placed(f,-k*1.362,0,0,0),m=metalwork(leaf)
      panel(leaf,k,-j*w/2,w-.007,paint,'door',m)
      m.finish()
    },dusk)
    doors.push({hinge,k,j})
  }
  return (t,side)=>{
    for(const {hinge,k,j} of doors)hinge.rotation.y=k===side?-k*j*t*1.751:0
  }
}

function outline(group,{body,roof},{half,datum:offset,pivot:bogieOffset,panels,entry,width}){
  part(group,f=>{
    f.box(0,2.18,offset,2.703,2.203,half*2,body)
    f.box(0,1.01,offset,2.616,.257,half*2,iron)
    f.box(0,3.594,offset,1.649,.306,half*2,roof)
    f.cyl(0,3.843,offset+bogieOffset,.207,.207,.552,iron,12)
    for(const k of both){
      f.box(.996*k,3.428,offset,.91,.179,half*2,roof,0,-k*.477)
      f.box(k*1.361,1.802,offset,.021,.036,2*half,gold)
      for(const {type,w,z} of panels)if(type!=='blank'&&type!=='filler')
        f.box(k*1.36,2.543,z,.032,.962,w-.18,'#393835')
      f.box(k*1.36,2.543,entry,.032,.962,width-.2,'#393835')
      f.box(0,2.181,offset+k*half,2.679,2.194,.061,iron)
      for(const j of [-1,0,1])f.box(j*.812,2.518,offset+k*(half+.04),.733,.984,.048,'#484543')
      const r=k>0?radius:.49
      for(const j of both){
        f.cyl(0,r,offset+k*bogieOffset+j*axle,r,r,1.62,iron,12,pi/2)
        f.box(j*.978,.609,offset+k*bogieOffset,.152,.327,3.182,iron)
      }
    }
  })
}

export function railMotor(number,dusk,distant){
  const paint=livery(number),plan=motorLayout(number)
  const {entry,datum,pivot,free}=plan
  const group=new T.Group(),bogies=[]
  const car={group,bogies,lavatories:[],doorZ:[entry],free}
  let roll
  if(distant)outline(group,paint,plan)
  else{
    car.saloon=plan
    parts(group,f=>{
      shell(f,paint,plan)
      car.endDoor=motorInterior(group,f,plan,dusk)
    },dusk)
    const trailing=bogie(),power=new T.Group()
    trailing.position.z=datum-pivot
    power.position.z=datum+pivot
    roll=powerBogie(power)
    group.add(trailing,power)
    bogies.push(trailing,power)
    car.doors=entrance(group,dusk,paint,plan)
  }
  const steam=exhaust(group,datum+pivot,4.135,radius,distant?6:24)
  return {cars:[car],engines:both.map(k=>cab(group,k,roll,steam,distant,plan))}
}
