import {Color} from 'three'
import {site} from '../../core/site.js'
import {face,pi,sides,oak,iron} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {archPath,section} from '../../architecture/profiles.js'
import {masonry} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {openingContour,glassFaces} from '../../architecture/masonry/deepOpening.js'
import {diamondQuarries} from '../../architecture/craft/leaded.js'
import {pew} from '../../architecture/craft/oak.js'
import {carving} from '../../architecture/ornament/relief.js'
import {cuspedHead,roundel,traceryLayout} from '../../architecture/gothic/tracery.js'
import {gothicOrder,battlement} from '../../architecture/gothic/orders.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {grid} from '../../survey/southRoads.js'
import {path,parcel,lawn} from '../../landscape/cover.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {landmarkTree} from '../../landscape/v2/trees.js'
import {churchWall,fabric,rubble,ashlar,weather,edge,order} from './minsterChurchGothic.js'

// St Nicholas after Collier & Merrin, 1908. OS SP2811 (59), Kelly's
// Oxfordshire, Asthall p.21, and NHLE 1053514. The EA 1 m DSM resolves
// parallel aisle and nave ridges, the higher cross-gable and the fall
// eastwards. Keep the OS position where these differ by about 2 m.
const slate='#766e61',timber='#6c4c33',flags='#ad9e82'
const stone=new Color(ashlar),pale=new Color(edge),shadow=new Color(weather)
const rect=(w,h)=>[[-w/2,0],[-w/2,h],[w/2,h],[w/2,0]]
const cut=(width,head,rise,x=0,sill=0)=>rise?openingContour({x,width,sill,head,rise,pointed:true}):
  rect(width,head-sill).map(([u,v])=>[u+x,v+sill])
function foundation(){
  gradeTerrain(-22310,-4904,-22264,-4872,(x,z,h)=>{
    const [a,b]=grid(x,z),u=a+22289.1,v=b+4885.04
    const d=Math.min(Math.max(Math.abs(u-3.25)-14.25,Math.abs(v)-3.1),
      Math.max(Math.abs(u-2.9)-9.39,Math.abs(v+4.33)-2.3),
      Math.max(Math.abs(u)-1.88,Math.abs(v+7.39)-1.67))
    const t=Math.min(1,Math.max(0,(d-2.2)/5.1))
    return 33.45+(h-33.45)*t*t*(3-2*t)
  })
}

function wall(model,id,f,w,h,r=0,depth=.516,base=-1.51){
  const p=churchWall(model,id,f,w,h,r,base,depth)
  p.order=model.order
  if(base<0){
    p.obstacle(0,-depth/2,w,depth)
    p.moulding({y:.427,colour:ashlar,returns:[.154,.154],
      profile:[[-.02,-.72],[.081,-.72],[.081,-.037],[.105,-.012],[.08,.035],[-.02,.109]]})
  }
  return p
}
function verge(f,h,r){
  for(const k of sides){
    f.beam(0,h+r+.157,.027,k*f.w/2,h+.081,.027,.173,ashlar)
    f.box(k*(f.w/2-.087),h-.083,.013,.291,.271,.38,ashlar)
  }
  f.box(0,h+r+.181,.038,.274,.24,.271,ashlar)
}

// The north gable has staggered compartments. Each row grows in
// the intervals of the one beneath. The east lancets in POX0179883
// are separate cuts. The ogee lights to the nave have a square head.
function tracery(w,h,r,n,type){
  const b=.09,step=(w-b)/n,a=(step-b)/2
  const foils=(x,y,rise)=>[[x-a,b],...cuspedHead(x,y-rise,a,rise,3),[x+a,b]]
  if(type==='lancet')return [cut(w-2*b,h-b,r-b,0,b)]
  if(type==='net'){
    const y=h-1.306
    const holes=[-step,0,step].map(x=>foils(x,y,.514))
    for(const k of sides){
      const x=k*step/2
      holes.push([[x,y-.288],[x-.153,y-.062],[x-.235,y+.097],
        ...cuspedHead(x,y+.166,.237,.288,3),[x+.235,y+.097],[x+.153,y-.062]])
    }
    holes.push(roundel(0,y+.729,.302,4))
    return holes
  }
  if(type==='plate'||type==='wheel'){
    const y=h-r-.053
    const holes=Array.from({length:n},(_,i)=>foils((i-(n-1)/2)*step,y,.418))
    if(type==='plate')holes.push(roundel(0,y+.356,.223,4,pi/4))
    else{
      for(const k of sides)holes.push(roundel(k*step*.5,y+.236,.176,3))
      holes.push(roundel(0,y+.61,.207,4))
    }
    return holes
  }
  if(type==='ogee')return [-step,0,step].map(x=>[[x-a,b],[x-a,h-.424],
    [x-.86*a,h-.329],[x-.54*a,h-.263],[x-.22*a,h-.211],[x,h-b],[x+.22*a,h-.211],
    [x+.54*a,h-.263],[x+.86*a,h-.329],[x+a,h-.424],[x+a,b]])
  if(!r)return Array.from({length:n},(_,i)=>foils((i-(n-1)/2)*step,h-b,.307))
  const lights=Array.from({length:n},()=>({rise:.324,cusps:3}))
  return traceryLayout({width:w,height:h,rise:r,design:{lights},jamb:b,mullion:b}).holes.map(o=>o.mouth)
}
function window(f,id,x,sill,w,h,r,n,type='cusp'){
  const bells=type==='bell'
  f.cut=(u,y,width,height)=>{
    f.pierce(cut(width,y+height/2,r,u,y-height/2))
    return -.11
  }
  f.opening({id,kind:'tracery',x,y:sill+h/2,width:w,height:h,rise:r,lights:n,pattern:type,bars:0},()=>{
    f.box(x,sill-.063,.045,w+.285,.139,.239,ashlar,0,0,.137)
    if(r&&type!=='lancet')f.order.label(f,{x,spring:sill+h-r,width:w+.185,rise:r+.106})
    if(!r)f.order.label(f,{x,spring:sill+h+.094,width:w+.217,drop:.194,stops:false})
    if(bells){
      for(const k of sides)for(let j=0;j<7;j++)
        f.box(x+k*w*.238,sill+.199+j*.196,-.249,w*.44,.146,.183,'#514635',0,0,.54)
    }else if(n>1)for(let y=.581;y<h-r;y+=.603)
      f.box(x,sill+y,-.076,w-.086,.026,.028,iron)
    f.order.repeat(f,x,sill,0,[w,h,r,n,type,f.depth],p=>{
      const draw=mouldings(p,1260),trace=stoneTrace(draw)
      const outer=cut(w,h,r),holes=tracery(w,h,r,n,type)
      trace.plane(stone,-.095,outer,holes)
      trace.plane(pale,-.311,outer,holes)
      // Turn the inner fillet back to the soffit. The cill stays
      // continuous even when looking up from under the arcade.
      const lip=insetContour(outer,.021)
      trace.bevel(stone,outer,-.311,lip,-.389)
      trace.bevel(pale,lip,-.389,lip,-f.depth-.017)
      trace.bevel(stone,lip,-f.depth-.017,insetContour(outer,-.066),-f.depth-.014)
      const glass=!bells&&stoneTrace(glassFaces(p,1261))
      for(const hole of holes){
        const throat=insetContour(hole,.023)
        trace.bevel(pale,hole,-.095,throat,-.145)
        trace.bevel(shadow,throat,-.145,throat,-.266)
        trace.bevel(stone,throat,-.266,hole,-.311)
        if(!bells){
          glass.plane(new Color('#475355'),-.205,throat)
          glass.plane(new Color('#c7c5ac'),-.209,throat)
          diamondQuarries(p,throat,{z:-.199,pitch:.211,range:21})
        }
      }
      section(outer,[[0,-.096],[.017,-.048],[.056,-.016],[.059,.026],[.107,.026],[.132,-.031]],
        (...pts)=>draw(stone,...pts))
    })
  })
}

export function asthallChurch(ground){
  foundation()
  const f=site(0,0,-22289.1,-4885.04)
  const outline=[[-10.96,-2.23],[-6.5,-2.23],[-6.5,-5.88],[-1.78,-5.88],[-1.78,-8.96],
    [1.78,-8.96],[1.78,-5.88],[7.34,-5.88],[7.34,-7.55],[12.26,-7.55],[12.26,-2.52],[17.5,-2.52],
    [17.5,2.52],[6.3,2.52],[6.3,2.96],[-6.5,2.96],[-6.5,2.23],[-10.96,2.23]]
  const model=building(f,{outline:outline.map(p=>f.survey(...p)),id:'asthall/st-nicholas',width:28.4,depth:12.09,eaves:5.69,wall:fabric,
    period:1908,source:'OS SP2811 59, NHLE 1053514, POX0069838, POX0179872, POX0179883',
    inferred:'Profiles, porch depth, chapel detailing and grave positions'})
  model.order=gothicOrder(f,{stone:ashlar,trim:edge,edge:weather,style:'decorated'})
  const p=wall(model,'transept',face(f,9.8,-7.55,pi),4.92,6.06,2.53)
  verge(p,6.06,2.53)
  window(p,'net',0,2.576,2.366,3.144,1.206,3,'net')
  exterior(f,model)
  structure(f)
  roofs(f)
  furnishings(f)
  yard(ground)
  model.order.finish()
}

// A carved stop above each jamb of the inner door. The paired
// hollow and roll mouldings continue round both springers.
function stop(f,x,y){
  const g=carving(f,{x,y,z:.111,colour:ashlar,range:48})
  g.block(0,.102,0,.225,.103,.114,.018)
  g.oval(0,-.044,.031,.101,.139,.098,8)
  const dark=g.tint(weather)
  for(const k of sides){
    dark.oval(k*.041,-.024,.127,.026,.014,.01,6)
    dark.oval(k*.098,-.034,.036,.019,.063,.061,6)
  }
  g.oval(0,-.053,.13,.022,.041,.042,6)
  dark.block(0,-.098,.106,.065,.016,.015)
}
function door(p,x,width,spring,rise,inner=false,closed=false){
  const h=spring+rise,r=width/2
  p.pierce(cut(width,h,rise,x,.021))
  p.part('entrance',{kind:closed?'door':'passage',x,y:h/2,width,height:h})
  p.order.label(p,{x,spring,width:width+.265,rise:rise+.155,drop:.06})
  const g=face(p,x,0)
  if(closed){
    const panel=stoneTrace(mouldings(g,1300))
    for(const z of [-.195,-.287])panel.plane(new Color(oak),z,cut(width,h,rise))
    p.obstacle(0,-p.depth/2,p.w,p.depth)
  }else{
    for(const k of sides){
      const extent=p.w/2-k*x-r
      p.obstacle(x+k*(r+extent/2),-p.depth/2,extent,p.depth)
    }
  }
  for(const k of sides){
    p.box(x+k*(r+.064),spring/2,-.031,.158,spring+.096,.229,ashlar)
    p.box(x+k*(r+.115),spring,.053,.243,.122,.243,edge)
    if(inner)stop(g,k*(r+.17),spring-.146)
    const leaf=closed?face(g,k*r/2,-.182):face(g,k*(r-.075),-p.depth-r/2,-k*pi/2)
    leaf.box(0,spring/2,-.018,r-.017,spring-.082,.092,oak)
    if(inner){
      for(let j=0;j<3;j++){
        const y=spring*(j+.5)/3
        leaf.box(0,y,.05,r-.157,spring/3-.09,.032,timber)
        leaf.box(0,y,.076,r-.216,spring/3-.159,.032,'#755338')
      }
    }else for(let j=-2;j<=2;j++)leaf.box(j*r/5,spring/2,.051,.029,spring-.089,.045,timber)
    for(const y of [.315,spring-.353]){
      leaf.box(0,y,.081,r-.067,.078,.036,iron)
      leaf.ball(-k*r*.33,y,.123,.059,.059,.031,iron)
    }
    if(!closed)leaf.obstacle(0,0,r,.122)
  }
  order(g,0,spring,r+.065,rise+.071,.012,.113,ashlar)
  p.box(x,.02,-p.depth/2,width,.098,p.depth+.45,flags)
}

function tower(f,model){
  const x=-8.73,w=4.46,h=12.078
  for(let i=0;i<4;i++){
    const base=face(f,x,0,i*pi/2)
    const east=i===1,west=i===3
    const p=wall(model,'tower-'+i,face(base,0,w/2),w,h,0,.595,east?5.992:west?0:-1.5)
    window(p,'bells',0,9.311,1.579,2.147,.779,2,'bell')
    if(west){
      window(p,'west',0,3.878,2.212,3.844,1.138,3)
      door(p,0,1.47,1.835,.723,false,true)
    }
    battlement(p,{from:[-w/2,h],to:[w/2,h],count:3,stone:rubble,trim:ashlar,
      depth:.348,low:.381,high:.919,fraction:.512})
    p.box(w/2-.176,h+.451,-.176,.354,.902,.352,ashlar)
    p.box(w/2-.176,h+.932,-.176,.433,.103,.432,edge)
    if(!east)for(const y of [.537,3.264])p.moulding({y,colour:ashlar,
      from:-w/2+.068,to:w/2-.068,returns:[.105,.105],
      profile:[[-.028,-.055],[.093,-.055],[.093,.006],[-.028,.078]]})
  }
  for(const [y,d] of [[8.631,.133],[11.91,.216],[12.079,.278]]){
    for(const k of sides){
      f.box(x,y,k*w/2,w+d,.134,d+.036,ashlar)
      f.box(x+k*w/2,y,0,d+.036,.134,w-.005,ashlar)
    }
  }
  f.box(x,11.972,0,4.45,.227,4.457,'#655f58')
  f.box(x,8.396,0,4.11,.195,4.11,timber)
  f.cyl(x,13.133,0,.033,.048,2.247,weather,9)
  f.box(x,14.031,0,.543,.046,.046,iron)
  f.footprint(x,0,w,w)
  f.box(x,-.041,0,w,.231,w,flags)
}

function porch(f,model){
  const front=wall(model,'porch',face(f,0,-8.96,pi),3.563,3.229,1.73,.452,0)
  verge(front,3.229,1.73)
  door(front,0,1.826,1.814,.981)
  for(const k of sides){
    masonry(f,k*1.584,1.247,-7.414,.402,3.971,3.104,rubble)
    f.obstacle(k*1.584,-7.414,.402,3.104)
    f.box(k*1.242,.358,-7.28,.356,.372,1.882,ashlar)
    f.obstacle(k*1.242,-7.28,.356,1.882)
    f.box(k*1.626,3.176,-7.424,.467,.134,3.185,weather)
  }
  f.footprint(0,-7.42,3.56,3.08)
  f.box(0,-.065,-7.415,3.548,.271,3.115,flags)
}

function exterior(f,model){
  const aisle=wall(model,'aisle',face(f,.42,-5.88,pi),13.84,5.329,0,.516,0)
  door(aisle,.42,1.587,1.972,.792,true)
  window(aisle,'east',-4.26,1.494,2.173,2.273,0,3)
  window(aisle,'west',4.394,1.472,.627,2.154,.438,1,'lancet')
  const nave=wall(model,'nave',face(f,-.1,2.96),12.8,5.69)
  window(nave,'west',-3.588,1.366,2.025,2.846,0,3,'ogee')
  window(nave,'east',3.52,1.39,2.216,2.897,0,3)
  const west=wall(model,'west-aisle',face(f,-6.5,-4.36,-pi/2),3.04,5.329,2.356)
  window(west,'geometrical',0,1.602,1.909,2.997,1.024,3,'wheel')
  verge(west,5.329,2.356)
  const chapel=wall(model,'chapel-east',face(f,12.26,-5.035,pi/2),5.03,6.06)
  window(chapel,'east',0,1.54,1.936,3.167,.951,2,'plate')
  wall(model,'chapel-cheek',face(f,7.34,-6.715,-pi/2),1.67,6.06)
  const choir=wall(model,'chancel',face(f,11.9,2.52),11.2,4.979)
  window(choir,'west',-3.997,1.493,1.486,2.162,0,2)
  window(choir,'plate',-.688,1.34,1.506,2.611,.836,2,'plate')
  const east=wall(model,'east',face(f,17.5,0,pi/2),5.04,4.979,2.576)
  for(const k of [-1,0,1]){
    window(choir,'lancet-'+k,3.105+k*.796,1.368,.519,k?2.453:2.953,.387,1,'lancet')
    window(east,'lancet-'+k,k*.904,1.383,.728,k?3.187:3.692,.591,1,'lancet')
  }
  verge(east,4.979,2.576)
  wall(model,'chancel-north',face(f,14.88,-2.52,pi),5.24,4.979)
  f.footprint(-.1,.06,12.8,5.8)
  f.footprint(.42,-4.36,13.84,3.04)
  f.footprint(9.8,-5.035,4.92,5.03)
  f.footprint(11.9,0,11.2,5.04)
  for(const [x,z,w,d,h] of [[-.1,.06,12.8,5.8,.077],[.42,-4.36,13.84,3.04,.077],
    [9.8,-5.035,4.92,5.03,.096],[11.9,0,11.2,5.04,.119]])f.box(x,h-.152,z,w,.304,d,flags)
  porch(f,model)
  tower(f,model)
}

// Packer POX0179883 looks through the three round piers to the
// unmoulded inner face of the east wall. The square capital stays
// broader than the shaft. The second order dies onto the abacus.
function arch(f,r,half,spring,rise,top,depth,rich=false){
  const path=archPath(0,spring,r,rise,true,12)
  const outline=[[-half,spring],...path,[half,spring],[half,top],[-half,top]]
  const trace=stoneTrace(mouldings(f,1280))
  for(const z of [-depth/2,depth/2])trace.plane(stone,z,outline)
  trace.bevel(pale,outline,-depth/2,outline,depth/2)
  for(const k of sides){
    order(f,0,spring,r+.065,rise+.065,k*depth/2,.124,ashlar)
    order(f,0,spring,r+.174,rise+.174,k*depth/2,.094,edge)
  }
  if(rich)for(const [i,[x,y]] of path.entries()){
    if(i%2)continue
    const g=carving(f,{x,y:y+.184,z:depth/2,colour:ashlar,range:33})
    g.block(0,.018,0,.127,.143,.087,.019)
    g.slab([[-.052,.02],[0,-.163],[.052,.02]],.029,.092,.012)
    for(const k of sides)g.tint(weather).oval(k*.028,.044,.092,.012,.012,.012,5)
  }
}
function pier(f,x,h,r,volute=false){
  const d=r*2
  f.cyl(x,h/2,0,r,r,h,ashlar,14)
  for(const [y,w,t] of [[.172,.204,.219],[.329,.14,.121],[h-.11,.148,.127],[h-.024,.222,.082]])
    f.box(x,y,0,d+w,t,d+w,edge)
  f.cyl(x,h-.227,0,r+.085,r,.147,ashlar,12)
  f.cyl(x,h-.312,0,r+.056,r+.053,.064,weather,12)
  if(volute)for(const k of sides)for(const j of sides)
    f.cyl(x+k*(r-.015),h-.171,j*r,.119,.119,.18,edge,12,0,pi/2)
  f.obstacle(x,0,d+.212,d+.212)
}
function opening(f,span,r,spring,rise,h,depth,rich=false){
  const a=span/2
  arch(f,r,a,spring,rise,h,depth,rich)
  for(const k of sides){
    masonry(f,k*(a+r)/2,spring/2-.182,0,a-r,spring+.364,depth,rubble)
    f.obstacle(k*(a+r)/2,0,a-r,depth)
    pier(f,k*(r+.129),spring,.24,!rich)
  }
}

function structure(f){
  const aisle=face(f,-.1,-2.84),bay=12.8/3
  for(let j=-1;j<=1;j++)arch(face(aisle,j*bay,0),1.793,bay/2,2.894,1.655,5.876,.547)
  for(const x of [-1.5,-.5,.5,1.5])pier(aisle,x*bay,2.894,.323)
  const chancel=face(f,6.3,.06,-pi/2)
  opening(chancel,5.8,1.642,2.824,1.631,5.704,.586,true)
  chancel.gable(0,5.69,0,.586,2.696,5.8,fabric,pi/2)
  const west=face(f,-6.498,.06,pi/2)
  opening(west,5.8,1.434,2.721,1.613,5.694,.549)
  west.gable(0,5.69,0,.549,2.696,5.8,fabric,pi/2)
  f.gable(9.8,6.051,-2.52,.518,2.532,4.92,fabric,pi/2)
  opening(face(f,9.8,-2.52),4.92,1.618,2.73,1.417,6.052,.51)
  opening(face(f,7.34,-4.362,-pi/2),3.044,1.128,2.698,1.128,5.327,.45)
  f.gable(7.34,5.327,-4.362,.461,2.362,3.044,fabric)
  masonry(f,6.812,2.834,-2.67,1.044,5.847,.724,rubble)
  f.obstacle(6.812,-2.67,1.044,.724)
  // C19 timber screen at the west tower. Leave a clear middle way.
  for(const k of sides){
    const framed=face(west,k*.963,0)
    framed.box(0,.626,0,.863,1.164,.137,timber)
    for(let i=-2;i<=2;i++)framed.box(i*.188,1.469,0,.059,2.817,.18,oak)
    framed.box(0,2.814,0,.852,.206,.207,timber)
    framed.obstacle(0,0,.86,.168)
  }
}

function braces(f,x,w,h,r,king){
  const g=face(f,x,0),half=w/2-.31
  const c=h+.39*r
  g.box(0,c,0,.166,.178,1.184*half,timber)
  if(king)g.box(0,(c+h+r)/2,0,.173,h+r-c,.184,timber)
  for(const k of sides){
    g.beam(0,h+r-.241,0,0,h-.067,k*half,.177,oak)
    g.box(0,h-.545,k*(half-.102),.196,1.108,.159,oak)
    g.box(0,h-1.067,k*(half-.113),.281,.186,.29,ashlar)
    const q=face(g,0,0,k*pi/2)
    const draw=mouldings(q,190),path=[]
    for(let j=0;j<=8;j++){
      const t=pi*j/16
      path.push([-.208-(half-.31)*Math.cos(t),h-.988+(c-h+.938)*Math.sin(t)])
    }
    section(path,[[-.069,-.07],[-.069,.07],[.069,.07],[.069,-.07],[-.069,-.07]],
      (...points)=>draw(new Color(timber),...points))
  }
}
function roofs(f){
  roofPlanes(f,{wings:[
    {x:-.1,z:.06,y:5.69,width:13.12,depth:5.953,rise:2.724},
    {x:.42,z:-4.36,y:5.33,width:14.083,depth:3.218,rise:2.392},
    {x:11.9,y:4.982,width:11.433,depth:5.236,rise:2.624},
    {x:9.8,z:-5.035,y:6.06,yaw:pi/2,width:5.219,depth:5.112,rise:2.577},
    {z:-7.233,y:3.229,yaw:pi/2,width:3.669,depth:3.719,rise:1.783}
  ],colour:slate,lining:'#77614b',thickness:.161,flashing:'#9e9075'})
  for(const k of sides){
    f.box(-.1,5.59,.06+2.897*k,12.82,.212,.257,timber)
    f.box(.42,5.208,-4.36+k*1.52,13.87,.228,.238,timber)
    f.box(11.9,4.882,2.491*k,11.21,.202,.236,timber)
    f.box(9.8+k*2.401,5.94,-5.031,.249,.246,5.043,timber)
  }
  for(const x of [-4.38,-.1,4.17]){
    braces(face(f,0,.06),x,5.8,5.69,2.724,true)
    braces(face(f,0,-4.36),x,3.04,5.33,2.392,false)
  }
  braces(face(f,9.8,-5.035,pi/2),0,4.92,6.06,2.577,false)
  // The choir has its own canted painted lining. Ribs follow the
  // same camber and divide the panel fields above the sanctuary.
  const choir=face(f,11.9,0)
  const spring=4.31
  function point(x,j,r){
    const angle=pi*j/12
    return [x,spring+r*Math.sin(angle),r*Math.cos(angle)]
  }
  const draw=mouldings(choir,380)
  for(let j=0;j<12;j++){
    draw(new Color(j%2?'#62624d':'#616457'),point(-5.55,j,2.21),point(5.18,j,2.21),
      point(5.18,j+1,2.21),point(-5.55,j+1,2.21))
    choir.beam(...point(-5.55,j,2.193),...point(5.18,j,2.193),.056,'#ac895b')
    for(let i=0;i<7;i++){
      const x=-5.31+i*1.718
      choir.beam(...point(x,j,2.163),...point(x,j+1,2.163),.082,timber)
    }
  }
}

// POX0179883 places the pulpit and reader's desk on opposite sides.
// No suspended electric fittings taken from that later view. Alternate
// octagons and squares stand for the unspecified encaustic pavement.
function furnishings(f){
  for(const k of sides)for(const x of [-4.492,-3.493,-2.494,-1.495,1.398,2.397,3.396]){
    const g=face(f,x,k*1.557+.06,pi/2)
    pew(g,{width:1.578,depth:.627,colour:timber})
    g.obstacle(0,.213,1.59,.801)
  }
  for(const [x,z,h,r,n] of [[4.82,1.491,1.488,.578,8],[5.057,-1.266,1.146,.368,4]]){
    const g=face(f,x,z)
    g.cyl(0,.198,0,r,r+.09,.246,oak,n)
    g.cyl(0,.58,0,r*.446,r*.607,.628,timber,n)
    g.cyl(0,(h+.711)/2,0,r,r,h-.711,timber,n)
    g.cyl(0,h,0,r+.049,r+.081,.11,oak,n)
    g.obstacle(0,0,2*r,2*r)
    if(n===8)for(let j=0;j<n;j++){
      const p=face(face(g,0,0,(j+.5)*pi/4),0,r*Math.cos(pi/8))
      for(const k of sides)p.box(k*.169,1.077,.022,.042,.607,.065,'#805634')
      order(p,0,1.193,.159,.166,.034,.037,'#946944',7)
    }
  }
  const font=face(f,-4.877,-4.144)
  for(const [y,r,R,h,c] of [[.172,.548,.601,.198,weather],[.432,.344,.407,.349,ashlar],
    [.638,.45,.348,.109,edge],[.879,.488,.463,.404,ashlar],[1.087,.505,.506,.064,edge],
    [1.211,.232,.492,.207,timber],[1.382,.044,.242,.161,oak]])font.cyl(0,y,0,r,R,h,c,16)
  font.obstacle(0,0,1.134,1.134)
  const draw=mouldings(f,100),tile=new Color('#954737'),buff=new Color('#cab791')
  for(let i=0;i<13;i++)for(let j=0;j<10;j++){
    const x=11.73+.401*i,z=-2+.401*j
    draw((i+j)%2?tile:buff,[x,.128,z],[x+.4,.128,z],[x+.4,.128,z+.4],[x,.128,z+.4])
    draw(shadow,[x-.077,.13,z],[x,.13,z+.077],[x+.077,.13,z],[x,.13,z-.077])
  }
  f.box(16.224,.653,0,1.107,1.003,2.862,'#804538')
  f.box(16.224,1.191,0,1.196,.125,2.953,'#d8ceaf')
  f.obstacle(16.224,0,1.194,2.944)
  for(const k of sides){
    const rail=face(f,14.259,k*1.362,pi/2)
    rail.box(0,.923,0,1.357,.076,.107,oak)
    for(let j=-2;j<=2;j++)rail.cyl(j*.281,.507,0,.033,.062,.786,timber,8)
    rail.obstacle(0,0,1.354,.153)
    const p=face(f,14.987,k*1.981,k<0?0:pi)
    p.box(0,.719,0,3.858,1.16,.044,'#9c744a')
    for(let j=-5;j<=5;j++){
      const x=j*.341
      p.cyl(x,.866,.032,.112,.112,.024,'#835045',14,0,pi/2)
      p.ball(x,.865,.057,.031,.08,.016,'#b8a052')
      for(const m of sides)p.ball(x+m*.04,.87,.057,.023,.039,.017,'#c2ac6b')
    }
  }
  effigy(face(f,9.8,-7.02))
}

// NHLE 1053514. A figure with lion to feet under the north window.
// The short canopy is cut behind the figure, its crockets turn into
// the flanking shafts. The likeness and folds are conjectural.
function effigy(f){
  f.box(0,.394,.457,2.766,.649,.904,ashlar)
  f.box(0,.751,.457,2.897,.115,1.016,edge)
  f.obstacle(0,.459,2.893,1.006)
  for(const k of sides){
    const x=k*1.414
    f.box(x,1.164,.153,.179,1.854,.242,ashlar)
    f.box(x,2.011,.156,.267,.131,.262,edge)
    f.cyl(x,2.321,.153,.017,.147,.493,edge,8)
    f.beam(x,1.498,.117,0,2.421,.117,.137,ashlar)
    for(let j=1;j<=5;j++){
      const u=j/6
      f.ball(k*1.414*u,2.498-u*.932,.156,.083,.117,.072,edge)
    }
  }
  const g=carving(f,{colour:edge,range:55})
  g.tube(cuspedHead(0,1.254,1.258,.809,5).map(([x,y])=>[x,y,.114]),.065)
  g.block(-.939,.873,.163,.49,.119,.494,.033)
  g.oval(-.927,.996,.434,.184,.142,.17,8)
  g.oval(-.596,.964,.423,.258,.158,.256,9)
  g.oval(.094,.946,.451,.728,.13,.232,8)
  for(let i=-2;i<=2;i++)g.tube([[-.531,1.044,.426+i*.063],[.145,1.08,.441+i*.082],
    [.833,.925,.447+i*.1]],.038)
  for(const k of sides)g.tube([[-.683,.953,.447+k*.214],[-.432,1.015,.447+k*.157],[-.581,1.179,.448]],.048)
  g.oval(1.02,.936,.472,.189,.114,.243,8)
  g.oval(.94,1.136,.39,.133,.143,.125,8)
  for(const k of sides)g.oval(.927+k*.094,1.233,.422,.049,.051,.051,6)
}

// POX0069843, 1890–1910. Two barrel sections, three raised straps
// and three finials. The scrolls and drapery return onto the short
// ends. The precise grave is unlocated. Keep it near the yew.
function chest(x,z,carved){
  const f=site(0,0,x,z)
  for(const [y,w,d,t,c] of [[.071,2.264,1.065,.388,weather],[.618,2.015,.887,.774,ashlar],
    [1,2.135,.961,.102,weather],[1.087,2.253,1.042,.092,edge]])f.box(0,y,0,w,t,d,c)
  f.obstacle(0,0,2.258,1.065)
  if(!carved)return
  f.cyl(0,1.12,0,.412,.412,1.932,weather,18,pi/2)
  for(const u of [-.93,0,.93]){
    f.cyl(u,1.121,0,.447,.447,.101,edge,18,pi/2)
    f.cyl(u,1.613,0,.097,.141,.138,edge,10)
    f.ball(u,1.75,0,.117,.142,.117,ashlar)
    f.ball(u,1.911,0,.058,.061,.058,edge)
    for(const k of sides)f.box(u,.607,k*.451,.127,.653,.136,weather)
  }
  for(const k of sides){
    const end=face(f,k*1.017,0,k*pi/2)
    const g=carving(end,{colour:edge,range:45})
    for(const j of sides)for(const y of [.493,.865]){
      const spiral=Array.from({length:18},(_,i)=>{
        const r=.034+i*.0068,t=i*.378
        return [j*(.211+r*Math.cos(t)),y+r*Math.sin(t),.032]
      })
      g.tube(spiral,.023)
    }
    const panel=carving(face(f,0,k*.45,k<0?pi:0),{colour:edge,range:45})
    for(const u of [-.46,.46])for(let i=-1;i<=1;i++)panel.tube([[u-.346,.888,.047],
      [u-.17,.804+i*.061,.051],[u,.761+i*.062,.059],[u+.17,.804+i*.061,.051],[u+.346,.888,.047]],.024)
  }
}
function yard(ground){
  parcel([[-22312.5,-4915.5],[-22290,-4936],[-22275,-4923],[-22269,-4913],[-22265,-4896],
    [-22266.5,-4886],[-22271,-4873],[-22280,-4858],[-22286,-4852],[-22302,-4869],[-22311,-4887]],lawn)
  path([[-22312.1,-4908.8],[-22303.2,-4905],[-22296,-4901],[-22289.1,-4897],[-22281,-4896.4],
    [-22274,-4895.2],[-22265.3,-4892.9]],1.55)
  path([[-22289.1,-4897],[-22289.1,-4891]],1.427)
  chest(-22296.4,-4907.8,true)
  chest(-22301.97,-4902,false)
  chest(-22283,-4900.19,false)
  chest(-22288,-4877.87,false)
  // Individual positions, profiles and grave groupings inferred.
  // Bound the rows by the two walks and leave room round the chests.
  let i=0
  for(const [x,z,n] of [[-22305,-4900,6],[-22308,-4894,4],[-22299,-4916,4],[-22291,-4918,7],
    [-22285,-4912,6],[-22278,-4907,5],[-22273,-4907,5],[-22297,-4880,4],[-22293,-4880,6],
    [-22288,-4875,5],[-22284,-4880,8],[-22280,-4878,7],[-22275,-4880,4],[-22281,-4900,2]]){
    for(let j=0;j<n;j++,i++){
      const g=site(0,0,x+.083*j,z+1.558*j,-pi/2)
      const w=.513+(i%4)*.073,h=.628+(i%5)*.107,c=i%3?'#a6987e':'#b8ad95'
      g.box(0,h/2-.157,0,w,h+.314,.123,c)
      if(i%4)g.cyl(0,h,0,w*.397,w*.397,.122,c,14,0,pi/2)
      else g.box(0,h+.046,0,w+.056,.102,.177,ashlar)
      g.obstacle(0,0,w,.157)
    }
  }
  // One low crown over the old yew's three stem positions. Retain
  // the two outer feet in the clearance survey beside the chests.
  landmarkTree(ground,-22295,-4911,10.73,'yew',{spread:.57})
  for(const [a,b,d] of [[-22294.12,-4911.24,8.86*.051],[-22296.2,-4911.84,8.16*.051]])ground.block(a,b,d,d)
  broadleaf(ground,-22303.8,-4890.05,8.61,true)
  tree(ground,-22278,-4912,7,3,true)
}
