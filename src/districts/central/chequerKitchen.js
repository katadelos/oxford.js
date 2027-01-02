// Chequers, 1911. Hall's Oxford Brewery, 52/02279/A_H, drawings
// 67/C/6/2 and /3 (1952), plans, west elevation and sections A–C.
// Retain the stair, the two old breasts and the four high sashes.
// Reverse the marked move of the window, omit the new south light,
// WCs and larder. NHLE 1186736 for stone, slate and the kitchen.
// Placement of the range downstairs, the lodging and all furnishings
// inferred. The two halves of the roof have unequal clearances.
import {placed} from '../../core/placement.js'
import {face,sides,pi,run,groundLevel} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {loft} from '../../architecture/geometry/surfaces.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {streetDormer} from '../../architecture/roofs/streetDormer.js'
import {roofStack} from '../../architecture/roofs/assembly.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {gasPendant,picture} from '../../architecture/sittingRoom.js'
import {housedStair} from '../../architecture/circulation/housedStair.js'
import {handrail} from '../../architecture/circulation/stairs.js'
import {kitchenPoint,kitchenStairs,kitchenLoft} from '../../survey/chequersKitchen.js'
import {kettle,coffeePot} from '../../architecture/copperware.js'
import {pan} from '../../architecture/workshopStock.js'
import {bread,produce} from '../../architecture/foodDisplay.js'
import {plateStack,cheese} from './marketProvisions.js'
import {brass,old,black,steel,nut,elm,pipe,turned,frame,edge} from '../north/lambCabinet.js'

const upper=kitchenLoft,h=2.639,depth=5.67,eaves=5.52
const rubble=material('rubble','#c2b39a'),stone=material('ashlar','#d5c19e')
const plaster=material('render','#ebdfc2'),cream=material('paint','#e6d9bc')
const oak=material('wood','#705037'),deal=material('wood','#b68c5e')
const green=material('paint','#385746'),blue=material('paint','#3c6265')
const slate=material('slate','#585e64'),brick=material('brick','#984e38')
const nose=stockSection('chequers/step',[[-.5,-.5],[.39,-.5],[.39,.18],[.482,.2],[.5,.42],
  [.478,.5],[-.5,.5]])(stone)
const sill=stockSection('chequers/sill',[[-.5,-.5],[.24,-.5],[.25,-.35],[.29,-.35],
  [.31,-.5],[.46,-.5],[.5,-.41],[.5,.12],[-.101,.5],[-.5,.5]])(stone)

function roof(b){
  const main={width:8.794,depth:5.914,y:5.487,z:-depth/2,rise:2.931,hip:2.35}
  const wings=[main],openings=[]
  for(const k of sides){
    const f=b.ends[k],u=k*.165
    // Two little gabled faces on the end slopes. Reorient the
    // dormer pitch about the measured hip, not the main eaves.
    const light=streetDormer(u,{eaves:5.427,depth:4.7,roof:{rise:2.931}},
      {width:1.173,maxRise:.427,maxHeight:.788,z:-.529,id:k<0?'north-gable':'south-gable'})
    light.build(b.model,f,0)
    const d=light.wing
    wings.push({...d,x:k*(4.274+d.z),z:-depth/2-k*u,yaw:0})
    openings.push(roofStack(b.front,{x:k>0?2.72:-2.84,z:-5.077,base:5.501,shoulder:6.68,
      sill:7.651,top:8.363,width:.895,depth:.527,flues:2,colour:reliefColour(brick)}))
  }
  roofPlanes(b.front,{wings,openings,colour:slate,thickness:.105})
  for(const [f,x] of [[b.front,3.944],[b.rear,-3.618]]){
    gutter(f,{path:[[-4.343,5.452,.083],[4.343,5.452,.083]]})
    downpipe(f,{head:false,path:[[x,5.42,.163],[x,5.224,.163],[x,5.117,.094],
      [x,.082,.094],[x,-.087,.214]]})
  }
  for(const k of sides)gutter(b.ends[k],{path:[[-2.917,5.452,.083],[2.917,5.452,.083]]})
}

// C18 lights described in the listing. Put a glass skin on either
// side of each sliding frame to leave the view open from the stair.
function window(f,id,x,b,w,high){
  const height=high?1.282:1.387,n=high?3:2,rows=high?3:2
  const y=b+height/2,top=b+height
  f.opening({id,x,y,width:w,height,kind:'sash',lights:n,rows:rows*2,trim:cream},()=>{
    const g=face(f,x,0)
    for(const k of sides){
      g.box(k*(w/2-.039),y,-.191,.078,height,.232,cream)
      g.box(k*(w/2-.079),y,-.093,.019,height,.033,green)
      g.box(k*(w/2+.014),y,-.432,.083,height+.121,.053,green)
      g.box(k*(w/2-.053),y,-.365,.066,height,.15,deal)
      g.box(0,y+k*(height/2-.037),-.196,w,.074,.223,cream)
      g.box(0,y+k*(height/2+.019),-.423,w+.112,.067,.081,green)
    }
    const sw=w-.158,sh=height/2-.058
    for(const k of sides){
      const v=y+k*(sh/2-.014),z=k>0?-.148:-.21
      for(const t of sides){
        g.box(t*(sw/2-.022),v,z,.045,sh,.053,cream)
        g.box(0,v+t*(sh/2-.025),z,sw,.051,.053,cream)
        g.box(0,v+t*(sh/2-.054),z+.009,sw,.011,.023,cream)
        clearPane(face(g,0,z+t*.13,t<0?pi:0),0,v,sw-.062,sh-.076)
      }
      for(let i=1;i<n;i++)g.box((i/n-.5)*(sw-.046),v,z,.019,sh,.031,cream)
      for(let j=1;j<rows;j++)g.box(0,v+(j/rows-.5)*(sh-.05),z,sw,.017,.03,cream)
    }
    g.cyl(0,y+.026,-.262,.02,.02,.03,brass,12)
    g.box(.033,y+.04,-.263,.083,.014,.025,old)
    g.box(0,b-.029,-.387,w+.139,.054,.229,deal)
    g.box(0,b-.044,-.036,w+.184,.104,.352,sill)
    if(high)g.box(0,top+.044,-.041,w+.214,.096,.228,stone)
    else for(let i=-1;i<=1;i++){
      const a=w/6+.027,u=i*a*2
      const trace=[[-a+.004,0],[a-.004,0],[a-.007+i*.079,.219],[-a+.007+i*.079,.219]]
      loft(g,reliefColour(stone),[-.148,.029].map(z=>trace.map(([r,t])=>[u+r,top+t,z])),
        {range:350,caps:true,smooth:false})
    }
  })
}
function frontage(b){
  const f=b.front
  for(const [i,x] of [-2.515,-.303,1.433,3.008].entries())window(f,'room-'+i,x,3.886,.895,true)
  for(const [i,x] of [-2.127,1.433,3.008].entries())window(f,'kitchen-'+i,x,.843,.896,false)
  f.door({id:'service',x:-.35,width:1.03,sill:0,height:2.077,kind:'panelled',paint:green.tint,
    trim:green.tint,walkThrough:'left'})
  f.box(-.35,2.173,-.067,1.339,.192,.295,stone)
  f.box(-.35,-.101,-.199,1.177,.202,.491,nose)
  for(const k of sides){
    f.box(-.35+k*.551,1.039,-.235,.091,2.078,.396,oak)
    f.box(-.35+k*.574,1.048,-.443,.137,2.096,.042,green)
  }
  f.box(-.35,2.122,-.442,1.305,.119,.051,green)
  for(let j=1;j<=2;j++)f.box(-.35,-.14*j-.156,.24*j-.081,1.269,.312,.307,nose)
  f.course({y:-.32,z:.024,height:.737,depth:.166,material:stone})
  downpipe(f,{path:[[2.229,2.436,.13],[2.229,-.186,.13],[2.229,-.299,.234]]})
  for(const wall of [f,b.rear,b.left,b.right]){
    // The two .3 m outer leaves own both arrises on a return.
    // Stop the dry lining at its neighbour, clear of the exterior.
    const span=wall.w-((wall===f||wall===b.rear) ? .6 : .84)
    lineWall(wall,{base:0,top:eaves,width:span,depth:.12,material:plaster})
    wallPiers(wall,.42)
  }
}

function floor(f){
  // The central well takes the full depth of the rear bay. Butt the
  // joists into the trimmers before laying the board ends above.
  f.box(0,-.694,-2.835,7.732,1.352,4.842,stone)
  const clay=['#a35d40','#975742','#ac654a'].map(c=>material('paint',c))
  const w=7.708/34,d=4.83/21
  for(let i=0;i<34;i++)for(let j=0;j<21;j++)f.box((i-16.5)*w,-.01,-2.835+(j-10)*d,
    w-.004,.02,d-.004,(j===1||j===19||i===1||i===32)?slate:clay[(i*j+j+i*2)%3])
  function deck(a,b,s,t){
    const count=Math.round((t-s)/.149)
    f.box((a+b)/2,h+.071,-(s+t)/2,b-a,.142,t-s,plaster)
    for(let j=0;j<count;j++)f.box((a+b)/2,upper-.0175,-s-(t-s)*(j+.5)/count,b-a,.035,
      (t-s)/count-.003,j%3?deal:elm)
  }
  deck(-3.854,-1.19,.42,5.25)
  deck(.49,3.854,.42,5.25)
  deck(-1.19,.49,.42,2.418)
  f.box(0,5.501,-2.835,7.708,.172,4.83,plaster)
  f.box(-.35,(upper+h)/2,-2.464,1.574,upper-h,.092,oak)
}

function partitions(f){
  for(const x of [-1.19,.49]){
    for(const [v,d] of [[.72,.6],[3.69,3.12]]){
      f.box(x,2.729,-v,.106,5.458,d,plaster)
      f.obstacle(x,-v,.106,d)
      for(const floor of [0,upper]){
        // Upstairs the stair side is open above the rising string.
        // Terminate the skirting at the landing nosing on that face.
        for(const k of sides){
          const cut=floor===upper&&v>1&&k*x<0
          const length=cut?2.51-(v-d/2):d,station=v-d/2+length/2
          f.box(x+k*.063,floor+.063,-station,.021,.126,length,green)
          f.box(x+k*.059,floor+.145,-station,.014,.041,length,green)
        }
      }
    }
    for(const floor of [0,upper]){
      f.box(x,floor+2.382,-1.575,.106,.658,1.11,plaster)
      f.box(x,floor+2.077,-1.575,.166,.067,1.23,green)
      for(const v of [1.046,2.104]){
        f.box(x,floor+1.04,-v,.166,2.08,.071,green)
        for(const k of sides)f.box(x+k*.082,floor+1.04,-v,.018,2.08,.038,oak)
      }
    }
  }
  // A ledged door in the boarded spandrel reaches the broom
  // cupboard under the returning stair. Stop at the upper trim.
  f.box(.068,1.293,-2.578,.792,2.586,.092,oak)
  for(const k of sides){
    f.box(.068+k*.367,1.285,-2.513,.076,2.57,.089,green)
    f.box(.068,1.134+k*1.072,-2.502,.726,.105,.079,green)
  }
  for(let j=0;j<6;j++){
    const x=.068+(j-2.5)*.109
    f.box(x,1.136,-2.512,.107,2.035,.045,green)
    f.box(x,2.415,-2.511,.107,.314,.044,green)
    for(const y of [.327,1.87])f.ball(x,y,-2.489,.006,.006,.005,steel)
  }
  for(const y of [.327,1.87]){
    f.box(-.082,y,-2.482,.39,.037,.014,black)
    f.cyl(-.266,y,-2.462,.011,.011,.087,black,10)
  }
  f.ball(.329,1.078,-2.458,.021,.021,.021,brass)
  f.box(-.35,1.393,-3.405,.054,2.786,1.79,oak)
  f.obstacle(-.35,-3.405,.054,1.79)
  f.box(-.35,1.33,-4.779,1.68,.156,.94,oak)
  for(let i=0;i<6;i++)f.box(-.35,1.394,-4.383-.147*i,1.68,.028,.145,deal)
  for(const flight of kitchenStairs)
    housedStair(f,flight,{board:deal,string:green,lip:elm,lining:plaster,metal:brass,grip:oak})
  f.box(-.77,upper+.404,-2.527,.84,.068,.072,oak)
  f.box(-.35,upper+.393,-3.407,.067,.798,1.809,oak)
  for(const x of [-1.158,-.35]){
    f.box(x,upper+.441,-2.532,.081,.886,.09,oak)
    f.ball(x,upper+.902,-2.532,.059,.063,.059,nut)
  }
  for(let i=0;i<5;i++)turned(f,-1.074+i*.146,upper,-2.532,elm,
    [[0,.02],[.098,.021],[.136,.024],[.193,.012],[.306,.019],[.368,.019],[.416,.016]])
  handrail(f,[[-1.158,upper+.846,-2.532],[-.35,upper+.846,-2.532],[-.35,upper+.846,-4.295]],{colour:nut})
}

// One wide oven to the right of an open basket. A narrow boiler
// stands on the opposite cheek. The draw-off cock clears its plinth.
function cooking(f){
  const p=face(f,-2.68,-5.25)
  p.obstacle(0,.445,1.947,.89)
  p.box(0,.036,.443,1.944,.072,.89,slate)
  p.box(0,2.226,.222,1.804,.827,.445,plaster)
  p.box(0,1.861,.269,1.904,.085,.539,oak)
  edge(p,0,1.841,.538,1.916,nut)
  p.box(0,.431,.314,1.54,.714,.624,black)
  p.box(0,.791,.349,1.596,.06,.698,steel)
  p.box(0,.824,.349,1.611,.021,.709,black)
  p.box(0,.933,.07,1.567,.203,.14,black)
  for(const y of [.894,1.004])p.box(0,y,.144,1.54,.012,.015,steel)
  for(const k of sides){
    const x=k*.832
    p.box(x,.945,.219,.139,1.761,.438,plaster)
    for(let j=0;j<11;j++)p.box(x,.148+.152*j,.448,.139,.148,.025,j%3?cream:green)
    for(const i of [0,1,2]){
      const r=.16-.043*i
      p.cyl(k*.388,.835+i*.003,.407,r,r,.003,steel,24)
      p.cyl(k*.388,.837+i*.003,.407,r-.006,r-.006,.003,black,24)
    }
    p.box(k*.682,.726,.683,.028,.061,.121,old)
    p.ball(k*.682,.728,.751,.024,.024,.026,brass)
  }
  p.cyl(0,.726,.756,.013,.013,1.465,steel,16,pi/2)
  p.cyl(-.119,1.416,.143,.084,.096,.803,black,24)
  for(const h of [1.038,1.324,1.776])p.cyl(-.119,h,.143,.106,.106,.048,steel,24)
  for(const [x,w] of [[-.561,.365],[.421,.593]]){
    p.box(x,.421,.639,w,.485,.055,black)
    frame(p,x,.421,.669,w-.057,.442,steel,.014)
    frame(p,x,.421,.673,w-.11,.375,black,.023)
    for(const y of [.245,.589]){
      p.cyl(x+w/2,y,.669,.014,.014,.095,old,10)
      p.box(x+w/2-.037,y,.671,.098,.047,.013,steel)
    }
    p.ball(x-w/2+.083,.432,.711,.025,.025,.028,brass)
    p.box(x-w/2+.07,.428,.687,.12,.022,.021,steel)
  }
  pipe(p,[[-.547,.27,.678],[-.547,.27,.787],[-.547,.236,.812],[-.547,.195,.812]],.017,brass,[1,0,0])
  p.cyl(-.547,.312,.743,.009,.014,.094,old,10)
  p.cyl(-.547,.361,.743,.008,.008,.063,brass,10,pi/2)
  for(let i=0;i<12;i++)p.ball(-.124+.068*(i%4-1.5),.257+.063*Math.floor(i/4),.641,
    .043,.041,.045,i%4?black:'#9f4732')
  for(let j=0;j<5;j++)p.cyl(-.126,.22+.061*j,.692,.012,.012,.396,steel,10,pi/2)
  p.box(-.126,.17,.664,.413,.067,.092,black)
  p.ball(-.126,.18,.719,.023,.018,.014,old)
  kettle(p,-.388,.844,.407,32,-.48)
  pan(p,.388,.844,.407,1)
  for(const k of sides){
    turned(p,k*.53,1.904,.33,cream,[[0,.067],[.12,.072],[.158,.042],[.175,.038],[.181,.061]])
    p.cyl(k*.53,2.037,.33,.065,.066,.013,blue,16)
  }
  // The handles clear the rail. Set the bright tinned rims forward
  // of each pan body, hanging from the eye in the flattened tang.
  const wall=face(f,-1.243,-3.542,-pi/2),copper=material('brass','#ba693c')
  wall.box(0,2.028,.026,1.764,.109,.052,oak)
  for(const [i,r] of [.151,.112,.161,.194].entries()){
    const x=-.647+.421*i,y=1.54-i*.026
    pipe(wall,[[x,2.023,.045],[x,2.023,.159],[x,2.057,.169]],.009,black,[1,0,0])
    wall.box(x,(2.008+y)/2,.106,.034,2.008-y,.015,old)
    const ring=Array.from({length:17},(_,j)=>[x+.024*Math.sin(j*pi/8),2.016+.024*Math.cos(j*pi/8),.106])
    pipe(wall,ring,.007,old,[0,0,1])
    wall.cyl(x,y,.115,r,r-.019,.136,copper,24,0,pi/2)
    wall.cyl(x,y,.188,r+.005,r+.003,.016,steel,24,0,pi/2)
    wall.cyl(x,y,.198,r-.009,r-.021,.008,old,24,0,pi/2)
    wall.cyl(x,y,.204,r-.019,r-.026,.006,copper,24,0,pi/2)
  }
}

function workTable(p,w,d,t,colour){
  p.box(0,t-.041,0,w,.046,d,nut)
  for(let i=0;i<4;i++)p.box(0,t-.011,(i-1.5)*d/4,w,.022,d/4-.002,colour)
  for(const k of sides){
    const x=k*(w/2-.073),z=k*(d/2-.063)
    p.box(x,t-.099,0,.039,.099,d-.09,colour)
    p.box(0,t-.099,z,w-.128,.099,.039,colour)
    p.box(x,.192,0,.039,.052,d-.12,nut)
    for(const j of sides)turned(p,x,0,j*z,colour,[[0,.032],[.031,.041],[.055,.034],
      [.223,.032],[.251,.033],[t-.233,.024],[t-.219,.038],[t-.175,.034],[t-.043,.039]])
  }
  p.box(0,.192,0,w-.14,.043,.05,nut)
}
function pantry(f){
  const g=face(f,2.657,-.713,pi)
  workTable(g,2.162,.581,.807,deal)
  g.obstacle(0,0,2.162,.581)
  cheese(g,.574,.807,0,1)
  bread(face(g,-.23,-.329),0,.807,0)
  const p=face(f,2.72,-5.25)
  p.obstacle(0,.236,1.124,.472)
  p.box(0,h/2,.234,1.091,h,.468,plaster)
  p.box(0,.373,.48,.796,.746,.049,green)
  for(const k of sides){
    frame(p,k*.193,.399,.51,.299,.573,deal,.025)
    p.ball(k*.061,.592,.538,.019,.019,.02,old)
  }
  p.box(0,.808,.307,1.263,.064,.614,stone)
  for(let i=0;i<3;i++){
    const y=1.195+.407*i
    p.box(0,y,.643,1.177,.031,.344,deal)
    for(const k of sides){
      p.beam(k*.462,y-.239,.471,k*.462,y-.022,.729,.034,oak)
      turned(p,k*.374,y+.016,.63,cream,[[0,.069],[.018,.077],[.178,.08],
        [.201,.073],[.221,.075],[.233,.028],[.251,.031]])
      p.cyl(k*.374,y+.166,.63,.081,.081,.011,blue,20)
    }
    plateStack(p,.029,y+.016,.629,i+3)
  }
  for(const k of sides)produce(f,1.201,0,-3.433+k*.338,1,k<0,k<0?'#537737':'#c6a453')
  f.obstacle(1.201,-3.433,.497,1.158)
}
function wash(f){
  const p=face(f,-3.854,-2.545,pi/2)
  p.obstacle(0,.329,1.943,.658)
  for(let i=0;i<14;i++)for(let j=0;j<5;j++){
    p.box(-1.015+.151*i,.856+.151*j,.005,.148,.148,.01,j===4?green:cream)
  }
  p.box(-.485,1.977,.139,.961,.039,.278,deal)
  p.box(-.485,1.498,.139,.961,.039,.278,deal)
  for(const k of sides)p.box(-.485+k*.459,1.739,.14,.038,.463,.281,deal)
  for(let i=0;i<8;i++){
    const x=-.874+.103*i
    for(const z of [.041,.207])p.cyl(x,1.703,z,.008,.008,.404,deal,10)
    if(i<6){
      p.cyl(x+.047,1.634,.13,.127,.127,.014,cream,26,pi/2)
      p.cyl(x+.057,1.634,.13,.099,.114,.012,blue,26,pi/2)
      p.cyl(x+.064,1.634,.13,.101,.101,.005,cream,26,pi/2)
    }
  }
  for(const y of [1.725,1.887])p.box(-.485,y,.216,.944,.019,.029,oak)
  // Fireclay rim and bowl. The brass tap and the slotted drainer
  // overhang opposite sides of the hollow.
  for(const k of sides){
    p.box(.438+k*.44,.676,.337,.061,.257,.589,cream)
    p.box(.438,.676,.337+k*.278,.882,.257,.054,cream)
    p.box(.438+k*.375,.257,.506,.072,.514,.072,green)
    p.box(.438+k*.375,.518,.341,.078,.061,.572,green)
    p.box(-.515+k*.402,.363,.477,.067,.726,.067,oak)
  }
  p.box(.438,.569,.337,.862,.071,.539,cream)
  p.cyl(.61,.607,.35,.036,.036,.008,brass,20)
  pipe(p,[[.61,.545,.35],[.61,.378,.35],[.61,.331,.315],[.61,.331,.213],[.61,.39,.19],
    [.61,.396,.021]],.028,steel,[1,0,0])
  p.box(-.51,.773,.339,.966,.059,.596,deal)
  for(let j=0;j<9;j++)p.box(-.51,.814,.09+.062*j,.98,.022,.037,deal)
  pipe(p,[[.582,.011,.027],[.582,1.064,.027],[.582,1.064,.237],[.582,1.008,.254]],
    .015,brass,[1,0,0])
  p.cyl(.582,1.114,.143,.013,.013,.126,old,10)
  p.cyl(.582,1.173,.143,.009,.009,.143,brass,12,pi/2)
  for(const k of sides)p.ball(.582+k*.071,1.173,.143,.016,.013,.014,brass)
  plateStack(p,-.351,.826,.314,4)
  const q=face(f,-2.52,-.69,pi)
  workTable(q,1.716,.519,.814,deal)
  q.obstacle(0,0,1.716,.519)
  coffeePot(q,.422,.814,.049,.251,-.34)
  bread(face(q,-.325,-.339),0,.814,1)
}

function living(f){
  // A pair of shallow grates across the breasts on the east side.
  for(const x of [-2.84,2.718]){
    const p=face(f,x,-5.25)
    p.box(0,1.331,.213,1.063,2.662,.426,plaster)
    p.box(0,.047,.375,1.064,.094,.75,slate)
    p.box(0,.451,.444,.722,.77,.054,black)
    for(const k of sides){
      p.box(k*.399,.441,.483,.172,.851,.114,nut)
      p.box(k*.262,.42,.473,.106,.726,.047,cream)
      for(let j=0;j<5;j++)p.box(k*.264,.166+j*.125,.501,.094,.12,.017,j%2?green:blue)
    }
    p.box(0,.884,.451,.978,.133,.14,oak)
    p.box(0,.989,.504,1.077,.061,.217,nut)
    edge(p,0,.937,.606,1.072)
    p.box(0,.126,.538,.439,.074,.187,black)
    for(let j=0;j<4;j++)p.box(0,.174+j*.065,.635,.444,.027,.02,steel)
    for(const k of sides)p.box(k*.207,.278,.637,.018,.238,.018,steel)
    picture(p,0,1.692,.428,x>0?2:1,.736,2.315)
  }
  const bed=face(f,-3.396,-2.563)
  for(const k of sides){
    bed.box(k*.396,.331,0,.054,.069,1.863,black)
    for(const j of sides){
      const z=j*.921
      bed.cyl(k*.396,.437,z,.023,.026,.874,black,16)
      bed.ball(k*.396,.876,z,.037,.039,.037,brass)
    }
    bed.cyl(0,.761,.921*k,.014,.014,.796,black,12,pi/2)
    for(let j=-3;j<=3;j++)bed.cyl(.094*j,.583,k*.921,.008,.008,.354,black,10)
  }
  bed.box(0,.439,0,.8,.159,1.79,cream)
  bed.box(0,.518,.166,.816,.048,1.424,'#8f4332')
  for(let j=0;j<3;j++)bed.box(0,.544,.456+.03*j,.818,.005,.012,cream)
  bed.ball(0,.554,-.709,.345,.073,.16,cream)
  const chest=face(f,-2.523,-.712,pi)
  workTable(chest,1.523,.518,.782,oak)
  chest.box(0,.433,0,1.419,.519,.414,nut)
  for(let j=0;j<3;j++){
    const y=.264+.173*j
    chest.box(0,y,.224,1.397,.165,.026,oak)
    frame(chest,0,y,.238,1.338,.111,elm,.012)
    for(const k of sides)chest.ball(k*.438,y,.266,.021,.021,.025,old)
  }
  const wall=face(f,3.854,-2.835,-pi/2)
  picture(wall,.263,1.571,.013,0,1.032,2.211)
  for(const k of sides){
    const p=face(f,k*3.854,-2.835,-k*pi/2)
    p.box(0,2.211,.017,4.83,.044,.034,oak)
    edge(p,0,2.197,.032,4.824,nut)
    p.box(0,.089,.013,4.83,.178,.026,green)
    if(k<0)picture(p,-.239,1.426,.012,2,.878,2.211)
  }
  for(const [x,w] of [[-2.501,1.304],[2.21,2.808]]){
    f.cyl(x,2.429,-.511,.014,.014,w,oak,12,pi/2)
    for(const k of sides){
      const u=x+k*(w/2-.052)
      f.box(u,2.421,-.456,.031,.057,.109,old)
      f.ball(u+k*.062,2.429,-.511,.033,.034,.032,old)
      for(let j=0;j<7;j++){
        f.box(u-k*j*.043,1.69,-.538,.058,1.436,.019,j%2?'#ba754e':'#a66741',k*(j%2?-.7:.7))
        f.box(u-k*j*.043,2.409,-.509,.013,.064,.067,brass)
      }
    }
  }
  const table=face(f,2.424,-3.211)
  workTable(table,1.591,.773,.739,oak)
  coffeePot(table,.139,.739,0,.259,.43)
  for(const k of sides){
    const p=face(table,.044,.621*k,k>0?pi:0)
    p.box(0,.415,0,.414,.044,.414,elm)
    for(const j of sides){
      p.box(.177*j,.203,.174,.036,.406,.034,oak)
      p.box(.177*j,.436,-.178,.037,.872,.037,oak)
      p.box(.177*j,.136,0,.024,.022,.341,oak)
    }
    p.box(0,.84,-.178,.368,.074,.034,nut)
    for(let j=-2;j<=2;j++)p.cyl(.064*j,.627,-.18,.011,.011,.38,oak,10)
    turned(table,k*.351,.739,k*.129,cream,[[0,.047],[.019,.055],[.081,.067],[.083,.061],[.017,.046]])
  }
  const stand=face(f,1.414,-.734,pi)
  workTable(stand,1.253,.56,.808,deal)
  plateStack(stand,-.193,.808,.038,4)
  kettle(stand,.236,.808,0,27)
}

export function chequerKitchen(){
  const from=kitchenPoint(-4.274,0),to=kitchenPoint(4.274,0),axis=run(...from,...to)
  const site=placed(axis,0,0,0,groundLevel(axis,-.35,0)+.42)
  site.w=axis.w
  const b=streetRange({id:'high-street/131a/kitchen',period:1911,from,to,eaves,depth,
    source:'Oxford 52/02279/A_H, Hall’s drawings 67/C/6/2 and 67/C/6/3. NHLE 1186736.',
    inferred:'1911 use of the store, upper rooms, interior fittings, levels and finishes.',
    wall:rubble,frontDepth:.3,rearDepth:.3,endDepth:{'-1':.3,1:.3},gableEnds:sides,
    workroom:{openRoof:true},roof:{kind:'hipped',cover:slate,rise:2.931}},site,()=>{})
  frontage(b)
  roof(b)
  floor(site)
  partitions(site)
  cooking(site)
  wash(site)
  pantry(site)
  living(placed(site,0,0,0,upper))
  for(const k of sides)for(const y of [0,upper])gasPendant(placed(site,0,0,0,y),k*2.414,-2.694,2.607,2.203)
}
