import * as T from 'three'
import {profile} from '../engine/profile.js'

// Both shadow coordinates are orthographic. Fade across the perimeter and
// depth limits, including the end of the volume at low solar elevations.
const cascade=`
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
    #ifndef RESOLVE
      uniform mat4 directionalShadowMatrix[NUM_DIR_LIGHT_SHADOWS];
    #endif
    float border(vec3 p){
      vec3 d=abs(2.*p-1.);
      return smoothstep(.76,.985,max(max(d.x,d.y),d.z));
    }
    uniform vec4 streetWindow;
    float streetBorder(vec3 p){
      vec3 d=abs(2.*p-1.-streetWindow.xyz)*streetWindow.w;
      return smoothstep(.76,.985,max(max(d.x,d.y),d.z));
    }
    // Orthographic width / depth and receiver-plane depth change per
    // texel. Use the geometric normal, independent of the material relief.
    vec3 receiverPlane(vec3 n,float size){
      mat3 m=mat3(directionalShadowMatrix[0]);
      vec3 x=vec3(m[0].x,m[1].x,m[2].x),z=vec3(m[0].z,m[1].z,m[2].z);
      float ratio=dot(z,z)/dot(x,x);
      vec3 normal=m*n;
      return vec3(normal.xy*(ratio/(max(.00016,-normal.z)*size)),sqrt(ratio));
    }
  #endif
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS == 2
    vec4 shadowRow(ivec2 i,vec4 reference){
      return reference-vec4(
        unpackRGBAToDepth(texelFetch(directionalShadowMap[0],i,0)),
        unpackRGBAToDepth(texelFetch(directionalShadowMap[0],i+ivec2(1,0),0)),
        unpackRGBAToDepth(texelFetch(directionalShadowMap[0],i+ivec2(2,0),0)),
        unpackRGBAToDepth(texelFetch(directionalShadowMap[0],i+ivec2(3,0),0)));
    }
    vec4 shadowWeights(vec4 x,float spread){
      vec4 outer=2.-abs(x),inner=max(outer-1.,0.);
      vec4 cubic=(outer*outer*outer-4.*inner*inner*inner)/6.;
      return mix(cubic,.25*outer,spread);
    }
    // Match the native cubic filter. Reuse the comparisons for blocker
    // separation, fading out the outer texels as the footprint moves.
    float penumbra(vec3 p,vec3 n,DirectionalLightShadow s){
      vec2 pixel=p.xy*s.shadowMapSize-.5;
      ivec2 first=ivec2(floor(pixel))-1;
      vec4 dx=vec4(-1.,0.,1.,2.)-fract(pixel.x);
      vec4 dy=vec4(-1.,0.,1.,2.)-fract(pixel.y);
      vec3 slope=receiverPlane(n,s.shadowMapSize.x);
      vec4 z=p.z+s.shadowBias+dx*slope.x;
      vec4 a=shadowRow(first,z+dy.x*slope.y);
      vec4 b=shadowRow(first+ivec2(0,1),z+dy.y*slope.y);
      vec4 c=shadowRow(first+ivec2(0,2),z+dy.z*slope.y);
      vec4 d=shadowRow(first+ivec2(0,3),z+dy.w*slope.y);
      vec4 outer=2.-abs(dy);
      vec4 gaps=max(a,0.)*outer.x+max(b,0.)*outer.y+max(c,0.)*outer.z+max(d,0.)*outer.w;
      float gap=dot(gaps,2.-abs(dx))*(.0625*s.shadowMapSize.x/slope.z);
      float spread=smoothstep(0.,.90,.00465*gap*(s.shadowRadius/1.65));
      vec4 wx=shadowWeights(dx,spread),wy=shadowWeights(dy,spread);
      vec4 visibility=step(a,vec4(0.))*wy.x+step(b,vec4(0.))*wy.y+
        step(c,vec4(0.))*wy.z+step(d,vec4(0.))*wy.w;
      return clamp(dot(visibility,wx),0.,1.);
    }
    float sunlightAt(vec3 n){
      vec4 nearCoord=vDirectionalShadowCoord[0];
      float blend=streetBorder(nearCoord.xyz);
      float street=1.,town=1.;
      if(blend<1.){
        DirectionalLightShadow s=directionalLightShadows[0];
        street=penumbra(nearCoord.xyz,n,s);
      }
      if(blend>0.){
        DirectionalLightShadow s=directionalLightShadows[1];
        vec4 farCoord=vDirectionalShadowCoord[1];
        town=getShadow(directionalShadowMap[1],s.shadowMapSize,1.-border(farCoord.xyz),s.shadowBias,s.shadowRadius,farCoord);
      }
      return mix(street,town,blend);
    }
  #elif defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS == 1
    float sunlightAt(vec3 n){
      vec3 p=vDirectionalShadowCoord[0].xyz;
      float fade=streetBorder(p);
      if(fade>=1.)return 1.;
      DirectionalLightShadow s=directionalLightShadows[0];
      // Weight each adjacent depth comparison by its coverage. Spreading
      // these few samples apart leaves a repeating grid on sunlit walls.
      const int side=${profile.compact?2:3};
      const float radius=float(side)*.5;
      vec2 pixel=p.xy*s.shadowMapSize-.5;
      vec2 start=floor(pixel+1.-radius);
      vec2 slope=receiverPlane(n,s.shadowMapSize.x).xy;
      float total=0.;
      for(int i=0;i<side*side;i++){
        vec2 tap=start+vec2(i%side,i/side);
        vec2 weight=clamp(radius-abs(tap-pixel),0.,1.);
        total+=weight.x*weight.y*texture2DCompare(directionalShadowMap[0],(tap+.5)/s.shadowMapSize,p.z+s.shadowBias+dot(tap-pixel,slope));
      }
      return mix(total/float((side-1)*(side-1)),1.,fade);
    }
  #endif
`

// The wide projection is a zero-intensity shadow camera. Only the
// first directional light contributes to the material response.
const lights=T.ShaderChunk.lights_fragment_begin
  .replace('i < NUM_DIR_LIGHTS','i < 1')
  .replace(/directLight.color \*= .*getShadow\( directionalShadowMap.*;/,`
  #if UNROLLED_LOOP_INDEX == 0
    if(receiveShadow && any(greaterThan(directLight.color,vec3(0.))) && dot(directLight.direction,geometryNormal)>0.){
      #ifdef CANOPY
        directLight.color*=sunlightAt(vec3(0.));
      #else
        directLight.color*=sunlightAt(axis);
      #endif
    }
  #endif
`)

export function sunShadows(shader){
  shader.fragmentShader=shader.fragmentShader
    .replace('#include <shadowmap_pars_fragment>','#include <shadowmap_pars_fragment>\n'+cascade)
    .replace('#include <lights_fragment_begin>',lights)
}
