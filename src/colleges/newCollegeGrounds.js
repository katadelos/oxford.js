import {bed,gravel,path} from '../landscape/cover.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {portals} from '../architecture/portal.js'
import {carving} from '../architecture/ornament/relief.js'
import {cartouche} from '../architecture/ornament/heraldry.js'
import {gardenBuildings} from './newCollegeGarden.js'
import {wykeham as at} from '../survey/eastSurvey.js'
import {world} from '../survey/southRoads.js'
import {site} from '../core/site.js'
import {tree,shrub} from '../landscape/trees.js'
import {range} from './collegeGothic.js'
import {face,run,
  ash,trim,shadow,stone,iron,gilt,pi,sides} from '../architecture/range.js'

// New College, early 1914. OS 25-inch building lines on the Great Quad axis.
// EA 1 m DSM minus DTM, checked against Earth plan and obliques centred
// on 451757,206431. Returns hidden by trees and yard details are inferred.
const span=range.bind(null,at),axis=-23.44
const pale='#d4c19e',dark='#a38d6e'

// Robinson's gate (1711) in the late C19 replacement screen. See the
// Historic England register, New College, Oxford. Scrollwork abbreviated.
function gardenScreen(){
  const f=span(123.65,axis,33.35,pi/2)
  for(const k of sides){
    const side=face(f,k*9.39,0)
    side.box(0,.091,0,14.66,.521,.4,ash)
    side.obstacle(0,0,14.66,.39)
    for(const y of [.36,.81,2.66,2.92])side.box(0,y,0,14.68,.051,.068,iron)
    for(let j=-36;j<=36;j++){
      const x=j*.201
      side.box(x,1.74,0,.032,2.91,.043,iron)
      side.cyl(x,3.24,0,.004,.062,.186,iron,4)
    }
    for(const u of [2.04,4.97,7.9,10.83,13.76,16.69]){
      const x=k*u,h=u===2.04?4.55:3.35
      for(const d of sides)f.box(x+d*.134,h/2,0,.067,h,.081,iron)
      for(let j=0;j<6;j++)f.beam(x-.134,h*j/6,0,x+.134,h*(j+1)/6,0,.042,iron)
      f.box(x,h,.01,.411,.137,.426,iron)
      f.ball(x,h+.203,0,.129,.19,.129,gilt)
    }
    // Open leaves keep the path through the screen clear.
    const leaf=face(f,k*1.91,0,-k*pi/2)
    leaf.obstacle(-k*.91,0,1.82,.12)
    for(const y of [.21,.88,2.86,3.36])leaf.box(-k*.91,y,0,1.82,.057,.072,iron)
    for(let j=0;j<10;j++)leaf.box(-k*(.095+j*.18),1.8,0,.042,3.28,.051,iron)
    for(let j=0;j<12;j++){
      const a=j*pi/6,b=(j+1)*pi/6
      leaf.beam(-k*.91+.58*Math.sin(a),1.91+.74*Math.cos(a),.013,
        -k*.91+.58*Math.sin(b),1.91+.74*Math.cos(b),.013,.054,iron)
    }
    for(let j=0;j<3;j++){
      const x=k*(4.37+4.39*j)
      f.beam(x,2.95,0,x+k*1.94,.32,1.09,.035,iron)
      f.beam(x,2.95,0,x-k*1.94,.32,1.09,.035,iron)
    }
  }
  const scroll=carving(f,{colour:iron,range:300})
  const rail=(u,h)=>4.57+h*Math.sqrt(1-(u/2.04)**2)
  for(const height of [1.04,.66])scroll.tube(Array.from({length:25},(_,i)=>{
    const a=i*pi/24
    return [2.04*Math.cos(a),4.57+height*Math.sin(a),0]
  }),.046,{steps:6})
  for(let j=-6;j<=6;j++){
    const x=j*.29
    scroll.tube([[x,rail(x,.66),0],[x,rail(x,1.04),0]],.026,{steps:4})
  }
  // P.Z. 10,095: the standards rise through the top rail. Curl the
  // two inner straps back against it. Individual turns are inferred.
  for(const k of sides)for(const y of [3.05,3.8,4.55]){
    const points=[[k*2.04,y-.27,0]]
    for(let i=0;i<=18;i++){
      const a=i*pi/12,r=.32-.012*i
      points.push([k*(1.72+r*Math.cos(a)),y+r*Math.sin(a),0])
    }
    scroll.tube(points,.024,{steps:4})
  }
  for(const k of sides)cartouche(face(f,0,0,k<0?pi:0),{y:5.48,z:.038,colour:gilt,size:.51})
}

function gardenQuad(){
  gardenBuildings()
  gardenScreen()
  const plan=span(0,0,1)
  for(const [a,b,z,Z] of [[69.59,82.48,-27.54,-19.86],[82.48,109.2,-33,-14.4],
    [109.2,123.65,-40.05,-6.49]])bed(plan,(a+b)/2,(z+Z)/2,b-a,Z-z,gravel)
  // OS dotted line north of the wall. The service path doglegs past
  // the end of the kitchen before turning east to the open garden.
  bed(plan,66,-70,156,4.1,gravel)
  path([[97,-73],[97,-60],[102,-57],[120,-56],[128,-52],[128,-43],
    [129,axis],[123,axis]].map(p=>world(...at(...p))),2.32)
}
function rampart(a,b,A,B){
  const f=run(a,b,A,B)
  f.box(0,1.24,0,f.w+.12,5.51,1.61,dark)
  f.block(0,0,f.w,1.62)
  f.box(0,3.99,0,f.w,.18,1.79,ash)
  const count=Math.max(1,Math.round(f.w/8.36))
  for(let j=0;j<count;j++){
    const x=f.w*((j+.5)/count-.5)
    f.box(x,1.37,.95,.97,4.33,.69,stone)
    f.box(x,3.56,.95,1.06,.21,.84,ash,0,0,.21)
  }
  const n=Math.max(1,Math.round(f.w/3.01))
  for(let i=0;i<n;i++){
    const u=f.w*((i+.5)/n-.5)
    f.box(u,4.53,.35,2.12,1.25,.82,stone)
    f.box(u,5.14,.35,2.18,.135,.93,ash)
    f.box(u,4.58,.767,.093,.66,.039,shadow)
    f.box(u,4.62,.774,.3,.086,.045,shadow)
  }
}
function gardens(g){
  // The wall is broken by the entrances from Holywell. The straight
  // continuation to Longwall turns south behind the houses.
  rampart(...at(-15.3,-65.17),...at(94.22,-65.92))
  rampart(...at(99.75,-65.92),...at(148.49,-66.2))
  // Slype entrance on the service road from Holywell. Compare 1876 OS
  // town plan, stables and passage opposite Holywell Street 83–84.
  const entry=span(96.985,-65.12,5.54)
  const postern=building(entry,{id:'new-college/slype',period:1914,width:5.54,depth:1.61,eaves:4.83,
    wall:material('rubble',dark),source:'OS east plate, Slype to service yard',
    inferred:'Gate width and pointed head fitted to inherited wall break'})
  const passage={id:'postern',width:3.96,height:4,depth:1.61,spring:2.57}
  const yard=postern.elevation('yard',entry)
  const slype=postern.elevation('slype',face(entry,0,-1.61,pi))
  portals({stone:ash,trim})(yard,passage)
  slype.part('postern',{...passage,x:0,y:2,kind:'passage'})
  entry.box(0,4.415,-.805,5.54,.83,1.61,dark)
  entry.box(0,4.87,-.81,5.74,.216,1.91,pale)
  for(const k of sides){
    entry.box(k*2.375,1.5,-.805,.79,5,1.61,dark)
    entry.block(k*2.375,-.805,.79,2.13)
    entry.box(k*2.48,2.33,-.805,.66,5.12,2.13,ash)
    entry.box(k*2.48,4.96,-.805,.84,.244,2.28,trim)
  }
  for(const line of [[861.31,54.18,898.12,59.63],[898.12,59.63,925.86,63.58],
    [925.86,63.58,933.31,61.52],[933.31,61.52,931.37,119.47],[931.37,119.47,929.53,151.37],[929.53,151.37,927.48,182.51]])rampart(...line)
  for(const [a,b] of [[...at(47.48,-65.51)],[...at(106.29,-66.17)],[877.31,55.83],[933.31,61.52],[930.98,129.36],[927.48,182.51]]){
    const r=site(0,0,a,b)
    r.cyl(0,1.42,0,3,3.4,5.57,dark,16)
    r.cyl(0,4.18,0,3.24,3.24,.28,ash,16)
    r.obstacle(0,0,5.57,5.57)
    r.cyl(0,3.97,0,3.21,3.09,.21,stone,16)
    r.cyl(0,.42,0,3.43,3.56,.54,stone,16)
    for(let j=0;j<8;j++){
      const t=j*pi/4
      const merlon=face(r,2.63*Math.sin(t),2.63*Math.cos(t),t)
      merlon.box(0,4.91,0,1.45,1.35,.88,stone)
      merlon.box(0,5.61,0,1.55,.157,.94,pale)
      merlon.box(0,4.99,.451,.105,.68,.072,shadow)
    }
  }
  // Parks & Gardens, New College: informal planting by Hoggar's 1850
  // survey. The present west steps are 1990s. The shrub outlines beside
  // the screen follow P.Z. 10,095, species and border colours inferred.
  for(const k of sides)for(let i=0;i<12;i++){
    const p=at(124.72+.43*Math.sin(i),axis+k*(3.41+i*1.24))
    shrub(g,...world(...p),1.88+.54*Math.sin(4*i),{diameter:.051})
  }
  for(let i=0;i<53;i++){
    const [x,z]=world(844+i*1.49,56+i*.214+.4*Math.sin(i))
    const h=.47+.18*Math.sin(i*2.91)
    g.ball(x,h*.72,z,1.24,h,1.11,['#4e5c32','#68753d','#52632e'][i%3])
    for(let j=0;j<3;j++)g.ball(x+j*.31,h*1.49,z+.543+.132*Math.sin(i+j),.197,.154,.21,
      ['#d8c599','#89769a','#ae6770','#c59155'][Math.floor(i/3)%4])
  }
  for(let i=0;i<24;i++){
    const t=i*pi/12
    tree(g,...world(898+13.2*Math.cos(t),96+12.43*Math.sin(t)),2.34+.66*Math.sin(i*3.54))
  }
  // The 19th-century wooded mound rises from open lawn. Its slopes
  // come from the terrain tile so the trees and walking height agree.
  for(const [a,b,h] of [[839,58,9],[853,59,11],[871,63,12],[887,65,9],[906,67,11],[919,70,9],
    [887,91,8],[891,99,10],[896,87,7],[902,87,10],[910,94,7],[904,104,9],[896,107,6],
    [835,108,8],[844,113,7],[913,177,10],[900,177,7],[891,170,9]])
    tree(g,...world(a,b),h)
}
export function newCollegeGrounds(g){
  gardenQuad()
  gardens(g)
}
