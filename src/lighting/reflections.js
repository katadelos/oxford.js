import * as T from 'three'
import {surfaceIds} from '../architecture/materials.js'
import {uploadVolume} from '../core/volume.js'
import {heightAt} from '../landscape/terrain.js'
import {nearbyTrees,habitatRevision} from '../landscape/v2/groundRegion.js'
import {grid,world,C,S} from '../survey/southRoads.js'
import {localTransport} from './localTransport.js'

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

// The first 128 slices hold half-metre solids. In the next sixteen, put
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

// Two nearby sheets per cubic metre, followed by their measured planes
// and grids. A half-metre solid is enough to locate a range across the
// street, but not to separate the lights reflected in a shop window.
function apertureTable(pixels){
  const slice=128*64*4
  const cells=new Uint16Array(pixels.buffer,145*slice,16*slice/2)
  const planes=new Uint16Array(pixels.buffer,161*slice,2*slice/2)
  const distance=new Float32Array(cells.length)
  let count
  function clear(){
    count=0
    cells.fill(0)
    distance.fill(Infinity)
  }
  function insert({u,v,low,high,c,s,w,grid},base){
    const x=u-base.x,z=v-base.z,y=(low+high)*.5-base.y,h=high-low
    const dx=.5*w*Math.abs(c)+1.4,dz=.5*w*Math.abs(s)+1.4
    if(x+dx<=0||z+dz<=0||x-dx>=64||z-dz>=64||low>=base.y+32||high<=base.y||count>=planes.length/8)return
    const id=++count,k=(id-1)*8
    planes[k]=Math.round((x+16)*512)
    planes[k+1]=Math.round((z+16)*512)
    planes[k+2]=Math.round((y+16)*512)
    planes[k+3]=Math.round(128+127*c)|Math.round(128+127*s)<<8
    planes[k+4]=Math.round(w*512)
    planes[k+5]=Math.round(h*512)
    const stone=grid.kind==='pointed'||grid.kind==='tracery'||grid.kind==='segmental'||grid.kind==='square'
    planes[k+6]=(grid.lights||1)|(grid.rows||1)<<8
    planes[k+7]=Math.round(255*(grid.rise||0))|((stone?2+(grid.bars||0):grid.kind==='sash'?1:0)<<8)
    const top=Math.min(32,high-base.y+.12),bottom=Math.max(0,Math.floor(low-base.y-.12))
    for(let j=Math.max(0,Math.floor(z-dz));j<Math.min(64,z+dz);j++){
      for(let i=Math.max(0,Math.floor(x-dx));i<Math.min(64,x+dx);i++){
        const a=i+.5-x,b=j+.5-z
        const depth=Math.abs(b*c-a*s),side=Math.abs(a*c+b*s)-.5*w
        if(side>.82||depth>1.48)continue
        for(let l=bottom;l<top;l++){
          const at=2*((l>>1)*8192+j*128+(l&1)*64+i)
          const d=depth+Math.max(0.,side)+Math.max(0.,Math.abs(l+.5-y)-.5*h)
          if(d>=distance[at+1])continue
          const first=d<distance[at]
          if(first){
            distance[at+1]=distance[at]
            cells[at+1]=cells[at]
          }
          const slot=first?at:at+1
          distance[slot]=d
          cells[slot]=id
        }
      }
    }
  }
  return {clear,insert}
}

// A camera-independent field of nearby massing, including behind the eye.
export function reflections(air,renderer){
  const local=localTransport(air)
  // The temporal pass supplies paired depth and colour to wet stone,
  // windows and rivers. A zero lens marks the first draw or camera cut.
  Object.assign(air,{
    riverScene:{value:null},riverDepth:{value:null},riverClip:{value:new T.Matrix4()},
    riverEye:{value:new T.Vector3()},riverLens:{value:new T.Vector3()}
  })
  const size=128,rows=64,scale=2
  // 128 slices of solids, 16 sky transfer planes, the GL step map and
  // 18 aperture planes. All are sampled through one texture unit.
  const layers=163
  const pixels=new Uint8Array(size*layers*rows*4)
  const panes=apertureTable(pixels)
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
    if(!import.meta.webgpu&&partial)uploadVolume(renderer,map,data,0,0,144,64,64,1)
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
        const code=mesh.finishes?.[i]??0
        const light=pane||(code&56)!==56&&((code&7)===4||(code&56)===32)
        if(!light&&Math.min(w,d)<.09)continue
        const half=Math.max(a[5]/2,w*d>=1.5?.25:0)
        const high=y+half
        const turn=light&&w<d
        out.push({u:a[12],v:a[14],low:y-half,high,c:turn?-s:c,s:turn?c:s,
          overhead:!light&&high>ground+1.5,grid:light?(mesh.geometry.userData.joinery??{}):null,
          w:turn?d:w,d:light?.32:d,r:Math.hypot(w,d)+1,tint})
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
  function paint({u,v,low,high,c,s,w,d,r,tint,grid,overhead=true}){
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
        if(grid&&pixels[p+3])continue
        pixels[p]=tint[0];pixels[p+1]=tint[1];pixels[p+2]=tint[2];pixels[p+3]=255
      }
    }
  }
  function roofSheet(mesh){
    if(mesh.isInstancedMesh)return false
    const finish=mesh.material.userData.finish??mesh.material.defines?.FINISH
    return finish===surfaceIds.slate||finish===surfaceIds.lead||finish===surfaceIds.tile
  }
  function blockKind(mesh){
    if(!mesh.instanceColor||!mesh.instanceMatrix?.array.length)return
    const flags=mesh.material.defines
    if(flags?.PANE||flags?.BOND===-.25)return 'pane'
    if(flags?.BOX)return 'box'
  }
  function update(eye,nearby,speed){
    local.update(eye,nearby,speed)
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
    panes.clear()
    nearby(x,z,46,mesh=>{
      if(roofSheet(mesh))return roof(mesh)
      const kind=blockKind(mesh)
      if(!kind)return
      for(const block of blocks(mesh,kind==='pane')){
        if(block.grid)apertures.push(block)
        else paint(block)
      }
    })
    for(const block of apertures){paint(block);panes.insert(block,base)}
    gap.update(base)
    transfer()
    if(!import.meta.webgpu)packSteps(false)
    map.needsUpdate=true
    dirty=false
  }
  function within({center,radius}){
    return (center.x-x)**2+(center.z-z)**2<=(radius+46)**2
  }
  // The circular nearby query encloses the corners of the 64 m square.
  // A whole side street can enter that circle without touching a voxel.
  function reachesSurvey(mesh,{center,radius}){
    if(roofSheet(mesh)){
      const dx=Math.max(0,Math.abs(center.x-x)-32),dz=Math.max(0,Math.abs(center.z-z)-32)
      return dx*dx+dz*dz<=radius*radius
    }
    // Use the cached footprint on removal, even after instance disposal.
    let parts=cache.get(mesh)
    if(!parts){
      const kind=blockKind(mesh)
      if(!kind)return false
      parts=blocks(mesh,kind==='pane')
    }
    for(const {u,v,r,w,grid} of parts){
      // paint() works in half metres. The aperture search extends another
      // 1.4 m from the projected pane in either direction.
      const reach=32+Math.max(r/scale,grid?w*.5+1.4:0)
      if(Math.abs(u-x)<=reach&&Math.abs(v-z)<=reach)return true
    }
    return false
  }
  function invalidate({bounds,items}){
    local.invalidate(bounds)
    // Neighbouring cells include signs and small fittings which never
    // enter the reflection volume. Match the actual nearby mesh query.
    if(dirty||!within(bounds))return
    for(const {mesh,sphere} of items)if(within(sphere)&&reachesSurvey(mesh,sphere)){
      dirty=true
      break
    }
  }
  return {update,invalidate,settleAt:local.settleAt}
}

export const reflectionField=`
  uniform highp sampler3D frontages;
  uniform vec3 streetOrigin;
  uniform float wetness;
  float glassReturn(float cosine,float insideCos){
    vec2 waves=vec2(cosine,1.52*cosine);
    vec2 through=vec2(1.52*insideCos,insideCos);
    vec2 amplitude=(waves-through)/(waves+through);
    return .5*dot(amplitude,amplitude);
  }
  vec2 rainRing(vec2 q,float t){
    float seed=billow(floor(q)).x;
    float age=fract(t*1.64+seed*15.);
    vec2 delta=fract(q)-.5+(fract(seed*vec2(37.,73.))-.5)*.32;
    float r=length(delta),phase=r-age*.34;
    return delta/max(r,.001)*sin(phase*112.)*exp(-abs(phase)*23.)*(1.-age);
  }
  vec2 overhead(vec3 p,vec3 axis,float d,float powder,out float block,out vec3 returned){
    block=0.;
    returned=vec3(0.);
    if(d>=23.||localBounce==0.)return vec2(0.);
    vec3 site=p-streetOrigin+.72*axis;
    vec4 field=textureLod(frontages,vec3(site.xz,144.5)/vec3(128.,64.,163.),0.);
    float top=32.*field.b/max(field.g,.01);
    float broad=smoothstep(.24,.96,field.g)*smoothstep(.15,1.65,top-site.y);
    float leaf=field.a*(1.-smoothstep(5.,12.,site.y))*(1.-.85*powder);
    float fade=localBounce*(1.-smoothstep(10.,23.,d));
    float weight=smoothstep(0.,1.,site.y)*(1.-smoothstep(12.,15.,site.y));
    vec3 uv=vec3(site.xz,128.5+clamp(site.y,0.,15.))/vec3(128.,64.,163.);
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
    vec3 uv=p/vec3(64.,32.,81.5);
    uv.z=min(uv.z,127.5/163.);
    return textureLod(frontages,uv,0.);
  }
  float fineWeight(vec3 p,float reach){
    #ifdef STREET_FIELD
      return localWeight(p)*(1.-smoothstep(7.,10.,reach));
    #else
      return 0.;
    #endif
  }
  vec4 reflectionSample(vec3 p,float fine){
    #ifdef STREET_FIELD
      if(fine>=1.)return localHit(p);
      if(fine>0.)return mix(frontageAt(p-streetOrigin),localHit(p),fine);
    #endif
    return frontageAt(p-streetOrigin);
  }
  vec4 streetHit(vec3 p,vec3 ray,float limit,inout float distanceToWall){
    for(int i=0;i<64;i++){
      vec3 point=p+ray*distanceToWall;
      vec3 site=point-streetOrigin;
      if(distanceToWall>limit||any(greaterThan(abs(site-vec3(32.,16.,32.)),vec3(32.,16.,32.))))break;
      float fine=fineWeight(point,distanceToWall);
      #ifdef STREET_FIELD
      if(fine>=1.){
        ivec3 base=ivec3(192,192,textureSize(lightField,0).z-25);
        ivec3 cell=base+ivec3((point-localOrigin.xyz).xzy*2.);
        float skip=texelFetch(lightField,cell,0).r*255.;
        if(skip>.5){
          distanceToWall+=min(.24*round(skip),8.-distanceToWall);
          continue;
        }
      }
      #endif
      if(fine<=0.){
        float skip=texelFetch(frontages,ivec3(min(ivec2(site.xz),ivec2(63)),144),0).r*255.;
        if(skip>.5){
          distanceToWall+=.61*round(skip);
          continue;
        }
      }
      vec4 hit=reflectionSample(point,fine);
      if(hit.a>.1){
        // Interpolate the leading edge and sample inside the wall. This
        // avoids alternating clear and dark strips at the march interval.
        float radius=mix(.5,.25,fine);
        distanceToWall=max(.04,distanceToWall-radius*hit.a);
        vec4 inner=reflectionSample(point+ray*(radius*.68),fine);
        if(inner.a>hit.a)hit=inner;
        return vec4(hit.rgb/hit.a,smoothstep(.1,.48,hit.a));
      }
      distanceToWall+=fine>0.?.24:.61;
    }
    return vec4(0.);
  }
  float plateReturn(float c){
    float r=glassReturn(c,sqrt(1.-(1.-c*c)/(1.52*1.52)));
    return 2.*r/(1.+r);
  }
  // From the first occupied cell, locate the actual off-screen opening.
  // A pair of candidates keeps the narrow pier between adjoining lights.
  vec2 aperturePair(vec4 x){
    return round(x.rb*255.)+256.*round(x.ga*255.);
  }
  vec3 oppositeWindow(vec3 p,vec3 ray,float cone,vec3 light,vec3 sky,vec3 wall){
    ivec3 cell=ivec3(clamp(p+ray*.42,vec3(0.),vec3(63.,31.,63.)));
    ivec3 address=ivec3(cell.x+(cell.y%2)*64,cell.z,145+cell.y/2);
    ivec2 pair=ivec2(aperturePair(texelFetch(frontages,address,0)));
    float blur=clamp(cone,.019,.24);
    for(int j=0;j<2;j++){
      int id=pair[j]-1;
      if(id<0)break;
      ivec3 start=ivec3(4*(id%32),(id/32)%64,161+id/2048);
      vec2 centre=aperturePair(texelFetch(frontages,start,0))/512.-16.;
      vec4 data=texelFetch(frontages,start+ivec3(1,0,0),0);
      vec2 axis=normalize(data.ba*255.-128.);
      vec2 n=vec2(-axis.y,axis.x);
      float cosine=dot(ray.xz,n);
      if(abs(cosine)<.12)continue;
      float t=dot(centre-p.xz,n)/cosine;
      if(t<-.55||t>1.72)continue;
      vec2 size=aperturePair(texelFetch(frontages,start+ivec3(2,0,0),0))/512.;
      vec3 hit=p+ray*t;
      vec2 uv=vec2(dot(hit.xz-centre,axis),hit.y-(aperturePair(data).x/512.-16.));
      vec2 edge=.5*size-abs(uv);
      if(min(edge.x,edge.y)<-blur)continue;
      vec4 frame=round(texelFetch(frontages,start+ivec3(3,0,0),0)*255.);
      float rise=frame.b/255.*size.y;
      float x=2.*uv.x/size.x;
      float head=.5*size.y-rise*(1.-sqrt(clamp(1.-x*x,0.,1.)))-uv.y;
      float inset=min(head,min(edge.x,edge.y));
      vec2 span=size/max(vec2(1.),frame.rg);
      vec2 dist=abs(fract((uv+.5*size)/span+.5)-.5)*span;
      float seam=min(dist.x,dist.y);
      if(frame.a==1.)seam=min(seam,abs(uv.y)-.026);
      float radius=frame.a>=2.?.048:.014;
      float lead=0.;
      if(frame.a>=2.){
        // The direct leaded shader divides each stone light into three
        // quarries across. Its row count is independent of the transoms.
        float came=abs(fract((uv.x+.5*size.x)*3./span.x+.5)-.5)*span.x/3.;
        // Preserve the projected area of a 14 mm came across the cone.
        float band=1./(blur+.007);
        lead=max(0.,1.-min(came,dist.y)*band)*(.014*band);
        seam=dist.x;
        if(frame.a>2.){
          float pitch=size.y/(frame.a-1.);
          seam=min(seam,abs(fract((uv.y+.5*size.y)/pitch+.28)-.5)*pitch);
        }
      }
      float bar=(1.-smoothstep(radius-blur,radius+blur,seam))*min(1.,radius/blur);
      float trim=1.-smoothstep(.046-blur,.046+blur,inset);
      vec3 glass=sky*(.085+.56*plateReturn(abs(cosine)))+(.17*light+.12*sky)*lead;
      vec3 joinery=light*vec3(.37,.34,.28);
      vec3 surface=mix(glass,joinery,max(bar,trim));
      return mix(wall,surface,smoothstep(-blur,blur,inset));
    }
    return wall;
  }
  // Four samples across the leading edge give both a filtered colour
  // and the gradient of occupancy. The reflected building owns its
  // incident light, even when the viewer looks obliquely along a pane.
  vec3 streetSolids(vec3 result,vec3 p,vec3 ray,float width,float beam){
    float weight=1.-smoothstep(15.,24.,length(p-cameraPosition));
    if(weight<=.01)return result;
    float reach=mix(.92,.3,fineWeight(p,0.));
    vec4 hit=streetHit(p,ray,24.,reach);
    if(hit.a==0.)return result;
    #ifdef STREET_FIELD
      // Composite thin shelves and their lining along the same ray.
      float coverage=localWeight(p+ray*reach)*(1.-smoothstep(6.,8.,reach));
      if(coverage>.01){
        vec4 layer=vec4(0.);
        for(int i=0;i<5;i++){
          vec3 point=p+ray*(reach+.082+.192*float(i));
          layer+=(1.-layer.a)*localHit(point);
          if(layer.a>.98)break;
        }
        float opacity=mix(hit.a,layer.a,coverage);
        hit=vec4(mix(hit.rgb*hit.a,layer.rgb,coverage)/max(.001,opacity),opacity);
      }
    #endif
    vec3 at=p+ray*reach;
    float edge=length(at.xz-cameraPosition.xz);
    weight*=hit.a*(1.-smoothstep(21.,26.,edge))*(1.-smoothstep(19.,24.,reach));
    float fine=fineWeight(at,reach);
    float radius=mix(.22,.115,fine)*(1.+min(1.2,width*reach));
    vec2 offset=vec2(radius,-radius);
    vec4 a=reflectionSample(at+offset.xxx,fine),b=reflectionSample(at+offset.xyy,fine);
    vec4 c=reflectionSample(at+offset.yxy,fine),d=reflectionSample(at+offset.yyx,fine);
    vec4 sum=a+b+c+d;
    vec3 axis=(b.a+c.a+d.a-a.a)-2.*vec3(b.a,c.a,d.a);
    vec3 normal=normalize(axis-ray*(.42+max(0.,dot(axis,ray))));
    vec3 tint=(sum.rgb+hit.rgb)/(sum.a+1.);
    float sunward=max(0.,dot(normal,sunDir));
    vec3 face=at-streetOrigin+.68*normal;
    vec3 uv=vec3(clamp(face.xz,vec2(.5),vec2(63.5)),128.5+clamp(face.y,0.,15.))/vec3(128.,64.,163.);
    vec4 lobes=textureLod(frontages,uv,0.);
    float access=1.-lobes.r*(.71-.42*lobes.a)*(1.-smoothstep(12.,15.,face.y));
    vec3 diffuse=skyLight*(.59*access);
    #ifdef STREET_FIELD
      diffuse=nearIrradiance(at,normal,normal,distance(at,cameraPosition),diffuse,skyLight*.59,sunColor*(beam*sunlight));
    #endif
    vec3 incident=diffuse+sunColor*(.74*beam*sunlight*sunward*access);
    vec3 wall=tint*incident;
    if(width<.02&&reach>1.)wall=oppositeWindow(at-streetOrigin,ray,width*reach,incident,skyLight*access,wall);
    return mix(result,wall,weight);
  }
  #if !defined(RESOLVE) && !defined(SURVEY_GRID) && (NUM_DIR_LIGHT_SHADOWS == 2 || defined(GROUND) || defined(SHOP_PLATE))
    #define REFLECTED_VIEW
  #endif
  #if defined(WATER_REFLECTION) || defined(REFLECTED_VIEW)
    // WebGL's full-size previous view is already paired for the river.
    // Depth and colour are both bottom-up and the colour has a shoulder.
    uniform highp sampler2D riverDepth,riverScene;
    uniform mat4 riverClip;
    uniform vec3 riverEye;
    uniform vec3 riverLens;
    float reflectionDepth(vec2 uv){
      float z=textureLod(riverDepth,uv,0.).r;
      return riverLens.y/(2.*z-1.+riverLens.x);
    }
    vec3 viewLight(vec2 uv){
      vec4 s=textureLod(riverScene,uv,0.);
      float peak=max(s.r,max(s.g,s.b));
      float gain=peak>.5?.25/(peak*max(.004,1.-peak)):1.;
      // The temporal history carries contact shade separately. A direct
      // draw has already shaded the colour and kept alpha one.
      return s.rgb*(gain*(1.-riverLens.z*s.a));
    }
    #if defined(STREET_FIELD) && !defined(WATER_REFLECTION)
    // Weight a second sheet by its response to the reflected ray,
    // rather than repeating the grazing return seen by the old eye.
    float plateTransfer(vec3 point,vec3 ray){
      float fade=localWeight(point);
      if(fade<=0.)return 1.;
      vec3 p=point-localOrigin.xyz;
      ivec3 address=ivec3(192+ivec2(p.xz*4.),textureSize(lightField,0).z-1);
      vec4 plate=texelFetch(lightField,address,0);
      if(plate.a==0.)return 1.;
      vec2 n=(plate.rg*255.-128.)/127.;
      float prior=dot(n,normalize(riverEye-point).xz);
      float next=-dot(n,ray.xz);
      if(prior<=0.||next<=prior)return 1.;
      float inset=min(p.y-12.*plate.b,12.*plate.a-p.y);
      return mix(1.,plateReturn(next)/plateReturn(prior),fade*smoothstep(-.05,.08,inset));
    }
    #endif
    vec4 reflectedScene(vec3 p,vec3 ray,float width,bool pane){
      if(riverLens.y==0.||distance(cameraPosition,riverEye)>3.)return vec4(0.);
      vec4 start=riverClip*vec4(p-riverEye,1.);
      vec4 slope=riverClip*vec4(ray,0.);
      if(start.w<=0.||slope.w<=.075)return vec4(0.);
      vec2 pixels=vec2(textureSize(riverDepth,0));
      float low=0.,high=0.,t=.12,depth=0.,gap=0.;
      vec2 uv=vec2(0.);
      int refine=0;
      int steps=22;
      #ifndef WATER_REFLECTION
        // A cab can fit between ordinary depth steps on a polished
        // plate. Projected speed is sweep / q.w² pixels/m.
        bool plate=pane&&width<.004;
        float sweep=0.;
        if(plate){
          sweep=.5*length((slope.xy-start.xy/start.w*slope.w)*pixels)*start.w;
          steps=44;
        }
      #endif
      for(int i=0;i<steps;i++){
        vec4 q=start+t*slope;
        #ifndef WATER_REFLECTION
          if(t>36.)break;
        #endif
        if(any(greaterThanEqual(abs(q.xy),q.ww)))break;
        vec2 at=.5+.5*q.xy/q.w;
        float seen=reflectionDepth(at);
        if(q.w>=seen&&seen>start.w+.064){
          depth=seen;
          uv=at;
          gap=q.w-seen;
          high=t;
        }else low=t;
        if(high>0.){
          if(refine>=5)break;
          refine++;
          t=.5*(low+high);
        }else{
          #ifdef WATER_REFLECTION
            t=t*1.43+.22;
          #else
            if(plate&&t>1.){
              float stride=max(.105*t+.065,9.*q.w*q.w/max(.001,sweep));
              float advance=min(.37*t+.13,stride);
              if(seen>q.w)advance=min(advance,max(.065,(seen-q.w+.022)/slope.w));
              t+=advance;
            }else t=t*1.37+.13;
          #endif
        }
      }
      #ifdef WATER_REFLECTION
        if(high==0.){
          if(any(greaterThanEqual(abs(slope.xy),slope.ww)))return vec4(0.);
          uv=.5+.5*slope.xy/slope.w;
          if(textureLod(riverDepth,uv,0.).r<1.)return vec4(0.);
        }
        float edge=max(abs(uv.x-.5),abs(uv.y-.5));
        float trust=1.-smoothstep(.16,.56+.037*high,gap);
        vec3 colour=viewLight(uv);
        if(trust<.995&&low>0.){
          // A girder can conceal its own soffit. Bound the return by
          // the front and rear surfaces only when both are there.
          vec4 rear=start+low*slope;
          vec2 tap=.5+.5*rear.xy/rear.w;
          float behind=reflectionDepth(tap);
          if(behind>=rear.w&&behind<rear.w+42.){
            float closure=smoothstep(.064,.36,depth-start.w)*(1.-smoothstep(18.,42.,behind-rear.w));
            vec3 farColour=viewLight(tap);
            vec3 cover=.5*(colour+farColour)-.25*abs(colour-farColour);
            float missing=closure*(1.-trust);
            colour=mix(colour,cover,missing/max(.001,trust+missing));
            trust+=missing;
          }
        }
        return vec4(colour,trust*(1.-smoothstep(.41,.498,edge)));
      #else
      if(high==0.)return vec4(0.);
      float travel=length((uv-.5-.5*start.xy/start.w)*pixels);
      float margin=max(abs(uv.x-.5),abs(uv.y-.5));
      float trust=smoothstep(2.,7.,travel)*(1.-smoothstep(.435,.498,margin))*
        (1.-smoothstep(.038+.004*high,.115+.017*high,gap))*(1.-smoothstep(26.,36.,high));
      if(trust<=.01)return vec4(0.);
      float radius=clamp(width*high/depth*pixels.y*.48,.68,8.);
      vec3 colour=viewLight(uv)*2.;
      float total=2.;
      vec2 a=vec2(.91,.414)*radius;
      for(int i=0;i<4;i++){
        vec2 d=((i&2)==0?a:vec2(a.y,-a.x))*((i&1)==0?1.:-1.);
        vec2 tap=uv+d/pixels;
        float keep=1.-smoothstep(.048,.18+.028*high,abs(reflectionDepth(tap)-depth));
        colour+=viewLight(tap)*keep;
        total+=keep;
      }
      #ifdef STREET_FIELD
        if(pane)trust*=plateTransfer(p+ray*high,ray);
      #endif
      return vec4(colour/total,trust);
      #endif
    }
  #endif
  vec3 streetImage(vec3 result,vec3 p,vec3 n,vec3 ray,float clarity,float width,float beam){
    #ifdef SURVEY_GRID
    // Instanced valley tiles start hundreds of metres beyond the local
    // reflection volume. Leave both history samplers free on this draw.
    return result;
    #else
    float weight=clarity*localBounce*(1.-smoothstep(24.,40.,distance(p,cameraPosition)));
    if(weight<=.02)return result;
    vec4 scene=vec4(0.);
    #ifdef REFLECTED_VIEW
      scene=reflectedScene(p+.014*n,ray,width,abs(n.y)<.15);
      if(scene.a>=.995)return mix(result,scene.rgb,weight);
    #endif
    vec3 solids=streetSolids(result,p+.22*n,ray,width,beam);
    return mix(result,mix(solids,scene.rgb,scene.a),weight);
    #endif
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
