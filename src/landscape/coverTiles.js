import {uploadVolume} from '../core/volume.js'

// A layer holds a four-by-four block of 128 m survey pages. Keep a
// five-by-five window at full resolution. Beyond its kilometre margin
// the filtered overview supplies the distant fields.
const block=4,width=5,stack=block*block,slots=width*width
const fine=32768
const mod=(n,d)=>(n%d+d)%d

// Distant fields occupy one sixteenth of the original area. Each
// overview page includes a filtered one-texel border.
export function* coverTiles({side,stack:first,depth:layers,runs}){
  const area=side*side,layer=area*stack,count=first*layers
  const base=1+Math.ceil(count/(16*stack)),depth=base+slots
  const pixels=new Uint32Array(depth*layer),heights=new Uint8Array(depth*layer)
  const growth=new Uint8Array(area)
  runs.copy(new Uint32Array(area),0,0,area,growth)
  for(let i=0;i<stack;i++)heights.set(growth,i*area)
  const small=side/4,n=small*small
  for(let id=first;id<count;id++){
    if(!(id%128))yield
    const dest=layer+(id>>2)*n*4+(id&3)*small
    for(let j=0;j<small;j++)runs.overview.copy(pixels,dest+j*side,id*n+j*small,small,heights)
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
  const colours=new Uint8Array(pixels.buffer),flags=new Uint8Array(codes.buffer)
  const resident=new Array(slots)
  let lastX,lastZ,revision
  // Seed the initial window before uploading the two arrays. Subsequent
  // moves patch those same layers without retaining the full CPU images.
  function transfer(data,target,index,height=side*stack){
    if(target.isTexture)uploadVolume(renderer,target,data,0,0,index,side,height,1)
    else target.set(data,index*data.length)
  }
  return (a,b,paint,plants)=>{
    const left=Math.floor(a/block)-2,top=Math.floor(b/block)-2
    if(left===lastX&&top===lastZ&&revision===runs.revision)return
    revision=runs.revision
    lastX=left;lastZ=top
    codes.set(directory)
    for(let z=top;z<top+width;z++)for(let x=left;x<left+width;x++){
      const slot=mod(x,width)+mod(z,width)*width
      const token=x+65536*z,changed=resident[slot]!==token
      let found=false,complete=true
      for(let j=0;j<block;j++)for(let i=0;i<block;i++){
        const entry=key(x*block+i,z*block+j),id=directory[entry]
        if(!id)continue
        if(!runs.ready(id)){complete=false;continue}
        codes[entry]=id|fine
        if(changed)runs.copy(pixels,(j*block+i)*area,id*area,area,heights)
        found=true
      }
      if(!changed||!found)continue
      resident[slot]=complete?token:undefined
      transfer(colours,paint,base+slot)
      transfer(heights,plants,base+slot)
    }
    transfer(flags,paint,0,rows)
  }
}

export const tileSampling=`
    // The window only needs its base level. Crossfade into the permanent
    // overview as the footprint grows, then filter the valley normally.
    float lod=layer>=${fine}.?clamp(log2(max(1.,max(length(dx),length(dy))*side))-1.,0.,1.):1.;
    vec4 surface=vec4(0.);
    float h=0.;
    if(lod>0.){
      float page=mod(layer,${fine}.);
      float row=floor(page*.25);
      vec2 at=(uv+vec2(mod(page,4.),mod(row,4.*stack)))*vec2(.25,.25/stack);
      vec3 p=vec3(at,1.+floor(row/(4.*stack)));
      vec2 x=dx*vec2(.25,.25/stack),y=dy*vec2(.25,.25/stack);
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
