import {Color} from 'three'
import {placed,retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {column} from '../../architecture/classical/orders.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {revolve,samples} from '../../architecture/geometry/surfaces.js'
import {course} from '../../architecture/geometry/moulding.js'

// City Church, 1907. Taunt HWT:14919 (POX0101602) to the south, POX0108203
// (1908) and Minn POX0109250 down the Turl. Historic England 1047271 dates
// the Bath spire to 1874 and the Portland tower restoration to 1888.
// Oxford History, The High, All Saints: Mackenzie/Le Keux 1834 and the
// 2018 photograph corroborate the order, not the pre-restoration joinery.
const P=Math.PI,D=[-1,1],ash='#d4c5ac',trim='#e0d2b9',bed='#b5a48d'
const stone=material('ashlar',ash),pale=new Color(trim),body=new Color(ash)
const lead='#4c4944'
const arc=(r,y,n=20)=>samples(n,t=>[r*Math.cos(P*t),y+r*Math.sin(P*t)])
const arch=(r,y,b,n)=>[[r,b],...arc(r,y,n),[-r,b]]
function slab(trace,colour,outline,z,back){
  trace.plane(colour,z,outline)
  trace.bevel(colour,outline,z,outline,back)
}

// A square rebate behind a stone arch. Return both shoulders all the
// way to the impost, leaving the intrados open to the next order.
function reveal(trace,r,y,b,w,h,z,back,n=20){
  const rim=arch(r,y,b,n)
  trace.plane(body,z,[...rim,[-w,b],[-w,h],[w,h],[w,b]])
  trace.bevel(body,rim,z,rim,back)
}
function band(t,y,section){
  const r=2.91
  course(t,pale,[[-r,y,r],[r,y,r],[r,y,-r],[-r,y,-r]],section,{loop:true,range:1600})
}

// Street View, Turl June 2022, north window: rectangular leadwork in the
// shaft, concentric fans in the head. Fourteen panes across, tint estimated.
function vestry(f){
  const b=2.42,y=7.27,r=.94,w=1.06,top=8.74
  f.aperture({width:2*w,base:b,top,part:'vestry'})
  f.part('vestry',{x:0,y:(b+top)/2,width:2*w,height:top-b})
  const trace=stoneTrace(mouldings(f,1600))
  reveal(trace,r,y,b,w,top,.06,-.17)
  stoneTrace(glassFaces(f,1600)).plane(new Color('#556160'),-.166,arch(r,y,b))
  const g=retain(f,'vestry-leading')
  for(let j=-6;j<=6;j++)g.box(r*j/7,(b+y)/2,-.147,.016,y-b,.024,lead)
  for(let j=1;j<=24;j++)g.box(0,b+j*(y-b)/24,-.14,2*r,j%6?.016:.042,.024,lead)
  for(let j=1;j<12;j++){
    const a=P*j/12
    g.beam(0,y,-.14,r*Math.cos(a),y+r*Math.sin(a),-.14,.019,lead)
  }
  for(const radius of [.3,.52,.73]){
    const curve=arc(radius,y,12)
    for(let j=1;j<curve.length;j++)g.beam(...curve[j-1],-.143,...curve[j],-.143,.018,lead)
  }
  f.box(0,b-.064,.08,2.24,.128,.49,trim)
  f.box(0,b-.188,.035,2.11,.12,.29,ash)
  for(const k of D)f.box(k*.82,b-.36,.05,.235,.31,.26,ash)
  // The three upper joints fan away from the key instead of cutting
  // through the crown. Start each return at the inner shoulder.
  for(const k of D){
    const turn=a=>[k*.984*Math.cos(a),y+.984*Math.sin(a)]
    for(let j=0;j<3;j++){
      const lo=.456*j,hi=lo+.436,bottom=y+.663*j
      const block=[turn(lo),[k*1.052,bottom],[k*1.052,bottom+.628],[k*(j===2?.25:.765),bottom+.628],turn(hi),turn((hi+lo)/2)]
      slab(trace,body,block,.092,.058)
    }
  }
  slab(trace,pale,[[-.162,8.18],[.162,8.18],[.27,9.23],[-.27,9.23]],.21,.025)
}

// Each louvre returns behind the two mullions; the blades shorten and
// disappear independently in the three heads.
function blades(f,y,h,r,z,count){
  const g=retain(f,'belfry-slats',380)
  for(let i=0;i<count;i++){
    const pitch=(h+r)/count,u=(i+.5)*pitch
    const w=Math.sqrt(r*r-Math.max(0,u-h)**2)
    g.box(0,y+u,z,2*w,.042,.173,'#756b5a',0,0,.63)
  }
}
function belfry(f){
  const trace=stoneTrace(mouldings(f,1600)),y=18.67,b=13.38
  f.aperture({width:3.3,base:b,top:20.31,part:'bells'})
  f.part('bells',{x:0,y:16.85,width:3.3,height:6.94})
  reveal(trace,1.29,y,b,1.65,20.31,0,-.34)
  const edge=r=>arc(r,y)
  const ring=(r,R)=>[...edge(r),...edge(R).reverse()]
  slab(trace,pale,ring(1.29,1.55),.096,-.008)
  slab(trace,body,ring(1.46,1.54),.162,.09)
  slab(trace,pale,ring(1.29,1.345),.145,.09)
  for(const k of D){
    f.box(k*1.424,16.02,.044,.263,5.29,.111,ash)
    f.box(k*1.446,y-.11,-.05,.487,.152,.497,trim)
    f.box(k*1.446,y-.245,-.043,.401,.097,.411,trim)
  }
  f.box(0,14.18,-.388,2.59,1.6,.106,stone)
  f.box(0,14.76,-.25,2.56,.14,.304,trim)
  f.box(0,14.632,-.29,2.56,.111,.196,ash)
  const sill=15.39
  f.box(0,15.185,-.386,2.58,.41,.11,ash)
  f.box(0,sill-.04,-.285,2.49,.083,.211,trim)
  // Three separate arched lights recessed a second time into the tympanum.
  const lights=[-.68,0,.68].map((x,i)=>arch(.279,i===1?19.24:18.9,sill+.014,10)
    .map(([a,h])=>[a+x,h]))
  trace.plane(body,-.337,arch(1.296,y,sill),lights)
  for(const [i,path] of lights.entries()){
    trace.bevel(pale,path,-.337,path,-.535)
    trace.plane(new Color('#272625'),-.533,path)
    blades(placed(f,(i-1)*.68,0,0,0),sill,i===1?3.85:3.51,.279,-.434,i===1?23:21)
  }
}

// North close view (Turl, June 2022) resolves a shield, two crests and
// rampant supporters in the roundel. The same relief faces the High in
// Taunt's 1907 plate. Heraldic charges indistinct, scrolls unlettered.
function arms(f){
  f.part('arms',{x:0,y:11.93,width:2.65,height:2.7})
  const g=retain(placed(f,0,0,0,11.92),'armorial'),trace=stoneTrace(mouldings(g,640))
  const circle=r=>samples(36,t=>[r*Math.cos(t*2*P),r*Math.sin(t*2*P)],true)
  const rim=circle(1.16),recess=circle(.959)
  trace.plane(pale,.184,rim,[recess])
  trace.bevel(body,rim,.184,rim,-.005)
  trace.bevel(body,recess,.184,recess,.01)
  trace.plane(new Color('#988975'),.012,recess)
  slab(trace,body,[[-.18,.91],[.18,.91],[.35,1.38],[-.35,1.38]],.215,.02)
  slab(trace,pale,[[-.102,.882],[.102,.882],[.19,1.429],[-.19,1.429]],.29,.19)
  const shield=[[-.26,.244],[0,.316],[.26,.244],[.195,.111],[.174,-.105],[.234,-.273],
    [.179,-.454],[.07,-.506],[0,-.585],[-.07,-.506],[-.179,-.454],[-.234,-.273],[-.174,-.105],[-.195,.111]]
  slab(trace,body,shield,.23,.014)
  const border=shield.map(([x,y])=>[1.109*x,1.103*y])
  trace.plane(pale,.251,border,[shield])
  trace.bevel(body,border,.251,border,.015)
  trace.bevel(body,shield,.251,shield,.23)
  g.box(0,-.096,.236,.023,.729,.021,trim)
  g.box(-.106,-.079,.243,.021,.579,.029,trim)
  g.box(-.096,-.051,.243,.175,.031,.028,trim)
  // The mitre, coronet, lion and winged griffin are particularly clear
  // from the SW (High, July 2026). Compare the Crewe supporters in
  // Stevens Genealogy, 1905, p.48. Keep the eroded charge indistinct.
  slab(trace,pale,[[-.273,.326],[-.348,.503],[-.315,.616],[-.205,.768],
    [-.091,.618],[-.069,.52],[-.122,.326]],.193,.013)
  g.box(-.208,.508,.2,.032,.349,.035,ash)
  for(const k of D){
    const carving=(points,z=.174,colour=pale)=>slab(trace,colour,points.map(([x,y])=>[k*x,y]),z,.01)
    if(k===1)carving([[.052,.412],[.133,.472],[.227,.455],[.317,.479],[.354,.411],
      [.336,.539],[.283,.551],[.202,.673],[.16,.542],[.094,.528]],.178,body)
    for(let j=0;j<3;j++)g.ball(k*(.102+.104*j),.342,.19,.065,.051,.048,trim)
    if(k===1)for(let j=0;j<4;j++)g.ball(.079+.079*j,.48,.188,.046,.063,.044,trim)
    carving([[.598,.172],[.72,.035],[.639,-.127],[.674,-.238],[.78,-.458],[.704,-.524],
      [.611,-.408],[.53,-.347],[.403,-.494],[.306,-.487],[.403,-.303],[.483,-.223],
      [.438,.007],[.485,.11]],.132,body)
    // Shoulder, haunch, forefeet on the scroll of the shield.
    g.ball(k*.544,-.255,.121,.119,.155,.091,ash)
    g.ball(k*.574,.019,.139,.142,.159,.112,trim)
    carving([[.518,.106],[.374,.057],[.272,.137],[.23,.081],[.373,-.027],[.531,-.003]],.167)
    carving([[.564,-.062],[.386,-.156],[.225,-.084],[.204,-.14],[.368,-.232],[.601,-.142]],.192)
    for(const [x,y] of [[.258,.102],[.23,-.12],[.362,-.476],[.687,-.497]])g.ball(k*x,y,.167,.062,.045,.052,trim)
    g.ball(k*.566,.216,.135,.108,.123,.107,ash)
    g.ball(k*.533,.245,.236,.019,.018,.017,bed)
    if(k<0){
      for(let i=0;i<6;i++){
        const a=i*.552-.94
        g.ball(-.562-.116*Math.cos(a),.211+.124*Math.sin(a),.124,.071,.061,.074,trim)
      }
      g.ball(-.468,.211,.161,.077,.05,.07,trim)
      carving([[.659,-.307],[.77,-.224],[.808,-.086],[.744,.023],[.782,.133],[.874,.169],
        [.825,.078],[.811,.02],[.873,-.08],[.834,-.26],[.701,-.368]],.134)
    }else{
      carving([[.536,.283],[.408,.264],[.37,.173],[.476,.216],[.512,.162]],.218)
      for(let j=0;j<3;j++){
        const u=.753+j*.072,y=.316-.129*j
        carving([[.562,-.082],[.663,y-.033],[u,y],[u-.041,y-.173],[.66,-.211]],.097+j*.028)
      }
      carving([[.136,.554],[.163,.673],[.102,.715],[.18,.762],[.253,.715],[.273,.65],[.248,.554]],.164)
    }
    carving([[0,-.706],[.195,-.687],[.414,-.528],[.624,-.526],[.706,-.579],
      [.568,-.573],[.455,-.61],[.209,-.769],[0,-.802]],.17)
    for(let j=0;j<9;j++){
      const a=j*.5,r=.129-j*.011
      g.ball(k*(.301+r*Math.cos(a)),.134+r*Math.sin(a),.174,.036,.035,.041,trim)
    }
  }
}

function squareStage(f,side){
  if(side!=='east'){
    vestry(f)
    if(side!=='west')arms(f)
    // The joints on the quoins continue without a break across the west.
    for(let j=0;j<21;j++){
      const y=1.28+(j+.5)*.38
      if(y<2)f.box(0,y,.04,5.98,.329,.08,ash)
      else for(const k of D){
        const edge=1.046
        f.box(k*(edge+2.99)/2,y,.04,2.99-edge,.329,.08,ash)
      }
    }
  }
  belfry(f)
  f.box(0,13.344,-.079,3.38,.104,.614,trim)
  for(const k of D){
    const x=k*2.393
    f.box(x,12.05,.068,1.034,2.8,.16,stone)
    f.box(x,13.253,.093,1.06,.142,.204,trim)
    for(let j=0;j<21;j++)f.box(k*2.466,13.45+(j+.5)*.344,.061,1.036,.301,.145,ash)
    f.box(x,20.726,.082,1.139,.206,.281,trim)
  }
}

// Ten turned balusters between the paneled dies, counted from Turl.
// The four urns stand on the square stage, smaller ones on the lantern.
function parapet(t){
  const turns=[]
  for(let i=0;i<4;i++){
    const f=retain(placed(t,0,0,i*P/2,0),'parapet',380)
    f.box(0,22.36,2.5,4,.256,.46,ash)
    f.box(0,23.407,2.5,4,.152,.436,trim)
    f.box(0,23.524,2.5,4,.112,.52,ash)
    for(let j=0;j<10;j++){
      const [x,z]=f.point((j-4.5)*.397,2.5)
      turns.push({x,z,y:22.48})
    }
    f.box(2.5,22.93,2.5,1.04,1.38,1.04,stone)
    for(const y of [22.432,23.54])f.box(2.5,y,2.5,1.16,.168,1.16,trim)
    for(const k of D){
      for(const y of [22.652,23.319])f.box(k*2.5,y,3.05,.762,.064,.073,trim)
      for(const a of [-.35,.35])f.box(k*(2.5+a),22.986,3.05,.063,.622,.073,trim)
    }
    revolve(f,pale,[[23.62,.42],[23.72,.314],[23.79,.19],[23.88,.131],[23.94,.274],
      [24.04,.33],[24.17,.294],[24.244,.171],[24.269,.25],[24.33,.235],[24.414,.093],
      [24.49,.068],[24.57,.124],[24.68,.082],[24.81,.012]],{x:2.5,z:2.5,steps:12,caps:true})
  }
  repeatRelief(t,turns,f=>revolve(f,pale,[[0,.123],[.085,.123],[.146,.076],[.238,.128],[.35,.124],
    [.51,.077],[.64,.065],[.739,.115],[.86,.115]],{steps:8}))
}

// Looking up the Turl (Street View June 2022) the central pair of
// columns frame a single long opening, a string and a shorter open light.
// Six intervals to the half turn, double checked from High July 2026.
// Carry the reveal through both shells and leave the stair well hollow.
function lantern(t){
  const step=P/6
  revolve(t,body,[[22.21,2.38],[22.48,2.38],[22.56,2.254],[23.59,2.254]],
    {steps:36,caps:true,creases:[1,2],range:3200})
  revolve(t,body,[[24.45,2.254],[24.57,2.254],[24.64,2.408],[24.79,2.408],[24.84,2.35]],
    {steps:36,caps:true,creases:[1,2,3],range:3200})
  // Break the curved drum at the four vents. The chord of the pierced
  // block spans two stones, its ends sharing the drum's 10-degree joints.
  const tenth=P/18,z=2.254*Math.cos(tenth),w=2.254*Math.sin(tenth)
  for(let j=0;j<4;j++){
    revolve(t,body,[[23.59,2.254],[24.45,2.254]],{start:j*P/2+tenth,angle:7*tenth,steps:7,range:3200})
    const g=placed(placed(t,0,0,j*P/2,0),0,z,0,24.02)
    const trace=stoneTrace(mouldings(g,1600))
    const circle=r=>samples(16,u=>[r*Math.cos(2*P*u),r*Math.sin(2*P*u)],true)
    const lip=circle(.231),outside=circle(.31)
    trace.plane(body,0,[[-w,-.43],[w,-.43],[w,.43],[-w,.43]],[lip])
    trace.plane(pale,.072,outside,[lip])
    trace.bevel(body,outside,.072,outside,0)
    trace.bevel(body,lip,.072,lip,-.25)
    trace.plane(new Color('#3c3a36'),-.25,lip)
    const crown=retain(g,'drum-wreath',380)
    for(const k of D)for(let i=0;i<5;i++){
      const u=i*.33
      crown.ball(k*.351*Math.cos(u),.353*Math.sin(u),.045,.059,.071,.072,ash)
    }
  }
  const shafts=[],bays=[]
  for(let i=0;i<12;i++){
    const theta=step*i,alpha=theta+step/2
    const a=placed(t,0,0,theta,0)
    shafts.push({x:2.064*Math.sin(alpha),z:2.064*Math.cos(alpha),yaw:alpha,y:24.916})
    placed(t,0,0,alpha,0).box(0,24.878,2.064,.558,.076,.558,trim)
    const r=1.484,g=placed(a,0,r,0,0),w=r*Math.tan(step/2)
    bays.push({x:r*Math.sin(theta),z:r*Math.cos(theta),yaw:theta})
    // Unlike the high lights, the lower openings are weathered by slats.
    blades(g,25.22,1.77,.194,-.117,11)
    g.box(0,27.474,-.059,2*w+.028,.118,.314,trim)
    g.box(0,27.39,-.06,2*w+.018,.058,.239,ash)
  }
  repeatRelief(t,bays,g=>{
    const r=1.484
    const trace=stoneTrace(mouldings(g,3200))
    const openings=[arch(.194,26.99,25.22,8),arch(.19,28.476,27.73,8)]
    for(const d of [0,-.215]){
      const x=(r+d)*Math.tan(step/2)
      trace.plane(body,d,[[-x,24.84],[x,24.84],[x,29.035],[-x,29.035]],openings)
    }
    for(const hole of openings)trace.bevel(pale,hole,0,hole,-.215)
  })
  const order={order:'corinthian',height:4.119,radius:.185,flutes:0,colour:ash,trim}
  repeatRelief(t,shafts,f=>column(f,order),f=>column(f,{...order,distant:true}))
  revolve(t,pale,[[29.035,2.362],[29.134,2.362],[29.18,2.456],[29.237,2.456],
    [29.25,2.374],[29.548,2.374],[29.629,2.487],[29.696,2.637],[29.776,2.666],
    [29.888,2.666],[29.94,2.724],[30.04,2.724],[30.093,2.488]],
    {steps:36,caps:true,creases:[1,3,4,5,7,9,10,11],range:3200})
}

function spire(t){
  // The screen with paired pierced rings stands clear of the octagon.
  const screens=[]
  for(let i=0;i<12;i++){
    screens.push({yaw:i*P/6})
    const b=retain(placed(t,0,0,(i+.5)*P/6,0),'crowning-piers',800)
    b.box(0,30.39,2.153,.36,.612,.358,ash)
    b.box(0,30.716,2.153,.43,.074,.427,trim)
  }
  repeatRelief(t,screens,a=>{
    const g=placed(a,0,2.088,0,0)
    const trace=stoneTrace(mouldings(g,1600))
    const border=[[-.43,30.083],[.43,30.083],[.43,30.64],[-.43,30.64]]
    const holes=D.map(k=>samples(10,t=>[.203*k+.122*Math.cos(t*2*P),30.356+.166*Math.sin(t*2*P)],true))
    for(const d of [-.092,.092])trace.plane(pale,d,border,holes)
    for(const hole of holes)trace.bevel(body,hole,.092,hole,-.092)
    const b=placed(a,0,0,P/12,0)
    revolve(b,pale,[[30.753,.119],[30.812,.079],[30.894,.141],[31.018,.135],[31.075,.069],
      [31.116,.102],[31.179,.038],[31.253,.056],[31.352,.01]],{z:2.153,steps:8,caps:true})
  })
  const bath=new Color('#d0c1a6'),angles={steps:8,start:P/8,faceted:true,range:6400}
  revolve(t,bath,[[30.086,1.902],[30.32,1.902],[30.672,1.624],[30.843,1.624],
    [30.904,1.708],[31.064,1.708],[31.141,1.564],[31.328,1.564],[31.368,1.645],
    [31.455,1.645],[31.534,1.523],[40.613,.097]],{...angles,caps:true,creases:[1,2,3,4,5,6,7,8,9,10]})
  const g=retain(t,'spire-ribs',1600)
  for(let i=0;i<8;i++){
    const a=i*P/4+P/8,x=Math.sin(a),z=Math.cos(a)
    g.beam(1.523*x,31.516,1.523*z,.097*x,40.614,.097*z,.062,bed)
  }
  const brass='#ae8b48',metal='#494339'
  g.cyl(0,41.134,0,.026,.041,1.256,metal,8)
  g.ball(0,40.794,0,.19,.206,.19,brass)
  g.ball(0,41.09,0,.094,.117,.094,brass)
  g.beam(-.415,41.5,0,.464,41.5,0,.038,metal)
  // Cock vane after Mackenzie. Tail and comb profiles are estimates.
  const trace=stoneTrace(mouldings(t,3200))
  const bird=[[-.34,41.75],[-.204,41.82],[-.173,41.895],[-.124,41.85],[-.067,41.88],
    [-.079,41.79],[-.036,41.718],[.062,41.692],[.208,41.81],[.333,41.79],[.371,41.686],
    [.293,41.733],[.186,41.648],[.307,41.642],[.376,41.548],[.178,41.579],[.036,41.505],
    [-.117,41.541],[-.207,41.627],[-.222,41.745]]
  slab(trace,new Color(brass),bird,.021,-.021)
}

export function allSaintsTower(s,church){
  const t=placed(s.level(468,270),467.82,269.96,.214,0)
  t.block(0,0,5.82,5.82)
  t.box(0,.23,0,5.98,2.17,5.98,stone)
  t.box(0,21.855,0,5.84,.79,5.84,ash)
  for(const [i,side] of ['south','east','north','west'].entries()){
    const f=church.elevation('tower-'+side,placed(placed(t,0,0,i*P/2,0),0,2.91,0,0),
      {width:5.82,base:-.9,top:21.54,skin:true,wall:stone})
    squareStage(f,side)
  }
  church.elevation('spire',placed(t,0,2.91,0,0),{width:6,base:21.5,top:42}).part('lantern',{x:0,y:27,width:5.6,height:7.66})
  band(t,1.16,[[-.02,0],[.17,0],[.17,.102],[.068,.171]])
  const cornice=[[-.02,0],[.17,0],[.17,.124],[.208,.168],[.208,.212],[.12,.217],[.12,.566],
    [.196,.586],[.29,.658],[.317,.749],[.49,.76],[.49,.896],[.56,.94],[.6,1.036],[.6,1.12],[.01,1.15]]
  band(t,9.264,[[-.02,0],[.125,0],[.125,.105],[.17,.148],[.17,.244]])
  band(t,9.5,cornice)
  band(t,13.19,[[-.01,0],[.15,0],[.17,.103],[.01,.17]])
  band(t,20.762,[[-.02,0],[.206,0],[.206,.16],[.27,.19],[.27,.318]])
  band(t,21.079,cornice)
  parapet(t)
  lantern(t)
  spire(t)
}
