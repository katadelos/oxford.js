import {range,window,door,chimney,cottage,shed,stone,rubble,oak,slab} from './swinbrookStone.js'
import {run,face,sides,pi,iron,groundLevel} from '../../architecture/range.js'
import {openingContour,wallOpening} from '../../architecture/masonry/deepOpening.js'
import {diamondQuarries} from '../../architecture/craft/leaded.js'
import {path,parcel,lawn,clay,gravel} from '../../landscape/cover.js'
import {tree,broadleaf,gardenTree} from '../../landscape/trees.js'
import {dryWall} from './duckWalls.js'
import {fieldWall,gate} from './swinbrookWalls.js'

// NHLE 1396391. Church View and Stocks Hill Cottage. One four-light
// window astride the partition, two open porches, a diagonal pair of
// flues at either end. The rear outshut is still only one storey.
function ironLight(f,id,x,y,n=2){
  const width=n*.57+.1,height=1.39
  f.opening({id,x,y,width,height,kind:'square',lights:n,bars:0},()=>{
    f.box(x,y,-.137,width,height,.036,'#445055')
    for(const k of sides)f.box(x,y+k*.723,-.026,width+.26,.116,.242,stone)
    for(let i=0;i<=n;i++){
      const u=x+.57*(i-n/2)
      f.box(u,y,-.043,.106,height,.186,stone)
      if(i===n)continue
      const cut=openingContour({x:u+.285,width:.47,sill:y-.67,head:y+.67})
      diamondQuarries(f,cut,{z:-.103,pitch:.126,gauge:.014})
      for(const k of sides)f.box(u+.285,y+k*.204,-.091,.462,.022,.031,iron)
      f.box(u+.101,y,-.071,.066,.053,.052,iron)
    }
  })
}
export function churchView(s){
  const source='SP28057 12151, NHLE 1396391, OS SP2812 plot 63'
  const inferred='Dormer sill levels, details of outer order, door colour and outshut height inferred'
  const {front:f}=range('swinbrook/church-view',[-22945.9,-5653.79,-22945.9,-5646.83],
    5.39,3.65,2.51,{source,inferred,lights:[[-1.03,1.52,1.32],[1.03,1.52,1.32]]})
  ironLight(f,'shared',0,1.46,4)
  for(const k of sides){
    const x=k*2.57
    door(f,x,1.06,'boarded',2.03,oak)
    const p=face(f,x,1.49),base=groundLevel(p,0,0)+.055
    const cut=w=>openingContour({width:w,sill:base,head:base+2.54+(w-1.27)*.55,rise:.68,pointed:true})
    wallOpening(p,{width:1.79,top:base+2.96,base,depth:1.48,
      layers:[{cut:cut(1.43),depth:0},{cut:cut(1.26),depth:.097},{cut:cut(1.26),depth:1.48}]})
    p.box(0,base-.093,-.74,1.8,.186,1.51,stone)
    p.box(0,base+3.01,-.71,1.86,.103,1.62,slab,0,0,.204)
    for(const t of sides)p.obstacle(t*.785,-.74,.216,1.48)
    const z=k<0?-5653.79:-5641.83
    const wing=range(k<0?'swinbrook/stocks-hill':'swinbrook/church-view-south',
      [-22948.11,z,-22938.86,z],5,3.83,2.74,{source,inferred})
    for(const end of Object.values(wing.ends)){
      ironLight(end,'ground',0,1.47)
      ironLight(end,'attic',0,4.01)
    }
    const outside=k<0?wing.rear:wing.front
    for(const u of sides)ironLight(outside,'side-'+u,u*2.46,1.51)
    const stack=wing.front
    stack.box(0,6.1,-2.5,1.61,1.39,1.06,rubble)
    for(const u of sides){
      stack.box(u*.423,7.69,-2.5,.508,1.99,.508,stone,pi/4)
      stack.box(u*.423,8.614,-2.5,.581,.156,.581,stone,pi/4)
    }
    stack.flue(.42,8.71,-2.5)
    path([p.survey(0,0),[-22956,-5650+k*2.49],[-22966,-5650]],1.32)
  }
  shed('swinbrook/outshut',[-22936.52,-5646.85,-22936.52,-5653.7],3.91,2.43,1.24)
  shed('swinbrook/closet',[-22927,-5653,-22927,-5648.41],2.94,2.06,1.38)
  parcel([[-22963,-5681],[-22911,-5694],[-22910,-5663],[-22928,-5638],[-22963,-5643]],lawn)
  dryWall([[-22962,-5641],[-22954,-5641],[-22941,-5642],[-22928,-5636]],.81)
  fieldWall([[-22962,-5655],[-22962,-5685],[-22932,-5693],[-22920,-5696]],.89)
  gate([-22962,-5654],[-22962,-5647],1)
  gardenTree(s,-22938,-5674,4.31)
  gardenTree(s,-22946,-5666,4.73)
  broadleaf(s,-22925,-5672,8.4)
}

// Pebble Court. WODC Swinbrook appraisal p7 records the dark suits
// in the lighter pebbles. Retain the distinction of material, leaving
// the position and state of each figure in 1913 open.
function cobbles(){
  const f=run(-22975,-5607,-22957,-5593)
  parcel([f.survey(-10,-1),f.survey(10,-1),f.survey(10,3),f.survey(-10,3)],
    {colour:'#ae9f84',height:0,priority:24})
  for(let i=-32;i<=32;i++){
    const x=i*.174
    for(let j=0;j<9;j++){
      const u=x+(j%2)*.079,v=.36+j*.145,y=groundLevel(f,u,v)
      f.ball(u,y+.021,v,.089,.068,.082,(i*31+j*23)%11===0?'#807566':'#b0a085')
    }
  }
}
export function pebbleCourt(s){
  // SP2812 plots 53–55, post office at the dog-leg. No modern
  // glazing, village hall signage or extension into the garden.
  const f=cottage('swinbrook/post-office',[-22960.1,-5595.29,-22976.25,-5607.72],
    6.23,4.36,2.64,[[-8.67,2],[-6.53,0,1],[-4.32,2],[-1.71,2],
      [1.46,2],[4.51,0],[6.62,2],[8.91,2]],[[-6.1],[4.39]])
  chimney(f,.72,-3.12,7,1.21)
  cottage('swinbrook/pebble-east',[-22944.61,-5577.32,-22957.01,-5582.11],
    5.74,4.49,2.56,[[-4.72,2],[-1.14,0,1],[1.99,2],[4.91,1]])
  cottage('swinbrook/dairy',[-22981.4,-5622.81,-22981.49,-5614.62],6.68,3.86,2.93,
    [[-2.67,2],[-.31,0],[2.32,2]],[[1.53]],true)
  shed('swinbrook/church-lane',[-23050.57,-5624.6,-23041.2,-5622.17],4.17,3.19,2.12)
  cottage('swinbrook/hillside',[-23025.19,-5616.08,-23037.71,-5618.7],5.23,4.61,2.71,
    [[-4.96,2],[-2.18,0,1],[.71,2],[4.06,2]],[[2.73]])
  shed('swinbrook/hillside-return',[-23031.09,-5605.42,-23029.46,-5611.42],5.88,2.93,2.05)
  shed('swinbrook/garden-store',[-23048,-5595.21,-23044,-5594.37],2.77,2.48,1.42)
  // The narrow field path passes the east end of the post office.
  dryWall([[-22963.8,-5590.43],[-22970,-5585],[-22982,-5565],[-23001,-5543]],.97)
  fieldWall([[-22982,-5609],[-22990,-5590],[-23007,-5543],[-22998,-5539]],.85)
  fieldWall([[-22910,-5657],[-22918,-5643],[-22925,-5636]],.72)
  dryWall([[-23054,-5618.76],[-23060,-5595],[-23037,-5590],[-23017,-5596],[-23012,-5614]],1.13)
  dryWall([[-23011,-5614],[-23002,-5612],[-22984,-5609]],.96)
  parcel([[-23054,-5616],[-23013,-5611],[-23017,-5597],[-23037,-5590],[-23060,-5596]],lawn)
  path([[-22978,-5610],[-22986,-5602],[-22988,-5592]],1.36)
  cobbles()
  for(const p of [[-23041,-5595,4.18],[-23021,-5603,4.4],[-23028,-5597,4.12],
    [-22993,-5568,4.3],[-22986,-5578,4.73]])gardenTree(s,...p)
  broadleaf(s,-23007,-5597,8.65)
  tree(s,-22975,-5555,6.8)
}
