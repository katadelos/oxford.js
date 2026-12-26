import * as T from 'three'

// A layer holds a four-by-four block of 128 m survey pages. Keep a
// five-by-five window at full resolution. Beyond its kilometre margin
// the first filtered mip is enough, even looking down from an aircraft.
const block=4,width=5,stack=block*block,slots=width*width
const fine=32768
const mod=(n,d)=>(n%d+d)%d

// Filter premultiplied RGBA in pairs of channels, with a rounding bias.
function average(a,b,c,d){
  const mask=0xff00ff
  const rb=(a&mask)+(b&mask)+(c&mask)+(d&mask)+0x20002
  const ga=(a>>>8&mask)+(b>>>8&mask)+(c>>>8&mask)+(d>>>8&mask)+0x20002
  return (rb>>>2&mask)|(ga<<6&0xff00ff00)
}

export function* coverTiles({side,stack:first,depth:layers,runs}){
  const area=side*side,layer=area*stack,count=first*layers
  const base=1+Math.ceil(count/(4*stack)),depth=base+slots
  const pixels=new Uint32Array(depth*layer),heights=new Uint8Array(depth*layer)
  const page=new Uint32Array(area),growth=new Uint8Array(area)
  // The thatch repeat occupies layer zero opposite the survey directory.
  runs.copy(page,0,0,area,growth)
  for(let i=0;i<stack;i++)heights.set(growth,i*area)
  for(let id=first;id<count;id++){
    if(!(id%64))yield
    runs.copy(page,0,id*area,area,growth)
    // Pack two half-width pages per row, keeping the original gutters.
    let out=layer+(id>>1)*(area/2)+(id&1)*side/2
    for(let y=0;y<side;y+=2){
      for(let i=y*side,end=i+side;i<end;i+=2){
        const j=i+side
        pixels[out]=average(page[i],page[i+1],page[j],page[j+1])
        heights[out++]=(growth[i]+growth[i+1]+growth[j]+growth[j+1]+2)>>2
      }
      out+=side/2
    }
  }
  return {stack,depth,data:new Uint8Array(pixels.buffer),heights,base}
}

// The GPU directory marks which original page numbers also have a full
// resolution copy. Wrap in survey coordinates so a move only rewrites
// the entering row or column. Empty pages never reach the shader.
export function coverCache(renderer,{side,runs},directory,base,key){
  const area=side*side,layer=area*stack,rows=Math.ceil(directory.length/(2*side))
  const codes=new Uint16Array(rows*side*2)
  const pixels=new Uint32Array(layer),heights=new Uint8Array(layer)
  const colours=new T.Data3DTexture(new Uint8Array(pixels.buffer),side,side*stack,1)
  const growth=new T.Data3DTexture(heights,side,side*stack,1)
  const flags=new T.Data3DTexture(new Uint8Array(codes.buffer),side,rows,1)
  const at=new T.Vector3(),resident=new Array(slots)
  let lastX,lastZ
  // Seed the initial window before uploading the two arrays. Subsequent
  // moves patch those same layers without retaining the full CPU images.
  function transfer(stage,target,index){
    if(target.isTexture){
      at.z=index
      renderer.copyTextureToTexture(stage,target,null,at)
    }else target.set(stage.image.data,index*stage.image.data.length)
  }
  return (a,b,paint,plants)=>{
    const left=Math.floor(a/block)-2,top=Math.floor(b/block)-2
    if(left===lastX&&top===lastZ)return
    lastX=left;lastZ=top
    codes.set(directory)
    for(let z=top;z<top+width;z++)for(let x=left;x<left+width;x++){
      const slot=mod(x,width)+mod(z,width)*width
      const token=x+65536*z,changed=resident[slot]!==token
      let found=false
      for(let j=0;j<block;j++)for(let i=0;i<block;i++){
        const entry=key(x*block+i,z*block+j),id=directory[entry]
        if(!id)continue
        codes[entry]=id|fine
        if(changed)runs.copy(pixels,(j*block+i)*area,id*area,area,heights)
        found=true
      }
      if(!changed||!found)continue
      resident[slot]=token
      transfer(colours,paint,base+slot)
      transfer(growth,plants,base+slot)
    }
    transfer(flags,paint,0)
  }
}

export const tileSampling=`
    // The window only needs its base level. Crossfade into the permanent
    // first mip as the footprint grows, then filter the valley normally.
    float lod=layer>=${fine}.?clamp(log2(max(1.,max(length(dx),length(dy))*side)),0.,1.):1.;
    vec4 surface=vec4(0.);
    float h=0.;
    if(lod>0.){
      float page=mod(layer,${fine}.);
      float row=floor(page*.5);
      vec2 at=(uv+vec2(mod(page,2.),mod(row,2.*stack)))*vec2(.5,.5/stack);
      vec3 p=vec3(at,1.+floor(row/(2.*stack)));
      vec2 x=dx*vec2(.5,.5/stack),y=dy*vec2(.5,.5/stack);
      surface=textureGrad(groundPlan,p,x,y);
      if(shoulder!=1.)h=textureGrad(planting,p,x,y).r;
    }
    if(lod<1.){
      vec2 slot=mod(floor(tile/${block}.),${width}.);
      vec2 cell=mod(tile,${block}.);
      float z=float(textureSize(groundPlan,0).z-${slots})+slot.x+${width}.*slot.y;
      vec3 p=vec3(uv.x,(uv.y+cell.x+${block}.*cell.y)/stack,z);
      surface=mix(textureLod(groundPlan,p,0.),surface,lod);
      if(shoulder!=1.)h=mix(textureLod(planting,p,0.).r,h,lod);
    }
    if(shoulder==1.)return surface;
`
