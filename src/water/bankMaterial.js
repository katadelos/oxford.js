import * as T from 'three'
import {roadMaterials} from '../landscape/sett.js'

// uv.x is height above the local water, uv.y runs from compacted
// track (-1) through earth to washed stone (+1). Use the fields of the roads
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
        float tread=smoothstep(.07,.86,-beach.y+.72*scour+.34*fines);
        float pebbles=smoothstep(.18,.81,beach.y+.72*scour+.36*fines);
        float grit=(chips.a-.5)*(.11+.89*pebbles+.26*tread);
        float lip=beach.x+.056*scour+.021*fines+.025*grit;
        float damp=1.-smoothstep(.025,.27-.105*pebbles,lip);
        float mark=1.-smoothstep(.006,.035,abs(lip-.116));
        float silt=(1.-pebbles)*(1.-smoothstep(.03,.09,lip));
        diffuseColor.rgb*=max(.36,1.+.81*fines+.61*scour+grit);
        diffuseColor.rgb*=vec3(1.)-vec3(.34,.35,.31)*damp-vec3(.13,.09,.17)*mark
          -vec3(.14,.11,.07)*silt-.23*rainWater*(1.-damp);
        float rim=(.007*fines+.016*grit)*(1.-.61*tread)+.002*mark;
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
