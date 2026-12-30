import {material,reliefColour} from '../architecture/materials.js'
import {face,pi,sides} from '../architecture/range.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {roofPlanes,roofFootprint} from '../architecture/roofs/roofPlanes.js'
import {carving} from '../architecture/ornament/relief.js'
import {loft,samples,sweep,revolve} from '../architecture/geometry/surfaces.js'
import {retain} from '../core/placement.js'
import {brick,tile,stone,cream} from './norhamSite.js'

const wall=material('brick',brick),stonework=reliefColour(stone,'ashlar')
const lead=material('lead','#777779'),trim=material('paint',cream)
const edge=.324,thick=.084

// The light strip along each hip in the Builder photograph runs
// straight to the foot of the raised deck. Cut the four planes off
// there. The setback of the unseen back edge is estimated.
function deck(f){
  const g=retain(f,'deck-rail',380)
  const h=13.14,a=2.31,b=.681
  g.box(0,h-.054,0,4.816,.108,1.482,lead)
  const metal=reliefColour(lead)
  const rim=[[-a,h,b],[a,h,b],[a,h,-b],[-a,h,-b]]
  course(g,metal,rim,[[.031,.006],[.03,-.075],[.037,-.083],[.069,-.083],
    [.069,-.066],[.062,-.066],[.062,-.006],[.053,.006]],{loop:true,caps:false})
  // Five standards on each long side. Seat the square bars in the
  // bottom rail and carry the cap round a single pair of corner posts.
  for(const k of sides){
    for(const [y,w,d] of [[h+.059,.091,.106],[h+.672,.083,.102]]){
      g.box(0,y,k*b,2*a,w,d,trim)
      g.box(k*a,y,0,d,w,2*b,trim)
    }
    for(let i=-12;i<=12;i++){
      const x=a*i/12,standard=i%6===0,w=standard?.121:.037
      g.box(x,h+.363,k*b,w,.71,w,trim)
      if(standard){
        g.box(x,h+.731,k*b,.152,.036,.152,trim)
        g.box(x,h+.769,k*b,.11,.04,.11,trim)
      }
    }
    for(let i=-3;i<=3;i++)g.box(k*a,h+.363,b*i/4,.037,.71,.037,trim)
  }
}

// The front of each dormer is almost flush with the masonry below.
// Turn its cornice into the cheek and fit both rakes to a common ridge.
// Thin lead returns on the front and outer edge lap the paint.
export function dormerPediment(d){
  const g=retain(d,'dormer-roof',380),a=.879,y=11.03
  const paint=reliefColour(trim),metal=reliefColour(lead)
  const bed=profile(-.016,-.084).projection(.068).fillet(.018).ovolo(.036,.032)
    .projection(.051).drip(.023,.007).projection(.034).fillet(.034).weather(.196,.019)
  course(g,paint,[[-.771,y,-1.21],[-.771,y,0],[.771,y,0],[.771,y,-1.21]],bed.points)
  const path=[[-a,y,.109],[0,y+.543,.109],[a,y,.109]]
  carving(g,{colour:trim,range:640}).slab([[-a,y],[0,y+.543],[a,y]],-.172,.198)
  sweep(g,paint,path,[[-.064,-.129],[-.064,-.033],[-.049,-.021],[-.037,-.021],
    [-.037,-.004],[-.019,.012],[-.014,.013],[-.014,.041],[.047,.041],[.047,-.129]],
    {up:[0,0,1],closed:true,caps:true})
  sweep(g,metal,path,[[-.075,-.114],[-.075,.055],[-.04,.055],[-.04,.049],
    [-.068,.049],[-.068,-.114]],{up:[0,0,1],closed:true,caps:true})
  for(const k of sides){
    // Shallow cheek lead below the triangular roof, through to the
    // parent tiles. Fold the forward edge over the end of the casing.
    const x=k*.772
    g.box(x,10.729,-.843,.076,.652,1.502,lead)
    g.box(x,10.723,-.065,.076,.631,.198,trim)
    g.box(k*.814,10.725,-.193,.008,.622,.091,lead)
  }
}

// Plain shafts with broad caps, rather than oversailing chimney pots.
// POX0331920 resolves the short dark throats above the western hip.
// Count, throat size, folds and wash of the cap are inferred.
function stack(p,model,depth,id,x,z,w,d){
  model.part(id,{kind:'chimney',x,y:12.504,z:z-depth/2,width:w,depth:d,height:4.14})
  const g=face(p,x,z,w<d?pi/2:0),a=Math.max(w,d)/2,b=Math.min(w,d)/2
  g.box(0,12.393,0,2*a,3.944,2*b,wall)
  const ring=(y,t)=>[[-a-t,y,b+t],[a+t,y,b+t],[a+t,y,-b-t],[-a-t,y,-b-t]]
  loft(g,stonework,[[14.365,0],[14.38,.038],[14.636,.038],[14.663,.048],
    [14.663,.079],[14.657,.086],[14.663,.093],[14.663,.142],[14.67,.148],
    [14.719,.148],[14.726,.141],[14.795,.003]].map(([h,t])=>ring(h,t)),{smooth:false,caps:true})
  for(const i of [-1,0,1]){
    const u=i*a*.65
    revolve(g,stonework,[[14.79,.152],[14.846,.143],[14.854,.152],[14.887,.152],
      [14.89,.119],[14.795,.119]],{x:u,steps:18,creases:[1,2,3,4]})
    g.cyl(u,14.799,0,.119,.119,.006,'#3f3530',18)
  }
  p.flue(x,14.89,z)
  return {plan:roofFootprint({x,z,width:w,depth:d})}
}

export function roof(p,model,{width,depth,eaves,rise,centre,breakWidth,offset,axes,upper}){
  const w=width/2+edge,d=depth/2+edge,front=depth/2+offset
  const wings=[{width:w*2,depth:d*2,y:eaves+thick,rise:rise-thick,hip:d}]
  const faces=[]
  // Take each dormer back to the ridge side of its actual valley.
  // At both outer corners the little roofs meet each other first.
  const reach=3.86
  for(const x of axes)wings.push({x,z:d-reach/2,yaw:pi/2,width:reach,depth:1.926,y:11.084,rise:.598})
  for(const k of sides){
    for(const z of [-3.65,3.65])wings.push({x:k*(w-reach/2),z,width:reach,depth:1.926,y:11.084,rise:.598})
    // The middle head on the end walls is segmental. Carry its lead
    // around the crown and intersect the barrel with the hipped roof.
    const r=(1.86**2+.887**2)/(2*.887)
    const arc=samples(32,t=>{
      const z=(2*t-1)*1.68
      return [11.22+.887-r+Math.sqrt(r*r-z*z)+.087,z]
    })
    for(let i=1;i<arc.length;i++){
      const at=(j,u)=>[k*u,...arc[j]]
      faces.push({points:[at(i-1,w),at(i,w),at(i,w-5.18),at(i-1,w-5.18)],colour:lead})
    }
  }
  const centreZ=front-3.57
  const corners=(a,b,h)=>[[-a,b],[a,b],[a,-b],[-a,-b]].map(([x,z])=>[x+centre,h,z+centreZ])
  const foot=corners(breakWidth/2+.368,3.938,upper+thick),top=corners(2.4,.732,13.14)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    faces.push([foot[i],foot[j],top[j],top[i]])
  }
  // Four caps visible to the east in 1897. The reverse view in
  // POX0331920 suggests another pair. Positions behind are estimates.
  const stacks=[[-10.73,-1.78,.931,1.822],[-10.73,1.334,.931,1.822],
    [-5.96,3.91,1.468,.91],[4.95,4.12,1.742,.96],
    [11.633,1.456,.931,1.822],[11.633,-1.689,.931,1.822]]
  const openings=stacks.map((dims,i)=>stack(p,model,depth,'stack-'+i,...dims))
  openings.push({plan:roofFootprint({x:centre,z:centreZ,width:4.8,depth:1.464}),apron:.058,upstand:0})
  roofPlanes(p,{wings,faces,openings,colour:material('tile',tile),thickness:thick,
    flashing:'#959694',valleyWidth:.199,seams:({a,b})=>!(Math.abs(a[0])>=w-5.181&&
      Math.abs(b[0])>=w-5.181&&Math.abs(a[2])<1.69&&a[2]===b[2])})
  deck(face(p,centre,centreZ))
}
