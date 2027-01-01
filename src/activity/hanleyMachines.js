// Moving ironwork for Kinder's tower. The crank, connecting rod and
// crosshead share one throw and period. Machine sizes, drives, speeds
// and the order of work are a reconstruction for the 1914 buildings.
import * as T from 'three'
import {part} from '../rail/engine.js'
import {heightAt} from '../landscape/terrain.js'
import {world} from '../survey/southRoads.js'
import {floors,towerPoint,towerBearing} from '../survey/hanleyTower.js'
import {spindle,stroke,rod,mashX,tunRadius,copperX,coolerOrigin,coolerPoint,coolerFloor,coolerBearing} from '../survey/cityBrewery.js'

const pi=Math.PI,half=pi/2,iron='#3a3934',steel='#948c7e',green='#2c5046',red='#93382b',brass='#c39750'
const sides=[-1,1],shaft=[1,0,0],vertical=[0,1,0]
function axle(f,x,r,w,c){
  f.cyl(x,0,0,r,r,w,c,32,half)
}

function engine(f){
  // The journals stop at the webs, leaving the con-rod free between them.
  for(const k of sides){
    axle(f,k*.65,.076,1.06,steel)
    f.box(k*.124,.076,0,.069,.646,.178,green)
    f.cyl(k*.124,stroke,0,.102,.102,.069,green,20,half)
    f.cyl(k*.124,-.165,0,.166,.166,.091,green,24,half)
    axle(f,k*.124,.138,.092,green)
  }
  f.cyl(0,stroke,0,.054,.054,.337,steel,24,half)
  // The small eccentric is keyed to the near journal. Its strap
  // turns with the pump rod while the sheave turns with the crank.
  f.cyl(-.785,.078,0,.137,.137,.073,green,36,half)
  f.cyl(-.836,.078,0,.098,.098,.024,brass,36,half)
  axle(f,-.855,.062,.051,steel)
  axle(f,1.08,.346,.182,iron)
  axle(f,1.116,.126,.196,brass)
  for(let j=0;j<3;j++)f.box(1.08,0,0,.189,.032,.651,red,0,0,j*pi/3)
  // The near flywheel is built in two halves with paired joint flanges.
  const x=-1.07,r=1.025,n=64
  for(let j=0;j<n;j++){
    const a=2*pi*j/n,y=r*Math.cos(a),z=r*Math.sin(a)
    f.box(x,y,z,.163,.104,2*(r+.052)*Math.tan(pi/n),iron,0,0,a)
    for(const k of sides)f.box(x+k*.083,y,z,.008,.046,.104,red,0,0,a)
    if(j%8===4){
      f.box(x,.51*y,.51*z,.105,.99,.092,green,0,0,a)
      f.box(x,.287*y,.287*z,.128,.181,.127,green,0,0,a)
      f.box(x,.918*y,.918*z,.131,.093,.162,green,0,0,a)
      for(const k of sides){
        f.box(x+.053*k,.564*y,.564*z,.007,.629,.022,brass,0,0,a)
        for(const t of [-.048,.048]){
          const v=.928*y-t*Math.sin(a),u=.928*z+t*Math.cos(a)
          f.cyl(x+k*.075,v,u,.022,.022,.034,brass,6,half)
        }
      }
      f.cyl(x-.146,.16*y,.16*z,.024,.024,.053,steel,6,half)
    }
  }
  for(const k of sides){
    f.box(x,0,k*.967,.184,.198,.108,green)
    for(const j of sides)f.cyl(x-.101,j*.062,k*.967,.023,.023,.029,steel,6,half)
  }
  axle(f,x,.213,.22,green)
  axle(f,x-.105,.201,.035,iron)
  axle(f,x-.119,.137,.044,brass)
  axle(f,x-.151,.067,.031,steel)
}
function connectingRod(f){
  f.box(0,0,rod/2,.065,.085,rod,steel)
  for(const z of [0,rod]){
    f.cyl(0,0,z,.088,.088,.133,steel,20,half)
    f.cyl(0,0,z,.061,.061,.145,brass,24,half)
    f.box(0,0,z?z-.116:.116,.101,.159,.048,iron)
    for(const k of sides)f.cyl(0,k*.083,z?z-.116:.116,.017,.017,.024,brass,6)
    for(const k of sides){
      f.cyl(k*.078,0,z,.047,.047,.02,steel,18,half)
      f.cyl(k*.092,0,z,.029,.029,.016,iron,6,half)
    }
    f.box(0,0,z?z-.175:.175,.097,.123,.044,brass)
  }
}

const pumpRod=1.27
function pumpStrap(f){
  for(let i=0;i<36;i++){
    const a=pi*i/18
    f.box(0,.148*Math.cos(a),.148*Math.sin(a),.082,.022,.028,brass,0,0,a)
  }
  for(const k of sides){
    f.box(0,k*.163,0,.094,.05,.057,green)
    f.cyl(0,k*.166,0,.016,.016,.102,steel,6,0,half)
  }
  f.cyl(0,0,(pumpRod+.145)/2,.023,.035,pumpRod-.145,steel,20,0,half)
  f.cyl(0,0,.18,.059,.059,.034,green,20,0,half)
  f.cyl(0,0,pumpRod,.06,.06,.084,green,24,half)
}
function pumpSlide(f){
  f.cyl(0,0,.427,.032,.032,.857,steel,18,0,half)
  f.cyl(0,0,0,.027,.027,.161,brass,16,half)
  for(const k of sides){
    f.box(k*.056,0,.04,.025,.081,.164,steel)
    f.cyl(k*.077,0,0,.016,.016,.024,iron,6,half)
  }
  f.cyl(0,0,.111,.072,.072,.048,brass,6,0,half)
}
function governor(f){
  f.cyl(0,.318,0,.015,.015,.637,steel,20)
  for(const [h,r,l,c] of [[.112,.09,.04,green],[.138,.057,.018,brass],
    [.255,.042,.089,iron],[.295,.054,.021,brass],[.615,.038,.044,brass],[.643,.021,.025,steel]])
    f.cyl(0,h,0,r,r,l,c,20)
  f.ball(0,.665,0,.027,.027,.027,brass)
  for(const k of sides){
    const x=k*.229
    f.beam(k*.019,.614,0,x,.286,0,.021,green)
    f.beam(k*.031,.28,0,k*.144,.417,0,.018,steel)
    f.ball(x,.286,0,.065,.065,.065,brass)
    for(const [u,y] of [[.021,.613],[.144,.417],[.031,.28]]){
      f.cyl(k*u,y,0,.019,.019,.051,brass,16,0,half)
      f.cyl(k*u,y,0,.01,.01,.064,iron,6,0,half)
    }
  }
}
function crosshead(f){
  for(const k of sides)f.box(k*.113,0,0,.064,.146,.278,green)
  f.cyl(0,0,0,.046,.046,.326,steel,20,half)
  f.box(0,0,.127,.255,.152,.056,green)
  f.cyl(0,0,.738,.05,.05,1.19,steel,24,0,half)
}
function roller(f,k){
  axle(f,0,.166,1.42,steel)
  axle(f,0,.045,2.16,iron)
  for(let j=0;j<28;j++){
    const a=j*pi/14
    f.box(0,.164*Math.cos(a),.164*Math.sin(a),1.403,.014,.022,iron,0,0,a)
    // Interleave the teeth across the nip.
    const t=a+(k>0?pi/28:0)
    f.box(-1,.168*Math.cos(t),.168*Math.sin(t),.078,.039,.016,brass,0,0,t)
  }
  axle(f,-1,.153,.076,green)
  axle(f,-1.058,.067,.06,brass)
  if(k<0){
    axle(f,1.107,.205,.148,iron)
    axle(f,1.18,.071,.045,brass)
    f.box(1.184,0,0,.015,.034,.393,red)
  }
}
function rakes(f){
  f.cyl(0,0,0,.057,.057,1.15,steel,20)
  f.cyl(0,.318,0,.135,.135,.162,brass,20)
  for(const k of sides){
    f.box(k*(tunRadius-.19)/2,.317,0,tunRadius-.19,.094,.102,green)
    for(let i=0;i<10;i++){
      const x=k*(.256+i*.219)
      f.box(x,.271,0,.089,.164,.136,brass)
      f.cyl(x,-.096,0,.02,.02,.668,steel,10)
      f.box(x,-.209,0,.178,.313,.044,'#966640',k*.54)
    }
  }
}
export function hanleyMachines(){
  const result=[],datum=heightAt(...world(...towerPoint(0,0)))
  const add=(name,draw,x,y,z,axis,rpm,start,end,linkage)=>{
    const [a,b]=towerPoint(spindle[0]+x,spindle[1]+z)
    const mesh=part(new T.Group(),draw)
    result.push({name:'hanley '+name,mesh,at:[a,datum+y,b],
      yaw:-towerBearing,axis,rpm,start,end,linkage})
  }
  for(const [name,draw,type] of [['engine',engine],['connecting rod',connectingRod,'rod'],['crosshead',crosshead,'slider']])
    add(name,draw,0,floors[0]+1.23,0,shaft,42,360,1020,type&&{throw:stroke,length:rod,part:type})
  for(const [name,draw,type] of [['pump eccentric strap',pumpStrap,'rod'],['pump slide',pumpSlide,'slider']])
    add(name,draw,-.785,floors[0]+1.23,0,shaft,42,360,1020,{throw:.078,length:pumpRod,part:type})
  add('governor',governor,.412,floors[0]+1.795,2.597,vertical,126,360,1020)
  add('countershaft',f=>{
    axle(f,0,.174,.19,iron)
    axle(f,.1,.081,.075,brass)
    f.box(0,0,0,.205,.041,.326,green)
  },1.08,floors[0]+2.84,0,shaft,84,360,1020)
  for(const k of sides)add(k<0?'fast roll':'return roll',f=>roller(f,k),0,floors[3]+1.085,k*.174,shaft,-k*72,375,570)
  add('mill countershaft',f=>{
    axle(f,0,.205,.152,iron)
    axle(f,.081,.093,.037,green)
    axle(f,.102,.052,.037,brass)
    for(let i=0;i<3;i++)f.box(.082,0,0,.013,.021,.389,green,0,0,i*pi/3)
  },1.107,floors[3]+3.242,-.174,shaft,72,375,570)
  add('mash rakes',rakes,mashX-spindle[0],floors[2]+1.048,0,vertical,4,420,720)
  // Working scales cover 270 degrees. The reciprocating pump gives
  // the engine needle two small pulses per crank revolution.
  function needle(label,origin,yaw,h,x,z,r,start,end,reading,rpm,ripple){
    const cooler=origin===coolerPoint
    const base=cooler?heightAt(...world(...coolerOrigin)):datum
    const [e,s]=origin(x,z)
    const a=yaw-(cooler?coolerBearing:towerBearing)
    const at=[e+.073*Math.sin(a),base+h,s+.073*Math.cos(a)]
    const mesh=part(new T.Group(),f=>{
      f.box(0,.25*r,0,.004,.84*r,.003,iron)
      f.box(0,.66*r,0,.002,.18*r,.003,iron)
      f.cyl(0,-.145*r,0,.071*r,.071*r,.004,iron,14,0,half)
    })
    result.push({name:'hanley '+label+' gauge',mesh,at,yaw:a,axis:[0,0,1],rpm,start,end,gauge:{reading,ripple}})
  }
  needle('steam chest',towerPoint,0,floors[0]+1.97,spindle[0]-.434,spindle[1]+2.56,.118,360,1020,42,84,.54)
  const a=-1.04,b=-.81
  needle('copper',towerPoint,a,floors[1]+1.652,copperX+.61*Math.cos(a)+2.106*Math.sin(a),
    spindle[1]-.61*Math.sin(a)+2.106*Math.cos(a),.156,548,777,36,3,.147)
  needle('receiver',towerPoint,b,floors[4]+.901,2.8+.552*Math.sin(b),-8.253+.552*Math.cos(b),.118,339,1035,35,5,.19)
  needle('boiler',coolerPoint,0,coolerFloor+2.242,0,-3.68+.143,.233,336,1034,46,2,.18)
  needle('refrigerator',coolerPoint,0,coolerFloor+1.483,4,-6+.534,.091,629,856,22,11,.27)
  return result
}
