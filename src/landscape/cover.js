import {cutHeight} from './v2/landUse.js'
import * as T from 'three'
import {meadowSoil} from './v2/soil.js'
import {mobile} from '../core/device.js'
import {C,S} from '../survey/southRoads.js'

// Surface plans use survey metres. Only pages touched by a plan consume
// texture storage. The first layer is a directory for the entire valley.
// A gutter lets a footprint cross a page without sampling its neighbour.
const span=128,border=4
// Reserve enough overscan for a change of density during staged loading.
const minDensity=mobile?.5:1
let growthSheet
const pages=new Map()
// Two 16-bit layer numbers per texel keep the whole survey directory
// on the first mobile page, including the upper Windrush and east Oxford.
const directoryRows=276,columns=296,offsetX=210,offsetZ=114
const key=(i,j)=>i+offsetX+(j+offsetZ)*columns
export const groundPlan={value:null},planting={value:null}

export const lawn={colour:'#7d904b',height:.065}
export const pasture={colour:'#899454',height:.23}
export const gravel={colour:'#b7a481',height:0,priority:20}
export const clay={colour:'#bdad75',height:0,priority:15}

// A layer can paint any number of shapes in one local coordinate system.
// Painting and planting see identical clipping, stroke widths and priority.
// height is the physical height of the growth, in metres, never a mesh lift.
export function surface(bounds,material,draw){
  register(bounds,{material,draw})
}
function register([x,z,X,Z],layer){
  const pad=border/minDensity
  for(let j=Math.floor((z-pad)/span);j<=Math.floor((Z+pad)/span);j++){
    for(let i=Math.floor((x-pad)/span);i<=Math.floor((X+pad)/span);i++){
      const id=key(i,j)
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
  })
}
export function path(points,width,material=gravel){
  // Index the corridor, not the rectangle between the two farthest
  // points. Paint the whole stroke once per page to retain round joins.
  const layer={material,draw(g){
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
  })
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

// Render the colour and the planting rule from the same paths. Retain
// just one byte per texel on the CPU for near-ground instance placement.
export function* paintCover(){
  // Bound the combined RGBA + R8 sheets before mipmaps. A full
  // valley at two texels/metre exceeds a GiB on desktop. Keep the
  // higher density for regional views with fewer resident pages.
  // Reserve a full directory even on the smallest pages. The first
  // layer of the height texture repeats thatch across this same stack.
  const budget=(mobile?32:384)*1024*1024
  let stack,depth
  let side=span*(mobile?1:2)+2*border
  for(;;side-=4){
    stack=Math.max(1,Math.ceil(pages.size/255),Math.ceil(columns*directoryRows/(2*side*side)))
    // WebKit builds a full mip chain for each layer. Pack several more
    // pages vertically to keep the layer count low at the same density.
    if(mobile)stack=Math.max(stack,Math.min(Math.floor(4096/side),Math.ceil(pages.size/24)))
    depth=1+Math.ceil(pages.size/stack)
    if(5*stack*depth*side*side<=budget||side<=minDensity*span+2*border)break
  }
  const resolution=(side-2*border)/span
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=side
  const g=canvas.getContext('2d',{willReadFrequently:true})
  const area=side*side
  // Stack pages vertically when the plan exceeds WebGL 2's guaranteed
  // 256 layers. Whole pages stay contiguous for CPU lookups.
  const data=new Uint8Array(stack*depth*area*4)
  const heights=new Uint8Array(stack*depth*area)
  const blades=thatch(g,side)
  for(let k=0;k<area;k++)heights[k]=blades[4*k]
  let layer=stack-1
  for(const [id,page] of pages){
    yield
    const {i,j,layers}=page
    layers.sort((a,b)=>(a.material.priority??0)-(b.material.priority??0))
    function paint(mask){
      g.resetTransform()
      g.clearRect(0,0,side,side)
      g.setTransform(resolution,0,0,resolution,border-i*span*resolution,border-j*span*resolution)
      g.lineJoin=g.lineCap='round'
      for(const {material,draw} of layers){
        g.save()
        const h=T.MathUtils.clamp(Math.round(material.height*100),0,254)
        g.fillStyle=g.strokeStyle=mask?'rgb('+h+',0,0)':material.colour
        draw(g)
        g.restore()
      }
      return g.getImageData(0,0,side,side).data
    }
    const pixels=paint(false),mask=paint(true)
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
      const alpha=mask[k*4+3]
      growth[k]=alpha<8?255:alpha<224?0:mask[k*4]
    }
  }
  canvas.width=0
  return {side,stack,depth,data,heights}
}

export function* installCover(renderer,{side,stack,depth,data,heights,decode,runs},release){
  // Native materials page the colour atlas directly from the compressed runs.
  // Keep the survey directory and query exact heights from packed runs.
  if(runs){
    const directory=new Uint16Array(columns*directoryRows)
    runs.copy(new Uint32Array(directory.buffer),0,0,directory.length/2)
    growthSheet={side,directory,runs}
    return
  }
  const area=side*side
  function directoryOf(bytes){
    return new Uint16Array(bytes.buffer,bytes.byteOffset,columns*directoryRows).slice()
  }
  function upload(bytes,format){
    const texture=new T.DataArrayTexture(bytes,side,side*stack,depth)
    texture.format=format
    texture.source.dataReady=!!bytes
    texture.generateMipmaps=true
    texture.minFilter=T.LinearMipmapLinearFilter
    texture.magFilter=T.LinearFilter
    texture.wrapS=texture.wrapT=T.RepeatWrapping
    if(release)texture.onUpdate=t=>{t.image.data=null}
    texture.needsUpdate=true
    if(renderer)renderer.initTexture(texture)
    return texture
  }
  let colours,directory
  if(decode){
    // The mobile cover can exceed 100 MiB. Keep the final array texture
    // and stage only a few complete layers at the original resolution.
    const layer=area*stack
    const batch=Math.min(depth,Math.max(1,Math.floor(8*1024*1024/(4*layer))))
    const stage=new T.Data3DTexture(null,side,side*stack,batch)
    const at=new T.Vector3()
    colours=upload(null,T.RGBAFormat)
    const sheet=yield* decode(batch*layer,(bytes,offset,count)=>{
      if(!offset)directory=directoryOf(bytes)
      stage.image.data=bytes
      stage.image.depth=count/layer
      at.z=offset/layer
      colours.generateMipmaps=at.z+stage.image.depth===depth
      renderer.copyTextureToTexture(stage,colours,null,at)
    })
    heights=sheet.heights
  }else{
    directory=directoryOf(data)
    colours=upload(data,T.RGBAFormat)
    yield true
  }
  // Repeat the thatch sample only after transfer. The CPU uses the same
  // directory as the shader and can release the rest of the colour map.
  for(let i=1;i<stack;i++)heights.copyWithin(i*area,0,area)
  const growth=upload(heights,T.RedFormat)
  // The directory and both sheets must describe the same page layout.
  groundPlan.value?.dispose()
  planting.value?.dispose()
  groundPlan.value=colours
  planting.value=growth
  growthSheet={side,heights,directory}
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
  if(cut!==undefined)return cut
  const i=Math.floor(a/span),j=Math.floor(b/span)
  const layer=growthSheet?.directory[key(i,j)]
  if(!layer)return
  const {side,heights}=growthSheet,resolution=(side-2*border)/span
  const u=Math.floor((a-span*i)*resolution)+border
  const v=Math.floor((b-span*j)*resolution)+border
  const index=layer*side*side+u+v*side
  const h=growthSheet.runs?growthSheet.runs.height(index):heights[index]
  if(h!==255)return h*.01
}

export const coverShader=`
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
    uv.y=(uv.y+mod(layer,stack))/stack;
    dx.y/=stack;
    dy.y/=stack;
    layer=floor(layer/stack);
    vec4 surface=textureGrad(groundPlan,vec3(uv,layer),dx,dy);
    if(shoulder==1.)return surface;
    float h=textureGrad(planting,vec3(uv,layer),dx,dy).r;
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
