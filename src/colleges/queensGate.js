// Queen's College, c.1910. Valentine 6125 for the High Street silhouette.
// Oxfordshire History Centre POX0161359 (1931, ignoring the hatchment)
// and POX0550008 (1935, gates open) for courses, scrolls and order.
// POX0554168 (1964) shows the paired order repeated towards Front Quad.
// Google X_UUQu2KOFPAOMGud_UJNw, July 2026, resolves the vermiculation,
// lion heads, crown and the pose of Caroline. The depths, drapery, lead
// joint spacing and the joinery seen edge-on inside the passage are inferred.
import {Color} from 'three'
import {placed} from '../core/placement.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {arcade} from '../architecture/arcade.js'
import {repeatColumn} from '../architecture/classical/orders.js'
import {entablature} from '../architecture/classical/portico.js'
import {jointedArch,rusticatedWall} from '../architecture/masonry/jointedStone.js'
import {repeatRelief} from '../architecture/nearby.js'
import {loft,revolve,samples,sweep} from '../architecture/geometry/surfaces.js'
import {carving,scroll} from '../architecture/ornament/relief.js'
import {figureRelief} from '../architecture/ornament/figureRelief.js'

const pi=Math.PI,tau=2*pi,both=[-1,1],depth=5.31
const wall=material('ashlar','#c6b394'),ash=new Color('#c9b797'),edge=new Color('#decbaa')
const shade=new Color('#a28f72'),lead=new Color('#64666a'),seam=new Color('#858686')
const radius=1.62,spring=3.86
const square=(width,length,y)=>both.flatMap(k=>[[k*width,y,-k*length],[k*width,y,k*length]])

// Five alternating rough drums. Work the wandering raised ribbons into
// the surface of a single turned bed, with flat lands between the cuts.
function vermiculation(f){
  const ring=(r,y,n)=>samples(n,t=>[r*Math.sin(t*tau),y,r*Math.cos(t*tau)],true)
  loft(f,shade,[ring(.282,-.18,24),ring(.356,-.18,24),ring(.356,.18,24),ring(.282,.18,24)],
    {range:185,smooth:false})
  const skin=samples(9,(v,i)=>samples(45,u=>{
    const a=tau*u+.041*Math.sin(tau*(v*4+u*3))
    const t=i===0||i===9?v:v+.028*Math.sin(9*a-5*v)
    const b=t*14+1.7*Math.sin(5*a+2*t)
    const curls=Math.sin(14*a+1.6*Math.sin(b+3*a))+Math.sin(b+2*Math.cos(8*a-b*.3))
    const r=.355+.052*Math.max(0,1-Math.abs(curls)*.91)*(t===0||t===1?0:1)
    return [r*Math.sin(a),.36*t-.18,r*Math.cos(a)]
  },true))
  loft(f,ash,skin,{range:85})
}

function gateOrder(s){
  const shafts=[],bands=[]
  for(const k of both)for(const u of [2.12,3.08])for(const face of both){
    const x=k*u,z=face>0?.345:-depth-.345
    shafts.push({x,z})
    for(let i=0;i<5;i++)bands.push({x,z,y:2.43+i*.786,yaw:i*1.71+u})
  }
  const order={height:4.43,y:1.82,radius:.332,ratio:.89,order:'tuscan'}
  repeatColumn(s,shafts,order)
  repeatRelief(s,bands,vermiculation)
}

// Back-to-back scrolls curl towards the lion at the drip of the cornice.
function consoleStone(f,k){
  const g=carving(f,{x:k*3.61,y:6.42,z:.065,range:185})
  const neck=samples(12,t=>[k*(.06+1.32*t),.28+.49*(1-t)**3+.22*t**5])
  g.slab([[k*.06,0],...neck,[k*1.38,0]],-.27,.36,.023)
  g.tube(neck.map(([x,y])=>[x,y,.104]),.065)
  for(const [x,y,z,r] of [[3.84,6.765,1.003,.245],[5.05,6.69,.13,.26]]){
    const pad=carving(f,{x:k*x,y,z,range:185})
    pad.slab(samples(20,t=>[r*Math.sin(t*tau),r*Math.cos(t*tau)],true),-z-.08,z+.08,.024)
    scroll(f,{x:k*x,y,z:z+.074,angle:k*pi*.43,size:r*1.87,range:185})
  }
  const head=carving(f,{x:k*4.018,y:7.265,z:1.183,range:110})
  head.oval(-k*.096,-.058,-.161,.244,.269,.248)
  head.oval(0,0,0,.213,.23,.24,12)
  const dark=head.child(0,0,0,1,0,.48)
  for(const j of both){
    head.oval(j*.162,.126,-.071,.067,.089,.061)
    dark.oval(j*.092,.015,.196,.046,.032,.029,7)
    head.tube([[0,.033,.227],[j*.08,.065,.216],[j*.16,.061,.136]],.038)
    head.oval(j*.065,-.087,.237,.087,.068,.085)
    for(let i=0;i<4;i++)head.tube([[j*.142,.105-i*.065,.079],
      [j*(.226-i*.021),-.052-i*.048,.08],[j*(.254-i*.025),-.126-i*.053,.057],
      [j*(.189-i*.03),-.19-i*.051,.075],[j*(.212-i*.047),-.232-i*.05,.1]],.061,{scale:t=>1-.68*t})
  }
  dark.oval(0,-.057,.313,.062,.033,.036,7)
  dark.oval(0,-.143,.236,.092,.029,.071)
  head.oval(0,-.181,.219,.092,.045,.081)
  for(const i of [-1,0,1])head.tube([[.048*i,-.192,.18],[.064*i,-.25,.15],
    [.05*i,-.274,.109],[.05*i,-.367,.08]],.038,{scale:t=>1-.71*t})
}

function portal(f){
  jointedArch(placed(f,0,.163,0,0),{width:3.32,spring,base:0,
    band:.69,depth:.207,count:13,rows:8,range:185,arris:.016})
  for(const k of both){
    const x=k*2.62
    rusticatedWall(placed(f,x,.072,0,1.81),{width:2,height:4.44,depth:.105,rows:9,columns:1,
      range:185,arris:.013})
    f.box(x,.356,.324,2,2.846,.67,wall)
    f.obstacle(x,.33,2,.66)
    // POX0071218. The square feet project clear of the rusticated
    // block below. Return the table under both Tuscan plinths.
    f.box(x,1.765,.371,2.054,.11,.972,'#dac6a5')
    consoleStone(f,k)
    f.part(k<0?'left-console':'right-console',{kind:'carving',x:k*4.51,y:6.985,width:1.93,height:1.22})
    f.part(k<0?'left-order':'right-order',{kind:'columns',x,y:4.04,width:1.96,height:4.44})
  }
  entablature(f,{path:[[-3.21,6.25,-.84],[-3.21,6.25,0],[3.21,6.25,0],[3.21,6.25,-.84]],
    height:1.29,depth:.81,colour:ash,joints:[-2.6,-1.36,0,1.36,2.6]})
  f.part('passage',{kind:'passage',x:0,y:2.74,width:3.24,height:5.48,spring})
}

// Open oak leaves folded against the two reveals. Fielded panels,
// heavy meeting stiles and the meander below the spring follow the
// shut gate in POX0161359. Leave the full arch clear above them.
function openLeaf(f){
  const oak=carving(f,{colour:'#443529',range:110})
  oak.block(0,1.901,-.083,1.59,3.79,.091,.012)
  for(const k of both){
    for(const [y,h] of [[.62,.99],[1.95,1.38],[3.094,.681]]){
      const x=.365*k
      oak.child(0,0,0,1,0,.61).block(x,y,.006,.635,h,.025)
      oak.block(x,y,.028,.543,h-.094,.054,.04)
      const rail=both.flatMap(j=>[[x+j*.313,y-j*h/2,.054],[x+j*.313,y+j*h/2,.054]])
      sweep(f,new Color('#594738'),rail,[[-.035,-.034],[-.034,0],[-.014,.019],[.024,.019],[.032,-.04]],
        {loop:true,up:[0,0,1],range:110})
    }
  }
  for(let i=0;i<6;i++){
    const x=i*.252-.756
    oak.tube([[0,0],[0,.21],[.2,.21],[.2,.056],[.087,.056],[.087,.125],[.127,.125]]
      .map(([u,v])=>[x+u,v+3.515,.052]),.021,{steps:4})
  }
}

// Turn the arcade around the true centre. At each springer a pair
// of columns carries one long radial block and an urn outside the drum.
function impost(g){
  const block=[[11.72,.296,.701],[11.775,.326,.728],[11.855,.326,.728],
    [11.874,.349,.752],[11.924,.349,.752],[11.956,.301,.686],[12.132,.301,.686],
    [12.16,.349,.742],[12.19,.37,.76],[12.214,.416,.802],[12.274,.416,.802],
    [12.311,.438,.824],[12.349,.438,.824],[12.39,.364,.752]]
  loft(g,ash,block.map(([y,w,d])=>square(w,d,y)),{smooth:false,caps:true})
  revolve(g,shade,[[12.39,.137],[12.427,.137],[12.445,.081],[12.478,.067],
    [12.524,.092],[12.593,.146],[12.713,.168],[12.731,.197],[12.765,.197],
    [12.794,.135],[12.823,.091],[12.834,.028]],{steps:12,z:.55,creases:[1,3,7,8],caps:true})
}

function drumArch(g){
  const steps=18,trace=samples(steps,t=>{
    const a=pi*t
    return [-pi/8*Math.cos(a),11.91+.981*Math.sin(a)]
  })
  const ring=(r,y=0)=>trace.map(([a,h])=>[r*Math.sin(a),y||h,r*Math.cos(a)])
  const inside=ring(2.09),outside=ring(2.72)
  loft(g,shade,[inside,outside],{closed:false})
  for(const [r,row] of [[2.09,inside],[2.72,outside]])
    loft(g,ash,[row,ring(r,13.23)],{closed:false})
  // Radial offsets keep the fillets against the curved face of the drum.
  const bands=[[0,0],[.025,.029],[.068,.029],[.095,.056],[.127,.057],[.149,0]]
  loft(g,edge,bands.map(([d,z])=>trace.map(([a,h],i)=>{
    const b=a-d*Math.cos(pi*i/steps)/2.72
    return [(2.72+z)*Math.sin(b),h+d*Math.sin(pi*i/steps),(2.72+z)*Math.cos(b)]
  })),{closed:false,smooth:false})
}

function lantern(f,model){
  const shafts=[],pairs=[],arches=[]
  for(let i=0;i<8;i++){
    const a=i*pi/4,yaw=a+pi/8
    const station=r=>({x:r*Math.sin(yaw),z:r*Math.cos(yaw),yaw})
    shafts.push(station(2.073),station(2.857))
    pairs.push(station(2.465))
    arches.push({yaw:a})
    const plane=placed(f,2.72*Math.sin(a),2.72*Math.cos(a),a,0)
    const bay=model.elevation('drum-'+i,plane,{width:2.09,base:8.088,top:13.23})
    bay.part('arch',{kind:'arch',x:0,y:10.49,width:2.09,height:4.8,spring:11.91,rise:.981})
  }
  const order={order:'tuscan',y:8.088,height:3.632,radius:.199,drums:4,ratio:.856}
  repeatColumn(f,shafts,order)
  repeatRelief(f,pairs,impost)
  repeatRelief(f,arches,drumArch)
  // Iron tension ring visible through the arcade.
  revolve(f,new Color('#46514c'),[[11.84,2.067],[11.887,2.067]],{steps:8,start:pi/8,faceted:true})
  revolve(f,ash,[[13.216,2.72],[13.258,2.762],[13.282,2.799],[13.323,2.799],
    [13.344,2.85],[13.391,2.926],[13.454,2.926],[13.462,2.974],[13.519,2.974]],
    {steps:48,creases:[2,3,5,6,7],caps:true})
  revolve(f,shade,[[13.143,.31],[13.126,.452],[13.172,.56],[13.201,1.801],
    [13.153,1.841],[13.143,1.921],[13.22,2.115]],{steps:32,caps:true})
}

function dome(f){
  const curve=t=>[13.51+2.416*Math.sin(1.502*t),2.767*Math.cos(1.502*t)]
  const meridian=samples(14,curve)
  revolve(f,lead,meridian,{steps:48,range:1600})
  revolve(f,lead,[[13.5,2.958],[13.545,2.974],[13.582,2.941],[13.616,2.75]],
    {steps:48,creases:[1,2]})
  // Rolled lead seams die into the neck. A narrow horizontal lap
  // separates the lower sheets from the crown of the cap.
  repeatRelief(f,samples(24,t=>({yaw:t*tau}),true),g=>{
    loft(g,seam,meridian.map(([y,r],i)=>{
      const a=1.502*i/14
      return [[-.023,y,r-.006],[0,y+.034*Math.sin(a),r+.034*Math.cos(a)],[.023,y,r-.006]]
    }),{closed:false,smooth:false,range:185})
  })
  const [lap,r]=curve(.345)
  revolve(f,seam,[[lap-.018,r],[lap-.018,r+.035],[lap+.037,r-.004]],{steps:48,range:185})
  revolve(f,shade,[[15.88,.327],[15.96,.327],[16.012,.288],[16.058,.211],
    [16.102,.257],[16.145,.257],[16.187,.182],[16.302,.168],[16.321,.201],
    [16.357,.212],[16.384,.178],[16.46,.165],[16.521,.234],[16.589,.265],
    [16.654,.234],[16.692,.135],[16.713,.051]],{steps:16,creases:[1,3,5,8,10],caps:true})
  const crown=carving(f,{y:16.53,colour:'#b29a67'})
  for(let i=0;i<8;i++)crown.tube(samples(7,t=>{
    const a=i*pi/4,r=.18*(1-t)+.152*Math.sin(pi*t)
    return [r*Math.sin(a),.196*t,r*Math.cos(a)]
  }),.02)
  crown.oval(0,.227,0,.064,.061,.064)
  crown.block(0,.36,-.026,.056,.277,.052)
  crown.block(0,.396,-.026,.184,.053,.052)
}

// The right hand hangs clear. The left takes up the outer mantle;
// draw the long diagonal folds back to that grip. Keep the full back
// of the cloak and the rolled hem visible from the opposite quadrangle.
function mantle({joint,loft,line,oval,surface}){
  joint(0,.94)
  loft([[.024,.277,.219],[.064,.271,.212],[.251,.23,.196,.012,-.019],
    [.568,.202,.152,.025,-.021],[.881,.178,.141],[1.04,.139,.119],
    [1.219,.165,.137],[1.336,.223,.114],[1.41,.139,.092],[1.46,.067,.055]],
    'white',96,(p,a,j)=>{
      const fold=.024*Math.cos(10*a+.32*j)+.01*Math.sin(6*a-.52*j)
      p[0]+=fold*Math.sin(a)
      p[2]+=fold*Math.cos(a)
      p[1]+=.016*Math.sin(5*a)
    })
  joint(0,.84)
  loft([[.015,.343,.145,-.172,.059],[.127,.334,.146,-.167,.06],
    [.46,.283,.122,-.139,.061],[.95,.229,.126,-.114,.028],
    [1.22,.257,.102,-.076],[1.376,.23,.093,-.065],[1.442,.114,.062,-.061]],
    'white',79,(p,a,j)=>{
      p[2]+=.028*Math.cos(a*9-j*.39)
      p[0]+=.021*Math.sin(a*7+j*.27)
    })
  joint(0,1.05)
  surface(17,10,(u,v)=>{
    const a=-1.86+v*2.82+u*.38
    const fold=Math.cos(7*pi*u+.36*Math.sin(v*tau))
    const r=.181+.014*fold+.027*Math.sin(v*pi)
    return [Math.sin(a)*r,.763+.543*v*v+u*.151,Math.cos(a)*r,'white']
  })
  surface(16,14,(u,v)=>{
    const a=(u-.5)*1.26
    const fold=.016*Math.cos(u*6*pi+v)
    return [.036+.1*v+(.175-.119*v)*Math.sin(a),
      .036+1.189*v+.03*Math.sin(u*tau)*(1-v),
      (.239-.043*Math.sin(v*pi)+fold)*Math.cos(a*.96),'white']
  })
  for(const k of both){
    line('white',.027,[[.133,1.223,.162],[.117+k*.054,.906,.143],
      [.083+k*.091,.609,.171],[.031+k*.117,.25,.203],[.029+k*.143,.035,.181]],.17)
  }
  for(const k of both){
    loft([[1.165,.074,.073,.029,k*.244],[1.196,.089,.09,.035,k*.236],
      [1.274,.091,.115,.018,k*.214],[1.364,.086,.099,.003,k*.185],
      [1.392,.051,.059,0,k*.164]],'white',44,(p,a)=>{p[1]+=.017*Math.sin(5*a)})
    line('white',.026,[[k*.077,1.433,.053],[k*.166,1.367,.113],[k*.233,1.318,.033],
      [k*.236,1.298,-.082],[k*.121,1.381,-.123],[0,1.412,-.137]])
  }
  oval('white',.16,1.345,.131,.046,.049,.024,16,10)
}

function caroline(f){
  loft(f,ash,[[8.085,.641],[8.162,.641],[8.19,.568],[8.244,.519],[8.42,.519],
    [8.451,.551],[8.479,.591],[8.524,.591]].map(([y,r])=>square(r,r,y)),{smooth:false,caps:true})
  const scale=1.764
  figureRelief(f,{x:0,y:8.513+1.58*scale,z:0,scale,compression:1,range:640,
    hands:[[-.482,1.002,.255],[.064,1.248,.219]],lady:true,look:-.24,yaw:-.056,
    dress:mantle,colour:'#e2d4b4'})
}

export function queensGate(s){
  const model=building(s,{id:'queens/high-gate',width:7.24,depth,eaves:7.55,wall,base:-1.005,
    period:1910,source:'Valentine 6125. Oxfordshire History Centre POX0161359, POX0550008, POX0554168. OS 25-inch and EA DSM.',
    inferred:'Carving, open gate joinery, lead seams and the pose beneath the mantle.'})
  const street=model.elevation('front',s,{top:17.04})
  const court=model.elevation('court',placed(s,0,-depth,pi,0),{top:17.04})
  for(const f of [street,court]){
    f.part('cupola',{kind:'cupola',x:0,y:12.34,width:6.44,height:9.4})
    f.part('caroline',{kind:'statue',x:0,y:9.84,z:-depth/2,width:1.86,height:3.42})
    portal(f)
  }
  arcade(street,{id:'soffit',count:1,span:2*radius,spring,rise:radius,top:7.55,depth,wall,trim:edge})
  for(const k of both){
    street.box(k*2.62,3.275,-depth/2,2,8.55,depth,wall)
    street.block(k*2.62,-depth/2,2,depth)
    openLeaf(placed(street,k*radius,-1.079,-k*pi/2,0))
  }
  gateOrder(street)
  const drum=placed(street,0,-depth/2,0,0)
  drum.box(0,7.537,0,7.31,.189,7.246,wall)
  revolve(drum,ash,[[7.616,3.212],[7.687,3.212],[7.713,3.171],[8.004,3.171],
    [8.061,3.209],[8.088,3.209]],{steps:48,creases:[1,2,3,4],caps:true})
  caroline(drum)
  lantern(drum,model)
  dome(drum)
}
