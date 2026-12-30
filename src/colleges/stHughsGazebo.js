import {retain} from '../core/placement.js'
import {facingDepth} from '../core/facade.js'
import {building} from '../architecture/building.js'
import {face,gradedSill,groundLevel} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {sweep} from '../architecture/geometry/surfaces.js'
import {stockSection} from '../architecture/geometry/stock.js'
import {gaugedHead} from '../architecture/masonry/gaugedHead.js'
import {roofPlanes,roofWing} from '../architecture/roofs/roofPlanes.js'
import {fallPipe} from '../architecture/roofs/eavesIron.js'

const width=3.76,depth=2.55,eaves=2.64
const joinery=material('paint','#d7ceb5'),boards=material('paint','#635947')
const iron=material('iron','#3d4140'),lead=material('lead','#686c72')
const step=stockSection('hughs/yard-step',[
  [-.5,-.5],[.41,-.5],[.41,.105],[.473,.11],[.5,.17],[.5,.394],[.475,.433],[-.5,.5]
])
const head=gaugedHead('hughs/flat-arch',11,t=>[[.407*t,-.5],[.5*t,.5]])
const clip=stockSection('hughs/gutter-iron',[
  [-.5,.5],[-.441,.5],[-.441,.14],[-.37,-.147],[-.219,-.33],
  [.04,-.42],[.273,-.36],[.43,-.125],[.45,.23],[.5,.23],[.484,-.15],
  [.315,-.416],[.04,-.5],[-.26,-.394],[-.435,-.18],[-.5,.121]
])(iron)

// Near enough to look under the first course from the path. Half-bond
// the slates and intersect each course with both hips. The end pitches
// finish at a point while the long sides meet on a short level ridge.
function slateCourses(g,wing){
  const draw=mouldings(g,380),gauge=.178
  const slates=['#484d54','#4c5055','#46494e'].map(c=>reliefColour(c,'cutSlate'))
  const cleft=reliefColour('#34383c','cutSlate')
  for(const [a,b,c,d=c] of roofWing(wing)){
    const span=Math.hypot(a[0]-b[0],a[2]-b[2])
    const cut=(span-Math.hypot(c[0]-d[0],c[2]-d[2]))/2
    const run=Math.sqrt((a[0]-d[0])**2+(a[2]-d[2])**2-cut**2)
    const count=Math.round(Math.hypot(run,wing.rise)/gauge)
    const along=(v,s,t)=>v+(s-v)*t
    const point=(u,t,h)=>{
      const l=t*cut,r=span-l
      const k=l===r?.5:Math.max(0,Math.min(1,(u-l)/(r-l)))
      return [0,1,2].map(i=>along(along(a[i],d[i],t),along(b[i],c[i],t),k)+(i===1?h:0))
    }
    const pitch=span/Math.round(span/.214)
    for(let i=0;i<count;i++){
      const t=i/count,T=(i+1)/count
      for(let j=0;j*pitch<span+pitch/2;j++){
        const u=(j-(i%2)*.5)*pitch+.002,v=u+pitch-.004
        if(u>=span-t*cut||v<=t*cut)continue
        const l=point(u,t,.006),r=point(v,t,.006),h=point(u,T,.001)
        const slate=slates[(j+i*2)%3]
        if(u>=span-T*cut||v<=T*cut||span-2*T*cut<.001)draw(slate,l,r,h)
        else draw(slate,l,r,point(v,T,.001),h)
        draw(cleft,l,point(u,t,0),point(v,t,0),r)
      }
    }
  }
}

// W&W p26, dark eaves and steep hipped roof above one narrow sash.
// The note on p31 specifies slate. Pitch, ridge length, cast gutter,
// brackets and single outlet at the yard corner are inferred.
function roof(g){
  const wing={width:width+.43,depth:depth+.43,z:-depth/2,y:eaves,rise:1.91,hip:1.8}
  roofPlanes(g,{wings:[wing],colour:material('cutSlate','#33373d'),thickness:.048,
    lining:boards,flashing:lead})
  slateCourses(g,wing)
  const path=[[-width/2,0],[width/2,0],[width/2,-depth],[-width/2,-depth]]
  const run=(paint,section)=>sweep(g,paint,path.map(([x,z])=>[x,eaves,z]),section,
    {closed:true,loop:true,range:640})
  // Planted fascia with a quirk on its lower edge and a return up
  // under the boarding. The slate tails oversail the mouth by 37 mm.
  run(boards,[[-.015,-.112],[.137,-.112],[.137,-.157],[.141,-.161],
    [.17,-.161],[.174,-.157],[.174,-.146],[.169,-.143],[.169,-.14],
    [.174,-.14],[.174,.012],[-.015,.252]])
  run(iron,[[.178,-.056],[.178,-.08],[.185,-.103],[.207,-.124],[.23,-.129],
    [.253,-.124],[.275,-.103],[.282,-.08],[.282,-.056],[.291,-.056],[.294,-.066],
    [.288,-.071],[.288,-.08],[.281,-.106],[.256,-.129],[.23,-.135],[.204,-.129],
    [.179,-.106],[.172,-.08],[.172,-.056]])
  for(const [i,[x,z]] of path.entries()){
    const [u,v]=path[(i+1)%4],length=Math.hypot(x-u,z-v)
    const e=retain(face(g,(x+u)/2,(z+v)/2,i*Math.PI/2),'gazebo-eaves')
    const n=Math.ceil(length/.65)
    for(let j=0;j<n;j++){
      const station=(j+.5)*length/n-length/2
      e.box(station,eaves-.091,.229,.026,.105,.133,clip)
      e.cyl(station,eaves-.151,.176,.006,.006,.006,iron,8,0,Math.PI/2)
    }
  }
  const x=width/2-.174
  fallPipe(g,x,eaves-.056,groundLevel(g,x),.23,.106)
}

// The position behind the street hedge follows the late C19 plate.
// Neither Codd plan shows this building. Keep the unseen ends blind.
// House-side access, paired fixed lights, one store and brick heads inferred.
export function outbuilding(p,{wall,stone},source){
  const g=face(p,8.6,-7.44)
  const hut=building(g,{id:'st-hughs/gazebo',period:1903,source,width,depth,eaves,
    base:-.6,wall,inferred:'Footprint, roof pitch, yard opening schedule and finishes'})
  g.block(0,-depth/2,width,depth)
  g.box(0,1.02,-depth/2,width-.42,3.24,depth-.8,material('render','#504739'))
  const f=hut.elevation('front',g,{skin:true})
  const sill=gradedSill(f,0,1.07,.142)
  const rubbed=material('brick','#a17b55'),station=g.survey(0,-depth/2)
  function arch(f,x,y,span){
    f.box(x,y+.077,-.049,span+.28,.154,.133,head(rubbed))
  }
  f.door({id:'yard',width:.88,height:2.02,sill,kind:'boarded',trim:boards,paint:'#514c3d',z:-.08})
  arch(f,0,sill+2.02+.096,.88)
  f.box(0,sill-.146,.113,1.117,.25,.311,step(stone))
  for(const side of [-1,1]){
    const x=side*1.13
    f.opening({id:side<0?'left':'right',kind:'fixed',x,y:1.54,width:.65,height:.94,
      lights:2,rows:2,sill:stone,trim:joinery,chamber:{station,shift:x,use:'store'}})
    arch(f,x,2.01,.65)
    hut.elevation(side<0?'west':'east',face(g,side*width/2,-depth/2,side*Math.PI/2),
      {width:depth-2*facingDepth,skin:true})
  }
  const street=hut.elevation('street',face(g,0,-depth,Math.PI),{skin:true})
  street.opening({id:'sash',kind:'sash',x:0,y:1.67,width:.82,height:1.39,
    lights:1,rows:2,sill:stone,trim:joinery,chamber:{station,use:'store'}})
  arch(street,0,2.365,.82)
  // Keep the door clear of the water table, including its hinge side.
  const a=width/2
  sweep(g,rubbed,[[.56,0],[a,0],[a,-depth],[-a,-depth],[-a,0],[-.56,0]]
    .map(([x,z])=>[x,0,z]),[[-.01,-.32],[.036,-.32],[.036,.177],[.031,.183],
      [.031,.187],[.037,.187],[.037,.212],[.004,.241],[-.01,.241]],
    {closed:true,caps:true,range:380})
  roof(g)
}
