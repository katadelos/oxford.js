// Taunt HT181 for the works and Woolley pl.8 for the wheel on the
// Back Stream. The pump, gearing, two mash arms and operating speeds
// are reconstructed. Keep both wheels on the surveyed mill shaft.
import {Group} from 'three'
import {millWheelRotor} from '../architecture/millGear.js'
import {part} from '../rail/engine.js'
import {heightAt} from '../landscape/terrain.js'
import {world} from '../survey/southRoads.js'
import {ground,upper,mill,pump,copper} from '../survey/lionPlant.js'

const pi=Math.PI,tau=2*pi,both=[-1,1]
const red='#8e3931',iron='#393934',bright='#a59e88',gunmetal='#b2894e',green='#385249'
const shaft=[0,0,1],upright=[0,1,0],axle=[1,0,0]
const stroke=.26,length=1.05

// Cast in quadrants. A pair of bolts through each flange at the split.
// Both wearing faces of the rim clear the spokes.
function gear(f){
  const n=96
  for(let i=0;i<n;i++){
    const a=i*tau/n,c=Math.cos(a),s=Math.sin(a)
    f.box(c*1.124,s*1.124,0,.138,2.39*Math.tan(pi/n),.15,iron,0,a)
    f.box(c*1.216,s*1.216,0,.069,.038,.139,bright,0,a)
    if(i%12)continue
    f.beam(.1*c,.1*s,0,1.116*c,1.116*s,0,.12,red)
    for(const k of both){
      f.box(.63*c,.63*s,.062*k,.961,.16,.023,red,0,a)
      f.cyl(.986*c,.986*s,.074*k,.025,.025,.032,iron,6,0,pi/2)
      if(i%24===0){
        f.box(1.04*c-.069*k*s,1.04*s+.069*k*c,0,.103,.044,.193,red,0,a)
        if(k===1)f.beam(1.04*c-.125*s,1.04*s+.125*c,0,1.04*c+.125*s,1.04*s-.125*c,0,.031,bright)
      }
    }
  }
  for(const [r,h,col] of [[.281,.157,red],[.223,.188,iron],[.161,.195,gunmetal]])
    f.cyl(0,0,0,r,r,h,col,32,0,pi/2)
}

// Fluted rolls turn in opposite directions, drawing the grist between
// them. Leave a narrow gap between the high points of the flutes.
function roll(f,k){
  f.cyl(0,0,0,.25,.25,1.394,'#757775',48,0,pi/2)
  for(let i=0;i<48;i++){
    const a=tau*i/48
    f.box(.25*Math.cos(a),.25*Math.sin(a),0,.012,.019,1.354,bright,0,a)
  }
  for(const k of both){
    f.cyl(0,0,k*.704,.206,.206,.015,green,32,0,pi/2)
    f.box(.125,0,k*.717,.168,.023,.012,red)
  }
  // 20 and 24 teeth suit 72 and 60 rpm. The driven wheel starts
  // half a tooth round so a tooth faces a gap at every mesh.
  const n=k<0?20:24,pitch=.52*n/44
  f.cyl(0,0,1.005,.054,.054,.19,bright,20,0,pi/2)
  f.cyl(0,0,.995,.093,.093,.124,green,24,0,pi/2)
  f.cyl(0,0,1.067,.067,.067,.034,gunmetal,8,0,pi/2)
  f.box(.047,0,1.088,.024,.022,.014,iron)
  for(let i=0;i<n;i++){
    const a=tau*(i+(k>0?.5:0))/n,c=Math.cos(a),s=Math.sin(a)
    const tooth=(r,h,w,d,col)=>f.box(r*c,r*s,.996,h,w,d,col,0,a)
    tooth(pitch-.047,.053,2*(pitch-.019)*Math.tan(pi/n),.077,green)
    tooth(pitch-.011,.026,.034,.072,iron)
    tooth(pitch+.008,.015,.026,.069,bright)
    if(i%(n/4)===0){
      tooth(pitch*.5,pitch-.066,.055,.04,green)
      f.cyl((pitch-.05)*c,(pitch-.05)*s,1.038,.013,.013,.021,gunmetal,6,0,pi/2)
    }
  }
}

function crown(f){
  f.cyl(0,0,0,.268,.268,.111,green,36)
  f.cyl(0,0,0,.139,.139,.153,gunmetal,20)
  for(let i=0;i<31;i++){
    const a=tau*i/31
    f.box(.283*Math.sin(a),0,.283*Math.cos(a),.031,.101,.033,bright,a)
  }
  for(let i=0;i<6;i++){
    const a=tau*i/6
    f.cyl(.196*Math.sin(a),-.056,.196*Math.cos(a),.019,.019,.036,iron,6)
  }
}

// Fifteen teeth against thirty-one on the rake spindle. Opposed
// angular velocities give both wheels the same pitch line speed.
function pinion(f){
  f.cyl(0,0,0,.12,.12,.104,iron,30)
  for(let i=0;i<15;i++){
    const a=(i+.5)*tau/15
    f.box(.136*Math.sin(a),0,.136*Math.cos(a),.025,.098,.033,bright,a)
  }
  f.cyl(0,0,0,.078,.078,.121,gunmetal,20)
  f.box(.069,0,0,.029,.129,.019,iron)
}

// The forged teeth on opposite arms fall between one another. Each
// paddle has a twist, lifting the mash towards the centre of the tun.
function rakes(f){
  f.cyl(0,.475,0,.049,.049,1.797,bright,20)
  f.cyl(0,0,0,.143,.143,.203,green,20)
  for(const k of both){
    f.cyl(0,k*.123,0,.103,.103,.053,gunmetal,20)
    f.box(k*.754,0,0,1.328,.084,.107,green)
    f.beam(k*.133,.532,0,k*1.081,.037,0,.036,iron)
    for(let i=0;i<6;i++){
      const x=k*(.251+.194*i+(k<0?.097:0))
      f.box(x,0,0,.082,.119,.132,gunmetal)
      f.cyl(x,.076,0,.035,.035,.032,bright,6)
      f.cyl(x,-.209,0,.016,.016,.434,bright,10)
      f.box(x,-.361,0,.154,.229,.025,'#886045',k*.493)
    }
  }
}

// One throw outside the western journal. The opposed counterweight
// keeps the big end clear of the flywheel's turned running surface.
function flywheel(f){
  const n=64
  for(let i=0;i<n;i++){
    const a=i*tau/n,c=Math.cos(a),s=Math.sin(a)
    f.box(0,.789*c,.789*s,.115,.102,1.68*Math.tan(pi/n),iron,0,0,a)
    for(const k of both)f.box(k*.056,.804*c,.804*s,.012,.046,1.632*Math.tan(pi/n),bright,0,0,a)
    if(i%8===0){
      f.beam(0,.093*c,.093*s,0,.76*c,.76*s,.061,green)
      f.cyl(-.044,.686*c,.686*s,.019,.019,.042,gunmetal,6,pi/2)
    }
  }
  for(const [x,r,h,col] of [[0,.124,.128,green],[0,.163,.096,green],[0,.154,.108,gunmetal]])
    f.cyl(x,0,0,r,r,h,col,24,pi/2)
  for(let i=0;i<8;i++){
    const t=(i+.5)*pi/4,c=Math.cos(t),s=Math.sin(t)
    f.cyl(-.054,.129*c,.129*s,.017,.017,.017,bright,6,pi/2)
    // A pair of cast ribs feathers into the foot of each spoke.
    for(const k of both){
      const a=t-pi/8,y=Math.cos(a),z=Math.sin(a)
      f.beam(0,.546*y,.546*z,0,.753*y-k*.089*z,.753*z+k*.089*y,.034,green)
      f.box(k*.036,.426*y,.426*z,.018,.598,.049,green,0,0,a)
    }
  }
  f.box(-.199,.045,0,.044,.44,.107,green)
  f.cyl(-.199,-.136,0,.139,.139,.046,green,24,pi/2)
  f.cyl(-.199,stroke,0,.076,.076,.049,green,16,pi/2)
  f.cyl(-.26,stroke,0,.034,.034,.179,bright,16,pi/2)
  f.cyl(-.327,stroke,0,.046,.046,.033,gunmetal,6,pi/2)
  f.cyl(-.345,stroke,0,.023,.023,.019,iron,18,pi/2)
  f.cyl(-.344,stroke,0,.006,.006,.081,bright,10)
  for(const k of both)f.cyl(-.224,-.174,k*.068,.019,.019,.018,bright,6,pi/2)
}
function coupling(f){
  f.cyl(0,0,length/2,.029,.041,length,bright,16,0,pi/2)
  for(const [z,r] of [[0,.082],[length,.066]]){
    f.cyl(0,0,z,r,r,.053,green,18,pi/2)
    f.cyl(0,0,z,r*.668,r*.668,.069,gunmetal,18,pi/2)
    f.cyl(0,0,z,r*.403,r*.403,.089,bright,8,pi/2)
    const tail=z?length-.081:.099
    f.box(0,0,tail,.064,.133,.032,iron)
    for(const k of both){
      f.cyl(0,k*.054,tail,.008,.008,.071,bright,12,0,pi/2)
      f.cyl(0,k*.054,tail+(z?-.022:.022),.014,.014,.018,gunmetal,6,0,pi/2)
    }
  }
}
function crosshead(f){
  f.cyl(0,0,.4,.036,.036,.8,bright,18,0,pi/2)
  for(const k of both){
    f.box(k*.052,0,0,.029,.117,.15,green)
    f.box(0,k*.086,0,.138,.027,.175,gunmetal)
  }
  f.cyl(0,0,.105,.061,.061,.063,iron,8,0,pi/2)
}

// A crowned rim holds the leather in line. Stop each spoke short
// of the running face and carry the driving key into the split hub.
function sheave(f,r){
  const n=56
  for(let i=0;i<n;i++){
    const a=i*tau/n,c=Math.cos(a),s=Math.sin(a)
    f.box(0,(r-.016)*c,(r-.016)*s,.164,.024,2*r*Math.tan(pi/n),iron,0,0,a)
    for(const k of both)f.box(k*.077,(r-.026)*c,(r-.026)*s,.018,.031,2*(r-.01)*Math.tan(pi/n),green,0,0,a)
  }
  for(let i=0;i<6;i++){
    const a=i*tau/6,c=Math.cos(a),s=Math.sin(a)
    f.beam(0,.052*c,.052*s,0,(r-.018)*c,(r-.018)*s,.028,green)
  }
  f.cyl(0,0,0,.067,.067,.181,green,24,pi/2)
  f.cyl(0,0,0,.053,.053,.199,gunmetal,24,pi/2)
  f.box(0,.046,0,.214,.017,.019,iron)
}

function pointer(f){
  f.box(0,.037,0,.005,.139,.002,'#302826')
  f.box(0,.075,0,.002,.081,.003,'#302826')
  f.cyl(0,-.03,0,.009,.009,.004,'#302826',16,0,pi/2)
}

export function lionMachines(){
  const yaw=Math.atan2(34,9),x=-127.046,z=408.8,y=heightAt(...world(x,z))+1.834
  const machines=[]
  function add(name,draw,at,axis,rpm,start,end,bearing=0,linkage,gauge){
    machines.push({name:'lion '+name,mesh:part(new Group(),draw),at,yaw:bearing,axis,rpm,start,end,linkage,gauge})
  }
  add('waterwheel',f=>millWheelRotor(f,{radius:1.918,width:1.323,floats:24}),[x,y,z],shaft,-5,315,1020,yaw)
  add('pit wheel',gear,[x-4.1*Math.sin(yaw),y,z-4.1*Math.cos(yaw)],shaft,-5,315,1020,yaw)
  for(const k of both)add(k<0?'fast roll':'slow roll',f=>roll(f,k),[mill[0]+k*.26,upper+1.433,mill[1]],shaft,k<0?-72:60,330,570)
  add('rake pinion',pinion,[mill[0]+.4185,ground+3.194,mill[1]],upright,-3*31/15,360,570)
  add('mash gear',crown,[mill[0],ground+3.194,mill[1]],upright,3,360,570)
  add('mash rakes',rakes,[mill[0],ground+1.47,mill[1]],upright,3,360,570)
  for(const [name,draw,link] of [['pump flywheel',flywheel],['pump rod',coupling,'rod'],['pump slide',crosshead,'slider']]){
    add(name,draw,[pump[0]-(link ? .26 : 0),ground+1.12,pump[1]],axle,36,375,960,0,
      link&&{throw:stroke,length,part:link})
  }
  for(const [label,h,r,rpm] of [['driven pulley',1.12,.276,36],['line pulley',2.96,.138,72]])
    add(label,f=>sheave(f,r),[pump[0]+.369,ground+h,pump[1]],axle,rpm,375,960)
  // Zero is 135 degrees to the left of twelve o’clock. Let the pressure
  // rise over the first minute, then follow the two delivery strokes.
  const gauges=[
    ['pump',pump[0]-.414,ground+1.837,pump[1]+1.778,-pi/2,375,960,38,72,.74],
    ['mash thermometer',mill[0]+1.815*Math.sin(1.311),ground+1.382,mill[1]+1.815*Math.cos(1.311),1.311,342,630,51,1,.04],
    ['jacket',copper[0]+1.752,ground+2.196,copper[1]-.613,pi/2,540,760,19,3,.21],
    ['west rack',-175.016,ground+2.113,388.17,pi/2,343,949,12,6,.19],
    ['east rack',-170.284,ground+2.113,393,-pi/2,395,979,14,6,.19],
    // The two sets beside the mill race and the paired steam drums.
    ['first well',-135.89986,-4.999,407.83121,-1.239541646,278,1298,32,10,.58],
    ['second well',-134.41226,-4.999,412.15655,-1.239541646,278,1298,39,10,.55],
    ['north boiler',-191.161,-4.249,416.67,-pi/2,307,1065,47,2,.31],
    ['south boiler',-191.161,-4.249,421.43,-pi/2,240,1290,46,2,.28]
  ]
  for(const [name,e,y,s,yaw,start,end,reading,rpm,ripple] of gauges){
    const at=[e+.058*Math.sin(yaw),y,s+.058*Math.cos(yaw)]
    add(name+' gauge',pointer,at,shaft,rpm,start,end,yaw,null,{reading,ripple})
  }
  return machines
}
