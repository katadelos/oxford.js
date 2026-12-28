import {Vector4} from 'three'
import {millStorey,millTop,pendantDrop} from '../survey/millLayout.js'
import {luminance} from './photometry.js'

// A fixed row of lights per floor. Select the two lights flanking the
// shaded point, so walking past a pendant never changes the light field.
// The first origin is relative to the eye to preserve precision in Witney.
// Estimated 12 candlepower below each shade. No surviving measurement
// for these fittings. Use the same pre-exposure as the street lamps.
const candlepower=12/luminance({r:1,g:.78354,b:.50289})
export const pendants={value:[new Vector4(0,0,0,0),new Vector4(),new Vector4(),new Vector4(millStorey,pendantDrop,0,0)]}
export function lightWorkroom(room,eye,exposure){
  const [origin,run,extent,source]=pendants.value
  const {lamps}=room,[u,y,v]=lamps[0]
  const step=lamps.length>1?lamps[1][0]-u:8
  const [x,z]=room.world(u,v),[X,Z]=room.world(u+1,v)
  origin.set(x-eye.x,room.floor-eye.y,z-eye.z,lamps.length)
  run.set(X-x,Z-z,step,millTop(room))
  extent.set(room.width/2,room.depth/2,u,y)
  source.z=candlepower*exposure
}

export const pendantShader=`
  uniform vec4 pendants[4];
  float lampFalloff(vec3 point,vec3 delta,vec3 normal){
    float d2=dot(delta,delta);
    float cosine=dot(normal,delta);
    if(d2>=36.||cosine<=0.)return 0.;
    float edge=1.-d2*d2/(36.*36.);
    // A shaded pendant throws most light down. Keep the lower frame
    // dark and allow a little indirect light to reach the ceiling.
    float throwWeight=mix(.075,1.,smoothstep(0.,.4,delta.y));
    float distance2=max(.16,d2);
    #ifdef STREET_FIELD
      if(d2>.72)throwWeight*=lampOcclusion(point,normal,delta*inversesqrt(d2),sqrt(d2));
    #endif
    return pendants[3].z*throwWeight*edge*edge*cosine*inversesqrt(distance2)/distance2;
  }
  vec3 pendantLight(vec3 toEye,vec3 normal){
    vec4 origin=pendants[0],run=pendants[1],extent=pendants[2];
    if(origin.w==0.)return vec3(0.);
    vec3 point=-toEye*mat3(viewMatrix)-origin.xyz;
    float along=dot(point.xz,run.xy);
    float across=dot(point.xz,vec2(-run.y,run.x));
    if(point.y<-.03||point.y>=run.w||abs(along+extent.z)>extent.x||abs(across)>extent.y)return vec3(0.);
    float level=floor((point.y+.03)/${millStorey});
    float start=clamp(floor(along/run.z),0.,max(0.,origin.w-2.));
    vec3 delta=vec3(run.x,0.,run.y)*(start*run.z)-point;
    delta.y+=min(level*${millStorey}+extent.w,run.w-${pendantDrop});
    vec3 n=normal*mat3(viewMatrix);
    vec3 p=cameraPosition+origin.xyz+point;
    float light=lampFalloff(p,delta,n);
    if(origin.w>1.){
      delta.xz+=run.xy*run.z;
      light+=lampFalloff(p,delta,n);
    }
    return vec3(1.,.78354,.50289)*light;
  }
`
