import {pavedApron} from '../survey/pavedApron.js'
import {placed,retain} from '../core/placement.js'
import {face,pi,sides} from '../architecture/range.js'
import {wallOpening,openingContour} from '../architecture/masonry/deepOpening.js'
import {material,reliefColour} from '../architecture/materials.js'
import {loft,samples,revolve} from '../architecture/geometry/surfaces.js'
import {course} from '../architecture/geometry/moulding.js'
import {ironBar,scroll,collar,castLeaf} from '../architecture/craft/wrought.js'
import {blade,carving} from '../architecture/ornament/relief.js'
import {wall,trim,stone,pale,iron,lead,ledge,rim,crownCourse} from './oldAshFabric.js'
import {herm} from './broadHerm.js'

// Taunt POX0109812, RCHME ground plan. The two outer spans break
// backwards at the end busts. The longer straight run at the museum is
// made of two separate lengths divided by the iron gates.
const line=[[-8.823,5.315],[-5.402,7.117],[-1.372,7.117],
  [1.372,7.117],[5.402,7.117],[9.024,5.575]]
const plinth=material('weatheredAshlar','#9a8a73')
const coping=[[-.283,0],[.236,0],[.257,.027],[.268,.027],[.283,.039],[.283,.11],[0,.159],[-.283,.11]]
const split=material('iron','#444337')
const bar=reliefColour(iron)
function point(f,x,y,height,r){
  const ring=(d,v)=>sides.flatMap(k=>[[x+k*d,y+v,k*d],[x-k*d,y+v,k*d]])
  loft(f,bar,[ring(r,0),ring(r*.877,.029),ring(.001,height)],{smooth:false,caps:true,range:185})
}
function finial(f,x,y){
  // Split a solid standard into two pairs of reversed C-scrolls with
  // the smaller eyes below and the square tip rising above both.
  f.box(x,y-.057,0,.041,.204,.041,iron)
  for(const k of sides){
    scroll(f,{x:x+.084*k,y:y+.008,hand:-k,start:k<0?0:pi,radius:.084,width:.014,depth:.023,colour:iron})
    scroll(f,{x:x+.074*k,y:y-.097,hand:k,start:k<0?0:pi,radius:.074,width:.014,depth:.023,colour:iron})
  }
  collar(f,{x,y:y-.039,r:.034,colour:split})
  point(f,x,y+.031,.149,.019)
}
function bars(host,width,b,h,n){
  const f=retain(host,'old-ash-iron'),s=width/n,m=Math.floor(n/2)
  for(const v of [b+.071,b+.608*h])f.box(0,v,0,width,.031,.045,iron)
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*s,r=i===m?.019:.013,top=b+h-(i===m?.018:.145)
    f.box(x,(b+top)/2,0,r*2,top-b,r*2,iron)
    f.box(x,b+.017,0,.045,.034,.048,lead)
    if(i===m)finial(f,x,b+h+.082)
    else point(f,x,top,.145,r)
    if(i===n-1)continue
    const u=x+s/2,t=b+.608*h
    f.box(u,(t+b)/2,0,.016,t-b,.016,iron)
    point(f,u,t,.083,.008)
  }
}
function span(f,[x,z],[X,Z],i){
  const len=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x)
  const p=placed(f,(X+x)/2,(Z+z)/2,a,0)
  p.box(0,.033,0,len,1.243,.573,plinth)
  p.box(0,.639,0,len,.121,.538,trim)
  p.box(0,1.142,0,len,.936,.476,wall)
  ledge(p,0,1.596,len,0,coping,stone)
  p.obstacle(0,0,len,.563)
  const left=i===0?.327:.289,right=i===4?.327:.289
  bars(face(p,(left-right)/2,0),len-left-right,1.733,1.966,i===0?19:21)
}

export function vase(f,x,y,z){
  const trace=[[0,.274],[.049,.274],[.049,.242],[.079,.215],[.121,.195],[.157,.174],
    [.174,.18],[.192,.176],[.207,.13],[.231,.127],[.257,.161],[.272,.161],
    [.344,.212],[.451,.26],[.526,.267],[.613,.245],[.675,.203],[.692,.192],
    [.715,.192],[.741,.179],[.75,.121],[.784,.138],[.802,.138],[.81,.102],
    [.869,.092],[.927,.071],[.986,.013]]
  revolve(f,stone,trace.map(([u,r])=>[y+u,r]),{x,z,steps:24,caps:true,creases:[1,2,7,10,16,18,20]})
  for(let i=0;i<7;i++){
    const leaf=face(face(f,x,z),0,0,i*2*pi/7)
    blade(carving(leaf,{y:y+.796,z:.082,size:.173,colour:pale}),{curl:.161,lobes:1,veins:false})
  }
}
function endPier(f){
  f.box(0,.386,0,.81,1.592,.844,plinth)
  f.box(0,2.804,0,.713,3.272,.712,wall)
  const ring=[[-.354,.354],[.354,.354],[.354,-.354],[-.354,-.354]]
  const section=crownCourse.map(([d,h])=>[d*.556,h*.609])
  course(f,pale,ring.map(([x,z])=>[x,4.319,z]),section,{loop:true,caps:false})
  f.box(0,4.58,0,1.05,.064,1.05,lead)
  loft(f,stone,[[4.61,.513],[4.708,.422],[4.739,.41],[4.771,.352],[4.828,.343]]
    .map(([y,r])=>[[-r,y,r],[r,y,r],[r,y,-r],[-r,y,-r]]),{smooth:false,caps:true})
  vase(f,0,4.828,0)
  f.obstacle(0,0,.81,.844)
}

// The lattice ends in a shallow hollow under the middle spear. Each
// leaf has a full-height hanging stile and its own two pintles.
function gates(f){
  const g=retain(f,'old-ash-gate'),r=1.073,top=x=>1.621+.536*Math.abs(x/r)**2.72
  g.box(0,-.082,0,2.231,.299,.786,plinth)
  g.obstacle(0,0,2.224,.096)
  for(const k of sides){
    for(const h of [.148,1.29])g.box(k*.537,h,0,1.063,.04,.042,iron)
    for(const [x,h] of [[.026,1.748],[r,2.248]])g.box(k*x,h/2+.056,0,.037,h,.044,iron)
    for(const y of [.32,1.852]){
      g.cyl(k*r,y,.024,.029,.029,.154,split,12)
      g.box(k*(r-.052),y,.026,.211,.066,.022,split)
      for(const x of [r-.119,r-.061,r+.027])g.ball(k*x,y,.039,.009,.009,.007,iron)
    }
    for(let i=0;i<2;i++){
      const x=.027+.518*i,X=x+.518
      for(const d of sides)ironBar(g,[[k*x,.719-.561*d,.016*d],[k*X,.719+.561*d,.016*d]],
        {width:.028,depth:.032,colour:iron})
      g.cyl(k*(x+.259),.719,.035,.018,.018,.022,split,10,0,pi/2)
    }
    ironBar(g,samples(20,t=>[k*t*r,top(t*r),0]),{colour:iron,width:.028,depth:.036})
    for(let j=1;j<6;j++){
      const x=k*j*r/6,h=top(x)+.038
      g.box(x,(h+1.29)/2,0,.018,h-1.29,.018,iron)
      point(g,x,h,.113,.009)
    }
    scroll(f,{x:k*(r-.075),y:2.264,z:0,hand:k,start:k<0?pi:0,radius:.078,colour:iron,width:.017})
    castLeaf(f,{x:0,y:1.776,z:.035,angle:k*.607,colour:iron})
  }
  g.box(0,1.107,.035,.216,.084,.034,iron)
  g.box(-.044,1.117,.065,.096,.103,.031,split)
  g.ball(-.044,1.131,.082,.008,.008,.004,'#191b1b')
  g.box(-.044,1.117,.082,.008,.028,.004,'#191b1b')
  point(g,0,1.764,.234,.021)
}

// Through wicket beside the Sheldonian's westernmost head. Keep the
// arch cut all the way through and hang the leaf flat on the court side.
function wicket(g){
  const w=1.158,open=1.032,spring=1.938,z=.219,r=open/2
  const f=face(g,0,z)
  const path=d=>openingContour({width:open+2*d,sill:-.621,head:spring+r+d,rise:r+d,steps:15})
  wallOpening(f,{width:w,top:2.749,base:-.621,depth:z*2,front:wall,back:wall,lining:pale,
    layers:[{depth:0,cut:path(.018)},{depth:.029,cut:path(0)},{depth:2*z-.025,cut:path(0)},
      {depth:2*z,cut:path(.018)}]})
  for(const k of sides){
    g.obstacle(k*(w+open)/4,0,(w-open)/2,2*z)
    const a=face(g,0,k*z,k<0?pi:0)
    const arc=path(.014).slice(1,-1).map(([x,y])=>[x,y,0])
    rim(a,arc,[[0,-.01],[0,.036],[.007,.046],[.023,.046],[.034,.029],[.064,.029],[.064,-.01]])
    for(const d of sides)a.box(.585*d,spring,0,.132,.061,.149,trim)
  }
  ledge(g,0,2.698,w,0,coping)
  bars(g,w,2.825,1.053,7)
  const door=face(g,open,-.302,pi),wood=material('wood','#533423')
  for(let j=-4;j<=4;j++){
    const x=j*.112,h=u=>spring+Math.sqrt(r*r-u*u)-.042
    const edge=[x-.055,x+.055],outline=[[edge[0],.098],...edge.map(u=>[u,h(u)]),[edge[1],.098]]
    loft(door,reliefColour(wood),[-.031,.031].map(z=>outline.map(([u,y])=>[u,y,z])),{smooth:false,caps:true})
    for(const y of [.347,1.755])door.ball(x,y,.058,.008,.008,.005,iron)
  }
  for(const y of [.347,1.755]){
    door.box(-.033,y,.041,.941,.071,.021,iron)
    door.cyl(.502,y,.025,.027,.027,.186,iron,12)
  }
  door.box(-.397,1.057,.049,.085,.144,.043,iron)
  door.ball(-.397,1.093,.108,.036,.036,.04,split)
  door.obstacle(0,0,1.021,.087)
}

export function museumScreen(f,model){
  const screen=model.elevation('screen',face(f,0,7.117),{width:18.91,top:5.872})
  for(const [i,[x,z]] of line.entries()){
    const p=face(f,x,z)
    if(!i||i===5)endPier(p)
    else{
      p.box(0,.022,0,.824,1.314,.802,plinth)
      p.box(0,.632,0,.781,.147,.772,trim)
      p.box(0,2.057,0,.602,2.794,.593,wall)
      p.obstacle(0,0,.824,.802)
      herm(placed(p,0,0,0,3.343),12+i)
      screen.part('herm-'+i,{kind:'bust',x,y:3.928,z:z-7.117,height:1.6,width:.771})
    }
    if(i<5&&i!==2)span(f,line[i],line[i+1],i)
  }
  for(const i of [0,5]){
    const [x,z]=line[i],p=face(f,x,z/2,i?-pi/2:pi/2)
    p.box(0,1.655,0,z,5.066,.444,wall)
    p.box(0,.116,0,z,1.286,.56,plinth)
    p.obstacle(0,0,z,.492)
    ledge(p,0,.718,z,.146)
    ledge(p,0,3.952,z,.025,crownCourse)
    vase(p,z*.302,4.342,0)
  }
  // The thin straight flags from Broad continue under the open wicket.
  pavedApron(f,-10.187,2.819,.858,4.269,2,5,.077)
  pavedApron(f,-8.26,.67,16.52,4.469,19,7,.07)
  pavedApron(f,-4.85,5.139,9.7,1.44,12,3,.07)
  gates(face(f,0,7.117))
  screen.part('lattice-gate',{kind:'gate',x:0,y:1.208,width:2.144,height:2.413})
  const z=5.315,x=-9.758
  wicket(face(f,x,z))
  model.elevation('wicket',face(f,x,z),{width:1.158,top:4.043})
    .part('gate',{kind:'passage',x:0,y:1.227,width:1.032,height:2.454,depth:.438})
}
