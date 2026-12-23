import * as T from 'three'
import {mobile} from '../core/device.js'

// Factor the per-pixel rotation out of the spiral. Each tap can issue
// independently, with the same radii, winding and accumulation order.
const taps=[]
for(let i=0,x=1,y=0;i<16;i++){
  const r=Math.sqrt((i+.5)/16)
  taps.push(`total+=texture2DCompare(directionalShadowMap[0],p.xy+rotation*vec2(${(x*r).toFixed(10)},${(y*r).toFixed(10)}),p.z+s.shadowBias);`)
  const next=-.73737*x-.67549*y
  y=.67549*x-.73737*y
  x=next
}

// Both shadow coordinates are orthographic. Fade across the perimeter and
// depth limits, including the end of the volume at low solar elevations.
const cascade=`
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS == 2
    float border(vec3 p){
      vec3 d=abs(2.*p-1.);
      return smoothstep(.76,.985,max(max(d.x,d.y),d.z));
    }
    // Estimate blocker separation from the packed orthographic depth.
    // The same window bar casts a narrow shadow on its sill and a broad
    // one on the paving. Filter on a disc to avoid square stair steps.
    float penumbra(vec3 p,DirectionalLightShadow s){
      vec2 texel=1./s.shadowMapSize;
      float gap=0.;
      for(int i=0;i<4;i++){
        vec2 offset=vec2(i%2,i/2)*2.-1.;
        float z=unpackRGBAToDepth(texture2D(directionalShadowMap[0],p.xy+offset*texel*1.65));
        gap=max(gap,p.z-z);
      }
      float radius=s.shadowRadius*(.74+1.9*smoothstep(.001,.055,gap));
      float angle=6.283*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
      vec2 dir=vec2(cos(angle),sin(angle))*texel*radius;
      mat2 rotation=mat2(dir,vec2(-dir.y,dir.x));
      float total=0.;
      ${taps.join('\n      ')}
      return total/16.;
    }
    float sunlightAt(){
      vec4 nearCoord=vDirectionalShadowCoord[0];
      float blend=border(nearCoord.xyz);
      float street=1.,town=1.;
      if(blend<1.){
        DirectionalLightShadow s=directionalLightShadows[0];
        street=penumbra(nearCoord.xyz,s);
      }
      if(blend>0.){
        DirectionalLightShadow s=directionalLightShadows[1];
        vec4 farCoord=vDirectionalShadowCoord[1];
        town=getShadow(directionalShadowMap[1],s.shadowMapSize,1.-border(farCoord.xyz),s.shadowBias,s.shadowRadius,farCoord);
      }
      return mix(street,town,blend);
    }
  #elif defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS == 1
    float sunlightAt(){
      vec3 p=vDirectionalShadowCoord[0].xyz;
      if(any(greaterThan(abs(2.*p-1.),vec3(1.))))return 1.;
      DirectionalLightShadow s=directionalLightShadows[0];
      // Weight each adjacent depth comparison by its coverage. Spreading
      // these few samples apart leaves a repeating grid on sunlit walls.
      const int side=${mobile?2:3};
      const float radius=float(side)*.5;
      vec2 pixel=p.xy*s.shadowMapSize-.5;
      vec2 start=floor(pixel+1.-radius);
      float total=0.;
      for(int i=0;i<side*side;i++){
        vec2 tap=start+vec2(i%side,i/side);
        vec2 weight=clamp(radius-abs(tap-pixel),0.,1.);
        total+=weight.x*weight.y*texture2DCompare(directionalShadowMap[0],(tap+.5)/s.shadowMapSize,p.z+s.shadowBias);
      }
      return total/float((side-1)*(side-1));
    }
  #endif
`

// The wide projection is a zero-intensity shadow camera. Only the
// first directional light contributes to the material response.
const lights=T.ShaderChunk.lights_fragment_begin
  .replace('i < NUM_DIR_LIGHTS','i < 1')
  .replace(/directLight.color \*= .*getShadow\( directionalShadowMap.*;/,`
  #if UNROLLED_LOOP_INDEX == 0
    if(receiveShadow && any(greaterThan(directLight.color,vec3(0.))) && dot(directLight.direction,geometryNormal)>0.)directLight.color*=sunlightAt();
  #endif
`)

export function sunShadows(shader){
  shader.fragmentShader=shader.fragmentShader
    .replace('#include <shadowmap_pars_fragment>','#include <shadowmap_pars_fragment>\n'+cascade)
    .replace('#include <lights_fragment_begin>',lights)
}
