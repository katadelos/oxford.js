// The BILLIARDS board hangs just inside No.5 in Taunt POX0089613.
// The stair beside 18 leaves no cue room for a full-size table in
// no.19. A smaller eight-foot bed fits between stair and breast. Both
// the placement and the size are choices, not documented fittings.
import {placed} from '../../core/placement.js'
import {face,sides,pi} from '../../architecture/range.js'
import {gardenFace,eastFoot} from '../../survey/goldenCross.js'
import {partitionPlan} from '../../survey/partitionPlan.js'
import {fittedWall} from '../../architecture/masonry/fittedWall.js'
import {sweep,loft,samples} from '../../architecture/geometry/surfaces.js'
import {profile,course} from '../../architecture/geometry/moulding.js'
import {material,boardColour,reliefColour} from '../../architecture/materials.js'
import {beerEngine,tankard,goblet} from '../../architecture/innFittings.js'
import {bottle,syphon,aleGlass} from '../../architecture/barStock.js'
import {panel} from '../../architecture/craft/oak.js'
import {gasPendant,teaTable,picture} from '../../architecture/sittingRoom.js'
import {brass,old,black,ebony,nut,elm,pipe,turned,edge,frame,silver} from '../north/lambCabinet.js'
import {changeDish,matchStand} from '../north/eagleRoomDetails.js'

const pine=material('paint','#254237'),wood=material('wood','#653522')
const cloth='#246746',white='#f1e6ce'
function back(p){
  p.obstacle(0,.213,4.46,.461)
  p.box(0,.44,.172,4.45,.88,.354,ebony)
  p.box(0,.914,.221,4.51,.068,.463,nut)
  edge(p,0,.862,.44,4.5)
  for(let i=-1;i<=1;i++){
    const g=face(p,i*1.43,0)
    for(const k of sides){
      panel(placed(g,k*.352,.352,0,.066),{width:.689,height:.756,colour:wood})
      g.ball(k*.113,.69,.428,.021,.021,.022,brass)
    }
    silver(g,0,1.823,.057,1.297,1.657)
    for(let n=0;n<4;n++){
      const h=.948+n*.423
      if(n)g.box(0,h-.017,.181,1.393,.034,.257,nut)
      edge(g,0,h-.034,n?.304:.439,1.375)
      for(const k of sides){
        g.cyl(k*.603,h+.043,.293,.009,.012,.094,old,12)
        g.ball(k*.603,h+.09,.293,.013,.013,.013,brass)
      }
      g.cyl(0,h+.073,.293,.006,.006,1.271,brass,12,pi/2)
      for(let j=-4;j<=4;j++){
        const x=j*.132
        if(!n&&!i)aleGlass(g,x,h,.221,0)
        else if(n===1&&i===-1)goblet(g,x,h,.174)
        else if(!n&&i>0){
          if(j%2===0)syphon(g,x,h,.165,j*.37)
        }else bottle(g,x,h,.176+(j%2)*.019,6+i*2+n+j,n<2?'beer':'wine',.97)
      }
    }
  }
  for(const x of [-2.145,-.715,.715,2.145]){
    turned(p,x,.948,.196,nut,[[0,.075],[.086,.068],[.103,.051],[.267,.061],[.302,.049],
      [.333,.065],[.356,.061],[.391,.031],[1.42,.046],[1.49,.034],[1.523,.058],
      [1.544,.066],[1.56,.051],[1.686,.074],[1.724,.083],[1.773,.081]],24)
    for(const h of [1.045,1.319,2.479])p.cyl(x,h,.196,.067,.067,.011,brass,24)
  }
  for(const [h,w,d] of [[2.696,4.42,.318],[2.76,4.497,.361],[2.804,4.602,.421]]){
    p.box(0,h,d/2,w,.061,d,nut)
    edge(p,0,h-.037,d,w,wood)
  }
}

// Local origin at the middle of the bar top in plan. The middle
// socket has its pin 105 mm left of the server's axis, 490 mm ahead.
function counter(p){
  p.obstacle(0,0,4.46,.585)
  p.box(0,.472,.016,4.427,.944,.415,wood)
  // Bullnose only on the drinking edge. A dry, square joint on the
  // till side, a rubbed margin and a shallow spill groove on the top.
  const timber={role:'polishedWood',tint:'#7a4028'}
  const top=boardColour(timber,([x,y,z])=>[x,y+z])
  const lip=profile(-.293,-.072,.00035).projection(.581).ovolo(.029,.028)
    .fillet(.018).cavetto(-.022,.026).points
  const section=[...lip]
  section.push([.239,0],[.236,-.003],[.228,-.003],[.225,0],[-.293,0])
  course(p,top,[[-2.255,1.017,0],[2.255,1.017,0]],section)
  p.box(0,.981,-.317,.991,.072,.048,nut)
  for(const sign of sides){
    const q=face(p,2.242*sign,.003,sign*pi/2)
    for(const x of [-.22,.21])q.cyl(x,.98,.015,.005,.005,.006,old,18,0,pi/2)
  }
  for(let i=-3;i<=3;i++){
    const u=.625*i
    panel(placed(p,u,.235,0,.123),{width:.619,height:.73,colour:wood})
    panel(placed(p,u,-.214,pi,.085),{width:.619,height:.589,colour:wood})
    p.box(u,.792,-.222,.612,.216,.039,ebony)
    frame(face(p,u,-.244,pi),0,.792,0,.554,.163,nut,.015)
    pipe(p,[[u-.093,.82,-.239],[u-.091,.788,-.282],[u-.071,.769,-.297],
      [u+.071,.769,-.297],[u+.091,.788,-.282],[u+.093,.82,-.239]],.008,brass)
  }
  for(let i=-4;i<=4;i++){
    const u=i*.547
    if(i%2===0){
      p.cyl(u,.188,.336,.025,.027,.224,old,16,0,pi/2)
      p.cyl(u,.094,.431,.016,.021,.187,old,14)
      p.cyl(u,.015,.431,.048,.052,.03,brass,16)
    }
  }
  for(const k of sides)panel(placed(p,k*2.189,.02,k*pi/2,.073),{width:.474,height:.871,colour:wood})
  p.cyl(0,.188,.431,.022,.022,4.39,brass,18,pi/2)
  for(const [y,h,d,c] of [[.06,.119,.305,ebony],[.145,.056,.319,nut],[.905,.094,.302,nut],
    [.968,.019,.328,old],[1.002,.029,.339,nut]])p.box(0,y,d-.041,4.462,h,.082,c)
  edge(p,0,.875,.306,4.46)
  beerEngine(p,.595,1.017,-.126,3,1,.14)
  changeDish(p,-1.277,1.017,.119)
  matchStand(p,-.255,1.017,.184)
  syphon(p,1.735,1.017,-.122,.44)
  for(let i=0;i<4;i++)aleGlass(p,1.344+i*.152,1.017,.141,0)
  tankard(p,-1.813,1.017,-.027,false,.3)
}

function pocket(f,x,z,start,span){
  const p=face(f,x,z,start)
  const hoop=(r,y,t)=>[r*Math.cos(t*span),y,r*Math.sin(t*span)]
  sweep(p,reliefColour(old),samples(36,t=>hoop(.095,.862,t)),
    samples(18,t=>[.015*Math.cos(2*pi*t),.015*Math.sin(2*pi*t)],true),
    {closed:true,smooth:true,caps:true})
  for(let i=0;i<12;i++){
    const a=i/11
    for(const k of sides)for(let j=0;j<5;j++){
      const sample=n=>hoop(.096-.011*n,.858-n*.049,a+k*(n%2)*.036)
      p.beam(...sample(j),...sample(j+1),.0036,white)
    }
  }
  p.cyl(0,.603,0,.046,.041,.023,wood,16)
}

function billiards(p){
  p.obstacle(0,0,2.786,1.58)
  for(const k of sides){
    for(const x of [-1.017,0,1.017]){
      turned(p,x,0,k*.484,wood,[[0,.117],[.048,.126],[.069,.092],[.103,.079],[.162,.065],
        [.305,.094],[.371,.106],[.418,.093],[.465,.065],[.49,.109],[.531,.117],[.66,.115]],24)
      p.box(x,.62,k*.484,.238,.19,.237,nut)
    }
    p.box(0,.692,k*.589,2.449,.209,.114,nut)
    edge(face(p,0,k*.647,k>0?0:pi),0,.613,0,2.427)
    p.box(1.178*k,.692,0,.121,.209,1.16,nut)
  }
  const baize=Object.assign(reliefColour(cloth),{finishId:24})
  // Scallop the slate and take the baize down each pocket throat.
  const half=[]
  for(const [cx,cz,from,to] of [[0,.61,1,0],[1.22,.61,0,1],[1.22,-.61,1,0],[0,-.61,0,1]]){
    half.push(...samples(12,t=>{
      const a=(from+(to-from)*t)*pi/2
      return [cx+(cx?-1:1)*.073*Math.cos(a),cz-Math.sign(cz)*.073*Math.sin(a)]
    }))
  }
  const shape=[...half,...half.slice(1,-1).reverse().map(([x,z])=>[-x,z])]
  for(const [y,h,c] of [[.694,.113,reliefColour(ebony)],[.807,.014,baize]])
    loft(p,c,[y,y+h].map(v=>shape.map(([x,z])=>[x,v,z])),{caps:true,smooth:false})
  for(let i=0;i<4;i++){
    const side=face(p,0,0,i*pi/2),r=i%2?.61:1.22,d=i%2?1.22:.61
    const cushions=i%2?[[0,2*r-.169]]:[[-r/2,r-.151],[r/2,r-.151]]
    for(const [x,w] of cushions){
      side.box(x,.826,d+.096,w,.107,.15,nut)
      const rubber=[[.045,-.026],[-.012,-.026],[-.021,-.018],[-.028,-.003],
        [-.028,.003],[-.022,.012],[.013,.031],[.045,.031]]
      sweep(side,baize,[[x-w/2+.009,.843,d],[x+w/2-.009,.843,d]],rubber,
        {closed:true,caps:true})
      for(const j of [-1,0,1])side.cyl(x+j*w/4,.881,d+.101,.007,.007,.003,white,12)
    }
    pocket(side,r,d,-pi/2,pi*1.5)
    if(i%2===0)pocket(side,0,d,0,pi)
  }
  for(const [x,z,c] of [[-.961,.117,white],[.734,-.091,'#99251d'],[.508,.382,'#e1c48c']])
    p.ball(x,.847,z,.026,.026,.026,c)
  for(const k of sides){
    const cue=face(p,k*.34,k*.291,k*.219)
    cue.cyl(0,.833,0,.007,.016,1.451,elm,24,pi/2)
    cue.cyl(.603,.837,0,.016,.016,.218,ebony,24,pi/2)
    for(const x of [.502,.528,.682,.694])cue.cyl(x,.837,0,.0165,.0165,.004,old,24,pi/2)
    cue.cyl(-.728,.829,0,.007,.007,.013,white,20,pi/2)
    p.cyl(k*.841,2.649,0,.011,.011,.663,brass,12)
  }
  p.cyl(0,2.326,0,.021,.021,1.934,old,16,pi/2)
  for(let i=-1;i<=1;i++){
    const q=face(p,i*.783,0)
    q.cyl(0,2.248,0,.031,.037,.172,brass,16)
    q.cyl(0,2.051,0,.089,.264,.22,pine,36)
    q.cyl(0,1.951,0,.271,.268,.019,brass,36)
    q.ball(0,1.943,0,.103,.092,.103,{gas:'#ffe9c4'})
  }
}

// Cast register under a slate shelf. The old flue rises in the
// thickness of the south wall, between the two garden windows.
function hearth(p){
  const slate=material('slate','#4c4540'),tile=material('tile','#7e493a')
  p.obstacle(0,.227,1.46,.464)
  p.box(0,.027,.406,1.644,.054,.82,slate)
  p.box(0,1.49,.161,1.368,2.98,.322,'#d3bfa3')
  p.box(0,.566,.339,1.176,1.057,.061,black)
  for(const k of sides){
    for(let j=0;j<6;j++)p.box(k*.433,.182+j*.149,.377,.139,.142,.038,tile)
    p.box(.619*k,.606,.407,.142,1.118,.167,ebony)
    p.box(.619*k,.181,.437,.203,.254,.173,nut)
    p.box(.619*k,.988,.439,.202,.196,.177,nut)
    frame(p,.619*k,.597,.496,.091,.553,elm,.009)
    p.box(k*.331,.496,.408,.047,.872,.051,old)
  }
  for(let i=0;i<6;i++)p.cyl(0,.128+i*.055,.541,.013,.013,.694,black,14,pi/2)
  for(let i=-5;i<=5;i++)p.ball(i*.051,.294+.042*Math.cos(i),.431,.059,.067,.085,'#2c2421')
  p.box(0,1.107,.421,1.512,.191,.222,wood)
  p.box(0,1.231,.429,1.613,.067,.354,slate)
  edge(p,0,1.149,.531,1.558)
  silver(p,0,1.942,.368,.952,1.13)
  frame(p,0,1.942,.379,1.029,1.207,nut,.056)
  for(const k of sides)turned(p,k*.643,1.265,.455,old,[[0,.088],[.038,.079],[.06,.037],
    [.093,.034],[.186,.063],[.22,.058],[.257,.043],[.271,.058]])
}

function marker(p){
  p.box(0,1.736,.041,1.529,.733,.079,wood)
  frame(p,0,1.736,.082,1.372,.61,nut,.056)
  for(const k of sides){
    const y=1.736+k*.127
    p.box(0,y,.091,1.312,.184,.023,ebony)
    p.cyl(0,y,.166,.008,.008,1.261,brass,14,pi/2)
    for(const j of sides)p.box(.615*j,y,.136,.033,.063,.073,old)
    for(let i=0;i<50;i++){
      const x=-.539+i*.022+(i>(k===1?24:32)?.089:0)
      p.cyl(x,y,.166,.029,.029,.019,i%10===9?old:k===1?elm:nut,18,pi/2)
    }
  }
  edge(p,0,2.057,.113,1.586)
}

function servery(p){
  for(const k of sides){
    p.box(.949*k,1.327,-.24,.072,2.649,.479,nut)
    for(const y of [.653,1.32,1.85,2.35])p.box(.909*k,y-.044,-.215,.047,.081,.398,elm)
  }
  for(const y of [.653,1.32,1.85,2.35]){
    p.box(0,y,-.225,1.854,.037,.451,nut)
    edge(p,0,y-.019,0,1.913)
  }
  for(let i=0;i<4;i++){
    const x=-.684+i*.435
    for(let j=0;j<=i;j++)tankard(p,x+.125*(j-i/2),1.339,-.164,false,.6)
    syphon(p,x,.672,-.229,.32*i)
    if(i!==2)for(const k of sides)bottle(p,x+.087*k,1.869,-.183,i+4,'beer',1)
  }
}

export function crossBar(f){
  hearth(face(f,39.325,eastFoot-.33,pi))
  const skew=Math.atan2(1.47,eastFoot+11.25)
  const panelBack=face(f,37.602,-6.594,pi/2)
  marker(panelBack)
  for(const [x,z,yaw,w] of [[40.76,-10.92,0,6.41],[gardenFace(-8.135)-.333,-8.135,-pi/2-skew,5.565],
    [39.325,eastFoot-.33,pi,6.65],[gardenFace(-4.016)-.333,-4.016,-pi/2-skew,2.51]]){
    const p=face(f,x,z,yaw)
    for(const [y,h,d] of [[.071,.142,.041],[.154,.03,.053],[2.673,.049,.061],[2.847,.081,.089],[2.914,.052,.162]])
      p.box(0,y,d/2,w,h,d,nut)
    if(z<-6){
      const n=Math.round(w/.622)
      for(let i=0;i<n;i++)panel(placed(p,w*((i+.5)/n-.5),.023,0,.171),{width:w/n,height:.768,colour:wood})
      edge(p,0,.943,.089,w)
    }
  }
  picture(face(f,40.172,-10.92),0,1.821,0,4,1.248,2.698)
  counter(face(f,40.65,-.35,-pi/2))
  // Deep fitted cupboard absorbs the taper and returns to the stack.
  f.box(42.542,1.399,-.35,.621,2.797,4.458,wood)
  back(face(f,42.208,-.35,-pi/2))
  for(const z of [-1.37,1.552]){
    teaTable(f,37.272,z,0,z<0?1:2)
    f.obstacle(37.272,z,1.825,.818)
    gasPendant(f,37.272,z,2.944,2.268)
  }
  gasPendant(f,39.593,-.73,2.944,2.312)
  const rails=[{y:0,colour:ebony,section:[[0,0],[.031,0],[.031,.137],[.026,.149],[0,.154]]},
    {y:.902,colour:nut,section:profile().projection(.045).astragal(.006).fillet(.034).ogee(.024,.021).points},
    {y:2.82,colour:nut,section:profile().projection(.031).astragal(.009).cavetto(.081,.096).points}]
  const screen=(plan,openings=[])=>fittedWall(f,partitionPlan(plan,{depth:.149,openings}),
    {height:2.955,wall:wood,obstacle:true,rails,casing:(p,{width:w,head:h})=>{
      for(const k of sides){
        p.box(k*w/2,h/2,0,.119,h,.224,nut)
        p.box(0,h-.048,k*.097,w+.233,.097,.053,nut)
        for(const j of sides)p.box(k*(w/2+.071),h/2,.103*j,.041,h,.032,elm)
      }
    }})
  screen([[37.524,-10.99],[37.524,-5.383]])
  screen([[35.31,-5.383],[gardenFace(-5.383)-.28,-5.383]],
    [{at:1.091,width:1.314,head:2.31},{at:5.64,width:1.52,head:2.409}])
  for(const [a,b] of [[35.32,35.629],[37.141,40.089],[41.812,43.56]]){
    const n=Math.ceil((b-a)/.697)
    for(let i=0;i<n;i++)for(const k of sides){
      const g=face(f,a+(i+.5)*(b-a)/n,-5.383+k*.075,k>0?0:pi)
      panel(placed(g,0,0,0,.155),{width:(b-a)/n-.004,height:.742,colour:nut})
    }
  }
  servery(face(f,36.411,-6.739))
  picture(f,38.89,1.732,-5.305,0,1.195,2.398)
  billiards(face(f,40.598,-8.133))
  const wall=face(f,37.599,-8.866,pi/2)
  for(const y of [.14,1.289])wall.box(0,y,.064,1.224,.094,.122,nut)
  for(let i=-5;i<=5;i++){
    wall.cyl(i*.094,.907,.131,.007,.016,1.441,elm,18,0,0)
    wall.cyl(i*.094,.321,.131,.016,.015,.265,ebony,18)
    wall.box(i*.094,1.289,.151,.038,.029,.04,old)
  }
  picture(face(f,38.923,-5.459,pi),0,1.762,0,2,.806)
}
