import {reliefColour} from './materials.js'
import {archPath,section} from './profiles.js'
import {mouldings} from './nearby.js'
import {trim,stone} from './range.js'

// The pier owns its collision and the arch owns the full soffit. Adjacent
// arcades can share a corner pier without closing the walk underneath.
export function column(f,{x,z,top,radius:r,shaft=stone,cap=trim}){
  f.cyl(x,top/2,z,r*.92,r*1.08,top,shaft,16)
  f.cyl(x,.04,z,r*1.27,r*1.42,.62,shaft,16)
  for(const [y,w,h] of [[.36,1.35,.12],[top-.31,1.13,.093],[top-.19,1.33,.16]])
    f.cyl(x,y,z,w*r,w*r,h,cap,16)
  f.box(x,top-.064,z,r*2.9,.132,r*2.9,cap)
  f.obstacle(x,z,2.32*r,2.32*r)
}

export function arcade(f,{id,count,span,spring,rise,top,depth,wall,trim:label=trim}){
  const quad=mouldings(f,650),stone=reliefColour(wall),edge=reliefColour(label,'ashlar')
  const r=span/2
  for(let i=0;i<count;i++){
    const x=span*(i-(count-1)/2),path=archPath(x,spring,r,rise,false)
    f.part(id+'-'+i,{kind:'arch',x,y:(spring+rise)/2,width:span,height:spring+rise,spring,rise,depth})
    section(path,[[0,-depth],[0,0],[.022,.048],[.059,.086],[.114,.086],[.145,.034],[.145,0]],
      (a,b,c,d)=>quad(edge,a,b,c,d))
    for(let j=1;j<path.length;j++){
      const [a,b]=path[j-1],[u,v]=path[j]
      for(const z of [0,-depth])quad(stone,[a,b,z],[u,v,z],[u,top,z],[a,top,z])
    }
  }
}
