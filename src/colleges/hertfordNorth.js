import {Color} from 'three'
import {site} from '../core/site.js'
import {face,wall,sides,pi} from '../architecture/range.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {stoneLight} from '../architecture/stoneRange.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {mouldings} from '../architecture/nearby.js'
import {registerWindow} from '../architecture/windows/registers.js'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {arcBays} from '../architecture/masonry/bayRange.js'
import {openingContour,piercedOrder,glassFaces} from '../architecture/masonry/deepOpening.js'
import {through} from '../architecture/geometry/sketch.js'
import {profile} from '../architecture/geometry/moulding.js'
import {loft,revolve} from '../architecture/geometry/surfaces.js'
import {rosette} from '../architecture/ornament/relief.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {pediment} from '../architecture/classical/portico.js'
import {roofPlanes,roofFootprint} from '../architecture/roofs/roofPlanes.js'
import {roofSkeleton} from '../architecture/roofs/roofSkeleton.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {parcel,surround,lawn} from '../landscape/cover.js'

// January 1914. Hertford College Magazine 1997–98 p.65 plate 1 (E. J.
// Jenkins album, before the bridge) gives the oriel faces, attic register,
// chimney groups and corner lantern. Oxford History, Broad Street east,
// Hertford College, Phase I: No. 28 only. Insall 2021 p.10 fig.9 (1915)
// shows the link, roof and paired gables. Nos. 29–30 are still shops.
// 25-inch OS, EA DSM–DTM and Earth at 597,29 and 609,24 for bearings.
const ash=material('ashlar','#cdb894'),trim='#decca9',buff='#e6d5b4',bed='#b29a77'
const tint=new Color(trim),paint=new Color(ash.tint),oak='#523727',slate='#686560'
const lead=new Color('#717172'),brick=material('brick','#914c3b')
const eaves=10.34,base=-1.12,levels=[1.87,5.29,8.65]
const belt=profile(-.02).projection(.168).fillet(.051).ovolo(.057,.067).fillet(.088).weather(.17,.051).points
const crown=profile(-.02).projection(.137).fillet(.056).cavetto(.067,.088)
  .projection(.082).fillet(.124).weather(.188,.066).points
const record={period:1914,wall:ash,eaves,base,
  source:'OS 25-inch, EA DSM. Hertford College Magazine 1997–98 p.65, plate 1. Oxford History, Broad Street, Phase I. Insall 2021 fig.9.',
  inferred:'Attic cants, courtyard lights, rear stacks, paving, internal gate positions.'}

function light(f,id,x,y,n=2,{h=1.807,w=n*.637,fine=false}={}){
  if(fine){
    registerWindow(f,{id,x,base:y-h/2,width:w,groups:[n],glass:'#576369',
      rows:[{head:y+.157*h,grid:{columns:[.333,.667],rows:[.2,.4,.6,.8]}},
        {head:y+h/2,grid:{columns:[.333,.667],rows:[.333,.667]}}],
      profiles:{surround:[[-.096,-.08],[-.096,.009],[-.073,.028],[-.031,.028],[-.019,.011],[-.019,0]],
        rebate:[[.017,.038,'pale'],[.051,.009,'bed'],[.063,-.032,'pale']]},
      colours:{pale:trim,bed,deep:'#897357'}})
  }else stoneLight(f,id,x,y,w,h,n,1)
}

function entrance(f,x){
  f.door({id:'entry',x,width:1.163,height:2.105,sill:.112,kind:'boarded',paint:oak,trim})
  const opening=openingContour({width:1.17,sill:2.217,head:2.761,rise:.491})
  const frame=[[-.699,2.217],[-.699,2.901],[.699,2.901],[.699,2.217]]
  const g=face(f,x,0),trace=stoneTrace(mouldings(g,640))
  trace.plane(new Color(oak),.025,opening)
  trace.plane(tint,.092,[...frame,...opening.slice().reverse()])
  trace.bevel(paint,opening,.092,opening,-.052)
  for(const k of sides){
    g.box(k*.693,1.514,.048,.172,2.781,.241,trim)
    g.box(k*.695,2.792,.085,.271,.212,.343,buff)
  }
  g.box(0,2.944,.089,1.741,.136,.323,buff)
  for(const k of sides){
    g.box(k*.331,3.168,.064,.571,.315,.091,'#48494a')
    for(const u of [-.157,0,.157])g.box(k*.331+u,3.168,.12,.027,.313,.032,bed)
  }
  g.box(0,3.172,.097,.092,.391,.13,trim)
  g.box(0,.066,.083,1.609,.148,.386,bed)
}

function range(s,id,plan,d){
  const [a,b]=plan,w=Math.hypot(b[0]-a[0],b[1]-a[1])
  const f=face(s,(a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(a[1]-b[1],b[0]-a[0]))
  const model=building(f,{...record,id:'hertford/new-'+id,width:w,depth:d,
    outline:plan.map(p=>s.survey(...p))})
  s.footprintPolygon(plan)
  function elevation(name,u,v){
    const x=(u[0]+v[0])/2,z=(u[1]+v[1])/2
    const frame=face(s,x,z,Math.atan2(u[1]-v[1],v[0]-u[0]))
    const width=Math.hypot(u[0]-v[0],u[1]-v[1])
    return model.elevation(name,frame,{width,skin:true})
  }
  return {model,front:model.elevation('front',f,{skin:true}),elevation}
}

// The new south block, Broad return and east block share one eaves
// datum. Carry the mitred dressings across model boundaries, stopping
// the two lower strings at the ends of the bridge gallery.
function bands(faces,lane,bridge){
  const edge=perimeter(faces)
  for(const [y,section] of [[.42,belt],[3.361,belt],[6.87,belt],[10.031,crown]]){
    if(y>3&&y<9){
      perimeter(faces.map(f=>f===lane?{face:f,stopAt:[{x:bridge,width:3.62}]}:f))
        .moulding({y,profile:section,colour:trim})
    }else edge.moulding({y,profile:section,colour:trim})
  }
}

function crest(f,x,y,width){
  pediment(f,{x,y,width,rise:.17*width,depth:.249,colour:buff,stonework:bed,z:.238})
}

function gable(f,x,width,rise,lights=[2,2]){
  const g=face(f,x,0),half=width/2
  const cut=[[-half,eaves],[0,eaves+rise],[half,eaves]]
  const holes=[],head=eaves+rise*.469,sill=eaves+.329
  const gap=.322,unit=.539,total=lights.reduce((s,n)=>s+n*unit,0)+(lights.length-1)*gap
  let left=-total/2
  for(const n of lights){
    for(let i=0;i<n;i++){
      const u=left+unit*(i+.5)
      holes.push(openingContour({x:u,width:unit-.096,sill,head,steps:1}))
      for(let j=1;j<6;j++)g.box(u,sill+j*(head-sill)/6,-.072,unit-.099,j===4?.087:.02,.064,j===4?trim:'#494343')
      for(const k of sides)g.box(u+k*.076,(sill+head)/2,-.076,.018,head-sill,.032,'#494343')
    }
    left+=n*unit+gap
  }
  holes.push(openingContour({width:.2,sill:eaves+.656*rise,head:eaves+.791*rise,steps:1}))
  piercedOrder(stoneTrace(mouldings(g,1400)),{cut,holes,depth:0,thickness:.139,colour:paint,
    glaze:stoneTrace(glassFaces(g,900))})
  for(const k of sides){
    g.beam(k*half,eaves+.038,.023,0,eaves+rise+.106,.023,.197,trim)
    g.box(k*(half-.036),eaves+.115,.055,.249,.35,.265,buff)
  }
  g.cyl(0,eaves+rise+.134,0,.105,.153,.329,trim,8)
  g.ball(0,eaves+rise+.34,0,.126,.134,.126,buff)
}

function stack(s,holes,x,z,n,top){
  const width=n*.479
  holes.push({plan:roofFootprint({x,z,width,depth:.836})})
  s.box(x,(top+10.184)/2,z,width,top-10.184,.772,brick)
  for(let j=0;j<n;j++){
    const u=x+(j-(n-1)/2)*.479
    s.box(u,(top+11.21)/2,z,.415,top-11.21,.834,brick)
    s.cyl(u,top+.171,z,.145,.161,.326,'#9a513a',10)
    s.cyl(u,top+.344,z,.12,.12,.035,'#35322f',10)
    s.cyl(u,top+.297,z,.179,.182,.071,'#ab654c',10)
  }
  for(let y=top-.786;y>11.35;y-=.991)s.box(x,y,z,width+.064,.174,.864,trim)
  s.box(x,top-.193,z,width+.191,.113,.973,bed)
  s.box(x,top-.029,z,width+.133,.193,.913,brick)
}

// The short side lights return beyond the front pair. The cheeks and
// the hole in the slate both end where the lead cap meets the pitch.
function dormer(b,f,id,x,pitch){
  const base=eaves+.098,top=base+1.742,back=(top-eaves)/pitch
  const g=face(f,x,0),plan=[[-1.173,-.263],[-.712,.168],[.712,.168],[1.173,-.263]]
  const bay=facetedBay(b,g,{id,plan,front:1,base,top,wall:ash})
  for(const [i,l] of bay.leaves.entries())
    light(l,'light',0,(base+top)/2,i===1?2:1,{w:i===1?1.209:.448,h:1.402})
  const draw=mouldings(g,850)
  for(const k of sides)draw(paint,[k*1.173,base,-.263],[k*1.173,top,-.263],[k*1.173,top,-back])
  const rim=[...plan,[1.173,-back],[-1.173,-back]]
  loft(g,lead,[[0,1.06],[.126,1.06],[.334,.536]].map(([y,t])=>
    rim.map(([u,z])=>[u*t,top+y,(z+.91)*t-.91])),{smooth:false,caps:true})
  return {plan:[[-1.173,0],[1.173,0],[1.173,-back],[-1.173,-back]].map(([u,z])=>f.point(x+u,z)),upstand:.046}
}

function lantern(b,s){
  const g=face(s,-20.02,0,-.5695)
  const arc=through([-1.094,-.613],[0,1.241],[1.094,-.613])
  arcBays(b,g,arc,7,10.325,(f,i)=>{
    for(const [j,y] of levels.slice(1).entries())light(f,'slot-'+j,0,y,1,{w:.473,h:1.866})
    for(const y of [3.987,7.429])
      f.box(0,y,.013,f.w-.117,.598,.071,trim)
    if(i===3)rosette(f,{x:0,y:3.992,z:.072,size:.613,colour:buff,range:230})
    for(const y of [5.272,8.653]){
      f.cyl(-f.w/2,y,.115,.057,.064,2.164,buff,8)
      for(const k of sides)f.cyl(-f.w/2,y+k*1.071,.115,.109,.109,.117,buff,8)
    }
  },{id:'turret',base:3.513})
  const rim=rows=>revolve(g,tint,rows,{steps:18,faceted:true,caps:true})
  rim([[2.762,.356],[2.976,.87],[3.064,1.116],[3.176,1.145],[3.221,1.089],[3.314,1.22],[3.383,1.288],[3.564,1.288]])
  for(const y of [6.911,10.202])rim([[y-.124,1.192],[y,1.309],[y+.19,1.309],[y+.231,1.174]])
  g.cyl(0,10.945,0,1.069,1.069,1.082,bed,18)
  for(let i=0;i<18;i++){
    const a=i*pi/9
    const t=face(g,1.124*Math.sin(a),1.124*Math.cos(a),a)
    t.cyl(0,10.91,0,.062,.078,.936,buff,8)
    t.cyl(0,11.263,0,.113,.108,.127,buff,8)
    t.box(.188,11.29,-.021,.302,.133,.138,trim,0,-.348)
  }
  rim([[11.364,1.171],[11.49,1.313],[11.614,1.299],[11.689,1.224]])
  revolve(g,lead,[[11.674,1.238],[11.916,1.079],[12.126,.847],[12.295,.492],[12.371,.18]],{steps:22})
  g.cyl(0,12.498,0,.084,.213,.345,trim,10)
  g.ball(0,12.794,0,.158,.171,.158,trim)
}

function broad(b,g){
  const x=-.219
  for(const [i,u] of [-3.884,-1.844,0,1.844,3.884].entries()){
    light(g,'base-'+i,u+x,1.87,2,{w:1.344,fine:true})
    for(let j=-4;j<=4;j++)g.box(x+u+j*.147,1.538,.148,.022,1.163,.022,'#49463c')
    g.box(x+u,2.101,.151,1.315,.038,.043,'#49463c')
  }
  for(const k of sides)for(const [j,y] of levels.slice(1).entries())
    light(g,'flank-'+k+'-'+j,k*4.216+x,y,2,{w:1.295})
  const p=face(g,x,0),plan=[[-3.17,0],[-2.698,.721],[2.698,.721],[3.17,0]]
  const bay=facetedBay(b,p,{id:'oriel',plan,front:1,base:3.38,top:10.286,wall:ash})
  for(const [j,y] of levels.slice(1).entries()){
    for(const [i,u] of [-1.795,0,1.795].entries())light(bay.front,'chamber-'+j+'-'+i,u,y,2,{w:1.382,fine:true})
    for(const i of [0,2])light(bay.leaves[i],'return-'+j,0,y,1,{w:.497})
  }
  for(const y of [3.34,6.85,10.016])bay.band(y,tint,belt)
  const rings=[[3.03,.183],[3.283,.87],[3.479,1]].map(([y,t])=>plan.map(([u,z])=>[u,y,t*z]))
  loft(p,tint,rings,{smooth:false,caps:true})
  for(const u of [-.891,.891])bay.front.box(u,6.838,.072,.155,6.643,.193,buff)
  crest(bay.front,0,10.202,2.198)
  gable(g,-.219,10.77,4.481,[1,2,1])
}

function bays(f,count,door=-1){
  for(let i=0;i<count;i++){
    const x=f.w*((i+.5)/count-.5)
    for(const [j,y] of levels.entries()){
      if(!j&&i===door)entrance(f,x)
      else light(f,'room-'+i+'-'+j,x,y)
    }
  }
}

export function hertfordNorth(ground){
  const s=site(0,0,607.68,35.1,.024)
  const a=[-20.02,0],b=[5,0],c=[5,-28.4],d=[-2.96,-28.4],e=[-2.96,-9.8],f=[-20.02,-9.8]
  const west=face(s,...a,-1.139),p=west.point(-11.34,0),q=west.point(-11.34,-5.64)
  const t=[5,-9.8]
  const lane=range(s,'lane',[a,b,t,f],9.8)
  const angle=range(s,'broad',[p,a,f,q],5.64)
  const east=range(s,'east',[d,e,t,c],7.96)
  // Partition the corner on the end of the Lane wall. The OS polygons
  // touch there, rather than counting the old rectangular return twice.
  s.obstacle(-7.51,-4.9,25.02,9.8)
  s.obstacle(1.02,-19.1,7.96,18.6)
  west.obstacle(-5.67,-1.589,11.34,3.178)
  const outer=east.elevation('outer',b,c),end=east.elevation('end',c,d)
  const court=lane.elevation('court',e,f)
  const stub=angle.elevation('court',f,q),north=angle.elevation('north',q,p)
  const front=lane.front,bridge=7.51
  bands([front,outer,end,east.front,court,stub,north,angle.front],front,bridge)
  broad(angle.model,angle.front)
  lantern(lane.model,s)

  // POX0122901 and POX0120009, the south elevation before and after
  // the link. Retain the narrow opening under each bridge spring.
  const street=[[-16.44,2],[-14.312,1],[-11.86,2],[-9.65,2],[-7.18,2],[-4.82,2],[-2.8,2],[3.287,2]]
  for(const [i,[x,n]] of street.entries()){
    for(const [j,y] of levels.entries()){
      const u=x+bridge
      if(i===1&&!j)entrance(front,u)
      else light(front,'lane-'+i+'-'+j,u,y,n,{fine:true,w:n===1?.623:i===0?1.664:1.344})
    }
  }
  for(const k of sides)stoneLight(front,'grille-'+k,bridge+k*1.187,1.268,.401,1.342,1,0)
  light(front,'link',bridge+.426,8.706,3,{fine:true})
  crest(front,-16.44+bridge,9.986,2.319)
  gable(front,-16.44+bridge,6.993,4.312)
  gable(front,1.02+bridge,7.96,4.31)
  for(const x of [-13.05,-3.68,4.79])
    downpipe(face(front,x+bridge,0),{path:[[0,9.91,.247],[0,.402,.247],[0,.202,.363]]})
  bays(court,7,1)
  bays(east.front,7,2)
  bays(outer,11)
  bays(end,3)
  gable(end,0,7.96,4.31,[1,1,1])
  gable(court,-5.58,5.742,4.07,[1,1,1])
  gable(east.front,-6.64,5.274,4.33,[1,1,1])
  gable(outer,10.67,6.43,4.3,[1,1,1])
  const holes=[]
  const pitch=3.86/4.9,eastPitch=4.31/3.98
  for(const [model,frame,axes,k] of [[lane.model,front,[-10.74+bridge,-6.16+bridge],pitch],
      [lane.model,court,[-.83,3.62],pitch],[east.model,east.front,[-3.113,1.22,5.69],eastPitch],
      [east.model,outer,[-9.516,-4.748,.126,4.787],eastPitch]]){
    for(const [i,x] of axes.entries())
      holes.push(dormer(model,frame,'attic-'+(frame===front||frame===outer?'out-':'in-')+i,x,k))
  }
  for(const args of [[-14.73,-5.81,4,16.43],[-8.57,-5.47,3,16.17],[-3.72,-1.69,2,15.71],
    [4.417,-2.25,2,15.66],[-21.435,-9.444,3,15.94]])
    stack(s,holes,...args)
  for(const z of [-27.07,-18.05,-9])stack(s,holes,1.082,z,4,16.14)
  // The lane and north wing meet along a rising valley at the internal
  // angle. A stationary end line leaves the two large gables in place.
  const stop={pitch:Infinity},side={pitch:eastPitch}
  const {faces}=roofSkeleton([a,b,c,d,e,f],{y:eaves,pitch,edges:[{},side,stop,side,{},stop]})
  const v=([x,z],h=0)=>[x,eaves+h,z]
  const tip=v(west.point(-5.889,0),4.481),joint=v([-16.44,-5.026],4.312)
  faces.push([v(p),tip,joint],[v(a),joint,tip],[v(p),joint,v(q)],
    [v(q),joint,v(f)],[v(f),joint,v(a)])
  roofPlanes(s,{faces,wings:[
    {x:-16.44,z:-2.498,y:eaves,width:5.03,depth:6.993,rise:4.312,yaw:pi/2},
    {x:-5.91,z:-7.304,y:eaves,width:5.062,depth:5.742,rise:4.07,yaw:pi/2},
    {x:-.937,z:-25.74,y:eaves,width:4.071,depth:5.274,rise:4.33},
    {x:2.976,z:-24.87,y:eaves,width:4.108,depth:6.43,rise:4.3}
  ],openings:holes,colour:slate,thickness:.118})
  parcel([[-19.992,-9.78],[-2.89,-9.78],[-2.89,-28.386],[-15.519,-28.386]].map(u=>s.survey(...u)),surround)
  parcel([[-16.49,-12.847],[-5.249,-12.847],[-5.249,-25.457],[-14.466,-25.457]].map(u=>s.survey(...u)),lawn)
  wall(588.19,16.43,592.97,5.97,2.37)
  wall(592.97,5.97,590.86,-6.44,2.37)
  wall(611.95,6.68,619.83,6.75,2.42)
}
