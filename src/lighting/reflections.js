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

// A camera-independent field of nearby massing, including behind the eye.
// Rasterise the roof pitches and actual apertures at the same scale as
// the ranges. Finish with the panes so a solid room core cannot hide them.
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
  function blocks(mesh,pane){
    if(cache.has(mesh))return cache.get(mesh)
    const out=[],attr=mesh.instanceMatrix,col=mesh.instanceColor
    for(let i=0;i<attr.count;i++){
      const j=i*attr.itemSize+attr.itemSize/4
      const upright=Math.abs(attr.array[j])+Math.abs(attr.array[j+2])<=.01
      if(upright&&attr.array[j+1]<.35)continue
      mesh.getMatrixAt(i,matrix)
      matrix.premultiply(mesh.matrixWorld)
      const a=matrix.elements,w=Math.hypot(a[0],a[2]),d=Math.hypot(a[8],a[10])
      if(Math.max(w,d)<.38||!w||!d)continue
      const y=a[13]+(mesh.userData.level?0:heightAt(a[12],a[14]))
      const tint=[col.getX(i),col.getY(i),col.getZ(i)].map(n=>Math.round(255*Math.min(1,n)))
      const c=a[0]/w,s=a[2]/w
      if(!upright){
        // Only full pitched planes with a horizontal eave. Step across
        // the fall by at most one cell, joining each strip to the next.
        if(w<1.5||d<.8||Math.abs(a[1])>.01||Math.abs(a[9])<.65||Math.abs(a[5])>.36)continue
        const count=Math.ceil(2*Math.max(d,Math.abs(a[9])))
        const half=.14+Math.abs(a[9])/(2*count)
        for(let k=0;k<count;k++){
          const t=(k+.5)/count-.5,h=y+t*a[9]
          out.push({u:a[12]+t*a[8],v:a[14]+t*a[10],low:h-half,high:h+half,
            c,s,w,d:d/count,r:w+1.5,tint})
        }
      }else{
        if(!pane&&Math.min(w,d)<.09)continue
        // A half-metre voxel spans the recess and face. Fill enough of
        // that depth to keep the opening legible on oblique reflections.
        const depth=pane?Math.max(d,.89):d
        out.push({u:a[12],v:a[14],low:y-a[5]/2,high:y+a[5]/2,c,s,
          w,d:depth,r:Math.hypot(w,depth)+1,tint:pane?[14,18,22]:tint})
      }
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
    const apertures=[]
    nearby(x,z,46,mesh=>{
      const flags=mesh.material.defines
      const pane=flags?.PANE||flags?.BOND===-.25
      if(!(flags?.BOX||pane)||!mesh.instanceColor||!mesh.instanceMatrix?.array.length)return
      if(pane)apertures.push(mesh)
      else for(const block of blocks(mesh,false))paint(block)
    })
    for(const mesh of apertures)for(const block of blocks(mesh,true))paint(block)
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
