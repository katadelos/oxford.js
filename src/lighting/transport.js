import {uploadVolume} from '../core/volume.js'
import * as T from 'three'
import {width,height,grid,layers} from './transportLayout.js'
import {transportPages} from './transportPages.js'

export function installTransport(air,renderer){
  return transportPages((table,depth)=>{
    const pages=new T.DataTexture(table,grid,grid,T.RedIntegerFormat,T.UnsignedIntType)
    const volume=new T.Data3DTexture(new Uint8Array(width*width*depth*4),width,width,depth)
    volume.minFilter=volume.magFilter=T.LinearFilter
    pages.needsUpdate=volume.needsUpdate=true
    air.lightPages={value:pages}
    air.lightField={value:volume}
    renderer.initTexture(volume)
    return {
      write(data,y,z){
        const plane=width*height*4
        for(let k=0;k<layers;k++)
          volume.image.data.set(data.subarray(k*plane,(k+1)*plane),((z+k)*width+y)*width*4)
        uploadVolume(renderer,volume,data,0,y,z,width,height,layers)
      },
      publish(){pages.needsUpdate=true}
    }
  })
}

export const transportShader=import.meta.prebuilt&&!import.meta.webgpu?`
  #if defined(BOX) || defined(RESOLVE) || defined(GROUND) || defined(PAVING) || defined(ACTOR)
    uniform highp usampler2D lightPages;
    uniform highp sampler3D lightField;
    vec3 streetIrradiance(vec3 p,vec3 axis,vec3 n,vec3 ambient,vec3 beam,float powder,out vec3 skyline,inout float vault){
      skyline=vec3(0.);
      float h=max(0.,(p.y-1.)/7.);
      vec2 q=(p.xz+1.25*axis.xz)/128.;
      ivec2 page=ivec2(floor(q))+256;
      if(h>=3.||any(lessThan(page,ivec2(0)))||any(greaterThanEqual(page,ivec2(512))))return ambient;
      uint entry=texelFetch(lightPages,page,0).r;
      if(entry==0u)return ambient;
      uint scale=entry>>24u;
      vec2 cell=fract(q)*float(scale);
      uint slot=(entry&0xffffffu)+uint(cell.x)+uint(cell.y)*scale;
      vec2 origin=vec2(slot&31u,(slot>>5u)&31u)*9.;
      vec2 uv=(origin+.5+fract(cell)*8.)/288.;
      float layer=float(slot>>10u)*7.;
      float z=layer+min(h,2.)+.5;
      float dz=1./float(textureSize(lightField,0).z);
      skyline=vec3(uv,(layer+6.5)*dz);
      vec4 visibility=textureLod(lightField,vec3(uv,z*dz),0.);
      vec4 bounce=clamp(textureLod(lightField,vec3(uv,(z+3.)*dz),0.)/max(1.-visibility.r,1./255.),0.,1.);
      vec2 blocker=visibility.gb-128./255.;
      float blocked=clamp(1.-visibility.r+dot(n.xz,blocker),0.,1.);
      float sunward=clamp(.32*length(sunDir.xz)-dot(sunDir.xz,blocker+.28*n.xz),0.,1.);
      vec3 sun=beam*sunward*smoothstep(0.,.32,sunDir.y)*bounce.a;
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
