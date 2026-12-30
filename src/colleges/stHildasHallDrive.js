import {repeatColumn} from '../architecture/classical/orders.js'
import {course} from '../architecture/geometry/moulding.js'
import {stockSection} from '../architecture/geometry/stock.js'
import {sweep} from '../architecture/geometry/surfaces.js'
import {material} from '../architecture/materials.js'
import {archPath} from '../architecture/profiles.js'
import {gradedSill,sides} from '../architecture/range.js'
import {retain} from '../core/placement.js'
import {ashlar,light,timber} from '../districts/east/cowleyPlace.js'

const stone=material('ashlar',ashlar),dress=material('ashlar',light)
const lead=material('lead','#716f69'),paint=material('paint',timber)
const groundBed=-1.9,top=4.584,back=1.016,end=2.96,half=1.866
const shaft=1.494,radius=.202,slabHeight=.082
const doorWidth=1.811,doorHeight=2.465,fanHeight=.62

function tread(d){
  const h=slabHeight
  const slab=[[-d,-h],[.012,-h],[.016,-h+.006],[.023,-h+.006],
    [.027,-h],[.034,-h],[.038,-h+.005],[.038,-.022],[.034,-.013],[.028,-.009],
    [-.097,0],[-d,0]]
  return stockSection('cowley-house/slab-'+d,slab.map(([z,y])=>[(z+d)/(d+.038)-.5,y/h+.5]))(dress)
}

// The OS steps project to the head of the short path. Carry its axis
// up through the two leaves. Sizes of slabs, drip and tread count chosen
// for the measured fall, with a single full-width landing at the top.
function steps(f,ground,landing){
  const n=Math.max(3,Math.ceil((landing-ground)/.155)-1)
  const run=(end-back)/n,rise=(landing-ground)/(n+1),h=slabHeight
  const stair=tread(run),platform=tread(back)
  const apron=retain(f,'drive-steps')
  f.part('steps',{kind:'steps',x:0,y:(ground+landing)/2,z:end/2,width:2.22,height:landing-ground,depth:end})
  apron.box(0,(groundBed+landing-h)/2,back/2,2*half,landing-groundBed-h,back,stone)
  for(let j=0;j<=n;j++){
    const y=landing-j*rise,z=back+j*run,span=j?1.137:half+.027
    if(j)apron.box(0,(groundBed+y-h)/2,z-run/2,2.22,y-groundBed-h,run,stone)
    const d=j?run:back,count=j?2:3
    for(let i=0;i<count;i++){
      const x=span*(2*i/count-1)
      apron.box(x+span/count,y-h/2,z+(.038-d)/2,2*span/count-.004,h,d+.038,j?stair:platform)
    }
  }
  f.block(0,.509,3.732,1.018)
  f.block(0,1.985,2.22,1.95)
}

// No surviving east view located for 1900. Keep the earlier paired
// door and columns, with a restrained Tuscan order. The elliptical
// head belongs to the recessed fanlight behind the flat entablature.
function entrance(f,landing){
  const sill=landing+.025,r=doorWidth/2+.094
  f.door({id:'hall-door',width:doorWidth,height:doorHeight,sill,paired:true,
    paint:'#493325',trim:timber,fanlight:'round',fanHeight,z:-.086})
  const spring=sill+doorHeight+.096
  const surround=[[0,-.018],[0,.066],[.006,.072],[.033,.072],[.038,.068],[.042,.068],
    [.047,.076],[.064,.076],[.07,.081],[.087,.081],[.096,.093],
    [.101,.106],[.107,.109],[.12,.109],[.126,.103],[.126,-.023]]
  const path=[[-r,landing],...archPath(0,spring,r,.568,false,32),[r,landing]]
  sweep(f,stone,path.map(([x,y])=>[x,y,0]),surround.map(([v,z])=>[-v,z]),
    {closed:true,caps:true,up:[0,0,1]})
  for(const k of sides){
    const x=k*(r+.063)
    f.box(k*(r-.039),(spring+landing)/2,.004,.082,spring-landing,.038,paint)
    f.box(x,landing+.118,.053,.164,.236,.16,stone)
    course(f,dress,[[x-.087,spring,0],[x+.087,spring,0]],
      [[-.024,-.071],[.119,-.071],[.119,-.058],[.128,-.052],[.128,-.041],
        [.123,-.039],[.123,-.035],[.141,-.031],[.141,0],[-.024,0]])
  }
}

const board=stockSection('cowley-house/porch-lining',[
  [-.5,.5],[-.5,-.286],[-.476,-.5],[.476,-.5],[.5,-.286],[.5,.5]
])(paint)
function shelter(f){
  const span=1.813,depth=.982
  f.part('portico',{kind:'canopy',x:0,y:top+.219,z:.561,width:4.074,height:.438,depth:1.122})
  const bearing=retain(f,'portico')
  bearing.box(0,top+.177,depth/2,2*span,.354,depth,stone)
  // Bed the returned architrave on the abaci and run the same
  // section back to the brick. The lead folds over a throated nose.
  const edge=[[-span,top,0],[-span,top,depth],[span,top,depth],[span,top,0]]
  course(f,stone,edge,[[-.022,0],[.035,0],[.041,.006],[.041,.054],[.051,.054],
    [.051,.089],[.063,.094],[.063,.101],[.059,.101],[.059,.105],[.071,.111],
    [.071,.131],[.004,.131],[-.022,.131]])
  course(f,dress,edge,[[-.03,.224],[.022,.224],[.03,.236],[.052,.236],
    [.052,.242],[.046,.242],[.046,.248],[.068,.248],[.077,.267],[.097,.282],
    [.13,.288],[.153,.288],[.157,.296],[.167,.296],[.171,.288],[.193,.288],
    [.2,.295],[.2,.351],[.204,.355],[.204,.374],[-.03,.374]])
  const ceiling=top-.023
  for(let j=0;j<4;j++)bearing.box(0,ceiling+.012,(j+.5)*.184,2.35,.024,.184,board)
  course(f,paint,[[-1.167,ceiling,0],[-1.167,ceiling,.736],[1.167,ceiling,.736],[1.167,ceiling,0]],
    [[-.017,0],[-.017,-.009],[-.013,-.013],[.005,-.013],[.018,-.018],
      [.028,-.032],[.039,-.032],[.039,.024],[-.017,.024]])
  // Fall to the front. Divide the boarding into narrow lead bays,
  // lap the edge over the cornice, and tuck the back into the chase.
  const w=span+.224,d=depth+.222
  course(f,lead,[[-w,top,0],[w,top,0]],[
    [-.036,.354],[d,.354],[d,.332],[d+.006,.332],[d+.006,.38],
    [.018,.441],[.018,.54],[-.024,.54],[-.024,.528],[.009,.524],[.009,.432],[-.036,.432]])
  for(let j=-2;j<=2;j++){
    const x=j*.805
    sweep(f,lead,[[x,top+.438,.013],[x,top+.378,d]],
      [[-.029,0],[-.019,.006],[-.016,.027],[-.009,.035],[.009,.035],[.016,.027],[.019,.006],[.029,0]],
      {caps:true})
  }
}

export function portico(f){
  const ground=gradedSill(f,0,2.22,0,end)
  const landing=Math.max(1.14,ground+.165)
  steps(f,ground,landing)
  entrance(f,landing)
  repeatColumn(f,sides.map(k=>({x:k*shaft,z:.673})),{
    y:landing,height:top-landing,radius,order:'tuscan',colour:ashlar,trim:light,
    ratio:.848,entasis:.018,drums:3,joint:.004})
  shelter(f)
}
