import * as T from 'three'
import {placed} from '../core/placement.js'
import {bays,bogie,coachFloor,glass,moquette,parts,passageDoor} from './coach.js'
import {part,wheels,exhaust} from './engine.js'
import {gauge} from './footplate.js'

// GWR Magazine, March 1908, Oxford District Motor Services (transcribed
// by Culham Ticket Office, Lost stations and halts). Represent the cars
// with Swindon diagram R (84–99), 70 ft by 9 ft, in 1912. Numbers on
// these workings, pivot centres and saloon partitions are conjectural.
// The passenger datum puts the entrance and benches in the same frame as
// the Dean stock. The entire car rides between just two bogie pivots.
export const motorOffset=2.76,motorLength=22.32
const pi=Math.PI,both=[-1,1],offset=motorOffset,half=10.668,bogieOffset=8
const radius=.6096,axle=1.2192,crank=.2032,entry=bays[4]
const gold='#e2b968',brass='#d7a455',iron='#27272a',steel='#aaa89c',
  wood='#8c4929',oak='#b87946',cream='#f4dda8'

// GWR.org.uk/liverieschoccream.html and liveriescoach1912.html. Both
// the 1908 all-brown finish and the 1912 crimson lake carried lining.
// Represent the short Abingdon branch trials (Culham Ticket Office,
// The Abingdon Branch) with cars still awaiting their first repaint.
// Individual paint histories and soot on the white roofs are inferred.
function livery(number){
  const brown=number==='94'||number==='95'
  return {number,brown,body:brown?'#563229':'#772c32',edge:brown?'#361f19':'#53191e',
    roof:brown?(number==='94'?'#92897e':'#82796d'):'#c1bbb0'}
}

// Window groups, curved roof, droplights, headstocks and asymmetric windscreens
// after the preserved No. 93 at Coombe Junction (18 Nov 2012) and
// Staverton (16 Feb 2013), Wikimedia Commons. Ends shown in the original
// black finish. Plating, moulding curves and destination irons simplified.
function panel(f,k,z,w,{body,edge},door=false,louvre=false){
  const x=k*1.31
  f.box(x,1.604,z,.106,.904,w,body)
  f.box(x,3.102,z,.106,.302,w,body)
  for(const y of [1.207,1.763,1.824,2.021,3.208])f.box(k*1.367,y,z,.012,.011,w-.052,gold)
  for(const j of both){
    const post=z+j*(w/2-.054)
    f.box(x,2.529,post,.104,.99,.108,body)
    f.box(k*1.319,2.524,post-j*.05,.108,.977,.033,edge)
    f.box(k*1.366,2.192,post+.026*j,.011,2.01,.012,gold)
    f.box(k*1.25,2.554,post,.034,1.035,.1,wood)
  }
  f.box(x,2.505,z,.012,.903,w-.189,glass)
  f.box(k*1.248,1.612,z,.038,.889,w,wood)
  f.box(k*1.25,2.062,z,.119,.052,w,oak)
  f.box(k*1.243,3.103,z,.041,.308,w,wood)
  if(door){
    f.box(x,2.393,z,.113,.052,w-.185,body)
    f.box(k*1.409,1.944,z+.152,.08,.044,.053,brass)
    f.box(k*1.445,1.944,z+.107,.037,.035,.153,brass)
  }else if(louvre){
    for(let i=0;i<5;i++)f.box(k*1.376,3.014+i*.041,z,.043,.026,w-.16,iron)
  }else{
    f.box(k*1.37,3.092,z,.025,.159,w-.16,'#594b40')
    f.box(k*1.389,3.092,z,.015,.106,w-.226,'#977b5d')
  }
}

function saloon(f){
  for(const z of bays){
    for(const k of both){
      // Open bays with low upholstered seat backs and grab handles.
      // Benches face in pairs. The walk-over mechanism is not animated.
      f.box(.424,1.394,z+k*.573,1.575,.29,.304,wood)
      f.box(.424,1.583,z+k*.566,1.603,.157,.459,moquette)
      f.box(.424,1.954,z+k*.735,1.61,.689,.116,moquette,0,0,k*.106)
      f.box(.424,2.307,z+k*.777,1.65,.058,.143,wood)
      f.box(-.399,1.721,z+k*.615,.052,.835,.229,oak)
      f.cyl(-.392,2.226,z+k*.715,.023,.023,.279,brass,8)
      f.beam(-.392,2.357,z+k*.714,-.218,2.329,z+k*.782,.044,brass)
      f.box(k*1.194,3.223,z,.108,.216,.098,oak)
      f.beam(k*1.207,3.128,z,k*1.003,3.399,z,.07,wood)
      f.beam(k*1.202,3.308,z,k*.469,3.593,z,.064,oak)
    }
    f.cyl(.12,3.54,z,.065,.065,.245,brass,12)
    f.cyl(.12,3.464,z,.16,.171,.058,brass,12)
    f.ball(.12,3.377,z,.154,.112,.154,{gas:'#ffe7af'})
  }
  f.box(-.635,1.186,.49,1.136,.012,14.75,'#734733')
  for(const z of [-6.95,7.961]){
    f.box(.416,2.242,z,1.686,2.125,.078,wood)
    f.box(-1.222,2.242,z,.083,2.125,.078,wood)
    f.box(-.816,3.241,z,.779,.173,.078,wood)
    for(let i=-5;i<=5;i++){
      const x=i*.224,h=.342-.148*x*x
      f.box(x,3.29+h/2,z,.225,h,.072,wood)
    }
    for(const x of [.055,.803]){
      f.box(x,2.491,z,.631,1.063,.089,oak)
      f.box(x,2.478,z,.569,.997,.092,glass)
    }
  }
  // The branch car has room for parcels behind the saloon.
  f.box(.442,1.546,8.456,1.511,.735,.705,wood)
  for(const z of [8.176,8.729])f.box(.442,1.918,z,1.551,.041,.041,brass)
  for(let i=0;i<3;i++){
    f.box(.39,2.045+i*.21,8.466,.949-i*.127,.204,.452,i===1?'#542f23':'#a67952')
    for(const j of both)f.box(.39+j*.207,2.045+i*.21,8.466,.042,.211,.46,wood)
  }
}

function side(f,k,paint){
  // Cab doors, vestibule, saloon toplights and louvres over coal bunker.
  const panels=[-10.668,-9.69,-8.76,-7.85,-6.81,-5.76,-4.77,-3.73,entry-offset-.765,
    entry-offset+.765,-.1,.94,1.96,2.99,4.01,5.025,5.96,6.78,7.69,8.56,9.65,10.668]
  for(let i=1;i<panels.length;i++){
    if(i===9)continue
    const z=offset+(panels[i-1]+panels[i])/2
    panel(f,k,z,panels[i]-panels[i-1],paint,i===1||i===16||i===17||i===21,i>17)
  }
  for(const z of [entry,-7.398,12.886]){
    const halfWidth=z===entry?.815:.434
    for(const j of both){
      f.box(k*1.431,1.721,z+j*halfWidth,.03,z===entry?1.43:.492,.03,brass)
      for(const y of [1.489,1.955])f.box(k*1.389,y,z+j*halfWidth,.091,.039,.039,brass)
    }
    f.box(k*1.404,.901,z,.312,.071,2*halfWidth,iron)
    f.box(k*1.357,.617,z,.291,.06,2*halfWidth,iron)
  }
  const yaw=k*pi/2,{number,brown,body}=paint
  for(const z of [-5.545,10.885])f.sign(number,1.383*k,1.927,z,.495,.186,body,gold,yaw)
  // R. Spratt, gwrcoaches.org.uk/Liveries.shtml, S3 at Swindon and
  // R5 at Newton Abbot. Adapt the paired and single initials to the
  // motor's panelling. The Garter and flanking shields are abbreviated.
  for(const z of brown?[2.15,4.21]:[3.18])f.sign('G  W  R',1.381*k,1.925,z,.823,.174,body,gold,yaw)
  f.cyl(k*1.376,1.493,3.18,.191,.191,.019,gold,24,pi/2)
  f.cyl(k*1.388,1.493,3.18,.159,.159,.019,body,24,pi/2)
  f.cyl(k*1.4,1.493,3.18,.11,.11,.019,'#996233',24,pi/2)
  for(const z of [2.15,4.21]){
    f.box(k*1.376,1.519,z,.022,.151,.175,gold)
    f.ball(k*1.376,1.449,z,.013,.084,.088,gold)
    f.box(k*1.391,1.509,z,.008,.125,.137,body)
    f.box(k*1.396,1.509,z,.008,.125,.024,gold)
    f.box(k*1.396,1.526,z,.008,.024,.137,gold)
  }
}

function shell(f,paint){
  const {number,edge,roof}=paint
  f.box(0,1.071,offset,2.592,.196,half*2,iron)
  f.box(0,1.172,offset,2.553,.016,half*2,oak)
  for(const k of both){
    side(f,k,paint)
    f.box(k*1.292,.985,offset,.097,.23,half*2,iron)
    f.box(k*1.318,3.248,offset,.115,.076,half*2+.047,edge)
    f.cyl(k*.538,.582,offset,.257,.257,5.051,iron,16,0,pi/2)
    f.box(k*1.107,.456,offset,.071,.075,6.031,iron)
    for(const j of both){
      f.beam(k*1.107,.456,offset+j*3,k*1.107,.938,offset+j*6.15,.064,iron)
      f.box(k*1.107,.711,offset+j*3,.07,.51,.07,iron)
      if(k===1)f.box(0,.926,offset+j*half,2.583,.322,.094,iron)
      f.cyl(.879*k,.972,offset+j*(half+.19),.111,.111,.381,iron,12,0,pi/2)
      f.ball(.879*k,.972,offset+j*(half+.422),.259,.179,.064,iron)
    }
  }
  // Shallow elliptical roof rolled down to the cantrail.
  for(let i=-8;i<=8;i++){
    const x=.163*i,y=3.728-.25*x*x,angle=-Math.atan(.5*x)
    const w=.166/Math.cos(angle)
    f.box(x,y,offset,w,.079,2*half+.085,roof,0,angle)
    f.box(x,y-.073,offset,w,.068,2*half-.066,cream,0,angle)
    for(const j of both){
      f.box(x,(y+3.18)/2,offset+j*(half-.035),.164,y-3.18,.074,iron)
      f.box(x,y,offset+j*(half+.021),w,.101,.058,iron,0,angle)
      f.box(x,y-.104,offset+j*(half+.005),w,.012,.011,gold,0,angle)
    }
  }
  for(const z of bays){
    f.cyl(.111,3.781,z,.077,.077,.138,iron,12)
    f.cyl(.111,3.855,z,.133,.133,.034,iron,12)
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
  f.beam(-.423,1.726,.051,-.314,.649,.217,.071,iron)
  f.beam(-.314,.649,.217,-.438,.46,.05,.072,iron)
  f.box(0,.914,.12,.131,.132,.263,iron)
  f.box(0,.695,.208,.063,.387,.055,iron)
  // Trailing warning gong and manual wiper, Didcot Railmotor Project,
  // Fascinating Features, Warning Gongs and Windscreen Wipers.
  if(!power)f.cyl(-.868,3.328,.061,.143,.143,.133,brass,16,0,pi/2)
  f.beam(-.215,3.171,.018,-.132,2.504,.026,.023,iron)
  f.beam(-.174,2.832,.026,-.031,2.343,.033,.026,iron)
  f.box(0,1.845,.119,.158,.206,.185,'#772c32')
  f.cyl(0,1.845,.219,.075,.075,.026,brass,16,0,pi/2)
}

// A. H. Nash, GWR Mechanics' Institution paper 79 (1906), pp. 242–46,
// 249. The vertical boiler is the pivot. Outside cylinders have a 16 in
// stroke one inch below axle centres, on an eight-foot wheelbase. The
// 4 ft wheels follow the Didcot reconstruction (The New Power Bogie).
function powerBogie(group){
  part(group,f=>{
    f.cyl(0,2.198,0,.637,.637,2.436,iron,32)
    f.cyl(0,3.462,0,.291,.641,.236,iron,32)
    f.cyl(0,3.793,0,.164,.156,.567,iron,24)
    f.cyl(0,4.071,0,.21,.165,.067,iron,24)
    f.cyl(0,4.113,0,.212,.212,.021,iron,24)
    for(const y of [1.264,2.073,2.889,3.252])f.cyl(0,y,0,.649,.649,.061,steel,32)
    f.box(0,1.313,-.651,.381,.23,.059,iron)
    f.box(0,1.282,-.689,.333,.063,.023,{gas:'#d95b21'})
    f.box(0,1.214,-.739,.548,.048,.144,'#564945')
    gauge(f,.266,2.648,.122,200,161,-.746)
    gauge(f,.266,2.389,.095,30,21,-.746)
    f.cyl(0,2.909,-.677,.081,.081,.164,brass,16,0,pi/2)
    f.beam(0,2.909,-.765,-.433,2.637,-.762,.065,'#af3726')
    for(const k of both){
      f.cyl(k*.407,2.239,-.552,.028,.028,1.405,'#c6824c',12)
      for(const y of [1.719,2.218,2.506,2.926]){
        f.cyl(k*.407,y,-.617,.052,.052,.174,brass,12,0,pi/2)
        f.box(k*.407,y,-.716,.154,.026,.022,steel,0,k*.38)
      }
      const x=k*1.007
      f.box(k*.551,.674,0,.094,.581,4.756,iron)
      f.cyl(x,.5842,2.01,.222,.222,.603,iron,16,0,pi/2)
      f.box(x,.823,2.01,.445,.265,.592,iron)
      for(const j of both){
        f.cyl(x,.5842,2.01+j*.31,.196,.196,.049,'#555151',16,0,pi/2)
        f.box(x,.5842+j*.111,1.148,.113,.036,1.073,steel)
        f.box(k*1.243,.821,.375*j,.093,.331,.104,iron)
        f.beam(k*1.243,.677,.375*j,k*1.244,.464,.427*j,.084,iron)
      }
    }
  })
  const axles=both.map(k=>{
    const a=part(group,f=>wheels(f,radius,crank))
    a.position.set(0,radius,k*axle)
    return a
  })
  const rods=both.map(k=>{
    const coupling=part(group,f=>{
      f.box(k*.914,0,0,.068,.077,2*axle,steel)
      for(const z of [-axle,axle])f.cyl(k*.908,0,z,.097,.097,.167,iron,12,pi/2)
    })
    const length=2.267
    const rod=part(group,f=>{
      f.box(k*1.031,0,length/2,.072,.102,length,steel)
      f.cyl(k*1.032,0,0,.114,.114,.101,steel,12,pi/2)
    })
    const crosshead=part(group,f=>{
      f.box(k*1.031,0,0,.169,.201,.173,iron)
      f.cyl(k*1.012,0,.447,.032,.032,.89,steel,12,0,pi/2)
    })
    // Simplified return crank and eccentric rod of the Walschaerts gear.
    const eccentric=part(group,f=>{
      f.box(k*1.142,0,.689,.049,.046,1.378,steel)
      f.cyl(k*1.136,0,0,.063,.063,.071,iron,12,pi/2)
    })
    return angle=>{
      const a=angle+(k>0?0:pi/2)
      const y=radius+crank*Math.cos(a),z=crank*Math.sin(a)
      const dy=.5842-y
      coupling.position.set(0,y,z)
      rod.position.set(0,y,z-axle)
      rod.rotation.x=-Math.asin(dy/length)
      crosshead.position.set(0,.5842,z-axle+Math.sqrt(length*length-dy*dy))
      eccentric.position.set(0,radius-.112*Math.sin(a),.112*Math.cos(a)-axle)
      eccentric.rotation.x=-Math.asin((.821-eccentric.position.y)/1.378)
    }
  })
  return distance=>{
    for(const wheel of axles)wheel.rotation.x=distance/radius
    for(const roll of rods)roll(distance/radius)
  }
}

function desk(f,power){
  f.box(0,1.984,-.181,2.369,.067,.179,wood)
  for(const k of both){
    f.box(k*.605,1.61,-.108,1.19,.67,.048,oak)
    f.box(k*.587,1.638,-.149,1.111,.535,.041,wood)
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
  f.sign('1 START   2 STOP   3 RELEASE',.32,3.235,-.123,.674,.126,iron,gold,pi)
  if(power){
    f.box(.636,1.596,-4.143,1.216,.826,.659,iron)
    for(let i=-4;i<=4;i++)f.ball(.62+i*.134,2.007,-4.143,.105,.177+.049*Math.sin(i*2.43),.244,'#282525')
    f.cyl(.16,3.977,-2.069,.028,.028,.489,brass,12)
    f.cyl(.16,4.196,-2.069,.051,.051,.108,brass,12)
  }
}

function cab(group,sign,roll,steam,distant){
  const frame=new T.Group(),power=sign===1
  frame.position.z=offset+sign*half
  if(!power)frame.rotation.y=pi
  group.add(frame)
  const lens=new T.MeshBasicMaterial()
  if(!distant)part(frame,f=>{
    desk(f,power)
    f.cyl(0,1.845,.241,.061,.061,.021,{fabric:lens,tint:'#ffffff'},16,0,pi/2)
  })
  function update(distance,speed,dt,leading){
    lens.color.set(leading?'#ffeabb':'#fa3625')
    if(!power)return
    roll?.(distance)
    steam(distance,speed,dt)
  }
  function free(x,z){
    if(Math.abs(x)>1.042||z>-.507)return false
    if(!power)return z>-.773
    if(z< -4.38||z< -3.651&&x>-.246)return false
    return Math.hypot(x,z+half-bogieOffset)>.92
  }
  return {group:frame,integral:true,sign,offset:frame.position.z,length:0,exhaustStride:radius*pi/2,
    cab:{x:power?-.75:.604,z:power?-1.067:-.611,floor:coachFloor,free},update}
}

function entrance(group,dusk,paint){
  const doors=[]
  for(const k of both)for(const j of both){
    const hinge=new T.Group()
    hinge.position.set(k*1.362,0,entry+j*.765)
    group.add(hinge)
    parts(hinge,f=>panel(placed(f,-k*1.362,0,0,0),k,-j*.3825,.759,paint,true),dusk)
    doors.push({hinge,k,j})
  }
  return (t,side)=>{
    for(const {hinge,k,j} of doors)hinge.rotation.y=k===side?-k*j*t*1.751:0
  }
}

function free(x,z,open,lavOpen,side){
  if(z< -6.744||z>7.579)return false
  if(Math.abs(x)>1.045)return open&&x*side>0&&x*side<=1.7&&Math.abs(z-entry)<.441
  return x<=-.557||bays.some(bay=>Math.abs(z-bay)<.232)
}

function outline(group,{body,roof}){
  part(group,f=>{
    f.box(0,2.18,offset,2.703,2.203,half*2,body)
    f.box(0,1.01,offset,2.616,.257,half*2,iron)
    f.box(0,3.594,offset,1.649,.306,half*2,roof)
    f.cyl(0,3.843,offset+bogieOffset,.207,.207,.552,iron,12)
    for(const k of both){
      f.box(.996*k,3.428,offset,.91,.179,half*2,roof,0,-k*.477)
      f.box(k*1.361,1.802,offset,.021,.036,2*half,gold)
      for(let i=-10;i<=10;i++)f.box(k*1.36,2.543,offset+i,.032,.962,.828,'#393835')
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
  const paint=livery(String(number))
  const group=new T.Group(),bogies=[]
  const car={group,offset,length:motorLength,bogieOffset,bogies,lavatories:[],doorZ:[entry],free}
  let roll
  if(distant)outline(group,paint)
  else{
    parts(group,f=>{
      shell(f,paint)
      saloon(f)
    },dusk)
    const trailing=bogie(),power=new T.Group()
    trailing.position.z=offset-bogieOffset
    power.position.z=offset+bogieOffset
    roll=powerBogie(power)
    group.add(trailing,power)
    bogies.push(trailing,power)
    car.doors=entrance(group,dusk,paint)
    const rear=passageDoor(group,-6.95,true,dusk),front=passageDoor(group,7.961,true,dusk)
    car.endDoor=(amount,side)=>(side<0?rear:front)(amount)
  }
  const steam=exhaust(group,offset+bogieOffset,4.135,radius,distant?6:24)
  return {cars:[car],engines:both.map(k=>cab(group,k,roll,steam,distant))}
}
