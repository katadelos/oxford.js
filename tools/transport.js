import * as T from 'three'
import {heightAt} from '../src/landscape/terrain.js'

// Collect structural solids before partitioning so a facade shades its
// neighbours even when their detail pages are built or evicted separately.
export function bakeTransport(roots,post){
  const matrix=new T.Matrix4(),walls=[]
  for(const root of roots)root.traverseVisible(o=>{
    const {level,levels,field,plant,fittings,shimmer}=o.userData
    if(!o.isInstancedMesh||o.geometry.type!=='BoxGeometry'||o.bindInstances||
      field||plant||fittings||shimmer||o.material.transparent||o.material.alphaTest||
      !o.instanceColor||!o.material.depthWrite)return
    const count=levels?.findLast(l=>l.range>=800)?.count??0
    for(let i=0;i<count;i++){
      o.getMatrixAt(i,matrix)
      matrix.premultiply(o.matrixWorld)
      const m=matrix.elements,h=Math.abs(m[5])
      if(h<1.4||Math.max(Math.abs(m[1]),Math.abs(m[4]),Math.abs(m[6]),Math.abs(m[9]))>.05)continue
      const w=Math.hypot(m[0],m[2]),d=Math.hypot(m[8],m[10])
      if(!w||Math.max(w,d)<.8||Math.max(w,d)>128)continue
      const x=m[12],z=m[14],top=m[13]+h*.5-(level?heightAt(x,z):0)
      if(top<=1)continue
      const c=o.instanceColor
      walls.push(x,z,m[0]/w,m[2]/w,w*.5,d*.5,top,c.getX(i),c.getY(i),c.getZ(i))
    }
  })
  return post('/transport',new Float32Array(walls))
}
