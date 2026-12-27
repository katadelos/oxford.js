import {Color} from 'three'
import {placed,retain} from '../core/placement.js'
import {gardenTree} from '../landscape/trees.js'
import {layFlag} from '../survey/streetProfile.js'
import {world,angle} from '../survey/southRoads.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {monumentalStair} from '../architecture/circulation/monumental.js'
import {sides,pi,groundLevel} from '../architecture/range.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {samples,cap,loft,revolve} from '../architecture/geometry/surfaces.js'
import {apronWidth,apronBays,apronLevel,streetEdge,front,terrace,gate,head,beaumontStair as stair} from './ashmoleanLevels.js'

const sand=material('weatheredAshlar','#988572'),stone=material('ashlar','#e2d2b6')
const coping=material('ashlar','#edddc1'),iron=material('iron','#332f29')
const flags=material('ashlar','#c2b49e'),half=23.93,cheek=.52,foot=terrace-stair.rise
const lawnEdge=stair.width/2+cheek/2+1

// POX0109909 and POX0110097. The dark rock-faced base is continuous
// across the street plinth, with a much lighter, pierced upper stage.
function rail(f,a,b){
  const x=(a+b)/2,w=b-a,z=gate-.41
  for(const [y,h,d,c] of [[.067,.134,.515,stone],[.179,.09,.579,coping],
    [.921,.103,.42,stone],[1.032,.119,.55,coping],[1.112,.041,.579,stone]]){
    f.box(x,terrace+y,z,w,h,d,c)
  }
  const n=Math.round(w/.42)
  return Array.from({length:n},(_,i)=>({x:a+(i+.5)*w/n,y:terrace,z}))
}

function baluster(f){
  revolve(f,new Color('#e7d9c0'),[[.22,.145],[.266,.145],[.278,.102],[.32,.085],
    [.39,.116],[.478,.15],[.545,.153],[.626,.126],[.724,.078],[.752,.084],
    [.77,.114],[.798,.114],[.812,.089],[.832,.141],[.875,.141]],
    {steps:12,creases:[1,3,8,10,11,12,13],range:380})
}

// Leaves open back against the street wall. Hinges, finials and travel inferred.
function grille(f,k){
  const g=retain(placed(f,k*(stair.width/2+.078),gate+.162,0,foot),'court-gate')
  const w=4.44
  for(const u of [0,w]){
    g.box(k*u,1.35,0,.096,2.71,.091,iron)
    g.ball(k*u,2.752,0,.084,.097,.084,iron)
  }
  for(const y of [.186,.37,2.33,2.524])g.box(k*w/2,y,0,w,.059,.059,iron)
  for(let i=1;i<24;i++){
    const x=k*i*w/24
    g.box(x,1.361,0,.03,2.398,.035,iron)
    g.cyl(x,2.607,0,.011,.041,.117,iron,6)
  }
  for(const y of [.23,2.346]){
    g.cyl(0,y,0,.081,.081,.174,iron,10)
    g.box(k*.264,y,-.152,.527,.103,.335,iron)
  }
  g.obstacle(k*w/2,0,w,.132)
}

function parapet(f){
  const start=stair.width/2+cheek/2,w=half-start,positions=[]
  for(const k of sides){
    const x=k*(half+start)/2
    f.box(x,-.552,gate-.478,w,3.56,.72,sand)
    for(let j=0;j<3;j++){
      const n=j%2?15:14
      for(let i=0;i<n;i++)f.box(k*(start+w*(i+.5)/n),-.18+.51*j,gate-.122,w/n-.025,.487,.244,sand)
    }
    for(const [y,h,d,c] of [[-.619,.369,.9,sand],[1.173,.147,.858,sand],[1.296,.099,.892,sand],[1.383,.074,.851,stone]])
      f.box(x,y,gate-.411,w,h,d,c)
    f.obstacle(x,gate-.432,w,.866)
    const dies=[[5.32,1.38],[10.39,.69],[14.96,.69],[19.525,.69],[23.556,.748]]
    for(const [i,[u,b]] of dies.entries()){
      const z=gate-.41
      f.box(k*u,terrace+.544,z,b,1.135,.766,stone)
      for(const [v,h,t] of [[.102,.202,.112],[.235,.065,.051],[1.037,.122,.086],[1.137,.083,.155],[1.203,.049,.083]])
        f.box(k*u,terrace+v,z,b+t,h,.786+t,coping)
      if(i){
        const [prev,a]=dies[i-1],ends=[k*(prev+a/2),k*(u-b/2)]
        positions.push(...rail(f,Math.min(...ends),Math.max(...ends)))
      }
    }
    grille(f,k)
  }
  repeatRelief(f,positions,baluster)
}

// OS paths curve round the inner corners. The 1961 overhead (POX 450677)
// still shows two broad lawns, quite unlike the later narrow raised beds.
// The exact radii, edging and flag sizes are estimates.
function grass(f,k){
  const draw=mouldings(f,640),z=13.13
  const outer=20.77
  const outline=(lip,y)=>[0,1,2,3].flatMap(i=>samples(7,t=>{
    const a=(i+t)*pi/2,inside=i===1||i===2,r=inside?1.32:.29
    return [k*((inside?lawnEdge+r:outer-r)+(r+lip)*Math.cos(a)),
      y,z+(i<2?1:-1)*(5.49-r)+(r+lip)*Math.sin(a)]
  }))
  const sod=outline(0,terrace+.034)
  cap(draw,new Color('#81884a'),k>0?sod.reverse():sod)
  loft(f,new Color('#cdbc98'),[outline(0,terrace+.029),outline(0,terrace+.079),
    outline(.093,terrace+.079),outline(.112,terrace+.06),outline(.112,terrace-.017)],
    {smooth:false,range:640})
}

// Small trees just inside the gate occur on the early Beaumont diagonal
// and the overhead. Their species and crown spread in 1898 are unknown.
// Attach the completed stands at turf level on the raised terrace.
function planting(f){
  const lawn=placed(f,0,0,0,terrace+.034)
  const soil={beforeBatch:f.beforeBatch,add:o=>lawn.add(o),block:(x,z,w,d)=>f.obstacle(x,z,w,d)}
  gardenTree(soil,-7.6,15.74,5.46,'#74834a')
  gardenTree(soil,7.6,15.74,5.03,'#788750')
}

function threshold(f){
  const q=mouldings(f,640),colours=['#bbae99','#b9ab94','#c0b39b']
  const corner=(x,z)=>[x,apronLevel(x,z)-f.datum,z]
  for(let i=0;i<apronBays;i++){
    const a=apronWidth*(i/apronBays-.5),b=a+apronWidth/apronBays
    const c=new Color(colours[i%3])
    const p=corner(a,gate),r=corner(b,gate),s=corner(b,streetEdge(b)),t=corner(a,streetEdge(a))
    q(c,p,s,r)
    q(c,p,t,s)
    for(const [u,v] of [[t,s],...(i===0?[[p,t]]:i===apronBays-1?[[s,r]]:[])])
      q(c,u,v,[v[0],v[1]-.26,v[2]],[u[0],u[1]-.26,u[2]])
  }
  // The building line is straight. The back of the public flags bends
  // at the Beaumont survey stations (159,-23.3), (185,-30), (203,-35).
  // Slip the lower course under the edge, stopping at the Taylor return.
  const join=apronWidth/2
  const edges=[[-39.21,22.17],[-16.37,23.24],[-join,streetEdge(-join)],
    [join,streetEdge(join)],[10.13,23],[29.16,22.39],[41.13,23.35]]
  const line=edges.map(([x,z])=>f.survey(x,(z+gate)/2))
  for(let i=1;i<edges.length;i++){
    const [x,z]=edges[i-1],[u,v]=edges[i],n=Math.ceil((u-x)/1.14)
    if(x===-join)continue
    function pair(t){
      const a=t===1?u:x+t*(u-x),b=z+t*(v-z)
      const y=Math.abs(a)===join?foot:groundLevel(f,a,gate)+.09
      return [[a,y,gate],[a,groundLevel(f,a,b)+.09,b]]
    }
    for(let j=0;j<n;j++){
      const [p,r]=pair(j/n),[s,t]=pair((j+1)/n)
      const c=new Color(colours[j%3])
      q(c,p,r,t,s)
      q(c,r,[r[0],r[1]-.16,r[2]],[t[0],t[1]-.16,t[2]],t)
      const d=Math.max(r[2],t[2])-gate
      layFlag(...world(...f.survey((p[0]+s[0])/2,gate+d/2)),f.yaw-angle,(u-x)/n,d,0,line)
    }
  }
}

function pavement(f){
  const edge=stair.width/2
  // These solids carry the paving only. Collision belongs to the stone
  // balustrade, gate, portico plinths and the actual occupied shells.
  function deck(a,b,n,s){
    f.box((a+b)/2,terrace-.16,(n+s)/2,b-a,.32,s-n,flags)
  }
  deck(-half,half,front,head)
  deck(-1.68,1.68,front-.41,front)
  for(const k of sides){
    // The cheek descends with the flight. Return the retaining wall
    // behind it to carry the level edge of the terrace up to the pier.
    const lip=edge+cheek/2
    deck(...(k>0?[lip,half]:[-half,-lip]),head,gate-.837)
    const x=k*(edge+cheek/4),z=(head+gate)/2
    f.box(x,(terrace+foot)/2-.15,z,cheek/2,stair.rise-.018,stair.run,sand)
    f.box(x-k*.023,terrace-.08,z,cheek/2+.046,.16,stair.run,stone)
    grass(f,k)
  }
  const draw=mouldings(f,185),joint=new Color('#948875')
  function seam(x,z,u,v){
    const p=(x,z)=>[x,terrace+.003,z]
    const a=z===v?0:.012,b=x===u?0:.012
    draw(joint,p(x,z),p(x+a,z+b),p(u+a,v+b),p(u,v))
  }
  for(let j=0;j<17;j++){
    const z=front+1.244*j,w=z<7.52?half:lawnEdge-.112
    seam(-w,z,w,z)
    for(let i=-Math.floor(w/1.89);i<=w/1.89;i++){
      const x=i*1.89+(j%2?.945:0)
      if(Math.abs(x)<w)seam(x,z,x,Math.min(head,z+1.244))
    }
  }
}

export function forecourt(f){
  const g=placed(f,0,gate,0,0)
  const model=building(g,{id:'ashmolean/forecourt',width:2*half,depth:gate-front,base:foot,
    eaves:terrace+1.23,wall:sand,period:1898,source:'POX0109909, POX0110097, OS north inset, POX 450677 for grass edges.',
    inferred:'Riser count, gate ironwork, planter edges, paving and exact rustication.'})
  const south=model.elevation('front',g)
  south.part('gate',{kind:'passage',x:0,y:foot+1.35,width:stair.width-cheek,height:2.7,depth:stair.run})
  pavement(f)
  threshold(f)
  planting(f)
  parapet(f)
  monumentalStair(placed(f,0,head,0,foot),stair,
    {id:'beaumont',stone:sand,trim:stone,cheek,coping:.594,guard:.19})
}
