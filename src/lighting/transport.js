import {uploadVolume} from '../core/volume.js'
import * as T from 'three'
import {width,height,grid,layers} from './transportLayout.js'
import {transportPages,localAtlas} from './transportPages.js'
import {preview} from '../core/inspection.js'

// Uncompiled studies have no district pages. Leave their directory empty
// and use the production local ray field in the same texture coordinates.
export function studyTransport(air,renderer){
  const directory=Math.ceil(grid*grid/(width*width))
  const volume=new T.Data3DTexture(null,width,width,directory+localAtlas.slices)
  volume.source.dataReady=false
  volume.minFilter=volume.magFilter=T.LinearFilter
  volume.needsUpdate=true
  air.lightField={value:volume}
  renderer.initTexture(volume)
  localAtlas.write=data=>uploadVolume(renderer,volume,data,0,0,directory,width,width,localAtlas.slices)
}

export function installTransport(air,renderer){
  return transportPages((table,depth,restore)=>{
    // Four leading RGBA8 planes hold the page directory in file order.
    // Fetch its bytes exactly, reserving the linear sampler for both fields.
    const planeSize=width*width,directory=Math.ceil(grid*grid/planeSize)
    // Retain just the active directory. Three allocates the storage and
    // each arriving strip goes straight into its final GPU slot.
    const volume=new T.Data3DTexture(null,width,width,depth+directory)
    const pages=new Uint8Array(table.buffer)
    volume.source.dataReady=false
    volume.minFilter=volume.magFilter=T.LinearFilter
    volume.needsUpdate=true
    air.lightField={value:volume}
    renderer.initTexture(volume)
    const gl=renderer.getContext()
    renderer.domElement.addEventListener('webglcontextlost',()=>volume.dispose())
    renderer.domElement.addEventListener('webglcontextrestored',()=>{
      volume.needsUpdate=true
      renderer.initTexture(volume)
      restore().catch(error=>console.warn('Indirect lighting unavailable',error))
    })
    return {
      write(data,y,z,rows=height,slices=layers){
        if(!gl.isContextLost())uploadVolume(renderer,volume,data,0,y,z+directory,width,rows,slices)
      },
      publish(entries){
        if(gl.isContextLost())return
        // Entries in a packet are sorted by address. Merge touching rows
        // on the same plane without uploading the gaps between districts.
        for(let i=0;i<entries.length;){
          const first=Math.floor(entries[i]/width),z=Math.floor(first/width)
          let last=first
          do{
            last=Math.floor(entries[i++]/width)
          }while(i<entries.length&&entries[i]<(last+2)*width&&entries[i]<(z+1)*planeSize)
          const rows=last-first+1
          uploadVolume(renderer,volume,pages.subarray(first*width*4,(last+1)*width*4),
            0,first%width,z,width,rows,1)
        }
      }
    }
  })
}

export const transportShader=(import.meta.prebuilt||preview)&&!import.meta.webgpu?`
  #if defined(FINISH) || defined(BOX) || defined(RESOLVE) || defined(GROUND) || defined(PAVING) || defined(QUARRY_FLOOR) || defined(ACTOR) || defined(PANE) || defined(SHOP_PLATE) || defined(LEADED_GLASS) || defined(DOOR) || defined(WATER_REFLECTION)
    uniform highp sampler3D lightField;
    uniform vec4 localOrigin;
    float localWeight(vec3 p){
      vec3 edge=abs(p-localOrigin.xyz-vec3(12.,6.,12.));
      return localOrigin.w*(1.-smoothstep(8.,11.5,max(edge.x,edge.z)))*(1.-smoothstep(5.,5.75,edge.y));
    }
    vec4 localHit(vec3 p){
      vec3 q=clamp((p.xzy-localOrigin.xzy)*4.,vec3(.5),vec3(95.5,95.5,47.5));
      float halfGrid=step(24.5,q.z);
      float layers=float(textureSize(lightField,0).z);
      vec3 uv=(q+vec3(96.*halfGrid,192.,layers-25.-24.*halfGrid))/vec3(288.,288.,layers);
      return textureLod(lightField,uv,0.);
    }
    // Four columns per texel, six height samples and two shared end
    // bits per column. Filter the silhouette over the arriving sky.
    float detailBlock(vec3 p){
      ivec2 cell=ivec2(p.xz*4.);
      float y=p.y*12.;
      int slice=int(y)/6;
      ivec2 tile=ivec2(slice<6||slice>=12?240:192,slice>=6?240:192);
      int z=(slice%6)*4+cell.x/48+2*(cell.y/48);
      ivec3 address=ivec3(tile+cell%48,textureSize(lightField,0).z-25+z);
      uvec4 bits=uvec4(texelFetch(lightField,address,0)*255.+.5)>>(uint(y)%6u);
      vec4 block=.5*(vec4((bits>>1u)&1u)+mix(vec4(bits&1u),vec4((bits>>2u)&1u),fract(y)));
      vec2 t=mix(vec2(.5),fract(p.xz*4.),.68);
      return dot(mix(block.xy,block.zw,t.y),vec2(1.-t.x,t.x));
    }
    float apertureShade(vec3 p,vec3 axis,vec2 moment){
      // Project the dominant opening into the front hemisphere. The
      // outer rays see a lower, wider part of that opening than the
      // middle ray. A thin ledge closes the high ray first.
      vec3 side=vec3(moment.x,0.,moment.y)/(.075+length(moment));
      vec3 base=.64*axis+.72*(side-axis*min(0.,dot(side,axis)));
      vec3 across=vec3(-base.z,0.,base.x);
      across=length(across)>.05?normalize(across):vec3(1.,0.,0.);
      float shade=0.;
      for(int i=-1;i<=1;i++){
        vec3 ray=normalize(base+vec3(0.,i==0?.94:.42,0.)+float(i)*.71*across);
        float block=detailBlock(p+.085*ray);
        block=max(block,.94*detailBlock(p+.192*ray));
        block=max(block,.78*detailBlock(p+.34*ray));
        block=max(block,.54*detailBlock(p+.535*ray));
        shade+=(i==0?.44:.28)*block;
      }
      return shade;
    }
    vec3 nearIrradiance(vec3 p,vec3 axis,vec3 n,float d,vec3 ambient,vec3 hemisphere,vec3 beam){
      if(d>=10.)return ambient;
      vec3 receiver=p+.216*axis;
      float fade=localWeight(receiver)*(1.-smoothstep(5.,10.,d));
      if(fade<=0.)return ambient;
      vec3 q=(receiver.xzy-localOrigin.xzy)*4.;
      float halfGrid=step(24.5,q.z);
      float layers=float(textureSize(lightField,0).z);
      vec3 uv=(q+vec3(0.,96.*halfGrid,layers-25.-24.*halfGrid))/vec3(288.,288.,layers);
      vec4 sky=textureLod(lightField,uv,0.);
      vec4 scatter=textureLod(lightField,uv+vec3(1./3.,0.,0.),0.);
      vec4 solar=textureLod(lightField,uv+vec3(2./3.,0.,0.),0.);
      vec2 gradient=(sky.gb-128./255.)*(255./127.);
      float side=sky.a+dot(gradient,.34*n.xz+.12*sunDir.xz);
      float open=clamp(mix(side,sky.r,.34+.66*max(n.y,0.)),0.,1.);
      float contact=clamp(scatter.a*1.7-.19,0.,1.);
      vec3 incident=hemisphere*(open*(1.-.56*contact)+.24*scatter.rgb)+beam*(.31*solar.rgb);
      float covered=smoothstep(.04,.52,1.-sky.r+contact);
      vec3 result=mix(ambient,incident,fade*(.19+.36*covered)*(1.-.78*solar.a));
      vec3 origin=p-localOrigin.xyz+.095*axis;
      // A normal look from the aisle reaches a rear shelf 5–6 m away.
      // Keep the angular filter within the measured half-metre margin.
      float penumbra=(1.-smoothstep(5.8,7.6,d))*(1.-smoothstep(.22,.68,sky.r))*fade;
      if(penumbra>.01&&axis.y>-.4&&origin.y>.6&&origin.y<8.4){
        // In a deep room the remaining light comes from other surfaces.
        // Close obstacles above a floor interrupt that return as well.
        float foot=.60*max(axis.y,0.)*max(contact-.07,0.);
        result*=1.-penumbra*min(.72,.46*apertureShade(origin,axis,gradient)+foot);
      }
      return result;
    }
    vec3 streetIrradiance(vec3 p,vec3 axis,vec3 n,vec3 ambient,vec3 beam,float powder,out vec3 skyline,inout float vault){
      skyline=vec3(0.);
      float h=max(0.,(p.y-1.)/7.);
      vec2 q=(p.xz+1.25*axis.xz)/128.;
      ivec2 page=ivec2(floor(q))+256;
      if(h>=3.||any(lessThan(page,ivec2(0)))||any(greaterThanEqual(page,ivec2(512))))return ambient;
      int i=page.x+512*page.y;
      ivec3 address=ivec3(i%288,(i/288)%288,i/(288*288));
      uvec4 bytes=uvec4(texelFetch(lightField,address,0)*255.+.5);
      uint entry=bytes.r|(bytes.g<<8u)|(bytes.b<<16u)|(bytes.a<<24u);
      if(entry==0u)return ambient;
      uint scale=entry>>24u;
      vec2 cell=fract(q)*float(scale);
      uint slot=(entry&0xffffffu)+uint(cell.x)+uint(cell.y)*scale;
      vec2 origin=vec2(slot&31u,(slot>>5u)&31u)*9.;
      vec2 uv=(origin+.5+fract(cell)*8.)/288.;
      float layer=4.+float(slot>>10u)*10.;
      float z=layer+min(h,2.)+.5;
      float dz=1./float(textureSize(lightField,0).z);
      skyline=vec3(uv,(layer+9.5)*dz);
      vec4 visibility=textureLod(lightField,vec3(uv,z*dz),0.);
      vec4 bounce=clamp(textureLod(lightField,vec3(uv,(z+3.)*dz),0.)/max(1.-visibility.r,1./255.),0.,1.);
      vec2 blocker=visibility.gb-128./255.;
      float blocked=clamp(1.-visibility.r+dot(n.xz,blocker),0.,1.);
      vec4 projected=textureLod(lightField,vec3(uv,(z+6.)*dz),0.);
      vec2 facing=mix(projected.zw,projected.xy,step(vec2(0.),sunDir.xz));
      float sunward=dot(facing,sunDir.xz*sunDir.xz)/(max(.001,length(sunDir.xz))*max(3.*(1.-visibility.r),.012));
      sunward=clamp(sunward-.22*dot(n.xz,sunDir.xz),0.,1.);
      vec3 sun=beam*sunward*smoothstep(max(0.,bounce.a-.12),bounce.a+.25,sunDir.y);
      vec3 reflectance=mix(bounce.rgb,vec3(.76),.16*powder);
      vec3 sky=ambient*(1.-.78*blocked-.08*visibility.a);
      float fade=smoothstep(2.,3.,h);
      vault*=1.-.45*visibility.a*(1.-fade);
      return mix(sky+blocked*reflectance*(ambient*(.56-.23*visibility.a)+sun*.44),ambient,fade);
    }
    float skylineMask(vec3 lookup,vec3 ray,float height,float blur){
      if(lookup.z==0.)return 0.;
      vec4 roof=textureLod(lightField,lookup,0.);
      vec2 pair=mix(roof.zw,roof.xy,step(vec2(0.),ray.xz));
      vec2 weights=ray.xz*ray.xz;
      float top=dot(pair,weights)/max(.001,weights.x+weights.y)*(1.-smoothstep(1.,19.2,height));
      return smoothstep(.02,.24,top)*(1.-smoothstep(top-blur,top+blur,ray.y));
    }
    #define STREET_FIELD
  #endif
`:''
