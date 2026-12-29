import {visibilityBuffer,identify} from './visibilityBuffer.js'
import * as T from 'three'
import {profile} from '../engine/profile.js'

// A 16-bit visible instance index addresses four RGBA32F texels. Group
// uploads into 64 KiB layers so a new street never rewrites a whole page.
const layerSize=1024
export const recordsPerPage=65536
// The compact native renderer fills records, vertices and the road atlas
// one at a time. Each queue write copies its input before returning.
export const uploadPage=import.meta.webgpu&&import.meta.prebuilt&&profile.compact?
  new Float32Array(16*recordsPerPage):null

function createPage(id,lit){
  const layers=recordsPerPage/layerSize
  const texture=new T.DataArrayTexture(uploadPage??new Float32Array(16*recordsPerPage),256,16,layers)
  const page={id,lit,texture,features:import.meta.webgpu?null:new Uint32Array(recordsPerPage),dirty:new Uint8Array(layers),
    available:recordsPerPage,free:[{start:0,end:recordsPerPage}]}
  if(uploadPage){
    page.layers=Array.from({length:layers},()=>new Set())
    page.prepare=(first,end)=>{
      for(let i=first;i<end;i++)for(const row of page.layers[i]){
        if(i>first&&row.start<i*layerSize)continue
        pack(row,page,Math.max(row.start,first*layerSize),Math.min(row.end,end*layerSize))
      }
    }
  }
  texture.type=T.FloatType
  texture.onUpdate=()=>{page.resident=true}
  return page
}

// Keep the daylight shader's instance inputs local to main. Three's
// attribute declarations precede this block, so the only per-instance
// vertex attribute is the index. Both colour passes use the same lookup.
const declarations=`
  #define USE_INSTANCING
  #define USE_INSTANCING_COLOR
  uniform highp sampler2DArray staticRecords;
  attribute highp uint recordId; flat out float cachedLime; flat out int surfaceCode;
`
const lookup=`
  void main() {
    int slot=int(recordId)&65535;
    int finishCode=int(recordId>>16u);
    cachedLime=float(finishCode>>6)*(1./1023.);
    ivec3 address=ivec3((slot&63)*4,(slot>>6)&15,slot>>10);
    vec4 a=texelFetch(staticRecords,address,0);
    vec4 b=texelFetch(staticRecords,address+ivec3(1,0,0),0);
    vec4 c=texelFetch(staticRecords,address+ivec3(2,0,0),0);
    vec4 paint=texelFetch(staticRecords,address+ivec3(3,0,0),0);
    mat4 instanceMatrix=mat4(vec4(a.xyz,0.),vec4(b.xyz,0.),vec4(c.xyz,0.),vec4(a.w,b.w,c.w,1.));
    vec3 instanceColor=paint.rgb;
    #ifdef FIXTURES
      float fixture=floor(paint.a/2048.)/1024.-3.;
      surfaceCode=int(paint.a)&2047;
    #else
      surfaceCode=int(paint.a);
    #endif
`

// Plain joinery, opaque ranges and mixed batches share the record layout.
// Restrict the shader only if every selected instance permits it.
export const mixedRecords=3
function materialFor(source,page,features){
  const material=source.clone()
  material.defines={...source.defines,STATIC_RECORDS:1}
  if(source.defines.BOND===undefined)material.defines.CACHED_FINISH=1
  if(features<2)material.defines.OPAQUE_RECORDS=1
  if(features===0)material.defines.PLAIN_RECORDS=1
  if(features===2)material.defines.NO_STONE=1
  // Surface capture replaces the entire fragment shader. Supply the
  // colour varying there too, without asking for a vertex colour array.
  if(!source.vertexColors)material.defines.USE_COLOR=1
  material.onBeforeCompile=(shader,renderer)=>{
    source.onBeforeCompile(shader,renderer)
    const {texture}=page
    // After context loss a queued partial update cannot reconstruct
    // the other streets already present in this page.
    if(page.resident&&!renderer?.properties.has(texture))texture.clearLayerUpdates()
    shader.uniforms.staticRecords={value:texture}
    shader.vertexShader=(source.vertexColors?'':'#undef USE_COLOR\n')+declarations+shader.vertexShader
      .replace('attribute float fixture;','')
      .replace('void main() {',lookup)
    if(visibilityBuffer)identify(shader,page)
  }
  return material
}

export function usesRecords(mesh){
  const {material}=mesh
  return !!mesh.staticRuns&&(import.meta.webgpu?!!mesh.orbitClusters:!!mesh.finishes||!!mesh.surfaceBake&&material.defines.BOND!==undefined)&&!!mesh.instanceColor&&mesh.userData.rigidBox&&!mesh.bindInstances&&
    !material.transparent&&material.depthWrite&&
    !material.defines.AUDITORIUM&&!material.map
}

// The compiler needs the page shader and non-InstancedMesh layout before
// a district has reserved addresses. The sample has no backing page and
// never joins a render list or holds on to the district's geometry.
const samples=new WeakMap()
export function recordSample(mesh,features=mixedRecords){
  const {material}=mesh
  if(!usesRecords(mesh))return
  let variants=samples.get(material)
  if(!variants)samples.set(material,variants=[])
  let sample=variants[features]
  if(!sample){
    sample=new T.Mesh(new T.InstancedBufferGeometry(),materialFor(material,{texture:null},features))
    variants[features]=sample
    material.addEventListener('dispose',()=>sample.material.dispose())
  }
  return sample
}

function allocate(source,n,geometry){
  const shape=new T.InstancedBufferGeometry()
  shape.setIndex(geometry.index)
  for(const [name,attr] of Object.entries(geometry.attributes)){
    if(name!=='fixture')shape.setAttribute(name,attr)
  }
  const ids=new T.InstancedBufferAttribute(new Uint32Array(n),1).setUsage(T.DynamicDrawUsage)
  shape.setAttribute('recordId',ids)
  const page=source.staticPage
  const variants=profile.compact||import.meta.webgpu||source.material.defines.BOND!==undefined?[materialFor(source.material,page,mixedRecords)]:
    [0,1,2,mixedRecords].map(features=>materialFor(source.material,page,features))
  const mesh=new T.Mesh(shape,variants.at(-1))
  if(import.meta.webgpu)mesh.recordPage=page
  mesh.count=shape.instanceCount=0
  return {mesh,shape,buffers:[ids],ids,variants,features:page.features,dirty:n,end:0}
}

// Only rescan a changed selection. Do not reorder coplanar instances
// or split the draw to separate a single pane from the rest of a page.
export function selectFinish({mesh,shape,ids,variants,features,end}){
  if(variants.length>1&&features&&(end||shape.instanceCount!==mesh.count)){
    let kind=0
    const visible=ids.array
    for(let i=0;i<mesh.count&&kind<mixedRecords;i++){
      const code=visible[i]>>>16
      // Two 3-bit face codes. Bit 2 denotes glass on either axis.
      if(code&0b011011)kind|=1
      if(code&0b100100)kind|=2
    }
    mesh.material=variants[kind]
  }
  shape.instanceCount=mesh.count
}

function dispose({shape,variants}){
  // The source owns the shared vertex and index buffers.
  shape.setIndex(null)
  for(const name in shape.attributes)if(name!=='recordId')shape.deleteAttribute(name)
  shape.dispose()
  for(const material of variants)material.dispose()
}

// Read only the original columns. A shadow pass can temporarily replace
// the geometry, and a visibility pass can shorten the current draw.
function pack(row,page,start,end){
  const {instanceMatrix,instanceColor,finishes,surfaceBake,fixture:f,bond}=row
  const {features}=page
  const data=page.texture.image.data
  const m=instanceMatrix.array,c=instanceColor.array
  const scale=instanceColor.normalized?1/255:1
  // Negative slots encode an authored surface rather than a face pair.
  // Match the forward shader's glass and render material conventions.
  const authored= -1-(bond===-.25?4:bond===4?5.5:bond)
  for(let slot=start-row.start;slot<end-row.start;slot++){
    const i=(row.start+slot)*16,j=slot*12,k=slot*3
    data[i]=m[j];data[i+1]=m[j+1];data[i+2]=m[j+2];data[i+3]=m[j+9]
    data[i+4]=m[j+3];data[i+5]=m[j+4];data[i+6]=m[j+5];data[i+7]=m[j+10]
    data[i+8]=m[j+6];data[i+9]=m[j+7];data[i+10]=m[j+8];data[i+11]=m[j+11]
    data[i+12]=c[k]*scale;data[i+13]=c[k+1]*scale;data[i+14]=c[k+2]*scale
    // Positive tags use the exact 24-bit integer range of f32. Explicit
    // bonds retain their signed fractional code in the low four bits.
    const surface=surfaceBake?.[slot]??0
    if(import.meta.webgpu){
      // The native finish and surface already occupy all 24 integer
      // bits in paint.w. Share paint.r with the fixture on lit instances.
      // 2040 is an exact multiple of the archive's 255 colour steps.
      const fixture=f?.[slot]
      if(fixture){
        const red=Math.round(Math.min(1,Math.max(0,data[i+12]))*2040)
        data[i+12]=-((Math.round((fixture+3)*1024)+1)*2048+red)
      }
      data[i+15]=finishes?finishes[slot]+surface*65536:authored-surface*16
    }else{
      // Keep face pairs and limestone weight in the WebGL instance ID.
      // Move an explicit finish into the record instead of a face pair.
      const tag=finishes?.[slot]??0,explicit=(tag&56)===56
      // Ten fractional bits for window power plus the three negative
      // fixture codes still leave eleven exact bits for the surface.
      const fixture=f?Math.round((f[slot]+3)*1024)*2048:0
      data[i+15]=fixture+surface+(explicit?(tag&7)*256:0)
      features[row.start+slot]=(row.start+slot)|((explicit?tag&~63:tag)<<16)
    }
  }
}

function markLayer({texture,dirty},layer){
  dirty[layer]=0
  if(!texture.layerUpdates.size)texture.needsUpdate=true
  texture.addLayerUpdate(layer)
}

// A skyline sweep can touch most of a page before a street becomes
// visible. Keep prospective uploads separate from this frame's draws.
function upload(mesh,count=mesh.count,ahead=false){
  const {staticOffset,staticEnd:start,staticPage}=mesh
  if(staticOffset+count<=start)return
  const {dirty}=staticPage
  const end=Math.ceil((staticOffset+count)/layerSize)
  for(let layer=Math.floor(start/layerSize);layer<end;layer++){
    if(!dirty[layer])continue
    if(ahead)dirty[layer]=2
    else markLayer(staticPage,layer)
  }
  if(!ahead)mesh.staticEnd=end*layerSize
}

export function staticInstances(){
  const pages=new Set(),freeIds=[]
  let serial=0
  // Reserve stable addresses while grouping streams. Only a visible
  // prefix needs GPU storage populated, one whole layer at a time.
  function reserve(mesh){
    const n=mesh.instanceMatrix.count
    if(n>recordsPerPage)throw new RangeError('Building batch exceeds a static page')
    // Mixing lit and plain boxes on every page doubles the number of
    // draws over the skyline. Keep the two shader inputs together.
    const lit=!!mesh.geometry.attributes.fixture
    let page,range
    for(const candidate of pages){
      if(candidate.lit!==lit||candidate.available<n)continue
      range=candidate.free.find(span=>span.end-span.start>=n)
      if(range){page=candidate;break}
    }
    if(!page){
      page=createPage(freeIds.pop()??++serial,lit)
      range=page.free[0]
      pages.add(page)
    }
    mesh.staticPage=page
    mesh.staticOffset=mesh.staticEnd=range.start
    mesh.staticLength=n
    const {instanceMatrix,instanceColor,finishes,surfaceBake}=mesh
    const start=range.start,end=start+n,lo=Math.floor(start/layerSize),hi=Math.ceil(end/layerSize)
    const row={instanceMatrix,instanceColor,finishes,surfaceBake,start,end,
      fixture:mesh.geometry.attributes.fixture?.array,bond:mesh.material.defines.BOND??0}
    if(page.layers){
      mesh.staticRow=row
      for(let i=lo;i<hi;i++)page.layers[i].add(row)
    }else pack(row,page,start,end)
    page.dirty.fill(1,lo,hi)
    range.start+=n
    page.available-=n
    if(range.start===range.end)page.free.splice(page.free.indexOf(range),1)
    return page.id
  }
  function release(mesh){
    const {staticPage:page,staticOffset:start,staticLength}=mesh
    if(import.meta.webgpu)mesh.releaseClusters?.()
    if(page.layers){
      for(let i=Math.floor(start/layerSize);i*layerSize<start+staticLength;i++)page.layers[i].delete(mesh.staticRow)
      mesh.staticRow=null
    }
    mesh.staticPage=null
    page.available+=staticLength
    if(page.available===recordsPerPage){
      pages.delete(page)
      freeIds.push(page.id)
      page.texture.dispose()
      // A cached render list can retain a material across mode changes.
      // No live instance can sample the retired page again.
      page.texture.image.data=null
      return
    }
    const {free}=page,end=start+staticLength
    let i=0
    while(i<free.length&&free[i].start<start)i++
    const left=free[i-1],right=free[i]
    if(left?.end===start){
      left.end=end
      if(right?.start===end){
        left.end=right.end
        free.splice(i,1)
      }
    }else if(right?.start===end)right.start=start
    else free.splice(i,0,{start,end})
  }
  // Submit up to eight speculative layers (512 KiB) from one page per
  // spare frame. If it becomes visible first, upload() takes over.
  function preparePage(renderer){
    if(import.meta.webgpu)return
    for(const page of pages){
      const {dirty,texture,resident}=page
      // Let the first real draw restore this whole page after context loss.
      if(resident&&!renderer.properties.has(texture))continue
      for(let i=0;i<dirty.length&&texture.layerUpdates.size<8;i++){
        if(dirty[i]===2)markLayer(page,i)
      }
      if(!texture.layerUpdates.size)continue
      renderer.initTexture(texture)
      return
    }
  }
  return {reserve,release,upload,allocate,dispose,preparePage}
}
