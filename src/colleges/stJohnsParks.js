import {parcel,path} from '../landscape/cover.js'
import {placed} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {face,sides} from '../architecture/range.js'
import {stockSection} from '../architecture/geometry/stock.js'
import {loft,samples} from '../architecture/geometry/surfaces.js'
import {ironBar} from '../architecture/craft/wrought.js'
import {stoneBed} from '../architecture/masonry/jointedStone.js'
import {parksBoundary,boardedGate} from './parksBoundary.js'

const ash=material('weatheredAshlar','#cdb995')
const lime=material('ashlar','#b9a98e'),oak=material('wood','#916849'),iron=material('iron','#403c35')
const curb=stockSection('johns-eaves',[[-.5,-.5],[.395,-.5],[.406,-.418],[.426,-.418],
  [.437,-.5],[.5,-.5],[.5,.12],[.478,.201],[.402,.5],[-.402,.5],[-.5,.12]])(lime)
// St John's east wall, HE 1001103. OS north plate, stone garden gate
// opposite Wadham Cottage. Street View March 2026 at 468,-217 and
// 445,-272: steep double coping, narrow projecting eaves and a narrow
// panel over two deeper ones. Reconstruct the older timber and ironwork
// on this pattern. The period profile of the two entrances is uncertain.
function gardenGate(f){
  const bed=stoneBed(f,{joint:.006,arris:.004,range:380})
  const r=1.095,spring=2.15,h=.406
  const y=x=>spring+h*Math.sqrt(Math.max(0,1-(x/r)**2))
  f.box(0,2.789,0,2.91,.464,.673,lime)
  for(const k of sides){
    f.box(k*1.276,1.065,0,.35,2.989,.674,lime)
    for(let i=0;i<6;i++){
      const a=-.43+i*.43,b=a+.43
      bed.stone([[k*r,a],[k*1.46,a],[k*1.46,b],[k*r,b]],.366,.732,ash)
    }
    // Radial joints at the intrados spread out to meet a level bed.
    const ring=t=>[k*r*Math.cos(t),spring+h*Math.sin(t)]
    for(let i=0;i<4;i++){
      const outline=samples(10,t=>ring((i+t)*Math.PI/8))
      const edge=j=>j?[k*(4-j)*.365,3.023]:[k*1.46,spring]
      bed.stone([...outline,edge(i+1),edge(i)],.366,.732,ash)
    }
    // The northern leaf opens into the garden. Swing the entire leaf
    // about the pintle and take its collision volume along with it.
    f.obstacle(k*1.277,0,.365,.732)
    const leaf=k<0?f:placed(f,1.06,-.319,-Math.PI/2,0,1.079,.07)
    leaf.obstacle(k*.547,.145,1.094,.128)
    const wood=stoneBed(leaf,{joint:.004,arris:.003,range:185})
    function timber(a,b,low,high){
      const top=samples(6,t=>{
        const x=k*(a+t*(b-a))
        return [x,high??y(x)-.01]
      })
      wood.stone([[k*a,low],...top,[k*b,low]],.208,.126,oak)
    }
    timber(.004,.166,.064)
    timber(.947,1.09,.064)
    for(const [lo,hi] of [[.064,.284],[.786,1.01],[1.641,1.775],[2.071,undefined]])timber(.166,.947,lo,hi)
    leaf.box(k*.556,1.178,.12,.794,1.893,.02,oak)
    for(let i=0;i<5;i++){
      const x=k*(.166+.781*(i+.5)/5)
      leaf.box(x,1.155,.143,.151,1.905,.052,oak)
      for(const y of [.192,.89])leaf.ball(x,y,.211,.011,.011,.007,iron)
    }
    for(const y of [.262,1.7]){
      leaf.box(k*.731,y,.073,.756,.062,.014,iron)
      leaf.cyl(k*1.079,y,.07,.021,.021,.194,iron,10)
    }
  }
  bed.block([[-.134,2.438],[.134,2.438],[.166,3.023],[-.166,3.023]],.408,.817,ash)
  f.box(0,3.098,0,3.021,.15,.849,curb)
  f.box(0,.012,0,2.23,.109,.778,lime)
  f.ball(-.097,1.143,.215,.032,.032,.032,iron)
  ironBar(f,samples(24,t=>[-.097+.047*Math.sin(t*2*Math.PI),1.099+.051*Math.cos(t*2*Math.PI),.248]),
    {width:.012,depth:.013})
  for(const y of [.262,1.7])f.box(1.168,y,-.321,.221,.056,.074,iron)
  path([f.survey(.53,5),f.survey(.53,-2),[453.19,-209.89],[447.62,-207.82],[441.42,-205.95]],1.924)
}

// Stand the two leaves and wicket on the line of the 1914 School.
// The returned end of the garden wall finishes on a jamb of its own.
function yardGate(f,w){
  for(const [x,width] of [[.213,.426],[1.846,.562]]){
    f.box(x,1.14,0,width,3.22,.636,ash)
    f.box(x,2.798,0,width+.082,.106,.71,curb)
    if(x>1)loft(f,ash,[2.85,3.166].map((y,i)=>{
      const b=width/2-.163*i,d=.318-.197*i
      return [[x-b,y,d],[x+b,y,d],[x+b,y,-d],[x-b,y,-d]]
    }),{smooth:false,caps:true})
  }
  const half=(w-2.127)/2
  boardedGate(f,.426,1,1.139,2.716)
  boardedGate(f,2.127,1,half,2.716)
  boardedGate(f,w,-1,half,2.716)
  f.obstacle(.213,0,.426,.636)
  f.obstacle(1.846,0,.562,.636)
}

export function johnsParks(s){
  function run([a,b],[x,z]){
    const frame=placed(s.level((x+a)/2,(b+z)/2),a,b,Math.atan2(b-z,x-a),0)
    frame.w=Math.hypot(a-x,b-z)
    return frame
  }
  const south=[483.86,-152.44],north=[430.618,-281.282]
  const f=run(south,north),gate=64.13
  // The north plate distinguishes the wall from the verge. It bows
  // out towards Wadham, draws back and turns in again at the School.
  // Keep the return by the yard gate square to its own piece of wall.
  parksBoundary(s,south,f.survey(gate-1.46,0),[
    [.08,2.98,1.876],[.158,3.088,1.241],[.231,4.78,2.124],[.327,3.47,1.544],
    [.393,1.37,2.147],[.462,4.67,.531],[.763,3.37,1.513],[.797,1.63,1.92],
    [.906,3.67,.832],[.979,.753,1.811]
  ],2.36,[[477.69,-168,.039],[466.78,-194.8,-.018],[462.91,-204.15,-.026]])
  gardenGate(face(f,gate,0))
  parksBoundary(s,f.survey(gate+1.46,0),north,[
    [.049,1.176,.932],[.127,3.43,2.134],[.249,4.14,.738],[.316,1.67,2.153],
    [.515,3.94,1.184],[.636,.752,.391],[.71,1.93,.795],[.955,1.754,1.314]
  ],2.36,[[453.682,-225,-.042],[446.276,-243.44,-.087],[438.168,-262.32,-.106],
    [434.15,-270.96,-.054],[431.661,-276.916,-.039]])
  const corner=[433.8,-281.694]
  // The grass runs out against the short return before the yard.
  // Continue the gravel of the gate walk through the belt of trees.
  parcel([south,[486.37,-152.44],[479.11,-169.04],[470.58,-189.91],
    [458.85,-220.71],[448.68,-248.32],[440.61,-268.11],corner,north,
    [438.168,-262.32],[453.682,-225],[462.91,-204.15],[477.69,-168]],
    {colour:'#75844a',height:.083})
  parksBoundary(s,north,corner)
  const yard=run(corner,[431.92,-286.72])
  yardGate(yard,yard.w)
}
