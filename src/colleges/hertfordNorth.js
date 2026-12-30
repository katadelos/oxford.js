import {Color} from 'three'
import {site} from '../core/site.js'
import {retain} from '../core/placement.js'
import {face,wall,sides,pi,groundLevel} from '../architecture/range.js'
import {building} from '../architecture/building.js'
import {material,reliefColour} from '../architecture/materials.js'
import {bridgeDoor} from './hertfordWestGate.js'
import {light,entrance,vent} from './hertfordNorthLights.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {mouldings} from '../architecture/nearby.js'
import {masonryFaces} from '../architecture/mitredRange.js'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {arcBays} from '../architecture/masonry/bayRange.js'
import {glazedLight} from '../architecture/windows/lights.js'
import {openingContour,piercedOrder} from '../architecture/masonry/deepOpening.js'
import {section} from '../architecture/profiles.js'
import {through} from '../architecture/geometry/sketch.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {loft,revolve,sweep,samples} from '../architecture/geometry/surfaces.js'
import {rosette,carving,blade} from '../architecture/ornament/relief.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {pediment} from '../architecture/classical/portico.js'
import {roofPlanes,roofFootprint} from '../architecture/roofs/roofPlanes.js'
import {roofSkeleton} from '../architecture/roofs/roofSkeleton.js'
import {stockLoft} from '../architecture/geometry/stock.js'
import {pipeSocket,pipeShoe} from '../architecture/roofs/eavesIron.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {parcel,surround,lawn} from '../landscape/cover.js'

// January 1914. Hertford College Magazine 1997–98 plate 1 (PDF p.65,
// facing printed p.64). Jenkins’ pre-bridge photograph gives the oriel faces, attic register,
// chimney groups and corner lantern. Oxford History, Broad Street east,
// Hertford College, Phase I: No. 28 only. Insall 2021 p.10 fig.9 (1915)
// shows the link, roof and paired gables. Nos. 29–30 are still shops.
// NHLE 1199235: Bladon stone, Clipsham dressings.
// 25-inch OS, EA DSM–DTM and Earth at 597,29 and 609,24 for bearings.
const ash=material('ashlar','#cdb894'),trim='#decca9',buff='#e6d5b4',bed='#b29a77'
const tint=new Color(trim),paint=new Color(ash.tint),slate='#686560'
const lead=reliefColour('#717172','lead'),brick=material('brick','#914c3b')
const eaves=10.34,base=-1.12,levels=[1.87,5.29,8.65]
const belt=profile(-.02).projection(.124).drip(.019,.008).projection(.025).fillet(.045)
  .projection(-.004).fillet(.006).projection(.004).ovolo(.057,.067).fillet(.088).weather(.225,.051).points
const crown=profile(-.02).projection(.101).drip(.021,.008).projection(.015).fillet(.056).cavetto(.067,.088)
  .projection(.082).fillet(.124).weather(.286,.066).points
const record={period:1914,wall:ash,eaves,base,
  source:'OS 25-inch, EA DSM. Hertford College Magazine 1997–98 plate 1 (PDF p.65). Oxford History, Broad Street, Phase I. Insall 2021 fig.9. POX0122901, POX0120009 and POX0109651.',
  inferred:'Attic cants, courtyard lights, rear stacks, paving, internal gate positions, ironwork, door leaves and moulding sections.'}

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
  // The last shop post crosses the Broad arris. Stop the plinth
  // short of the stile, before it would emerge through the glass.
  const shop=faces.at(-2),broad=faces.at(-1)
  const plinth=perimeter(faces.map(f=>f===shop?{face:f,stopAt:[{x:0,width:f.w}]}:
    f===broad?{face:f,stopAt:[{x:-f.w/2,width:.381}]}:f))
  for(const [y,section] of [[.42,belt],[3.361,belt],[6.87,belt],[10.031,crown]]){
    if(y>3&&y<9){
      // Spread of the skew barrel at the spring, then the lead overhang.
      const width=y<6?2.928:3.28
      perimeter(faces.map(f=>f===lane?{face:f,stopAt:[{x:bridge,width}]}:f))
        .moulding({y,profile:section,colour:trim})
    }else (y<1?plinth:edge).moulding({y,profile:section,colour:trim})
  }
}

function crest(f,x,y,width){
  pediment(f,{x,y,width,rise:.17*width,depth:.249,colour:buff,stonework:bed,z:.238})
}

// Read Jenkins' four attic arches as 1 + 2 + 1, against the two
// separate pairs on the lane. The narrow slot above stays independent.
// Pierce both faces of the gable and mitre the verge over the ridge.
function gable(f,x,width,rise,lights=[2,2]){
  const g=face(f,x,0),half=width/2,broad=lights.length===3&&lights[1]===2
  const cut=[[broad?-f.w/2-x:-half,eaves],[0,eaves+rise],[broad?f.w/2-x:half,eaves]]
  const holes=[],head=eaves+rise*.505,sill=eaves+(broad?.723:.394)
  const gap=broad?.46:.353,unit=broad?.758:width<6?.541:.641
  const total=lights.reduce((s,n)=>s+n*unit,0)+(lights.length-1)*gap
  const facing=masonryFaces(g,ash),lining=mouldings(g,1400)
  const trace=stoneTrace((c,...points)=>c===paint?facing(...points):lining(c,...points))
  let left=-total/2
  for(const n of lights){
    for(let i=0;i<n;i++){
      const u=left+unit*(i+.5)
      const hole=openingContour({x:u,width:unit-.114,sill,head,rise:.123,steps:7})
      holes.push(hole)
      sweep(g,tint,hole.map(([a,b])=>[a,b,0]),[[0,-.009],[-.018,.021],[-.028,.021],[-.028,.017],
        [-.034,.017],[-.034,.021],[-.048,.009],[-.048,-.009]],{loop:true,up:[0,0,1],range:380})
    }
    course(g,tint,[[left-.072,sill-.094,0],[left+n*unit+.072,sill-.094,0]],
      profile(-.032).projection(.102).drip(.021,.007).projection(.026).fillet(.063).weather(.149,.031).points)
    left+=n*unit+gap
  }
  holes.push(openingContour({width:.2,sill:eaves+.656*rise,head:eaves+.791*rise,steps:1}))
  piercedOrder(trace,{cut,holes,depth:0,thickness:.152,colour:paint})
  for(const h of holes){
    const edge=insetContour(h,.031)
    const slot=h===holes.at(-1)
    glazedLight(g,edge,-.152,{glass:'#5c6868',grid:{columns:slot?[]:[.333,.667],
      rows:slot?[.5]:[.125,.25,.375,.5,.625,.75,.875],gauge:.011}},900)
    if(!slot){
      const r=(h.at(-1)[0]-h[0][0])/2
      g.box(h[0][0]+r,sill+.625*(head-sill),-.104,2*r-.027,.073,.11,trim)
    }
  }
  const verge=profile(-.184).projection(.218).drip(.024,.008).projection(.039)
    .fillet(.043).ovolo(.051,.038).fillet(.059).weather(.332,.041).points
  const draw=mouldings(g,920)
  section(cut,verge.map(([d,h])=>[h-.021,d]),(...p)=>draw(tint,...p))
  for(const k of sides){
    const u=cut[k+1][0]-k*.052
    g.box(u,eaves+.103,.014,.247,.319,.285,buff)
    course(g,tint,[[u-.154,eaves+.195,0],[u+.154,eaves+.195,0]],belt.map(([z,y])=>[z,.54*y]))
  }
  const h=eaves+rise
  revolve(g,tint,[[h+.111,.135],[h+.242,.135],[h+.257,.097],[h+.284,.097],[h+.32,.058],
    [h+.367,.073],[h+.378,.091]],{steps:12,creases:[1,2,3],caps:true})
  g.ball(0,h+.46,0,.113,.132,.113,buff)
}

// The alternating pale binders and dark flues read from New College
// Tower in POX0109651. Clay lip and the fall of the flaunching inferred.
const pot=stockLoft('hertford-short-pot',[
  [-.5,.486],[-.414,.486],[-.389,.456],[-.343,.456],[-.311,.412],[.274,.396],
  [.313,.46],[.344,.49],[.455,.49],[.5,.461],[.5,.338],[.458,.309],[-.36,.341]
].map(([y,r])=>samples(18,t=>[r*Math.sin(2*pi*t),y,r*Math.cos(2*pi*t)],true)))(material('tile','#9f553e'))

function stack(s,holes,x,z,n,top){
  const width=n*.479
  holes.push({plan:roofFootprint({x,z,width,depth:.836})})
  s.box(x,(top+10.184)/2,z,width,top-10.184,.772,brick)
  for(let j=0;j<n;j++){
    const u=x+(j-(n-1)/2)*.479
    s.box(u,(top+11.21)/2,z,.415,top-11.21,.834,brick)
    s.box(u,top+.249,z,.363,.37,.363,pot)
    s.cyl(u,top+.153,z,.123,.123,.088,'#35322f',18)
  }
  const rim=(y,reach)=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>[x+(width/2+reach)*u,y,z+(.418+reach)*v])
  for(let y=top-.786;y>11.35;y-=.991)
    loft(s,tint,[rim(y-.087,.018),rim(y-.074,.032),rim(y+.072,.032),rim(y+.087,.008)],{caps:true,smooth:false})
  s.box(x,top-.193,z,width+.191,.113,.973,bed)
  s.box(x,top-.029,z,width+.133,.193,.913,brick)
  loft(s,paint,[rim(top+.064,.058),rim(top+.101,.058),rim(top+.175,-.046)],{caps:true,smooth:false})
}

// Follow the cheeks to the roof plane. Cut only the strip occupied by
// the sloping sides of each cant, retaining slate at the two front toes.
function dormer(b,f,id,x,pitch){
  const base=eaves+.098,top=base+1.742,back=(top-eaves)/pitch
  const g=face(f,x,0),plan=[[-1.173,-.263],[-.712,.168],[.712,.168],[1.173,-.263]]
  const bay=facetedBay(b,g,{id,plan,front:1,base,top,wall:ash})
  for(const [i,l] of bay.leaves.entries())
    light(l,'light',0,(base+top)/2,i===1?2:1,{w:i===1?1.209:.448,h:1.402})
  const draw=mouldings(g,850)
  for(const k of sides)draw(paint,[k*1.173,base,-.263],[k*1.173,top,-.263],[k*1.173,top,-back])
  const rim=[...plan,[1.173,-back],[-1.173,-back]]
  const cap=(y,t)=>rim.map(([u,z])=>[u*t,top+y,(z+.91)*t-.91])
  const edge=cap(.129,1.06),head=cap(.334,.536)
  loft(g,lead,[cap(0,1),cap(.037,1.06),cap(.037,1.066),cap(.047,1.066),cap(.052,1.06),
    cap(.107,1.06),cap(.111,1.067),cap(.122,1.067),edge,head],{smooth:false,caps:true})
  for(const [i,a] of edge.entries()){
    const b=head[i],dx=b[0]-a[0],dz=b[2]-a[2],t=.013/Math.hypot(dx,dz)
    const fold=([u,y,v])=>[[u+t*dz,y-.015,v-t*dx],[u+t*dz,y+.008,v-t*dx],
      [u,y+.023,v],[u-t*dz,y+.008,v+t*dx],[u-t*dz,y-.015,v+t*dx]]
    loft(g,lead,[fold(a),fold(b)],{closed:false,smooth:false,range:380})
  }
  const toe=.712+.461*.168/.431
  return {plan:[[-toe,0],[toe,0],plan[3],[1.173,-back],[-1.173,-back],plan[0]].map(([u,z])=>f.point(x+u,z)),upstand:.069}
}

// Flat fields under the windows return on the narrow cants. The line
// across the apron is also the seating for the moulded jamb shafts.
function apron(f,x,y,w,h){
  const p=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>[x+u*w/2,y+v*h/2,.009])
  sweep(f,tint,p,[[-.013,-.013],[-.013,.025],[.006,.042],[.026,.042],
    [.026,.034],[.032,.034],[.032,.042],[.043,.042],[.069,.009],[.069,-.013]],
    {loop:true,up:[0,0,1],range:380})
}

function shaft(f,x,z,base,top,r){
  const rows=[[base,1.48],[base+.046,1.48],[base+.052,1.36],[base+.066,1.36],[base+.085,1.45],
    [base+.116,1.04],[base+.146,1.04],[base+.151,1],[top-.153,.943],[top-.142,1.152],
    [top-.115,1.152],[top-.105,1.043],[top-.052,1.41],[top-.039,1.51],[top,1.51]]
  revolve(f,tint,rows.map(([a,d])=>[a,d*r]),{x,z,steps:12,creases:[1,2,4,5,7,8,9,10,12],caps:true,range:640})
}

// Project the corner on a single centre. The canopy arches stand clear
// of the recessed drum, and the ribs follow the actual dome meridian.
function lantern(b,s){
  const g=face(s,-20.02,0,-.5695)
  const arc=through([-1.094,-.613],[0,1.241],[1.094,-.613])
  const {leaves}=arcBays(b,g,arc,7,10.325,(f,i)=>{
    for(const [j,y] of levels.slice(1).entries()){
      light(f,'slot-'+j,0,y,1,{w:.497,h:1.866})
      apron(f,0,y-1.331,f.w-.079,.531)
      // Shaft beds project from the return, each joint shared once.
      for(const k of i===6?sides:[-1])shaft(f,k*f.w/2,.047,y-1.068,y+1.118,.058)
    }
    if(i===3){
      rosette(f,{x:0,y:3.961,z:.057,size:.456,colour:buff,petals:6,range:230})
      for(const k of sides)for(const l of sides){
        const sprig=carving(f,{x:k*.149,y:3.961+l*.121,z:.047,size:.146,angle:-k*(l>0?.823:2.319),colour:buff})
        blade(sprig,{width:.467,curl:.172,lobes:3})
      }
    }
  },{id:'turret',base:3.513})
  const rim=rows=>revolve(g,tint,rows,{steps:36,faceted:true,caps:true})
  rim([[2.762,.356],[2.801,.513],[2.863,.659],[2.922,.754],[2.961,.779],[2.976,.87],
    [3.044,1.116],[3.104,1.116],[3.117,1.102],[3.129,1.102],[3.154,1.145],
    [3.187,1.145],[3.221,1.089],[3.314,1.22],[3.383,1.288],[3.564,1.288]])
  for(const y of [6.911,10.202])rim([[y-.124,1.192],[y-.081,1.248],[y-.068,1.248],
    [y-.063,1.225],[y-.048,1.225],[y,1.309],[y+.159,1.309],[y+.204,1.174]])
  for(const y of [4.174,6.377,7.544,9.743])
    perimeter(leaves,{closed:false}).moulding({y,profile:belt.map(([d,h])=>[d*.807,h*.61]),colour:trim})
  const dome=[[11.673,1.238],[11.768,1.196],[11.916,1.079],[12.126,.847],[12.217,.683],
    [12.295,.492],[12.344,.314],[12.371,.18]]
  g.cyl(0,10.935,0,.952,.952,1.143,bed,24)
  // Pointed arcade visible above the cornice on POX0122901. Count on
  // the obscured side and lead seam intervals are inferred.
  const radius=1.148,step=pi/9,half=radius*Math.tan(step/2)
  for(let i=0;i<18;i++){
    const a=i*step
    const t=face(g,radius*Math.sin(a),radius*Math.cos(a),a)
    const arch=openingContour({width:2*half-.074,sill:10.408,head:11.296,rise:.163,pointed:true,steps:9})
    const cut=[[-half,10.408],[-half,11.413],[half,11.413],[half,10.408],...arch.slice().reverse()]
    const trace=stoneTrace(mouldings(t,640))
    trace.plane(tint,0,cut)
    trace.bevel(tint,cut,0,cut,-.148)
    shaft(t,-half,.015,10.406,11.136,.043)
    sweep(t,tint,arch.slice(1,-1).map(([x,y])=>[x,y,0]),
      [[0,-.008],[-.014,.028],[-.036,.028],[-.048,-.005]],{up:[0,0,1],range:380})
    if(i%2===0)sweep(g,lead,dome.map(([h,r])=>[r*Math.sin(a),h,r*Math.cos(a)]),
      [[-.018,-.008],[-.018,.014],[-.008,.027],[.008,.027],[.018,.014],[.018,-.008]],
      {up:[Math.sin(a),0,Math.cos(a)],range:460})
  }
  rim([[11.364,1.171],[11.49,1.313],[11.614,1.299],[11.689,1.224]])
  revolve(g,lead,dome,{steps:36})
  revolve(g,tint,[[12.353,.21],[12.394,.21],[12.415,.183],[12.512,.084],
    [12.576,.084],[12.584,.12],[12.607,.12],[12.626,.077]],{steps:20,creases:[1,2,3,5,6],caps:true})
  g.ball(0,12.766,0,.158,.171,.158,trim)
}

// POX0120009 (1915) and Jenkins agree on three barred pairs and
// three pairs above them. The narrow lights beyond are the cants and
// corner lantern. Keep the plain masonry against the lower shop.
function broad(b,g){
  const x=-.219,axes=[-2.44,0,2.44]
  for(const [i,u] of axes.entries()){
    light(g,'base-'+i,u+x,1.87,2,{w:1.912,h:2.083,bars:true})
    vent(g,u+x)
  }
  const p=face(g,x,0),plan=[[-4.01,0],[-3.553,.581],[3.553,.581],[4.01,0]]
  g.aperture({x,width:7.772,base:3.452,top:10.263})
  const bay=facetedBay(b,p,{id:'oriel',plan,front:1,base:3.38,top:10.286,wall:ash,
    support:{colour:trim,strips:[[[3.037,.96,.016],[3.176,.973,.508],[3.212,.981,.72]],
      [[3.251,.985,.816],[3.278,.987,.816],[3.309,.989,.906],[3.38,1,1]]]}})
  for(const [j,y] of levels.slice(1).entries()){
    for(const [i,u] of axes.entries()){
      light(bay.front,'chamber-'+j+'-'+i,u,y,2,{w:1.939,h:2.015,open:j===0&&i===2})
      apron(bay.front,u,y-1.343,2.155,.516)
    }
    for(const i of [0,2]){
      light(bay.leaves[i],'return-'+j,0,y,1,{w:.497,h:2.015})
      apron(bay.leaves[i],0,y-1.343,.632,.516)
    }
    for(const u of [-3.55,-1.22,1.22,3.55]){
      const a=y-1.083,b=y+1.139
      shaft(bay.front,u,.036,a,b,.061)
      for(const h of [a-.081,b+.073])bay.front.box(u,h,.042,.23,.168,.153,buff)
    }
    for(const h of [y-1.161,y+1.064])
      bay.band(h,tint,belt.map(([d,v])=>[d*.734,v*.515]))
  }
  for(const y of [3.34,6.85,10.016])bay.band(y,tint,y===10.016?crown:belt)
  crest(bay.front,0,10.202,2.546)
  gable(g,x,10.77,4.481,[1,2,1])
}

// Taunt shows three hopper heads along the lane. Carry a sheet over
// the weathering, bend it into the hopper and pitch the open shoe off
// the paving. Socket positions and the court drainage are inferred.
function outlet(f,x){
  const g=face(f,x,0),z=.281,head=9.676,foot=groundLevel(g,0,.42)+.186
  const rack=retain(g,'rainwater'),iron=material('iron','#434343')
  downpipe(g,{path:[[0,head,z],[0,head-.233,z]],radius:.049})
  course(g,lead,[[-.079,10.031,0],[.079,10.031,0]],[[0,.342],[.26,.276],[.317,.245],
    [.325,-.084],[.317,-.084],[.308,.238],[.254,.268],[0,.334]])
  rack.cyl(0,(foot+head)/2,z,.049,.049,head-foot,iron,20)
  const sockets=Math.ceil((head-foot)/1.78)
  for(let i=0;i<sockets;i++)pipeSocket(rack,0,foot+(head-foot)*i/sockets,z,.049,iron)
  pipeShoe(rack,0,foot,z,.049,iron)
}

// The small upright pairs on the back can be seen beneath the cants
// in POX0109651. Concealed bays, stairs and the New Quad side are
// reconstructed on the bay widths of the south block.
function bays(f,axes,door=-1,service=false){
  for(const [i,x] of axes.entries()){
    const stair=i===door
    for(const [j,y] of levels.entries()){
      if(!j&&stair)entrance(f,x)
      else light(f,'room-'+i+'-'+j,x,y,stair?1:2,
        {w:stair?.681:service?1.171:1.348,h:service?1.734:1.878,service})
    }
    if(!stair&&i%2===0)vent(f,x)
  }
}

// The existing survey wall owns the obstacle. Each coping stone
// breaks the bed near its joint and sheds water to both sides.
function boundary(a,b,c,d,h){
  const s=wall(a,b,c,d,h),n=Math.ceil(s.w/.84)
  const section=[[-.278,.073],[-.278,.088],[-.257,.105],[-.232,.105],
    [-.226,.111],[-.203,.111],[0,.162],[.203,.111],[.226,.111],[.232,.105],[.257,.105],[.278,.088],[.278,.073]]
  for(let j=0;j<n;j++){
    const x=s.w*(j/n-.5)
    course(s,tint,[[x+.003,h,0],[x+s.w/n-.003,h,0]],section)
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
      else light(front,'lane-'+i+'-'+j,u,y,n,{open:i===3&&j===2,w:n===1?.623:i===0?1.75:1.344})
    }
  }
  for(const i of [0,2,4,6,7])vent(front,street[i][0]+bridge)
  for(const k of sides)light(front,'grille-'+k,bridge+k*1.187,1.268,1,{w:.401,h:1.342,split:null,bars:true})
  bridgeDoor(front,bridge)
  light(front,'link',bridge+.426,8.706,3)
  crest(front,-16.44+bridge,9.986,2.319)
  gable(front,-16.44+bridge,6.993,4.312)
  gable(front,1.02+bridge,7.96,4.31)
  for(const x of [-13.05,-3.68,4.79])outlet(front,x+bridge)
  bays(court,[-7.324,-5.58,-3.249,-.83,1.411,3.62,6.407],1)
  bays(east.front,[-8.132,-5.149,-3.113,-1.157,1.22,3.455,5.69,8.078],2)
  bays(outer,[-12.173,-9.516,-7.168,-4.748,-2.325,.126,2.49,4.787,7.331,9.867,12.374],-1,true)
  bays(end,[-2.381,0,2.381],-1,true)
  for(const x of [-4.396,4.998])outlet(court,x)
  for(const x of [-4.094,4.621])outlet(east.front,x)
  for(const x of [-8.358,-1.267,6.091])outlet(outer,x)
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
  // The return is re-entrant at f. The valley has to reach the
  // Broad ridge before turning into the lane. A fan ending on the
  // lane gable folds back over q–f and leaves the north slope open.
  const tip=v(west.point(-5.889,0),4.481),ridge=v([a[0],-4.9],pitch*4.9)
  faces.push([v(p),tip,v(q)],[v(q),tip,v(f)],[v(f),tip,ridge],[v(a),ridge,tip])
  // Carry the four crossing ridges down to their actual bearings.
  // A constant-height ridge here leaves an open triangle above the
  // back slope. Taper the eaves run in proportion to that fall.
  function crossGable(frame,x,width,rise,run,bearing){
    const at=(d,k,h=0)=>v(frame.point(x+k*width/2*(d?bearing/rise:1),-d),h)
    for(const k of sides)faces.push([at(0,k),at(0,0,rise),at(run,0,bearing),at(run,k)])
  }
  crossGable(front,-16.44+bridge,6.993,4.312,4.9,3.86)
  crossGable(court,-5.58,5.742,4.07,4.9,3.86)
  crossGable(east.front,-6.64,5.274,4.33,3.98,4.31)
  crossGable(outer,10.67,6.43,4.3,3.98,4.31)
  roofPlanes(s,{faces,openings:holes,colour:slate,thickness:.118})
  parcel([[-19.992,-9.78],[-2.89,-9.78],[-2.89,-28.386],[-15.519,-28.386]].map(u=>s.survey(...u)),surround)
  parcel([[-16.49,-12.847],[-5.249,-12.847],[-5.249,-25.457],[-14.466,-25.457]].map(u=>s.survey(...u)),lawn)
  boundary(588.19,16.43,592.97,5.97,2.37)
  boundary(592.97,5.97,590.86,-6.44,2.37)
  boundary(611.95,6.68,619.83,6.75,2.42)
}
