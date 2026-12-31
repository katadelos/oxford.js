import {Color} from 'three'
import {gableFace} from '../architecture/gable.js'
import {cap} from '../architecture/geometry/surfaces.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {run,face,pi,sides} from '../architecture/range.js'
import {profile} from '../architecture/geometry/moulding.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {divide} from '../architecture/geometry/settingOut.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {spire} from '../architecture/roofs/crowns.js'
import {section,archPath} from '../architecture/profiles.js'
import {gothicOrder,gothicProfiles} from '../architecture/gothic/orders.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'

// All Souls, 1901. NLS OS 25-inch outer arrises, EA 1 m DSM/DTM.
// Taunt, Picture Oxon POX0066466, 11 May 1897: library dial, stepped
// buttresses, pinnacle shafts and plain pointed glazing. All Souls
// College DJI_0290 and _7RV0536_0: nave roof, return bays and dial.
// Commons Front Quad of All Souls College June 2023: five panel windows
// and small east doorway. Radcliffe Square Street View, Aug 2018 and
// Aug 2024: seven-light west window, Venetian centre and west labels.
// ASC, The Hall (asc.ox.ac.uk/about/buildings/hall) locates the Hall
// beyond the chapel on its axis. Four south lights are an estimate.
const source='OS 25-inch, EA DSM, All Souls College The Hall. POX0066466 (1897), All Souls College DJI_0290 and _7RV0536_0, Commons Front Quad of All Souls College June 2023, Street View Radcliffe Square 2018/2024'
const stone='#cbb695',trim='#dbc9a9',edge='#9e8c74',lead='#747275',iron='#49413a'
const wall=material('ashlar',stone),dress=material('ashlar',trim),glass=material('glass','#3e454a')
const c=new Color(trim),base=-1.65,top=12.06
const label=gothicProfiles.perpendicular
function sweep(f,path,sectionPoints=label,colour=c){
  const draw=mouldings(f,520)
  section(path,sectionPoints,(...p)=>draw(colour,...p))
}

// The smaller heads above the two tall registers divide each light
// in two. Their upper limits come from the same arch as the jambs.
function panelHead(lights,spring){
  const bud={rise:.164,cusps:3}
  const split={tiers:[{...bud,head:spring+.912,rail:.079},bud]}
  return {lights:Array.from({length:lights},(_,i)=>{
    // Across the large west head a further rank of cusps divides
    // the ten central panels. The end lights die into the haunches.
    const panel=lights===7&&i>0&&i<6?split:bud
    return {tiers:[
      {head:spring*.55,rise:.312,cusps:3},
      {head:spring+.064,rise:.429,cusps:3,arch:.31,rail:.097},
      {lights:[i?panel:{},i<lights-1?panel:{}],mullion:.079}
    ]}
  })}
}

function windowBay(order,f,id,x,{lights=1,width=2.77,sill=4.46,head=11.61,rise=1.14,design}={}){
  const height=head-sill,spring=head-rise
  if(lights>1)order.window(f,{id,x,sill,width,height,rise,glass,bars:design?0:1,design:design??panelHead(lights,spring-sill)})
  else f.opening({id,x,y:sill+height/2,kind:'pointed',lights,width,height,rise,
    glass,trim:dress,sill:dress,bars:0,rows:21})
  order.label(f,{x,spring,width:width+.088,rise:rise+.059})
  f.box(x,sill-.124,.047,width+.37,.192,.337,edge)
  if(lights===1){
    // The library's iron glazing is finer than the stone mullions.
    const r=width/2-.076,path=archPath(0,spring,r,rise-.053,true,18)
    for(const u of divide(-r,r,6).slice(1,-1)){
      const j=path.findIndex(([v])=>v>=u)
      const [a,b]=path[j-1],[p,q]=path[j],h=b+(q-b)*(u-a)/(p-a)-sill
      f.box(x+u,sill+h/2,-.096,.032,h,.036,iron)
    }
    for(const y of divide(sill,spring,12).slice(1,-1))f.box(x,y,-.094,r*2,.029,.042,iron)
  }
}

function buttresses(order,f,axes,exposed=true){
  const d=exposed?1.14:.298
  return order.buttresses(f,{axes,base,collision:exposed,pinnacle:{z:.161},stages:[
    {top:.93,width:.782,depth:d},{top:7.55,width:.663,depth:d*.9},
    {top:11.74,width:.587,depth:d*.69,weather:exposed?.767:.18},
    {top:top,width:.53,depth:.384,weather:.114,stone:dress}
  ]})
}

function entrance(f,x,small=false){
  const w=small?1.16:2.09,h=small?2.05:2.83,r=w/2+.093,rise=small?.42:1.104
  f.door({id:'door',x,width:w,height:h,sill:.125,paint:'#503c2e',paired:!small,trim})
  const arch=archPath(x,h+.13,r,rise,true)
  stoneTrace(mouldings(f,500)).plane(new Color('#594331'),.08,arch)
  sweep(f,[[x-r,.077],...arch,[x+r,.077]])
  if(small)sweep(f,[[x-r-.2,h+.196],[x-r-.2,h+.9],[x+r+.2,h+.9],[x+r+.2,h+.196]])
  f.box(x,.066,.211,w+.55,.132,.594,edge)
}

function sundial(f){
  const y=13.33
  f.part('sundial',{kind:'sundial',x:0,y,z:.43,width:3.55,height:3.54})
  f.box(0,y-.202,.055,3.33,3.126,.48,wall)
  for(const [z,r,d,col] of [[.32,1.851,.346,edge],[.506,1.694,.114,trim],[.582,1.452,.08,'#aa9273'],[.645,1.279,.053,'#e1ceb0']])
    f.cyl(0,y,z,r,r,d,col,56,0,pi/2)
  for(let i=-7;i<=7;i++){
    const a=i*.239
    f.beam(0,y+.68,.687,1.24*Math.sin(a),y-1.24*Math.cos(a),.713,.032,{ornament:iron})
    f.box(1.363*Math.sin(a),y-1.363*Math.cos(a),.68,.069,.145,.094,{ornament:iron},0,a)
  }
  f.beam(0,y+.68,.69,0,y-.1,1.61,.076,iron)
  f.beam(0,y-.58,.69,0,y-.1,1.61,.056,iron)
  f.gable(0,14.68,.035,.337,.964,3.698,wall,pi/2)
  sweep(f,[[-1.86,14.68],[0,15.65],[1.86,14.68]],label.map(([d,z])=>[d,z+.217]))
}

// The Codrington centre light carries a round arch between narrower
// cusped lights, all within the same pointed reveal.
function venetian(){
  const side={weight:1,tiers:[
    {head:6.11,rise:.786,cusps:3,arch:.632},
    {lights:[{},{}],mullion:.09}
  ]}
  return {mullion:.166,lights:[side,{weight:1.94,tiers:[
    {head:7.14,arch:1.317,round:true},
    {lights:[{rise:.21},{rise:.27},{rise:.21}],mullion:.085}
  ]},side]}
}
function westFront(order,f,chapel){
  const half=f.w/2
  for(const k of sides){
    const x=k*(half-3.38)
    windowBay(order,f,'aisle-'+k,x,{lights:chapel?3:1,width:chapel?2.74:3.01,head:11.12})
    order.battlement(f,{from:[k<0?-half:4.13,top],to:[k<0?-4.13:half,top],count:4})
  }
  windowBay(order,f,'great-window',0,{lights:chapel?7:3,width:chapel?6.04:5.76,head:12.61,
    rise:2.35,design:chapel?undefined:venetian()})
  const peak=chapel?14.36:14.13
  // The central bay carries a raking crenellated parapet above both aisles.
  const triangle=[[-4.13,top],[0,peak],[4.13,top]]
  f.gable(0,top,-.347,.367,peak-top,8.26,wall,pi/2)
  sweep(f,triangle)
  for(let i=1;i<triangle.length;i++)order.battlement(f,{from:triangle[i-1],to:triangle[i],count:3})
  const turret=chapel?-1:1,x=turret*(half-.553)
  const axes=[-4.13,4.13,-turret*(half-.244)]
  for(const u of axes)f.box(u,8.21,.112,.464,7.81,.385,dress)
  for(const x of axes)order.pinnacle(f,{x,y:top,z:.085})
  order.pinnacle(f,{x:0,y:peak+.21,z:.014,sides:8})
  f.cyl(x,9.72,-.407,.983,.983,11.31,wall,8,0,0,pi/8)
  f.cyl(x,4.019,-.407,1.026,.609,.558,trim,8,0,0,pi/8)
  for(const y of [7.67,12,15.3])f.cyl(x,y,-.407,1.06,1.06,.2,edge,8,0,0,pi/8)
  for(let i=0;i<8;i++){
    const u=face(f,x,-.407,i*pi/4)
    u.box(0,14.064,.912,.176,.916,.031,{inset:'#312e28'})
  }
  spire(face(f,x,-.407),{y:15.39,height:2.84,radius:1.06,sides:8,crockets:5})
}

function courtyard(order,f,chapel){
  const count=chapel?9:11
  const axes=divide(-f.w/2,f.w/2,count)
  for(let i=0;i<count;i++){
    const x=(axes[i]+axes[i+1])/2
    const panel=chapel&&i>=5
    windowBay(order,f,'bay-'+(i+1),x,{lights:panel?3:1,width:chapel?3.016:2.722,
      head:11.54,rise:panel?1.31:1.097,sill:i===(count>>1)?4.64:4.409})
    if(i===(count>>1))entrance(f,x)
  }
  if(!chapel)sundial(f)
  return buttresses(order,f,axes.slice(1,-1))
}

function ranges(chapel){
  const f=chapel?run(677.59,168.66,635.43,181.12):run(621.37,130.94,663.66,118.22)
  const depth=chapel?10.36:12.45,r=f.w/2
  // OS and Earth 640,118: the library runs past the last visible bay
  // to the back of the dormitory. Keep the dial on the courtyard axis.
  const extension=chapel?0:7.76
  const [a,b]=f.survey(0,0),s=Math.sin(f.yaw),c=Math.cos(f.yaw)
  const local=(u,v)=>[(u-a)*c-(v-b)*s,(u-a)*s+(v-b)*c]
  const [p,q]=chapel?[local(624.48,177.55),local(629.18,198.98)]:[local(606.8,117.24),local(613.75,137.95)]
  const plan=chapel?[[-r,0],[r,0],[r,p[1]],p,q,[r,q[1]],[r,-depth],[-r,-depth]]
    :[[-r,0],[r,0],[r+extension,0],[r+extension,-depth],[-r,-depth],[-r,p[1]],p,q,[-r,q[1]]]
  const ids=chapel?['quad','inner-return','screen','west','south','outer-return','rear','east']
    :['quad','dormitory','east','rear','outer-return','north','west','screen','inner-return']
  const model=building(f,{id:'all-souls/'+(chapel?'chapel':'codrington'),width:f.w,depth,eaves:top,base,wall,source,
    period:1901,outline:plan.map(v=>f.survey(...v)),inferred:'Hall and concealed rear lights, buttress sections, tracery, crockets, roof slopes and sundial detail.'})
  f.footprintPolygon(plan)
  f.obstacle(extension/2,-depth/2,f.w+extension,depth)
  // The two gables skew in opposite directions. A rectangular
  // extension to the mean line blocks the pavement at the north
  // corner of the chapel. Bed the outer strip on the gable itself.
  const w=Math.min(Math.abs(p[0]),Math.abs(q[0]))-r,x=(chapel?1:-1)*(r+w/2)
  f.obstacle(x,(p[1]+q[1])/2,w,Math.abs(p[1]-q[1]))
  cap(mouldings(f,1500),new Color(lead),plan.map(([u,v])=>[u,top-.01,v]))
  const order=gothicOrder(f,{stone:wall,trim:dress,edge,style:'perpendicular'})
  const panels=plan.map(([u,v],i)=>{
    const [U,V]=plan[(i+1)%plan.length],width=Math.hypot(U-u,V-v)
    const g=face(f,(u+U)/2,(v+V)/2,Math.atan2(v-V,U-u))
    const west=ids[i]==='west',h=west?(chapel?14.36:14.13):top
    if(west)gableFace(g,{width,base,eaves:top,rise:h-top,wall,rakeRun:4.13})
    const e=model.elevation(ids[i],g,{width,skin:!west,top:h})
    e.box(0,(base+top)/2,-.236,width,top-base,.152,wall)
    return e
  })
  const faces=Object.fromEntries(ids.map((id,i)=>[id,panels[i]]))
  const taper=Math.abs(q[0]-p[0])
  faces.west.obstacle(0,-taper/2,faces.west.w,taper)
  const around=courtyard(order,faces.quad,chapel)
  const rear=faces.rear
  const start=chapel?(rear.survey(0,0)[0]-639.75)/c:-rear.w/2,end=chapel?start-19.4/c:rear.w/2,n=chapel?5:13
  const axes=divide(start,end,n)
  for(let i=0;i<n;i++){
    const x=(axes[i]+axes[i+1])/2
    windowBay(order,rear,'bay-'+(i+1),x,{width:chapel?2.747:2.663,lights:chapel?3:1})
    if(chapel&&i===4)entrance(rear,x+.373,true)
  }
  // Four plain Hall bays east of the Front Quad staircase.
  const hall=chapel?divide(end+5.74,r,4):[]
  for(let i=1;i<hall.length;i++)
    windowBay(order,rear,'hall-'+i,(hall[i-1]+hall[i])/2,{width:2.653,sill:4.32,head:11.59})
  if(chapel)for(const x of [start+.069,axes[4]+.52])
    downpipe(rear,{path:[[x,11.535,.186],[x,4.272,.186],[x,4.12,.269],[x,.16,.269]]})
  const backs=buttresses(order,rear,[...axes.slice(1,-1),...hall.slice(0,-1)],false)
  westFront(order,faces.west,chapel)
  for(const id of ['inner-return','outer-return']){
    const side=faces[id]
    windowBay(order,side,'return',0,{width:2.341,lights:chapel?3:1,head:11.1})
  }
  const returns=[faces.screen,faces.south??faces.north]
  if(!chapel)returns.push(faces.east)
  for(const side of returns){
    for(const k of sides)windowBay(order,side,'return-'+k,k*side.w*.216,
      {lights:chapel?3:1,width:2.43,head:11.14})
    buttresses(order,side,[0],false)
  }
  for(const e of panels)if(e!==faces.west)
    order.battlement(e,{from:[-e.w/2,top],to:[e.w/2,top],count:Math.round(e.w/1.58)})
  order.finish()
  const belt=perimeter(panels),foot=perimeter(panels.map(e=>({face:e,around:e===faces.quad?around:e===rear?backs:[]})))
  foot.moulding({y:.48,profile:profile(-.023).projection(.157).fillet(.256).weather(.13,.061).points,colour:edge})
  foot.moulding({y:1.12,profile:profile(-.023).projection(.168).ovolo(.036,.05).fillet(.103).weather(.17,.052).points,colour:trim})
  belt.moulding({y:4.07,profile:profile(-.023).projection(.169).fillet(.154).weather(.16,.06).points,colour:edge})
  belt.moulding({y:11.881,profile:profile(-.023).projection(.132).ovolo(.076,.092).fillet(.127).weather(.18,.05).points,colour:edge})
  roofPlanes(f,{colour:lead,thickness:.126,wings:[
    {x:((chapel?1:-1)*(w-1.05)+extension)*.5,z:-depth/2,y:top,width:f.w+w+extension-1.47,depth:depth-.58,rise:chapel?2.02:1.92,hip:2.72},
    {x,z:(p[1]+q[1])/2,y:top,width:Math.abs(p[1]-q[1])-.56,depth:w-1.95,yaw:pi/2,rise:1.16,hip:1.641}
  ]})
}
export function allSoulsChapel(){
  ranges(false)
  ranges(true)
}
