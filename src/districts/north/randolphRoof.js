import {Color} from 'three'
import {retain} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {gableFace} from '../../architecture/gable.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {mouldings} from '../../architecture/nearby.js'
import {half,centre,wing,recess,east,west,back,tower,cornice,lower,wall,
  stone,iron,slate,lead,courses,drain} from './randolphFabric.js'
import {randolphLight as light,randolphDetail} from './randolphLights.js'

// Earth plan and the north and east LiDAR cuts. The long ridges run
// south from the two hipped ends. The gable over Magdalen Street belongs
// to the second window group in from the corner, not the end bay.
function cutGable(model,f,id,width,base,eaves,apex){
  const g=model.elevation(id,f,{width,base,top:apex})
  gableFace(g,{width,base,eaves,rise:apex-eaves,wall})
  runMoulding(g,{plane:'elevation',colour:'#ba9e79',
    path:[[-width/2,eaves,.018],[0,apex,.018],[width/2,eaves,.018]],
    section:profile(-.085,-.159).projection(.158).fillet(.097).ovolo(.043,.041)
      .projection(.019).fillet(.074).weather(.204,.015).points})
  retain(g,'gable-finial').cyl(0,apex+.046,.008,.079,.084,.102,stone,10)
  return g
}

// The box of the sash sits just clear of the pitch. Throw the cheek
// back to the roof, then intersect both slopes in the wing's roof pass.
function dormer(model,p,wings,id,x,z,yaw,y,side=1){
  const f=face(p,x,z,yaw),w=1.883*side,top=y+1.768,rise=1.395*side,reach=2.648
  const g=model.elevation(id,f,{width:w,base:y-.437,top,skin:true,wall:slate})
  light(g,'window',0,y,w-.182,1.638,'dormer',2)
  const [a,b]=f.point(0,-reach/2+.079)
  wings.push({x:a,z:b,y:top,width:reach+.158,depth:w+.226,rise,yaw:yaw+pi/2})
  const draw=mouldings(f,640),panel=new Color(slate)
  draw(panel,[-w/2,top,0],[w/2,top,0],[0,top+rise-.066,0])
  for(const k of sides){
    const x=k*w/2
    draw(panel,[x,y-.437,0],[x,top,0],[x,top,-1.728])
    f.beam(k*(w/2+.095),top-.003,.116,0,top+rise+.041,.116,.081,lead)
    f.box(x,(y-.437+top)/2,.024,.09,top-y+.437,.124,lead)
  }
  f.box(0,y-.082,.069,w+.152,.117,.19,lead)
  f.box(0,top-.074,.048,w+.17,.099,.194,lead)
}

function stack(p,x,z,yaw,h,n,bed){
  const g=retain(face(p,x,z,yaw),'hotel-stack',380),w=n*.432+.213,d=.783
  g.box(0,(h+bed)/2,0,w,h-bed,d,wall)
  for(const [u,a,b] of [[-1.342,.134,.108],[-.513,.089,.106],[-.336,.128,.182],
    [-.202,.118,.289],[-.068,.151,.212]])
    g.box(0,h+u,0,w+b,a,d+b,u===-.068?stone:wall)
  // Short flue collars at the crown rather than tall rows of pots.
  for(let i=0;i<n;i++){
    const u=(i-(n-1)/2)*.432
    g.cyl(u,h+.099,0,.148,.172,.201,'#ba9975',12)
    g.cyl(u,h+.212,0,.173,.166,.067,'#c9a782',12)
    g.cyl(u,h+.248,0,.124,.124,.008,'#423830',12)
  }
  g.flue(n%2?0:.216,h+.252,0)
}

function mainGable(p,model,wings){
  const y=17.82,apex=23.683
  const g=cutGable(model,face(p,0,-recess),'tower',tower,lower,y,apex)
  light(g,'twin',0,14.771,1.61,2.066,'lancet',2,15.97,true)
  for(const k of sides){
    light(g,'room-'+k,k*2.064,14.761,.817,2.076,'lancet',1,15.97,true)
    // The pipe starts alongside the stone skew, continues through the
    // high string and turns off the reading-room parapet below.
    drain(g,k*2.985,20.069,4.127)
    stack(p,k*2.995,-3.39,pi/2,23.188,3,14.47)
    stack(p,k*3.058,-11.305,pi/2,22.793,2,14.47)
    const q=face(p,k*tower/2,-(recess+back)/2,k*pi/2)
    q.box(0,(y+lower)/2,-.086,back-recess,y-lower,.178,wall)
  }
  light(g,'triple',0,18.151,2.085,1.754,'lancet',3,19.319,true)
  randolphDetail(g,'rose',0)
  courses(g,[15.97,17.821],[0,0])
  courses(g,[19.43],[0,0],tower*(apex-19.43)/(apex-y))
  const rear=cutGable(model,face(p,0,-back,pi),'tower-rear',tower,lower,y,apex)
  light(rear,'room',0,15.096,1.97,1.968,'segmental',2)
  light(rear,'attic',0,18.332,1.578,1.876,'lancet',2,19.567,true)
  wings.push({y:lower,x:0,z:-(back+recess)/2,width:centre*2+.7,depth:back-recess+.6,rise:6.51},
    {y,x:0,z:-(back+recess)/2,width:back-recess-.108,depth:tower,rise:apex-y-.079,yaw:pi/2})
  for(const k of sides){
    for(const [i,u] of [5.117,8.223].entries()){
      dormer(model,p,wings,'central-'+k+'-'+i,k*u,-recess-.069,0,15.313)
      dormer(model,p,wings,'central-yard-'+k+'-'+i,-k*u,-back+.082,pi,15.354)
    }
    stack(p,k*6.611,-8.919,0,22.684,4,14.46)
  }
}

function magdalenGable(p,model,wings){
  const axis=-east/2+5.62,apex=22.802
  const g=cutGable(model,face(p,-half,axis,-pi/2),'magdalen-gable',5.34,cornice,cornice,apex)
  light(g,'triple',0,17.787,1.846,1.557,'lancet',3,18.783,true)
  light(g,'rose',0,20.01,.752,.752,'rose')
  for(const y of [17.59,18.783])courses(g,[y],[0,0],g.w*(apex-y)/(apex-cornice))
  wings.push({x:-half+2.257,z:axis,y:cornice,width:4.416,depth:5.34,rise:apex-cornice-.074})
  for(const k of sides)stack(p,-half+.786,axis+k*2.774,0,24.079,3,17.26)
}

// Moore's low hall. The glazed lantern and paired vents are inferred
// from roof traces between the ranges and the surviving light court.
function ballroom(p){
  p.box(0,6.755,-16.92,centre*2+.187,.156,10.282,lead)
  for(const x of [-6.736,0,6.736]){
    const w=x?2.071:5.606,d=x?3.136:5.118,z=x?-18.833:-18.422,h=x?.583:1.382
    const f=face(p,x,z)
    f.box(0,6.97,0,w,.449,d,'#84776b')
    const y=7.178
    roofPlanes(f,{wings:[{width:d,depth:w,y,rise:h,hip:w*.35,yaw:pi/2}],
      colour:'#748082',thickness:.057})
    for(const k of sides){
      for(let j=-3;j<=3;j++){
        const a=(d-.7*w)*j/6
        f.beam(k*w/2,y+.021,a,0,y+h+.021,a,.062,iron)
      }
      for(const j of sides)f.beam(k*w/2,y+.021,j*d/2,0,y+h+.021,j*(d-.7*w)/2,.067,iron)
    }
    f.box(0,y+h+.097,0,.214,.16,d-.7*w+.17,lead)
  }
}

export function hotelRoofs(p,model){
  const wings=[]
  mainGable(p,model,wings)
  magdalenGable(p,model,wings)
  for(const k of sides){
    const x=k*(centre+half)/2,d=k<0?east:west,rise=k<0?6.697:6.258
    wings.push({x,z:-d/2,y:cornice,width:d+.61,depth:wing+.61,yaw:pi/2,rise,hip:4.692})
    dormer(model,p,wings,'hip-'+k,x,-.114,0,18.232)
    dormer(model,p,wings,'south-hip-'+k,x,-d+.112,pi,18.232)
    const stations=k<0?[3.141,12.937,17.932,23.641,25.599]:[5.859,14.667]
    for(const [i,u] of stations.entries())
      dormer(model,p,wings,'flank-'+k+'-'+i,k*(half-.103),-u,k*pi/2,18.218,u>23?.871:1)
    for(const [i,u] of (k<0?[13.511,18.652,23.418]:[13.639,17.852]).entries())
      dormer(model,p,wings,'inner-'+k+'-'+i,k*(centre+.12),-u,-k*pi/2,18.232,.93)
    // Broad stacks standing above the hips of the two end blocks.
    for(const j of sides)stack(p,x+j*(k<0&&j<0?2.155:4.142),-3.565,pi/2,k<0?25.673:24.858,6,cornice-.17)
    for(const j of sides)stack(p,x+j*2.231,-d+.588,0,k<0?24.459:22.444,4,cornice-.17)
    for(const u of (k<0?[15.568,21.211]:[10.914]))
      stack(p,x,-u,0,k<0?26.559:24.933,5,cornice-.17)
  }
  roofPlanes(p,{wings,colour:slate,thickness:.089,flashing:lead})
  ballroom(p)
}
