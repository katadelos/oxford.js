import {placed,retain} from '../core/placement.js'
import {facingDepth} from '../core/facade.js'
import {building} from '../architecture/building.js'
import {material,reliefColour} from '../architecture/materials.js'
import {face,pi,sides,slate,gradedSill} from '../architecture/range.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {pipeSocket,pipeShoe,eavesGutter} from '../architecture/roofs/eavesIron.js'
import {sweep,revolve} from '../architecture/geometry/surfaces.js'
import {ivy} from '../landscape/shoots.js'
import {cornerLamp} from './lincolnTurlOriel.js'
import {mouldings} from '../architecture/nearby.js'
import {gableFace} from '../architecture/gable.js'
import {historicDoor} from '../architecture/craft/historicDoor.js'
import {coveredWay,oakEntry,rebus,angel} from './lincolnChapelPassage.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {chapelLight,stairLight,chamberWindow} from './lincolnChapelLights.js'
import {groundSection} from '../architecture/circulation/groundSection.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {roofStack,dormer} from '../architecture/roofs/assembly.js'
import {bed,surround} from '../landscape/cover.js'

const stone='#c7b28e',bath='#d6c59f',trim='#e1cfad',edge='#a58c69'
const wall=material('ashlar',stone)
const period=1905
const source='OS 25-inch plan. Henry Minn POX0104364, POX0104365, POX0104368 c.1900. POX0141812 Sept 1908. '+
  'Andrew Clark, Lincoln (1898) IV–V. RCHME Oxford (1939), Lincoln College. NHLE 1046701.'
const inferred='Levels and stained glass colours approximate. Garden arch depth, rear openings and roof junctions inferred.'
const pitch=rise=>({kind:'pitched',rise,cover:slate})

function entry(f,spec){
  const {x,width}=spec,sill=gradedSill(f,x,width+.36,.12,.351)
  // Keep neighbouring stair heads on the same course as the court falls.
  if(spec.kind==='panelled')oakEntry(f,{...spec,sill})
  else historicDoor(f,{head:'segmental',rise:.28,trim,...spec,sill,height:spec.height-sill})
  const step=groundSection({x,z:-.07,run:.536,count:1,halfWidth:width/2+.183})
  step.masonry(f,sill,sill-.12,{base:sill-.61,wall,stone:edge})
}

const waterTable=profile(-.025,-.036,.0006).projection(.134).drip(.023,.009).projection(.035)
  .fillet(.014).ovolo(.017,.019).fillet(.023).projection(-.007).fillet(.004)
  .projection(.007).fillet(.022).weather(.184,.048).points
function courses(f,mitres=[0,0],to=f.w/2){
  f.moulding({y:0,mitres,to,colour:wall,profile:[[-.013,-.86],[.149,-.86],[.149,.504],[-.013,.504]]})
  f.moulding({y:.528,mitres,to,colour:trim,profile:[[-.019,-.026],[.174,-.026],[.19,-.016],
    [.19,.019],[.154,.058],[.154,.074],[.205,.074],[.205,.09],[.198,.094],[.198,.1],
    [.205,.1],[.205,.135],[.115,.18],[-.019,.18]]})
}

function parapet(order,f,h,n){
  order.battlement(f,{from:[-f.w/2,h],to:[f.w/2,h],count:n,low:.627,high:1.174,fraction:.584,trim})
  f.moulding({y:h-.073,colour:trim,range:1300,profile:waterTable})
}

// A collar at the change of fall and ears pinned back to the wall.
// Stand the descending barrel clear of the string and kick it round
// the plinth rather than passing through the projecting lip.
function hopper(f,x,y){
  const p=retain(f,'rainwater'),iron=material('iron','#454545')
  const foot=gradedSill(f,x,.27,.17,.393)
  downpipe(p,{radius:.045,path:[[x,y,.187],[x,y-.26,.187],[x,y-.417,.25],[x,.92,.25],
    [x,.779,.295],[x,foot,.295]]})
  for(const h of [y-.438,.758,foot+.079])pipeSocket(p,x,h,h>.8?.25:.295,.045,iron)
  pipeShoe(p,x,foot,.295,.045,iron)
}

function chapel(m,order){
  const west=11.385,east=30,mid=(east+west)/2,depth=7.62,eaves=8.12,rise=3.86
  const s=face(m,mid,62.38),width=east-west,dress=material('ashlar',bath)
  const b=building(s,{id:'lincoln/chapel',period,source,inferred,width,depth,eaves,wall:dress,roof:pitch(rise)})
  const garden=b.elevation('front',s,{base:-1,skin:true})
  const quad=b.elevation('rear',face(s,0,-depth,pi),{base:-1,skin:true,wall})
  const plane=face(s,width/2,-depth/2,pi/2)
  gableFace(plane,{base:-1,width:depth,eaves,rise,wall:dress})
  const end=b.elevation('east',plane,{base:-1,width:depth,top:eaves+rise})
  s.box(-facingDepth/2,(eaves-1)/2,-depth/2,width-facingDepth,eaves+1,depth-2*facingDepth,dress)
  s.block(0,-depth/2,width,depth)

  for(const [f,k] of [[garden,1],[quad,-1]]){
    for(const [i,x] of [13.68,18.35,23.02,27.69].entries())
      chapelLight(order,f,k*(x-mid),['west','mid-west','mid-east','east'][i])
    parapet(order,f,eaves,14)
    courses(f,k===1?[0,1]:[1,0])
    for(const u of [-2,-1,0,1,2]){
      const span=Math.abs(u)===2?.796:1.592
      const x=u*(Math.abs(u)===2?4.455:4.67)
      course(f,material('ashlar',trim),[[x-span/2,6.218,0],[x+span/2,6.218,0]],waterTable)
    }
  }
  for(const x of [16.015,20.685,25.355])hopper(quad,mid-x,7.972)
  // Clark V identifies the renewed buttresses of 1886. Follow the
  // wide base up to the paired offsets visible in POX0141812.
  const axes=[-8.985,-4.677,0,4.662,8.978]
  order.buttresses(garden,{axes,base:-.92,stages:[
    {top:.76,width:.672,depth:1.05},{top:3.23,width:.57,depth:.928},
    {top:5.753,width:.57,depth:.711},{top:7.02,width:.548,depth:.486},
    {top:7.57,width:.435,depth:.446,weather:.078}]})
  const cap=retain(garden,'buttress-heads')
  for(const x of axes){
    cap.gable(x,7.565,.206,.533,.357,.587,trim,pi/2)
    for(const k of sides)cap.beam(x+k*.319,7.561,.479,x,7.956,.479,.081,bath)
    // The small pointed finials in POX0141812 rise from the gable,
    // not from the coping. Collar section and returns are inferred.
    revolve(cap,material('ashlar',trim),[[7.836,.064],[7.937,.067],[7.949,.079],
      [7.973,.079],[7.989,.058],[8.012,.052],[8.033,.074],[8.049,.073],
      [8.065,.047],[8.158,.023],[8.176,.008]],{x,z:.334,steps:8,faceted:true,caps:true})
    for(const y of [3.279,3.483]){
      const d=y>3.3?.71:.723
      course(cap,wall,[[x-.285,y,.035],[x-.285,y,d],[x+.285,y,d],[x+.285,y,.035]],
        [[-.008,-.04],[.027,-.04],[.04,-.029],[.04,-.003],[.034,.001],
          [.034,.005],[.042,.005],[.042,.025],[-.008,.063]])
    }
  }
  const door=mid-13.68
  entry(quad,{id:'chapel-entry',x:door,width:1.621,height:2.58,kind:'panelled',chapel:true})

  // POX0104368, west to east. Six principal lights, each splitting in
  // two at the head. The biblical scenes occupy two registers of glass.
  chapelLight(order,end,0,'van-linge',true)
  courses(end,[1,1])
  // Return the raking coping across the east shoulder, under the cross.
  sweep(end,material('ashlar',trim),[[-depth/2,eaves+.042,0],[0,eaves+rise+.042,0],[depth/2,eaves+.042,0]],
    [[.128,-.267],[.128,.116],[.093,.135],[.02,.135],[.016,.129],[.01,.129],
      [.007,.135],[-.026,.135],[-.078,.063],[-.078,-.247]],{up:[0,0,1],closed:true,caps:true,range:1200})
  const cross=retain(end,'east-cross')
  cross.box(0,12.483,.04,.093,.954,.11,edge)
  cross.box(0,12.685,.04,.593,.106,.11,edge)

  // The door west of the chapel leads all the way to the Garden.
  const gate=face(m,10.15,54.76,pi)
  gate.w=2.47
  const bridge=building(gate,{id:'lincoln/garden-passage',period,source,inferred,width:gate.w,
    depth,eaves,wall,roof:pitch(rise)})
  const north=bridge.elevation('front',gate,{base:-1,skin:true})
  const south=bridge.elevation('garden',face(gate,0,-depth,pi),{base:-1,skin:true})
  coveredWay(gate,north,south,{depth,eaves,small:true})
  for(const f of [north,south]){
    parapet(order,f,eaves,2)
    courses(f)
  }
  room(order,north,'room',0,5.063,1)
  stairLight(order,south,'room',0,5.063,.791,1.668)
  roofPlanes(m,{wings:[{x:(8.915+east)/2,z:58.57,width:east-8.915,depth,y:eaves,rise}],
    thickness:.094,colour:slate})
}
// POX0104365, checked against POX0423116 (1987–89) for the narrow
// lights and door positions, not the altered parapet. Keep six dormers
// and the exposed chimneys above the crenels in Minn's plate. The
// western doorway and centre arch interrupt different rows of sashes.
function frontQuad(order,north,mid){
  const positions=[10.19,12.854,15.304,18.61,22.12,25.57,28.37]
  for(const [i,u] of positions.entries()){
    const x=mid-u
    const sash=(id,y,h)=>chamberWindow(order,north,id,x,y,1,1.222,h,true)
    if(i===1){
      entry(north,{id:'lower-1',x,width:1.284,height:2.658,kind:'panelled'})
      stairLight(order,north,'upper-1',x,5.434,.582,1.39)
    }else{
      sash('upper-'+i,5.48,2.202)
      if(i!==3)sash('lower-'+i,2.036,2.048)
    }
  }
  stairLight(order,north,'west-head',mid-8.215,5.434,.546,1.39)
  chamberWindow(order,north,'west-foot',mid-8.215,2.01,1,.546,1.415)
  for(const [id,y] of [['lower-stair',1.997],['upper-stair',5.439]])
    chamberWindow(order,north,id,mid-16.636,y,1,.423,1.379)
  for(const u of [9.087,11.625,14.13])angel(north,mid-u)
  for(const u of [20.516,23.854])rebus(north,mid-u)
  // Minn shows a projecting lamp just west of the arch, amongst
  // the climbers. Assume the bracket section used on the Turl.
  cornerLamp(north,mid-16.324)
  ivy(north,[[-1.962,2.39,.082,.253,2.169],[-3.249,3.49,.085,1.393,.211]])
}

// Clark IV, photographed from the chapel. The large square Wesley
// window sits directly over the opening. Small back windows below
// and two sashes towards the Lodgings. The vine climbs at the east
// jamb and spreads sideways under the middle string. Widths inferred.
function wesley(order,f,mid){
  // The five upper openings fall in pairs either side of the central
  // sash. The tall stair light below the second sash has a sill.
  for(const [i,u,w] of [[0,10.919,.937],[1,13.165,.886],[3,18.61,1.655],
    [4,23.054,1.237],[5,25.539,1.237]])
    chamberWindow(order,f,'upper-'+i,u-mid,5.403,1,w,i===3?2.031:2.22,true)
  for(const [id,u,h] of [['lower-0',10.305,1.548],['stair',12.967,2.231],['lower-2',15.937,1.623]])
    chamberWindow(order,f,id,u-mid,1.12+h/2,1,.666,h)
  const pair=24.429-mid
  for(const [i,k] of sides.entries())
    chamberWindow(order,f,'lower-'+(i+4),pair+k*.336,2.01,1,.61,1.656,false,false)
  order.label(f,{x:pair,spring:2.918,width:1.484,drop:.203,stops:false})
  // The restored Beckington panel is at the Lodgings end.
  rebus(f,27.809-mid)
  cornerLamp(f,20.544-mid)
  hopper(f,9.388-mid,7.207)
  const stem=retain(f,'vine')
  const wood=material('wood','#52422c')
  const branch=[[2.061,-.17,.226],[1.941,.568,.24],[1.819,.806,.16],
    [1.92,1.726,.112],[1.786,2.392,.146],[1.944,3.229,.181],[2.608,3.364,.156],[3.643,3.416,.124]]
  for(const [i,[x,y,z]] of branch.entries())
    if(i)stem.beam(...branch[i-1],x,y,z,.072-i*.007,wood)
  ivy(f,[[1.931,1.774,.084,.168,1.532],[2.726,3.107,.071,.722,.562],
    [1.246,3.467,.067,1.33,.223],[-5.08,.929,.113,3.012,.334],[-4.329,1.834,.064,.389,.894],
    [3.911,1.104,.087,1.277,.394],[6.737,1.034,.07,1.331,.32]])
}

function attic(f,spec){
  const cut=dormer(f,spec)
  const {x,y,z,opening,lift,rise}=spec,a=opening/2
  const g=face(f,x,z),t=y+lift,c=material('paint','#bdae90'),lead=material('lead','#817f78')
  // A tucked lead apron, rolled just above the exposed slate.
  sweep(g,lead,[[-a-.056,y,0],[a+.056,y,0]],
    [[-.042,.067],[.025,.067],[.025,.012],[.161,-.124*spec.pitch],[.169,-.14*spec.pitch],
      [.158,-.15*spec.pitch],[.149,-.139*spec.pitch],[.155,-.131*spec.pitch],[.02,.009],
      [.02,.062],[-.042,.062]],{closed:true,caps:true})
  sweep(g,c,[[-a,t-.037,.16],[0,t+rise-.037,.16],[a,t-.037,.16]],
    [[-.027,-.036],[.031,-.036],[.031,.016],[.022,.024],[.008,.024],
      [.007,.018],[.003,.018],[.002,.024],[-.024,.024]],{up:[0,0,1],closed:true,caps:true})
  return cut
}

function chambers(m,order){
  const mid=18.65,eaves=7.32,depth=6.18,rise=3.26
  const s=face(m,mid,34.63),width=22.7
  const model=building(s,{id:'lincoln/middle',period,source,inferred,width,depth,eaves,wall,roof:pitch(rise)})
  const south=model.elevation('front',s,{base:-1,skin:true})
  const north=model.elevation('rear',face(s,0,-depth,pi),{base:-1,skin:true})
  const axis=18.61-mid
  coveredWay(s,south,north,{axis,depth,eaves})
  const cuts=[]
  for(const [f,k] of [[north,-1],[south,1]]){
    courses(f)
    parapet(order,f,eaves,16)
    f.moulding({y:3.75,colour:trim,profile:waterTable})
    if(k<0)frontQuad(order,north,mid)
    else wesley(order,south,mid)
    for(const a of [10.42,13.86,17.16,20.92,24.12,27.669]){
      const cut=attic(f,{x:k*(a-mid),z:-.956,y:eaves+.956*rise*2/depth,
        pitch:rise*2/depth,opening:1.641,headRise:0,lift:1.299,rise:.697})
      cuts.push({...cut,plan:cut.plan.map(([x,z])=>[k*x,k===1?z:-depth-z])})
    }
  }
  for(const x of [11.97,18.974,26.106]){
    cuts.push(roofStack(retain(s,'middle-stack'),{x:x-mid,z:-depth/2,width:.996,depth:.844,flues:2,base:eaves+.48,
      shoulder:eaves+1.48,sill:eaves+3.51,top:eaves+4.47,pots:false}))
  }
  roofPlanes(s,{wings:[{z:-depth/2,width,depth,y:eaves,rise}],openings:cuts,colour:slate,thickness:.094})
  for(const k of sides)s.gable(k*(width/2-.111),eaves,-depth/2,.222,rise,depth,wall)
}

function room(order,f,id,x,y,n){
  chamberWindow(order,f,id,x,y,n,n*.689+.137,y<3?1.589:1.87)
}

// The OS shows the back stepping in by nearly five metres short of
// the chapel. Keep the court line continuous across this change.
function eastRange(m,order){
  const start=28.45,end=54.76,step=42.86,mid=(start+end)/2,eaves=7.43
  const s=face(m,30,mid,-pi/2),width=end-start,depth=9.6
  const outline=[[30,start],[39.6,start],[39.6,step],[35,step],[35,end],[30,end]].map(p=>m.survey(...p))
  const b=building(s,{id:'lincoln/chapel-east',period,source,inferred,width,depth,eaves,wall,outline,roof:pitch(3.38)})
  const court=b.elevation('front',s,{base:-1,skin:true})
  const cheek=b.elevation('return',face(m,37.3,step),{width:4.6,base:-1,skin:true})
  const south=b.elevation('south',face(m,32.5,end),{width:5,base:-1,skin:true})
  // RCHME records an original pair in the south end. The height and
  // the return on the north wing are deduced from the yard storeys.
  room(order,south,'pair',0,5.458,2)
  room(order,cheek,'return-upper',0,5.418,2)
  let first
  for(const [a,c,d] of [[start,step,depth],[step,end,5]]){
    const z=(a+c)/2
    m.box(30+d/2,(eaves-1)/2,z-facingDepth/2,d-2*facingDepth,eaves+1,c-a-facingDepth,wall)
    if(a===start)m.box(32.5,(eaves-1)/2,step-facingDepth/2,5-2*facingDepth,eaves+1,facingDepth,wall)
    m.block(30+d/2,z,d,c-a)
    const back=b.elevation(a===start?'service':'yard',face(m,30+d,z,pi/2),{width:c-a,base:-1,skin:true})
    if(a===step){
      const belt=perimeter([south,back,cheek,{face:first,to:(start+step)/2-34.83}],{closed:false})
      belt.moulding({y:3.75,colour:trim,profile:waterTable})
      belt.moulding({y:.547,colour:wall,profile:waterTable})
      hopper(back,1.634,eaves-.302)
      eavesGutter(back,c-a,eaves-.036,.052)
      entry(back,{id:'yard-door',x:3.969,width:1.144,height:2.326,kind:'boarded'})
      for(const [i,x] of [-3.862,-.177,3.764].entries()){
        room(order,back,'upper-'+i,x,5.458,2)
        if(i!==2)room(order,back,'lower-'+i,x,1.963,i+1)
      }
    }else{
      first=back
      for(const [i,u] of [36.823,40.258].entries()){
        room(order,back,'service-upper-'+i,z-u,5.363,i+2)
        room(order,back,'service-low-'+i,z-u,2.146,1)
      }
      eavesGutter(back,step-34.83,eaves-.036,.052,z-(step+34.83)/2)
    }
  }
  courses(court,[0,0],width/2-.248)
  court.moulding({y:3.699,colour:trim,profile:[[-.01,0],[.156,0],[.12,.11],[-.01,.135]]})
  // The narrow doorway, pair and stair at the corner in Clark IV
  // precede the refacing. Farther along use NGS 47195 (02) and the
  // east corner in Lincoln JCR 3.jpg. Read from the north stair to the
  // chapel. Stair heads and two shared four-light groups interrupt the
  // spacing. The 1905 casements and widths before refacing are inferred.
  const stations=[[0,35.478,-1,2],[1,37.483,2,2],[3,39.751,-1,2],
    [4,42.94,4,4],[5,45.987,1,1],[6,48.069,-1,1],[7,50.693,4,4],[8,53.695,-1,2]]
  for(const [i,z,n,p] of stations){
    const x=z-mid
    const light=(id,y,count,h)=>chamberWindow(order,court,id,x,y,count,count*.478+.14,h)
    if(n<0){
      entry(court,{id:i===0?'lower-0':'stair-'+i,x,width:i===0?.988:1.104,height:2.277,head:'pointed',rise:.254,hardware:'strap',trim})
      if(i!==0)light('landing-'+i,3.34,1,.664)
    }else light('lower-'+i,2.106,n,1.793)
    light('upper-'+i,5.759,p,1.655)
  }
  const openings=[]
  for(const z of [35.924,38.239,40.695,43.172,45.665,48.141,50.705,53.32]){
    const cut=attic(court,{x:z-mid,z:-.93,y:eaves+.93,pitch:1,opening:1.648,lift:1.242,headRise:0,rise:.789})
    openings.push({...cut,plan:cut.plan.map(([u,v])=>[30-v,mid+u])})
  }
  for(const z of [34.891,39.739,46.849,52.125])openings.push(roofStack(retain(m,'east-stack'),{
    x:33.38,z,yaw:-pi/2,width:.917,depth:.667,flues:2,
    base:eaves+.27,shoulder:eaves+1.54,sill:eaves+3.514,top:eaves+4.21,pots:false}))
  roofPlanes(m,{wings:[
    {x:32.5,z:mid,y:eaves,width,depth:5,offset:-.88,yaw:-pi/2,rise:3.38},
    {x:37.3,z:(start+step)/2,y:eaves,width:step-start,depth:4.6,yaw:-pi/2,rise:2.66}],
    openings,colour:slate,thickness:.093})
  for(const z of [start,step])m.gable(37.3,eaves,z+(z===start?.094:-.094),.188,2.66,4.6,wall,pi/2)
  for(const z of [start,end]){
    mouldings(m,1600)(reliefColour(wall),[30,eaves,z],[33.38,eaves+3.38,z],[35,eaves,z])
  }
  eavesGutter(court,end-34.63,eaves-.036,.052,(34.63+end)/2-mid)
  for(const z of [41.337,49.216])hopper(court,z-mid,eaves-.334)
}
export function lincolnChapel(s){
  const m=placed(s.level(465,179),442.15,166.33,.288,0)
  const order=gothicOrder(m,{stone,trim,edge})
  chapel(m,order)
  chambers(m,order)
  eastRange(m,order)
  const court=placed(s,442.15,166.33,.288,0)
  court.footprint(19.4575,44.695,21.085,20.13)
  // Clark IV shows the unbroken darker centre and a light perimeter.
  // Choose compacted gravel in 1905. The photograph does not establish
  // the surface or give a laying date for the present grass.
  bed(court,19.4575,44.695,21.085,20.13,{colour:'#c6b698',height:0,priority:0})
  bed(court,19.4575,44.695,15.72,15.16,{colour:'#a39377',height:0,priority:1})
  bed(court,10.15,58.57,1.62,7.62,surround)
  bed(court,18.61,31.54,2.66,6.18,surround)
  order.finish()
}
