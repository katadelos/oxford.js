import * as T from 'three'
import {profile} from '../engine/profile.js'

// On a closed cloud deck the sun no longer defines the shadow of a
// moving body. Reproject that pass towards the brightest part of the
// remaining sky. The signed extent distinguishes the two projections.
export function actorMode(air){
  if(air.fast.value||air.sunDir.value.y<=0)return 0
  if(air.cloud.value>.86&&air.night.value<.5)return -1
  return air.sunlight.value>=.1?1:0
}

export function actorLight(){
  const radius=profile.actorShadowRadius
  const eye=new T.OrthographicCamera(-radius,radius,radius,-radius,.1,120)
  const aim=new T.Vector3(),axis=new T.Vector3()
  const zenith=new T.Vector3(0,1,0)
  return (camera,sun,size,diffuse)=>{
    camera.getWorldDirection(aim).multiplyScalar(radius*.49).add(camera.position)
    eye.up.set(0,diffuse?0:1,diffuse?-1:0)
    eye.position.copy(aim).addScaledVector(diffuse?zenith:sun,60)
    eye.lookAt(aim)
    // Keep the texel grid still on the street during a pan. The moving
    // atlas may share the wider static map's resolution on WebGPU.
    const pitch=2*radius/size
    for(let i=0;i<2;i++){
      axis.set(i===0?1:0,i===1?1:0,0).applyQuaternion(eye.quaternion)
      const x=axis.dot(eye.position)
      eye.position.addScaledVector(axis,Math.round(x/pitch)*pitch-x)
    }
    eye.updateMatrixWorld()
    return eye
  }
}

export const movingShader=`
  uniform mat4 movingProjection;
  uniform float movingRange;
  float movingShade(vec3 site,vec3 axis){
    if(movingRange<=0.)return 1.;
    float range=length(site-cameraPosition)/movingRange;
    if(range>=1.45)return 1.;
    vec3 uv=.5+.5*(movingProjection*vec4(site+.010*axis,1.)).xyz;
    vec3 edge=abs(2.*uv-1.);
    float fade=max(smoothstep(1.1,1.45,range),smoothstep(.76,.985,max(edge.x,max(edge.y,edge.z))));
    if(fade>=1.)return 1.;
    uv.z-=.00013;
    vec2 d=vec2(.54,.22)/vec2(textureSize(lampDepth,0));
    vec2 v=vec2(-d.y,d.x);
    float sum=texture(lampDepth,vec3(uv.xy+d,uv.z))+texture(lampDepth,vec3(uv.xy-d,uv.z))
      +texture(lampDepth,vec3(uv.xy+v,uv.z))+texture(lampDepth,vec3(uv.xy-v,uv.z));
    return mix(.25*sum,1.,fade);
  }
  // Keep the foot contacts. A second, wider penumbra comes from the
  // sky occupied by the body, the floor of a cart or a raised umbrella.
  float movingAmbient(vec3 site,vec3 axis){
    if(movingRange>=0.||axis.y<=0.)return 1.;
    float fade=smoothstep(12.,23.,distance(site,cameraPosition));
    if(fade>=1.)return 1.;
    vec3 q=(movingProjection*vec4(site,1.)).xyz;
    fade=max(fade,smoothstep(.76,.97,max(max(abs(q.x),abs(q.y)),abs(q.z))));
    if(fade>=1.)return 1.;
    vec3 uv=.5+.5*q;
    uv.z-=.0005;
    // A 6 cm ring reaches the edge of a hoof, a 40 cm ring sees
    // the ground beyond it. Keep the centre for narrow wheel rims.
    vec2 d=vec2(.055,.023)/(-2.*movingRange);
    vec2 v=vec2(-d.y,d.x);
    vec2 a=4.8*(d+v),b=4.8*(d-v);
    float centre=texture(lampDepth,uv);
    float inner=texture(lampDepth,vec3(uv.xy+d,uv.z))+texture(lampDepth,vec3(uv.xy-d,uv.z))
      +texture(lampDepth,vec3(uv.xy+v,uv.z))+texture(lampDepth,vec3(uv.xy-v,uv.z));
    float outer=texture(lampDepth,vec3(uv.xy+a,uv.z))+texture(lampDepth,vec3(uv.xy-a,uv.z))
      +texture(lampDepth,vec3(uv.xy+b,uv.z))+texture(lampDepth,vec3(uv.xy-b,uv.z));
    return 1.-.45*(1.-fade)*axis.y*(1.-.24*centre-.095*(inner+outer));
  }
`
