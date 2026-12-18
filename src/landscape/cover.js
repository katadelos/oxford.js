import * as T from 'three'
import {mobile} from '../core/device.js'
import {C,S} from '../survey/southRoads.js'

// Surface plans use survey metres. Only pages touched by a plan consume
// texture storage. The first layer is a directory for the entire valley.
// A gutter lets a footprint cross a page without sampling its neighbour.
const span=128,border=4,resolution=mobile?1:2,side=span*resolution+2*border
const pages=new Map()
const key=(i,j)=>i+64+(j+64)*side
export const groundPlan={value:null},planting={value:null}

export const lawn={colour:'#7d904b',height:.065}
export const pasture={colour:'#899454',height:.23}
export const gravel={colour:'#b7a481',height:0,priority:20}
export const clay={colour:'#bdad75',height:0,priority:15}

// A layer can paint any number of shapes in one local coordinate system.
// Painting and planting see identical clipping, stroke widths and priority.
// height is the physical height of the growth, in metres, never a mesh lift.
export function surface(bounds,material,draw){
  const [x,z,X,Z]=bounds,pad=border/resolution
  const layer={material,draw}
  for(let j=Math.floor((z-pad)/span);j<=Math.floor((Z+pad)/span);j++){
    for(let i=Math.floor((x-pad)/span);i<=Math.floor((X+pad)/span);i++){
      const id=key(i,j)
      if(!pages.has(id))pages.set(id,{i,j,layers:[]})
      pages.get(id).layers.push(layer)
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
  surface(bounds(points,width/2),material,g=>{
    trace(g,points)
    g.lineWidth=width
    g.stroke()
  })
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
function thatch(g){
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
export function compileCover(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=side
  const g=canvas.getContext('2d',{willReadFrequently:true})
  const area=side*side
  // Stack pages vertically when the plan exceeds WebGL 2's guaranteed
  // 256 layers. Whole pages stay contiguous for CPU lookups.
  const stack=Math.max(1,Math.ceil(pages.size/255))
  const depth=1+Math.ceil(pages.size/stack)
  const data=new Uint8Array(stack*depth*area*4)
  const heights=new Uint8Array(stack*depth*area)
  const blades=thatch(g)
  for(let k=0;k<area;k++)heights[k]=blades[4*k]
  for(let i=1;i<stack;i++)heights.copyWithin(i*area,0,area)
  let layer=stack-1
  for(const [id,page] of pages){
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
    const pixels=paint(false)
    data[id*4]=++layer&255
    data[id*4+1]=layer>>8
    // Filter premultiplied colour so a sparse edge stays its original hue.
    for(let k=0;k<pixels.length;k+=4)if(pixels[k+3]!==255){
      const a=pixels[k+3]/255
      pixels[k]*=a;pixels[k+1]*=a;pixels[k+2]*=a
    }
    data.set(pixels,layer*area*4)
    const mask=paint(true)
    const growth=page.growth=heights.subarray(layer*area,(layer+1)*area)
    for(let k=0;k<area;k++){
      const alpha=mask[k*4+3]
      growth[k]=alpha<8?255:alpha<224?0:mask[k*4]
    }
  }
  function upload(slot,bytes,format){
    const texture=new T.DataArrayTexture(bytes,side,side*stack,depth)
    texture.format=format
    texture.generateMipmaps=true
    texture.minFilter=T.LinearMipmapLinearFilter
    texture.magFilter=T.LinearFilter
    texture.wrapS=texture.wrapT=T.RepeatWrapping
    texture.needsUpdate=true
    slot.value?.dispose()
    slot.value=texture
  }
  upload(groundPlan,data,T.RGBAFormat)
  upload(planting,heights,T.RedFormat)
}

// Undefined means the valley cover owns this sample. Zero is deliberate
// bare ground, for instance a gravel walk cut through a sown enclosure.
export function growthAt(a,b){
  const i=Math.floor(a/span),j=Math.floor(b/span)
  const page=pages.get(key(i,j))
  if(!page?.growth)return
  const u=Math.floor((a-span*i)*resolution)+border
  const v=Math.floor((b-span*j)*resolution)+border
  const h=page.growth[u+v*side]
  if(h!==255)return h*.01
}

export const coverShader=`
  uniform highp sampler2DArray groundPlan,planting;
  vec2 surveyGrid(vec2 p){
    return vec2(336.,326.)+mat2(${C},-${S},${S},${C})*(p-vec2(-83.,58.));
  }
  vec4 groundLayer(vec2 land,out float growth){
    growth=0.;
    vec2 tile=floor(land/${span}.);
    vec2 uv=((land-tile*${span}.)*${resolution}.+${border}.)/${side}.;
    vec2 dx=dFdx(land)*${resolution}./${side}.,dy=dFdy(land)*${resolution}./${side}.;
    vec2 code=texelFetch(groundPlan,ivec3(ivec2(tile)+64,0),0).rg;
    float layer=dot(round(code*255.),vec2(1.,256.));
    if(layer==0.)return vec4(0.);
    // Keep the filter footprint inside the duplicated page margins.
    float scale=max(1.,max(length(dx),length(dy))*${side}./${border}.);
    dx/=scale;
    dy/=scale;
    float stack=float(textureSize(groundPlan,0).y)/${side}.;
    uv.y=(uv.y+mod(layer,stack))/stack;
    dx.y/=stack;
    dy.y/=stack;
    layer=floor(layer/stack);
    float h=textureGrad(planting,vec3(uv,layer),dx,dy).r;
    growth=smoothstep(.001,.03,h)*(1.-step(.998,h));
    vec4 surface=textureGrad(groundPlan,vec3(uv,layer),dx,dy);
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
