import * as T from 'three'
import {laneIndex} from './carriageway.js'
import {coachYard} from './wheelways.js'

// The survey triangles carry the road. Split those cells in place so
// there is never a second surface to fight the land in the depth buffer.
function roadCell(x,z){
  if(coachYard(x,z,3))return true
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
  // The halo belongs to the adjacent tile. Test the identical world
  // positions to retain every common edge after either tile is evicted.
  const pitch=4*w+2,fine=new Uint8Array(pitch*(4*d+2))
  for(let row=-1;row<=4*d;row++)for(let col=-1;col<=4*w;col++){
    const a=col>>2,b=row>>2
    if(mask[(b+1)*stride+a+1])
      fine[(row+1)*pitch+col+1]=bed.refine(xs[i+a]+(col&3)+.5,zs[j+b]+(row&3)+.5)
  }
  const blocks=Array.from({length:16},()=>[])
  const columns=16*w+1,lookup=new Uint32Array(columns*(16*d+1))
  const points=[]
  // Coordinates within a cell are in quarter metres.
  function at(a,b){
    const key=b*columns+a
    let id=lookup[key]
    if(!id){
      id=lookup[key]=points.length+1
      points.push(key)
    }
    return id-1
  }
  function tile(block,x,z,step,centre=false){
    const a=at(x,z),b=at(x+step,z),c=at(x,z+step),d=at(x+step,z+step)
    if(centre){
      const m=at(x+step/2,z+step/2)
      block.push(a,c,m,c,d,m,d,b,m,b,a,m)
    }else block.push(a,c,b,c,d,b)
  }
  function join(block,x,z,step,flags,k,pitch){
    if(!flags[k-1]&&!flags[k+1]&&!flags[k-pitch]&&!flags[k+pitch]){
      tile(block,x,z,step)
      return
    }
    // The centre lies on the original NE–SW diagonal. Fan from there
    // without changing the plane on either side, including at tile seams.
    const m=at(x+step/2,z+step/2)
    const sub=step===4?2:4
    const west=flags[k-1]?sub:step,east=flags[k+1]?sub:step
    const north=flags[k-pitch]?sub:step,south=flags[k+pitch]?sub:step
    for(let l=0;l<step;l+=west)block.push(m,at(x,z+l),at(x,z+l+west))
    for(let l=0;l<step;l+=east)block.push(m,at(x+step,z+l+east),at(x+step,z+l))
    for(let l=0;l<step;l+=north)block.push(m,at(x+l+north,z),at(x+l,z))
    for(let l=0;l<step;l+=south)block.push(m,at(x+l,z+step),at(x+l+south,z+step))
  }
  for(let b=0;b<d;b++)for(let a=0;a<w;a++){
    const block=blocks[(b>>4)*4+(a>>4)],x=a*4,z=b*4
    const k=(b+1)*stride+a+1
    if(mask[k]){
      for(let v=z;v<z+4;v++)for(let u=x;u<x+4;u++){
        const cell=(v+1)*pitch+u+1
        if(fine[cell]){
          for(let t=4*v;t<4*v+4;t+=2)for(let s=4*u;s<4*u+4;s+=2)tile(block,s,t,2,fine[cell]===2)
        }else join(block,4*u,4*v,4,fine,cell,pitch)
      }
    }else join(block,x*4,z*4,16,mask,k,stride)
  }
  const count=points.length
  const pos=packedPosition?packedPosition(count):new T.BufferAttribute(new Float32Array(3*count),3)
  const normals=new Int8Array(3*count),uv=new Float32Array(2*count)
  for(let k=0;k<count;k++){
    const a=points[k]%columns,b=(points[k]/columns)|0,col=i+(a>>4),row=j+(b>>4)
    const x=xs[col]+(a&15)*.25,z=zs[row]+(b&15)*.25
    const old=(b>>4)*(w+1)+(a>>4)
    if(!(a&15)&&!(b&15)&&!roadCell(x,z)){
      const p=base.attributes.position,n=base.attributes.normal.array
      if(packedPosition){
        pos.plan.setXY(k,p.getX(old),p.getZ(old))
        pos.array[k]=p.getY(old)
      }else pos.setXYZ(k,x,p.getY(old),z)
      for(let l=0;l<3;l++)normals[k*3+l]=n[old*3+l]
      continue
    }
    const {cut,rut}=bed.vertex(x,z),h=bed.terrain(x,z)+cut
    if(packedPosition){
      pos.plan.setXY(k,(x-x0)*horizontal,(z-z0)*horizontal)
      pos.array[k]=h*vertical
    }else pos.setXYZ(k,x,h,z)
    uv[k*2]=cut
    uv[k*2+1]=rut
  }
  // Accumulate the actual facet normals in local (packed) coordinates.
  // Re-querying the coarse grade on either side blurs out a narrow rut.
  const sum=new Float32Array(count*3)
  for(const block of blocks)for(let q=0;q<block.length;q+=3){
    const a=block[q],b=block[q+1],c=block[q+2]
    const x=pos.getX(a),y=pos.getY(a),z=pos.getZ(a)
    const u=pos.getX(b)-x,v=pos.getY(b)-y,w=pos.getZ(b)-z
    const U=pos.getX(c)-x,V=pos.getY(c)-y,W=pos.getZ(c)-z
    const nx=v*W-w*V,ny=w*U-u*W,nz=u*V-v*U
    for(let p=q;p<q+3;p++){
      const k=block[p]*3
      sum[k]+=nx
      sum[k+1]+=ny
      sum[k+2]+=nz
    }
  }
  for(let k=0;k<normals.length;k+=3){
    if(normals[k+1])continue
    const x=sum[k],y=sum[k+1],z=sum[k+2]
    const scale=127/Math.sqrt(x*x+y*y+z*z)
    normals[k]=Math.round(x*scale)
    normals[k+1]=Math.round(y*scale)
    normals[k+2]=Math.round(z*scale)
  }
  let end=0
  const indices=new (count>=65536?Uint32Array:Uint16Array)(2*blocks.reduce((n,b)=>n+b.length,0))
  function order(across){
    const offsets=[end]
    for(let k=0;k<16;k++){
      const block=blocks[across?k%4*4+(k>>2):k]
      indices.set(block,end)
      end+=block.length
      offsets.push(end)
    }
    return offsets
  }
  const rows=order(false),cols=order(true)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',pos)
  if(packedPosition)geo.setAttribute('groundXZ',pos.plan)
  geo.setAttribute('normal',new T.BufferAttribute(normals,3,true))
  geo.setAttribute('uv',new T.BufferAttribute(uv,2))
  geo.setIndex(new T.BufferAttribute(indices,1))
  geo.boundingBox=base.boundingBox
  geo.boundingSphere=base.boundingSphere
  geo.userData.roadLevel={start:0,count:rows[16],rows,columns:cols}
  return geo
}
