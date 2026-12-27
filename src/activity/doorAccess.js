import {spatialIndex} from '../core/spatial.js'
import {uses} from './walks.js'

// Only connected stations can receive a call. Keep vertex order for ties
// so the source survey and packaged door select the same approach.
export function doorAccess([vertices,edges],clear){
  const connected=new Uint8Array(vertices.length/6),nearby=spatialIndex(8)
  for(let i=0;i<edges.length;i+=3)connected[edges[i]]=connected[edges[i+1]]=1
  for(let i=0;i<vertices.length;i+=6){
    if(!connected[i/6]||!uses[vertices[i+3]]||!vertices[i+2])continue
    const x=vertices[i],z=vertices[i+1]
    nearby.add(i,x-6,z-6,x+6,z+6)
  }
  return (x,z,nx,nz)=>{
    let best=30,access=-1
    for(const i of nearby.at(x,z)??[]){
      const dx=vertices[i]-x,dz=vertices[i+1]-z,depth=dx*nx+dz*nz
      if(depth<.42||depth>4.5)continue
      const score=dx*dx+dz*dz+(uses[vertices[i+3]]==='street'?0:1)
      if(score>=best)continue
      let visible=true
      for(let t=.75;t*depth>.5;t-=.15)if(!clear(x+dx*t,z+dz*t)){visible=false;break}
      if(visible){access=i/6;best=score}
    }
    return access
  }
}
