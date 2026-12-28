import * as T from 'three'
import {surfaceIds} from '../architecture/materials.js'
import {uploadVolume} from '../core/volume.js'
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

// The first 128 slices hold half-metre solids. In the last sixteen, put
// two one-metre fields side by side, in XZY order. A downward sweep
// transports four inclined sky lobes and the first diffuse return. Spread
// each lobe towards the local mean as it travels, so an opening projects
// a soft pool rather than four copies of its outline. This is transfer,
// independent of the sun, weather, eye and exposure.
function openings(pixels,tops){
  const plane=128*64*4
  // One empty border cell supplies the incoming sky at the survey edge.
  const stride=66*8
  let above=new Float32Array(66*stride),below=new Float32Array(66*stride)
  function clear(field){
    for(let i=0;i<field.length;i+=8){
      field[i]=field[i+1]=field[i+2]=field[i+3]=1
      field[i+4]=field[i+5]=field[i+6]=0
      field[i+7]=8
    }
  }
  clear(below)
  return ()=>{
    clear(above)
    for(let y=15;y>=0;y--)for(let z=0;z<64;z++){
      let out=(128+y)*plane+z*512
      let voxel=z*2*plane+y*1024
      for(let x=0;x<64;x++,out+=4,voxel+=8){
        const i=(z+1)*stride+(x+1)*8
        const east=above[i+8],south=above[i+stride+1],west=above[i-8+2],north=above[i-stride+3]
        const mean=.25*(east+south+west+north)
        // A high side light can lie above the 45° ray. Mix in the
        // steeper paths through the centre of the cell above.
        const steep=.25*(above[i]+above[i+1]+above[i+2]+above[i+3])
        // Area of the sky directly overhead, at the actual receiver
        // height. A ground floor or a sill below it cannot seal the sky.
        const t=z*256+x*2,h=y*2
        const roof=(tops[t]>h)+(tops[t+1]>h)+(tops[t+128]>h)+(tops[t+129]>h)
        pixels[out]=roof*63.75+.5
        pixels[out+1]=128+127*(east-west)+.5
        pixels[out+2]=128+127*(south-north)+.5
        pixels[out+3]=255*(.68*mean+.32*steep)+.5
        // Resolve the first occupied half metre in each quarter column.
        // A slit beside a pier remains a source even if the other three
        // quarters are solid. Keep the returned colour premultiplied.
        let count=0,r=0,g=0,b=0
        if(roof){
          for(let k=0;k<4;k++){
            let a=voxel+(k&1)*4+(k>>1)*plane
            if(!pixels[a+3])a+=512
            if(!pixels[a+3])continue
            count++
            r+=pixels[a];g+=pixels[a+1];b+=pixels[a+2]
          }
        }
        const pass=1-count*.25
        const spread=.18*mean+.32*steep
        below[i]=pass*(.5*east+spread)
        below[i+1]=pass*(.5*south+spread)
        below[i+2]=pass*(.5*west+spread)
        below[i+3]=pass*(.5*north+spread)
        // Return light from the exposed side of a wall. A continuous
        // opaque deck must not relay the sun on its back to the room.
        const source=.25*Math.min(mean*1.5,Math.max(Math.abs(east-west),Math.abs(north-south)))
        for(let k=4;k<7;k++){
          const j=i+k
          const incoming=.25*(above[j-8]+above[j+8]+above[j-stride]+above[j+stride])
          const colour=k===4?r:k===5?g:b
          below[j]=colour*source+pass*incoming
          pixels[out+256+k-4]=Math.min(255,incoming+.5)
        }
        const clearance=pass*Math.min(8,above[i+7]+1)
        below[i+7]=clearance
        pixels[out+259]=255*clearance/8+.5
      }
      if(z===63){const temp=above;above=below;below=temp}
    }
  }
}

// A camera-independent field of nearby massing, including behind the eye.
// Rasterise the roof pitches and actual apertures at the same scale as
// the ranges. Finish with the panes so a solid room core cannot hide them.
export function reflections(air,renderer){
  const size=128,rows=64,scale=2
  // Keep the deferred WebGL draw within 16 samplers. The independent
  // foliage update writes only the 64 × 64 rectangle in the final slice.
  const layers=import.meta.webgpu?144:145
  const pixels=new Uint8Array(size*layers*rows*4)
  const map=new T.Data3DTexture(pixels,size,rows,layers)
  map.minFilter=map.magFilter=T.LinearFilter
  const base=new T.Vector3(),matrix=new T.Matrix4(),cache=new WeakMap()
  const gap=emptySteps()
  const transfer=openings(pixels,gap.tops)
  if(import.meta.webgpu)air.streetSteps={value:gap.texture}
  function packSteps(partial){
    const data=gap.texture.image.data
    for(let j=0;j<64;j++)
      pixels.set(data.subarray(j*256,(j+1)*256),((144*rows+j)*size)*4)
    if(partial)uploadVolume(renderer,map,data,0,0,144,64,64,1)
  }
  air.frontages={value:map}
  air.streetOrigin={value:base}
  let x=Infinity,z=Infinity,dirty=true,revision
  function blocks(mesh,pane){
    if(cache.has(mesh))return cache.get(mesh)
    const out=[],attr=mesh.instanceMatrix,col=mesh.instanceColor
    for(let i=0;i<attr.count;i++){
      const j=i*attr.itemSize+attr.itemSize/4
      const upright=Math.abs(attr.array[j])+Math.abs(attr.array[j+2])<=.01
      if(upright&&attr.array[j+1]<.045)continue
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
        const half=Math.max(a[5]/2,w*d>=1.5?.25:0)
        const high=y+half
        out.push({u:a[12],v:a[14],low:y-half,high,c,s,
          overhead:!pane&&high>ground+1.5,
          w,d:depth,r:Math.hypot(w,depth)+1,tint:pane?[14,18,22]:tint})
      }
    }
    cache.set(mesh,out)
    return out
  }
  // Cut roof sheets are indexed triangles, independent of the box
  // batches. Keep the real valleys, open courts and clerestory gaps.
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
  function roof(mesh){
    const {attributes:{position,color},index}=mesh.geometry
    if(!index?.array.length||!position?.array.length||!color)return
    function point(v,id){
      v.fromBufferAttribute(position,id).applyMatrix4(mesh.matrixWorld)
      if(!mesh.userData.level)v.y+=heightAt(v.x,v.z)
      v.sub(base).multiplyScalar(scale)
    }
    for(let k=0;k<index.count;k+=3){
      const id=index.array[k]
      point(a,id);point(b,index.array[k+1]);point(c,index.array[k+2])
      const left=Math.max(0,Math.floor(Math.min(a.x,b.x,c.x))),right=Math.min(size,Math.max(a.x,b.x,c.x))
      const back=Math.max(0,Math.floor(Math.min(a.z,b.z,c.z))),front=Math.min(size,Math.max(a.z,b.z,c.z))
      if(left>=right||back>=front)continue
      b.sub(a);c.sub(a)
      const determinant=b.x*c.z-b.z*c.x
      if(Math.abs(determinant)<.01)continue
      const red=Math.min(255,Math.round(color.getX(id)*255))
      const green=Math.min(255,Math.round(color.getY(id)*255))
      const blue=Math.min(255,Math.round(color.getZ(id)*255))
      for(let j=back;j<front;j++)for(let i=left;i<right;i++){
        const dx=i+.5-a.x,dz=j+.5-a.z
        const u=(dx*c.z-dz*c.x)/determinant,v=(dz*b.x-dx*b.z)/determinant
        if(u<0||v<0||u+v>1)continue
        const y=Math.floor(a.y+u*b.y+v*c.y)
        if(y<0||y>=rows)continue
        const p=4*((j*rows+y)*size+i),t=j*size+i
        pixels[p]=red;pixels[p+1]=green;pixels[p+2]=blue;pixels[p+3]=255
        gap.tops[t]=Math.max(gap.tops[t],y+1)
        gap.distance[((j>>1)+1)*66+(i>>1)+1]=0
      }
    }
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
      if(revision!==habitatRevision){
        gap.foliage(base)
        if(!import.meta.webgpu)packSteps(true)
      }
      revision=habitatRevision
      return
    }
    revision=habitatRevision
    x=Math.round(eye.x);z=Math.round(eye.z)
    base.set(x-32,Math.round(heightAt(x,z))-4,z-32)
    pixels.fill(0,0,size*size*rows*4)
    gap.distance.fill(64)
    gap.tops.fill(0)
    const apertures=[]
    nearby(x,z,46,mesh=>{
      const flags=mesh.material.defines
      const finish=mesh.material.userData.finish??flags?.FINISH
      if(!mesh.isInstancedMesh&&(finish===surfaceIds.slate||finish===surfaceIds.lead||finish===surfaceIds.tile))
        return roof(mesh)
      const pane=flags?.PANE||flags?.BOND===-.25
      if(!(flags?.BOX||pane)||!mesh.instanceColor||!mesh.instanceMatrix?.array.length)return
      if(pane)apertures.push(mesh)
      else for(const block of blocks(mesh,false))paint(block)
    })
    for(const mesh of apertures)for(const block of blocks(mesh,true))paint(block)
    gap.update(base)
    transfer()
    if(!import.meta.webgpu)packSteps(false)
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
  vec2 overhead(vec3 p,vec3 axis,float d,float powder,out float block,out vec3 returned){
    block=0.;
    returned=vec3(0.);
    if(d>=23.||localBounce==0.)return vec2(0.);
    vec3 site=p-streetOrigin+.72*axis;
    vec4 field=textureLod(frontages,vec3(site.xz,144.5)/vec3(128.,64.,145.),0.);
    float top=32.*field.b/max(field.g,.01);
    float broad=smoothstep(.24,.96,field.g)*smoothstep(.15,1.65,top-site.y);
    float leaf=field.a*(1.-smoothstep(5.,12.,site.y))*(1.-.85*powder);
    float fade=localBounce*(1.-smoothstep(10.,23.,d));
    float weight=smoothstep(0.,1.,site.y)*(1.-smoothstep(12.,15.,site.y));
    vec3 uv=vec3(site.xz,128.5+clamp(site.y,0.,15.))/vec3(128.,64.,145.);
    vec4 lobes=textureLod(frontages,uv,0.);
    vec4 bounce=textureLod(frontages,uv+vec3(.5,0.,0.),0.);
    returned=bounce.rgb*(fade*weight);
    float roof=mix(broad,lobes.x,.82*weight)*fade;
    vec2 towards=(lobes.yz-128./255.)*(255./127.*fade*weight);
    float opening=dot(towards,.42*axis.xz+.57*skyDirection.xz*(.34-.29*cloud));
    float side=clamp((1.-lobes.w)*fade*weight-opening,0.,1.);
    float high=smoothstep(.32,.86,bounce.a)*smoothstep(.015,.29,lobes.w)*weight;
    block=mix(.30*side,.28+.48*side-.27*high,roof);
    return vec2(roof,leaf*fade);
  }
  vec4 frontageAt(vec3 p){
    vec3 uv=p/vec3(64.,32.,72.5);
    uv.z=min(uv.z,127.5/145.);
    return textureLod(frontages,uv,0.);
  }
  vec4 streetHit(vec3 p,vec3 ray,float limit,inout float distanceToWall){
    for(int i=0;i<40;){
      vec3 site=p-streetOrigin+ray*distanceToWall;
      if(distanceToWall>limit||any(greaterThan(abs(site-vec3(32.,16.,32.)),vec3(32.,16.,32.))))break;
      int skip=int(texelFetch(frontages,ivec3(min(ivec2(site.xz),ivec2(63)),144),0).r*255.+.5);
      if(skip>0){
        i+=skip;
        distanceToWall+=.61*float(skip);
        continue;
      }
      vec4 hit=frontageAt(site);
      if(hit.a>.12){
        // Interpolate the leading edge and sample inside the wall. This
        // avoids alternating clear and dark strips at the march interval.
        distanceToWall-=.5*hit.a;
        vec4 inner=frontageAt(site+ray*.36);
        if(inner.a>hit.a)hit=inner;
        return vec4(hit.rgb/hit.a,smoothstep(.12,.52,hit.a));
      }
      i++;
      distanceToWall+=.61;
    }
    return vec4(0.);
  }
  // Four samples across the leading edge give both a filtered colour
  // and the gradient of occupancy. The reflected building owns its
  // incident light, even when the viewer looks obliquely along a pane.
  vec3 streetImage(vec3 result,vec3 p,vec3 ray,float clarity,float width,float beam){
    float weight=clarity*localBounce*(1.-smoothstep(15.,24.,length(p-cameraPosition)));
    if(weight<=.02)return result;
    float reach=1.;
    vec4 hit=streetHit(p,ray,24.,reach);
    if(hit.a==0.)return result;
    vec3 at=p-streetOrigin+ray*reach;
    float edge=length(p.xz+ray.xz*reach-cameraPosition.xz);
    weight*=hit.a*(1.-smoothstep(21.,26.,edge))*(1.-smoothstep(19.,24.,reach));
    vec2 offset=vec2(.22,-.22)*(1.+min(1.2,width*reach));
    vec4 a=frontageAt(at+offset.xxx),b=frontageAt(at+offset.xyy);
    vec4 c=frontageAt(at+offset.yxy),d=frontageAt(at+offset.yyx);
    vec4 sum=a+b+c+d;
    vec3 axis=(b.a+c.a+d.a-a.a)-2.*vec3(b.a,c.a,d.a);
    vec3 normal=normalize(axis-ray*(.42+max(0.,dot(axis,ray))));
    vec3 tint=(sum.rgb+hit.rgb)/(sum.a+1.);
    float sunward=max(0.,dot(normal,sunDir));
    vec3 face=at+.68*normal;
    vec3 uv=vec3(clamp(face.xz,vec2(.5),vec2(63.5)),128.5+clamp(face.y,0.,15.))/vec3(128.,64.,145.);
    vec4 lobes=textureLod(frontages,uv,0.);
    float access=1.-lobes.r*(.71-.42*lobes.a)*(1.-smoothstep(12.,15.,face.y));
    vec3 incident=(skyLight*.59+sunColor*(.74*beam*sunlight*sunward))*access;
    return mix(result,tint*incident,weight);
  }
  vec3 reflectedSky(vec3 p,vec3 ray,float clarity){
    float h=max(0.,ray.y);
    float clear=exp2(-(.15+.35*haze)*(1.-h)/(h+.022));
    vec3 air=skyHorizon(max(0.,dot(ray,skyDirection)),solarStrength());
    vec3 sky=mix(air,zenith,clear);
    if(cloud>.14&&cloud<.78&&h>.04&&clarity>.02){
      float cover=smoothstep(.43,.64,cloudBank(cloudBase(p,ray,windTime)).x);
      sky=mix(sky,horizon*1.18,cover*clarity*smoothstep(.04,.19,h));
    }
    return sky;
  }
`
