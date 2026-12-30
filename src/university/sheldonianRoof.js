import {placed} from '../core/placement.js'
import {reliefColour} from '../architecture/materials.js'
import {repeatRelief} from '../architecture/nearby.js'
import {loft,revolve,samples,sweep} from '../architecture/geometry/surfaces.js'
import {course} from '../architecture/geometry/moulding.js'
import {carving,blade} from '../architecture/ornament/relief.js'
import {stoneVolute} from '../architecture/ornament/scrollwork.js'
import {both,pi} from './sheldonianFabric.js'
import {surround} from './sheldonianStone.js'
import {pane} from './sheldonianJoinery.js'

// Minn POX0101367 and POX0064485 (1900–10) from above Hertford.
// Horizontal platform behind a pierced rail, then an octagon with paired
// narrow panes. 6VBQe58q_yWokJ5UqsZC3Q (April 2026) gives the panel
// stops, vessels at the hips and the openwork foot of the weather vane.
// RCHME Oxford calls the main covering slate. Colour, sheet divisions,
// joints to the painted joinery and underside of the dome are estimates.
const {sin,cos,tan}=Math
const paint=reliefColour('#ece7d8','paint'),cream=reliefColour('#ddd4c1','paint')
const line=reliefColour('#ada48e','paint'),shading=reliefColour('#cfc5b0','paint')
const lead=reliefColour('#707475','lead'),rib=reliefColour('#858886','lead')
const slate=reliefColour('#74767a','cutSlate'),slateEnd=reliefColour('#676d75','cutSlate')
const copper=reliefColour('#699b8d','lead'),welt=reliefColour('#547f74','lead')
const iron=reliefColour('#353332','iron'),gilt=reliefColour('#c9a056','brass')
const stoneTone=reliefColour('#c6ab80','ashlar')
const half=pi/8,range=1600,apothem=2.45
const polygon=(r,y)=>samples(8,t=>[r*sin(2*pi*t-half)/cos(half),y,r*cos(2*pi*t-half)/cos(half)],true)
const octagon=(f,c,trace)=>loft(f,c,trace.map(([y,r])=>polygon(r,y)),{smooth:false,range})
const interval=samples(8,t=>({yaw:2*pi*t}),true)

function roofVessel(f){
  revolve(f,copper,[[0,.128],[.034,.129],[.078,.084],[.096,.091],[.147,.132],
    [.21,.156],[.282,.134],[.32,.097],[.34,.118],[.363,.116],[.38,.063],
    [.414,.031],[.442,.048],[.477,.031],[.504,.007]],
    {steps:16,creases:[1,3,8,9,11],range,caps:true})
}

function sash(f){
  const r=.564,spring=22.589,base=20.556,top=23.385,w=apothem*tan(half)
  const g=carving(f,{colour:cream,range})
  const outline=samples(32,t=>[r*cos(pi*t),spring+r*sin(pi*t)])
  g.slab([...outline,[-w,spring],[-w,top],[w,top],[w,spring]],-.144,.264)
  for(const k of both){
    g.block(k*(w+r)/2,(base+spring)/2,-.144,w-r,spring-base,.264)
    g.tint(paint).block(k*(w-.131),21.932,.097,.226,3.345,.121,.014)
  }
  // One continuous reveal from the jamb round the arch, under its
  // own rectangular hood. The glass and the ogee beads share a seat.
  const up=[[-r,base,0],...outline.slice().reverse().map(([x,y])=>[x,y,0]),[r,base,0]]
  surround(f,paint,up,[[0,-.131],[0,.131],[.007,.142],[.024,.142],
    [.033,.153],[.043,.153],[.049,.165],[.073,.171],[.085,.182],[.11,.182],[.11,.077]])
  pane(f,-.009,[[r,base],...outline,[-r,base]])
  const glazing=g.tint(paint)
  glazing.block(0,base+.054,-.058,2*r,.108,.157,.009)
  glazing.block(0,(base+spring+r)/2,-.041,.052,spring+r-base,.083,.005)
  for(let i=1;i<=3;i++)glazing.block(0,base+i*(spring-base)/3,-.041,2*r,.052,.083,.006)
  for(const k of both){
    glazing.block(k*(r-.028),(spring+base)/2,-.078,.056,spring-base,.136,.007)
    const joints=samples(14,t=>{
      const a=.399+1.034*t
      return [k*.674*cos(a),spring+.674*sin(a)]
    })
    glazing.slab([...joints,[k*.698,23.296]],.123,.026)
    g.tint(line).tube([[k*.426,20.668,.042],[k*.426,20.774,.042]],.018)
  }
  g.block(0,23.332,.104,1.512,.081,.143,.012)
  // Carved swag and central shell below the projecting drip.
  for(const k of both){
    stoneVolute(g.child(k*.269,23.71,.144,.101),k)
    g.tube([[k*.253,23.649,.154],[k*.391,23.56,.182],[k*.564,23.598,.162]],.042)
    blade(g.child(k*.522,23.596,.139,.218,k*1.084),{width:.514,lobes:2,veins:false})
  }
  for(let i=-3;i<=3;i++)blade(g.child(0,23.502,.158,.279,i*.252),
    {width:.42,curl:.152,lobes:1,veins:false})
}

function baseRail(f){
  const g=carving(f,{colour:paint,range})
  g.block(0,19.606,-.231,.351,1.253,.461,.01)
  g.tint(cream).block(0,20.177,-.276,.478,.105,.552,.012)
  g.skin([[19.027,.241,.018],[19.139,.212,.012],[19.618,.172,-.227],[19.901,.139,-.354],
    [20.113,.121,-.415]].map(([y,w,z])=>[[-w,y,-.71],[-w,y,z],[w,y,z],[w,y,-.71]]),
    true,false,true)
  roofVessel(placed(f,0,-.079,0,20.23))
}
function platform(t){
  const radius=2.874
  octagon(t,lead,[[18.628,apothem-.132],[18.628,radius+.134],[18.737,radius+.134],
    [18.813,radius+.014],[18.898,apothem]])
  octagon(t,shading,[[18.301,2.374],[18.301,apothem+.074],[20.527,apothem+.074],
    [20.573,apothem+.149],[20.618,apothem-.144],[18.301,2.306]])
  octagon(t,paint,[[18.714,radius-.179],[18.714,radius+.139],[18.856,radius+.139],
    [18.893,radius+.097],[18.95,radius+.097],[18.95,radius-.146]])
  octagon(t,paint,[[19.707,radius-.152],[19.707,radius+.086],[19.765,radius+.116],
    [19.777,radius+.151],[19.866,radius+.151],[19.882,radius-.187],[19.707,radius-.187]])
  const corners=interval.map(({yaw})=>({yaw:yaw+half,x:radius*sin(yaw+half)/cos(half),
    z:radius*cos(yaw+half)/cos(half)}))
  repeatRelief(t,corners,baseRail)
  const rail=[]
  for(const {yaw} of interval)for(let j=-3;j<=3;j++){
    const x=.273*j
    rail.push({x:radius*sin(yaw)+x*cos(yaw),z:radius*cos(yaw)-x*sin(yaw),yaw})
  }
  repeatRelief(t,rail,g=>revolve(g,paint,[[18.943,.088],[19.01,.088],[19.032,.066],
    [19.082,.05],[19.231,.052],[19.292,.081],[19.358,.091],[19.451,.065],
    [19.524,.041],[19.599,.046],[19.634,.078],[19.712,.078]],
    {steps:12,creases:[1,3,9,10],caps:true,range}))
}

// Rolled copper hips divide eight gently curved gores. Keep the
// lantern open at the floor and visible from within at the crown.
function dome(t){
  const profile=t=>[24.291+2.424*sin(t*pi/2),2.462*cos(t*pi/2)**.753]
  const point=(t,x,d=0)=>{
    const [y,r]=profile(t)
    return [x*r*tan(half),y,r+d]
  }
  repeatRelief(t,interval,f=>{
    const g=carving(f,{colour:copper,range})
    const skin=samples(24,t=>samples(4,u=>point(t*.996,2*u-1)))
    g.skin(skin)
    const seam=g.tint(welt)
    for(const x of [-.5,0,.5,1])
      seam.tube(samples(24,t=>point(t*.986,x,.008)),x===1?.034:.015,{steps:6})
    for(const u of [.236,.469,.68]){
      const [a,b]=[point(u,-1,.005),point(u,1,.005)]
      seam.tube([a,b],.013,{steps:5})
    }
    roofVessel(placed(f,1.063,2.57,0,24.313))
  })
  octagon(t,copper,[[24.198,2.423],[24.198,2.736],[24.254,2.743],[24.318,2.744],[24.331,2.446]])
  const staff=carving(t,{colour:iron,range})
  revolve(t,iron,[[26.668,.173],[26.787,.194],[26.859,.09],[27.084,.042],[27.419,.069],
    [27.576,.105],[27.822,.048],[28.474,.023]],{steps:14,range,caps:true})
  for(const k of both)for(const side of [0,pi/2]){
    const rod=carving(placed(t,0,0,side,0),{colour:iron,range})
    rod.tube([[0,27.462,0],...samples(22,q=>{
      const a=q*pi*2.432,r=.207-.177*q
      return [k*(.221+r*sin(a)),27.003+r*cos(a),0]
    })],.017)
  }
  staff.tint(gilt).oval(0,27.361,0,.162,.165,.162,16)
  staff.oval(0,28.47,0,.055,.071,.055,12)
  staff.tube([[-.659,28.189,0],[.701,28.189,0]],.019)
  staff.slab([[-.658,28.189],[-.394,28.292],[-.473,28.189],[-.394,28.085]],-.017,.034)
  staff.slab([[.193,28.189],[.296,28.247],[.524,28.335],
    [.638,28.188],[.517,28.039],[.303,28.119]],-.018,.036)
}
function cupola(t){
  const f=placed(t,0,-.28,0,0)
  platform(f)
  repeatRelief(f,interval.map(({yaw})=>({x:apothem*sin(yaw),z:apothem*cos(yaw),yaw})),sash)
  octagon(f,paint,[[20.465,2.318],[20.465,2.614],[20.49,2.699],[20.577,2.699],[20.597,2.416]])
  octagon(f,cream,[[23.381,2.305],[23.381,2.641],[23.435,2.641],[23.471,2.6],
    [23.495,2.58],[23.798,2.58],[23.846,2.637],[23.897,2.637],[23.955,2.704],
    [24.032,2.704],[24.032,2.773],[24.163,2.773],[24.214,2.726],[24.214,2.299],[23.381,2.299]])
  dome(f)
}

const roll=[[-.023,-.012],[-.023,.011],[-.017,.023],[0,.031],[.017,.023],[.023,.011],[.023,-.012]]
function joint(t,path){
  sweep(t,rib,path,roll,{up:[0,1,0],smooth:true,range:800})
}

// The fan follows exactly the same pitch breaks as the straight slopes.
// Share the two end meridians to avoid a triangle of daylight where the
// straight and radiating work meet. Stop at the upstand of the stair.
export function roof(t,front){
  const section=[[0,18.77],[4.68,18.01],[9.72,15.32],[12.081,13.335]]
  const height=r=>18.77-(18.77-18.01)*r/4.68
  const bed=2.824,breakY=height(bed)
  const stations=[[bed,breakY],...section.slice(1)]
  const end=front-.241
  const point=(a,r,y)=>[r*cos(a),y,-r*sin(a)]
  const faces=48
  for(let j=1;j<stations.length;j++){
    const [l,low]=stations[j-1],[r,high]=stations[j]
    const n=j===1?7:j===2?22:12
    for(let i=0;i<n;i++){
      const at=u=>[l+(r-l)*u/n,low+(high-low)*u/n]
      const [a,b]=at(i),[x,y]=at(i+1)
      const steps=j===1?[[a,b],[x,y]]:[[a,b],[x,y+.008],[x,y-.004]]
      const c=j===1?lead:i%4?slate:slateEnd
      loft(t,c,steps.map(([r,y])=>[[r,y,end],...samples(faces,u=>point(u*pi,r,y)),[-r,y,end]]),
        {closed:false,smooth:false,range:1600})
    }
  }
  // The stair drum sits 280 mm north of the centre of the fan.
  // Carry the lead right into all eight sides, cutting the radiating
  // joints at the offset octagon so they don't cross the upper flight.
  const apron=2.371,start=apron-.28,corner=apron*tan(half)
  const ring=a=>Math.min(...interval.map(({yaw})=>
    (apron-.28*cos(yaw))/Math.max(.001,sin(yaw-a))))
  loft(t,lead,[u=>ring(u*pi),()=>bed].map(rad=>samples(faces,u=>{
    const r=rad(u)
    return point(u*pi,r,height(r))
  })),{closed:false,smooth:false,range})
  loft(t,lead,[start,end].map(z=>[[-bed,breakY,z],[0,18.77,z],[bed,breakY,z]]),
    {closed:false,smooth:false,range:1600})
  for(const k of both){
    const edge=[[apron,0],[apron,corner-.28],[corner,start]]
    loft(t,lead,[false,true].map(outer=>edge.map(([r,z])=>{
      const x=outer?bed:r
      return [k*x,height(x),z]
    })),{closed:false,smooth:false,range})
    for(const [r,y] of section.slice(1))joint(t,[[k*r,y,0],[k*r,y,end]])
    for(let j=0;j<19;j++){
      const z=end*(j+.5)/19
      const r0=z<start?Math.min(apron,apron+corner-.28-z):0
      joint(t,[[k*r0,height(r0),z],...section.slice(1).map(([r,y])=>[k*r,y,z])])
    }
    // The pediment stands proud of the rake. End this lining alongside
    // the lunette rather than filling it with the triangular end wall.
    const panel=carving(t,{colour:stoneTone,range:1600})
    panel.slab([[1.186,13.097],...section.slice(1).reverse(),[1.186,18.578]].map(([x,y])=>[k*x,y]),end-.038,.038)
    panel.slab([[0,18.77],[1.186,18.578],
      ...samples(24,u=>[1.186*cos(u*pi/2),15.573+1.186*sin(u*pi/2)])]
      .map(([x,y])=>[x*k,y]),end-.038,.038)
    course(t,lead,section.map(([r,y])=>[k*r,y,end]),
      [[-.127,0],[.137,0],[.137,.021],[-.115,.049]],{range:1600})
  }
  for(let i=0;i<24;i++){
    const yaw=i*pi/24
    const r0=ring(yaw)
    joint(t,[point(yaw,r0,height(r0)),...section.slice(1).map(([r,y])=>point(yaw,r,y))])
  }
  for(const [r,y] of section.slice(1))
    joint(t,samples(faces,u=>point(u*pi,r,y)))
  cupola(t)
}
