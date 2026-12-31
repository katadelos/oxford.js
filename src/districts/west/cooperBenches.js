// Taunt POX0146861 (also the earlier spread POX0081543): plain chairs
// facing each other, dark bowls, pierced trays at the wall and shallow
// pendant shades. What is on each board and the placing of tools are
// staged. Stations also locate the cutters' hands in the motion atlas.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {revolve,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {coffeePot} from '../../architecture/copperware.js'
import {china} from '../../architecture/shopVessels.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {fruitCrates,oranges,pot,pyramid,straw} from './cooperStock.js'

const scrub=material('wood','#b99568'),ash=material('wood','#caa777'),leg=material('wood','#805738')
const dark=material('wood','#583c29'),iron=material('iron','#383735'),metal=material('iron','#9e9786')
const twist=material('wood','#ac7e48'),brass=material('brass','#c19648')
const chinaWhite=reliefColour('#ebe1c3','glaze'),blue=reliefColour('#39596a','glaze')
const bowl=reliefColour('#6a3720','glaze'),cream=material('paint','#efe1bb')
const {sin,cos}=Math,range=48,half=pi/2

export function bench(f,w,d,h){
  const n=Math.ceil(d/.207)
  for(let i=0;i<n;i++)f.box(0,h-.024,d*((i+.5)/n-.5),w,.048,d/n-.002,i%2?ash:scrub)
  const x=w/2-.211,z=d/2-.101
  for(const k of sides){
    f.box(0,h-.099,k*z,w-.191,.106,.047,leg)
    f.box(k*x,.272,0,.054,.069,d-.166,leg)
    f.box(k*x,h-.094,0,.105,.096,d-.127,scrub)
    for(const j of sides){
      f.box(x*k,(h-.048)/2,z*j,.093,h-.048,.093,leg)
      f.box(x*k,.056,z*j,.101,.112,.101,iron)
      f.beam(k*x,.315,j*z,k*(x-.358),h-.136,j*z,.047,leg)
      for(const y of [.269,h-.095])f.cyl(k*x,y,j*(z+.048),.014,.014,.009,iron,8,0,half)
    }
  }
  f.box(0,.278,0,w-.246,.069,.074,leg)
  for(const k of sides)f.box(k*(x+.048),.281,0,.025,.145,.052,dark)
}

function chair(f){
  // Rungs, rake and taper following the empty chair at the end of
  // the front table. Leave the heels clear of the bottom stretcher.
  for(const k of sides){
    const u=.181*k
    for(const j of sides)f.beam(k*.202,.012,j*.191,u,.428,j*.153,.037,dark)
    f.box(u,.394,0,.042,.055,.361,dark)
    f.beam(u,.412,-.148,u,.927,-.219,.037,dark)
    f.cyl(u,.172,0,.014,.014,.362,leg,9,0,half)
    f.cyl(0,.211,k*.17,.014,.014,.388,dark,9,half)
    f.box(0,.394,k*.152,.359,.053,.046,dark)
    f.box(0,.435,.096*k,.416,.03,.191,leg)
  }
  for(const h of [.638,.735,.862]){
    const d=-.148-(h-.412)*.138
    f.box(0,h,d,.362,h>.8?.087:.036,.022,leg,0,0,-.139)
    for(const k of sides)f.cyl(.181*k,h,d+.018,.006,.005,.006,scrub,8,0,half)
  }
}

function basin(p,x,y,z,r){
  const f=placed(p,0,0,0,y)
  revolve(f,bowl,[[0,.63*r],[.012,.68*r],[.089,.975*r],[.108,r],[.118,r+.004],
    [.12,r-.01],[.089,.899*r],[.024,.61*r]],{x,z,steps:20,caps:true,creases:[4,5],range})
  revolve(f,chinaWhite,[[.084,.975*r],[.09,.992*r]],{x,z,steps:20,range})
}

function cutFruit(f,x,y,z){
  f.cyl(x,y+.021,z,.044,.026,.042,'#ed8c0d',16)
  f.cyl(x,y+.043,z,.041,.041,.003,'#ffe3ab',20)
  for(let i=0;i<10;i++){
    const a=i*pi/5
    f.box(x+.023*sin(a),y+.045,z+.023*cos(a),.009,.002,.026,'#ffac24',a)
  }
  f.cyl(x,y+.045,z,.005,.005,.002,'#f8e6ae',9)
}

function cutting(g,index){
  g.box(0,.014,0,.449,.028,.293,scrub)
  for(const k of sides)g.box(.212*k,.015,0,.023,.029,.294,ash)
  for(let i=0;i<7;i++)g.box(-.095,.028,-.081+.019*i,.16,.002,.003,'#986438',.047*i)
  cutFruit(g,0,.028,0)
  // The slivers have pith on the inside and curl up where the skin
  // is still attached. They lie just beyond the downward knife stroke.
  for(let i=0;i<3+index%6;i++){
    const p=placed(g,.109+i*.01,-.076+i*.021,.43*i,.034)
    const path=samples(6,t=>[.074*(t-.5),.008*sin(t*pi),.019*sin(5*t)])
    for(const k of sides)sweep(p,reliefColour(k<0?'#f8d992':'#e47711'),path,
      [[-.002,0],[-.002,k*.0025],[.002,k*.0025],[.002,0]],{range,up:[0,1,0],closed:true})
  }
  if(index%2){
    g.box(-.316,.013,.041,.03,.022,.126,dark,.23)
    g.box(-.344,.012,-.079,.045,.005,.122,metal,.23)
    for(const z of [.006,.059])g.ball(-.315,.024,z,.004,.003,.004,brass)
  }
}

function tying(g,index){
  pot(g,0,0,0)
  for(let j=1;j<=1+index%3;j++)pot(g,j*.128,0,.031,j!==3||index%2===0)
  // Waxed rounds under a small weight and a reel on a standing peg.
  g.cyl(-.186,.014,0,.079,.079,.028,cream,16)
  g.cyl(-.194,.043,0,.028,.036,.032,brass,9)
  for(const h of [.007,.131])g.cyl(-.334,h,-.065,.059,.059,.014,dark,14)
  g.cyl(-.334,.071,-.065,.043,.047,.118,'#dbbb83',16)
  g.cyl(-.334,.148,-.065,.012,.011,.024,leg,8)
  for(let i=0;i<10;i++)g.cyl(-.334,.021+.01*i,-.065,.047,.048,.003,'#bd9b64',16)
  g.beam(-.306,.096,-.041,-.043,.112,.024,.003,'#d3b07a')
}

function meal(g,i){
  revolve(g,chinaWhite,[[0,.071],[.006,.073],[.013,.107],[.022,.118],[.026,.119],[.027,.112],[.011,.084]],
    {steps:24,caps:true,creases:[4],range})
  revolve(g,blue,[[.024,.104],[.025,.109]],{steps:24,range})
  for(const k of sides){
    g.box(k*.156,.007,0,.016,.009,.151,dark,.07*k)
    g.box(k*.161,.008,.093,k>0?.026:.013,.005,.096,metal,.07*k)
  }
  if(i%3!==2){
    for(const k of sides){
      g.box(.012,.036+k*.01,0,.132,.016,.095,'#b26c31',.22*k)
      g.box(.012,.038+k*.01,0,.123,.017,.089,'#edce8e',.22*k)
    }
    g.box(.014,.036,0,.123,.004,.084,'#bd5c13',-.03)
  }
  g.box(-.264,.006,.016,.146,.012,.179,cream,-.084)
}

export function workTable(f,{kind,w,d,x}){
  const cuttingRoom=kind==='cut',dining=kind==='meal',height=kind==='tie'?.88:.78
  bench(f,w,.94,height)
  const fruit=[]
  for(const k of sides){
    const seats=dining?[-1.98,-1.07,-.16,.75,1.66]:[-1.53,-.51,.51,1.53]
    for(const [i,u] of seats.entries()){
      const yaw=k>0?pi:0
      if(kind!=='tie')chair(face(f,u,k*.74,yaw))
      const g=placed(f,u,k*(kind==='tie'?.26:.29),yaw,height)
      const batch=i+(x<0?0:x>0?5:3)+(k>0?2:0)+(d>4?3:0)
      if(cuttingRoom){
        cutting(g,batch)
        for(let j=0;j<batch%4;j++)
          fruit.push({x:u+.287*k,y:height+.038,z:k*(.205+.084*j)})
      }else if(dining)meal(g,batch)
      else if(!(x>4&&d>4&&u===.51))tying(g,batch)
    }
  }
  if(cuttingRoom){
    for(const x of [-1.006,0,1.006]){
      basin(f,x,height,0,.142)
      for(let i=0;i<6;i++)fruit.push({x:x+.077*sin(i*pi/3),y:height+.088,z:.077*cos(i*pi/3)})
      fruit.push({x,y:height+.11,z:0})
    }
    oranges(f,fruit)
  }
  if(dining){
    coffeePot(f,.26,height,0,.28,.21)
    china(f,-.64,height,0,2,.64)
    pot(f,1.27,height,0,false)
    for(const x of [-1.4,.89])f.box(x,height+.043,0,.092,.086,.142,ash)
  }
}

// The low, dark tubs at the foot of Taunt's plate have a rolled
// edge. Leave one empty so the feet and the turn of the rim show.
export function fruitTubs(f){
  for(const k of [-1,0,1]){
    const g=face(f,k*.592,k?.056:-.094)
    revolve(g,reliefColour('#503d30','glaze'),[[0,.166],[.023,.182],[.29,.252],[.314,.269],
      [.326,.266],[.331,.243],[.31,.239],[.042,.159],[.031,.155]],
      {steps:32,range,caps:true,creases:[1,4,5]})
    if(k===1)continue
    const fruit=[]
    for(const [n,r,y] of [[13,.186,.26],[7,.101,.277],[1,0,.274],[10,.14,.319],[4,.063,.335]]){
      if(y>.3&&!k)break
      for(let i=0;i<n;i++)fruit.push({x:r*sin(i*2*pi/n),y,z:r*cos(i*2*pi/n)})
    }
    oranges(g,fruit)
  }
}

export function sieving(f,w,l){
  bench(f,w,l,.86)
  const back=-l/2+.011
  f.box(0,1.824,back+.137,1.48,.036,.309,dark)
  for(const k of sides){
    f.box(k*.528,1.669,back,.027,.316,.029,iron)
    f.beam(k*.528,1.546,back,k*.528,1.799,back+.253,.019,iron)
    basin(f,k*.433,1.842,back+.145,.127)
  }
  for(let i=0;i<4;i++)f.box(.073,1.857+.03*i,back+.152,.355,.028,.244,scrub,.028*i)
  for(const x of [-.955,0,.955]){
    basin(f,x,.86,.023,.221)
    const g=placed(f,x,.059,0,.978)
    revolve(g,reliefColour(scrub),[[0,.171],[.009,.172],[.081,.175],[.082,.164],[0,.161]],
      {steps:30,range})
    for(let i=-18;i<=18;i++){
      const t=i*.0086,b=Math.sqrt(.162**2-t*t)
      g.box(t,.011,0,.0016,.002,2*b,metal)
      g.box(0,.009,t,2*b,.002,.0016,metal)
    }
    for(let i=0;i<25;i++)g.ball(.076*sin(2*i),.015,.11*cos(.73*i),.004,.003,.008,'#e2bd77')
    g.box(.17,.104,.033,.316,.017,.039,leg,-.24)
    g.cyl(.026,.091,0,.056,.052,.028,scrub,12)
  }
  fruitCrates(f,[[-.89,0,.029],[.86,0,.027]])
}

export function packing(f,w,l){
  bench(f,w,l,.84)
  for(const k of sides){
    pyramid(f,k*1.319,.84,.192,6)
    pyramid(f,k*1.325,.84,-.119,4)
    f.box(k*.572,.881,.084,.099,.067,.049,iron,-.42)
    f.box(k*.622,.872,-.046,.029,.032,.348,leg,-.42)
  }
  for(const k of sides){
    f.box(k*.335,1.006,.014,.021,.332,.725,scrub)
    const height=k>0?.207:.332
    f.box(0,.84+height/2,.367*k+.014,.684,height,.014,scrub)
    for(const j of sides)f.box(k*.306,1.006,j*.311+.014,.044,.332,.064,leg)
  }
  for(let i=-1;i<=1;i++)pot(f,i*.142,.84,-.215)
  straw(f,0,.913,.041,.553,.552,.159)
  straw(f,1.51,.046,-.074,.878,.967,.243,true)
  // A paper docket and spare end boards behind the bench.
  f.box(.494,.844,-.297,.214,.007,.249,cream)
  tradePrint(f,'card',.494,.849,-.297,.202,.236,0,{pitch:-half})
  for(let i=0;i<4;i++)f.box(-1.08,.286,-.692+.044*i,.734,.554,.037,i%2?ash:scrub)
  // Pot boards, tools and spare wire after the right-hand wall of
  // POX0146854. The pliers hang by one handle over the nearest nail.
  f.box(.08,1.798,-1.053,2.714,.05,.431,leg)
  for(const x of [-.92,1.08]){
    f.box(x,1.619,-1.215,.051,.381,.048,iron)
    f.beam(x,1.472,-1.191,x,1.779,-.858,.032,iron)
  }
  for(let i=0;i<4;i++)f.box(-.606,1.842+.044*i,-1.054,.827,.04,.328,scrub,.024*i)
  for(const x of [.191,.744])for(const y of [1.869,1.939]){
    f.cyl(x,y,-1.047,.135,.135,.068,twist,16)
    f.cyl(x,y+.036,-1.047,.041,.041,.004,dark,12)
  }
  for(let i=0;i<2;i++){
    const x=-.391+.43*i
    f.cyl(x,1.594,-1.178,.011,.011,.184,iron,9,0,half)
    for(const k of sides){
      f.beam(x+k*.011,1.623,-1.127,x-k*.057,1.342,-1.124,.016,iron)
      f.beam(x+k*.029,1.432,-1.124,x+k*.071,1.287,-1.12,.021,dark)
    }
    f.cyl(x,1.529,-1.115,.017,.017,.026,brass,10,0,half)
  }
  straw(f,-.21,.038,.068,1.829,1.421,.148,true)
}
