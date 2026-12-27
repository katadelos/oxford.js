import * as T from 'three'
import {C,S} from '../survey/southRoads.js'

// The overview and the two nearest insets are the only textures resident
// at once. One sampler per plate exceeds the WebGL 2 fragment-unit budget.
export const slots=Array.from({length:3},()=>({
  sheet:{value:null},bounds:{value:new T.Vector4()},cherwell:{value:false}
}))
export const mapOpacity={value:0}
export const contours={value:0}

// Survey rasters are north-up, sampled after street registration.
// Use the same local grid transform as the roads and model footprints.
export function surveyShader(shader){
  Object.assign(shader.uniforms,{mapOpacity,contours})
  let samplers='', layers=''
  for(const [i,slot] of slots.entries()){
    for(const [key,type] of [['sheet','sampler2D'],['bounds','vec4'],['cherwell','bool']]){
      shader.uniforms[key+i]=slot[key]
      samplers+=`uniform ${type} ${key}${i};\n`
    }
    layers+=`
      if(bounds${i}.z>0.){
        uv=(os-bounds${i}.xy)/bounds${i}.zw;
        if(all(greaterThanEqual(uv,vec2(0.)))&&all(lessThanEqual(uv,vec2(1.)))
          && (!cherwell${i} || (os.x>=1050. && os.y>=-1600. && os.y<=150.)
            || (os.x<=1450. && os.y<=-150.)
            || (os.x>=1450. && os.x<=2100. && os.y>=50.))){
          paper=texture2D(sheet${i},uv).rgb;
          edge=${i===0?'max(abs(uv.x-.5),abs(uv.y-.5))':'0.'};
        }
      }
    `
  }
  shader.fragmentShader=samplers+'uniform float mapOpacity,contours;\n'+
    shader.fragmentShader.replace('#include <opaque_fragment>',`
      if(mapOpacity>0.){
        vec2 os=vec2(336.,326.)+mat2(${C},-${S},${S},${C})*(survey.xz-vec2(-83.,58.));
        vec2 uv;
        float edge=1.;
        vec3 paper=outgoingLight;
        ${layers}
        float relief=dot(outward,normalize(vec3(-.8,1.,.43)));
        paper*=mix(1.,clamp(.52+.61*relief,.46,1.04),smoothstep(.01,.24,1.-outward.y));
        outgoingLight=mix(outgoingLight,paper*.986,mapOpacity*(1.-smoothstep(.49,.5,edge)));
      }
      float elevation=site.y+64.;
      float iso=1.-smoothstep(0.,max(.012,fwidth(elevation)),abs(mod(elevation+2.5,5.)-2.5));
      outgoingLight=mix(outgoingLight,vec3(.068,.038,.009),iso*contours*.83);
      #include <opaque_fragment>
    `)
}
