import * as T from 'three'
import {heightAt} from '../landscape/terrain.js'
import {nearbyTrees,habitatRevision} from '../landscape/v2/groundRegion.js'
import {grid,world,C,S} from '../survey/southRoads.js'

// The direct shadow follows the individual leaves. For diffuse light take
// the projected area of the surveyed crowns, softened by their height.
// The open fraction of the leaf canopy is an estimate.
function crowns(steps,base){
  const [a,b]=grid(base.x+32,base.z+32)
  for(const tree of nearbyTrees(a,b,40,true)){
    const {radius,aspect,high,shift}=tree
    const [x,z]=world(tree.a,tree.b)
    const c=C*tree.c-S*tree.s,s=S*tree.c+C*tree.s
    const u=x-base.x+c*shift,v=z-base.z+s*shift
    const w=radius+.36*high,d=radius*aspect+.36*high
    const reach=Math.max(w,d),density=Math.min(1,2.5*radius*radius*aspect/(w*d))
    for(let j=Math.max(0,Math.floor(v-reach));j<Math.min(64,v+reach);j++){
      for(let i=Math.max(0,Math.floor(u-reach));i<Math.min(64,u+reach);i++){
        const dx=i+.5-u,dz=j+.5-v
        const t=1-((c*dx+s*dz)/w)**2-((c*dz-s*dx)/d)**2
        if(t<=0)continue
        const k=4*(j*64+i)+3
        steps[k]+=Math.round((255-steps[k])*density*t*t)
      }
    }
  }
}

// A one-metre projection of the occupied columns. Two chessboard
// distance sweeps give a conservative lower bound for any ray direction.
// Pad the border so the eight neighbours need no edge handling.
function emptySteps(){
  const distance=new Uint8Array(66*66)
  const steps=new Uint8Array(64*64*4),tops=new Uint8Array(128*128)
  const texture=new T.DataTexture(steps,64,64)
  texture.minFilter=texture.magFilter=T.LinearFilter
  function foliage(base){
    for(let k=3;k<steps.length;k+=4)steps[k]=0
    crowns(steps,base)
    texture.needsUpdate=true
  }
  function update(base){
    for(let z=1;z<=64;z++)for(let i=z*66+1;i<=z*66+64;i++){
      distance[i]=Math.min(distance[i],1+Math.min(distance[i-1],distance[i-67],distance[i-66],distance[i-65]))
    }
    for(let z=64;z>=1;z--)for(let x=64;x>=1;x--){
      const i=z*66+x
      const d=distance[i]=Math.min(distance[i],1+Math.min(distance[i+1],distance[i+67],distance[i+66],distance[i+65]))
      // Discount the current cell, half a voxel for trilinear filtering
      // and a rounding margin. Count only samples strictly inside the gap.
      const k=4*((z-1)*64+x-1)
      steps[k]=Math.max(0,Math.ceil((d-1.26)/.61))
      // A broad ceiling closes the zenith even when a horizontal ray
      // can see out of both ends of a passage. Filter a 4 m footprint
      // once per survey move. Keep height premultiplied by coverage.
      let cover=0,height=0
      if(d<=3){
        for(let j=Math.max(0,z*2-5);j<Math.min(128,z*2+3);j++){
          for(let i=Math.max(0,x*2-5);i<Math.min(128,x*2+3);i++){
            const top=tops[j*128+i]
            if(top){cover++;height+=top}
          }
        }
      }
      steps[k+1]=Math.round(255*cover/64)
      steps[k+2]=Math.round(255*height/(64*64))
    }
    foliage(base)
  }
  return {distance,tops,texture,update,foliage}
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
  let x=Infinity,z=Infinity,dirty=true,revision
  function blocks(mesh,pane){
    if(cache.has(mesh))return cache.get(mesh)
    const out=[],attr=mesh.instanceMatrix,col=mesh.instanceColor
    for(let i=0;i<attr.count;i++){
      const j=i*attr.itemSize+attr.itemSize/4
      const upright=Math.abs(attr.array[j])+Math.abs(attr.array[j+2])<=.01
      if(upright&&attr.array[j+1]<.10)continue
      mesh.getMatrixAt(i,matrix)
      matrix.premultiply(mesh.matrixWorld)
      const a=matrix.elements,w=Math.hypot(a[0],a[2]),d=Math.hypot(a[8],a[10])
      if(Math.max(w,d)<.38||!w||!d||upright&&a[5]<.35&&w*d<1.5)continue
      const ground=heightAt(a[12],a[14]),y=a[13]+(mesh.userData.level?0:ground)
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
        const high=y+a[5]/2
        out.push({u:a[12],v:a[14],low:y-a[5]/2,high,c,s,
          overhead:!pane&&high>ground+1.5,
          w,d:depth,r:Math.hypot(w,depth)+1,tint:pane?[14,18,22]:tint})
      }
    }
    cache.set(mesh,out)
    return out
  }
  function paint({u,v,low,high,c,s,w,d,r,tint,overhead=true}){
    u=(u-base.x)*scale;v=(v-base.z)*scale
    const bottom=Math.max(0,Math.round((low-base.y)*scale)),top=Math.min(rows,Math.round((high-base.y)*scale))
    const endX=Math.min(size,u+r),endZ=Math.min(size,v+r)
    if((bottom>=top&&!overhead)||endX<=0||endZ<=0||u-r>=size||v-r>=size)return
    for(let k=Math.max(0,Math.floor(v-r));k<endZ;k++)for(let i=Math.max(0,Math.floor(u-r));i<endX;i++){
      const a=i+.5-u,b=k+.5-v
      if(Math.abs(c*a+s*b)>w+.4||Math.abs(c*b-s*a)>d+.4)continue
      if(overhead&&top>gap.tops[k*size+i])gap.tops[k*size+i]=top
      gap.distance[((k>>1)+1)*66+(i>>1)+1]=0
      let p=4*((k*rows+bottom)*size+i)
      for(let j=bottom;j<top;j++,p+=size*4){
        pixels[p]=tint[0];pixels[p+1]=tint[1];pixels[p+2]=tint[2];pixels[p+3]=255
      }
    }
  }
  function update(eye,nearby){
    if(!dirty&&Math.max(Math.abs(eye.x-x),Math.abs(eye.z-z))<6){
      // A planting page changes only the small sky mask.
      if(revision!==habitatRevision)gap.foliage(base)
      revision=habitatRevision
      return
    }
    revision=habitatRevision
    x=Math.round(eye.x);z=Math.round(eye.z)
    base.set(x-32,Math.round(heightAt(x,z))-4,z-32)
    pixels.fill(0)
    gap.distance.fill(64)
    gap.tops.fill(0)
    const apertures=[]
    nearby(x,z,46,mesh=>{
      const flags=mesh.material.defines
      const pane=flags?.PANE||flags?.BOND===-.25
      if(!(flags?.BOX||pane)||!mesh.instanceColor||!mesh.instanceMatrix?.array.length)return
      if(pane)apertures.push(mesh)
      else for(const block of blocks(mesh,false))paint(block)
    })
    for(const mesh of apertures)for(const block of blocks(mesh,true))paint(block)
    gap.update(base)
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
  vec2 overhead(vec3 p,vec3 axis,float d,float powder){
    if(d>=23.||localBounce==0.)return vec2(0.);
    vec3 site=p-streetOrigin;
    vec4 field=textureLod(streetSteps,(site.xz+.64*axis.xz)/64.,0.);
    float top=32.*field.b/max(field.g,.01);
    float roof=smoothstep(.24,.96,field.g)*smoothstep(.15,1.65,top-site.y);
    float leaf=field.a*(1.-smoothstep(5.,12.,site.y))*(1.-.85*powder);
    return vec2(roof,leaf)*localBounce*(1.-smoothstep(14.,23.,d));
  }
  vec4 streetHit(vec3 p,vec3 ray,out float distanceToWall){
    distanceToWall=1.;
    for(int i=0;i<40;){
      vec3 uv=(p-streetOrigin+ray*distanceToWall)/vec3(64.,32.,64.);
      if(any(greaterThan(abs(uv-.5),vec3(.5))))break;
      int skip=int(texelFetch(streetSteps,min(ivec2(uv.xz*64.),ivec2(63)),0).r*255.+.5);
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
