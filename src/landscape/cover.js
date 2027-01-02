import {directoryRows,columns,offsetX,offsetZ} from './coverGrid.js'
import {farmShader} from './v2/fieldSurface.js'
import {cutHeight} from './v2/landUse.js'
import {recordWalk} from './v2/groundRegion.js'
import {workedCycle} from './v2/husbandry.js'
import {current} from './v2/season.js'
import * as T from 'three'
import {meadowSoil} from './v2/soil.js'
import {profile} from '../engine/profile.js'
import {C,S,grid} from '../survey/southRoads.js'
import {coverCache,coverTiles,tileSampling} from './coverTiles.js'

// Surface plans use survey metres. Only pages touched by a plan consume
// texture storage. The first layer is a directory for the entire valley.
// A gutter lets a footprint cross a page without sampling its neighbour.
const span=128,border=4
// Reserve enough overscan for a change of density during staged loading.
const minDensity=profile.compact?.5:1
let growthSheet
const pages=new Map()
// Two 16-bit layer numbers per texel keep the whole survey directory
// on the first compact page, including the upper Windrush and east Oxford.
const key=(i,j)=>i< -offsetX||i>=columns-offsetX||j< -offsetZ||j>=directoryRows-offsetZ?-1:
  i+offsetX+(j+offsetZ)*columns
export const groundPlan={value:null},planting={value:null}

export const lawn={colour:'#7d904b',height:.065}
export const pasture={colour:'#899454',height:.23}
export const gravel={colour:'#b7a481',height:0,priority:20}
export const clay={colour:'#bdad75',height:0,priority:15}

// A layer can paint any number of shapes in one local coordinate system.
// Painting and planting see identical clipping, stroke widths and priority.
// height is the physical height of the growth, in metres, never a mesh lift.
// The compiler can reuse surveyed shapes from their drawing inputs.
// Custom painters use path commands, transforms, lineWidth and lineCap.
// Supply a complete recipe for canvas reads or opaque objects like Path2D.
export function surface(bounds,material,draw,recipe){
  register(bounds,{material,draw,recipe})
}
function register([x,z,X,Z],layer){
  const pad=border/minDensity
  for(let j=Math.floor((z-pad)/span);j<=Math.floor((Z+pad)/span);j++){
    for(let i=Math.floor((x-pad)/span);i<=Math.floor((X+pad)/span);i++){
      const id=key(i,j)
      if(id<0)continue
      if(!pages.has(id))pages.set(id,{i,j,layers:[]})
      const {layers}=pages.get(id)
      if(layers.at(-1)!==layer)layers.push(layer)
    }
  }
}
function bounds(points,pad=0){
  const x=points.map(p=>p[0]),z=points.map(p=>p[1])
  return [Math.min(...x)-pad,Math.min(...z)-pad,Math.max(...x)+pad,Math.max(...z)+pad]
}
function trace(g,points){
  g.beginPath()
  for(const p of points)g.lineTo(...p)
}
export function parcel(points,material){
  surface(bounds(points),material,g=>{
    trace(g,points)
    g.fill('evenodd')
  },import.meta.worldCompiler&&['parcel',points])
}
export function path(points,width,material=gravel,kind){
  if(!material.height)recordWalk(points,width,kind)
  // Index the corridor, not the rectangle between the two farthest
  // points. Paint the whole stroke once per page to retain round joins.
  const layer={material,recipe:import.meta.worldCompiler&&['path',points,width],draw(g){
    trace(g,points)
    g.lineWidth=width
    g.stroke()
  }}
  const r=width/2
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[A,B]=points[i]
    const steps=Math.max(1,Math.ceil(Math.max(Math.abs(A-a),Math.abs(B-b))/span))
    let x=a,z=b
    for(let j=1;j<=steps;j++){
      const u=a+(A-a)*j/steps,v=b+(B-b)*j/steps
      register([Math.min(x,u)-r,Math.min(z,v)-r,Math.max(x,u)+r,Math.max(z,v)+r],layer)
      x=u;z=v
    }
  }
}

export function oval(x,z,w,d,angle,material,inner=0){
  const r=Math.max(w,d)
  surface([x-r,z-r,x+r,z+r],material,g=>{
    g.beginPath()
    g.ellipse(x,z,w,d,angle,0,2*Math.PI)
    if(inner)g.ellipse(x,z,w*inner,d*inner,angle,0,2*Math.PI)
    g.fill('evenodd')
  },import.meta.worldCompiler&&['oval',x,z,w,d,angle,inner])
}

// A seamless sample of overlapping leaves continues below the last
// resolvable blade. Layer zero of the height array holds this repeat.
function thatch(g,side){
  let seed=1945
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  g.fillStyle='#777'
  g.fillRect(0,0,side,side)
  for(let i=0;i<side*side*.45;i++){
    const x=rand()*side,z=rand()*side,a=rand()*Math.PI*2
    const dx=Math.cos(a),dz=Math.sin(a),length=3+rand()*9
    g.fillStyle='rgb('+Math.round(22+211*rand())+',0,0)'
    const u=x<12?side:x>side-12?-side:0,v=z<12?side:z>side-12?-side:0
    function leaf(x,z){
      g.beginPath()
      g.moveTo(x-dz,z+dx)
      g.lineTo(x+dz,z-dx)
      g.lineTo(x+dx*length,z+dz*length)
      g.fill()
    }
    leaf(x,z)
    if(u)leaf(x+u,z)
    if(v)leaf(x,z+v)
    if(u&&v)leaf(x+u,z+v)
  }
  return g.getImageData(0,0,side,side).data
}

export function coverPlan(){
  // Bound the combined RGBA + R8 sheets before mipmaps. A full
  // valley at two texels/metre exceeds a GiB at full resolution. Keep the
  // higher density for views with fewer resident pages.
  // Reserve a full directory even on the smallest pages. The first
  // layer of the height texture repeats thatch across this same stack.
  const budget=profile.coverBytes
  let stack,depth
  let side=span*(profile.compact?1:2)+2*border
  for(;;side-=4){
    stack=Math.max(1,Math.ceil(pages.size/255),Math.ceil(columns*directoryRows/(2*side*side)))
    // WebKit builds a full mip chain for each layer. Pack several more
    // pages vertically to keep the layer count low at the same density.
    if(profile.compact)stack=Math.max(stack,Math.min(Math.floor(4096/side),Math.ceil(pages.size/24)))
    depth=1+Math.ceil(pages.size/stack)
    if(5*stack*depth*side*side<=budget||side<=minDensity*span+2*border)break
  }
  const resolution=(side-2*border)/span
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=side
  const g=canvas.getContext('2d',{willReadFrequently:true})
  const blades=thatch(g,side)
  function raster({i,j,layers,maskLayers=layers}){
    function paint(mask){
      g.resetTransform()
      g.beginPath()
      g.clearRect(0,0,side,side)
      g.setTransform(resolution,0,0,resolution,border-i*span*resolution,border-j*span*resolution)
      g.lineJoin=g.lineCap='round'
      for(const {material,draw} of mask?maskLayers:layers){
        // The swath shadow changes only the colour. Painting it again
        // in the mask rounds the height down along every raked edge.
        if(mask&&material.wash)continue
        g.save()
        const h=T.MathUtils.clamp(Math.round(material.height*100),0,254)
        // Leave four levels per treatment for canvas rounding.
        const tag=material.worked?',255,'+((material.worked-192)*4+2):',0,0'
        g.fillStyle=g.strokeStyle=mask?'rgb('+h+tag+')':material.colour
        draw(g)
        g.restore()
      }
      return g.getImageData(0,0,side,side).data
    }
    return {pixels:paint(false),mask:paint(true)}
  }
  // Stable priority across both the valley and county passes, including
  // a reused first pass where the standard shapes never reach a canvas.
  for(const {layers} of pages.values())
    layers.sort((a,b)=>(a.material.priority??0)-(b.material.priority??0))
  return {side,stack,depth,resolution,blades,pages,raster,dispose(){canvas.width=0}}
}

// Render the colour and the planting rule from the same paths. Retain
// just one byte per texel on the CPU for near-ground instance placement.
export function* paintCover(archive=false,plan=coverPlan(),drawings){
  const {side,stack,depth,resolution,blades}=plan
  const fieldHeights=Uint8Array.from({length:63},(_,i)=>archive?
    192+i:Math.round(workedCycle(192+i,current.day).height*100))
  const area=side*side
  // Stack pages vertically when the plan exceeds WebGL 2's guaranteed
  // 256 layers. Whole pages stay contiguous for CPU lookups.
  const data=new Uint8Array(stack*depth*area*4)
  const heights=new Uint8Array(stack*depth*area)
  for(let k=0;k<area;k++)heights[k]=blades[4*k]
  let layer=stack-1
  for(const [id,page] of pages){
    yield
    const {i,j}=page
    const {pixels,mask}=plan.raster(drawings?.get(id)??page)
    drawings?.delete(id)
    meadowSoil(pixels,mask,side,i*span-border/resolution,j*span-border/resolution,1/resolution)
    data[id*2]=++layer&255
    data[id*2+1]=layer>>8
    // Filter premultiplied colour so a sparse edge stays its original hue.
    for(let k=0;k<pixels.length;k+=4)if(pixels[k+3]!==255){
      const a=pixels[k+3]/255
      pixels[k]*=a;pixels[k+1]*=a;pixels[k+2]*=a
    }
    data.set(pixels,layer*area*4)
    const growth=heights.subarray(layer*area,(layer+1)*area)
    for(let k=0;k<area;k++){
      const alpha=mask[k*4+3],worked=mask[k*4+1]
      // Only accept a fully painted field. An antialiased crossing
      // with metalling must never invent a different crop or bearing.
      if(alpha<224)growth[k]=alpha<8?255:0
      else if(worked&&(worked<255||alpha<255))growth[k]=Math.min(8,mask[k*4])
      else if(worked)growth[k]=fieldHeights[mask[k*4+2]>>2]
      else growth[k]=Math.min(191,mask[k*4])
    }
  }
  plan.dispose()
  return {side,stack,depth,data,heights}
}

// Only the palette changes between visits. Retain the relief, soil
// mottling and row shadows baked at the survey's reference date.
export function dressFields(pixels,tags){
  const heights=new Uint8Array(tags.length)
  const cycles=[]
  for(let n=192;n<255;n++){
    const base=workedCycle(n,180),today=workedCycle(n,current.day)
    const source=parseInt(base.colour.slice(1),16),dest=parseInt(today.colour.slice(1),16)
    const gain=shift=>((dest>>shift)&255)/((source>>shift)&255)
    cycles[n]=[gain(16),gain(8),gain(0),Math.round(today.height*100)]
  }
  for(let k=0;k<tags.length;k++){
    const tag=tags[k]
    if(tag<256){heights[k]=tag;continue}
    const [r,g,b,h]=cycles[tag&255]
    const value=pixels[k],a=value>>>24
    heights[k]=h
    pixels[k]=Math.min(a,Math.round((value&255)*r))|
      Math.min(a,Math.round((value>>8&255)*g))<<8|
      Math.min(a,Math.round((value>>16&255)*b))<<16|a<<24
  }
  return heights
}

let centreX,centreZ,landing
export function primeCover(runs){
  if(landing)return runs.request(...landing)
}
export function streamCover(x,z,reserve,reach){
  if(!import.meta.prebuilt)return
  const [a,b]=grid(x,z),u=a/span,v=b/span
  const runs=growthSheet?.runs
  if(reserve){
    landing=[u,v,true,reach/span]
    if(centreX===undefined){centreX=u;centreZ=v}
    return runs?.request(...landing)
  }
  centreX=u
  centreZ=v
  runs?.request(u,v,false,reach/span)
  growthSheet?.update?.(u,v,groundPlan.value,planting.value)
}

export function* installCover(renderer,sheet,release){
  const {side,runs}=sheet
  const directory=runs?new Uint16Array(columns*directoryRows):
    new Uint16Array(sheet.data.buffer,sheet.data.byteOffset,columns*directoryRows).slice()
  if(runs)runs.copy(new Uint32Array(directory.buffer),0,0,directory.length/2)
  if(import.meta.webgpu&&import.meta.prebuilt)growthSheet={side,directory,runs}
  else yield* installTextures(renderer,sheet,directory,release)
}

function* installTextures(renderer,sheet,directory,release){
  const {side,runs}=sheet,area=side*side
  let update
  if(runs){
    const tiles=coverTiles(sheet)
    update=coverCache(renderer,sheet,directory,tiles.base,key)
    sheet=tiles
  }
  const {stack,depth,data,heights}=sheet
  function upload(bytes,format){
    const texture=new T.DataArrayTexture(bytes,side,side*stack,depth)
    texture.format=format
    // The packed colour directory and tileSampling use level zero only.
    // Allocate empty storage, then patch the landing window in place.
    if(runs){
      if(bytes)texture.addLayerUpdate(0)
      else texture.source.dataReady=false
    }
    texture.generateMipmaps=!!bytes
    texture.minFilter=bytes?T.LinearMipmapLinearFilter:T.LinearFilter
    texture.magFilter=T.LinearFilter
    texture.wrapS=texture.wrapT=T.RepeatWrapping
    if(release)texture.onUpdate=t=>{t.image.data=null}
    texture.needsUpdate=true
    if(renderer)renderer.initTexture(texture)
    if(update)texture.generateMipmaps=false
    return texture
  }
  const colours=upload(data,T.RGBAFormat)
  yield true
  if(!runs)for(let i=1;i<stack;i++)heights.copyWithin(i*area,0,area)
  const growth=upload(heights,T.RedFormat)
  update?.(centreX,centreZ,colours,growth)
  groundPlan.value?.dispose()
  planting.value?.dispose()
  groundPlan.value=colours
  planting.value=growth
  growthSheet={side,heights:runs?null:heights,directory,runs,update}
}

// Native rendering keeps neighbouring colour pages resident, using the same
// directory as growthAt. The caller owns the reusable transfer buffer.
export function coverWindow(){
  if(!growthSheet?.runs)return
  const {side,directory,runs}=growthSheet
  return {side,runs,copy(i,j,buffer){
    const layer=directory[key(i,j)]
    if(layer)runs.copy(buffer,0,side*side*layer,side*side)
    else buffer.fill(0)
  }}
}

// Undefined means the valley cover owns this sample. Zero is deliberate
// bare ground, for instance a gravel walk cut through a sown enclosure.
export function growthAt(a,b){
  const cut=cutHeight(a,b)
  if(cut===0)return 0
  const i=Math.floor(a/span),j=Math.floor(b/span)
  const layer=growthSheet?.directory[key(i,j)]
  if(!layer)return cut
  const {side,heights}=growthSheet,resolution=(side-2*border)/span
  const u=Math.floor((a-span*i)*resolution)+border
  const v=Math.floor((b-span*j)*resolution)+border
  const index=layer*side*side+u+v*side
  const h=growthSheet.runs?growthSheet.runs.height(index):heights[index]
  if(h===255)return cut
  return cut===undefined?h*.01:Math.min(cut,h*.01)
}

export const coverShader=`
  ${farmShader}
  uniform highp sampler2DArray groundPlan,planting;
  vec2 surveyGrid(vec2 p){
    return vec2(336.,326.)+mat2(${C},-${S},${S},${C})*(p-vec2(-83.,58.));
  }
  vec4 groundLayer(vec2 land,float shoulder,float shade,out float growth){
    growth=0.;
    vec2 tile=floor(land/${span}.);
    ivec2 sheet=textureSize(groundPlan,0).xy;
    float side=float(sheet.x);
    float density=(side-2.*${border}.)/${span}.;
    vec2 uv=((land-tile*${span}.)*density+${border}.)/side;
    vec2 dx=dFdx(land)*density/side,dy=dFdy(land)*density/side;
    // A complete carriageway hides every underlying layer. The only
    // remaining contribution is the survey alpha masking road shade.
    if(shoulder==1.&&shade==1.)return vec4(0.);
    int col=int(tile.x)+${offsetX};
    int entry=col+(int(tile.y)+${offsetZ})*${columns};
    if(col<0||col>=${columns}||entry<0||entry>=${columns*directoryRows})return vec4(0.);
    int id=entry/2;
    vec4 pair=texelFetch(groundPlan,ivec3(id%sheet.x,id/sheet.x,0),0);
    vec2 code=entry%2==0?pair.rg:pair.ba;
    float layer=dot(round(code*255.),vec2(1.,256.));
    if(layer==0.)return vec4(0.);
    // Keep the filter footprint inside the duplicated page margins.
    float scale=max(1.,max(length(dx),length(dy))*side/${border}.);
    dx/=scale;
    dy/=scale;
    float stack=float(sheet.y)/side;
    ${import.meta.prebuilt?tileSampling:`
    uv.y=(uv.y+mod(layer,stack))/stack;
    dx.y/=stack;
    dy.y/=stack;
    layer=floor(layer/stack);
    vec4 surface=textureGrad(groundPlan,vec3(uv,layer),dx,dy);
    if(shoulder==1.)return surface;
    float h=textureGrad(planting,vec3(uv,layer),dx,dy).r;
    `}
    growth=smoothstep(.001,.03,h)*(1.-step(.998,h));
    surface.rgb=pow(surface.rgb/max(.01,surface.a),vec3(2.2));
    return surface;
  }
`

// The same placed frame as the surrounding walls, in survey coordinates.
export function bed(frame,x,z,w,d,material=lawn,stripes=0){
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>frame.point(x+u*w/2,z+v*d/2))
  parcel(corners,material)
  if(!stripes)return
  const colour=new T.Color(material.colour).multiplyScalar(1.12)
  surface(bounds(corners),{...material,colour:'#'+colour.getHexString()},g=>{
    const m=frame.matrix.elements
    g.transform(m[0],m[2],m[8],m[10],m[12],m[14])
    for(let i=0;i<stripes;i+=2)g.fillRect(x-w/2+i*w/stripes,z-d/2,w/stripes,d)
  })
}
export const surround={...gravel,priority:-1}
