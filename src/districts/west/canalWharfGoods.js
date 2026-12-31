import {loftStair} from './wharfRooms.js'
import * as T from 'three'
import {building} from '../../architecture/building.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {face,pitch,run,sides,pi} from '../../architecture/range.js'
import {gableFace} from '../../architecture/gable.js'
import {mouldings} from '../../architecture/nearby.js'
import {placed,retain} from '../../core/placement.js'
import {berth,canalLevel} from '../../water/valley.js'
import {facade} from '../../core/facade.js'
import {masonryFaces} from '../../architecture/mitredRange.js'
import {sweep,samples,revolve} from '../../architecture/geometry/surfaces.js'
import {stoneBed} from '../../architecture/masonry/jointedStone.js'
import {timber} from '../../architecture/craft/timber.js'
import {sacks} from '../../architecture/farmStock.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {goodsFloor as floor,goodsWidth as width,goodsDepth as depth,westFlight,eastFlight} from './goodsLevels.js'
import {wharfHoist,crate} from './wharfHoist.js'

const brick=material('brick','#955e48'),stone=material('rubble','#b8aa90')
const sill='#cbbfa8',iron='#383532',oak='#5b4636',slate='#57565a'
const shade=new T.Color('#948573'),soot=new T.Color('#584f43')

// Oxford Archaeology, Worcester Street Car Park (OXWOCPBA), figs 8–10,
// 26, 28–30. The cut runs beneath the 1795 store. Minn (Sept 1945) gives
// seven stations, the middle pair of lifting doors and a semicircular
// vent at the water end. The 1955 reverse has a round vent and only one
// door above the arch. Take the earlier, open state of the side arches.
// On Minn's south side a lower window sits over a pale full-width
// patch below the sill, in line with the high door. Interpret this
// as a partly closed loading door and retain the earlier pair here.
// Heights from brick courses and door widths. Internal walks inferred.
const eaves=9.14,rise=3.07
const plank=material('wood','#795639'),board=material('wood','#926841')
const old=material('weatheredAshlar','#b8a888'),red=material('brick','#884e37')
const cord=reliefColour('#958060','wood'),rope=samples(10,t=>[.016*Math.cos(t*pi*2),.016*Math.sin(t*pi*2)],true)
const quay=canalLevel+.54

// Carry the curve right through the stone, with separate radial joints
// in the projecting face ring. The wall on each side ends at the spring.
function bow(f,id,x,r,spring,rise,top,d,band){
  const stonework=masonryFaces(f,stone),steps=r>2?33:17,ring=stoneBed(f,{joint:.008,arris:.007})
  f.part(id,{kind:'arch',x,y:(spring+rise)/2,width:r*2,height:spring+rise,spring,rise,depth:d})
  const point=(i,t,z)=>{
    const a=Math.PI*i/steps
    return [x-(r+t)*Math.cos(a),spring+(rise+t)*Math.sin(a),z]
  }
  for(let j=0;j<steps;j++){
    const a=point(j,0,0),b=point(j+1,0,0),c=point(j+1,0,-d),u=point(j,0,-d)
    stonework(a,u,c,b)
    for(const [l,h] of [[a,b],[c,u]])stonework(l,h,[h[0],top,h[2]],[l[0],top,l[2]])
    const ringStone=[a,b,point(j+1,band,0),point(j,band,0)].map(p=>p.slice(0,2))
    ring.stone(ringStone,.068,d+.063,j%4?old:sill)
    stonework(a,b,point(j+1,0,.058),point(j,0,.058))
    stonework(point(j,band,.058),point(j+1,band,.058),point(j+1,band,0),point(j,band,0))
  }
}

function vent(f,west){
  const y=eaves+1.26,r=.68,h=west?r:2*r
  const quad=mouldings(f,380),air=new T.Color('#292927'),lip=new T.Color('#a16b54')
  const bottom=west?y:y-r,slats=retain(f,'wharf-louvre')
  f.cut(0,bottom+h/2,2*r,h)
  f.part('loft-vent',{kind:'louvre',x:0,y:bottom+h/2,width:2*r,height:h})
  f.box(0,bottom+h/2,-.134,2*r,h,.042,air)
  for(let i=0;i<(west?5:10);i++){
    const v=(i+.5)*.136+(west?0:-r)
    slats.box(0,y+v,-.033,2*Math.sqrt(r*r-v*v),.067,.148,oak,0,0,.32)
  }
  const at=(a,R,z)=>[Math.cos(a)*R,y+Math.sin(a)*R,z]
  for(let i=0;i<(west?16:32);i++){
    const a=i*Math.PI/16,b=a+Math.PI/16,Y=bottom+(i<16?h:0)
    const p=at(a,r,.001),q=at(b,r,.001)
    quad(lip,p,q,[q[0],Y,0],[p[0],Y,0])
    quad(shade,p,q,at(b,r,-.133),at(a,r,-.133))
    quad(lip,at(a,r,.039),at(b,r,.039),at(b,r+.144,.039),at(a,r+.144,.039))
  }
  if(west)f.box(0,y-.058,.057,1.59,.116,.24,sill)
}

// A shallow relieving arch runs above the two boarded leaves. The
// timber closes the lunette at the back of the brick soffit.
function hatchHead(f,x,y){
  const half=.73,rise=.135,r=(half*half+rise*rise)/(2*rise)
  const a=Math.asin(half/r),quad=mouldings(f,380),n=15
  const dark=new T.Color('#784837'),red=new T.Color('#9a5d45')
  const point=(i,t,z)=>{
    const u=a*(2*i/n-1)
    return [x+(r+t)*Math.sin(u),y+rise-r+(r+t)*Math.cos(u),z]
  }
  f.cut(x,y+rise/2,half*2,rise)
  f.box(x,y+rise/2,-.052,2*half,rise,.036,oak)
  for(let i=0;i<n;i++){
    const u=point(i,0,.015),v=point(i+1,0,.015)
    quad(soot,u,v,point(i+1,0,-.036),point(i,0,-.036))
    quad(dark,u,v,[v[0],y+rise,0],[u[0],y+rise,0])
    const l=i+.036,h=i+.964
    quad(i%3?red:dark,point(l,0,.018),point(h,0,.018),point(h,.188,.018),point(l,.188,.018))
  }
}

// A working hatch opens outward, flat against the brick. Both hinges
// share one vertical pin line. Keep the clear passage for the sling.
// The loading barrier can be unhooked from the staple on one side.
function hatch(f,x,id,y,open){
  const w=1.46,h=2.32,sillY=y-1.19,head=y+1.13
  f.aperture({part:id,x,width:w,base:sillY,top:head,through:true})
  f.part(id,{kind:'loading',x,y:(sillY+head)/2,height:h,width:w})
  for(const k of sides){
    const X=x+k*w/2
    const p=face(f,X,open?.117:-.156,open?pi:0)
    for(let j=0;j<6;j++){
      const u=-k*w*(j+.5)/12
      p.box(u,y-.03,0,w/12-.003,h-.014,.071,j%3?plank:board)
      for(const v of [-.871,.852])
        p.cyl(u,y+v,.037,.009,.009,.011,iron,8,0,pi/2)
    }
    for(const v of [-.871,.852]){
      p.box(-k*.362,y+v,-.061,.715,.148,.064,plank)
      p.box(-k*.269,y+v,.044,.541,.069,.018,iron)
      for(const a of [.115,.344,.503])p.cyl(-k*a,y+v,.057,.012,.012,.017,iron,6,0,pi/2)
      f.cyl(X,y+v,open?.117:-.083,.027,.027,.256,iron,12)
      f.box(X+k*.068,y+v,open?.057:-.092,.155,.083,.14,iron)
    }
    p.beam(-k*.652,y+.775,-.068,-k*.079,y-.796,-.068,.093,plank)
    p.cyl(-k*.635,y-.273,.057,.031,.031,.031,iron,8,0,pi/2)
    if(open)f.cyl(X,y-.291,-.301,.038,.038,.147,iron,10,pi/2)
  }
  if(open)sweep(f,cord,samples(24,t=>[x+w*(t-.5),y-.29-.126*Math.sin(pi*t),-.301]),
    rope,{up:[0,0,1],closed:true,smooth:true,caps:true})
  f.box(x,y-1.24,-.101,1.68,.112,.632,sill)
  hatchHead(f,x,head)
}

// Set the timber frame back inside the masonry wall. A
// thin fan of gauged headers carries the spandrel of each work light.
function glazing(f,{x,y,width:w,height:h,rise}){
  const b=y-h/2,t=b+h-rise
  const p=retain(face(f,x,-.211),'goods-light')
  for(const k of sides){
    p.box(k*(w/2-.029),(b+t)/2,0,.058,t-b,.096,plank)
    p.box(k*(w/2-.069),(b+t)/2,.043,.021,t-b,.026,board)
  }
  p.box(0,b+.029,0,w,.058,.112,plank)
  for(let i=1;i<3;i++){
    const u=w*(i/3-.5),v=b+i*(t-b)/3
    p.box(u,(b+t)/2,0,.032,t-b,.039,iron)
    p.box(0,v,0,w,.024,.047,iron)
    for(const k of sides)p.box(u+k*.019,(b+t)/2,.016,.011,t-b,.014,old)
  }
  clearPane(f,x,(b+t)/2,w,t-b)
  clearPane(face(f,x,-.261,pi),0,(b+t)/2,w,t-b)
  f.box(x,b-.063,-.089,w+.21,.116,.503,old)
  f.box(x,b-.014,-.143,w+.135,.049,.484,old,0,0,.063)
  const quad=mouldings(f),stone=stoneBed(f,{joint:.006,arris:.005})
  const top=t+rise,arch=u=>[x+u*w/2,t+rise*(1-u*u)]
  for(let i=0;i<15;i++){
    const a=i/7.5-1,c=(i+1)/7.5-1,A=arch(a),B=arch(c)
    const u=[A[0],top],v=[B[0],top]
    quad(soot,[...A,0],[...B,0],[...B,-.394],[...A,-.394])
    for(const z of [0,-.394])quad(shade,[...A,z],[...B,z],[...v,z],[...u,z])
    quad(soot,[...A,-.206],[...B,-.206],[B[0],t,-.206],[A[0],t,-.206])
    stone.stone([A,B,[B[0]+.089*c,B[1]+.228],[A[0]+.089*a,A[1]+.228]],.021,.117,i%4?red:brick)
  }
  p.box(0,t-.025,0,w,.052,.107,plank)
}

function loft(f,x,id,level,door,open=false){
  const y=floor+1.42+level*3
  if(door)hatch(f,x,id,y,open)
  else f.opening({kind:'segmental',id,x,y:y+.125,width:1.19,height:1.4,rise:.156,lights:3,rows:3},a=>glazing(f,a))
}

function floorboards(p,flight){
  const {x,z,w,h,n,tread,sign}=flight,level=flight.y+h
  const a=x+sign*n*tread,l=Math.min(x,a),r=Math.max(x,a)
  const edge=depth/2-.119,end=width/2-.104,lo=z-w/2,hi=z+w/2
  // Return each joist into the trimming pair outside the well. The
  // floorboards break joints over alternate joists at the loading axis.
  const row=(u,v,b,t)=>{
    const count=Math.ceil((t-b)/.247),step=(t-b)/count
    for(let j=0;j<count;j++){
      const Z=b+(j+.5)*step
      let left=u
      for(let i=-3;i<=4;i++){
        const right=i===4?v:Math.min(v,(i-(j%2?.5:0))*3.24)
        if(right<=left)continue
        p.box((left+right)/2,level-.044,Z,right-left-.003,.088,step-.004,(i+3*j)%5?plank:board)
        for(const k of sides)p.cyl(left+.044,level,k*step*.32+Z,.005,.005,.003,iron,6)
        left=right
      }
    }
  }
  row(-end,end,-edge,lo)
  row(-end,end,hi,edge)
  row(-end,l,lo,hi)
  row(r,end,lo,hi)
  for(const v of [lo-.061,hi+.061])p.box(0,level-.231,v,width-.197,.293,.126,oak)
  for(const v of [l-.054,r+.054])p.box(v,level-.231,z,.124,.293,w,oak)
  for(let i=-14;i<=14;i++){
    const u=.81*i
    const spans=u>l&&u<r?[[-edge,lo],[hi,edge]]:[[-edge,edge]]
    for(const [b,t] of spans)p.box(u,level-.211,(b+t)/2,i%4?.122:.208,.249,t-b,oak)
  }
  if(flight===westFlight){
    for(const k of sides){
      p.box(0,level-.089,k*depth/2,width+.142,.178,.391,old)
      p.box(k*width/2,level-.089,0,.396,.178,depth,old)
    }
  }
}

function guard(p,x,z,w,y){
  const n=Math.ceil(w/1.61)
  for(let i=0;i<=n;i++)p.box(x+w*(i/n-.5),y+.479,z,.084,.981,.084,plank)
  for(const h of [.426,.925])p.box(x,y+h,z,w,.076,.069,board)
}

// Parallel lower loading walks with the first goods deck above the
// enclosed cut. Keep distinct access areas in plan. At the head of
// each stair the guard ends at the last riser and the walker can turn.
function access(p){
  for(const flight of [westFlight,eastFlight]){
    floorboards(p,flight)
    loftStair(p,flight)
  }
  p.obstacle(-.373,-3.191,22.147,.138)
  p.obstacle(.652,3.191,20.04,.138)
  p.obstacle(-11.416,0,.134,6.462)
  p.obstacle(10.67,0,.146,6.413)
  // The two southern arches beside the stair expose the string at
  // low level. Stops inside them prevent a fall through the well.
  p.obstacle(-7.79,4.924,7.398,.121)
  guard(p,-7.79,4.924,7.398,0)
  p.obstacle(3.126,-1.112,.104,4.237)
  p.obstacle(3.126,2.851,.104,.777)
  p.obstacle(5.773,.973,5.297,.104)
  const end=face(p,3.126,-1.112,pi/2)
  guard(end,0,0,4.237,floor+3)
  guard(p,-.373,-3.191,22.147,0)
  guard(p,.652,3.191,20.04,0)
  // Cleat the two rows of goods to the inner bay posts. The posts
  // carry a second beam beneath the floor at the left and right of
  // the broad aisle. Chain the running edges on the outward side.
  for(const k of sides){
    const z=3.191*k
    p.box(0,5.481,z,23.445,.201,.194,oak)
    p.box(0,5.613,z,23.541,.091,.244,board)
    for(let i=-3;i<=3;i++){
      const u=(i+.5)*3.24
      if(k>0&&i< -2)continue
      timber(p,[u,floor,z],[u,5.409,z],{width:.154,depth:.172,chamfer:.011})
      for(const j of sides)timber(p,[u,4.81,z],[u+j*.723,5.415,z],{width:.092,depth:.133,chamfer:.009})
      p.box(u,3.083,z,.194,.305,.203,iron)
      for(const j of sides)p.cyl(u,3.179,z+j*.104,.028,.028,.022,iron,8,0,pi/2)
    }
    const a=k<0?-11.416:-9.359
    for(const [l,r,y] of [[a,3.126,floor],[3.126,10.67,floor+3]]){
      const n=Math.ceil((r-l)/2.03)
      for(let i=0;i<=n;i++){
        const b=l+(r-l)*i/n
        p.box(b,y+.489,z,.061,1.002,.063,plank)
        if(i)sweep(p,cord,samples(16,t=>[b+(t-1)*(r-l)/n,y+.91-.119*Math.sin(pi*t),z]),rope,
          {closed:true,smooth:true,up:[0,0,1]})
      }
    }
  }
  guard(face(p,10.67,0,pi/2),0,0,6.382,floor+3)
  guard(end,0,0,4.237,floor)
}

function freight(p){
  // OA §3.2.22. Dry cargoes, kept clear of the lower walks. No
  // manifests for this particular day. Unmarked cases and tied sacks.
  for(const [x,z,n] of [[-6.981,-2.468,2],[-5.739,-2.468,1],[-4.497,-2.468,2],
    [-2.814,2.482,1],[-1.583,2.482,2],[2.462,-2.543,2],[2.462,-1.311,1]])
    crate(p,x,floor,z,n)
  for(const [x,z,n] of [[3.823,-2.468,2],[5.083,-2.468,2],[5.083,-1.295,1],
    [7.342,-2.376,1],[8.598,-2.376,1],[9.858,-2.376,2]])crate(p,x,floor+3,z,n)
  for(const [x,y,z] of [[-8,floor,-4.285],[.13,floor,-4.274],[-.468,floor+3,4.357],[7.499,floor+3,-4.322]])
    sacks(placed(p,x,z,0,y-1.005))
  // A ledger desk turned to the daylight in the west gable.
  const g=placed(p,-10.812,-1.629,pi/2,floor)
  for(const k of sides)for(const j of sides)g.box(k*.859,.489,j*.343,.077,.979,.074,oak)
  g.box(0,.976,0,1.928,.083,.878,board)
  // Ruled folios, with three narrow columns on the right of each
  // page. The marks indicate a used volume, not an invented account.
  const book=retain(face(g,-.077,.082,.109),'wharf-ledger')
  for(const k of sides){
    book.box(k*.207,1.027,0,.416,.017,.479,'#573825')
    book.box(k*.206,1.061,0,.388,.049,.452,'#b8a68c')
    for(let j=0;j<4;j++)book.box(k*.208,1.043+j*.012,0,.392,.002,.455,'#dbcaab')
    book.box(k*.206,1.089,0,.392,.007,.453,'#dfd0b4')
    book.box(k*.015,1.085,0,.027,.006,.451,'#d9c5a6',0,k*.39)
    for(const u of [.097,.134,.169])book.box(k*.205+u,1.093,0,.0012,.001,.415,'#9c5544')
    for(let i=-7;i<=7;i++){
      const z=i*.026
      book.box(k*.205,1.093,z,.368,.001,.001,'#7c8787')
      if(i+k>5||i===-7)continue
      for(let j=0;j<4;j++){
        const u=k*.205-.166+j*.053,z0=z-.009
        book.beam(u,1.094,z0,u+.011,1.094,z0-.009,.0018,iron)
        book.box(u+.022,1.094,z0-.003,.018+.006*Math.cos(i+j),.001,.004,iron,0,0,.164)
      }
    }
  }
  book.box(0,1.054,0,.018,.024,.461,'#5e3824')
  revolve(g,reliefColour(iron),[[1.019,.054],[1.026,.058],[1.081,.053],[1.095,.027],
    [1.113,.026],[1.117,.034],[1.126,.034],[1.126,.022],[1.087,.022]],
    {x:.56,z:-.144,steps:16,creases:[1,2,3,4,5,6,7]})
  g.beam(.56,1.095,-.144,.609,1.323,-.157,.009,oak)
  g.box(-.671,1.025,-.121,.193,.019,.178,'#876142')
  g.cyl(-.671,1.033,-.121,.037,.037,.071,iron,12)
  g.cyl(-.671,1.058,-.121,.031,.031,.019,'#b49059',12)
  g.obstacle(0,0,1.948,.889)
}

// Trusses over the upper store. An iron strap binds each tie to its
// king post. The two long braces stop at the purlins, short of the
// ridge, leaving room for the hoist line below the rafters.
function framing(p){
  const y=eaves-.262
  for(let i=-4;i<=3;i++){
    const x=(i+.5)*3.24,t=face(p,x,0,pi/2)
    timber(t,[-5.678,y,0],[5.678,y,0],{width:.256,depth:.228,colour:oak})
    timber(t,[0,y-.137,0],[0,y+3.084,0],{width:.227,depth:.231,colour:oak})
    for(const k of sides){
      timber(t,[k*5.602,y+.089,0],[0,y+3.061,0],{width:.217,depth:.209,colour:oak})
      timber(t,[k*.063,y+.187,0],[k*2.686,y+1.593,0],{width:.163,depth:.16,colour:plank})
      t.box(0,y+.135,k*.119,.089,.659,.022,iron)
      for(const d of [-.097,.288])t.cyl(0,y+d,k*.133,.027,.027,.023,iron,8,0,pi/2)
      for(const j of sides)t.cyl(j*2.686,y+1.593,k*.109,.022,.022,.04,iron,8,0,pi/2)
    }
    t.box(0,y-.168,0,.089,.034,.261,iron)
  }
  for(let j=-2;j<=2;j++)p.box(0,y+2.873-Math.abs(j)*.764,j*1.442,width-.362,.162,.152,oak)
}

export function goodsWarehouse(){
  const [a,b]=berth[2],[A,B]=berth[3],yaw=Math.atan2(b-B,A-a)
  const w=width,base=run(a,b,a+w*Math.cos(yaw),b-w*Math.sin(yaw))
  const s=placed(base,0,depth/2,0,quay-base.datum)
  const model=building(s,{id:'canal-wharf/goods',width:w,depth,eaves,wall:brick,
    roof:{rise,cover:slate},period:'1907',source:'OXWOCPBA figs 8, 10, 26, 28–30',
    inferred:'Storey heights, landing widths, north arcade, pre-infill openings, stair and floor construction, tackle and consignments'})
  s.footprint(0,-depth/2,w,depth)
  const centre=face(s,0,-depth/2)
  access(centre)
  freight(centre)
  framing(centre)
  pitch(s,0,eaves,-depth/2,w,depth,rise,slate,brick,[])
  for(const k of sides){
    const plane=face(s,k*w/2,-depth/2,k*Math.PI/2)
    gableFace(plane,{width:depth,base:floor,eaves,rise,wall:brick,thickness:.394})
    const f=model.elevation(k<0?'water':'yard',plane,{width:depth,base:floor,top:eaves+rise})
    for(const j of [-1,0,1])for(let l=0;l<2;l++)loft(f,j*3.14,'bay-'+(j+1)+'-'+l,l,!j&&(k<0||!l),!l)
    vent(f,k<0)
    f.box(0,eaves-.084,.024,depth,.165,.18,brick)
    const r=k<0?3.35:1.84,d=.69
    bow(f,'boat-arch',0,r,.57,k<0?1.84:1.73,floor-.174,d,.284)
    for(const side of sides){
      const pier=(u,v,top,bottom=-1.49)=>{
        f.box(side*(u+v)/2,(bottom+top)/2,-d/2,v-u,top-bottom,d,stone)
        if(bottom<0)f.obstacle(side*(u+v)/2,-d/2,v-u,d)
      }
      if(k<0)pier(r,depth/2,floor-.174)
      else{
        pier(r,3.46,floor-.174)
        pier(4.75,depth/2,floor-.174)
        pier(3.46,4.75,floor-.174,2.24)
        f.part('landing-'+(side+1),{kind:'passage',x:side*4.105,y:1.12,width:1.29,height:2.24})
      }
    }
  }
  // Return each arcade into the two end walls. The floor is carried by
  // paired bearers spanning between opposed piers, clear of the boat.
  const bay=(w-1.38)/7,r=1.13
  for(const k of sides){
    const plane=face(s,0,k>0?0:-depth,k>0?0:pi)
    plane.cut=facade(plane,w-.788,eaves,floor,brick,.394)
    const f=model.elevation(k>0?'front':'rear',plane,{base:floor})
    const pier=bay-2*r
    for(let i=-3;i<=3;i++){
      const x=i*bay
      bow(f,'loading-'+(i+3),x,r,1.33,1.006,floor-.174,.84,.204)
      for(let l=0;l<2;l++)loft(f,x,'loft-'+(i+3)+'-'+l,l,i===0,true)
    }
    for(let i=0;i<=7;i++){
      const u=i===0?.25:i===7?-.25:0
      const x=(i-3.5)*bay+u*pier,b=pier*(u?.5:1)
      f.box(x,.77,-.42,b,2*(floor-.174-.77),.84,stone)
      f.obstacle(x,-.42,b,.84)
      if(k===1){
        if(x<westFlight.x&&x>westFlight.x-westFlight.n*westFlight.tread)
          f.box(x,floor-.423,-depth/2-.899,.241,.297,depth-3.478,plank)
        else f.box(x,floor-.423,-depth/2,.241,.297,depth-1.68,plank)
      }
    }
    eavesGutter(f,w,eaves-.078)
    for(const x of [-1.62,1.62])fallPipe(f,x,eaves-.079,.124)
    wharfHoist(f,{y:9.037,reach:2.295,drop:k>0?4.895:4.371})
  }
}
