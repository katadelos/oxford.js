import {angle,world} from '../survey/southRoads.js'

// OS north plate, on the Divinity School axis. Local +z faces the Schools.
// Vertical datum is the boarded floor. Zhang, Fu & Fallon, Oxford Robotics
// Institute, The Sheldonian Theatre 3D model (2022), CC BY-NC 4.0:
// https://ora.ox.ac.uk/objects/uuid:b722316a-dae7-49ce-8e23-0ec3c1325c9d
// Measured sections of the merged scan, approximately (112.14+x,
// 25.35-z, y-1.32) in scanner metres. No scan geometry is shipped.
export const centre=[517.84,57.2],bearing=.246,datum=.57
export const levels=[0,3.08,5.88,8.92,11.4,14.28],lantern=19.64
const [X,Z]=world(...centre),yaw=bearing-angle,C=Math.cos(yaw),S=Math.sin(yaw)
const view=(name,x,z,h,y,p)=>['Sheldonian '+name,X+C*x+S*z,Z+C*z-S*x,h-yaw*180/Math.PI,datum+y,p]
export const theatreViews=[
  view('auditorium',-.72,9.06,3,0,19),
  view('organ',.36,-2.83,182,0,19),
  view('ceiling',0,3.61,0,0,83),
  view('lower gallery',-8.32,6.75,57,2.56,9),
  view('upper gallery',5.05,-6.64,196,5.88,-9),
  view('organ loft',-4.43,11.56,16,5.88,-6),
  view('staircase',9.16,9.95,180,3.08,-12),
  view('basement',-2.45,7.48,18,-3.52,1),
  view('attic',1.82,10.48,346,14.28,3),
  view('cupola',.09,1.02,178,lantern,-8)
]

// A plan coordinate can have a cellar, a passage, two galleries and a
// roof walk. Index the actual convex tread and deck outlines by metre.
// Only an adjacent riser can be reached, in either direction.
const cells=new Map()
export const theatreDecks=[]
export function resetTheatreDecks(){
  cells.clear()
  theatreDecks.length=0
}
const key=(x,z)=>Math.floor(x)+64*Math.floor(z)
export function deck(points,y){
  theatreDecks.push([points,y])
  const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
  const edges=points.map(([x,z],i)=>{
    const [u,v]=points[(i+1)%points.length]
    return [z-v,u-x,x*v-u*z]
  })
  const floor={edges,y:y+datum}
  for(let x=Math.floor(Math.min(...xs));x<=Math.max(...xs);x++)
    for(let z=Math.floor(Math.min(...zs));z<=Math.max(...zs);z++){
      const k=key(x,z)
      if(!cells.has(k))cells.set(k,[])
      cells.get(k).push(floor)
    }
}
export function rectangle(x,z,u,v,y){
  deck([[x,z],[u,z],[u,v],[x,v]],y)
}
export function nearTheatre(x,z){
  return Math.abs(x-X)<15&&Math.abs(z-Z)<18
}
// undefined returns control to the street. null blocks a wall or drop.
export function theatreFloor(x,z,feet,snap=false){
  if(!nearTheatre(x,z))return
  const u=C*(x-X)-S*(z-Z),v=C*(z-Z)+S*(x-X)
  let best=snap?.76:.265,level
  for(const {edges,y} of cells.get(key(u,v))||[]){
    const d=Math.abs(y-feet)
    if(d>best)continue
    let left=false,right=false
    for(const [a,b,c] of edges){
      const cross=a*u+b*v+c
      if(cross<-.00001)left=true
      if(cross>.00001)right=true
    }
    if(!left||!right){best=d;level=y}
  }
  if(level!==undefined)return level
  if((v<15.36&&Math.hypot(u,Math.min(0,v))<12.32)||feet>datum+.4||feet<datum-1)return null
}

// Excavate only under the solid plinth. The sightlines through the stair
// wells must stay clear even where the terrain triangles span the passage.
export const cellarCut=`
  vec2 delta=site.xz-vec2(${X},${Z});
  vec2 local=mat2(${C},${S},${-S},${C})*delta;
  if(mapOpacity<1. && abs(local.x)<10.87 && abs(local.y-3.3)<6.8)discard;
`
