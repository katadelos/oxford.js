import {Matrix4} from 'three'
import {spatialIndex} from '../core/spatial.js'
import {heightAt} from '../landscape/terrain.js'
import {walkingLevel} from './walkingGround.js'
import {world} from './southRoads.js'
import {centre} from '../rail/line.js'

// Read the foot of the actual shop case, lamp, rail or return. A survey
// outline can bridge an entrance, and often stops at the parent wall.
// Measure before lighting, LOD selection and streamed partitioning.
export function streetFittings(scene){
  const rows=[],m=new Matrix4(),parts=spatialIndex(3)
  const deck=walkingLevel(()=>0)
  function visit(o){
    const data=o.userData
    if(!o.isInstancedMesh||!data.levels||data.plant||data.field)return
    const round=o.geometry.type==='CylinderGeometry'
    if(!round&&o.geometry.type!=='BoxGeometry')return
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,m)
      const v=m.premultiply(o.matrixWorld).elements
      if(Math.abs(v[4])+Math.abs(v[6])>.001)continue
      const x=v[12],z=v[14],h=Math.abs(v[5])*.5
      const ground=heightAt(x,z),raw=v[13]-(data.level?ground:0)
      if(raw+h< -3||raw-h>5)continue
      const y=raw+ground-deck(x,z)
      if(y+h<.22||y-h>(data.level?3.5:1.94))continue
      const u=Math.hypot(v[0],v[2]),a=Math.hypot(v[8],v[10])
      if(!u||!a||Math.max(u,a)<.045)continue
      const c=v[0]/u,s=-v[2]/u,w=round?u:u/2,d=round?u:a/2
      // A horizontal beam can clear the street at its middle and foul
      // the rising pavement at either end. Check across the whole span.
      if(y-h>1.94){
        const n=Math.ceil(Math.max(w,d))
        if(n<2)continue
        let low=false
        for(let j=0;j<=n;j++){
          const t=2*j/n-1,a=w>d?t*w:0,b=w>d?0:t*d
          if(v[13]-h-deck(x+c*a+s*b,z-s*a+c*b)<1.94){low=true;break}
        }
        if(!low)continue
      }
      // A projecting sill limits a walker's shoulders. Only the plinth
      // underneath it can terminate the stone at pavement level.
      const raised=y-h>.15
      // A fitting above the flags cannot hide a narrower one at grade.
      const nearby=parts.at(x,z)
      let contained=false
      if(nearby)for(let j=0;j<nearby.length;j++){
        const k=nearby[j],l=rows[k+2],t=rows[k+3]
        if(!raised&&rows[k+6])continue
        const dx=x-rows[k],dz=z-rows[k+1],cos=Math.abs(l*c+t*s),sin=Math.abs(l*s-t*c)
        if(Math.abs(l*dx-t*dz)+w*cos+d*sin<=rows[k+4]+.003&&
           Math.abs(t*dx+l*dz)+w*sin+d*cos<=rows[k+5]+.003){contained=true;break}
      }
      if(contained)continue
      const r=Math.abs(c*w)+Math.abs(s*d),b=Math.abs(s*w)+Math.abs(c*d)
      parts.add(rows.length,x-r,z-b,x+r,z+b)
      rows.push(x,z,c,s,w,d,+raised)
    }
  }
  for(const group of Array.isArray(scene)?scene:[scene]){
    group.updateWorldMatrix(true,true)
    group.traverse(visit)
  }
  return new Float64Array(rows)
}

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
export function walkingSpace(rows){
  const parts=spatialIndex(4)
  for(let k=0;k<rows.length;k+=6){
    const x=rows[k],z=rows[k+1],c=Math.abs(rows[k+2]),s=Math.abs(rows[k+3])
    const r=c*rows[k+4]+s*rows[k+5],b=s*rows[k+4]+c*rows[k+5]
    parts.add(k,x-r,z-b,x+r,z+b)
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
