import * as T from 'three'
import {roadMaterials} from '../landscape/sett.js'

// uv.x is height above the local water, uv.y the fraction of coarse
// gravel left by the current. Use the same mineral fields as the roads
// at the smaller scale of sorted shingle. The strandline stays level.
export function bankMaterial(air){
  const material=new T.MeshLambertMaterial({vertexColors:true})
  material.defines={RIPARIAN:1}
  material.onBeforeCompile=shader=>{
    shader.uniforms.bedStone={value:roadMaterials()}
    shader.uniforms.rainWater=air.wetness
    const varying='varying vec2 beach; varying vec3 reach;\n'
    shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      beach=uv;
      reach=(modelMatrix*vec4(position,1.)).xyz;
    `)
    shader.fragmentShader=varying+'uniform highp sampler2DArray bedStone; uniform float rainWater;\n'+
      shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 bed=reach.xz+reach.y*vec2(.21,-.18);
        vec4 chips=texture(bedStone,vec3(bed*.62,2.));
        float fines=texture(bedStone,vec3(bed*.41,0.)).a-.5;
        float scour=texture(bedStone,vec3(bed*.109,0.)).a-.5;
        float pebbles=smoothstep(.24,.89,beach.y+.66*scour+.29*fines);
        float damp=1.-smoothstep(.028,.27,beach.x+.18*scour+.061*fines);
        float mark=1.-smoothstep(.013,.061,abs(beach.x-.116+.042*scour));
        diffuseColor.rgb*=max(.39,1.+.73*fines+.53*scour+pebbles*(chips.a-.5)*.93);
        diffuseColor.rgb*=1.-.36*damp-.14*mark-.23*rainWater*(1.-damp);
        float rim=.005*fines+.018*pebbles*(chips.a-.5);
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 du=dFdx(-vViewPosition),dv=dFdy(-vViewPosition);
        vec3 u=cross(dv,normal),v=cross(normal,du);
        float area=dot(du,u);
        vec3 rise=(dFdx(rim)*u+dFdy(rim)*v)*sign(area)/max(abs(area),1e-9);
        normal=normalize(normal-rise*inversesqrt(1.+3.*dot(rise,rise)));
      `)
  }
  return material
}
