import {batchFor,placementColumns} from '../src/world/placements.js'
import {heightAt} from '../src/landscape/terrain.js'

// Collect structural solids before partitioning so a facade shades its
// neighbours even when their detail pages are built or evicted separately.
export function structuralSolids(roots){
  const matrix=new Float64Array(12),walls=[]
  for(const root of roots)root.traverseVisible(o=>{
    const batch=batchFor(o)
    if(!batch||batch.round)return
    const {level,levels,field,plant,fittings,shimmer}=o.userData
    if(o.bindInstances||
      field||plant||fittings||shimmer||o.material.transparent||o.material.alphaTest||
      !o.instanceColor||!o.material.depthWrite)return
    const count=levels?.findLast(l=>l.range>=800)?.count??0
    if(!count)return
    const {values:m,column,start}=placementColumns(batch,o.matrixWorld.elements,matrix)
    for(let i=0;i<count;i++){
      const right=start(i),up=right+column,forward=up+column,origin=forward+column
      const h=Math.abs(m[up+1])
      if(h<1.4||Math.max(Math.abs(m[right+1]),Math.abs(m[up]),Math.abs(m[up+2]),Math.abs(m[forward+1]))>.05)continue
      const w=Math.hypot(m[right],m[right+2]),d=Math.hypot(m[forward],m[forward+2])
      if(!w||Math.max(w,d)<.8||Math.max(w,d)>128)continue
      const x=m[origin],z=m[origin+2],top=m[origin+1]+h*.5-(level?heightAt(x,z):0)
      if(top<=1)continue
      const c=o.instanceColor
      const paint=o.paintSlots?.get(i)
      if(paint)paint.blocked=true
      walls.push(x,z,m[right]/w,m[right+2]/w,w*.5,d*.5,top,c.getX(i),c.getY(i),c.getZ(i))
    }
  })
  return new Float32Array(walls)
}
