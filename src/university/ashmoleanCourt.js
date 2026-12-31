import {Color} from 'three'
import {placed} from '../core/placement.js'
import {gateLeaf,basementGrille} from './ashmoleanIron.js'
import {courtTrees,turf} from './ashmoleanPlanting.js'
import {layPaving} from '../survey/flagstones.js'
import {stockSection} from '../architecture/geometry/stock.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {monumentalStair} from '../architecture/circulation/monumental.js'
import {sides,pi,groundLevel} from '../architecture/range.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {samples,cap,loft,revolve} from '../architecture/geometry/surfaces.js'
import {apronWidth,apronBays,apronLevel,streetEdge,front,terrace,terraceEdge,gate,head,beaumontStair as stair} from './ashmoleanLevels.js'

const sand=material('weatheredAshlar','#988572'),stone=material('ashlar','#e2d2b6')
const coping=material('ashlar','#edddc1')
const flags=material('ashlar','#c2b49e'),half=23.93,cheek=.52,foot=terrace-stair.rise
const lawnEdge=stair.width/2+cheek/2+1
const weather=stockSection('museum-weather',[
  [-.5,-.5],[-.454,-.5],[-.444,-.323],[-.406,-.314],[-.393,-.5],[.393,-.5],
  [.406,-.314],[.444,-.323],[.454,-.5],[.5,-.5],[.5,.137],[.472,.247],
  [.064,.5],[-.064,.5],[-.472,.247],[-.5,.137]
])(coping)

// POX0109909 and POX0110097. The dark rock-faced base is continuous
// across the street plinth, with a much lighter, pierced upper stage.
function rail(f,a,b){
  const x=(a+b)/2,w=b-a,z=gate-.41
  for(const [y,h,d,c] of [[.067,.134,.515,stone],[.179,.09,.579,coping],
    [.921,.103,.42,stone],[1.032,.119,.55,coping]]){
    f.box(x,terrace+y,z,w,h,d,c)
  }
  const n=Math.round(w/.389)
  for(let j=0;j<4;j++)f.box(a+w*(j+.5)/4,terrace+1.121,z,w/4-.005,.069,.589,weather)
  for(const u of [a+.078,b-.078])f.box(u,terrace+.548,z,.156,.667,.341,stone)
  return Array.from({length:n},(_,i)=>({x:a+.144+(i+.5)*(w-.288)/n,y:terrace,z}))
}

function baluster(f){
  revolve(f,new Color('#e7d9c0'),[[.22,.145],[.266,.145],[.274,.137],[.281,.099],[.293,.092],[.32,.085],
    [.39,.116],[.478,.15],[.545,.153],[.626,.126],[.724,.078],[.752,.084],
    [.77,.114],[.798,.114],[.812,.089],[.832,.141],[.875,.141]],
    {steps:20,creases:[1,2,3,5,10,12,13,14,15],range:380})
}

// In the frontal plate a short barred opening breaks the bottom
// ashlar course at either jamb. Offset the perpend joints above it.
function courses(f,k,start,end){
  const center=start+1.597
  for(let j=0;j<3;j++){
    const spans=j?[[start,end]]:[[start,center-.716],[center+.716,end]]
    for(const [a,b] of spans){
      const n=Math.max(1,Math.round((b-a)/1.389)),pitch=(b-a)/n
      const shift=j%2/2
      for(let i=0;i<n+shift;i++){
        const l=Math.max(a,a+pitch*(i-shift)),r=Math.min(b,a+pitch*(i+1-shift))
        f.box(k*(l+r)/2,-.18+.51*j,gate-.122,r-l-.025,.485,.244,sand)
      }
    }
  }
  basementGrille(f,k*center,-.18,gate-.058,1.43,.499,11)
}

function parapet(f){
  const start=stair.width/2+cheek/2,w=half-start,positions=[]
  for(const k of sides){
    const x=k*(half+start)/2
    f.box(x,-.552,gate-.529,w,3.56,.618,sand)
    courses(f,k,start,half)
    for(const [y,h,d,c] of [[-.619,.369,.9,sand],[1.173,.147,.858,sand],[1.296,.099,.892,sand],[1.383,.074,.851,stone]])
      f.box(x,y,gate-.411,w,h,d,c)
    f.obstacle(x,gate-.432,w,.866)
    const dies=[[5.32,1.38],[10.39,.69],[14.96,.69],[19.525,.69],[23.556,.748]]
    for(const [i,[u,b]] of dies.entries()){
      const z=gate-.41
      f.box(k*u,terrace+.544,z,b,1.135,.766,stone)
      for(const [v,h,t] of [[.102,.202,.112],[.235,.065,.051],[1.037,.122,.086],[1.137,.083,.155],[1.203,.049,.083]])
        f.box(k*u,terrace+v,z,b+t,h,.786+t,coping)
      f.box(k*u,terrace+1.245,z,b+.093,.062,.894,weather)
      if(i){
        const [prev,a]=dies[i-1],ends=[k*(prev+a/2),k*(u-b/2)]
        positions.push(...rail(f,Math.min(...ends),Math.max(...ends)))
      }
    }
    gateLeaf(f,k)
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
  turf(f,k,lawnEdge,outer,z)
  loft(f,new Color('#cdbc98'),[outline(0,terrace+.029),outline(0,terrace+.079),
    outline(.093,terrace+.079),outline(.112,terrace+.06),outline(.112,terrace-.017)],
    {smooth:false,range:640})
}

// The two public footways end against the stonework. Only this
// shallow trapezoid between them and the bottom step belongs to the
// court. Keep the same triangular split as the surveyed stair apron.
function threshold(f){
  const data=[],corner=(x,z)=>[x,apronLevel(x,z)-f.datum,z]
  for(let i=0;i<apronBays;i++){
    const a=apronWidth*(i/apronBays-.5),b=a+apronWidth/apronBays
    data.push(...corner(a,gate),...corner(b,gate),...corner(b,streetEdge(b)),...corner(a,streetEdge(a)),i)
  }
  layPaving(f,data)
  // Splayed closes at the two public pavement mitres. Keep the
  // non-rectangular cut, including its heel behind the folded gate.
  const draw=mouldings(f,380)
  for(const [k,u] of [[-1,-6.104],[1,6.019]]){
    const x=k*apronWidth/2
    const a=corner(x,gate),b=corner(x,streetEdge(x)),c=[u,groundLevel(f,u,gate)+.123,gate]
    const stone=new Color('#b5aa99')
    draw(stone,a,b,c)
    draw(stone,b,c,[u,c[1]-.151,gate],[x,b[1]-.151,b[2]])
  }
}

function pavement(f){
  const edge=stair.width/2
  // These solids carry the paving only. Collision belongs to the stone
  // balustrade, gate, portico plinths and the actual occupied shells.
  function deck(a,b,n,s){
    f.box((a+b)/2,terrace-.174,(n+s)/2,b-a,.32,s-n,flags)
  }
  deck(-half,half,front,head)
  deck(-1.68,1.68,front-.41,front)
  for(const k of sides){
    // The cheek descends with the flight. Return the retaining wall
    // behind it to carry the level edge of the terrace up to the pier.
    const lip=edge+cheek/2
    deck(...(k>0?[lip,half]:[-half,-lip]),head,terraceEdge)
    const x=k*(edge+cheek/4),z=(head+gate)/2
    f.box(x,(terrace+foot)/2-.15,z,cheek/2,stair.rise-.018,stair.run,sand)
    f.box(x-k*.023,terrace-.08,z,cheek/2+.046,.16,stair.run,stone)
    grass(f,k)
  }
  // Lay the long joint across the line of travel. Continue past
  // the returns into both side walks. One extra half course butts
  // into each end of the stair so the joints alternate throughout.
  const data=[]
  function course(l,r,n,s,i){
    const count=Math.round((r-l)/1.516),w=(r-l)/count,shift=i%2/2
    for(let j=0;j<count+shift;j++){
      const a=Math.max(l,l+w*(j-shift)),b=Math.min(r,l+w*(j+1-shift))
      data.push(a,terrace,n,b,terrace,n,b,terrace,s,a,terrace,s,(j*3+i*5)%8)
    }
  }
  for(let i=0;i<20;i++)course(-half,half,front+(head-front)*i/20,front+(head-front)*(i+1)/20,i)
  for(let i=0;i<3;i++)for(const k of sides){
    const lip=edge+cheek/2,d=(terraceEdge-head)/3
    course(k>0?lip:-half,k>0?half:-lip,head+d*i,head+d*(i+1),i)
  }
  course(-1.68,1.68,front-.41,front,0)
  layPaving(f,data)
}

export function forecourt(f){
  const g=placed(f,0,gate,0,0)
  const model=building(g,{id:'ashmolean/forecourt',width:2*half,depth:gate-front,base:foot,
    eaves:terrace+1.23,wall:sand,period:1898,source:'POX0109909, POX0110097, POX0594278, OS north inset, POX 450677 for grass edges.',
    inferred:'Riser count, gate ironwork, planter edges, paving and exact rustication.'})
  const south=model.elevation('front',g)
  south.part('gate',{kind:'passage',x:0,y:foot+1.35,width:stair.width-cheek,height:2.7,depth:stair.run})
  pavement(f)
  threshold(f)
  courtTrees(f)
  parapet(f)
  monumentalStair(placed(f,0,head,0,foot),stair,
    {id:'beaumont',stone:sand,trim:stone,cheek,coping:.594,guard:.19})
}
