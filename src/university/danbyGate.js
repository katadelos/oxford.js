import {arcade} from '../architecture/arcade.js'
import {column} from '../architecture/classical/orders.js'
import {pediment} from '../architecture/classical/portico.js'
import {jointedArch} from '../architecture/masonry/jointedStone.js'
import {repeatRelief} from '../architecture/nearby.js'
import {inscription,shield,coronet} from '../architecture/ornament/sculpture.js'
import {carving,relief,carvedLeaf} from '../architecture/ornament/relief.js'
import {ovalFrame} from '../architecture/ornament/scrollwork.js'
import {ironwork} from '../architecture/railings.js'
import {spear} from '../architecture/craft/wrought.js'
import {building} from '../architecture/building.js'
import {face,pi,sides} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {profile,runMoulding} from '../architecture/geometry/moulding.js'
import {shellNiche} from '../architecture/baroque/pediment.js'
import {site} from '../core/site.js'
import {garden,gardenBearing} from '../survey/botanicSurvey.js'
import {danvers,sovereign} from './danbyFigures.js'

// Nicholas Stone, main gateway. OS 25-inch plot 1916, Taunt POX0093714
// and POX0089521 (1901), garden elevation POX0094018 (1913). Surviving
// fabric from Google Street View SPSAr6TDS0hBmyl_8Ll4TA and bE3EgB5guG1OgfcjVtzZdg,
// August 2024. EA 1 m DSM upper decile 8.56 m, Google Earth roof plan.
const width=8.26,depth=5.18,r=1.311,spring=3.81,axis=2.794
const stone='#c9b99c',light='#dfcfb1',shadow='#b5a181'
const wall=material('weatheredAshlar',stone),dress=material('ashlar',light)
const smallRoll=profile(-.024).projection(.075).ovolo(.04,.035).fillet(.03).astragal(.014).weather(.068,.02).points
function frame(){
  const s=site(0,0,...garden(.049,-51.44-depth/2),gardenBearing+pi)
  const model=building(s,{id:'botanic/danby',period:1901,width,depth,eaves:6.42,wall,
    roof:{kind:'pitched',rise:2.23},source:'Taunt POX0093714, POX0089521 and POX0094018. EA DSM and Google Earth.',
    inferred:'Niche depths, carved portraits, heraldry, passage recesses and pre-recut inscription.'})
  return {s,model,front:model.elevation('front',s,{top:8.65})}
}
function course(f,w,y,z,section=smallRoll,returns=0){
  runMoulding(f,{path:[[-w/2,y,z],[w/2,y,z]],section,colour:light,returns:[returns,returns]})
}
function niche(f,x,base,y,top,radius,w,d){
  shellNiche(f,{x,y,z:0,radius,depth:d,base,width:w,top,colour:stone,flutes:0})
  for(const k of sides)f.box(x+k*(w/2+radius)/2,(base+y)/2,-d/2,w/2-radius,y-base,d,wall)
}
function royalBay(f,k){
  const x=k*axis,p=face(f,x,0)
  f.part(k<0?'charles-i':'charles-ii',{kind:'statue',x,y:3.74,z:-.1,width:1.08,height:2.12})
  niche(f,x,2.83,4.43,5.18,.428,1.44,.52)
  p.box(0,2.758,-.186,.932,.144,.803,dress)
  course(p,.858,2.593,.113,smallRoll,.14)
  course(p,.776,2.195,.037,profile(-.05).projection(.119).fillet(.044)
    .cymaReversa(.087,.201).astragal(.023).fillet(.121).points,.079)
  sovereign(p,k)
}
function founder(f){
  f.part('danvers',{kind:'bust',x:0,y:7.036,z:-.085,width:1.12,height:1.25})
  niche(f,0,6.51,7.206,7.74,.394,.973,.36)
  const head=Array.from({length:25},(_,i)=>{
    const a=i*pi/24
    return [-.395*Math.cos(a),7.206+.395*Math.sin(a),0]
  })
  runMoulding(f,{plane:'elevation',path:[[-.395,6.51,0],...head,[.395,6.51,0]],
    section:profile(-.089,-.01).projection(.089).fillet(.047).weather(.021,.018).fillet(.022).points,colour:light})
  danvers(f)
}
export function danbyDetail(part){
  const {front}=frame()
  if(part==='danvers')founder(front)
  else royalBay(front,part==='charles-i'?-1:1)
}

// Raised vermiculation. Carry the cut across the whole face of each
// rough drum, returning to its true radius at the two bed joints.
function rough(f,columns,rows,point){
  relief(f,{columns,rows,range:90,colour:'#cdbda1',point(u,v){
    const a=columns*u,b=rows*v
    const vein=Math.sin(1.63*a+.84*Math.sin(b*1.8))+Math.cos(b*1.92-.74*Math.sin(a*1.36))+.44*Math.sin(a*41.4+b*83.61)
    const d=u===0||u===1||v===0||v===1?-.004:.006+.059*Math.sin(vein*1.53)**2
    return point(u,v,d)
  }})
}
function panel(f,x,y,z,w,h){
  f.box(x,y,z+.013,w,h,.052,wall)
  rough(f,Math.ceil(w*24),Math.ceil(h*23),(u,v,d)=>[x+w*(u-.5),y+h*(v-.5),z+.039+d])
}
function order(f){
  column(f,{z:.206,y:1.095,height:4.285,radius:.244,order:'doric',ratio:.9,
    drums:13,colour:stone,trim:light})
  for(let i=0;i<6;i++){
    const y=1.417+i*.633,r=.248-i*.005
    rough(f,27,8,(u,v,d)=>{
      const a=(u-.5)*4.72
      return [(r+d)*Math.sin(a),y+v*.3,.206+(r+d)*Math.cos(a)]
    })
  }
}
function plinth(p){
  p.box(0,.069,-.088,2.806,1.86,1.126,wall)
  course(p,2.816,.062,.465,profile(-.03).projection(.118).fillet(.147).weather(.069,.084).points,.5)
  course(p,2.834,.798,.466,profile(-.03).projection(.068).torus(.047,.072).fillet(.025)
    .ovolo(.066,.062).fillet(.068).weather(.084,.067).points,.494)
  panel(p,0,.536,.475,2.72,.421)
}
function frontPier(f,k){
  const p=face(f,k*axis,0)
  plinth(p)
  p.box(0,1.965,-.322,1.44,1.73,.644,wall)
  panel(p,0,1.767,0,.894,.488)
  for(const j of sides){
    const x=j*.993
    p.box(x,3.235,-.32,.552,4.282,.64,wall)
    for(let i=0;i<6;i++)panel(p,x,1.567+i*.633,0,.56,.289)
    p.box(x,5.615,-.04,.44,.595,.84,wall)
    course(face(p,x,0),.546,5.331,.401,smallRoll,.41)
    course(face(p,x,0),.493,5.59,.388,smallRoll,.391)
  }
  p.box(0,5.309,-.206,2.549,.267,.413,wall)
  royalBay(f,k)
}

// Taunt POX0094018. A single shallow gable and two tiers of paired
// round-headed panels face the garden, without the projecting orders.
function gardenPier(f,k){
  const p=face(f,k*axis,0)
  for(const j of sides){
    const x=j*.553
    for(const base of [.214,2.713]){
      const y=base+1.919
      niche(p,x,base,y,base+2.417,.396,1.106,.245)
      p.box(x,base-.103,-.116,1.104,.208,.272,dress)
    }
    p.box(x,2.718,-.468,1.106,5.495,.349,wall)
    p.box(j*1.226,2.594,-.296,.244,5.41,.682,wall)
  }
  for(const y of [2.52,4.982])course(p,2.683,y,0)
  for(let i=0;i<8;i++)panel(p,k*1.202,.332+i*.633,.02,.249,.29)
}
function archRing(f,front){
  const z=front?.146:.088
  jointedArch(face(f,0,z),{width:r*2,spring,band:.27,depth:z+.067,rows:12,count:13})
  for(let j=1;j<13;j+=2){
    rough(f,7,6,(u,v,d)=>{
      const a=pi*(j+.04+.92*u)/13,R=r+.015+v*.24
      return [R*Math.cos(a),spring+R*Math.sin(a),z+d]
    })
  }
  if(front)cartouche(f,0,5.37,.282,.472)
}

// The open leaves lie against the passage walls. The shallow blind
// arches behind them follow the eastern reveal in the oblique view.
function passage(f){
  arcade(f,{id:'vault',count:1,span:2*r,spring,rise:r,top:5.56,depth,wall})
  for(const k of sides){
    f.box(k*(width/2+r+.12)/2,2.312,-depth/2,width/2-r-.12,6.49,depth-1.28,wall)
    f.block(k*(width/2+r)/2,-depth/2,width/2-r,depth)
    // Return the passage wall into the uninterrupted abutment above
    // springing. Leave the lower face clear of the blind recesses.
    f.box(k*(r+.206),4.687,-depth/2,.412,1.756,depth-.004,wall)
    f.box(k*(r+.245),1.855,-depth/2,.206,4.03,depth-.021,wall)
    f.box(k*(width/2-.041),2.553,-depth/2,.082,5.656,depth,wall)
    const side=face(f,k*r,-depth/2,-k*pi/2)
    side.box(0,2.925,-.073,depth,1.77,.146,wall)
    side.box(0,-.257,-.075,depth,.976,.15,wall)
    for(let j=-2;j<=2;j++)niche(side,j*1.036,.204,1.542,2.057,.377,1.036,.116)
    course(side,depth,3.664,0)
    const leaf=face(f,k*1.238,-.13,k*pi/2)
    ironwork(leaf,{x:k<0?-1.22:0,width:1.22,height:1.385,spacing:.12,rails:[.098,1.269],colour:'#343330'})
    for(let j=0;j<=10;j++)spear(leaf,{x:k*j*.122,y:1.368,height:j===10?.168:.093,colour:'#343330'})
  }
}

function cartouche(f,x,y,z,size){
  const g=carving(f,{x,y,z,size,colour:light})
  g.oval(0,0,0,.45,.626,.138)
  ovalFrame(g,.493,.605,.16)
  shield(f,{x,y,z:z+size*.096,size:size*.55,colour:stone})
  coronet(g.child(0,.57,.023,.794))
  for(const k of sides){
    g.tube([[0,-.688,.047],[k*.372,-.524,.063],[k*.565,-.12,.048],
      [k*.552,.287,.05],[k*.401,.396,.065],[k*.393,.26,.076]],.053)
    g.tube([[k*.079,.458,.106],[k*.371,.437,.122],[k*.679,.732,.092],
      [k*.752,.689,.106],[k*.611,.597,.111]],.039)
    for(let j=0;j<3;j++)carvedLeaf(g.child(k*(.204+j*.148),-.581+j*.188,.065,.341,-k*.83),{veins:false})
  }
}
const cornice=profile(-.053).projection(.092).astragal(.021).cavetto(.084,.081)
  .projection(.037).fillet(.183).weather(.141,.031).points
const glyphs={'.':[[[3,0],[3,.52]]],'&':[[[6,0],[1,6],[2,8],[4,8],[5,6],[0,2],[1,0],[3,0],[6,4]]]}
function letters(f,text,x,y,z,w){
  const height=Math.min(.144,w/(text.length*.853))
  inscription(f,{x,y,z,text,glyphs,height,advance:w/(height*text.length),colour:'#89795e',range:90})
}
function crown(f,front){
  f.part('pediment',{kind:'pediment',x:0,y:7.431,z:0,width:8.68,height:2.47})
  f.box(0,5.81,-.195,width,.875,.904,wall)
  course(f,width,5.493,.253)
  course(f,width,5.972,.253)
  f.box(0,6.317,-.192,width,.221,.807,wall)
  if(!front){
    course(f,width,6.117,.241,cornice,.326)
    pediment(f,{y:6.49,z:.147,width:8.156,depth:.594,rise:1.851,colour:light,stonework:stone})
    letters(f,'HONORI CAROLI REGIS   GLORIAE DEI OPT. MAX.   IN VSVM ACAD. & REPVB.',0,6.251,.404,7.87)
    pediment(f,{y:7.364,z:.173,width:2.277,depth:.185,rise:.513,round:true,colour:light,stonework:stone})
    shield(f,{x:0,y:7.549,z:.143,size:.309,colour:light})
    return
  }
  // Oxford History, Inscriptions: Botanic Garden. The outer lettering
  // follows the three breaks of the cornice. The text was recut in the
  // 1960s, so spacing and the earlier D.D. reading are uncertain.
  course(f,2.655,6.088,.259,cornice)
  letters(f,'HONORI CAROLI REGIS',0,6.222,.422,2.44)
  letters(f,'COMES',-.749,5.702,.258,.839)
  letters(f,'DANBY',.749,5.702,.258,.852)
  const g=carving(f,{colour:stone,range:640})
  for(const k of sides){
    const p=face(f,k*axis,0)
    p.box(0,5.822,.294,1.524,.384,.195,wall)
    p.box(0,6.021,.316,2.849,.371,.33,wall)
    course(p,2.97,6.167,.474,cornice,.54)
    pediment(p,{y:6.529,z:.492,width:2.992,rise:.731,depth:.61,colour:light,stonework:shadow})
    shield(p,{x:0,y:6.749,z:.452,size:.311,colour:light})
    letters(p,k<0?'GLORIAE DEI OPT. MAX.':'IN VSVM ACAD. & REIPVB.',0,6.302,.637,2.807)
    letters(p,k<0?'HENRICVS':'D.D. MDCXXXII',0,5.702,.394,1.428)
    g.slab([[k*.4865,6.402],[k*4.085,6.402],[k*.4865,8.133]],-.491,.49)
    cartouche(f,k*.901,6.997,.029,.561)
  }
  g.slab([[-.487,7.739],[.487,7.739],[.487,8.133],[0,8.367],[-.487,8.133]],-.49,.49)
  founder(f)
  runMoulding(f,{plane:'elevation',path:[[-4.16,6.473,0],[0,8.468,0],[4.16,6.473,0]],
    section:profile(-.143,-.481).projection(.28).fillet(.589).ovolo(.054,.063)
      .projection(.019).fillet(.081).weather(.059,.048).points,colour:light})
}

export function danbyGate(){
  const {s,model,front}=frame(),rear=model.elevation('rear',face(s,0,-depth,pi),{top:8.65})
  passage(front)
  s.box(0,5.991,-depth/2,width,.878,depth-1.27,wall)
  s.gable(0,6.416,-depth/2,depth-.833,1.988,width,wall,pi/2)
  // Lead sheets run from the ridge to the eaves behind both copings.
  const slope=Math.atan2(1.988,width/2),run=Math.hypot(width/2,1.988)
  for(const k of sides){
    s.box(k*width/4,7.436,-depth/2,run,.081,depth-.734,'#7c7b78',0,-k*slope)
    for(let j=0;j<=6;j++)s.box(k*width/4,7.493,-.453-j*(depth-.906)/6,run,.064,.035,'#93918c',0,-k*slope)
    const side=face(s,k*width/2,-depth/2,k*pi/2)
    course(side,depth,5.493,0)
    course(side,depth+.23,6.089,0,cornice)
    course(side,depth,.798,0)
  }
  for(const k of sides){
    frontPier(front,k)
    gardenPier(rear,k)
  }
  repeatRelief(front,[-3.787,-1.801,1.801,3.787].map(x=>({x})),order)
  archRing(front,true)
  archRing(rear,false)
  crown(front,true)
  crown(rear,false)
}
