import {placed} from '../../core/placement.js'
import {facade} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {face,groundLevel,brickHead,pitch,stack,sides,pi} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {archPath,section} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {runMoulding} from '../../architecture/geometry/moulding.js'
import {samples} from '../../architecture/geometry/surfaces.js'
import {fallPipe} from '../../architecture/roofs/eavesIron.js'
import {carving,blade,medallion,garland,scroll} from '../../architecture/ornament/relief.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {cartouche} from '../../architecture/ornament/heraldry.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {gasStandard} from '../../architecture/lampStandards.js'
import {layPaving} from '../../survey/flagstones.js'
import {layFlag} from '../../survey/streetProfile.js'
import {angle as surveyAngle,world} from '../../survey/southRoads.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {light,lobby,ledge,architrave,fillet,cornice,grey,iron,old,dress} from '../../union/streetFabric.js'

// OHC POX0122394 is an undated view of the Drinkwater theatre, catalogued
// as the 1908 building. Read the shell back to c.1900, after the extensions
// reported in 1893. The bill is the one in the plate, not a dated programme.
// JOJ 17 Oct 1885 via Oxford History, George Street, Theatre, gives white
// brick, Bath stone, entrance on angle, auditorium 50 x 54 ft, stage 33 ft.
// The photograph shows the angle stopped by a low crest above a common
// parapet. The hexagon in the account describes the vestibule within.
const ivory=material('brick','#d0c3a6'),brick=material('brick','#a46249')
const trim=material('paint','#42372d'),wood='#523329',lead=material('lead','#65605a')
const base=-1.23,head=11.52
const edge=[[-.02,-.08],[-.02,.046],[.012,.067],[.028,.067],[.041,.048],
  [.057,.048],[.075,.086],[.091,.091],[.121,.091],[.129,.069],[.152,.061],[.166,.092],[.166,-.08]]

function ribbon(p,path,profile,colour=dress){
  const draw=mouldings(p,640),stone=reliefColour(colour)
  section(path,profile,(...row)=>draw(stone,...row))
}

// The two eyes above the door are medallions. Their long falling tails
// meet the cornice at its outer corners. Between them a hanging fold
// leaves space for the foot of a small ball finial.
function entrance(p){
  const t=lobby(p,0,2.344,2.964,{id:'vestibule',step:.177,fan:1.134,round:true,paired:true,
    setback:.565,wall:dress,paint:wood,trim})
  const arch=archPath(0,t,1.172,1.134,false)
  ribbon(p,arch,edge.map(([d,z])=>[d,z+.18]))
  ribbon(p,arch,[[0,-.561],[-.012,-.543],[-.012,.082],[.023,.107],[.046,.11],[.046,.178]],old)
  const cut=carving(p,{y:t,z:.033,colour:dress})
  for(const k of sides){
    const side=arch.slice(k>0?arch.length>>1:0,k<0?(arch.length>>1)+1:undefined)
    cut.slab([[k*1.569,1.346],[0,1.346],...side.map(([x,y])=>[x,y-t]).sort((a,b)=>k*(a[0]-b[0])),[k*1.569,0]],-.052,.135)
    const x=1.585*k
    p.box(x,t*.5,.11,.538,t,.421,old)
    p.box(x,t+.985,.103,.407,1.97,.38,dress)
    for(const [y,w] of [[.153,.664],[.299,.58],[t-.117,.584],[t+.004,.668],[t+1.765,.496],[t+1.88,.576]]){
      p.box(x,y,.156,w,.132,w*.777,dress)
      ledge(p,x,y+.038,w,fillet,.255,dress,.243)
    }
    const stile=carving(p,{x,y:t+.154,z:.294,colour:old})
    stile.block(0,.746,0,.318,1.491,.015,.005)
    for(const h of sides)stile.block(.156*h,.746,0,.018,1.499,.034,.004)
    for(let j=0;j<6;j++){
      for(const h of sides)blade(stile.child(h*.003,.23*j,.012,.208,h*.536),{lobes:2})
      stile.oval(0,.23*j+.128,.061,.033,.041,.03)
    }
    medallion(p,{x:k*.72,y:t+2.508,z:.296,size:.635,colour:dress})
    const tail=samples(17,u=>[k*(.772+1.334*u),t+2.728-.688*u*(1.623-.623*u)])
    ribbon(p,k<0?[...tail].reverse():tail,edge.map(([d,z])=>[d-.151,z+.265]))
    cut.slab([...tail.map(([u,y])=>[u,y-t]),[k*1.94,1.938],[k*.692,1.938]],-.023,.179)
  }
  cut.slab([[-.102,1.061],[.101,1.061],[.163,1.401],[-.163,1.401]],.074,.191,.009)
  p.box(0,t+1.562,.113,3.386,.43,.445,old)
  ledge(p,0,t+1.357,3.707,fillet,.295,dress,.298)
  ledge(p,0,t+1.771,3.721,cornice,.233,dress,.261)
  garland(p,{y:t+2.449,z:.292,width:1.41,drop:.309,count:14,colour:dress})
  for(const [y,r,R,h] of [[2.21,.182,.293,.195],[2.336,.231,.183,.056],[2.432,.121,.213,.14]])
    p.cyl(0,t+y,.198,r,R,h,dress,16)
  p.ball(0,t+2.68,.199,.235,.244,.235,dress)
  for(let j=0;j<8;j++){
    const a=j*pi/4
    for(const h of [-.087,.067])p.ball(.198*Math.sin(a),t+2.68+h,.199+.198*Math.cos(a),.064,.073,.064,old)
  }
  for(const k of sides){
    const u=k*2.109
    p.box(u,t/2,.055,.315,t,.252,dress)
    p.box(u,7.079,.061,.435,7.872,.188,ivory)
    for(const y of [t-.17,10.301,10.49])p.box(u,y,.104,.542,.157,.354,dress)
  }
  const y=8.248
  light(p,'angle',0,y,1.38,2.312,2,'casement',1,trim,{drape:'#605343',blind:.17})
  architrave(p,0,y,1.38,2.312)
  ledge(p,0,6.95,3.928,fillet,.056)
  // Shouldered die, relief and lettering. The charges are indistinct.
  p.box(0,12.62,-.073,2.446,1.816,.462,ivory)
  for(const k of sides){
    p.box(k*1.129,12.621,.088,.26,1.82,.267,dress)
    scroll(p,{x:k*1.444,y:12.351,z:.023,size:.486,colour:dress,angle:k*.63})
    p.ball(k*1.354,13.829,.047,.083,.081,.084,old)
  }
  cartouche(p,{y:12.771,z:.169,colour:dress,size:.906})
  ledge(p,0,13.431,2.819,cornice,.169,dress,.388)
  const crown=archPath(0,13.742,.996,.916,false)
  carving(p,{colour:old}).slab(crown,-.212,.426,.019)
  ribbon(p,crown,edge.map(([d,z])=>[d,z+.247]))
  for(const [text,y] of [['NEW',14.126],['THEATRE',13.851]])
    inscription(p,{text,y,z:.214,height:.221,advance:1.042,colour:trim})
  // The raised field in each bottom panel turns into a diamond.
  // Carry the deeper field of the upper panel to its tiny round stops.
  for(const k of sides){
    const skin=carving(p,{x:k*.586,y:t-2.964,z:-.611,colour:material('wood','#6a3d29')})
    skin.slab([[-.421,.535],[0,.161],[.421,.535],[0,.921]],0,.042,.018)
    for(const j of sides){
      skin.block(j*.205,1.808,.001,.359,1.048,.043,.022)
      skin.block(j*.205,2.759,.001,.359,.176,.032,.016)
      for(const y of [1.357,2.268])skin.oval(.206*j,y,.046,.024,.024,.019)
    }
  }
}

// The angle turns twice through 45 degrees. Carry the joints up to
// each bisector, including the small splayed stones beside the lamp.
function cornerFlags(f,count,both){
  const width=1.887,rows=3,half=f.w/2,tiles=[]
  const rise=j=>.128-.041*j/rows
  const station=(i,j)=>{
    const v=width*j/rows,left=-half-v*Math.tan(pi/8),right=both?-left:half
    return [left+(right-left)*i/count,v]
  }
  function point(i,j){
    const [x,z]=station(i,j)
    tiles.push(x,groundLevel(f,x,z)+rise(j),z)
  }
  const line=[f.survey(-half,0),f.survey(half,0)]
  for(let j=0;j<rows;j++){
    const step=i=>Math.max(0,Math.min(count,i-(j%2)*.5))
    for(let i=0;i<count+j%2;i++){
      const a=step(i),b=step(i+1)
      point(a,j);point(b,j);point(b,j+1);point(a,j+1)
      tiles.push((i*3+j*5)%8)
      const [x,z]=station((a+b)/2,j+.5)
      const w=station(b,j+.5)[0]-station(a,j+.5)[0]
      layFlag(...world(...f.survey(x,z)),f.yaw-surveyAngle,w-.012,width/rows,0,line,rise(j),rise(j+1))
    }
  }
  layPaving(f,tiles)
}

// Large paste bills in a plain field, with a narrow repeat tacked over
// the end panel. Preserve the pause in the brickwork between entrances.
function bills(f,x,w){
  const paper='#dacbad',ink='#312d29',h=2.49
  f.box(x,1.687,.031,w,h,.063,material('paint',paper))
  for(let j=0;j<=6;j++)f.box(x+w*(j/6-.5),1.691,.069,.008,h,.008,old)
  for(const [label,y] of [['TWO',2.237],['ROSES',1.128]]){
    const height=label==='TWO'?.983:.903
    for(const shift of [-.053,0,.053])inscription(f,{text:label,x:x-.105*w+shift,y:y-height/2,
      height,z:.069,advance:.968,colour:material('paint',ink),
      glyphs:{S:[[[6,7],[5,8],[1,8],[0,7],[0,5],[1,4],[5,4],[6,3],[6,1],[5,0],[1,0],[0,1]]]}})
    f.sign(label,x+.388*w,y-.284,.089,w*.183,.365,paper,ink)
  }
  for(const y of [2.626,1.511])f.sign('NEW THEATRE',x+.388*w,y,.087,w*.193,.132,paper,ink)
}

function upper(f,n,street){
  const pitch=f.w/n
  for(let j=0;j<n;j++){
    const x=(j+.5)*pitch-f.w/2
    for(const high of [false,true]){
      if(street&&j===2&&!high)continue
      const y=high?8.262:4.468,h=high?2.283:2.382
      light(f,'light-'+j+'-'+(high?2:1),x,y,1.347,h,2,'casement',1,trim,
        {blind:high&&j%3===1?.217:0,drape:high?'#63503c':undefined,glass:'#293235'})
      architrave(f,x,y,1.347,h)
    }
    if(j===n-1)continue
    const u=x+pitch/2
    f.box(u,6.826,.033,.438,7.318,.139,ivory)
    for(const y of [3.34,10.229,10.417])f.box(u,y,.086,.516,.133,.217,dress)
    if(street?j===1||j===4||j===6:j===1)fallPipe(f,u,10.846,groundLevel(f,u),.272,.201)
  }
  f.course({y:.139,height:.421,depth:.117,material:old})
  return i=>pitch*(i+.5)-f.w/2
}

function serviceDoor(f,x,id,width){
  lobby(f,x,width,2.355,{id,fan:0,step:.156,setback:.353,paired:true,paint:wood,wall:old,trim})
  for(const k of sides){
    const u=x+k*(width/2+.211)
    f.box(u,1.379,.086,.196,2.63,.288,dress)
    ledge(f,u,2.474,.246,fillet,.136,dress,.142)
  }
  const r=width/2+.552
  f.box(x,2.694,.13,r*2,.21,.496,old)
  ledge(f,x,2.779,r*2,fillet,.294,dress,.301)
  carving(f,{x,y:2.882,colour:old}).slab([[-r,0],[r,0],[0,.712]],-.057,.319)
  ribbon(f,[[x-r,2.882],[x,3.594],[x+r,2.882]],edge.map(([d,z])=>[d,z+.311]))
  if(id==='pit')pavedApron(f,x-r,-.071,2*r,.817,4,2,.137,.106)
}

function stageHouse(f){
  // The spec fixes depth. Keep the east wall in line and allow
  // walking room at the otherwise pinched Red Lion back gate.
  const stage=face(f,4.47,-32.24,pi)
  stage.w=14.42
  const {front:loading,ends}=streetRange({id:'red-lion/stage',period:1900,
    source:'OS 25-inch north inset. Oxford History, George Street, New Theatre (1885, 1893).',
    inferred:'Rear wall height, scenery doors, loft lights and backstage returns.',
    depth:10.1,eaves:15.43,wall:brick,frontDepth:.421,endDepth:{'-1':.391,1:.391},
    gableEnds:sides,roof:{rise:2.24,cover:grey}},stage)
  for(const x of [-5,0,5]){
    historicDoor(loading,{id:'dock-'+x,x,width:2.74,height:4.25,head:'square',paired:true,
      paint:'#554236',trim:iron,boards:9,sill:groundLevel(loading,x)+.104})
    light(loading,'loft-'+x,x,8.7,1.56,3.5,3,'segmental',7)
    light(loading,'head-'+x,x,13.12,2.07,1.28,3,'casement',3)
    brickHead(loading,x,4.39,2.74)
  }
  for(const y of [5.1,11.66,15.12])loading.course({y,height:.17,depth:.32,material:material('brick','#7d4636')})
  for(const side of sides){
    const end=ends[side]
    for(const x of [-2.93,0,2.93]){
      light(end,'side-'+x,x,12.97,1.13,2.05)
      brickHead(end,x,14,1.13)
    }
    end.box(0,15.89,.023,1.59,1.32,.085,iron)
    for(let i=-3;i<=3;i++)end.box(0,15.89+i*.174,.086,1.51,.083,.14,grey,0,0,.39)
    fallPipe(loading,side*6.958,15.405,groundLevel(loading,side*6.958))
  }
}

export function newTheatre(f){
  const half=f.w/2,cut=3.288,depth=17.44
  const plan=[[-half,0],[half-cut,0],[half,-cut],[half,-depth],[-half,-depth]]
  const model=building(f,{id:'george/new-theatre',period:1900,width:f.w,depth,eaves:head,
    base,wall:ivory,outline:plan.map(p=>f.survey(...p)),
    source:'OHC POX0122394. Jackson’s Oxford Journal, 17 October 1885 via Oxford History, George Street.',
    inferred:'Depth behind chamfer, far bays, pitch, crest relief, backstage fenestration and sign colours.'})
  f.footprintPolygon(plan)
  f.obstacle(-cut/2,-depth/2,f.w-cut,depth)
  f.obstacle(half-cut/2,-(depth+cut)/2,cut,depth-cut)
  function leaf(id,x,z,yaw,width,thickness=.47,wall=ivory){
    const a=face(f,x,z,yaw)
    a.cut=facade(a,width,head,base,wall,thickness)
    return model.elevation(id,a,{width,wall})
  }
  const george=leaf('front',-cut/2,0,0,f.w-cut,.557)
  const angle=leaf('entrance',half-cut/2,-cut/2,pi/4,cut*Math.SQRT2,.748)
  const victoria=leaf('victoria',half,-(cut+depth)/2,pi/2,depth-cut,.557)
  angle.obstacle(0,-.39,angle.w,.78)
  for(const k of sides)angle.obstacle(k*1.589,.172,.528,.371)
  cornerFlags(victoria,17,false)
  cornerFlags(angle,6,true)
  const grid=upper(george,8,true),aisle=upper(victoria,4,false)
  entrance(angle)
  serviceDoor(george,grid(2),'pit',2.498)
  serviceDoor(victoria,aisle(2),'gallery',2.162)
  bills(george,grid(5.5),5.624)
  bills(victoria,aisle(.48),5.687)
  for(const [p,x,z] of [[george,grid(7)+.742,1.584],[victoria,aisle(0)-.664,1.624]]){
    const lamp=placed(p,x,z,pi/4,groundLevel(p,x,z)+.103)
    gasStandard(lamp,{rest:false,y:3.922,h:.641,r:.384,base:.224})
    lamp.obstacle(0,0,.326,.326)
  }
  // The top three courses bend without a break above the entrance.
  for(const [y,shape] of [[3.144,fillet],[6.972,fillet],[9.944,fillet],[10.51,cornice],[11.79,fillet]]){
    const corners=y===3.144?[plan.slice(0,2),plan.slice(2,4)]:[plan.slice(0,4)]
    for(const stations of corners)runMoulding(f,{path:stations.map(([x,z])=>[x,y,z]),section:shape,colour:dress})
  }
  for(const p of [george,angle,victoria]){
    p.box(0,11.357,-.179,p.w,.883,.366,ivory)
    p.box(0,10.984,.034,p.w,.168,.277,dress)
    p.box(0,10.328,.034,p.w,.267,.188,ivory)
  }
  // Roofs step up behind the front apartments to the auditorium and
  // again to the fly floor. The perimeter closes at the two yard doors.
  f.box(-cut/2,11.311,-3.527,f.w-cut,.158,6.965,lead)
  angle.box(0,11.31,-1.78,angle.w,.166,3.54,lead)
  f.box(0,11.322,-(depth+cut)/2,f.w,.168,depth-cut,lead)
  f.box(3.45,6.28,-14.45,17.2,14.52,15.38,ivory)
  f.footprint(3.45,-(depth+22.14)/2,17.2,22.14-depth)
  f.obstacle(3.45,-(depth+22.14)/2,17.2,22.14-depth)
  pitch(f,3.45,13.54,-14.45,17.2,15.38,3.38,grey,ivory)
  for(const side of sides){
    const u=side<0?-5.15:12.05,w=half-Math.abs(u)
    const wall=leaf('yard-'+side,(u+side*half)/2,-depth,pi,w,.42,brick)
    const n=side<0?4:1
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      if(j===0)historicDoor(wall,{id:'pass',x,head:'square',width:1.68,height:2.595,paint:'#49463a',paired:true})
      else light(wall,'yard-'+j,x,1.814,1.24,1.647)
      for(const y of [5.138,8.749])light(wall,'rooms-'+j+'-'+y,x,y,1.163,1.693)
    }
    fallPipe(wall,.5*w-.201,head,groundLevel(wall,.5*w-.201))
    const end=face(f,side<0?-5.15:12.05,-14.45,side*pi/2)
    for(const x of [-5.58,-2.49,.604,3.706,6.1]){
      end.box(x,12.46,.023,1.21,1.412,.086,iron)
      for(let j=-3;j<=3;j++)end.box(x,12.46+j*.17,.112,1.201,.069,.201,grey,0,0,.417)
    }
  }
  const west=leaf('west',-half,-depth/2,-pi/2,depth,.443,brick)
  for(const x of [-6.634,-4.22,-1.74]){
    for(const y of [1.782,5.244,8.677])light(west,'room-'+x+'-'+y,x,y,1.174,1.623,2)
  }
  for(const x of [-13.677,-7.899])stack(f,x,11.162,-5.379,5,ivory)
  stageHouse(f)
}
