import {building} from '../architecture/building.js'
import {face,pi,sides,stack,groundLevel} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {section,archPath} from '../architecture/profiles.js'
import {masonryFaces} from '../architecture/mitredRange.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {carving} from '../architecture/ornament/relief.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {laidEaves} from '../architecture/roofs/cover.js'
import {elevation} from './museumLights.js'

// JOJ 17 Oct 1885 6a,b, 100 by 67 feet inside. Oxford Estates,
// Pitt Rivers Conservation Plan (May 2012) pp.17,27,32,54,73.
// Seven blind arches to the north, a single lancet door in the east
// bay. Retain the partially glazed roof before the 1970s alteration.
// Sections of the brickwork, door, south face and glazing inferred.
const w=30.48,d=22.34,e=12.19,rise=6.22,bay=w/7
const yellow=material('brick','#c5a570'),stock=material('brick','#b6945f'),mortar=material('render','#988465')
const pale=material('ashlar','#d7bc90'),red=material('ashlar','#a66548'),stone=material('ashlar','#b39469')
const oak=material('wood','#644331'),shadow=material('wood','#392921'),iron=material('iron','#3b3933')
const slate=material('slate','#57595b'),lead=material('lead','#757269')

// Course each ring on its own radius. Slightly splay the cut side
// of the brick and recess the bed 6 mm on either side of the joint.
function ring(f,r,y,rise,z,depth,width,n){
  const path=archPath(0,y,r,rise,true,n)
  const draw=mouldings(f,640)
  section(path,[[0,z-depth],[0,z-.008],[.008,z-.002],[width,z-.002],[width,z-depth]],
    (...p)=>draw(mortar,...p))
  for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1],[a,b]=path[i]
    const t=.004/Math.hypot(a-x,b-y)
    const point=u=>[x+(a-x)*u,y+(b-y)*u]
    section([point(t),point(1-t)],[[0,z-depth],[0,z-.004],[.006,z+.004],[width-.008,z+.004],
      [width,z-.003],[width,z-depth]],(...p)=>draw((i%5===0?stock:yellow),...p))
  }
}

function loadingDoor(f,x){
  const g=face(f,x,0),draw=mouldings(g,1200),trace=stoneTrace(draw)
  const sill=.164,spring=3.026,r=1.303,h=1.726
  const mouth=archPath(0,spring,r,h,true,42)
  const cut=[[-r,sill],...mouth,[r,sill]]
  f.aperture({part:'loading',x,base:sill,width:2*r,top:spring+h})
  f.part('loading',{kind:'door',x,y:(spring+h+sill)/2,z:-.277,width:2*r,height:spring+h-sill})
  const fill=masonryFaces(g,yellow)
  for(const k of sides){
    stoneTrace((_,...p)=>fill(...p)).plane(yellow,0,[...mouth.filter(([u])=>k*u>=0),[k*r,spring+h]])
    for(let j=0;j<10;j++)g.box(k*(r+.091),sill+(spring-sill)*(j+.5)/10,-.103,.182,(spring-sill)/10-.006,.268,j%4?stone:red)
  }
  section(cut,[[0,.024],[-.013,.024],[-.043,-.007],[-.043,-.163],
    [-.056,-.178],[-.056,-.211],[-.082,-.231],[-.082,-.278]],(...p)=>draw(stone,...p))
  trace.plane(shadow,-.279,cut)
  ring(g,r,spring,h,.035,.109,.227,29)
  section(mouth,[[.22,0],[.22,.071],[.235,.087],[.277,.087],[.291,.073],[.291,-.008]],(...p)=>draw(red,...p))
  for(const k of sides){
    const step=(r-.043)/9
    for(let i=0;i<9;i++){
      const a=(i+.023)*step,b=(i+.977)*step
      const top=x=>{
        const R=(h*h+r*r)/(2*r)
        return spring+Math.sqrt(R*R-(x+R-r)**2)
      }
      const board=[[k*a,sill],[k*a,top(a)],[k*b,top(b)],[k*b,sill]]
      trace.plane(oak,-.254,board)
      trace.bevel(shadow,board,-.254,board,-.278)
    }
    for(const y of [.547,1.702,2.862]){
      const g1=carving(g,{x:k*1.201,y,z:-.256,colour:iron,range:185})
      g1.slab([[0,.057],[-k*.869,.035],[-k*.978,0],[-k*.869,-.035],[0,-.057]],0,.028,.005)
      g.cyl(k*1.19,y,-.207,.035,.035,.199,iron,12)
      for(const p of [.138,.417,.696,.864])g1.oval(-k*p,0,.032,.014,.014,.01,8)
    }
    g.box(k*.05,1.677,-.236,.071,3.029,.037,shadow)
  }
  // Terrain falls away to the north-east. Give the recessed door
  // a landing down to the yard. Riser count and nosing inferred.
  const ground=groundLevel(g,0,.874),count=Math.max(1,Math.ceil((sill-ground)/.174))
  const nose=profile(-.354,-.089).projection(.346).drip(.016,.008).projection(.014)
    .ovolo(.008,.011).fillet(.068).weather(.334,.01).points
  for(let i=0;i<count;i++){
    const h=sill-(sill-ground)*i/count,z=.398+.326*i,w=r+.229+i*.054
    g.box(0,(h+ground-.404)/2,z-.202,w*2,h-ground+.23,.405,stone)
    course(g,pale,[[-w,h,z],[w,h,z]],nose)
  }
  g.box(0,sill-.096,-.116,2*r+.456,.192,.363,pale)
  g.box(0,1.421,-.183,.338,.067,.058,iron)
  g.cyl(-.112,1.343,-.141,.029,.03,.181,iron,10)
}

function arcade(g){
  const r=bay/2-.308,spring=9.066,rise=2.112
  const path=archPath(0,spring,r,rise,true,42)
  const draw=mouldings(g,1100)
  const h=11.584
  const top=[[-bay/2,spring],...path,[bay/2,spring],[bay/2,h],[-bay/2,h]]
  stoneTrace(draw).plane(stock,.266,top)
  section(path,[[0,0],[0,.269],[.216,.269],[.216,-.02]],(...p)=>draw(yellow,...p))
  ring(g,r,spring,rise,.287,.279,.216,39)
  section(path,[[.214,.248],[.214,.292],[.233,.308],[.245,.308],[.25,.298],[.271,.298],
    [.285,.276],[.285,.251]],(...p)=>draw(stone,...p))
}

function walls(model,pitt,k){
  const p=face(pitt,0,k*d/2,k>0?0:pi)
  const f=elevation(model,k<0?'north':'south',p,w,e,.41,yellow)
  const stations=[]
  for(let j=0;j<=7;j++){
    const x=bay*(j-3.5)
    f.box(x,3.926,.122,.616,10.28,.288,yellow)
    for(const y of [.53,8.957])f.box(x,y,.142,.662,.128,.323,stone)
    f.box(x,.186,.144,.697,.552,.368,stock)
    if(!j)continue
    const u=x-bay/2
    stations.push({x:u})
    if(k<0&&j===1)loadingDoor(f,u)
    else{
      f.box(u,.108,.022,bay-.615,.514,.148,stock)
      f.box(u,.406,.036,bay-.615,.091,.166,stone)
    }
  }
  repeatRelief(f,stations,arcade)
  const drip=profile(-.079,0).projection(.433).drip(.026,.011).projection(.031)
    .ovolo(.012,.011).fillet(.104).weather(.173,.053).points
  for(const y of [11.519,11.939])course(f,stone,[[-w/2-.33,y,0],[w/2+.33,y,0]],drip)
  f.box(0,11.814,.083,w+.568,.263,.362,yellow)
  for(let i=-35;i<=35;i++)f.box(i*w/70,11.804,.269,.216,.247,.201,stock)
  eavesGutter(f,w+.438,12.106,.436)
  for(const j of [-2.5,-.5,1.5,3.5])fallPipe(f,j*bay,12.106,.029,.436,.411)
  stack(f,w/2-.595,13.166,-.513,2,yellow)
}

// Above the Anatomy range only the ridge and heads are usually visible.
// Keep the seven diminishing heads within the rake at the east end.
function gable(f){
  const cuts=[],draw=mouldings(f,1200),trace=stoneTrace(draw)
  const glass=stoneTrace(glassFaces(f,1200)),tint=reliefColour('#465357')
  for(let j=-3;j<=3;j++){
    const x=1.571*j,r=.498,h=4.348-.761*Math.abs(j),sill=e+.34
    const y=sill+h-.698
    const path=[[x-r,sill],...archPath(x,y,r,.698,true),[x+r,sill]]
    cuts.push(path)
    trace.bevel(stone,path,0,path,-.203)
    glass.plane(tint,-.203,path)
    section(path,[[-.011,-.045],[-.011,.012],[.014,.039],[.025,.039],[.025,.033],[.031,.033],
      [.031,.039],[.146,.039],[.157,.025],[.157,-.014]],(...p)=>draw(pale,...p))
    f.box(x,(sill+y)/2,-.176,.039,y-sill,.047,iron)
    for(let i=0;i<Math.ceil((y-sill)/.494);i++)
      f.box(x,y-i*.494,-.17,2*r,.032,.049,iron)
  }
  const fill=masonryFaces(f,yellow)
  stoneTrace((_,...p)=>fill(...p)).plane(yellow,0,[[-d/2,e],[0,e+rise+.21],[d/2,e]],cuts)
  section([[-d/2-.216,e-.121],[0,e+rise+.23],[d/2+.216,e-.121]],
    [[-.093,-.404],[-.093,.083],[-.084,.097],[-.067,.097],[-.062,.09],
      [.057,.09],[.074,.079],[.074,-.421]],(...p)=>draw(pale,...p))
}

export function pittRivers(m){
  const p=face(m,-2.33,-76.01,pi/2)
  const model=building(face(p,0,d/2),{id:'university-museum/pitt-rivers',period:1907,width:w,depth:d,eaves:e,wall:yellow,
    source:'Oxford Estates, Pitt Rivers Conservation Plan (2012) pp.17,27,32,54,73. JOJ 17 October 1885, 6a,b. OS north plate.',
    inferred:'Roof panes, gable openings, brick courses and joinery estimated.'})
  p.box(0,(e-1.2)/2,0,w,e+1.2,d-.82,yellow)
  p.block(0,0,w,d)
  const slope=Math.atan2(rise,d/2),span=Math.hypot(rise,d/2)
  for(const k of sides){
    walls(model,p,k)
    gable(face(p,k*w/2,0,k*pi/2))
    const roof=face(p,0,0,k>0?0:pi)
    function strip(t,a,b,x,width,col,lift=0){
      roof.box(x,e+rise*(1-t)+lift,d*t/2,width,a,b,col,0,0,slope)
    }
    strip(.125,.146,.25*span,0,w,slate)
    strip(.56,.146,.62*span,0,w,material('glass','#738a93'))
    strip(.935,.146,.13*span+.66,0,w,slate)
    for(let j=-21;j<=21;j++){
      const x=w*j/42
      strip(.56,.084,.62*span,x,.059,iron,.097)
      strip(.56,.014,.62*span,x,.071,lead,.154)
    }
    for(let j=0;j<=8;j++){
      const t=.25+.0775*j
      strip(t,.032,.061,0,w,lead,.091)
      strip(t,.014,.023,0,w,iron,.117)
    }
    laidEaves(roof,[-w/2,e-.085,d/2+.268],[w/2,e-.085,d/2+.268],rise/(d/2),slate)
  }
  p.box(0,e+rise+.062,0,w+.3,.158,.334,lead)
}
