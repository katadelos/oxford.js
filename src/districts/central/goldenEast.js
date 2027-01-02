// 1907. Taunt POX0103672: two broad low windows with a banded
// surround, three quite different sashes above. The left-hand shadow
// belongs to the passage under no. 58 (Pantin, Oxoniensia XX figs 15,
// 16), not an opening to the market. Compare 07/02484/LBC (690043, 690044) and
// the existing section, Oxford 25/00979/LBC 23012-1/P(-)300.
// Bar and billiard fittings, back lights and the roof junction inferred.
import {eastFoot,gardenFace,westFace} from '../../survey/goldenCross.js'
import {timber,brace} from '../../architecture/craft/timber.js'
import {placed} from '../../core/placement.js'
import {northOriel} from './goldenNorth.js'
import {site} from '../../core/site.js'
import {chimney} from '../../architecture/roofs/rainwater.js'
import {building} from '../../architecture/building.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {material,reliefColour,boardColour} from '../../architecture/materials.js'
import {face,pi,sides} from '../../architecture/range.js'
import {roofPlanes,roofWing,roofField,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {loft,samples} from '../../architecture/geometry/surfaces.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {frame,brass,ebony,old,silver} from '../north/lambCabinet.js'
import {lettering} from './goldenLettering.js'
import {crossBar} from './goldenBar.js'
import {lodging} from './goldenLodging.js'

const lime=material('render','#ded4bd'),wash=material('render','#eee0bd')
const paint=material('paint','#413a32'),stone=material('ashlar','#bba993')
const ivory=material('paint','#eee1c0'),oak=material('wood','#553a25')
const iron=material('iron','#3e3832'),slate=material('slate','#626469')
const sill=profile(-.27).projection(.34).drip(.017,.007).projection(.023)
  .fillet(.052).astragal(.008).weather(.38,.038).points

// Wording from the two signs at the street arch (POX0089613).
// Their repetition here, the enamel colours and cue device are conjectural.
function courtNotice(f,x,y,billiards){
  f.box(x,y,.0885,.278,.519,.117,oak)
  frame(f,x,y,.151,.219,.452,brass,.014)
  f.box(x,y,.151,.209,.441,.008,old)
  f.box(x,y,.155,.184,.389,.002,material('paint','#203c35'))
  const line=(title,dy,w,h)=>lettering(f,title,x,y+dy,.156,w,h,'#f6dda1',{roman:true,depth:.0015})
  if(billiards){
    line('BILLIARDS',.115,.166,.031)
    for(const k of sides){
      f.beam(x+k*.054,y-.123,.156+k*.0004,x-k*.054,y+.064,.156+k*.0004,.005,ivory)
      f.beam(x+k*.054,y-.123,.156,x+k*.022,y-.068,.156,.008,brass)
    }
    for(const k of [-1,0,1]){
      const u=x+k*.017,v=y-(k?.132:.103)
      const rings=[[.155,.016],[.157,.016],[.158,.014]].map(([z,r])=>
        samples(24,t=>[u+r*Math.cos(2*pi*t),v+r*Math.sin(2*pi*t),z],true))
      loft(f,reliefColour(k?ivory:material('paint','#af3725')),rings,{caps:true})
    }
  }else{
    line('GOLDEN',.096,.156,.039)
    line('CROSS',.022,.154,.048)
    f.box(x,y-.04,.156,.109,.003,.002,brass)
    line('HOTEL',-.103,.127,.033)
  }
  clearPane(face(f,0,.292),x,y,.215,.435)
  for(const k of sides)for(const j of sides)f.ball(x+k*.093,y+j*.207,.158,.007,.007,.005,brass)
}

function boxWindow(f,x,y,w,h,n,rows,open=0){
  f.opening({id:'light-'+x+'-'+y,x,y,width:w,height:h,kind:'sash',lights:n,rows,trim:paint},()=>{
    const p=placed(f,x,0,0,y-h/2)
    course(p,reliefColour(stone),[[-w/2-.062,-.096,0],[w/2+.062,-.096,0]],sill)
    for(const k of sides){
      const u=k*(w/2-.046)
      p.box(u,h/2,-.165,.092,h,.218,paint)
      for(const z of [-.054,-.133,-.218])p.box(u-k*.048,h/2,z,.024,h,.012,paint)
      p.box(k*(w/2+.003),h/2,-.344,.165,h+.118,.041,ivory)
      p.box(0,h/2+k*(h/2-.031),-.158,w-.18,.062,.208,paint)
    }
    // The weight pockets have removable covers. Each sash runs on a
    // separate cord, over a grooved sheave set in the pulley stile.
    for(const k of sides){
      const u=k*(w/2-.094)
      p.box(u+k*.035,h*.314,-.28,.061,.532,.012,paint)
      for(const y of [-.236,.236])p.cyl(u+k*.035,h*.314+y,-.288,.004,.004,.005,brass,16,0,pi/2)
      for(const j of sides){
        const z=-.135+j*.043
        p.box(u,h-.113,z,.013,.116,.035,iron)
        p.cyl(u,h-.108,z,.032,.032,.012,old,26,0,pi/2)
        p.cyl(u,h-.108,z,.006,.006,.017,brass,18,0,pi/2)
        const base=j<0?h/2-.119+open:h-.152
        p.cyl(u-k*.031,(base+h-.108)/2,z,.003,.003,h-.108-base,ivory,10)
      }
    }
    frame(p,0,h/2,-.369,w-.016,h+.046,ivory,.022)
    p.box(0,.017,-.344,w+.22,.049,.211,ivory)
    for(const k of sides){
      const H=(h-.082)/2,Y=h/2+k*(H/2-.018)+(k<0?open:0)
      const z=k>0?-.092:-.178,W=w-.205
      for(const j of sides){
        p.box(j*(W-.053)/2,Y,z,.053,H,.061,paint)
        p.box(0,Y+j*(H-.062)/2,z,W-.106,.062,.061,paint)
      }
      const a=(W-.106)/n,b=(H-.124)/(rows/2)
      clearPane(face(p,0,z+.135),0,Y,W-.09,H-.111)
      for(let i=1;i<n;i++)p.box((i-n/2)*a,Y,z,.027,H-.124,.042,paint)
      for(let i=1;i<rows/2;i++)p.box(0,Y+(i-rows/4)*b,z,W-.106,.027,.042,paint)
      for(let i=0;i<n;i++)for(let j=0;j<rows/2;j++)
        frame(p,(i+.5-n/2)*a,Y+(j+.5-rows/4)*b,z+.011,a-.039,b-.039,paint,.009)
      if(k<0)for(const j of sides){
        const u=j*W*.27
        p.box(u,Y-H/2+.036,z-.032,.114,.043,.005,old)
        p.box(u,Y-H/2+.03,z-.048,.096,.008,.032,brass)
        for(const a of [-.046,.046])p.ball(u+a,Y-H/2+.038,z-.036,.005,.005,.003,brass)
      }
    }
  })
}

function rain(f,x){
  for(const [y,h,d,col] of [[6.16,.188,.098,lime],[6.253,.08,.211,ivory],[6.306,.05,.248,stone]])
    f.box(0,y,d/2-.024,f.w,h,d,col)
  eavesGutter(f,f.w,6.26,.205)
  fallPipe(f,x,6.26,.065,.205)
}

function arch(f){
  // Thin limewash over the segmental arch. The springing blocks and
  // the projecting first course carry round the two internal arrises.
  const bow=samples(48,t=>[3.1*(t-.5),2.58+.43*4*t*(1-t)])
  loft(f,reliefColour(lime),bow.map(([x,y])=>[[x,y,.001],[x,3.143,.001],
    [x,3.143,-.328],[x,y,-.328]]),{caps:true,smooth:false})
  for(let i=0;i<17;i++){
    const point=t=>[3.10*(t-.5),2.58+1.72*t*(1-t)]
    loft(f,reliefColour(i%2?wash:lime),samples(5,u=>{
      const [x,y]=point((i+.012+u*.976)/17)
      return [[x,y,-.035],[x,y,.041],[x*1.117,y+.155,.041],[x*1.117,y+.155,-.035]]
    }),{caps:true,smooth:false})
  }
  for(const k of sides){
    f.box(1.65*k,1.354,-.165,.2,3.584,.33,lime)
    for(const [y,h,d] of [[.25,.51,.335],[.518,.061,.302],[2.46,.078,.269],[2.542,.095,.325]])
      f.box(k*1.656,y,-.145,d,h,.509,stone)
    f.cyl(k*1.493,.366,.163,.084,.171,.618,iron,18)
    f.ball(k*1.493,.677,.163,.085,.068,.085,iron)
  }
}

function bridge(s,model){
  const front=model.elevation('over-arch',face(s,33.25,-5.14),{base:3.14,width:3.5,skin:true})
  front.aperture({x:0,width:2.2,base:4.08,top:5.61})
  lineWall(front,{base:3.14,top:6.29,depth:.13,material:wash})
  northOriel(s,33.25)
  const back=model.elevation('rear-landing',face(s,33.25,-11.25,pi),{base:3.14,width:3.5,skin:true})
  boxWindow(back,-.35,4.841,1.24,1.607,3,4)
  lineWall(back,{base:3.14,top:6.29,depth:.17,material:wash})
  rain(front,1.55)
  rain(back,-1.49)
  arch(front)
  arch(back)
  s.box(31.6,1.37,-8.195,.20,3.55,5.55,lime)
  s.obstacle(31.6,-8.195,.20,6.11)
  // The post on the stair side is moved onto solid backing.
  s.obstacle(34.9,-7.41,.20,4.54)
  for(let i=0;i<19;i++)s.box(31.5+(i+.5)*3.5/19,3.125,-8.195,.182,.055,5.48,oak)
  for(const z of [-5.65,-6.88,-8.19,-9.49,-11.005]){
    timber(s,[31.56,3.003,z],[34.94,3.003,z],{width:.199,depth:.212,chamfer:.018,colour:oak})
    for(const k of sides){
      const x=33.25+1.51*k
      timber(s,[x,.494,z],[x,2.951,z],{width:.143,depth:.221,chamfer:.012,colour:oak})
      s.box(x,.33,z,.237,.65,.307,stone)
      brace(s,[x,2.277,z],[x-k*.09,2.781,z],[x-k*.596,2.94,z],{width:.137,depth:.126,colour:oak})
      for(const [u,y] of [[x,2.384],[x-k*.532,2.964]])for(const j of sides)
        s.cyl(u,y,z+j*.107,.014,.014,.016,oak,18,0,pi/2)
      for(const h of [.66,2.48,2.85])s.cyl(x-k*.072,h,z,.023,.023,.021,iron,10,pi/2)
    }
  }
  s.footprint(33.25,-8.195,3.5,6.11)
}

// The last full truss sits above the drive. At the east end the
// purlins die in the wall behind the higher tiled verges. The lower
// slate hip continues to the other side of that wall.
function bridgeLoft(s){
  const y=6.288,z=-8.195,w=6.976,x=31.5+w/2
  const beam=material('wood','#775033'),fall=3.565/3.245
  const top=u=>9.634-Math.abs(u)*fall
  const boards=boardColour(beam,([x,y,z])=>[x,z+y])
  s.box(33.25,6.191,z,3.5,.142,6.034,wash)
  for(let j=0;j<40;j++){
    const d=z-3+(j+.5)*.15
    loft(s,boards,[31.5,31.5+w].map(x=>[[x,y-.026,d-.074],[x,y-.026,d+.074],
      [x,y,d+.074],[x,y,d-.074]]),{caps:true,smooth:false})
  }
  s.box(x,9.5115,z,w,.193,.068,beam)
  for(const k of sides){
    s.box(x,6.346,z+k*3.013,w,.112,.118,beam)
    for(const d of [.917,1.972])s.box(x,top(d)-.234,z+k*d,w,.132,.136,beam)
    for(let j=0;j<19;j++){
      const u=31.5+j*.372
      timber(s,[u,top(.034)-.086,z+k*.034],[u,top(3.033)-.086,z+k*3.033],
        {width:.082,depth:.116,chamfer:.003,colour:beam})
    }
  }
  for(const u of [33.25,36.731]){
    s.box(u,6.392,z,.189,.197,5.992,beam)
    for(const k of sides){
      const d=z+.917*k,h=top(.917)-.289
      timber(s,[u,6.463,d],[u,h,d],{width:.142,depth:.161,colour:beam})
      timber(s,[u,6.448,d+.213*k],[u,top(1.972)-.279,z+1.972*k],
        {width:.117,depth:.133,colour:beam})
      brace(s,[u,h-.762,d],[u,h-.262,d],[u,h-.048,d-.582*k],
        {width:.103,depth:.123,colour:beam})
      for(const j of sides)for(const v of [6.431,h-.17])
        s.cyl(u+j*.079,v,d,.012,.012,.043,oak,18,pi/2)
    }
    s.box(u,top(.917)-.319,z,.132,.138,1.987,beam)
  }
  loft(s,reliefColour(lime),[38.382,38.579].map(x=>[[x,6.258,z-3.153],
    [x,9.75,z],[x,6.258,z+3.153]]),{caps:true,smooth:false})
}

function stairDoor(p){
  for(const k of sides){
    p.box(k*.52,1.074,-.157,.046,2.159,.351,oak)
    p.box(0,2.178,-.158+k*.189,1.302,.105,.042,ivory)
    for(const j of sides){
      p.box(j*.578,1.069,-.158+k*.189,.103,2.137,.042,ivory)
      p.box(j*.578,.122,-.158+k*.189,.126,.222,.073,oak)
      p.box(j*.609,1.157,-.158+k*.209,.023,1.884,.029,oak)
    }
  }
  p.box(0,2.143,-.159,1.072,.089,.369,oak)
  p.box(0,0,-.122,1.08,.031,.403,oak)
  for(const k of sides)p.box(0,.013,-.122+k*.158,1.08,.008,.017,brass)
}

export function goldenEast(s=site(0,0,327,278.5,-.3)){
  const angle=Math.atan2(.67,eastFoot+5.14),length=Math.hypot(.67,eastFoot+5.14)
  const skew=Math.atan2(1.47,eastFoot+11.25),span=Math.hypot(1.47,eastFoot+11.25)
  const outline=[[35,-11.25],[44.45,-11.25],[42.98,eastFoot],[35.67,eastFoot],[35,-5.14]]
  const plane=face(s,35.335,(eastFoot-5.14)/2,angle-pi/2)
  const model=building(plane,{id:'golden-cross/east',period:1907,width:length,depth:7.58,
    outline:[[31.5,-11.25],...outline,[31.5,-5.14]].map(p=>s.survey(...p)),
    eaves:6.29,base:-.43,wall:lime,source:'Taunt POX0103672, 1907. Pantin figs 15–16. Oxford 25/00979/LBC.',
    inferred:'Skew, glazing bars, south and east lights. Public bar, table, bedroom partitions and furnishings.'})
  bridge(s,model)
  const wall=(name,p,width)=>model.elevation(name,p,{width,skin:true})
  const front=wall('court',plane,length),back=wall('garden',face(s,43.715,(eastFoot-11.25)/2,pi/2-skew),span)
  const end=wall('south',face(s,39.325,eastFoot),7.31),rear=wall('stable-yard',face(s,39.725,-11.25,pi),9.45)
  const entry=model.elevation('gateway',face(s,35,-8.195,-pi/2),{width:6.11,skin:true,top:6.258})
  entry.aperture({x:-2.195,width:1.135,base:.149,top:2.672,through:true})
  entry.box(-2.195,.085,-.11,1.158,.13,.476,stone)
  for(const k of sides){
    entry.box(-2.195+k*.57,1.36,-.15,.073,2.42,.358,oak)
    entry.box(-2.195+k*.612,1.36,.026,.108,2.42,.065,ivory)
  }
  entry.box(-2.195,2.59,-.151,1.327,.175,.388,oak)
  entry.box(-2.195,2.658,.038,1.408,.084,.083,ivory)
  entry.aperture({x:-2.125,width:1.08,base:3.32,top:5.55})
  stairDoor(placed(entry,-2.125,0,0,3.35))
  front.door({id:'saloon',x:-3.374,width:1.459,height:2.205,sill:.15,paired:true,
    trim:'#694934',paint:'#453225',kind:'clear',walkThrough:'both',fanlight:'square',fanHeight:.375})
  front.box(-3.374,.075,-.129,1.471,.145,.572,stone)
  for(const x of [-.311,2.685])boxWindow(front,x,1.716,1.979,1.964,4,4)
  for(const x of [-3.182,.105,2.948])boxWindow(front,x,4.821,1.286,1.941,3,4,x>0?.248:0)
  for(let i=0;i<8;i++)front.course({y:.38+i*.324,height:.316,z:.01,depth:.049,material:lime})
  for(const [y,h,d] of [[.195,.164,.064],[.298,.048,.084],[3.074,.062,.072],[3.137,.069,.108]])
    front.course({y,height:h,depth:d,z:d/2-.003,material:stone})
  for(const x of [-1.991,1.155])courtNotice(front,x,1.37,x<0)
  // The stable roof runs below the rear sills. No borrowed
  // ground-floor windows into stalls or through the back fitting.
  for(const z of [-9.45,-1.38,2.69])
    boxWindow(back,(-3.67-z)/Math.cos(skew),4.999,1.028,1.559,3,4)
  for(const x of [-2.081,2.13]){
    boxWindow(end,x,4.833,1.176,1.581,3,4)
    boxWindow(end,x,1.674,1.18,1.72,3,4)
  }
  for(const x of [-2.736,1.263]){
    boxWindow(rear,x,4.865,1.06,1.452,3,4)
    boxWindow(rear,x,1.963,1.547,1.286,4,4)
  }
  for(const p of [front,end,rear,back,entry]){
    lineWall(p,{base:.15,top:p===entry?6.258:6.29,depth:.17,material:wash})
    wallPiers(p,.33)
    if(p!==entry)rain(p,p.w/2-.189)
  }
  s.footprintPolygon(outline)
  // The eastern eave converges on the opposite one. Carry the actual
  // corners through to the return hip, closing the taller tiled gable
  // just above the interpenetration of the two roofs.
  const tile=material('tile','#90583d')
  const bridgeRoof=roofWing({x:35.04,z:-8.195,width:7.08,depth:6.49,y:6.212,rise:3.565})
  const A=[34.79,6.267,-11.455],B=[44.69,6.267,-11.455]
  const C=[43.17,6.267,4.115],D=[35.47,6.267,4.115]
  const P=[39.716,9.051,-8.195],Q=[39.372,9.051,.576]
  const mouths=[[39.325,3.486,0,1.23,.665,2]]
  for(const z of [-7.36,-3.24,1.08])mouths.push([gardenFace(z)-.44,z,pi/2-skew,1.048,.68,1])
  const openings=mouths.map(([x,z,yaw,width,depth])=>({plan:roofFootprint({x,z,yaw,width,depth})}))
  roofPlanes(s,{faces:[...bridgeRoof.map(points=>({points,colour:tile})),[A,B,P],[C,D,Q],
    ...roofField([A,P,Q,D]),...roofField([B,C,Q,P])],openings,colour:slate,thickness:.144})
  bridgeLoft(s)
  for(const [x,z,yaw,width,depth,count] of mouths){
    const g=face(s,x,z,yaw)
    const pitch=yaw?.654:.787,level=6.267+.65*pitch
    g.box(0,(level+.15)/2,0,width,level-.15,depth,wash)
    chimney(placed(g,0,0,0,level),{height:count===2?2.596:2.134,width,depth,count,pitch})
    // The ground-floor registers are set in front of the same
    // breasts as the three eastern upstairs chamber grates.
    if(yaw)for(const y of [.15,3.35]){
      if(y===.15&&z>0)continue
      const grate=face(g,0,-depth/2,pi)
      if(y<1)grate.obstacle(0,.077,1.159,.165)
      grate.box(0,y+.486,.024,.768,.968,.048,iron)
      grate.box(0,y+.416,.057,.493,.657,.032,ebony)
      for(const k of sides){
        grate.box(k*.431,y+.549,.066,.124,1.093,.14,oak)
        grate.box(k*.432,y+.125,.087,.158,.248,.188,oak)
        grate.box(k*.432,y+.91,.073,.159,.212,.176,oak)
      }
      for(let i=0;i<5;i++)grate.cyl(0,y+.117+i*.044,.129,.011,.011,.485,iron,16,pi/2)
      grate.box(0,y+1.075,.087,1.159,.068,.25,oak)
      grate.box(0,y+.017,.174,1.043,.033,.36,slate)
      frame(grate,0,y+.51,.056,.616,.78,old,.019)
      for(const j of sides)for(let i=0;i<5;i++)
        grate.box(j*.341,y+.162+.155*i,.071,.061,.149,.019,material('tile',i%2?'#605135':'#7d5439'))
      if(y<1&&z> -5)silver(grate,0,y+1.756,.033,.746,.946)
      if(y<1&&z< -5){
        frame(grate,0,y+1.882,.035,.891,1.141,oak,.035)
        tradePrint(grate,'portrait',0,y+1.882,.022,.841,1.092,0)
      }
    }
  }
  for(const [a,b] of [[-11.08,-5.14],[-5.14,eastFoot-.17]]){
    const panel=z=>[[westFace(z)+.16,6.113,z],[gardenFace(z)-.17,6.113,z],
      [gardenFace(z)-.17,6.261,z],[westFace(z)+.16,6.261,z]]
    loft(s,reliefColour(wash),[panel(a),panel(b)],{caps:true,smooth:false})
  }
  lodging(s)
  crossBar(placed(s,0,0,0,.15))
}
