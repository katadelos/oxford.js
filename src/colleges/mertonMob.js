import {Color} from 'three'
import {openingRow} from '../architecture/openingRow.js'
import {building} from '../architecture/building.js'
import {face,pitch,sides,pi} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {stockLoft} from '../architecture/geometry/stock.js'
import {portals} from '../architecture/portal.js'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {facingDepth,facade} from '../core/facade.js'

const ash='#c5af89',trim='#dfcca8',edge='#ab906a',iron='#4e4b44',cover='#766d60'
const rubble=material('rubble','#b4a080'),dress=material('weatheredAshlar',ash)
const source='OS XXXIII.15.23 and college inset. Taunt, Oxfordshire History Centre POX0092037, POX0091338 (1885), POX0091349, POX0092060 (1890), POX0092026 (1895).'
const inferred='Roof pitches, glass divisions and external and service elevations estimated. Court openings scaled from the four corners.'

// Taunt's south-west view. Each of the four great library dormers has
// four bays across the front and one on each splay. The upper lights
// have shorter heads. Carry the coping and its round merlons round both.
function readingBay(f,order,id,x){
  const g=face(f,x,0),pale=material('ashlar','#dfd0b5')
  const plan=[[-1.67,-3.34],[-1.67,-.46],[-1.15,.08],[1.15,.08],[1.67,-.46],[1.67,-3.34]]
  f.part(id,{kind:'bay',x,y:8.79,width:3.34,height:3.32,projection:.08})
  const bay=facetedBay(f,g,{id,plan,front:2,base:7.13,top:10.45,wall:pale})
  for(const p of bay.leaves.slice(1,4)){
    const n=p===bay.front?4:1
    const light={tiers:[{head:1.34,round:true,rise:.17},{round:true,rise:.17}]}
    order.window(p,{id:'desks',x:0,sill:7.57,width:p.w-.114,height:2.43,rise:.098,
      jamb:.069,rail:.092,mullion:.106,design:{lights:Array(n).fill(light)},pitch:.165,stone:pale.tint})
    for(let j=0;j<n;j++)p.cyl(p.w*((j+.5)/n-.5),10.447,-.117,.164,.164,.212,{ornament:pale.tint},12,0,pi/2)
  }
  for(const y of [7.32,10.16])bay.band(y,new Color(trim),[[0,-.083],[.087,-.045],[.109,.041],[.07,.083],[0,.085]])
  g.box(0,10.453,-1.89,3.13,.055,2.89,iron)
}

// The paired upper and lower openings of the rooms stop at their own
// label ends. The much narrower single lights mark the stair positions.
function rooms(f,order,lower,upper){
  for(const [storey,list] of [lower,upper].entries())for(const [j,[x,n]] of list.entries()){
    const w=.57*n+.087,h=storey?1.57:1.84,y=storey?5.37:1.92
    f.opening({id:'room-'+storey+'-'+j,kind:'square',x,y,width:w,height:h,lights:n,rows:5,bars:0,trim:dress})
    if(!storey||n>2)order.label(f,{x,spring:y+h/2+.063,width:w+.175,drop:.267,stops:false})
  }
}

function drain(f,x,h){
  f.cyl(x,h/2,.167,.058,.058,h,iron,8)
  for(let i=.68;i<h;i+=1.96)f.cyl(x,i,.167,.083,.083,.092,iron,8)
  f.cyl(x,h-.217,.167,.166,.074,.253,iron,8)
}

function lamp(f,x){
  f.beam(x,2.94,.02,x,3.46,.89,.047,iron)
  f.box(x,3.46,.493,.068,.057,.991,iron)
  f.cyl(x,3.702,.89,.248,.157,.48,'#b4ab8c',4,0,0,pi/4)
  for(const dx of sides)for(const dz of sides)
    f.beam(x+dx*.11,3.47,.89+dz*.11,x+dx*.175,3.94,.89+dz*.175,.032,{ornament:iron})
  f.cyl(x,4.004,.89,.075,.322,.157,iron,4)
  f.ball(x,4.139,.89,.062,.093,.062,iron)
}

function attic(f,x,h,pitch){
  const g=face(f,x,-.82),base=h+.82*pitch,top=base+1.43
  const end=2.29/pitch
  g.box(0,base+.71,-.72/pitch-.08,1.52,1.44,1.44/pitch-.16,'#4e3a2d')
  g.gable(0,top,-end/2,end,.86,1.52,'#473a2e',pi/2)
  for(const k of sides){
    g.box(k*.39,top+.41,-end/2,1.29,.083,end+.271,cover,0,-k*.83)
    g.beam(k*.839,top-.041,.091,0,top+.894,.091,.108,'#392e25')
  }
  const attic=f.elevation('attic-'+x,g,{skin:true,base,top,width:1.52,wall:material('wood','#46382f')})
  attic.opening({id:'casement',x:0,y:base+.706,width:1.29,height:1.113,
    kind:'casement',lights:2,rows:2,trim:material('wood','#312a24')})
}

// POX0091338 and Commons “Merton College, Oxford (Mob Quad).jpg”.
// The square base fills the seam between the two courtside eaves.
// A deep slit continues on the flat above the oversailing stone band.
function chapelStair(north){
  const t=face(north,-10.21,.92)
  t.box(0,5.58,0,2.68,13.76,2.68,dress)
  t.obstacle(0,0,2.68,2.68)
  for(const [y,w,h,c] of [[12.42,2.81,.16,edge],[12.55,2.92,.13,iron],[12.71,2.66,.22,dress]])
    t.box(0,y,0,w,h,w,c)
  const east=face(t,1.5,0,pi/2)
  facade(east,2.66,12.41,6.91,dress)(0,9.83,.208,1.24)
  east.box(0,9.83,-.141,.208,1.24,.03,'#3b3128')
  t.cyl(0,14.06,0,1.01,1.01,2.94,ash,8)
  for(let i=0;i<8;i++){
    const a=(i+.5)*pi/4,g=face(t,1.168*Math.sin(a),1.168*Math.cos(a),a)
    const cut=facade(g,.97,15.49,12.78,dress)
    if(i===1||i===7){
      cut(0,14.41,.175,.81)
      g.box(0,14.41,-.125,.18,.82,.048,iron)
    }
  }
  t.cyl(0,15.52,0,1.381,1.36,.146,iron,8)
  t.cyl(0,16.56,0,.085,1.376,2.01,'#575452',8)
  t.cyl(0,17.61,0,.164,.196,.193,dress,8)
  t.ball(0,17.84,0,.157,.228,.157,ash)
}

// Keep each face of the sloping ashlar flat. Nine beds and the small
// joint recess are inferred within the stair's existing octagon.
function stairCap(){
  const ring=(t,cut=0)=>Array.from({length:8},(_,i)=>{
    const r=(1.69-.78*t-cut)/3.38
    return [r*Math.sin(i*pi/4),t-.5,r*Math.cos(i*pi/4)]
  })
  const beds=[ring(0)]
  for(let i=1;i<9;i++){
    const t=i/9
    beds.push(ring(t-.002),ring(t,.007),ring(t+.002))
  }
  return stockLoft('mob-stair-cap',[...beds,ring(1)])(material('weatheredAshlar','#918571'))
}

export function mobQuad(ground){
  const portal=portals({stone:ash,trim})
  const order=gothicOrder(ground.level(703,431),{stone:ash,trim,edge,style:'decorated'})
  // Bearings run left to right as seen from the court. Split only the
  // masonry below the arch so the library light spacing survives above it.
  function wing(id,a,b,A,B,d,h,rise,gate,library=false){
    const mid=face(ground.level((a+A)/2,(b+B)/2),(a+A)/2,(b+B)/2,Math.atan2(b-B,A-a))
    const w=Math.hypot(B-b,A-a),front=face(mid,0,d/2),core=d-2*facingDepth
    // Sloping ashlar on the treasury and its stair, Memorials of
    // Oxford, vol. I, Merton College, Treasury.
    const roof=id==='treasury'?material('weatheredAshlar','#938977'):material('tile',cover)
    const model=building(front,{id:'merton/'+id,period:1903,width:w,depth:d,eaves:h,
      joins:id==='treasury'?[{to:'merton/mob-east',axis:true}]:undefined,
      wall:rubble,roof:{rise,cover:roof},source,inferred})
    const [x,clear,head]=gate??[0,0,0]
    mid.footprint(0,0,w,d)
    for(const k of sides){
      const span=(w-clear)/2-k*x,u=k*(w-span)/2
      mid.box(u,h/2-.73,0,span,h+1.46,core,rubble)
      mid.obstacle(u,0,span,d)
    }
    if(gate)mid.box(x,(head+h)/2,0,clear,h-head,core,rubble)
    pitch(mid,0,h,0,w,d,rise,roof,rubble)
    const faces=[front,face(mid,0,-d/2,pi)].map((plane,j)=>{
      const f=model.elevation(j?'rear':'front',plane,{base:-1.46})
      f.cut=facade(f,w,h,-1.46,(u,y,z,width,height,depth)=>{
        const split=library?Math.max(y-height/2,Math.min(y+height/2,3.94)):y+height/2
        for(const [low,high,c] of [[y-height/2,split,rubble],[split,y+height/2,dress]])
          if(high-low>.001)f.box(u,(low+high)/2,z,width,high-low,depth,c)
      })
      if(gate){
        f.passage={id:'arch',x:j?-x:x,width:clear,bottom:-1.46,top:head}
        f.cut(f.passage.x,(head-1.46)/2,clear,head+1.46)
      }
      f.box(0,h-.083,.046,w,.13,.21,iron)
      return f
    })
    if(gate){
      portal(faces[0],{id:'arch',x,width:clear,height:head,spring:head-.49*clear,depth:d})
      for(const k of sides)mid.box(x+k*(clear/2+.026),head/2-.24,0,.055,head+.48,d,dress)
    }
    return faces
  }
  function door(f,x){
    portal(f,{id:'door-'+x,x,width:1.31,height:2.59,spring:1.79})
    f.box(x,.041,.181,1.73,.119,.48,dress)
  }
  function lancets(f,start,count,step){
    openingRow(f,{id:'library',start,count,step,pier:.68,end:.25,clear:[f.passage],window:{sill:4.29,
      width:.721,height:2.324,rise:.47,jamb:.079,pitch:.183,design:{rise:.348,cusps:3}}},order.window)
  }

  // South and west reading rooms, 1371–78, dormers c.1623 (NHLE 1369662).
  // The west run ends with a broad stair window and two timber dormers.
  const [south,grove]=wing('mob',715.63,455.91,692.09,462.13,8.65,7.21,3.88,[-4.31,2.42,2.99],true)
  lancets(south,-9.72,11,1.684)
  rooms(south,order,[[-8.35,2],[-1.77,1],[2.14,2]],[])
  door(south,6.12)
  order.label(south,{x:6.12,spring:2.92,width:1.94,drop:.41})
  readingBay(south,order,'east-desk',-5.81)
  readingBay(south,order,'west-desk',3.62)
  drain(south,-6.91,7.21)
  drain(south,4.57,7.21)
  lamp(south,-4.31)
  lancets(grove,-10.9,14,1.68)
  rooms(grove,order,[[-9.88,2],[-6.52,2],[-3.06,1],[.29,2],[8.94,2]],[])
  door(grove,-1.39)
  const [west,walk]=wing('mob-west',692.97,463.96,685.58,437.56,8.58,7.21,3.88,[11.445,2.18,2.92],true)
  lancets(west,-6.615,8,1.662)
  rooms(west,order,[[-4.04,2],[-2.01,1],[2.19,1],[5.41,2]],[[9.29,4]])
  door(west,.09)
  readingBay(west,order,'south-desk',-3.67)
  readingBay(west,order,'north-desk',2.73)
  drain(west,-.94,7.21)
  drain(west,7.61,7.21)
  for(const x of [8.18,12.09])attic(west,x,7.21,7.76/8.58)
  lancets(walk,-6.965,12,1.681)
  rooms(walk,order,[[-8.25,2],[-4.59,2],[-1.04,1],[3.96,2],[8.64,2]],[])

  // POX0091338 and POX0092060 overlap at the lantern above the central
  // door. Four lights at each end, two single lights above the stair.
  const [north,back]=wing('mob-north',688.7,431.53,706.08,428.02,6.28,6.84,3.88)
  rooms(north,order,[[-8.14,1],[-6.49,2],[-4,2],[1.97,2],[4.73,2],[6.89,1]],
    [[-6.56,4],[-2.56,1],[.44,1],[5.32,4]])
  chapelStair(north)
  door(north,-1.29)
  lamp(north,-1.29)
  drain(north,-2.31,6.84)
  for(const x of [-6.71,-3.28,.06,4.93])attic(north,x,6.84,7.76/6.28)
  rooms(back,order,[[-6.37,2],[-1.62,2],[3.18,1],[6.38,2]],[[-6.37,3],[-1.62,2],[3.18,1],[6.38,2]])
  for(const x of [-4.16,5.33]){
    north.box(x,10.12,-3.14,1.04,3.37,.751,rubble)
    north.box(x,11.76,-3.14,1.23,.186,.94,dress)
    for(const k of sides)north.cyl(x+k*.226,12.07,-3.14,.135,.153,.53,iron,8)
  }

  // The low doorway between the north gable and the treasury sits
  // under an octagonal stair. The chapel closes the other side.
  const [treasury,pateyWall]=wing('treasury',709.72,418.18,712.04,432.03,7.88,8.59,3.5)
  const turret=face(north,10.28,1.13)
  turret.cyl(0,3.17,0,1.28,1.28,8.21,dress,8)
  turret.cyl(0,7.29,0,1.64,1.64,.17,dress,8)
  turret.box(0,8.72,0,3.38,2.85,3.38,stairCap())
  turret.obstacle(0,0,2.54,2.54)
  for(let i=0;i<8;i++){
    const a=(i+.5)*pi/4
    const p=face(turret,1.393*Math.sin(a),1.393*Math.cos(a),a)
    const cut=facade(p,1.154,7.24,-1.14,rubble)
    for(const y of i===7?[2.73,5.17]:i===6?[6.21]:[]){
      cut(0,y,.156,.881)
      p.box(0,y,-.126,.156,.881,.048,'#463f36')
    }
  }
  north.box(9.18,2.63,-.52,.664,7.26,1.08,rubble)
  north.obstacle(9.18,-.52,.664,1.08)
  door(north,8.46)
  rooms(treasury,order,[],[[4.41,1]])
  rooms(pateyWall,order,[],[[-4.37,1],[.37,1]])
  const [east,yard]=wing('mob-east',712.04,432.03,718.22,456.11,7.77,7.33,3.69,[-10.64,2.35,2.92])
  rooms(east,order,[[-6.38,2],[-3.08,2],[2.09,1],[6.79,1]],
    [[-6.38,2],[-3.08,2],[.23,1],[2.77,2],[6.74,1]])
  door(east,.23)
  for(const x of [-7.2,-4.57,-1.88,1.54,5.02])attic(east,x,7.33,7.38/7.77)
  for(const x of [-5.49,3.49]){
    east.box(x,10.61,-3.86,.964,3.19,.782,rubble)
    east.box(x,12.16,-3.86,1.17,.21,.938,dress)
  }
  drain(east,1.38,7.33)
  rooms(yard,order,[[7.33,2]],[[7.33,1],[10.69,1]])

  // Patey's gateway seen from beside the Hall, POX0092026. The low
  // four-centred head is approximated by a depressed two-centred arch.
  const [patey,front]=wing('patey',714.12,426.71,721.42,424.8,3.09,6.75,1.65,[-.15,2.95,3.21])
  for(const [f,x] of [[patey,-.15],[front,.15]]){
    f.box(0,3.76,.071,7.58,.184,.29,dress)
    f.box(0,6.89,.06,7.64,.217,.35,dress)
    order.window(f,{id:'pair',x,sill:4.14,width:1.37,height:1.87,rise:.185,
      design:{lights:Array(2).fill({rise:.29,cusps:3})},pitch:.148})
    order.label(f,{x,spring:6.09,width:1.64,drop:.257})
  }
  // Stair of the sacristy, on the west jamb, identified in the
  // college kitchen ventilation review 5025511, p.13. Taunt shows its
  // ashlar cap and finial above the string of the bridge.
  const stair=face(patey,-3.05,.25)
  stair.cyl(0,3.06,0,1.19,1.19,8.17,ash,8)
  stair.cyl(0,7.13,0,1.28,1.28,.179,trim,8)
  stair.cyl(0,7.98,0,.094,1.28,1.53,'#a49072',8)
  stair.ball(0,8.79,0,.116,.168,.116,ash)
  stair.obstacle(0,0,2.11,2.11)
  lamp(patey,-.15)
  const [service]=wing('mob-service',723.16,455.22,718.25,442.03,7.31,7.31,2.75)
  rooms(service,order,[[-3.89,2],[2.39,2]],[[2.32,2],[-3.58,2]])
  const [annex]=wing('mob-return',718.8,463.18,726.19,461.29,4.72,5.94,1.78)
  rooms(annex,order,[[-2.04,2],[1.78,2]],[])
  annex.opening({id:'loft',kind:'square',x:0,y:4.72,width:1.28,height:1.44,lights:2,bars:0})
  order.finish()
}
