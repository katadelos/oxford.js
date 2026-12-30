import {placed} from '../core/placement.js'
import {material,reliefColour} from '../architecture/materials.js'
import {carving} from '../architecture/ornament/relief.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {loft,revolve,samples,sweep} from '../architecture/geometry/surfaces.js'
import {lights,grille} from './sheldonianJoinery.js'
import {both,pi} from './sheldonianFabric.js'

export const wall=material('ashlar','#cfb58a')
const ash=c=>reliefColour(c,'ashlar')
export const pale=ash('#e1c99e'),stone=ash('#d8be92'),honey=ash('#c6a97c')
export const grey=ash('#b89f7d'),lead=reliefColour('#7c7d77','lead')
export const spring=5.12,radius=1.255,range=800

// Profiles read from the soffit out. At an arch, a positive offset
// increases the radius. At a square head it runs beyond both jambs.
export function surround(f,c,path,section,loop=false){
  sweep(f,c,path,section,{up:[0,0,1],closed:true,loop,caps:!loop,range})
}
export function casing(f,c,r,b,t,z,section,loop=false){
  surround(f,c,[[-r,b,z],[-r,t,z],[r,t,z],[r,b,z]],section,loop)
}
export function arch(f,c,r,y,z,section){
  surround(f,c,samples(40,t=>[-r*Math.cos(pi*t),y+r*Math.sin(pi*t),z]),section)
}
export function horizontal(f,c,l,r,y,z,p){
  course(f,c,[[l,y,z],[r,y,z]],p,{range})
}
export function box(f,x,b,t,back,front,w,c=wall){
  f.box(x,(b+t)/2,(back+front)/2,w,t-b,front-back,c)
}

const trim=[[0,-.134],[0,-.012],[.011,0],[.038,0],[.038,.009],[.075,.009],[.082,.016],
  [.082,.028],[.096,.028],[.104,.04],[.117,.047],[.144,.047],[.144,-.041]]
const chamfer=[[0,-.13],[0,.005],[.011,.016],[.035,.016],[.04,.012],[.04,.006],[.111,.006],
  [.116,.002],[.117,.025],[.135,.041],[.145,.04],[.145,.056],[.173,.056],[.173,-.05]]
export function sill(f,w,y,z){
  const profile=[[-.382,-.137],[.016,-.137],[.027,-.126],[.038,-.131],[.063,-.131],
    [.067,-.125],[.067,-.026],[.059,-.019],[-.231,.009],[-.382,.009]]
  horizontal(f,pale,-w/2,w/2,y,z,profile)
}
export function casement(f,w,b,t){
  casing(f,honey,w/2,b-.023,t,-.133,trim)
  lights(f,w,b,t,-.29,5,t-b>2?12:6,t-b>2?4:3)
  sill(f,w+.292,b,-.133)
}

// Blind sunk panels on the two outermost Schools bays and narrow
// panels beside the double lights. Keep the bevel inside the rail.
export function field(f,w,b,t,z){
  const g=carving(f,{colour:stone,range})
  g.block(0,(b+t)/2,z-.12,w,t-b,.145)
  casing(f,pale,w/2-.127,b+.135,t-.135,z+.046,
    [[-.009,-.024],[.009,-.003],[.009,.019],[.018,.032],[.034,.035],[.109,.035],
      [.122,.024],[.122,-.073]],true)
}

// The spring and the inside of the arch are a single opening even
// behind rustication, with a complete soffit back to the room face.
export function spandrel(f,r,y,top,back,front){
  const g=carving(f,{colour:honey,range})
  const points=samples(48,t=>[r*Math.cos(t*pi),y+r*Math.sin(t*pi)])
  g.slab([...points,[-r,top],[r,top]],back,front-back)
}

function joint(f,courseBlock,from,to,cut,z,depth){
  // The outward arris meets the next plane at x = x0 + z tan(turn/2).
  // Run the inset back to the same arris. A fixed-width cheek would
  // separate above each corner, most visibly at the end of the fan.
  const {l,r,left,right}=cut
  const ring=(y,d,offset)=>{
    const L=from===l?l-left*d:from+offset,R=to===r?r+right*d:to-offset
    return [[L,y,-.054],[R,y,-.054],[R,y,d],[L,y,d]]
  }
  const {b,t,c}=courseBlock
  loft(f,c,[ring(b,z-depth,.01),ring(b+depth,z,.001),ring(t-depth,z,.001),ring(t,z-depth,.01)],
    {smooth:false,caps:true,range})
}
export function plinth(f,cut,r=0,door=false){
  const {l,right,r:end,left}=cut
  for(const [a,b] of r?[[l,-r],[r,end]]:[[l,end]]){
    box(f,(a+b)/2,-1.61,.255,-.82,-.018,b-a)
    joint(f,{b:-1.61,t:.152,c:grey},a,b,cut,.152,.008)
    const lip=profile(-.029,.152).projection(.179).fillet(.027).weather(.032,.031)
      .fillet(.014).astragal(.009).projection(.011).fillet(.015).points
    loft(f,pale,[a,b].map(x=>[...lip,[-.029,.255]].map(([d,y])=>
      [x+(x===l?-left:x===end?right:0)*d,y,d])),{smooth:false,caps:true,range})
  }
  if(r&&!door){
    box(f,0,-1.61,-1.296,-.77,-.051,2*r)
    box(f,0,-.292,.255,-.77,.136,2*r)
    grille(f,2*r,-1.3,-.281,-.049)
    sill(f,2*r+.081,-1.295,.12)
  }
}

// 2024 east view g72TUwd41-FGobm53go3FQ. Each upper joint runs
// radially off the arch then breaks to the horizontal before crossing
// the pier. In the last two courses the short arm dies in the cornice.
export function arcade(f,cut,royal){
  const {l,r}=cut,x=radius,y=spring,top=6.904
  const sides=[[l,-x],[x,r]]
  for(const [a,b] of sides){
    box(f,(a+b)/2,.255,top,-.72,-.014,b-a)
    for(let j=0;j<11;j++){
      const dy=(y-.421-.255)/11
      joint(f,{b:.255+j*dy,t:.255+(j+1)*dy,c:j===0||j===6?stone:pale},
        a,b,cut,.144,.023)
    }
    const p=profile(-.041,-.421).projection(.201).astragal(.014).projection(.017)
      .fillet(.184).ovolo(.022,.038).fillet(.016).projection(.041)
      .ovolo(.036,.09).projection(.014).fillet(.065).points
    const lip=[...p,[-.041,0]]
    loft(f,stone,[a,b].map(v=>lip.map(([d,h])=>[v+(v===l?-cut.left:v===r?cut.right:0)*d,y+h,d])),
      {smooth:false,caps:true,range})
    // Reeds are stopped at the return of the projecting impost.
    const g=carving(f,{colour:honey,range:185})
    const n=Math.round((b-a)/.07)
    for(let i=0;i<n;i++)g.block(a+(i+.5)*(b-a)/n,y-.3,.173,.036,.148,.019,.007)
  }
  spandrel(f,x,y,top,-.72,-.014)
  const g=carving(f,{y,colour:pale,range})
  const pt=a=>[x*Math.cos(a),x*Math.sin(a)]
  const crown=top-y
  // Eleven rusticated voussoirs. The top of the centre wedge enters
  // the carved key. Let the last two joints meet the plain bed above.
  const ray=i=>{
    const a=i*pi/11,[u,v]=pt(a)
    if(i<4)return [radius*Math.cos(a)+.263*Math.cos(a),v+.263*Math.sin(a)]
    return [crown/Math.tan(a),crown]
  }
  for(const k of both){
    const edge=k<0?-l:r,mitre=k<0?cut.left:cut.right
    const end=edge+.144*mitre
    for(let i=0;i<5;i++){
      const lower=ray(i),upper=ray(i+1)
      const row=[...samples(5,t=>pt((i+t)*pi/11)),upper]
      if(i<4)row.push([end,upper[1]],[end,lower[1]])
      if(i!==0)row.push(lower)
      const path=row.map(([u,v])=>[k*u,v])
      g.slab(path,-.031,.175,.023)
    }
  }
  const key=[...samples(6,t=>pt((5+t)*pi/11)),[-ray(5)[0],crown],ray(5)]
  g.tint(stone).slab(key,-.029,.183,.018)
  // Wrought opening and the shadow line on the underside of the lunette.
  horizontal(f,honey,-x,x,y,-.116,profile(-.24,-.206).projection(.134)
    .fillet(.029).ogee(.036,.079).fillet(.031).projection(.025).fillet(.067).points)
  if(!royal)horizontal(f,stone,-x,x,y,-.136,profile(-.094,-.276).projection(.106)
    .fillet(.021).ovolo(.021,.033).fillet(.016).points)
}

export function upperLight(f,w,b,t){
  casing(f,stone,w/2,b,t,0,chamfer)
  const d=.097
  const g=carving(f,{colour:pale,range})
  g.block(0,(b+t)/2,-.41,d*2,t-b,.448,.009)
  for(const k of both){
    const a=placed(f,k*(w/2+d)/2,0,0,0)
    lights(a,w/2-d,b,t,-.285,6,12,3)
    g.tint(honey).block(k*(d-.02),(b+t)/2,.034,.028,t-b,.013,.005)
  }
  sill(f,w+.346,b,.019)
}
export function pilaster(f,w){
  field(f,w,8.381,12.129,.066)
  horizontal(f,honey,-w/2,w/2,8.36,0,profile(-.033,0).projection(.217)
    .fillet(.083).projection(-.018).astragal(.021).weather(.041,.028).points)
  horizontal(f,pale,-w/2-.052,w/2+.052,12.005,0,profile(-.026,0)
    .projection(.192).fillet(.038).ovolo(.041,.08).projection(.025).fillet(.059).points)
}

// Carry the same profile along every plane of the fan right through
// the transition to the straight wing. Cut both arrises to the bisector.
export function belt(f,{l,r,left,right},c,y,p){
  const end=x=>[...p,[p[0][0],p.at(-1)[1]]].map(([d,h])=>[x+(x===l?-left:right)*d,y+h,d])
  loft(f,c,[end(l),end(r)],{smooth:false,caps:true,range:1600})
}
export function courses(f,cut){
  belt(f,cut,pale,6.904,profile(-.028,0).projection(.202).ovolo(.038,.041)
    .fillet(.024).projection(.029).ovolo(.049,.111).fillet(.018).points)
  belt(f,cut,stone,7.098,[[-.03,0],[.194,0],[.194,.379]])
  belt(f,cut,pale,7.477,profile(-.03,0).projection(.247).fillet(.027).astragal(.014)
    .projection(.038).ogee(.089,.103).fillet(.014).projection(.129).drip(.023,.009)
    .projection(.021).fillet(.152).points)
  belt(f,cut,lead,7.801,[[-.08,0],[.532,0],[.539,.013],[.534,.033],[.015,.083]])
  belt(f,cut,pale,8.379,[[-.02,0],[.147,0],[.16,.019],[.16,.094],[.14,.106]])
  belt(f,cut,pale,12.12,profile(-.019,0).projection(.204).fillet(.041).ovolo(.051,.102)
    .projection(.014).fillet(.036).points)
  belt(f,cut,stone,12.299,[[-.04,0],[.161,0],[.161,.364]])
  belt(f,cut,pale,12.663,profile(-.041,0).projection(.227).fillet(.035).cavetto(.037,.06)
    .projection(.029).fillet(.046).ovolo(.048,.089).projection(.136)
    .drip(.041,.014).projection(.022).fillet(.109).points)
  belt(f,cut,stone,13.002,[[-.051,0],[.456,0],[.478,.031],[.478,.098],[.119,.164]])
}

export function baluster(f){
  const section=[[0,.116],[.038,.116],[.046,.098],[.064,.098],[.091,.072],[.107,.056],
    [.144,.056],[.167,.075],[.207,.109],[.251,.122],[.294,.113],[.326,.093],
    [.366,.061],[.428,.048],[.479,.054],[.491,.065],[.503,.065],[.537,.096],
    [.556,.1],[.578,.112],[.601,.112]]
  revolve(f,stone,section,{creases:[1,3,5,6,14,16,18],steps:14,caps:true,range:1600})
}
export function balustrade(f,cut){
  belt(f,cut,grey,13.129,[[-.217,0],[.31,0],[.31,.188],[.351,.212],[.351,.253]])
  belt(f,cut,pale,13.983,profile(-.221,0).projection(.482).ovolo(.042,.032)
    .fillet(.077).projection(.043).fillet(.083).weather(.225,.035).points)
}

// POX0064485 (1900–10). Pantin, Oxoniensia II, pl. XIV B, looking
// down from the Theatre. Scale the broad shoulder to the spacing of
// the piers. The narrow foot and the unseen rear flutes are estimates.
export function vase(f){
  const neck=[[0,.173],[.031,.173],[.043,.151],[.069,.15],[.113,.097],
    [.145,.094],[.161,.108],[.181,.115],[.223,.157],[.249,.212],[.347,.254],
    [.409,.286],[.466,.303],[.53,.321],[.602,.329],[.657,.314],[.724,.265],
    [.764,.189],[.783,.171],[.802,.17],[.831,.194],[.857,.173],[.882,.114],
    [.919,.08],[.954,.057],[.986,.044],[.994,.064],[1.021,.066],[1.039,.041],[1.053,.01]]
  revolve(f,pale,neck,{steps:24,creases:[1,3,6,7,9,12,18,20,22,25,26],caps:true,range:1600})
  const g=carving(f,{colour:stone,range:380})
  for(let i=0;i<16;i++){
    const a=i*pi/8
    g.skin(neck.slice(9,14).map(([y,r],j)=>[-1,0,1].map(k=>{
      const t=a+.094*k,d=r+(k?0:.024*Math.sin(j*pi/4))
      return [d*Math.sin(t),y,d*Math.cos(t)]
    })))
  }
}
