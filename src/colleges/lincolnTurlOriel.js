import {retain,placed} from '../core/placement.js'
import {facetedBay,cantedPlan} from '../architecture/masonry/facetedBay.js'
import {face,pi,sides} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {glazedLight} from '../architecture/windows/lights.js'
import {battlement} from '../architecture/gothic/orders.js'
import {cuspedHead,roundel} from '../architecture/gothic/tracery.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {loft,revolve} from '../architecture/geometry/surfaces.js'
import {crocket,rosette} from '../architecture/ornament/relief.js'
import {bracket,ironBar} from '../architecture/craft/wrought.js'

const tone='#d4c19c',wall=material('ashlar',tone),stone=reliefColour(wall)
const edge=reliefColour('#e1cfaf','ashlar'),shade=reliefColour('#af9672','ashlar')
const drip=profile(-.024,-.074,.0006).projection(.066).ovolo(.022,.024).fillet(.008)
  .projection(.013).drip(.015,.007).projection(.021).fillet(.029)
  .weather(.006,.005).fillet(.006).projection(.006).fillet(.013).weather(.137,.052).points

// POX0079680 shows the blind apron. KstbmZSW15RydeSuyumo7Q, June
// 2022, gives the foils, their stops at the shafts and the small
// undercut at the weathering. The backing is continuous dressed stone.
function apron(f,step){
  const a=step/2-.016,b=2.784,t=3.266,y=(t+b)/2
  const draw=mouldings(f,550),{plane,bevel}=stoneTrace(draw)
  const outside=[[-a,b],[-a,t],[a,t],[a,b]],d=Math.min(a-.031,.208)
  const hole=roundel(0,y,d,4),throat=insetContour(hole,.021)
  const outer=roundel(0,y,d+.011),ring=outer.map(([u,v])=>[u*(d+.024)/(d+.011),y+(v-y)*(d+.024)/(d+.011)])
  bevel(stone,outside,.024,outside,-.006)
  plane(shade,.024,outside,[outer])
  bevel(edge,ring,.032,outer,.062)
  bevel(stone,ring,.024,ring,.032)
  plane(stone,.062,outer,[hole])
  bevel(edge,hole,.062,throat,.034)
  bevel(shade,throat,.034,throat,.012)
  plane(stone,.012,throat)
  for(const k of sides)f.box(k*(a-.008),y,.043,.025,t-b,.052,edge)
}

// On the lower transom each small trefoil is a separate cut. The top
// pair share a single pierced eye under a much taller hood. POX0119089,
// POX0070126 and the same return. Pane colour and lower rail inferred.
function pair(f,id,sill,w,h,stage){
  const g=placed(f,0,0,0,sill),trace=stoneTrace(mouldings(g,920))
  const r=w/4-.042,rise=stage===0?.266:stage===1?.335:.386
  const top=h-(stage===0?.048:stage===1?.182:.299),spring=top-rise
  const outer=[[-w/2,0],[-w/2,h],[w/2,h],[w/2,0]],holes=[]
  f.opening({id,x:0,y:sill+h/2,width:w,height:h,kind:'tracery',lights:2,rise,bars:0},()=>{
    function lens(path,narrow=false){
      holes.push(path)
      let a=path,z=.026
      const shape=narrow?[[.009,.012],[.015,-.026],[.016,-.047]]:
        [[.012,.013],[.018,.011],[.02,.005],[.032,-.011],[.042,-.046],[.044,-.055]]
      for(const [d,v] of shape){
        const b=insetContour(path,d)
        trace.bevel(v<0?stone:edge,a,z,b,v)
        a=b;z=v
      }
      const inner=insetContour(path,narrow?.018:.048)
      trace.bevel(shade,a,z,inner,-.112)
      trace.bevel(edge,inner,-.112,inner,-.118)
      glazedLight(g,inner,-.118,{glass:'#728180',device:'clear',
        grid:narrow?null:{columns:[],rows:[.495],gauge:.018}},920)
    }
    for(const k of sides){
      const x=k*w/4
      lens([[x-r,.048],...cuspedHead(x,spring,r,rise,3),[x+r,.048]])
      if(stage===1)for(const j of sides){
        const a=Math.min(.084,r*.28)
        lens(roundel(x+j*r*.64,h-.122,a,3,-pi/2),true)
      }
    }
    if(stage===2){
      lens(roundel(0,h-.226,.151,3,pi/2),true)
      for(const k of sides)lens([[k*(w*.5-.052),h-.055],[k*w*.335,h-.055],
        [k*w*.419,h-.147],[k*(w*.5-.052),h-.231]],true)
    }
    trace.plane(stone,.026,outer,holes)
    trace.bevel(stone,outer,.026,outer,-.036)
  })
  course(g,edge,[[-w/2,0,0],[w/2,0,0]],drip)
}

function shaft(f,x,z,yaw){
  const g=face(f,x,z,yaw)
  const levels=[[2.68,.083],[2.747,.083],[2.777,.066],[3.194,.066],
    [3.207,.081],[3.225,.081],[3.225,.073],[3.235,.073],[3.24,.096],
    [3.265,.096],[3.32,.065],[3.396,.056],[5.061,.056],[5.104,.08],
    [5.132,.08],[5.143,.068],[5.168,.056],[6.484,.056],[6.51,.077],[6.543,.077]]
  revolve(g,edge,levels,{steps:8,faceted:true,caps:true})
  // A single corner standard, visible from both faces. Thin crockets
  // grow out of its fillets, stopping under the gargoyle bed.
  revolve(g,stone,[[6.54,.057],[6.586,.068],[7.083,.031],[7.122,.05],
    [7.14,.053],[7.19,.024],[7.219,.014]],{steps:8,faceted:true,caps:true})
  const buds=[]
  for(const k of sides)for(let j=0;j<6;j++)
    buds.push({x:k*(.054-j*.005),y:6.538+j*.088,yaw:k*pi/2})
  repeatRelief(g,buds,p=>crocket(p,{size:.093,colour:edge,range:85}))
  rosette(g,{y:7.223,z:.129,size:.166,petals:5,colour:shade})
}

// The upper quatrefoils are through holes in the coping. The slim
// gallery below them is open too. Seat all the little shafts on the
// mitred ledge. Counts follow the end and return in POX0064486.
function parapet(f,n){
  const y=7.286,head=7.814,w=f.w,step=w/n
  const deck=face(f,0,.071)
  const trace=stoneTrace(mouldings(deck,810)),holes=[]
  for(let i=0;i<n;i++){
    const x=(i+.5)*step-w/2,r=step/2-.031
    holes.push([[x-r,y+.017],...cuspedHead(x,head-.16,r,.132),[x+r,y+.017]])
  }
  const plate=[[-w/2,y],[-w/2,head],[w/2,head],[w/2,y]]
  for(const z of [0,-.132])trace.plane(stone,z,plate,holes)
  for(const hole of holes){
    const a=insetContour(hole,.012)
    trace.bevel(edge,hole,0,a,-.025)
    trace.bevel(stone,a,-.025,a,-.108)
    trace.bevel(edge,a,-.108,hole,-.132)
  }
  for(let i=1;i<n;i++)revolve(deck,edge,[[y,.031],[y+.035,.031],[y+.047,.021],
    [head-.173,.021],[head-.15,.034],[head-.121,.034]],{steps:8,x:i*step-w/2,caps:true})
  battlement(deck,{from:[-w/2,head],to:[w/2,head],count:n/2,low:.286,high:.418,
    depth:.132,pierced:true,stone:tone,trim:'#e2cfa8'})
}

export function turlOriel(model,end,f){
  // Vk8hFOVoxpB1Fjno0YqZSQ (June 2022) catches a further pair through
  // the leaves, below the apron. Only their heads can be seen. The low
  // sill, cant, underside and bearing are inferred behind the garden wall.
  pair(f,'under-oriel',.785,1.274,1.498,0)
  const width=3.616,frontWidth=1.862,projection=.97,base=2.698,top=7.286
  const plan=cantedPlan({width,frontWidth,projection})
  f.part('oriel',{kind:'bay',x:0,y:(base+top)/2,width,height:top-base,frontWidth,projection})
  const bay=facetedBay(model,end,{plan,id:'garden-oriel-front',base,top,wall,
    faces:[{id:'garden-oriel-left'},{},{id:'garden-oriel-right'}],support:{strips:[
      [[2.389,.832,.092],[2.411,.839,.105],[2.442,.848,.143]],
      [[2.448,.849,.212]],[[2.463,.861,.251],[2.494,.879,.326],[2.516,.913,.455],
        [2.531,.946,.613],[2.54,.985,.893]],[[2.555,.994,.961],[2.568,1,1]],
      [[2.593,1,1]],[[2.612,.996,.986]],[[2.631,1,1],[base,1,1]]
    ]}})
  for(const [i,b] of bay.leaves.entries()){
    const w=b.w-.145
    for(const k of sides)apron(face(b,k*w/4,0),w/2)
    pair(b,'tier-1-light-1',3.369,w,1.727,1)
    pair(b,'tier-2-light-1',5.184,w,1.91,2)
    parapet(b,i===1?6:4)
  }
  const rail=bay.rail(0,.042)
  for(const [i,[x,,z]] of rail.entries()){
    const k=i<2?-1:1
    shaft(end,x,z,k*(i===0||i===3?.835:.423))
  }
  for(const y of [2.687,3.306,5.138,7.219,7.812])bay.band(y,tone,drip)
  for(const k of sides)course(end,stone,[[k<0?-f.w/2:width/2,2.687,0],[k<0?-width/2:f.w/2,2.687,0]],drip)
}

// POX0064486, POX0119089. Returning ironwork projects from the last
// pier. A square light hangs from the free end, just above head height.
export function cornerLamp(f,x){
  const g=retain(placed(f,x,.046,-pi/2,2.667),'corner-lamp')
  const black=material('iron','#39362f')
  bracket(g,{width:.965,height:.76})
  const p=face(g,.957,0)
  const ring=(y,r)=>sides.flatMap(k=>[[k*r,y,k*r],[k*r,y,-k*r]])
  const bottom=ring(.305,.135),rim=ring(.728,.197)
  p.cyl(0,.517,0,.197*Math.SQRT2,.135*Math.SQRT2,.423,{gas:'#f0d5a5'},4,0,0,pi/4)
  for(let i=0;i<4;i++)ironBar(p,[bottom[i],rim[i]],{colour:black,up:[1,0,0]})
  loft(p,black,[ring(.269,.146),ring(.313,.151)],{smooth:false,caps:true})
  loft(p,black,[ring(.728,.213),ring(.766,.213),ring(.89,.038)],{smooth:false,caps:true})
  revolve(p,black,[[.89,.029],[.929,.053],[.97,.041],[1.023,.011]],{steps:10,caps:true})
}
