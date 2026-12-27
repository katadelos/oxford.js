import * as T from 'three'
import {bindings} from './libraryPaint.js'

export function libraryPaint(){
  const vertices=[],uv=[],indices=[]
  const texel=x=>Math.round(x*65535/1024)
  function quad(f,points,u,v,a,b){
    const n=vertices.length/3
    for(const [x,y,z] of points){
      const [X,Z]=f.survey(x,z)
      vertices.push(X,y+f.datum,Z)
    }
    const l=texel(u),r=texel(u+a),t=texel(1024-v),d=texel(1024-v-b)
    uv.push(l,d,r,d,r,t,l,t)
    indices.push(n,n+1,n+2,n,n+2,n+3)
  }
  function vertical(f,x,y,z,w,h,u,v,a,b){
    const l=x-w/2,r=x+w/2
    quad(f,[[l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z]],u,v,a,b)
  }
  function panel(f,x,y,z,w,d,rise,u,v,a,b){
    quad(f,[[x,y,z],[x+w,y,z],[x+w,y+rise,z+d],[x,y+rise,z+d]],u,v,a,b)
  }
  return {
    books:vertical,
    portrait(f,x,y,z,w,h,i){
      vertical(f,x,y,z,w,h,515+i%2*256,3+Math.floor(i%4/2)*192,250,186)
    },
    stars(f,x,y,z,w,d,i){
      panel(f,x,y,z,w,d,0,931,387+(i%2)*64,90,58)
    },
    shield(f,x,y,z,w,d,rise,arts,i){
      panel(f,x,y,z,w,d,rise,3+256*(i%2),arts?259:3,250,250)
    },
    boss(f,points){
      quad(f,points,834,402,92,92)
    },
    scroll(f,points,start,end){
      quad(f,points,514+316*start,386,316*(end-start),92)
    },
    wood(f,points,lip){
      quad(f,points,523,lip?500:485,298,lip?9:12)
    },
    reed(f,points){
      quad(f,points,523,482,298,27)
    },
    finish(f){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
      geo.setAttribute('uv',new T.Uint16BufferAttribute(uv,2,true))
      geo.setIndex(indices);geo.computeVertexNormals()
      const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide}))
      mesh.receiveShadow=true
      bindings(mesh)
      f.add(mesh)
    }
  }
}
