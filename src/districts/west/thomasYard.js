import {site} from '../../core/site.js'
import {material} from '../../architecture/materials.js'
import {run,face,sides,pi,iron} from '../../architecture/range.js'
import {gardenIron} from '../../architecture/railings.js'
import {archOrder,pierced} from '../../architecture/lombard.js'
import {archPath} from '../../architecture/profiles.js'
import {roundel} from '../../architecture/gothic/tracery.js'
import {drapedStatue} from '../../architecture/ornament/figureRelief.js'
import {shrub} from '../../landscape/trees.js'

const stone='#bcae92',trim='#d4c6a8',edge='#ad9f86'
const wall=material('rubble','#b2a58e'),dress=material('ashlar',stone)
const markers=['#b7aa90','#d4c7af','#a09486','#beaf99','#887c6a','#c9c1b3'].map(c=>material('weatheredAshlar',c))

// Taunt POX0134017, 1906. Low wall and high ironwork, open leaf
// against the left jamb. Cap courses and west hinges inferred.
function enclosure(){
  const north=[[-360.24,348.54],[-361.8,324.4],[-431.2,327.1],[-430.35,344.9]]
  const south=[[-429.94,352.42],[-428.2,380.65],[-380.4,380.65],[-380.4,374.1],[-372.5,374.1],[-370.5,355.44],[-360.66,355.44]]
  for(const line of [north,south])for(let i=1;i<line.length;i++){
    const f=run(...line[i-1],...line[i])
    const east=i===1&&line===north||i===south.length-1&&line===south
    const top=east?.689:1.026
    f.box(0,(top-1)/2,0,f.w,top+1,.41,wall)
    f.box(0,top,0,f.w,.058,.466,edge)
    const n=Math.ceil(f.w/.796),l=f.w/n
    for(let j=0;j<n;j++){
      const u=(j-(n-1)/2)*l
      f.box(u,top+.081,0,l-.007,.126,.535,dress)
      for(const k of sides)f.box(u,top+.151,k*.127,l-.007,.053,.277,stone,0,0,k*.183)
    }
    f.block(0,0,f.w,.42,false)
    if(east)gardenIron(f,{width:f.w,bed:top+.174,top:2.134,hand:1})
  }
  for(const [a,b,orient] of [[north[0],south.at(-1),1],[north.at(-1),south[0],-1]]){
    const leaf=(Math.hypot(b[0]-a[0],b[1]-a[1])-.761)/2
    for(const k of sides){
      const [x,z]=k<0?a:b
      const f=site(0,0,x,z,-orient*pi/2)
      f.box(0,.614,0,.621,3.21,.621,dress)
      for(const [y,w,h] of [[.141,.756,.288],[.334,.691,.106],[2.103,.677,.092],
        [2.197,.732,.126],[2.317,.878,.129],[2.416,.767,.071],[2.481,.624,.084]])
        f.box(0,y,0,w,h,w,trim)
      f.cyl(0,2.58,0,.181,.428,.159,stone,4,0,0,pi/4)
      f.block(0,0,.716,.716,false)
      const hinge=k*orient*.354
      // Fold past a right angle so the diverging north walk can
      // pass the stile. The latch end lies just inside the wall.
      const swing=orient>0&&k===1?.046:1.155
      const g=face(f,hinge,-.417,pi/2+Math.sign(hinge)*swing)
      gardenIron(g,{x:leaf/2,width:leaf,bed:.113,top:2.159,hand:1})
      g.block(leaf/2,0,leaf,.072,false)
      g.beam(.072,.162,-.037,leaf-.071,2.042,-.037,.034,iron)
      for(const y of [.282,1.872]){
        f.box(hinge*.82,y,-.369,.201,.049,.191,iron)
        g.cyl(.08,y,0,.049,.049,.133,iron,12)
        g.box(.238,y,.031,.32,.044,.02,iron)
        for(const u of [.194,.356])g.cyl(u,y,.047,.013,.013,.022,iron,8,0,pi/2)
      }
      g.box(leaf-.026,1.064,0,.069,.147,.097,iron)
      g.box(leaf-.113,1.064,.056,.215,.022,.021,iron)
    }
  }
}

// 1905 rood, Heritage Walks IV p.26. Google Street View, east gate,
// August 2024, for the scalloped hood. Original timber colour unknown.
function rood(){
  const f=site(0,0,-375.35,349.65,-pi/2)
  const oak=material('wood','#564232'),paint=material('wood','#3e5864'),line='#a45d42'
  for(let j=0;j<3;j++){
    const width=1.126-.245*j
    f.box(0,.084+j*.158,0,width,.175,width,dress)
    f.box(0,.152+j*.158,0,width+.038,.059,width+.038,trim)
  }
  f.block(0,0,1.17,1.17,false)
  f.box(0,2.273,0,.177,3.676,.182,paint)
  for(const k of sides){
    f.beam(k*.28,.493,0,k*.081,.757,0,.051,iron)
    f.cyl(k*.216,.497,0,.023,.023,.064,iron,8)
  }
  for(let i=-7;i<=7;i++){
    const x=i*.116,bottom=2.249+Math.abs(x)*1.218,top=4.231-Math.abs(x)*.703
    f.box(x,(top+bottom)/2,-.124,.113,top-bottom,.074,paint)
  }
  f.box(0,3.497,.061,1.417,.159,.162,oak)
  f.box(0,3.812,.065,.166,.577,.166,oak)
  f.box(0,3.888,.163,.329,.121,.036,'#be9963')
  for(const k of sides){
    f.box(k*.524,3.916,.058,1.313,.082,.536,paint,0,-k*.613)
    f.beam(k*.294,2.562,-.066,k*.813,3.601,-.066,.086,paint)
    for(let j=0;j<8;j++){
      const x=k*(j+.5)*.131,y=4.215-Math.abs(x)*.703
      archOrder(f,x,y-.054,.066,.019,.334,[line],{depth:.038})
      f.beam(x-k*.064,y+.046,.339,x+k*.064,y-.046,.339,.024,trim)
    }
  }
  drapedStatue(f,{x:0,y:2.514,z:.22,height:1.153,bow:.47,look:-.34,twist:-.113,
    step:.081,folds:7,cope:0,colour:'#dbc8a9',hands:[[-.786,1.479,-.087],[.786,1.479,-.087]],range:320})
  f.box(0,2.502,.161,.323,.061,.32,oak)
  f.beam(0,2.71,-.091,0,.016,-.976,.023,iron)
}

// Keep daylight behind the pierced wheel heads. A short stone set
// opposite the high tablet marks the foot of an unenclosed grave.
function tablet(g,h,w,c,style){
  const r=w/2,t=h-.32
  const crown=style==='wheel'?
    [[-r,t-.164],...archPath(0,t,r,.349,false),[r,t-.164]]:
    style==='scroll'?[[-r,t],[-r*.84,t+.087],[-r*.641,t+.083],...archPath(0,t+.107,r*.61,.207,false),
      [r*.641,t+.083],[r*.84,t+.087],[r,t]]:
    archPath(0,t,r,.297,style==='point')
  const outline=[[-r,-.207],[r,-.207],...crown.reverse()]
  const cuts=style==='wheel'?[roundel(0,t,r*.562,4).reverse()]:[]
  pierced(g,outline,cuts,c,.133,.066)
  if(cuts.length)archOrder(g,0,t,r*.63,.036,.085,[c],{angle:2*pi,depth:.158})
  if(style==='scroll'){
    for(const k of sides){
      archOrder(g,k*r*.801,t-.038,.057,.027,.082,[c],{angle:2*pi,depth:.157})
      g.box(k*(r-.043),t/2,.071,.034,t,.024,c)
    }
  }
  g.box(0,.071,0,w+.096,.193,.29,c)
  g.box(0,.172,0,w+.043,.043,.241,c)
}

function memorial(g,h,c,ring){
  for(const [i,w] of [.675,.523,.389].entries())g.box(0,.071+i*.128,0,w,.139,w,c)
  const w=h*.099
  g.box(0,h*.579,0,w,h*.839,w,c)
  g.box(0,h*.784,0,h*.521,w,w,c)
  if(ring){
    archOrder(g,0,h*.784,h*.137,.068,w/2-.004,[c],{angle:2*pi,depth:w-.008})
    g.cyl(0,h*.784,w/2,.061,.063,.041,c,8,0,pi/2)
  }
}

function grave(x,z,h,style,finish,kerb=0,angle=0){
  const f=site(0,0,x,z,angle),g=face(f,0,0,pi/2)
  const c=markers[finish]
  const width=style==='point'?.623:style==='wheel'?.716:.764
  if(style==='cross'||style==='ring')memorial(g,h,c,style==='ring')
  else tablet(g,h,width,c,style)
  if(kerb){
    const l=2.424
    f.box(.894,.011,0,l,.084,kerb,'#635642')
    for(const k of sides){
      f.box(.894,.096,k*kerb/2,l,.164,.103,c)
      f.box(.894+k*l/2,.096,0,.103,.164,kerb+.103,c)
      for(const j of sides)f.box(.894+k*l/2,.142,j*kerb/2,.139,.244,.139,c)
    }
    if(kerb>1.2)for(const k of sides){
      const rail=face(f,.894,k*kerb/2)
      gardenIron(rail,{width:l,bed:.149,top:.734,hand:k})
      gardenIron(face(f,.894+k*l/2,0,pi/2),{width:kerb,bed:.149,top:.734,hand:k})
    }
    if(kerb>1)for(const k of sides)shrub(f,1.019+k*.378,k*.138,k===1?.479:.411,{level:true})
    f.block(.894,0,l+.103,kerb+.103,false)
  }else{
    f.block(0,0,.393,width+.099,false)
    if(style==='point'){
      f.box(1.824,.21,0,.104,.514,.436,c)
      f.ball(1.824,.469,0,.052,.117,.218,c)
      f.block(1.824,0,.104,.436,false)
    }
  }
}

function yardCross(){
  const g=site(0,0,-396.16,360.34)
  for(let i=0;i<3;i++){
    const w=1.452-i*.239
    g.box(0,.095+i*.172,0,w,.205,w,dress)
    g.box(0,.18+i*.172,0,w+.022,.051,w+.022,trim)
  }
  g.cyl(0,.697,0,.319,.567,.346,dress,8)
  g.cyl(0,2.131,0,.118,.216,2.643,trim,8)
  for(const [y,w,h] of [[.874,.272,.089],[.952,.233,.031],[3.381,.184,.111],[3.466,.238,.074],
    [3.533,.254,.064],[3.611,.225,.097]])g.cyl(0,y,0,w,w*.944,h,dress,8)
  g.box(0,4.117,0,.129,1.092,.135,trim)
  g.box(0,4.263,0,.897,.128,.135,trim)
  archOrder(g,0,4.263,.239,.054,.051,[dress],{angle:2*pi,depth:.102})
  for(let i=0;i<4;i++){
    const x=Math.sin(i*pi/2),y=Math.cos(i*pi/2)
    for(const k of sides)g.ball(.389*x+.063*k*y,4.263+.389*y+k*.063*x,0,.071,.071,.082,dress)
    g.ball(.464*x,4.263+.464*y,0,.066,.066,.079,trim)
  }
  g.block(0,0,1.482,1.482,false)
}

export function churchyard(){
  enclosure()
  yardCross()
  rood()
  // Bourne chest tomb to the west of the priest's door. No invented
  // inscription. Set beside the walk, leaving the return to the door.
  const chest=site(0,0,-386.346,354.726)
  chest.box(0,.49,0,1.84,.96,.71,dress)
  for(const [y,h,w,d] of [[.123,.264,2.062,.922],[.266,.097,1.963,.831],
    [.932,.103,1.994,.838],[1.015,.115,2.104,.938],[1.102,.068,1.99,.817]])
    chest.box(0,y,0,w,h,d,trim)
  for(const k of sides){
    for(let i=-2;i<=2;i++)chest.box(i*.437,.596,k*.363,.078,.597,.065,stone)
    for(const y of [.341,.836])chest.box(0,y,k*.369,1.807,.049,.063,stone)
  }
  chest.block(0,0,2.12,.96,false)

  // POX0087568, 0106344 and 0106358. Grouped burial plots with low
  // kerbs, small gardens, freestanding tablets and open wheel crosses.
  // Groups and species inferred, not individual grave identifications.
  for(const p of [
    [-378.91,347.71,1.382,'point',3],[-378.81,349.61,1.227,'scroll',2],[-378.99,351.29,1.563,'wheel',1],
    [-376.18,347.17,.927,'round',4],[-377.11,350.93,1.187,'round',2],[-374.52,348.116,.947,'point',3],
    [-373.127,350.441,1.108,'scroll',0],[-372.51,349.384,.761,'round',4],
    [-388.32,359.722,1.336,'point',3],[-392.173,359.801,1.431,'scroll',4],
    [-403.71,360.624,1.682,'wheel',5],[-407.72,359.419,1.412,'cross',0,1.393],[-411.66,361.01,1.281,'scroll',1],
    [-415.43,360.873,1.109,'round',2],[-419.54,359.364,1.473,'ring',5,1.076],
    [-423.137,358.639,1.124,'point',2],[-426.73,360.67,1.77,'cross',1,.896],
    [-374.81,359.31,1.593,'wheel',0],[-377.827,360.869,1.281,'scroll',2],[-381.47,358.791,1.108,'point',5]
  ])grave(...p)
  const types=['scroll','point','ring','round','cross','wheel','point','scroll','cross','round','wheel']
  const beds=[1.071,0,0,1.342,.946,0,0,0,1.127,0,0]
  for(const [x,z,step,mask,skew] of [
    [-427.1,329.762,3.784,'50317.2.9413.50',-.028],[-427.542,334.12,3.862,'4097.61834.256823',-.013],
    [-418.41,363.82,3.923,'7102945.32.8',.016],[-426.26,367.36,3.716,'430.618274.619',-.006],
    [-426.93,371.353,3.926,'871.56230194',.018],[-425.47,375.548,3.672,'06.815.932.0',-.009]
  ]){
    for(let i=0;i<mask.length;i++){
      if(mask[i]==='.')continue
      const j=+mask[i],h=.913+((i*7+j*3)%11)*.081
      grave(x+i*step,z+i*step*skew,h,types[j],(i+j)%6,beds[j],skew)
    }
  }
  const garden=site(-400,349,-400,349)
  for(const p of [[-377.18,345.873,2.477],[-376.11,345.59,1.807],[-378.8,352.369,1.731],
    [-380.99,354.572,1.465],[-390.72,354.53,1.134],[-394.127,354.561,.862],[-397.082,355.042,1.139],
    [-402.611,355.083,2.017],[-403.217,354.331,1.731],[-405.971,354.42,1.276],[-409.71,354.86,1.462],
    [-414.57,353.21,1.81],[-416.07,352.933,1.311],[-420.42,354.188,1.069],
    [-425.58,339.443,1.281],[-423.831,336.972,1.836],[-393.39,336.244,1.18],[-383.8,337.947,1.243],
    [-408.114,362.522,.852],[-392.101,362.316,1.175],[-390.96,362.595,.78],[-401.013,365.351,.924],
    [-418.367,369.242,.812],[-384.212,372.83,.896],[-401.63,377.248,1.437],[-394.929,371.318,.932],
    [-369.12,341.424,1.635],[-367.348,341.058,1.347],[-363.673,343.831,1.298]])shrub(garden,...p,{level:true})
}
