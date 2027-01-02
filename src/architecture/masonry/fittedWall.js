import {face} from '../range.js'
import {course} from '../geometry/moulding.js'
import {loft} from '../geometry/surfaces.js'
import {reliefColour} from '../materials.js'

// Cuts and studs are measured on the survey centre line. Run a skirting
// on each face, including the concave side of a bow. Stop at the casing,
// carrying higher rails unbroken over each door head.
export function fittedWall(f,partition,{height,wall,rails=[],casing,obstacle=false}){
  const {depth,runs,piers,cuts}=partition,a=depth/2
  for(const {points,door} of runs){
    const sill=door?.head??0
    if(!(height>sill))throw Error('Door head outside partition')
    loft(f,reliefColour(wall),points.map(([x,z,u,v])=>[
      [x-u*a,sill,z-v*a],[x+u*a,sill,z+v*a],
      [x+u*a,height,z+v*a],[x-u*a,height,z-v*a]
    ]),{smooth:false,caps:true})
  }
  for(const {y,section,colour,stop=0} of rails){
    let path=[]
    const emit=(start,end)=>{
      for(const k of [-1,1]){
        const line=path.map(([x,z,u,v])=>[x+k*u*a,y,z+k*v*a])
        for(const [i,j,trim] of [[0,1,start],[line.length-1,line.length-2,end]]){
          if(!trim)continue
          const [x,,z]=line[i],dx=line[j][0]-x,dz=line[j][2]-z,d=Math.hypot(dx,dz)
          if(d<=trim)throw Error('Casing extends past return')
          line[i]=[x+dx*trim/d,y,z+dz*trim/d]
        }
        course(f,reliefColour(colour),k===1?line:line.reverse(),section)
      }
      path=[]
    }
    let start=0
    for(const {points,door} of runs){
      if(door&&door.head>y){
        emit(start,stop)
        start=stop
      }else path.push(...points.slice(path.length?1:0))
    }
    emit(start,0)
  }
  if(obstacle)for(const {x,z,l,dx,dz} of piers)
    face(f,x,z,Math.atan2(-dz,dx)).obstacle(l/2,0,l,depth)
  for(const cut of cuts)casing?.(face(f,cut.x,cut.z,cut.yaw+(cut.reverse?Math.PI:0)),cut,depth)
}
