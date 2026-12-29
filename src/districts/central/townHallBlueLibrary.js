import {placed,retain} from '../../core/placement.js'
import {landing,run,start,doorX,flightWidth,projection,rise,count,treads,bedRise,footDepth} from '../../survey/townHallSteps.js'
import {face,pi,sides,groundLevel} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {archPath} from '../../architecture/profiles.js'
import {cubicPath} from '../../architecture/geometry/curves.js'
import {sweep,revolve,loft,samples} from '../../architecture/geometry/surfaces.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {eavesGutter} from '../../architecture/roofs/eavesIron.js'
import {mouldings} from '../../architecture/nearby.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {glazedLight} from '../../architecture/windows/lights.js'
import {panel} from '../../architecture/craft/oak.js'
import {scroll,rosette} from '../../architecture/ornament/relief.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {ironBar,scroll as curl} from '../../architecture/craft/wrought.js'
import {ash,dress,stone,bed,iron,lead,slates,drip,ledge,lights,band,archivolt,rect} from './townHallBlueMasonry.js'

// Former Public Library, December 1895 (Oxford Inscriptions, Central,
// library). The doors face west across the top step. The next three
// little openings look south, beneath the brackets of the upper room.
// Surviving joinery used for the leaf pattern. Colours are conjectural.
const oak=material('wood','#78472c'),bronze=material('brass','#665037')
const base=-2.12
function doors(f,sill){
  const w=1.829,rail=sill+1.817,h=sill+2.806
  f.aperture({width:w,base:sill,top:h})
  f.part('library-door',{kind:'entrance',x:0,y:(sill+h)/2,width:w,height:h-sill,sill,depth:-.083,paired:true})
  for(const k of sides){
    for(const j of [0,1])for(const [a,b] of [[0,.51],[.51,1.43],[1.43,1.817]]){
      panel(placed(f,k*(.5+j)*w/4,-.083,0,sill+a),{width:w/4-.003,height:b-a,colour:oak})
    }
    const leaf=face(f,k*w/4,0),half=w/4,r=half-.075
    const crest=samples(18,v=>[-r+2*r*v,h-.241-.091*k*Math.sin((v-.5)*pi)])
    const hole=[[-r,rail+.071],...crest,[r,rail+.071]],inner=insetContour(hole,.021)
    const trace=stoneTrace(mouldings(leaf,640))
    trace.plane(oak,-.059,rect(0,half*2,rail,h),[hole])
    trace.bevel(oak,hole,-.059,inner,-.086)
    glazedLight(leaf,inner,-.086,{glass:'#605849',grid:{columns:[.28,.72],rows:[.55],gauge:.012}},640)
    band(leaf,crest,[[0,-.063],[0,-.024],[.014,-.009],[.033,-.009],[.044,-.022],[.063,-.022],[.07,-.06]],oak)
    for(const [u,v] of crest)leaf.box(u,v+.068,-.029,.023,.04,.034,oak)
    for(const j of [-1,0,1]){
      const x=j*.212,y=h-.376-k*j*.051
      curl(leaf,{x,y,z:-.077,radius:.068,width:.011,depth:.012,hand:k,to:[x-.078*k,y-.116,-.077]})
    }
    f.box(k*.111,sill+1.237,.004,.173,.316,.037,bronze)
    for(const j of sides){
      f.box(k*.122,sill+1.228+j*.132,.027,.251,.051,.021,bronze)
      f.ball(k*.204,sill+1.228+j*.132,.043,.017,.017,.013,iron)
    }
    ironBar(f,samples(14,u=>[k*.111,sill+1.11+.216*u,.039+.111*Math.sin(pi*u)]),
      {up:[1,0,0],width:.026,depth:.032,colour:bronze})
    for(const y of [sill+.223,sill+1.286,sill+2.497]){
      f.cyl(k*(w/2-.019),y,-.029,.017,.017,.144,bronze,10)
      f.box(k*(w/2-.072),y,-.05,.107,.064,.016,bronze)
    }
  }
  band(f,[[-w/2,sill],[-w/2,h],[w/2,h],[w/2,sill]],archivolt)
  ledge(f,0,h+.426,2.252,.008)
  f.box(0,h+.249,.053,1.488,.231,.13,dress)
  inscription(f,{text:'PUBLIC LIBRARY',y:h+.193,z:.119,height:.113,advance:.874,colour:bed})
  for(const k of sides){
    f.box(k*.76,h+.245,.109,.08,.263,.08,bed)
    f.box(k*.685,h+.864,.061,.101,.713,.129,dress)
    scroll(f,{x:k*.843,y:h+.653,z:.034,size:.266,colour:dress,angle:k*pi/2})
    f.cyl(k*.859,h+.865,.073,.014,.067,.297,dress,8)
  }
  const words=['STUDIES SERVE FOR','DELIGHT, FOR ORNAMENT,','AND FOR ABILITIES']
  f.box(0,h+.84,.046,1.307,.637,.101,dress)
  for(const [i,text] of words.entries()){
    inscription(f,{text,y:h+.978-.167*i,z:.097,height:.061,colour:'#8f7451',
      advance:.883,glyphs:{',':[[[3,1],[3,0],[2,-1.6]]]}})
  }
  ledge(f,0,h+1.176,1.536)
  band(f,archPath(0,h+1.191,.549,.377,false),archivolt)
  rosette(f,{x:0,y:h+1.38,z:.047,size:.381,petals:7,colour:bed})
}

// Close the returning parapet over the landing and sweep down to the
// square newel. At the open end three widening treads fan round it.
function flight(f){
  const foot=groundLevel(f,start,footDepth)+bedRise,top=foot+count*rise
  const g=retain(f,'library-flight')
  for(const tread of treads){
    const {back:b,depth:z}=tread,height=foot+tread.height
    const edge=samples(14,t=>[tread.nose(z*t),z*t])
    const plan=[...edge,[b,z],[b,0]]
    loft(f,bed,[base,height-.062].map(y=>plan.map(([x,z])=>[x,y,z])),{smooth:false,caps:true})
    const nose=edge.map(([x,z])=>[x,height,z])
    sweep(f,dress,nose,[[0,-.062],[.024,-.062],[.032,-.053],[.032,-.012],[.019,0],[0,0]],
      {closed:true,caps:true})
    loft(f,dress,[height-.062,height].map(y=>plan.map(([x,z])=>[x,y,z])),{smooth:false,caps:true})
  }
  g.box((landing+doorX)/2,(base+top)/2,flightWidth/2,doorX-landing,top-base,flightWidth,ash)
  g.box(doorX-.078,top+.017,1.128,.181,.05,1.941,bed)
  const post=start+2*run/count
  const slope=cubicPath([post,foot+1.363],[[[post+.723,foot+1.448],[landing-.202,top+.634],[landing,top+.971]]])
  const line=[...slope,[doorX,top+.971]]
  const parapet=[[post,base],...line,[doorX,base]]
  loft(f,ash,[flightWidth,projection].map(z=>parapet.map(([x,y])=>[x,y,z])),{smooth:false,caps:true})
  sweep(f,bed,line.map(([x,y])=>[x,y,(projection+flightWidth)/2]),
    [[-.172,-.071],[.17,-.071],[.17,-.014],[.145,.018],[0,.047],[-.146,.018],[-.172,-.013]],{closed:true,caps:true})
  for(const x of [post,landing]){
    const y=x===post?foot+1.345:top+.914
    g.box(x,(base+y)/2,2.107,.341,y-base,.357,bed)
    for(const v of [foot+.521,foot+.936,y-.09])g.box(x,v,2.107,.347,.009,.363,ash)
    g.box(x,foot+.191,2.107,.381,.623,.389,bed)
    g.box(x,foot+.512,2.107,.391,.063,.401,dress)
    g.box(x,y,2.107,.411,.109,.401,dress)
  }
  const cap=[[1.378,.202],[1.413,.208],[1.434,.172],[1.523,.111],[1.549,.073],[1.567,.073]]
  loft(f,bed,cap.map(([dy,w])=>sides.flatMap(k=>sides.map(j=>[post+k*w,foot+dy,2.107+j*k*w]))),
    {smooth:false,caps:true})
  g.ball(post,foot+1.679,2.107,.13,.13,.13,bed)
  const hand=foot+.908
  // The grip passes outboard of both weathered water tables.
  ironBar(f,[[start+.121,hand,.228],[landing,top+.9,.228],[doorX-.291,top+.9,.228]],
    {width:.042,depth:.041,colour:iron})
  for(const x of [start+.14,post+.597,landing,doorX-.311]){
    const y=top+.9+Math.min(x-landing,0)*.647
    f.cyl(x,y-.086,.042,.05,.05,.067,iron,12,0,pi/2)
    ironBar(f,[[x,y-.086,.071],[x,y-.086,.208],[x,y-.064,.228],[x,y,.228]],
      {up:[1,0,0],width:.021,depth:.027,colour:iron})
  }
  f.part('flight',{kind:'steps',x:(start+doorX)/2,y:top/2,z:projection/2,width:doorX-start,
    depth:projection,height:top-foot,count})
  // The west-facing doors and the parapet close the landing, leaving
  // the approach over the fan clear from the corner of St Aldate's.
  f.footprint((start+doorX)/2,projection/2,doorX-start,projection)
  f.obstacle((post+doorX)/2,(flightWidth+projection)/2,doorX-post,projection-flightWidth)
  f.obstacle(post,2.107,.391,.401)
  return top
}

function porch(f){
  const sill=flight(f),w=f.w/2-doorX,x=(doorX+f.w/2)/2,d=projection,h=8.954
  f.block(x,d/2,w,d)
  f.box(x,(h+base)/2,(d-.16)/2,w-.32,h-base,d-.16,stone)
  const front=f.elevation('porch-south',face(f,x,d),{width:w,base,top:h,skin:true,wall:stone})
  const west=f.elevation('porch-west',face(f,doorX,d/2,-pi/2),{width:d,base,top:h,skin:true})
  const east=f.elevation('porch-east',face(f,f.w/2,d/2,pi/2),{width:d,base,top:h,skin:true,wall:stone})
  doors(west,sill+.042)
  for(const i of [-1,0,1])lights(front,'waved-'+i,i*.998,.644,1.673,3.687,1,{ogee:true})
  for(const plane of [front,west,east]){
    const width=plane.w
    for(const k of sides){
      if(plane===front)lights(plane,'pair-'+k,k*.825,1.405,6.901,8.626,2,{rail:7.962})
      const u=k*(width/2-.112)
      plane.box(u,7.747,.038,.178,1.958,.163,dress)
      for(const y of [6.828,8.668])plane.box(u,y,.079,.238,.147,.193,bed)
      scroll(plane,{x:u*.735,y:6.689,z:.058,angle:k*pi/2,size:.231,colour:ash})
    }
    if(plane!==front)lights(plane,'triplet',0,1.753,6.901,8.626,3,{rail:7.962})
    if(plane===front)plane.box(0,7.757,.052,.192,2.01,.191,dress)
    ledge(plane,0,6.84,width+.106)
    ledge(plane,0,8.807,width+.164)
    rosette(plane,{x:0,y:6.658,z:.041,size:.228,colour:dress})
    for(let j=0;j<6;j++)plane.box((j-2.5)*width/6,8.924,.093,.088,.119,.287,bed,0,0,.216)
    eavesGutter(plane,width+.39,8.955,.241)
  }
  roofPlanes(f,{wings:[{x,z:d/2-.131,width:w+.454,depth:d+.709,y:h,rise:1.437,hip:1.646}],
    colour:slates,thickness:.089})
}

function turret(f){
  // Lower work follows the chamfer, with the wider first floor carried
  // on a flared corbel. The top is open above the turned balusters.
  const x=-3.971,z=-1.069,g=face(f,x,z),r=1.662,a=pi/8
  function ring(profile,c){
    revolve(g,c,profile,{steps:8,start:-a,faceted:true,caps:true,range:1600})
  }
  const w=2*r*Math.sin(a)
  g.block(0,0,2.601,2.601)
  ring([[base,1.313],[4.589,1.313],[4.708,1.334],[4.746,1.421],[4.802,1.421],
    [4.843,1.372],[4.952,1.372],[5.019,1.432],[5.147,1.478],[5.253,1.573],
    [5.384,1.631],[5.661,r],[6.901,r],[6.901,1.437],[8.698,1.437],[8.698,r],[11.471,r]],ash)
  for(const [y,radius] of [[1.2,1.313],[1.92,1.313],[5.69,r],[6.822,r],[8.728,r],[11.287,r],[12.354,r]]){
    ring(drip.map(([u,v])=>[y+v,radius+u]),dress)
  }
  ring([[11.32,r],[11.472,r],[11.506,r+.094],[11.596,r+.094]],bed)
  for(let i=0;i<8;i++){
    const angle=i*pi/4,radial=face(g,0,0,angle)
    const p=face(radial,0,r*Math.cos(a))
    if(i===0||i===7||i===6){
      const wall=f.elevation('turret-'+i,p,{width:w,base:6.901,top:8.698,skin:true})
      lights(wall,'arched',0,w-.19,6.925,8.481,1,{round:.49})
      band(wall,archPath(0,7.967,.481,.523,false),archivolt)
      const collar=face(radial,0,1.328)
      collar.box(0,4.856,.048,.419,.392,.126,dress)
      for(const k of sides){
        scroll(collar,{x:k*.162,y:4.939,z:.112,size:.193,colour:bed,angle:k*pi/2})
        scroll(p,{x:k*.31,y:6.344,z:.032,size:.427,colour:bed,angle:k*pi/2})
      }
      rosette(p,{y:6.283,z:.026,size:.436,colour:dress})
    }
    const rail=retain(p,'turret-balusters')
    for(let j=-2;j<=2;j++){
      const u=j*.212
      revolve(p,dress,[[11.58,.077],[11.682,.077],[11.753,.046],[11.814,.057],
        [11.948,.087],[12.059,.071],[12.138,.038],[12.183,.044],[12.221,.079],[12.271,.079]],
        {x:u,z:-.01,steps:10,caps:true})
    }
    rail.box(w/2,12.472,-.052,.189,1.941,.209,ash)
    rail.box(w/2,12.384,-.041,.251,.252,.237,dress)
    rail.box(w/2,13.356,-.041,.239,.134,.243,dress)
    const path=archPath(0,13.284,w/2-.094,.427,false)
    band(p,path,[[0,-.169],[0,.027],[.032,.066],[.076,.066],[.099,.046],[.162,.046],[.183,-.157]])
    const spandrel=[[-w/2,13.284],...path,[w/2,13.284],[w/2,13.887],[-w/2,13.887]]
    loft(p,ash,[-.17,0].map(d=>spandrel.map(([u,v])=>[u,v,d])),{smooth:false,caps:true})
    for(let j=-3;j<=3;j++)rail.box(j*w/7,11.176,.069,.083,.084,.132,dress)
  }
  ring([[13.807,r],[13.879,r+.108],[13.967,r+.108],[14.022,r+.023]],bed)
  ring([[14.009,r+.044],[14.145,r+.022],[14.512,1.52],[14.829,1.245],[15.041,.886],
    [15.131,.512],[15.162,.375]],lead)
  for(let i=0;i<4;i++){
    const p=face(g,0,0,i*pi/2)
    scroll(p,{y:15.403,z:.203,size:.446,angle:pi/2,colour:dress})
  }
  g.cyl(0,15.41,0,.104,.129,.634,dress,12)
  g.ball(0,15.803,0,.184,.184,.184,bed)
}

// A curving scroll on each side of the attic rather than the straight
// coped gables further east. The three recessed heads share their piers.
function crown(f,eaves,rise,depth){
  const w=f.w/2,edge=cubicPath([w,eaves],[
    [[3.682,12.712],[3.41,13.977],[2.608,14.24]],
    [[2.617,15.148],[1.541,15.873],[1.035,15.945]],
    [[.512,16.053],[.672,16.798],[0,16.934]]])
  const run=[...edge.slice(0,-1).map(([x,y])=>[-x,y]),...edge.slice().reverse()]
  const outer=[[-w,11.28],...run,[w,11.28]]
  const trace=stoneTrace(mouldings(f,1600)),holes=[]
  for(const i of [-1,0,1]){
    const x=i*1.247,curve=archPath(x,12.897,.538,.502,false),hole=[[x-.538,11.984],...curve,[x+.538,11.984]]
    holes.push(hole)
    trace.bevel(dress,hole,0,hole,-.302)
    glazedLight(f,hole,-.302,{glass:'#6d7983',grid:{columns:[.25,.5,.75],rows:[.2,.4,.6,.8]}},900)
    band(f,curve,archivolt)
  }
  trace.plane(ash,0,outer,holes)
  trace.bevel(ash,outer,0,outer,-.331)
  trace.plane(bed,-.331,outer)
  band(f,run,[[-.1,-.307],[-.1,.069],[-.068,.069],[-.052,.107],[-.006,.107],[.026,.077],[.026,-.36]])
  for(let j=-1.5;j<=1.5;j++){
    const x=j*1.247
    f.cyl(x,12.453,.032,.093,.124,.984,dress,12)
    for(const y of [11.908,12.914])f.box(x,y,.096,.269,.145,.221,bed)
    f.ball(x,11.749,.046,.124,.109,.134,dress)
  }
  ledge(f,0,11.89,4.188)
  for(let i=-2;i<=2;i++){
    const x=i*.424
    f.box(x,14.406,.027,.396,.462,.124,bed)
    f.box(x,14.411,.102,.289,.353,.049,dress)
    f.box(x,14.76,.057,.234,.221,.189,dress)
  }
  ledge(f,0,15.008,2.671)
  for(const k of sides){
    f.box(k*.59,15.367,.052,.236,.796,.247,dress)
    scroll(f,{x:k*1.021,y:15.299,z:.046,size:.446,angle:k*pi/2,colour:dress})
  }
  rosette(f,{y:15.51,z:.056,size:.78,colour:bed})
  f.cyl(0,17.063,0,.089,.161,.431,dress,8)
  roofPlanes(f,{wings:[{y:eaves,z:-depth/2-.128,width:depth-.138,depth:2*w+.057,rise,yaw:pi/2}],
    colour:slates,thickness:.145})
  f.gable(0,eaves,-depth+.089,.188,rise,w*2,ash,pi/2)
}

export function library({f,eaves,rise,depth}){
  // End the core on the oblique St Aldate's cut at civic station 20.55.
  // The front skin alone is square with Blue Boar Street.
  const w=f.w/2,plan=[[-w,-.16],[w,-.16],[w,-5.036],[-5.391,-2.618]]
  loft(f,ash,[base,eaves].map(y=>plan.map(([x,z])=>[x,y,z])),{smooth:false,caps:true,range:1600})
  f.footprintPolygon(plan)
  f.obstacle(0,-1.33,f.w,2.66)
  f.obstacle(2.052,-3.355,5.493,1.873)
  turret(f)
  const u=-.788
  lights(f,'stairs',u,3.133,2.211,5.49,4,{rail:3.713,round:.295,library:true})
  for(const k of sides){
    f.box(u+k*1.569,4.455,.084,.151,.149,.198,bed)
    f.box(u+k*1.569,4.548,.112,.211,.049,.223,dress)
  }
  for(let i=0;i<29;i++){
    const a=(i+.5)*pi/29
    f.box(u+1.747*Math.cos(a),4.483+1.159*Math.sin(a),.062,.079,.083,.106,dress,0,a-pi/2)
  }
  for(const y of [1.2,1.92,6.1])ledge(f,-.616,y,3.872)
  lights(f,'upper',-.941,2.113,7.187,10.106,3,{rail:8.751,round:.182,hood:true})
  ledge(f,-.941,7.113,2.284)
  crown(f,eaves,rise,depth)
  porch(f)
}
