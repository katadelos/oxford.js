import * as T from 'three'
import {spatialIndex} from './spatial.js'

// At street level most distant batches are behind the first row of houses.
// For each compass interval record slopes fully covered above and below
// the eye by solid walls. A gap in any interval keeps the batch visible.
const reach=64,bins=512,scale=bins/(2*Math.PI)
export function occlusion(){
  const walls=spatialIndex(reach),matrix=new T.Matrix4()
  const above=new Float32Array(bins),below=new Float32Array(bins)
  function collect(mesh){
    if(!mesh.userData.level||!mesh.material.defines?.BOX||mesh.material.transparent)return
    const first=mesh.userData.levels?.[0]
    if(first?.range!==Infinity)return
    for(let i=0;i<first.count;i++){
      mesh.getMatrixAt(i,matrix)
      matrix.premultiply(mesh.matrixWorld)
      const m=matrix.elements
      if(m[5]<2||m[1]||m[9]||m[4]||m[6]||matrix.determinant()<=0)continue
      const x=m[12],y=m[13],z=m[14]
      // Index the two pairs of opposite faces. Only the nearer face
      // of each pair can block a view, and only from outside the box.
      for(const k of [0,8]){
        const u=m[k]/2,v=m[k+2]/2,length=Math.hypot(u,v)
        if(length<1)continue
        const a=m[8-k]/2,b=m[10-k]/2
        const extent=reach+Math.hypot(a,b)
        walls.add({x,z,u,v,a,b,length,low:y-m[5]/2,high:y+m[5]/2},
          x-extent,z-extent,x+extent,z+extent)
      }
    }
  }
  function update(eye,near){
    above.fill(0)
    below.fill(0)
    let active=false
    for(const wall of walls.at(eye.x,eye.z)||[]){
      const up=wall.high-eye.y,down=eye.y-wall.low
      if(up<=0||down<=0)continue
      const {u,v}=wall,dx=wall.x-eye.x,dz=wall.z-eye.z
      const side=Math.sign(dx*wall.a+dz*wall.b)
      const x=dx-side*wall.a,z=dz-side*wall.b
      if(side*(x*wall.a+z*wall.b)<=0||Math.abs(x*v-z*u)<=near*wall.length)continue
      const far=Math.max(Math.hypot(x-u,z-v),Math.hypot(x+u,z+v))
      if(far>=reach)continue
      let a=Math.atan2(z-v,x-u)*scale,b=Math.atan2(z+v,x+u)*scale
      if(a-b>bins/2)b+=bins
      if(b-a>bins/2)a+=bins
      const end=Math.floor(Math.max(a,b))
      for(let j=Math.ceil(Math.min(a,b));j<end;j++){
        const i=j&(bins-1)
        above[i]=Math.max(above[i],up/far)
        below[i]=Math.max(below[i],down/far)
        active=true
      }
    }
    return active
  }
  function hidden(eye,sphere,low,high){
    const x=sphere.center.x-eye.x,z=sphere.center.z-eye.z
    const r=sphere.radius,d=Math.sqrt(x*x+z*z),near=d-r
    if(near<=reach)return false
    const centre=Math.atan2(z,x)*scale,span=Math.asin(r/d)*scale
    const up=(high-eye.y)/near,down=(eye.y-low)/near
    for(let j=Math.floor(centre-span);j<=centre+span;j++){
      const i=j&(bins-1)
      if(above[i]<=up||below[i]<=down)return false
    }
    return true
  }
  return {collect,update,hidden}
}
