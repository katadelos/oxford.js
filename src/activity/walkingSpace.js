import {queries} from '../core/inspection.js'
import {spatialIndex} from '../core/spatial.js'
import {world} from '../survey/southRoads.js'
import {centre} from '../rail/line.js'

// Most masonry already has an authored collision body. Retain only
// projections with an exposed face. The shoulder belongs to the walker.
export function exposedFittings(rows,clear,paths){
  // A school courtyard or a back garden can contain hundreds of separate
  // uprights. Store the public side within reach of the walking network.
  const result=[],band=spatialIndex(4)
  // Keep the whole four-track bed out of the passenger area, even
  // between services. The platform tapers down beyond both ramps.
  const [X,Z]=world(centre(0),0),[U,V]=world(centre(1),1)
  const l=Math.hypot(U-X,V-Z),c=(U-X)/l,s=(Z-V)/l
  result.push(X+103*c,Z-103*s,c,s,115,7.45)
  for(const points of paths){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[X,Z]=points[i]
      const n=Math.ceil(Math.hypot(X-x,Z-z)/2)
      for(let k=0;k<n;k++){
        const a=x+(X-x)*(k+.5)/n,b=z+(Z-z)*(k+.5)/n
        band.add([a,b],a,b,a,b)
      }
    }
  }
  queries?.paths(close)
  function close(x,z,c,s,w,d){
    const r=Math.abs(c*w)+Math.abs(s*d)+6,b=Math.abs(s*w)+Math.abs(c*d)+6
    for(let i=Math.floor((x-r)/4);i<=Math.floor((x+r)/4);i++)
      for(let j=Math.floor((z-b)/4);j<=Math.floor((z+b)/4);j++){
        const points=band.at(i*4,j*4)
        if(!points)continue
        for(const [u,v] of points){
          const a=Math.max(0,Math.abs((x-u)*c-(z-v)*s)-w)
          const b=Math.max(0,Math.abs((x-u)*s+(z-v)*c)-d)
          if(a*a+b*b<6**2)return true
        }
      }
    return false
  }
  for(let i=0;i<rows.length;i+=7){
    const x=rows[i],z=rows[i+1],c=rows[i+2],s=rows[i+3],w=rows[i+4]+.24,d=rows[i+5]+.24
    if(!close(x,z,c,s,w,d))continue
    const test=(a,b)=>clear(x+a*c+b*s,z-a*s+b*c)
    if(Math.max(w,d)>3||test(0,0)||test(w,0)||test(-w,0)||test(0,d)||test(0,-d)||
       test(w,d)||test(-w,d)||test(-w,-d)||test(w,-d))result.push(x,z,c,s,w,d)
  }
  return new Float32Array(result)
}
export function walkingSpace(rows,streamed=false){
  const parts=spatialIndex(4)
  const order=(a,b)=>a-b
  function insert(k){
    const x=rows[k],z=rows[k+1],c=Math.abs(rows[k+2]),s=Math.abs(rows[k+3])
    const r=c*rows[k+4]+s*rows[k+5],b=s*rows[k+4]+c*rows[k+5]
    parts.add(k,x-r,z-b,x+r,z+b,streamed?order:undefined)
  }
  if(!streamed)for(let k=0;k<rows.length;k+=6)insert(k)
  // Clipping a junction depends on the order of overlapping returns.
  // Keep survey offsets stable across page boundaries and long jumps.
  space.install=(values,ids)=>{
    for(let i=0;i<ids.length;i++){
      const k=ids[i]*6
      for(let j=0;j<6;j++)rows[k+j]=values[i*6+j]
      insert(k)
    }
  }
  function space(x,z){
    const row=parts.at(x,z)
    if(row)for(let i=0;i<row.length;i++){
      const k=row[i],dx=x-rows[k],dz=z-rows[k+1],c=rows[k+2],s=rows[k+3]
      if(Math.abs(dx*c-dz*s)<rows[k+4]&&Math.abs(dx*s+dz*c)<rows[k+5])return false
    }
    return true
  }
  space.at=parts.at
  return space
}
