import * as T from 'three'
import {laneIndex} from './carriageway.js'

// The 4 m survey triangles are the substrate. Split only cells crossed by
// the carriageway, in place, so there is never a second surface to fight
// the land in the depth buffer. All coordinates are integer world metres.
function roadCell(x,z){
  const runs=laneIndex().at(x,z)
  if(runs)for(let k=0;k<runs.length;k++){
    const p=runs[k]
    if(p.flat||p.radius<=1.12)continue
    const u=x-p.a,v=z-p.b,d=Math.max(0,Math.min(p.length,u*p.c+v*p.t))
    if((u-p.c*d)**2+(v-p.t*d)**2<(p.radius+3)**2)return true
  }
  return false
}

export function roadMesh(base,xs,zs,i,j,w,d,x0,z0,horizontal,vertical,bed,packedPosition){
  const stride=w+2,mask=new Uint8Array(stride*(d+2))
  let any=false
  for(let b=-1;b<=d;b++)for(let a=-1;a<=w;a++){
    const x=xs[i+a],z=zs[j+b]
    if(xs[i+a+1]-x!==4||zs[j+b+1]-z!==4||!roadCell(x+2,z+2))continue
    mask[(b+1)*stride+a+1]=1
    any=true
  }
  if(!any)return
  const blocks=Array.from({length:16},()=>[])
  const columns=4*w+1,lookup=new Uint32Array(columns*(4*d+1))
  const points=[],indices=[]
  function at(a,b){
    const key=b*columns+a
    if(!lookup[key]){
      lookup[key]=points.length/2+1
      points.push(a,b)
    }
    return lookup[key]-1
  }
  for(let b=0;b<d;b++)for(let a=0;a<w;a++){
    const block=blocks[(b>>4)*4+(a>>4)],x=a*4,z=b*4
    const k=(b+1)*stride+a+1
    if(mask[k]){
      for(let t=z;t<z+4;t++)for(let s=x;s<x+4;s++){
        const p=at(s,t),q=at(s+1,t),r=at(s,t+1),h=at(s+1,t+1)
        block.push(p,r,q,r,h,q)
      }
    }else if(mask[k-1]||mask[k+1]||mask[k-stride]||mask[k+stride]){
      // The centre lies on the original NE–SW edge. Keep all its
      // neighbours' boundary vertices even across a survey tile seam.
      const m=at(x+2,z+2)
      const west=mask[k-1]?1:4,east=mask[k+1]?1:4
      const north=mask[k-stride]?1:4,south=mask[k+stride]?1:4
      for(let l=0;l<4;l+=west)block.push(m,at(x,z+l),at(x,z+l+west))
      for(let l=0;l<4;l+=east)block.push(m,at(x+4,z+l+east),at(x+4,z+l))
      for(let l=0;l<4;l+=north)block.push(m,at(x+l+north,z),at(x+l,z))
      for(let l=0;l<4;l+=south)block.push(m,at(x+l,z+4),at(x+l+south,z+4))
    }else block.push(at(x,z),at(x,z+4),at(x+4,z),at(x,z+4),at(x+4,z+4),at(x+4,z))
  }
  const count=points.length/2
  const pos=packedPosition?packedPosition(count):new T.BufferAttribute(new Float32Array(3*count),3)
  const normals=new Int8Array(3*count),uv=new Float32Array(2*count)
  const up=horizontal/vertical
  for(let k=0;k<count;k++){
    const a=points[k*2],b=points[k*2+1],col=i+(a>>2),row=j+(b>>2)
    const x=xs[col]+(a&3),z=zs[row]+(b&3)
    const old=(b>>2)*(w+1)+(a>>2)
    if(!(a&3)&&!(b&3)&&!roadCell(x,z)){
      const p=base.attributes.position,n=base.attributes.normal.array
      if(packedPosition){
        pos.plan.setXY(k,p.getX(old),p.getZ(old))
        pos.array[k]=p.getY(old)
      }else pos.setXYZ(k,x,p.getY(old),z)
      for(let l=0;l<3;l++)normals[k*3+l]=n[old*3+l]
      continue
    }
    const h=bed(x,z)
    if(packedPosition){
      pos.plan.setXY(k,(x-x0)*horizontal,(z-z0)*horizontal)
      pos.array[k]=Math.round(h*vertical)
    }else pos.setXYZ(k,x,h,z)
    const dx=bed(x-1,z)-bed(x+1,z),dz=bed(x,z-1)-bed(x,z+1)
    const scale=127/Math.sqrt(dx*dx+4*up*up+dz*dz)
    normals[k*3]=Math.round(dx*scale)
    normals[k*3+1]=Math.round(2*up*scale)
    normals[k*3+2]=Math.round(dz*scale)
    uv[k*2]=bed.offset(x,z)
  }
  function order(across){
    const offsets=[indices.length]
    for(let k=0;k<16;k++){
      indices.push(...blocks[across?k%4*4+(k>>2):k])
      offsets.push(indices.length)
    }
    return offsets
  }
  const rows=order(false),cols=order(true)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',pos)
  if(packedPosition)geo.setAttribute('groundXZ',pos.plan)
  geo.setAttribute('normal',new T.BufferAttribute(normals,3,true))
  geo.setAttribute('uv',new T.BufferAttribute(uv,2))
  geo.setIndex(indices)
  geo.boundingBox=base.boundingBox
  geo.boundingSphere=base.boundingSphere
  geo.userData.roadLevel={start:0,count:rows[16],rows,columns:cols}
  return geo
}
