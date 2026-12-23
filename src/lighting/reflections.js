import * as T from 'three'
import {heightAt} from '../landscape/terrain.js'

// A one-metre projection of the occupied columns. Two chessboard
// distance sweeps give a conservative lower bound for any ray direction.
// Pad the border so the eight neighbours need no edge handling.
function emptySteps(){
  const distance=new Uint8Array(66*66)
  const steps=new Uint8Array(64*64)
  const texture=new T.DataTexture(steps,64,64,T.RedFormat)
  function update(){
    for(let z=1;z<=64;z++)for(let i=z*66+1;i<=z*66+64;i++){
      distance[i]=Math.min(distance[i],1+Math.min(distance[i-1],distance[i-67],distance[i-66],distance[i-65]))
    }
    for(let z=64;z>=1;z--)for(let x=64;x>=1;x--){
      const i=z*66+x
      const d=distance[i]=Math.min(distance[i],1+Math.min(distance[i+1],distance[i+67],distance[i+66],distance[i+65]))
      // Discount the current cell, half a voxel for trilinear filtering
      // and a rounding margin. Count only samples strictly inside the gap.
      steps[(z-1)*64+x-1]=Math.max(0,Math.ceil((d-1.26)/.61))
    }
    texture.needsUpdate=true
  }
  return {distance,texture,update}
}

// A camera-independent field of nearby massing. Rasterise upright ranges
// (including those behind the viewer) once per street segment. Sub-cell
// reveals and ironwork remain part of the glass shader.
export function reflections(air){
  const size=128,rows=64,scale=2
  const pixels=new Uint8Array(size*size*rows*4)
  const map=new T.Data3DTexture(pixels,size,rows,size)
  map.minFilter=map.magFilter=T.LinearFilter
  const base=new T.Vector3(),matrix=new T.Matrix4(),cache=new WeakMap()
  const gap=emptySteps()
  air.streetSteps={value:gap.texture}
  air.frontages={value:map}
  air.streetOrigin={value:base}
  let x=Infinity,z=Infinity,dirty=true
  function blocks(mesh){
    if(cache.has(mesh))return cache.get(mesh)
    const out=[],attr=mesh.instanceMatrix,col=mesh.instanceColor
    for(let i=0;i<attr.count;i++){
      const j=i*attr.itemSize+attr.itemSize/4
      if(attr.array[j+1]<.55||Math.abs(attr.array[j])+Math.abs(attr.array[j+2])>.01)continue
      mesh.getMatrixAt(i,matrix)
      matrix.premultiply(mesh.matrixWorld)
      const a=matrix.elements,w=Math.hypot(a[0],a[2]),d=Math.hypot(a[8],a[10])
      if(Math.min(w,d)<.09||Math.max(w,d)<.46)continue
      const y=a[13]+(mesh.userData.level?0:heightAt(a[12],a[14]))
      out.push({u:a[12],v:a[14],low:y-a[5]/2,high:y+a[5]/2,c:a[0]/w,s:a[2]/w,
        w,d,r:Math.hypot(w,d)+1,tint:[col.getX(i),col.getY(i),col.getZ(i)].map(n=>Math.round(255*Math.min(1,n)))})
    }
    cache.set(mesh,out)
    return out
  }
  function paint({u,v,low,high,c,s,w,d,r,tint}){
    u=(u-base.x)*scale;v=(v-base.z)*scale
    const bottom=Math.max(0,Math.round((low-base.y)*scale)),top=Math.min(rows,Math.round((high-base.y)*scale))
    const endX=Math.min(size,u+r),endZ=Math.min(size,v+r)
    if(bottom>=top||endX<=0||endZ<=0||u-r>=size||v-r>=size)return
    for(let k=Math.max(0,Math.floor(v-r));k<endZ;k++)for(let i=Math.max(0,Math.floor(u-r));i<endX;i++){
      const a=i+.5-u,b=k+.5-v
      if(Math.abs(c*a+s*b)>w+.4||Math.abs(c*b-s*a)>d+.4)continue
      gap.distance[((k>>1)+1)*66+(i>>1)+1]=0
      let p=4*((k*rows+bottom)*size+i)
      for(let j=bottom;j<top;j++,p+=size*4){
        pixels[p]=tint[0];pixels[p+1]=tint[1];pixels[p+2]=tint[2];pixels[p+3]=255
      }
    }
  }
  function update(eye,nearby){
    if(!dirty&&Math.max(Math.abs(eye.x-x),Math.abs(eye.z-z))<6)return
    x=Math.round(eye.x);z=Math.round(eye.z)
    base.set(x-32,Math.round(heightAt(x,z))-4,z-32)
    pixels.fill(0)
    gap.distance.fill(64)
    nearby(x,z,46,mesh=>{
      if(!mesh.material.defines?.BOX||!mesh.instanceColor||!mesh.instanceMatrix?.array.length)return
      for(const block of blocks(mesh))paint(block)
    })
    gap.update()
    map.needsUpdate=true
    dirty=false
  }
  function invalidate({center,radius}){
    if(Math.hypot(center.x-x,center.z-z)<radius+46)dirty=true
  }
  return {update,invalidate}
}

export const reflectionField=`
  uniform highp sampler3D frontages;
  uniform vec3 streetOrigin;
  uniform highp sampler2D streetSteps;
  vec4 streetHit(vec3 p,vec3 ray,out float distanceToWall){
    distanceToWall=1.;
    for(int i=0;i<40;){
      vec3 uv=(p-streetOrigin+ray*distanceToWall)/vec3(64.,32.,64.);
      if(any(greaterThan(abs(uv-.5),vec3(.5))))break;
      int skip=int(textureLod(streetSteps,uv.xz,0.).r*255.+.5);
      if(skip>0){
        i+=skip;
        distanceToWall+=.61*float(skip);
        continue;
      }
      vec4 hit=textureLod(frontages,uv,0.);
      if(hit.a>.12){
        // Interpolate the leading edge and sample inside the wall. This
        // avoids alternating clear and dark strips at the march interval.
        distanceToWall-=.5*hit.a;
        vec4 inner=textureLod(frontages,uv+ray*.36/vec3(64.,32.,64.),0.);
        if(inner.a>hit.a)hit=inner;
        return vec4(hit.rgb/hit.a,smoothstep(.12,.52,hit.a));
      }
      i++;
      distanceToWall+=.61;
    }
    return vec4(0.);
  }
`
