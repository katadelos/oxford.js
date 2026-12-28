import {Color} from 'three'
import {site} from '../../core/site.js'
import {retain} from '../../core/placement.js'
import {face,sides,pi,iron} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {building} from '../../architecture/building.js'
import {wallOpening} from '../../architecture/masonry/deepOpening.js'
import {section} from '../../architecture/profiles.js'
import {samples,loft} from '../../architecture/geometry/surfaces.js'
import {mouldings} from '../../architecture/nearby.js'
import {carving,acanthusSpray,carvedLeaf} from '../../architecture/ornament/relief.js'
import {carvedFace} from '../../architecture/ornament/sculpture.js'
import {scroll,ironBar,collar,spear} from '../../architecture/craft/wrought.js'

const ashlar=material('ashlar','#d2c1a5'),stone='#cebb98',pale='#dfd0b4',shade='#a6947c'
const trim=new Color(pale),weather=new Color(shade)
const half=2.296,depth=.797,spring=2.239,top=3.644

// Taunt 1900, POX0103553 = CC51/00085. The two gate leaves meet
// below the ogee. Turn the leaves into the churchyard for the day.
function gateLeaf(host,k){
  const f=retain(face(host,1.003*k,-.408,-k*pi/2),'gate-'+k)
  const u=-k*1.006
  f.obstacle(u/2,0,1.022,.08)
  for(const y of [.148,1.077,2.187]){
    f.box(u/2,y,0,1.023,.034,.044,iron)
    f.cyl(0,y,0,.041,.041,.119,iron,10)
    f.box(-k*.017,y,k*.051,.038,.077,.112,iron)
  }
  for(let i=0;i<=10;i++){
    const x=u*i/10
    f.box(x,1.199,0,i===0||i===10?.033:.018,2.155,.022,iron)
    if(i%2===0){
      collar(f,{x,y:2.225,r:.025,colour:iron})
      if(i>0&&i<10)spear(f,{x,y:2.24,height:.113,colour:iron})
      else scroll(f,{x:x+(i?-.05:.05)*u,y:2.331,start:(i===0)===(k>0)?0:pi,
        radius:.052,hand:k,width:.014,to:[x,2.22,0]})
    }
    f.ball(x,1.079,.023,.021,.021,.014,iron)
  }
  f.beam(0,.159,.021,u,1.074,.021,.028,iron)
  ironBar(f,samples(24,t=>[u*(.5+.485*Math.cos(pi*t)),1.73+.454*Math.sin(t*pi),-.011]),
    {width:.024,depth:.019})
  for(const s of sides){
    const x=u*(.5+s*.185),origin=u*.5
    for(const [h,d] of [[1.607,1],[1.54,-1]]){
      const start=s*k===-1?pi:0
      scroll(f,{x,y:h+.1*d,z:.017,radius:.148,start,hand:k*s*d,width:.019,
        to:[origin,h-.032*d,.014]})
      scroll(f,{x:x-.07*u*s,y:h+.073*d,z:.017,radius:.074,start:start+pi,
        hand:-k*s*d,width:.014,to:[x+.115*u*s,h,.014]})
    }
  }
  for(const y of [1.428,1.556,1.708])collar(f,{x:u*.5,y,r:.037,colour:iron})
  f.box(u*.933,1.022,0,.137,.146,.067,iron)
  f.cyl(u*.954,1.038,.035,.012,.016,.019,'#95754a',8,0,pi/2)
}

// The relief is drawn on the bronze field itself, with the contours
// taken from Oxford History / St Martin's / st_martin_bronze_sculpture_detail.
// The rider reaches back over the crupper with the sword. The beggar's
// hand passes in front of the horse's shoulder, below the cut in the cloak.
function bronze(host){
  const f=retain(host,'saint-martin')
  const y=4.114
  f.box(0,4.668,-.358,1.211,1.335,1.002,ashlar)
  f.box(0,5.349,-.245,1.244,.083,.831,pale)
  f.box(0,4.664,.151,.893,1.093,.052,'#264139')
  f.box(0,4.091,.213,.928,.059,.383,stone)
  const draw=mouldings(f,380)
  section([[-.456,y],[-.456,y+1.109],[.456,y+1.109],[.456,y]],
    [[0,.156],[.011,.184],[.034,.207],[.054,.199],[.081,.164],[.097,.163],
      [.114,.194],[.143,.194],[.153,.154],[.153,.047]],(...q)=>draw(trim,...q))
  const patina='#638679'
  const g=carving(f,{x:-.472,y,z:.174,size:.001898,colour:patina})
  const shadow=g.tint('#345348'),lit=g.tint('#85a18e')
  g.tint('#25423d').block(247,285,.6,469,568,3)
  shadow.tube([[16,8,22],[16,534,22],[246,559,22],[476,534,22],[476,8,22]],8)
  const border=[[24,0,8],[24,328,8],[34,388,8],[61,402,8],[104,409,8],[102,448,8],
    [118,482,8],[161,515,8],[214,527,8],[246,535,8]]
  const mirrored=border.slice(0,-1).reverse().map(([x,y,z])=>[492-x,y,z])
  shadow.tube([...border,...mirrored],11)
  g.tube([...border,...mirrored].map(([x,y])=>[x,y,17]),5)
  g.tube([[32,323,13],[48,413,13],[95,472,13],[158,509,13],[246,548,13],
    [322,521,13],[396,479,13],[447,399,13],[456,318,13]],7)
  // Hindquarters, weight-bearing foreleg and a second, advanced hind hoof.
  shadow.tube([[288,258,24],[292,154,26],[281,49,20],[293,11,14],[322,9,16]],17,{scale:t=>1-.535*t})
  g.tube([[310,254,62],[305,179,74],[297,146,73],[283,39,70],[295,16,66]],17,{scale:t=>1-.57*t})
  g.oval(289,141,58,12,19,16)
  g.oval(295,13,66,16,8,13)
  shadow.tube([[116,218,23],[83,117,20],[99,28,19],[117,13,16]],16,{scale:t=>1-.52*t})
  g.tube([[134,238,47],[128,191,55],[106,128,59],[143,63,58],[158,18,47],[171,13,49]],19,{scale:t=>1-.548*t})
  g.oval(167,14,49,17,9,14)
  g.oval(206,243,29,134,66,35,20)
  g.oval(126,237,37,56,62,36,15)
  g.oval(280,267,43,61,69,32,14)
  g.tube([[90,257,39],[66,225,39],[67,166,42],[42,112,38],[33,77,27]],17,{scale:t=>1-.93*t})
  for(let i=0;i<4;i++)lit.tube([[82,256,46],[61-i*3,195,50],[65-i*4,151,49],[26+i*8,75+i*8,42]],3)
  g.tube([[267,247,39],[307,294,48],[338,339,54],[370,359,59],[412,347,53]],51,
    {scale:t=>1-.457*t,steps:15})
  g.tube([[407,360,53],[419,338,62],[422,311,67],[417,271,68],[411,254,64]],26,
    {scale:t=>1-.446*t,steps:12})
  g.oval(410,254,67,16,16,15)
  shadow.oval(406,252,82,5,4,3)
  shadow.oval(416,325,91,6,5,4)
  lit.tube([[410,329,87],[415,333,91],[421,332,91]],3)
  shadow.tube([[429,311,89],[414,299,88],[399,310,79],[387,337,83],[360,376,72]],4)
  shadow.tube([[426,266,78],[416,274,86],[396,275,79],[308,307,106],[275,336,109]],3)
  g.tube([[403,355,78],[390,386,89]],10,{scale:t=>1-.96*t})
  g.tube([[429,350,62],[457,376,65]],10,{scale:t=>1-.96*t})
  for(let j=0;j<=8;j++)shadow.tube([[407-10*j,377-j*j*.421,68],[389-10*j,374-j*j*.45,81],
    [384-10*j,357-j*j*.541,81]],5,{scale:t=>1-.925*t})
  // Helmet, tunic, cloak, sword and hanging leg.
  g.oval(235,381,62,56,59,32)
  g.slab([[113,245],[149,301],[191,360],[253,359],[310,330],[249,272],[218,277],[165,184]],64,22,7)
  for(let i=0;i<5;i++)shadow.tube([[277+i*5,348-i*4,91],[228-i*6,321-i*7,99],[157+i*4,299-i*13,92]],4)
  for(let i=0;i<4;i++)lit.tube([[132+i*10,269,83],[145+i*9,237,90],[165+i*5,203+i*7,83]],4)
  shadow.tube([[183,373,84],[211,365,96],[264,367,95],[284,372,78]],6)
  for(const k of sides)for(let i=0;i<3;i++)lit.oval(233+14*(i+1)*k,386+.66*i,94-i*4,4,5,3)
  g.tube([[271,396,72],[307,360,86],[283,348,99]],18,{scale:t=>1-.36*t})
  g.tube([[201,410,74],[162,388,83],[132,328,95]],16,{scale:t=>1-.386*t})
  g.oval(132,324,94,13,11,11)
  lit.slab([[105,338],[133,329],[213,290],[244,291],[217,281],[107,324]],101,8,2)
  g.tube([[244,301,99],[218,278,112],[205,211,111],[222,189,114],[240,177,117]],17,{scale:t=>1-.44*t})
  g.oval(229,179,116,21,9,10)
  carvedFace(g.child(220,442,83,65,.114),{gaze:-.023,brow:.013})
  g.oval(217,463,87,24,19,23)
  lit.tube([[189,455,104],[217,461,113],[242,454,102]],4)
  g.tube([[226,467,89],[212,495,93],[192,499,98],[178,487,99]],8,{scale:t=>1-.923*t})
  for(let i=0;i<4;i++)lit.tube([[226,470,90],[212,487-i,99],[191,492-i*3,98],[179,489-i*3,90]],3)
  // The supporting staff falls straight to the sill.
  shadow.tube([[303,2,96],[307,277,95]],5)
  g.tube([[386,156,93],[359,90,99],[407,17,97],[391,10,108]],17,{scale:t=>1-.526*t})
  g.tube([[408,154,82],[391,98,77],[439,35,64],[436,24,64]],16,{scale:t=>1-.644*t})
  g.tube([[390,168,91],[368,234,101],[340,275,99]],34,{scale:t=>1-.25*t})
  lit.slab([[356,194],[393,213],[428,182],[417,139],[368,165]],107,15,5)
  lit.tube([[400,203,123],[373,186,130],[364,165,127]],4)
  carvedFace(g.child(324,302,105,59,.41),{gaze:-.017,brow:.016})
  g.oval(330,317,91,23,17,24)
  g.tube([[353,263,114],[319,211,115],[282,238,123]],12,{scale:t=>1-.388*t})
  lit.oval(280,239,124,11,9,8)
  g.tube([[371,242,88],[397,254,96],[407,273,94]],10,{scale:t=>1-.459*t})
  f.box(0,3.991,.108,.873,.128,.208,shade)
  f.box(0,3.918,.043,.756,.152,.232,stone)
  f.box(0,3.867,.091,.507,.203,.223,pale)
  acanthusSpray(carving(f,{y:3.742,z:.116,colour:stone,size:.271}))
  for(const k of sides){
    const flower=carving(f,{x:.132*k,y:3.831,z:.158,colour:pale,size:.316,angle:-.887*k})
    acanthusSpray(flower)
  }
}

function wing(host,k){
  const f=retain(host,'cheek-'+k)
  const inside=half,outside=k<0?3.46:2.7
  const width=outside-inside,x=k*(outside+inside)/2
  f.box(x,.165,-.342,width,1.697,.509,ashlar)
  f.box(x,1.041,-.342,width,.117,.572,pale)
  f.block(x,-.342,width,.52)
  const count=Math.round(width/.167)
  for(let i=0;i<count;i++){
    const u=k*(inside+(i+.5)*width/count)
    f.box(u,1.652,-.32,.019,1.162,.02,iron)
    for(const s of sides)f.beam(u,2.13,-.32,u+s*.062,2.219,-.32,.016,iron)
    spear(f,{x:u,y:2.19,z:-.32,height:.095,colour:iron})
  }
  f.box(x,2.089,-.32,width,.034,.041,iron)
}

function pier(host,k){
  const x=k*1.832,p=retain(face(host,x,0),'pier-'+k)
  const rows=[[-.75,.325,.552],[.926,.325,.552],[1.021,.265,.458],[2.348,.265,.458],
    [2.416,.276,.511],[2.63,.279,.336],[2.655,.272,.34],[3.112,.271,.004]]
  const rings=rows.map(([y,w,d])=>[[-w,y,-.08],[-w,y,d],[w,y,d],[w,y,-.08]])
  for(let i=1;i<rings.length;i++)loft(p,i===1||i===3?trim:weather,[rings[i-1],rings[i]],{smooth:false})
  p.obstacle(0,.268,.644,.546)
  p.box(0,1.023,.198,.572,.059,.568,pale)
  wing(host,k)
}

// A four-centred intrados under a returned, crocketed hood. The
// coping breaks around the sides of the bronze instead of crossing it.
function mouth(r,h){
  const left=samples(22,t=>[-r*(1-1.63*t*t+.63*t*t*t),spring+h*(1.89*t-1.875*t*t+.985*t*t*t)])
  return [...left,...left.slice(0,-1).reverse().map(([x,y])=>[-x,y])]
}

export function carfaxGateway(){
  const siteFrame=site(0,0,311.19,316.59,-.316)
  // Keep the left spur behind the north-east buttress, leaving the
  // short eastern rail against the return of the draper's shop.
  const f=face(siteFrame,.252,-.186)
  const model=building(f,{id:'carfax/gateway',period:1908,width:2*half,depth,eaves:5.395,
    base:-.684,wall:ashlar,source:'Taunt POX0103553. Oxford History, St Martin’s, bronze sculpture detail.',
    inferred:'Gate thickness, rear arch, carving depths, open gate position and bronze colour.'})
  const host=model.elevation('front',f)
  host.part('arch',{kind:'passage',x:0,y:1.61,width:2.15,height:3.222,depth})
  host.part('saint-martin',{kind:'sculpture',x:0,y:4.653,width:1.225,height:1.418})
  const layers=[[0,1.393,1.185],[.078,1.29,1.086],[.138,1.29,1.086],[.203,1.231,1.048],
    [.238,1.206,1.037],[.312,1.108,.974],[.361,1.082,.951],[.636,1.082,.951],[.797,1.214,1.044]]
  wallOpening(host,{base:-.684,width:2*half,top,depth,front:ashlar,back:ashlar,lining:trim,
    layers:layers.map(([depth,r,h])=>({depth,cut:[[-r,-.684],...mouth(r,h),[r,-.684]]}))})
  const draw=mouldings(f,800)
  for(const [r,h,z] of [[1.197,1.032,-.224],[1.292,1.102,-.079],[1.46,1.242,.038]]){
    section(mouth(r,h),[[-.045,z-.067],[-.042,z+.039],[-.009,z+.077],[.031,z+.073],
      [.057,z+.038],[.069,z-.056]],(...p)=>draw(trim,...p))
  }
  const g=carving(f,{colour:stone,range:800})
  g.slab([[-1.975,top],[0,5.216],[1.975,top]],-depth,depth)
  for(const k of sides){
    const path=[[-2.32,top],[-1.937,top],[-.355,4.92]].map(([x,y])=>[-x*k,y])
    section(k<0?path:path.reverse(),[[-.078,-.861],[-.078,-.794],[-.055,-.794],[-.055,.025],
      [-.032,.061],[.006,.077],[.051,.041],[.227,.044],[.257,.093],[.304,.083],[.304,-.864],[-.078,-.861]],
      (...q)=>draw(trim,...q))
    for(const [x,y,a] of [[1.476,2.556,1.239],[1.254,2.964,.882],[.909,3.196,.618],[.421,3.327,.338]]){
      const leaf=carving(f,{x:k*x,y,z:.011,angle:-k*a,colour:pale,size:.285})
      leaf.oval(0,.332,.019,.223,.391,.176)
      carvedLeaf(leaf)
      carvedLeaf(leaf.child(.064,.029,-.013,.705,.59*k))
    }
    const p=retain(f,'gateway')
    const start=1.082
    p.block(k*(half+start)/2,-depth/2,half-start,depth)
    p.box(k*1.292,.463,-.327,.412,1.093,.663,ashlar)
    p.box(k*1.29,1.006,-.303,.462,.091,.732,pale)
    p.box(k*1.294,1.065,-.319,.433,.047,.698,shade)
    p.box(k*1.452,2.241,.026,.204,.073,.173,stone)
    pier(host,k)
    gateLeaf(host,k)
  }
  bronze(host)
}
